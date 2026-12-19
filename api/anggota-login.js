const { randomBytes, createHash } = require("node:crypto");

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
  if (req.headers.origin !== "https://" + req.headers.host)
    return fail(403, "Asal permintaan ditolak.");

  if (!/^application\/json(;|$)/i.test(
    req.headers["content-type"] || ""
  ))
    return fail(415, "Format harus JSON.");

  // Koneksi Supabase melalui Vercel
  const {
    SUPABASE_URL: url,
    SUPABASE_SECRET_KEY: key
  } = process.env;

  if (!url || !key)
    return fail(503, "Konfigurasi belum lengkap.");

  let body;

  try {
    body = req.body;

    if (typeof body === "string")
      body = JSON.parse(body);

  } catch {
    return fail(400, "Format data salah.");
  }

  const { nama, tahun, kode } = body || {};

  // Validasi identitas anggota
  if (
    typeof nama !== "string" ||
    !nama.trim() ||
    nama.length > 150 ||
    !["number", "string"].includes(typeof tahun) ||
    !/^\d{4}$/.test(tahun) ||
    typeof kode !== "string" ||
    !/^[a-f0-9]{32}$/i.test(kode.trim())
  )
    return fail(
      400,
      "Periksa nama, tahun masuk PMKRI dan kode aktivasi."
    );

  try {

    // Membuat token perangkat
    const token = randomBytes(32).toString("hex");

    const hash = createHash("sha256")
      .update(token)
      .digest("hex");

    // Verifikasi kode aktivasi
    const result = await fetch(
      new URL("/rest/v1/rpc/activate_member_device", url),
      {
        method: "POST",
        redirect: "error",
        signal: AbortSignal.timeout(8000),
        
        headers: {
          apikey: key,
          "Content-Type": "application/json"
        },

        body: JSON.stringify({
          p_full_name: nama.trim(),
          p_entry_year: Number(tahun),
          p_code: kode.trim().toUpperCase(),
          p_device_hash: hash
        })
      }
    );

    if (!result.ok) throw new Error();

    if (await result.json() !== true)
      return fail(
        401,
        "Data atau kode aktivasi tidak valid."
      );

    // Menyimpan sesi selama 30 hari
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
