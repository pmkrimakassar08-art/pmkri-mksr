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

    // Pengujian sementara hanya untuk Anggota Percobaan.
    if (
      input.full_name.toLowerCase() !== "anggota percobaan" ||
      input.entry_year !== 2025
    ) {
      return;
    }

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
      const info = await mailer.sendMail({

        from: {
          name: "PMKRI Cabang Makassar",
          address: config.smtp.user
        },

        to: {
          address: email
        },

        subject: "[UJI COBA] Kode OTP Anggota PMKRI Makassar",

        text: [
          "PERHIMPUNAN MAHASISWA KATOLIK REPUBLIK INDONESIA",
          "CABANG MAKASSAR - Sanctus Albertus Magnus",
          "",
          "Salam sejahtera, " + member.full_name + ".",
          "",
          "Kode OTP login anggota Anda:",
          code,
          "",
          "Kode berlaku 5 menit sejak dibuat dan hanya dapat digunakan sekali.",
          "Masukkan kode pada halaman login anggota yang sedang Anda buka.",
          "Jangan bagikan kode kepada siapa pun.",
          "",
          "Jika Anda tidak meminta kode ini, abaikan email ini.",
          "",
          "Pro Ecclesia et Patria"
        ].join("\n")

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
