// PMKRI Makassar — api/perubahan-email.js
// OTP ganda untuk perubahan email. Tidak menerbitkan sesi login baru.
const { createHash, createHmac, randomInt, randomUUID } = require("node:crypto");
const nodemailer = require("nodemailer");

const UUID = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i;
const EMAIL = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i;
const OTP = /^[0-9]{6}$/;
const LOGIN_URL = "https://pmkri-mksr.vercel.app/anggota-login.html";

function validEmail(value) {
  return typeof value === "string" && value.length <= 254 && EMAIL.test(value);
}

function validId(value) {
  return typeof value === "string" && UUID.test(value);
}

function deviceToken(header) {
  if (typeof header !== "string") return null;
  const values = header.split(";").map(v => v.trim())
    .filter(v => v.startsWith("__Host-pmkri="))
    .map(v => v.slice("__Host-pmkri=".length));
  return values.length === 1 && /^[a-f0-9]{64}$/.test(values[0])
    ? values[0] : null;
}

// Domain berbeda dari OTP login: kode login tidak dapat digunakan untuk perubahan email.
function otpMac(secret, requestId, stage, challengeId, code) {
  return createHmac("sha256", Buffer.from(secret, "hex"))
    .update("pmkri-email-change:v1:" + requestId + ":" + stage + ":" + challengeId + ":" + code, "utf8")
    .digest("hex");
}

