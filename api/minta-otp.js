// PMKRI Makassar - API permintaan OTP email.
// Khusus uji coba Preview.

const { randomInt, randomUUID, createHmac } = require("node:crypto");
const { isIP } = require("node:net");
const nodemailer = require("nodemailer");

const EMAIL = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i;

const GENERIC =
  "Jika data anggota aktif sesuai, kode OTP akan dikirim ke email terdaftar. Periksa Kotak Masuk atau Spam.";

function mac(key, text) {
  return createHmac("sha256", key)
    .update(text, "utf8")
    .digest("hex");
}

async function processOtp(input, challengeId, config) {

  try {

    async function processOtp(input, challengeId, config) {

  try {

    // Membuat OTP acak 6 digit.
    const code = String(randomInt(1000000)).padStart(6, "0");

    const otpMac = mac(
      config.key,
      "pmkri-email-otp:v1:" + challengeId + ":" + code
    );

    // Membuat OTP acak 6 digit.
    const code = String(randomInt(1000000)).padStart(6, "0");

    const otpMac = mac(
      config.key,
      "pmkri-email-otp:v1:" + challengeId + ":" + code
    );

    // Menghubungkan API dengan fungsi OTP Supabase.
    const result = await fetch(
      new URL(
        "/rest/v1/rpc/request_member_email_otp",
        config.url
      ),
      {
        method: "POST",
        redirect: "error",
        signal: AbortSignal.timeout(8000),
        headers: {
          apikey: config.supabaseKey,
          "Content-Type": "application/json",
          Accept: "application/json"
        },
        body: JSON.stringify({
          p_full_name: input.full_name,
          p_entry_year: input.entry_year,
          p_email: input.email,
          p_challenge_id: challengeId,
          p_otp_mac: otpMac,
          p_ip_key: config.ipKey
        })
      }
    );

    if (!result.ok) {
      console.warn("OTP_RPC_FAILED", {
        status: result.status
      });
      return;
    }

    const member = await result.json();

    if (member === null) {
      return;
    }

    const email =
      typeof member?.email === "string"
        ? member.email.trim()
        : "";

    if (
      email.length > 254 ||
      !EMAIL.test(email) ||
      email.toLowerCase() !== input.email ||
      typeof member.full_name !== "string"
    ) {
      console.warn("OTP_RPC_INVALID_DATA");
      return;
    }

    // Konfigurasi pengiriman email.
    const mailer = nodemailer.createTransport({
      host: config.smtp.host,
      port: config.smtp.port,
      secure: config.smtp.secure,
      requireTLS: !config.smtp.secure,

      auth: {
        user: config.smtp.user,
        pass: config.smtp.pass
      },

      connectionTimeout: 7000,
      greetingTimeout: 7000,
      socketTimeout: 12000,
      dnsTimeout: 5000,
      disableFileAccess: true,
      disableUrlAccess: true
    });

    try {

      
      // Mengirim OTP otomatis melalui email.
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
          address: config.smtp.user
        },
        to: { address: email },
        subject: "Kode OTP Login Anggota | PMKRI Cabang Makassar",

        text: [
          "PMKRI Cabang Makassar - Sanctus Albertus Magnus",
          "",
          "Salam sejahtera, " + member.full_name + ".",
          "Kode OTP login anggota Anda:",
          code,
          "",
          "Kode berlaku 5 menit dan hanya dapat digunakan sekali.",
          "Masukkan kode pada halaman login anggota yang sedang Anda buka.",
          "Jangan bagikan kode ini kepada siapa pun.",
          "Jika Anda tidak meminta kode ini, abaikan email ini.",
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
<h2 style="margin:0 0 18px;color:#650000;font-size:23px;text-align:center;">Verifikasi Login Anggota</h2>

<p>Salam sejahtera, <strong>${safeName}</strong>.</p>

<p>Gunakan kode berikut untuk menyelesaikan proses login ke Ruang Anggota PMKRI Cabang Makassar.</p>

<table role="presentation" width="100%" cellspacing="0" cellpadding="0">
<tr><td align="center" style="padding:20px 8px;background:#F9F3EE;border:1px solid #e4d4c6;border-radius:8px;">
<div style="font-size:12px;font-weight:bold;color:#650000;letter-spacing:1px;">KODE OTP ANDA</div>
<div style="font-family:Arial,sans-serif;font-size:34px;letter-spacing:5px;color:#650000;font-weight:bold;margin:10px 0;">${code}</div>
<div style="font-size:13px;color:#555555;">Berlaku 5 menit &bull; Sekali pakai</div>
</td></tr>
</table>

<p>Masukkan kode ini pada halaman login anggota yang sedang Anda buka.</p>

<p style="background:#fff7e6;border-left:3px solid #D4AF37;padding:12px;font-size:13px;">Demi keamanan, jangan bagikan kode ini kepada siapa pun, termasuk administrator.</p>

<p style="font-size:13px;">Jika Anda tidak meminta kode ini, abaikan email ini.</p>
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
        Array.isArray(info.accepted) &&
        info.accepted.length === 1
      ) {

        console.info("OTP_EMAIL_ACCEPTED");

      } else {

        console.warn("OTP_EMAIL_NOT_CONFIRMED");

      }

    } finally {

      mailer.close();

    }

  } catch {

    // Tidak mencatat kode OTP atau informasi rahasia.
    console.warn("OTP_BACKGROUND_FAILED");

  }

}

module.exports = async (req, res) => {

  res.setHeader("Cache-Control", "no-store");

  res.setHeader(
    "X-Content-Type-Options",
    "nosniff"
  );

  res.setHeader(
    "Cross-Origin-Resource-Policy",
    "same-origin"
  );

  const fail = (status, message) =>
    res.status(status).json({
      ok: false,
      message
    });

  // Pemeriksaan metode permintaan.
  if (req.method !== "POST") {

    res.setHeader("Allow", "POST");

    return fail(
      405,
      "Gunakan formulir login anggota."
    );

  }

  // Pemeriksaan asal permintaan.
  if (
    typeof req.headers.host !== "string" ||
    req.headers.origin !== "https://" + req.headers.host ||
    req.headers["sec-fetch-site"] === "cross-site"
  ) {

    return fail(
      403,
      "Asal permintaan ditolak."
    );

  }

  if (
    !/^application\/json(?:\s*;|$)/i.test(
      req.headers["content-type"] || ""
    )
  ) {

    return fail(
      415,
      "Format permintaan harus JSON."
    );

  }

  // Mengizinkan pengujian OTP di Preview dan Production.

if (
  process.env.VERCEL_ENV !== "preview" &&
  process.env.VERCEL_ENV !== "production"
) {

  return fail(
    503,
    "Fitur OTP belum tersedia."
  );

}

  let body = req.body;

  try {

    if (typeof body === "string") {
      body = JSON.parse(body);
    }

  } catch {

    return fail(
      400,
      "Data formulir tidak valid."
    );

  }

  // Memeriksa kelengkapan formulir anggota.
  if (
    !body ||
    Array.isArray(body) ||
    typeof body !== "object" ||
    typeof body.full_name !== "string" ||
    typeof body.entry_year !== "number" ||
    typeof body.email !== "string"
  ) {

    return fail(
      400,
      "Lengkapi nama, tahun masuk PMKRI, dan email."
    );

  }

  const input = {

    full_name: body.full_name.trim(),

    entry_year: body.entry_year,

    email: body.email.trim().toLowerCase()

  };

  if (
    input.full_name.length < 1 ||
    input.full_name.length > 200 ||
    !Number.isInteger(input.entry_year) ||
    input.entry_year < 1900 ||
    input.entry_year > 2100 ||
    input.email.length > 254 ||
    !EMAIL.test(input.email)
  ) {

    return fail(
      400,
      "Data formulir belum sesuai."
    );

  }

  // Membaca Environment Variables Vercel.
  const {

    OTP_HMAC_SECRET,
    SUPABASE_URL,
    SUPABASE_SECRET_KEY,
    SMTP_HOST,
    SMTP_PORT,
    SMTP_SECURE,
    SMTP_USER,
    SMTP_PASS

  } = process.env;

  if (
    !OTP_HMAC_SECRET ||
    !/^[a-f0-9]{64}$/i.test(OTP_HMAC_SECRET) ||
    !SUPABASE_URL ||
    !SUPABASE_SECRET_KEY ||
    !SMTP_HOST ||
    !SMTP_USER ||
    !EMAIL.test(SMTP_USER) ||
    !SMTP_PASS ||
    !(
      (SMTP_PORT === "465" && SMTP_SECURE === "true") ||
      (SMTP_PORT === "587" && SMTP_SECURE === "false")
    )
  ) {

    console.warn("OTP_CONFIG_INCOMPLETE");

    return fail(
      503,
      "Konfigurasi OTP belum lengkap."
    );

  }

  let url;

  try {

    url = new URL(SUPABASE_URL);

    if (
      url.protocol !== "https:" ||
      url.username ||
      url.password
    ) {
      throw Error();
    }

  } catch {

    console.warn("OTP_CONFIG_URL_INVALID");

    return fail(
      503,
      "Konfigurasi OTP belum lengkap."
    );

  }

  // Mendapatkan IP dari header Vercel.
  const rawIp =
    req.headers["x-vercel-forwarded-for"];

  if (
    typeof rawIp !== "string" ||
    !isIP(rawIp.trim())
  ) {

    return fail(
      503,
      "Layanan OTP sementara tidak tersedia."
    );

  }

  let ip = rawIp.trim();

  if (isIP(ip) === 6) {

    ip = new URL(
      "http://[" + ip + "]/"
    ).hostname;

  }

  const key = Buffer.from(
    OTP_HMAC_SECRET,
    "hex"
  );

  const challengeId = randomUUID();

  const config = {

    key,

    url,

    supabaseKey: SUPABASE_SECRET_KEY,

    ipKey: mac(
      key,
      "pmkri-otp-ip:v1:" + ip
    ),

    smtp: {
      host: SMTP_HOST,
      port: Number(SMTP_PORT),
      secure: SMTP_SECURE === "true",
      user: SMTP_USER,
      pass: SMTP_PASS
    }

  };

  try {

    const { waitUntil } =
      await import("@vercel/functions");

    if (typeof waitUntil !== "function") {
      throw Error();
    }

    // Pengiriman email berjalan di belakang respons API.
    waitUntil(
      processOtp(input, challengeId, config)
    );

  } catch {

    console.warn("OTP_JOB_UNAVAILABLE");

    return fail(
      503,
      "Layanan OTP sementara tidak tersedia."
    );

  }

  return res.status(202).json({

    ok: true,

    challenge_id: challengeId,

    message: GENERIC

  });

};
