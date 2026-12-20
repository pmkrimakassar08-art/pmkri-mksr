const { createHash } = require("node:crypto");

function readDeviceToken(cookieHeader) {
  if (typeof cookieHeader !== "string") return null;

  const matches = cookieHeader
    .split(";")
    .map((part) => part.trim())
    .filter((part) => part.startsWith("__Host-pmkri="))
    .map((part) => part.slice("__Host-pmkri=".length));

  if (
    matches.length !== 1 ||
    !/^[a-f0-9]{64}$/.test(matches[0])
  ) {
    return null;
  }

  return matches[0];
}

module.exports = async (req, res) => {

  res.setHeader("Cache-Control", "private, no-store");
  res.setHeader("Vary", "Cookie");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader(
    "Cross-Origin-Resource-Policy",
    "same-origin"
  );

  const fail = (status, message) =>
    res.status(status).json({
      ok: false,
      message
    });

  // Pemeriksaan metode
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return fail(405, "Gunakan metode GET.");
  }

  const { origin, host } = req.headers;

  if (
    req.headers["sec-fetch-site"] === "cross-site" ||
    (origin && origin !== "https://" + host)
  ) {
    return fail(403, "Asal permintaan ditolak.");
  }

  // Membaca sesi login anggota
  const token = readDeviceToken(req.headers.cookie);

  if (!token) {
    return fail(
      401,
      "Sesi belum aktif. Silakan login anggota."
    );
  }

  const {
    SUPABASE_URL: url,
    SUPABASE_SECRET_KEY: key
  } = process.env;

  if (!url || !key) {
    return fail(
      503,
      "Konfigurasi server belum lengkap."
    );
  }

  try {

    // Membuat hash token perangkat
    const hash = createHash("sha256")
      .update(token)
      .digest("hex");

    // Mengambil profil melalui Supabase
    const result = await fetch(
      new URL(
        "/rest/v1/rpc/get_member_session_profile",
        url
      ),
      {
        method: "POST",
        redirect: "error",
        signal: AbortSignal.timeout(8000),

        headers: {
          apikey: key,
          "Content-Type": "application/json"
        },

        body: JSON.stringify({
          p_device_hash: hash
        })
      }
    );

    if (!result.ok) {
      throw new Error("RPC gagal.");
    }

    const data = await result.json();

    if (data === null) {
      return fail(
        401,
        "Sesi tidak valid atau sudah berakhir. Hubungi admin untuk aktivasi ulang."
      );
    }

    if (
      typeof data !== "object" ||
      Array.isArray(data) ||
      !data.profile ||
      typeof data.profile !== "object" ||
      Array.isArray(data.profile) ||
      !("card" in data) ||
      (
        data.card !== null &&
        (
          typeof data.card !== "object" ||
          Array.isArray(data.card)
        )
      )
    ) {
      throw new Error("Format hasil RPC tidak sesuai.");
    }

    // Menampilkan profil dan KTA milik anggota
    return res.status(200).json({
      ok: true,
      profile: data.profile,
      card: data.card
    });

  } catch {

    return fail(
      503,
      "Profil belum dapat dimuat. Coba lagi."
    );

  }
};