const errors = Object.freeze({
  SESSION: [401, "Sesi anggota sudah tidak aktif. Silakan login kembali."],
  OLD_EMAIL: [409, "Email lama belum tersedia atau tidak valid. Hubungi administrator."],
  VALIDATION: [400, "Periksa kembali data pengajuan."],
  UNAVAILABLE: [409, "Alamat email baru tidak dapat digunakan."],
  OPEN_REQUEST: [409, "Masih ada pengajuan terbuka. Muat ulang status pengajuan."],
  LIMIT: [429, "Batas percobaan atau pengajuan tercapai. Periksa status sebelum mencoba kembali."],
  WAIT: [429, "Tunggu minimal 90 detik sejak pengiriman sebelumnya."],
  INVALID: [400, "Kode atau pengajuan tidak dapat digunakan. Periksa status, kode, dan masa berlaku."]
});

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "private, no-store");
  res.setHeader("Vary", "Cookie");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Cross-Origin-Resource-Policy", "same-origin");

  const fail = (status, code, message, extra = {}) =>
    res.status(status).json({ ok: false, code, message, ...extra });

  const rejectRpc = result => {
    const code = result?.code;
    if (typeof code === "string" && Object.hasOwn(errors, code)) {
      return fail(errors[code][0], code, errors[code][1]);
    }
    return fail(503, "SERVICE", "Layanan belum dapat dikonfirmasi. Muat ulang status.");
  };

  if (!["GET", "POST"].includes(req.method)) {
    res.setHeader("Allow", "GET, POST");
    return fail(405, "METHOD", "Gunakan Ruang Anggota.");
  }

  const { host, origin } = req.headers;
  if (typeof host !== "string" || req.headers["sec-fetch-site"] === "cross-site" ||
      (origin !== undefined && origin !== "https://" + host) ||
      (req.method === "POST" && origin !== "https://" + host)) {
    return fail(403, "ORIGIN", "Asal permintaan ditolak.");
  }

  if (req.method === "POST" &&
      !/^application\/json(?:\s*;|$)/i.test(req.headers["content-type"] || "")) {
    return fail(415, "CONTENT", "Format permintaan harus JSON.");
  }

  const token = deviceToken(req.headers.cookie);
  if (!token) {
    return fail(401, "SESSION", "Silakan login anggota.");
  }

  const deviceHash = createHash("sha256").update(token, "utf8").digest("hex");
  const {
    SUPABASE_URL, SUPABASE_SECRET_KEY, OTP_HMAC_SECRET,
    SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER, SMTP_PASS
  } = process.env;

  let base;
  try {
    if (!SUPABASE_URL || !SUPABASE_SECRET_KEY) throw new Error("config");
    base = new URL(SUPABASE_URL);
    if (base.protocol !== "https:" || base.username || base.password ||
        base.pathname !== "/" || base.search || base.hash) throw new Error("url");
  } catch {
    return fail(503, "CONFIG", "Konfigurasi database belum lengkap.");
  }

  async function rpc(name, args) {
    const response = await fetch(new URL("/rest/v1/rpc/" + name, base), {
      method: "POST",
      redirect: "error",
      signal: AbortSignal.timeout(8000),
      headers: {
        apikey: SUPABASE_SECRET_KEY,
        ...(SUPABASE_SECRET_KEY.startsWith("eyJ")
          ? { Authorization: "Bearer " + SUPABASE_SECRET_KEY } : {}),
        "Content-Type": "application/json",
        Accept: "application/json"
      },
      body: JSON.stringify({ p_device_hash: deviceHash, ...args })
    });
    if (!response.ok) {
      console.warn("EMAIL_CHANGE_RPC_FAILED", { status: response.status });
      throw new Error("RPC");
    }
    const result = await response.json();
    if (!result || typeof result !== "object" || Array.isArray(result) ||
        typeof result.ok !== "boolean") throw new Error("RPC_RESULT");
    return result;
  }

  // GET hanya membaca status milik anggota yang sedang login.
  if (req.method === "GET") {
    try {
      const result = await rpc("get_member_email_changes", {});
      if (!result.ok) return rejectRpc(result);
      if (!(result.email === null || typeof result.email === "string") ||
          !Array.isArray(result.requests)) throw new Error("format");

      // Tetap gunakan allowlist untuk mencegah kebocoran MAC/hash jika RPC berubah.
      const fields = [
        "id","old_email","new_email","status","created_at","expires_at",
        "old_verified_at","new_verified_at","reviewed_at","admin_note",
        "old_issue_count","new_issue_count","failed_attempts",
        "otp_issued_at","otp_expires_at","challenge_id","same_device"
      ];
      if (result.requests.some(row => !row || typeof row !== "object" ||
          Array.isArray(row) || !validId(row.id))) throw new Error("format");
      const requests = result.requests.map(row =>
        Object.fromEntries(fields.filter(k => Object.hasOwn(row,k)).map(k => [k,row[k]]))
      );
      return res.status(200).json({ ok: true, email: result.email, requests });
    } catch {
      return fail(503, "SERVICE", "Status perubahan email belum dapat dimuat.");
    }
  }

  let body = req.body;
  try {
    if (typeof body === "string") {
      if (body.length > 4096) throw new Error("body");
      body = JSON.parse(body);
    }
  } catch {
    return fail(400, "VALIDATION", "Permintaan tidak valid.");
  }

  const allowed = Object.freeze({
    start: ["action","new_email"],
    issue: ["action","request_id","stage"],
    verify: ["action","request_id","stage","challenge_id","code"],
    cancel: ["action","request_id"]
  });

  if (!body || typeof body !== "object" || Array.isArray(body) ||
      typeof body.action !== "string" || !Object.hasOwn(allowed,body.action) ||
      Object.keys(body).some(k => !allowed[body.action].includes(k))) {
    return fail(400, "VALIDATION", "Permintaan tidak valid.");
  }

  const action = body.action;
  const stage = body.stage;
  const id = validId(body.request_id) ? body.request_id.toLowerCase() : null;

  if (action !== "start" && !id) {
    return fail(400, "VALIDATION", "ID pengajuan tidak valid.");
  }
  if (["issue","verify"].includes(action) && !["old","new"].includes(stage)) {
    return fail(400, "VALIDATION", "Tahap verifikasi tidak valid.");
  }
  if (action === "verify" &&
      (!validId(body.challenge_id) || typeof body.code !== "string" || !OTP.test(body.code))) {
    return fail(400, "VALIDATION", "Masukkan OTP enam digit dengan benar.");
  }
  if (["issue","verify"].includes(action) &&
      (typeof OTP_HMAC_SECRET !== "string" || !/^[a-f0-9]{64}$/i.test(OTP_HMAC_SECRET))) {
    return fail(503, "CONFIG", "Konfigurasi OTP belum lengkap.");
  }

  try {
    // 1. Membuat pengajuan baru, belum mengirim OTP.
    if (action === "start") {
      const email = typeof body.new_email === "string" ? body.new_email.trim().toLowerCase() : "";
      if (!validEmail(email)) return fail(400, "VALIDATION", "Masukkan alamat email baru yang valid.");
      const result = await rpc("start_member_email_change", { p_new_email: email });
      if (!result.ok) return rejectRpc(result);
      if (!validId(result.id) || result.status !== "verifying_old") throw new Error("format");
      return res.status(200).json({
        ok: true, id: result.id, status: result.status,
        message: "Pengajuan dibuat. Verifikasi email lama terlebih dahulu."
      });
    }

    // 2. Membatalkan pengajuan sebelum ada keputusan administrator.
    if (action === "cancel") {
      const result = await rpc("cancel_member_email_change", { p_request_id: id });
      if (!result.ok) return rejectRpc(result);
      if (result.status !== "cancelled") throw new Error("format");
      return res.status(200).json({ ok: true, status: "cancelled", message: "Pengajuan dibatalkan." });
    }

    // 3. Verifikasi OTP. Database membatasi kesalahan dan menerapkan urutan tahap.
    if (action === "verify") {
      const challengeId = body.challenge_id.toLowerCase();
      const result = await rpc("verify_member_email_change_otp", {
        p_request_id: id, p_stage: stage, p_challenge_id: challengeId,
        p_otp_mac: otpMac(OTP_HMAC_SECRET,id,stage,challengeId,body.code)
      });
      if (!result.ok) return rejectRpc(result);
      const expected = stage === "old" ? "verifying_new" : "pending";
      if (result.status !== expected) throw new Error("format");
      return res.status(200).json({
        ok: true, status: expected,
        message: stage === "old"
          ? "Email lama berhasil diverifikasi. Lanjutkan verifikasi email baru."
          : "Kedua email terverifikasi. Pengajuan menunggu persetujuan administrator."
      });
    }

    // 4. Penerbitan OTP menggunakan SMTP yang sama dengan OTP login.
    // Siapkan konfigurasi sebelum mengambil kuota pengiriman di database.
    if (!SMTP_HOST || !validEmail(SMTP_USER) || !SMTP_PASS ||
        !((SMTP_PORT === "465" && SMTP_SECURE === "true") ||
          (SMTP_PORT === "587" && SMTP_SECURE === "false"))) {
      return fail(503, "CONFIG", "Konfigurasi email belum lengkap.");
    }

    const challengeId = randomUUID();
    const code = String(randomInt(0, 1000000)).padStart(6,"0");
    const result = await rpc("issue_member_email_change_otp", {
      p_request_id: id, p_stage: stage, p_challenge_id: challengeId,
      p_otp_mac: otpMac(OTP_HMAC_SECRET,id,stage,challengeId,code)
    });

    if (!result.ok) return rejectRpc(result);
    if (result.challenge_id !== challengeId || result.stage !== stage ||
        !validEmail(result.email)) throw new Error("format");

    // Email penerima berasal dari RPC, bukan input pada permintaan issue.
    const title = stage === "old" ? "Verifikasi Email Lama" : "Verifikasi Email Baru";
    const stageText = stage === "old" ? "Tahap 1 dari 2" : "Tahap 2 dari 2";
    const description = stage === "old"
      ? "Gunakan kode ini untuk memverifikasi alamat email lama pada pengajuan perubahan email anggota."
      : "Gunakan kode ini untuk memverifikasi alamat email baru pada pengajuan perubahan email anggota.";

    let mailer;
    try {
      mailer = nodemailer.createTransport({
        host: SMTP_HOST, port: Number(SMTP_PORT),
        secure: SMTP_SECURE === "true", requireTLS: SMTP_PORT === "587",
        auth: { user: SMTP_USER, pass: SMTP_PASS },
        connectionTimeout: 7000, greetingTimeout: 7000,
        socketTimeout: 12000, dnsTimeout: 5000,
        disableFileAccess: true, disableUrlAccess: true
      });

      const info = await mailer.sendMail({
        from: { name: "PMKRI Cabang Makassar", address: SMTP_USER },
        to: { address: result.email, name: "" },
        subject: title + " | PMKRI Cabang Makassar",
        text: [
          "PMKRI Cabang Makassar — Sanctus Albertus Magnus",
          "", title + " (" + stageText + ")", description, "",
          "Kode OTP: " + code, "",
          "Berlaku hingga 10 menit, atau hingga batas waktu pengajuan.",
          "Kode ini hanya untuk perubahan email, bukan login.",
          "Jangan bagikan kode kepada siapa pun, termasuk administrator.",
          "Jika Anda tidak mengajukan perubahan ini, jangan gunakan kode dan hubungi administrator.",
          "", LOGIN_URL, "", "Pro Ecclesia et Patria"
        ].join("\n"),
        html: `
<!doctype html>
<html lang="id">
<body style="margin:0;background:#f5f2ef;font-family:Arial,sans-serif;color:#292929">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0">
<tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background:#fff;border:1px solid #e7dfd8;border-radius:12px;overflow:hidden">
<tr><td align="center" style="background:#650000;color:white;padding:24px 16px;border-bottom:4px solid #D4AF37">
<div style="font-size:22px;font-weight:bold">PMKRI Cabang Makassar</div>
<div style="font-size:14px;color:#f4dc92;font-style:italic;margin-top:6px">Sanctus Albertus Magnus</div>
</td></tr>
<tr><td style="padding:26px 22px;font-size:15px;line-height:1.65">
<h2 style="color:#650000;font-size:22px;text-align:center;margin:0">${title}</h2>
<p style="text-align:center;color:#716b6b;font-size:13px;margin:4px 0 18px">${stageText}</p>
<p>Salam sejahtera, Anggota PMKRI.</p>
<p>${description}</p>
<div style="padding:20px 10px;background:#f9f3ee;border:1px solid #e4d4c6;border-radius:8px;text-align:center">
<div style="color:#650000;font-size:12px;font-weight:bold">KODE OTP PERUBAHAN EMAIL</div>
<div style="color:#650000;font-size:32px;font-family:monospace;letter-spacing:5px;font-weight:bold;margin:8px 0">${code}</div>
<div style="font-size:13px;color:#555">Berlaku hingga 10 menit atau batas waktu pengajuan.</div>
</div>
<p>Masukkan kode pada pengajuan di Ruang Anggota. Kode ini tidak digunakan untuk login.</p>
<p style="background:#fff7e6;border-left:3px solid #D4AF37;padding:12px;font-size:13px">Jangan bagikan OTP kepada siapa pun, termasuk administrator. Jika Anda tidak mengajukan perubahan ini, abaikan kode dan hubungi administrator.</p>
</td></tr>
<tr><td align="center" style="background:#650000;color:white;padding:20px 16px">
<div style="color:#f4dc92;font-size:13px;font-style:italic">Religio Omnium Scientiarum Anima</div>
<div style="font-size:12px;font-weight:bold;margin-top:8px">PRO ECCLESIA ET PATRIA</div>
<div style="font-size:11px;color:#f1dddd;margin-top:14px">Email otomatis. Tidak perlu membalas email ini.</div>
</td></tr>
</table>
</td></tr></table>
</body></html>`
      });

      if (!Array.isArray(info?.accepted) || info.accepted.length !== 1 ||
          typeof info.accepted[0] !== "string" ||
          info.accepted[0].toLowerCase() !== result.email.toLowerCase()) {
        throw new Error("SMTP_RESULT");
      }
    } catch {
      // OTP mungkin sudah diterima meski respons SMTP terputus.
      // Jangan membuat OTP baru otomatis; pengguna dapat memeriksa email.
      console.warn("EMAIL_CHANGE_OTP_DELIVERY_UNCONFIRMED");
      return fail(502, "DELIVERY_UNKNOWN",
        "OTP telah diterbitkan, tetapi pengiriman belum terkonfirmasi. Periksa email atau minta kode baru setelah jeda 90 detik.",
        { challenge_id: challengeId });
    } finally {
      try { mailer?.close(); } catch {}
    }

    return res.status(200).json({
      ok: true, challenge_id: challengeId, stage,
      message: "OTP diterima server email tujuan. Periksa kotak masuk atau spam."
    });

  } catch {
    return fail(503, "SERVICE",
      "Permintaan belum terkonfirmasi. Muat ulang status pengajuan sebelum mencoba kembali.");
  }
};
