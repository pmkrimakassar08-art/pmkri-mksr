const nodemailer = require("nodemailer");

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const EMAIL = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i;
const LOGIN_URL = "https://pmkri-mksr.vercel.app/anggota-login.html";

module.exports = async (req, res) => {

  res.setHeader("Cache-Control", "no-store");

  const fail = (status, message) =>
    res.status(status).json({ ok: false, message });

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return fail(405, "Gunakan dashboard administrator.");
  }

  if (
    typeof req.headers.host !== "string" ||
    req.headers.origin !== "https://" + req.headers.host
  ) {
    return fail(403, "Asal permintaan ditolak.");
  }

  if (!/^application\/json(?:\s*;|$)/i.test(
    req.headers["content-type"] || ""
  )) {
    return fail(415, "Format permintaan harus JSON.");
  }

  const token =
    /^Bearer ([A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+)$/i
      .exec(req.headers.authorization || "")?.[1];

  if (!token || token.length > 8192) {
    return fail(401, "Silakan login administrator.");
  }

  let body = req.body;

  try {
    if (typeof body === "string") {
      body = JSON.parse(body);
    }
  } catch {
    return fail(400, "Permintaan tidak valid.");
  }

  if (
    !body ||
    typeof body.member_id !== "string" ||
    !UUID.test(body.member_id)
  ) {
    return fail(400, "ID anggota tidak valid.");
  }

  const {
    SUPABASE_URL,
    SUPABASE_SECRET_KEY,
    SMTP_HOST,
    SMTP_PORT,
    SMTP_SECURE,
    SMTP_USER,
    SMTP_PASS
  } = process.env;

  if (
    !SUPABASE_URL ||
    !SUPABASE_SECRET_KEY ||
    !SMTP_HOST ||
    !SMTP_USER ||
    !SMTP_PASS ||
    !EMAIL.test(SMTP_USER) ||
    !(
      (SMTP_PORT === "465" && SMTP_SECURE === "true") ||
      (SMTP_PORT === "587" && SMTP_SECURE === "false")
    )
  ) {
    return fail(
      503,
      "Konfigurasi server email belum lengkap."
    );
  }

  const base = SUPABASE_URL.replace(/\/+$/, "");

  const headers = {
    apikey: SUPABASE_SECRET_KEY,
    Authorization: "Bearer " + token,
    "Content-Type": "application/json",
    Accept: "application/json"
  };

  const call = (path, options = {}) =>
    fetch(base + path, {
      ...options,
      headers,
      signal: AbortSignal.timeout(8000)
    });

  let codeRequested = false;

  try {

    // 1. Memeriksa sesi administrator

    const userResponse =
      await call("/auth/v1/user");

    if (!userResponse.ok) {
      return fail(
        userResponse.status === 401 ||
        userResponse.status === 403 ? 401 : 502,
        "Sesi administrator tidak dapat diverifikasi."
      );
    }

    const user = await userResponse.json();

    if (!UUID.test(user?.id || "")) {
      return fail(401, "Sesi administrator tidak valid.");
    }

    // 2. Memeriksa izin administrator

    const adminResponse = await call(
      "/rest/v1/admins?select=id,role,is_active&id=eq." +
      user.id
    );

    if (!adminResponse.ok) {
      return fail(502, "Pemeriksaan administrator gagal.");
    }

    const admins = await adminResponse.json();
    const admin = Array.isArray(admins)
      ? admins[0]
      : null;

    if (
      admins?.length !== 1 ||
      !admin ||
      admin.is_active !== true ||
      !["admin", "super_admin"].includes(admin.role)
    ) {
      return fail(403, "Akses administrator ditolak.");
    }

    // 3. Mengambil data anggota

    const memberResponse = await call(
      "/rest/v1/members?select=id,full_name,email,membership_status&id=eq." +
      body.member_id
    );

    if (!memberResponse.ok) {
      return fail(502, "Pemeriksaan anggota gagal.");
    }

    const members = await memberResponse.json();

    const member = Array.isArray(members)
      ? members[0]
      : null;

    if (
      members?.length !== 1 ||
      !member ||
      member.membership_status !== "active"
    ) {
      return fail(404, "Anggota aktif tidak ditemukan.");
    }

    const email = typeof member.email === "string"
      ? member.email.trim()
      : "";

    if (
      email.length > 254 ||
      !EMAIL.test(email)
    ) {
      return fail(
        400,
        "Email anggota belum tersedia atau tidak valid."
      );
    }

    // 4. Membuat koneksi SMTP

    const mailer = nodemailer.createTransport({
      host: SMTP_HOST,
      port: Number(SMTP_PORT),
      secure: SMTP_SECURE === "true",
      requireTLS: SMTP_PORT === "587",
      auth: {
        user: SMTP_USER,
        pass: SMTP_PASS
      },
      connectionTimeout: 7000,
      greetingTimeout: 7000,
      socketTimeout: 12000,
      dnsTimeout: 5000
    });

    // Periksa SMTP sebelum membuat kode baru

    try {
    await mailer.verify();

    console.log("SMTP_VERIFY_SUCCESS");

} catch (error) {

    const rawCode = String(error?.code || "");

    const errorCode = /^[A-Z0-9_]{1,60}$/.test(rawCode)
        ? rawCode
        : "UNKNOWN";

    const responseCode = Number.isInteger(error?.responseCode)
        ? error.responseCode
        : 0;

    console.error("SMTP_VERIFY_FAILED", {
        code: errorCode,
        responseCode: responseCode
    });

    return fail(
        502,
        "Koneksi SMTP gagal: " + errorCode +
        " (" + responseCode + "). Kode belum dibuat."
    );
}
    
    
    // 5. Membuat kode aktivasi hanya jika email penerima masih resmi.
    // RPC mengunci data anggota dan memeriksa ulang alamat email.
    codeRequested = true;

    const rpcResponse = await call(
      "/rest/v1/rpc/create_activation_code_for_email",
      {
        method: "POST",
        body: JSON.stringify({
          p_member_id: member.id,
          p_expected_email: email
        })
      }
    );

    if (!rpcResponse.ok) {
      return fail(
        502,
        "Pembuatan kode belum terkonfirmasi. Periksa sebelum mencoba kembali."
      );
    }

    const code = await rpcResponse.json();

    // Jika email berubah atau kode tidak dapat diterbitkan,
    // hentikan proses: jangan mengirim kode ke alamat lama.
    if (code === null) {
      codeRequested = false;
      return fail(
        409,
        "Kode aktivasi tidak diterbitkan. Muat ulang data anggota dan periksa email resmi sebelum mencoba kembali."
      );
    }

    if (
      typeof code !== "string" ||
      !/^MKS-[0-9]{8}$/.test(code)
    ) {
      return fail(
        502,
        "Pembuatan kode belum terkonfirmasi."
      );
    }

    // 6. Mengirim email kode aktivasi kepada anggota

    const safeName = String(member.full_name || "Anggota PMKRI")
      .replace(/[&<>"']/g, c => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
      })[c]);

    const info = await mailer.sendMail({
      from: {
        name: "PMKRI Cabang Makassar",
        address: SMTP_USER
      },
      to: { address: email, name: "" },
      subject: "Kode Aktivasi Akun Anggota | PMKRI Cabang Makassar",

      text: [
        "PMKRI Cabang Makassar - Sanctus Albertus Magnus",
        "",
        "Salam sejahtera, " + member.full_name + ".",
        "Administrator telah menerbitkan kode aktivasi akun anggota Anda:",
        code,
        "",
        "Kode berlaku 15 menit sejak diterbitkan dan hanya dapat digunakan sekali.",
        "Maksimal 3 kali percobaan kode yang salah.",
        "Buka: " + LOGIN_URL,
        "Pilih Kode Aktivasi, lalu masukkan nama lengkap, tahun masuk PMKRI, dan kode tersebut.",
        "Jangan bagikan kode ini kepada siapa pun.",
        "Jika Anda tidak meminta aktivasi, hubungi administrator PMKRI.",
        "",
        "Religio Omnium Scientiarum Anima",
        "Pro Ecclesia et Patria"
      ].join("\n"),

      html: `
<!DOCTYPE html>
<html lang="id">
<body style="margin:0;padding:0;background:#f5f2ef;font-family:Arial,sans-serif;color:#292929;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f5f2ef;">
<tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border:1px solid #e7dfd8;border-radius:12px;overflow:hidden;">

<tr><td align="center" style="background:#650000;color:#ffffff;padding:26px 16px;border-bottom:4px solid #D4AF37;">
<div style="font-size:22px;font-weight:bold;">PMKRI Cabang Makassar</div>
<div style="font-size:14px;color:#f4dc92;margin-top:7px;font-style:italic;">Sanctus Albertus Magnus</div>
</td></tr>

<tr><td style="padding:26px 22px;font-size:15px;line-height:1.65;">
<h2 style="margin:0 0 18px;color:#650000;font-size:23px;text-align:center;">Aktivasi Akun Keanggotaan</h2>

<p>Salam sejahtera, <strong>${safeName}</strong>.</p>

<p>Administrator PMKRI Cabang Makassar telah menerbitkan kode aktivasi untuk akun keanggotaan Anda.</p>

<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="table-layout:fixed;">
<tr><td align="center" style="padding:20px 10px;background:#F9F3EE;border:1px solid #e4d4c6;border-radius:8px;">

<div style="font-size:12px;font-weight:bold;color:#650000;letter-spacing:1px;">KODE AKTIVASI ANDA</div>

<div style="font-family:monospace;font-size:24px;letter-spacing:1px;color:#650000;font-weight:bold;word-break:break-all;overflow-wrap:anywhere;margin:12px 0;">${code}</div>

<div style="font-size:13px;color:#555555;">Berlaku 15 menit sejak diterbitkan &bull; Sekali pakai</div>

<div style="font-size:13px;color:#555555;">Maksimal 3 kali percobaan yang salah</div>

</td></tr>
</table>

<p>Untuk mengaktifkan akses ke Ruang Anggota:</p>

<ol style="padding-left:20px;">
<li>Buka halaman Login Anggota.</li>
<li>Pilih menu <strong>Kode Aktivasi</strong>.</li>
<li>Masukkan nama lengkap, tahun masuk PMKRI, dan kode aktivasi.</li>
</ol>

<p style="text-align:center;margin:24px 0;">
<a href="${LOGIN_URL}" style="display:inline-block;background:#650000;color:#ffffff;text-decoration:none;font-weight:bold;padding:12px 24px;border-radius:7px;">Buka Halaman Login</a>
</p>

<p style="background:#fff7e6;border-left:3px solid #D4AF37;padding:12px;font-size:13px;">Demi keamanan, jangan bagikan kode ini kepada siapa pun, termasuk administrator.</p>

<p style="font-size:13px;">Jika Anda tidak meminta aktivasi, hubungi administrator PMKRI.</p>

</td></tr>

<tr><td align="center" style="padding:20px 16px;background:#650000;color:#ffffff;">
<div style="font-style:italic;color:#f4dc92;font-size:13px;">Religio Omnium Scientiarum Anima</div>
<div style="font-weight:bold;letter-spacing:1px;font-size:12px;margin-top:8px;">PRO ECCLESIA ET PATRIA</div>
<div style="font-size:11px;color:#f1dddd;margin-top:14px;">Email otomatis dari Sistem Keanggotaan PMKRI Makassar.<br>Tidak perlu membalas email ini.</div>
</td></tr>

</table>
</td></tr>
</table>
</body>
</html>`
    });


    if (
      !Array.isArray(info.accepted) ||
      info.accepted.length !== 1
    ) {
      return fail(
        502,
        "Kode telah dibuat, tetapi pengiriman belum terkonfirmasi."
      );
    }

    return res.status(200).json({
      ok: true,
      message: "Kode aktivasi diterima server email tujuan."
    });

  } catch {

    return fail(
      502,
      codeRequested
        ? "Kode mungkin telah dibuat, tetapi pengiriman belum terkonfirmasi. Periksa email sebelum membuat kode baru."
        : "Koneksi layanan gagal. Kode belum dibuat oleh permintaan ini."
    );

  }

};
