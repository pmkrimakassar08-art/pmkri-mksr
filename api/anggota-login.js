
const { randomBytes, createHash, createHmac } = require("node:crypto");
const { isIP } = require("node:net");

module.exports = async (req, res) => {

  res.setHeader("Cache-Control", "no-store");

  const fail = (n, message) =>
    res.status(n).json({ ok: false, message });

  // Pemeriksaan metode login
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return fail(405, "Gunakan formulir login.");
  }

  // Pemeriksaan asal permintaan
  if (
    typeof req.headers.host !== "string" ||
    req.headers.origin !== "https://" + req.headers.host
  ) {
    return fail(403, "Asal permintaan ditolak.");
  }

  if (!/^application\/json(;|$)/i.test(
    req.headers["content-type"] || ""
  )) {
    return fail(415, "Format harus JSON.");
  }

  const {
    SUPABASE_URL: url,
    SUPABASE_SECRET_KEY: key,
    OTP_HMAC_SECRET
  } = process.env;

  if (!url || !key) {
    return fail(503, "Konfigurasi belum lengkap.");
  }

  let body;

  try {
    body = req.body;

    if (typeof body === "string") {
      body = JSON.parse(body);
    }
  } catch {
    return fail(400, "Format data salah.");
  }

  const { nama, tahun, kode } = body || {};

  const normalizedCode =
    typeof kode === "string" && kode.length <= 64
      ? kode.trim().toUpperCase()
      : "";

  const isMks = /^MKS-[0-9]{8}$/.test(normalizedCode);

  const isLegacy = /^[A-F0-9]{32}$/.test(normalizedCode);

  // Menerima format baru dan lama selama masa transisi
  if (
    typeof nama !== "string" ||
    !nama.trim() ||
    nama.length > 150 ||
    !["number", "string"].includes(typeof tahun) ||
    !/^\d{4}$/.test(tahun) ||
    (!isMks && !isLegacy)
  ) {
    return fail(
      400,
      "Periksa nama, tahun masuk PMKRI dan kode aktivasi."
    );
  }

  try {
    let rpcName = "activate_member_device";
    let ipKey;

    // Kode MKS menggunakan fungsi verifikasi versi 2
    if (isMks) {
      const rawIp = req.headers["x-vercel-forwarded-for"];

      if (
        typeof rawIp !== "string" ||
        !isIP(rawIp.trim()) ||
        !OTP_HMAC_SECRET ||
        !/^[a-f0-9]{64}$/i.test(OTP_HMAC_SECRET)
      ) {
        return fail(
          503,
          "Layanan aktivasi sementara tidak tersedia."
        );
      }

      let ip = rawIp.trim();

      if (isIP(ip) === 6) {
        ip = new URL("http://[" + ip + "]/").hostname;
      }

      ipKey = createHmac(
        "sha256",
        Buffer.from(OTP_HMAC_SECRET, "hex")
      )
        .update("pmkri-activation-ip:v2:" + ip)
        .digest("hex");

      rpcName = "activate_member_device_v2";
    }

    // Membuat token perangkat
    const token = randomBytes(32).toString("hex");

    const hash = createHash("sha256")
      .update(token)
      .digest("hex");

    const payload = {
      p_full_name: nama.trim(),
      p_entry_year: Number(tahun),
      p_code: normalizedCode,
      p_device_hash: hash
    };

    if (isMks) {
      payload.p_ip_key = ipKey;
    }

    // Verifikasi kode di Supabase
    const result = await fetch(
      new URL("/rest/v1/rpc/" + rpcName, url),
      {
        method: "POST",
        redirect: "error",
        signal: AbortSignal.timeout(8000),
        headers: {
          apikey: key,
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      }
    );

    if (!result.ok) {
      throw new Error();
    }

    if (await result.json() !== true) {
      return fail(
        401,
        "Data atau kode aktivasi tidak valid, kedaluwarsa, atau telah digunakan."
      );
    }

    // Menyimpan sesi perangkat selama 30 hari
    res.setHeader(
      "Set-Cookie",
      "__Host-pmkri=" + token +
      "; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=2592000"
    );

    return res.status(200).json({
      ok: true
    });

  } catch {
    return fail(
      503,
      "Aktivasi belum terkonfirmasi. Hubungi admin."
    );
  }
};
