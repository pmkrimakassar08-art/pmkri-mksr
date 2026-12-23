// PMKRI Makassar — api/notifikasi-perubahan-email.js
// Notifikasi hasil pengajuan. Tidak mengubah keputusan administrator.
const nodemailer = require("nodemailer");

const UUID = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
const EMAIL = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i;
const LOGIN_URL = "https://pmkri-mksr.vercel.app/anggota-login.html";

function validEmail(value) {
  return typeof value === "string" &&
    value.length <= 254 && EMAIL.test(value);
}

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "private, no-store");
  res.setHeader("Vary", "Authorization");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Cross-Origin-Resource-Policy", "same-origin");

  const fail = (status, code, message) =>
    res.status(status).json({ ok: false, code, message });

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return fail(405, "METHOD", "Gunakan dashboard administrator.");
  }

  if (typeof req.headers.host !== "string" ||
      req.headers.origin !== "https://" + req.headers.host ||
      req.headers["sec-fetch-site"] === "cross-site") {
    return fail(403, "ORIGIN", "Asal permintaan ditolak.");
  }

  if (!/^application\/json(?:\s*;|$)/i.test(req.headers["content-type"] || "")) {
    return fail(415, "CONTENT", "Format permintaan harus JSON.");
  }

  const auth = req.headers.authorization;
  const token = typeof auth === "string" && auth.length <= 8199
    ? /^Bearer ([A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+)$/i.exec(auth)?.[1]
    : null;

  if (!token) {
    return fail(401, "AUTH", "Silakan login administrator.");
  }

  let body = req.body;
  try {
    if (typeof body === "string") {
      if (body.length > 2048) throw new Error("body");
      body = JSON.parse(body);
    }
  } catch {
    return fail(400, "VALIDATION", "Permintaan tidak valid.");
  }

  if (!body || typeof body !== "object" || Array.isArray(body) ||
      typeof body.request_id !== "string" || !UUID.test(body.request_id) ||
      !["old","new"].includes(body.kind) ||
      ("retry" in body && typeof body.retry !== "boolean") ||
      Object.keys(body).some(k => !["request_id", "kind", "retry"].includes(k))) {
    return fail(400, "VALIDATION", "ID pengajuan tidak valid.");
  }

  const requestId = body.request_id.toLowerCase();
  const {
    SUPABASE_URL, SUPABASE_SECRET_KEY,
    SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER, SMTP_PASS
  } = process.env;

  if (!SUPABASE_URL || !SUPABASE_SECRET_KEY ||
      !SMTP_HOST || !validEmail(SMTP_USER) || !SMTP_PASS ||
      !((SMTP_PORT === "465" && SMTP_SECURE === "true") ||
        (SMTP_PORT === "587" && SMTP_SECURE === "false"))) {
    return fail(503, "CONFIG", "Konfigurasi server email belum lengkap.");
  }

  let base;
  try {
    base = new URL(SUPABASE_URL);
    if (base.protocol !== "https:" || base.username || base.password ||
        base.pathname !== "/" || base.search || base.hash) throw new Error("url");
  } catch {
    return fail(503, "CONFIG", "Konfigurasi database belum lengkap.");
  }

  // Untuk memeriksa sesi, gunakan JWT admin.
  // Untuk RPC pengiriman, gunakan kunci server, bukan JWT admin.
  const call = (path, payload, userToken) => fetch(new URL(path, base), {
    method: payload === undefined ? "GET" : "POST",
    redirect: "error",
    signal: AbortSignal.timeout(8000),
    headers: {
      apikey: SUPABASE_SECRET_KEY,
      ...(userToken ? { Authorization: "Bearer " + userToken } :
          SUPABASE_SECRET_KEY.startsWith("eyJ")
            ? { Authorization: "Bearer " + SUPABASE_SECRET_KEY } : {}),
      "Content-Type": "application/json",
      Accept: "application/json"
    },
    ...(payload === undefined ? {} : { body: JSON.stringify(payload) })
  });

  let attemptId = null;
  let claimStarted = false;

  async function finish(outcome) {
    try {
      const response = await call("/rest/v1/rpc/finish_email_change_notice", {
        p_request_id: requestId, p_kind: body.kind,
        p_attempt_id: attemptId,
        p_outcome: outcome
      });
      return response.ok && (await response.json()) === true;
    } catch {
      return false;
    }
  }

  try {
    // 1. Verifikasi identitas dan hak admin aktif.
    const userResponse = await call("/auth/v1/user", undefined, token);
    if (!userResponse.ok) {
      const denied = [401, 403].includes(userResponse.status);
      return fail(denied ? 401 : 502, "AUTH", "Sesi admin belum dapat diverifikasi.");
    }

    const user = await userResponse.json();
    if (typeof user?.id !== "string" || !UUID.test(user.id)) {
      return fail(401, "AUTH", "Sesi admin tidak valid.");
    }

    const adminResponse = await call(
      "/rest/v1/admins?select=id,role,is_active&id=eq." + user.id,
      undefined, token
    );
    if (!adminResponse.ok) {
      return fail(502, "ADMIN_CHECK", "Pemeriksaan administrator gagal.");
    }

    const admins = await adminResponse.json();
    const admin = Array.isArray(admins) && admins.length === 1 ? admins[0] : null;
    if (!admin || admin.id !== user.id || admin.is_active !== true ||
        !["admin", "super_admin"].includes(admin.role)) {
      return fail(403, "FORBIDDEN", "Akses administrator ditolak.");
    }

    // 2. Klaim satu pengiriman secara atomik.
    // Supabase memeriksa kembali hak admin, keputusan, email dan batas percobaan.
    claimStarted = true;
    const claimResponse = await call("/rest/v1/rpc/claim_email_change_notice", {
      p_request_id: requestId, p_kind: body.kind,
      p_admin_id: user.id,
      p_retry: body.retry === true
    });

    if (!claimResponse.ok) {
      return fail(502, "CLAIM_UNKNOWN",
        "Status antrean belum terkonfirmasi. Muat ulang pengajuan sebelum mencoba lagi.");
    }

    const claim = await claimResponse.json();
    if (claim?.ok === false) {
      switch (claim.code) {
        case "ALREADY_SENT":
          return res.status(200).json({
            ok: true, code: "ALREADY_SENT",
            message: "Email sudah diterima server email sebelumnya."
          });
        case "NOT_QUEUED":
          return fail(409, claim.code, "Pengajuan belum mempunyai antrean notifikasi.");
        case "NO_EMAIL":
          return fail(409, claim.code, "Alamat email anggota belum tersedia atau tidak valid.");
        case "LIMIT":
          return fail(409, claim.code, "Batas tiga percobaan pengiriman tercapai.");
        case "WAIT":
          return fail(409, claim.code, "Tunggu lima menit sejak percobaan terakhir.");
        case "RETRY_CONFIRM":
          return fail(409, claim.code, "Pengiriman sebelumnya belum terkonfirmasi. Periksa sebelum mengirim ulang.");
        default:
          return fail(409, "CLAIM_DENIED", "Notifikasi belum dapat dikirim.");
      }
    }

    if (claim?.ok !== true || typeof claim.attempt_id !== "string" ||
        !UUID.test(claim.attempt_id)) {
      return fail(502, "CLAIM_UNKNOWN", "Status antrean belum terkonfirmasi.");
    }

    attemptId = claim.attempt_id;

    if (claim.kind !== body.kind || !Number.isFinite(Date.parse(claim.reviewed_at)) || !validEmail(claim.email) || !["approved", "rejected"].includes(claim.status)) {
      await finish("uncertain");
      return fail(502, "UNCERTAIN", "Data pengiriman belum terkonfirmasi.");
    }

    // 3. Isi email ditentukan server dari keputusan resmi.
    // Jangan menyertakan biodata lama/baru, alasan atau catatan admin.
    const approved = claim.status === "approved";
    const title = approved ? "Perubahan Email Disetujui" : "Perubahan Email Ditolak";
    const color = approved ? "#17633B" : "#A00000";
    const when = new Date(claim.reviewed_at).toLocaleString("id-ID", {
      timeZone: "Asia/Makassar", dateStyle: "long", timeStyle: "short"
    }) + " WITA";
    const description = "Pada " + when + ", administrator PMKRI Cabang Makassar " +
      (approved ? "menyetujui" : "menolak") + " pengajuan perubahan email anggota.";
    const instruction = approved
      ? (body.kind === "old"
        ? "Saat perubahan disetujui, alamat ini diganti dan seluruh sesi sebelumnya dicabut."
        : "Alamat ini ditetapkan sebagai email login saat perubahan disetujui. Silakan masuk kembali ke Ruang Anggota.")
      : (body.kind === "old"
        ? "Pengajuan ini tidak mengubah email login. Catatan admin tersedia di Riwayat Perubahan Email."
        : "Alamat ini tidak diaktifkan sebagai email login melalui pengajuan tersebut.");
    const warning = "Jika Anda tidak mengajukan perubahan ini, segera hubungi pengurus PMKRI Cabang Makassar melalui kontak resmi. Jangan bagikan OTP.";

    const mailer = nodemailer.createTransport({
      host: SMTP_HOST,
      port: Number(SMTP_PORT),
      secure: SMTP_SECURE === "true",
      requireTLS: SMTP_PORT === "587",
      auth: { user: SMTP_USER, pass: SMTP_PASS },
      connectionTimeout: 7000,
      greetingTimeout: 7000,
      socketTimeout: 12000,
      dnsTimeout: 5000,
      disableFileAccess: true,
      disableUrlAccess: true
    });

    let info;
    try {
      info = await mailer.sendMail({
        from: { name: "PMKRI Cabang Makassar", address: SMTP_USER },
        to: { address: claim.email, name: "" },
        subject: title + " | PMKRI Cabang Makassar",
        text: [
          "PMKRI Cabang Makassar — Sanctus Albertus Magnus",
          "", "Salam sejahtera, Anggota PMKRI.",
          description, instruction, warning, "", LOGIN_URL, "",
          "Religio Omnium Scientiarum Anima", "Pro Ecclesia et Patria",
          "Email otomatis. Tidak perlu membalas email ini."
        ].join("\n"),
        html: `
<!doctype html>
<html lang="id">
<body style="margin:0;background:#f5f2ef;color:#292929;font-family:Arial,sans-serif;">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0">
<tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background:#fff;border:1px solid #e7dfd8;border-radius:12px;overflow:hidden">
<tr><td align="center" style="background:#650000;color:#fff;padding:24px 16px;border-bottom:4px solid #D4AF37">
<div style="font-size:22px;font-weight:bold">PMKRI Cabang Makassar</div>
<div style="color:#f4dc92;font-size:14px;font-style:italic;margin-top:6px">Sanctus Albertus Magnus</div>
</td></tr>
<tr><td style="padding:26px 22px;font-size:15px;line-height:1.65">
<h2 style="color:${color};font-size:22px;text-align:center;margin:0 0 22px">${title}</h2>
<p>Salam sejahtera, Anggota PMKRI.</p>
<p>${description}</p>
<p>${instruction}</p>
<p style="text-align:center;margin:26px 0"><a href="${LOGIN_URL}" style="display:inline-block;background:#650000;color:white;padding:12px 24px;border-radius:7px;font-weight:bold;text-decoration:none">Buka Ruang Anggota</a></p>
<p style="font-size:13px;background:#f9f3ee;padding:12px;border-left:3px solid #D4AF37">${warning}</p>
</td></tr>
<tr><td align="center" style="background:#650000;color:#fff;padding:20px 16px">
<div style="font-size:13px;color:#f4dc92;font-style:italic">Religio Omnium Scientiarum Anima</div>
<div style="font-size:12px;font-weight:bold;margin-top:8px">PRO ECCLESIA ET PATRIA</div>
<div style="font-size:11px;color:#f1dddd;margin-top:14px">Email otomatis dari Sistem Keanggotaan PMKRI Makassar.<br>Tidak perlu membalas email ini.</div>
</td></tr>
</table>
</td></tr></table>
</body></html>`
      });
    } finally {
      try { mailer.close(); } catch {}
    }

    const accepted = Array.isArray(info?.accepted) &&
      info.accepted.length === 1 &&
      typeof info.accepted[0] === "string" &&
      info.accepted[0].toLowerCase() === claim.email.toLowerCase();

    if (!accepted) {
      await finish("uncertain");
      return fail(502, "UNCERTAIN", "Pengiriman belum terkonfirmasi. Periksa email sebelum mengirim ulang.");
    }

    // 4. Catat bahwa server SMTP telah menerima pesan.
    // Jangan kirim ulang jika email sudah diterima namun pencatatan gagal.
    if (!await finish("sent")) {
      return fail(502, "RECORD_UNKNOWN",
        "Server email menerima pesan, tetapi pencatatan belum terkonfirmasi. Jangan langsung mengirim ulang.");
    }

    return res.status(200).json({
      ok: true, code: "SENT",
      message: "Notifikasi diterima server email tujuan."
    });

  } catch {
    if (attemptId) {
      await finish("uncertain");
      return fail(502, "UNCERTAIN",
        "Pengiriman email belum terkonfirmasi. Keputusan perubahan email tetap tersimpan. Periksa sebelum mengirim ulang.");
    }

    return fail(502, claimStarted ? "CLAIM_UNKNOWN" : "SERVICE",
      claimStarted
        ? "Status antrean belum terkonfirmasi. Muat ulang pengajuan."
        : "Layanan notifikasi belum tersedia. Keputusan perubahan email tidak berubah.");
  }
};
