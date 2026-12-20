// PMKRI Makassar - verifikasi OTP dan sesi perangkat.
// Khusus tahap pengujian; API login lama tidak diubah.

const {
  randomBytes,
  createHash,
  createHmac
} = require("node:crypto");

const { isIP } = require("node:net");

const UUID = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i;

const OTP = /^[0-9]{6}$/;

const INVALID =
  "Kode OTP salah, kedaluwarsa, atau tidak dapat digunakan. Periksa kode atau minta kode baru setelah batas waktu.";

function mac(key, text) {

  return createHmac("sha256", key)
    .update(text, "utf8")
    .digest("hex");

}

module.exports = async (req, res) => {

  res.setHeader(
    "Cache-Control",
    "private, no-store"
  );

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

  // Membaca data formulir.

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

  // Pemeriksaan format OTP 6 digit.

  if (
    !body ||
    typeof body !== "object" ||
    Array.isArray(body) ||
    typeof body.challenge_id !== "string" ||
    !UUID.test(body.challenge_id) ||
    typeof body.code !== "string" ||
    !OTP.test(body.code)
  ) {

    return fail(
      400,
      "Masukkan kode OTP 6 digit dengan benar."
    );

  }

  // Membaca Environment Variables.

  const {

    OTP_HMAC_SECRET,
    SUPABASE_URL,
    SUPABASE_SECRET_KEY

  } = process.env;

  if (
    !OTP_HMAC_SECRET ||
    !/^[a-f0-9]{64}$/i.test(OTP_HMAC_SECRET) ||
    !SUPABASE_URL ||
    !SUPABASE_SECRET_KEY
  ) {

    console.warn("OTP_VERIFY_CONFIG_INCOMPLETE");

    return fail(
      503,
      "Konfigurasi OTP belum lengkap."
    );

  }

  try {

    const url = new URL(SUPABASE_URL);

    if (
      url.protocol !== "https:" ||
      url.username ||
      url.password
    ) {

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

    const challengeId =
      body.challenge_id.toLowerCase();

    // Membentuk MAC OTP.

    const otpMac = mac(
      key,
      "pmkri-email-otp:v1:" +
        challengeId +
        ":" +
        body.code
    );

    const ipKey = mac(
      key,
      "pmkri-otp-ip:v1:" + ip
    );

    // Membuat token sesi perangkat.

    const deviceToken =
      randomBytes(32).toString("hex");

    const deviceHash =
      createHash("sha256")
        .update(deviceToken)
        .digest("hex");

    // Verifikasi OTP melalui Supabase.

    const response = await fetch(

      new URL(
        "/rest/v1/rpc/verify_member_email_otp",
        url
      ),

      {

        method: "POST",

        redirect: "error",

        signal: AbortSignal.timeout(8000),

        headers: {

          apikey: SUPABASE_SECRET_KEY,

          "Content-Type": "application/json",

          Accept: "application/json"

        },

        body: JSON.stringify({

          p_challenge_id: challengeId,

          p_otp_mac: otpMac,

          p_device_hash: deviceHash,

          p_ip_key: ipKey

        })

      }

    );

    if (!response.ok) {

      console.warn("OTP_VERIFY_RPC_FAILED", {
        status: response.status
      });

      return fail(
        503,
        "Verifikasi belum terkonfirmasi. Coba lagi. Jika kode tidak berlaku, minta OTP baru."
      );

    }

    const verified = await response.json();

    // OTP tidak valid.

    if (verified === false) {

      return fail(
        401,
        INVALID
      );

    }

    if (verified !== true) {

      console.warn("OTP_VERIFY_RPC_INVALID_DATA");

      return fail(
        503,
        "Verifikasi belum terkonfirmasi."
      );

    }

    // OTP berhasil diverifikasi.
    // Membuat cookie sesi perangkat selama 30 hari.

    res.setHeader(

      "Set-Cookie",

      "__Host-pmkri=" +
        deviceToken +
        "; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=2592000"

    );

    return res.status(200).json({

      ok: true,

      message: "Login berhasil.",

      redirect: "/anggota.html"

    });

  } catch {

    console.warn("OTP_VERIFY_FAILED");

    return fail(
      503,
      "Verifikasi belum terkonfirmasi. Coba lagi. Jika kode tidak berlaku, minta OTP baru."
    );

  }

};
