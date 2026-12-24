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

  const gagal = (status, message) =>
    res.status(status).json({ ok: false, message });

  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return gagal(405, "Gunakan GET.");
  }

  // 1. Pemeriksaan sesi perangkat

  const token = readDeviceToken(req.headers.cookie);

  if (
    typeof token !== "string" ||
    !/^[a-f0-9]{64}$/.test(token)
  )
    return gagal(
      401,
      "Silakan login terlebih dahulu."
    );

  // 2. Konfigurasi Supabase

  const {
    SUPABASE_URL,
    SUPABASE_SECRET_KEY
  } = process.env;

  if (!SUPABASE_URL || !SUPABASE_SECRET_KEY)
    return gagal(
      503,
      "Konfigurasi server belum lengkap."
    );

  let tahap = "SESI";
  let kode = "KONEKSI";

  // 3. Fungsi membaca database

  async function baca(tabel, filter) {

    const url = new URL(
      "/rest/v1/" + tabel,
      SUPABASE_URL
    );

    url.search = new URLSearchParams(filter);

    const r = await fetch(url, {
      headers: {
        apikey: SUPABASE_SECRET_KEY
      },
      redirect: "error",
      signal: AbortSignal.timeout(8000)
    });

    if (!r.ok) {

      kode = "HTTP" + r.status;

      const e = await r.json().catch(() => null);

      if (/^(PGRST\d{3}|[0-9A-Z]{5})$/.test(e?.code))
        kode += "-" + e.code;

      throw new Error();
    }

    const data = await r.json();

    if (!Array.isArray(data))
      throw new Error();

    return data;
  }

  try {

    // 4. Verifikasi perangkat anggota

    const hash = createHash("sha256")
      .update(token)
      .digest("hex");

    const sesi = await baca("member_devices", {

      select: "member_id",
      device_token_hash: "eq." + hash,
      verified_at: "not.is.null",
      revoked_at: "is.null",
      expires_at: "gt." + new Date().toISOString(),
      limit: 2

    });

    if (sesi.length !== 1 || !sesi[0].member_id)
      return gagal(
        401,
        "Sesi tidak berlaku."
      );

    // 5. Mengambil identitas anggota

    const id = "eq." + sesi[0].member_id;

    tahap = "PROFIL";
    const [m] = await baca("members", {

      select: [
        "full_name",
        "entry_year",
        "nia",
        "gender",
        "university",
        "faculty",
        "study_program",
        "campus_entry_year",
        "commissariat_name",
        "commissariat_code",
        "position",
        "photo_path",
        "signature_path"
      ].join(","),

      id,
      membership_status: "eq.active",
      limit: 1

    });

    if (!m)
      return gagal(
        403,
        "Anggota tidak aktif atau tidak ditemukan."
      );

    // 6. Mengambil pasfoto anggota

    if (req.query?.foto === "1") {

      tahap = "FOTO";

      const file = m.photo_path;

      if (!file)
        return gagal(
          404,
          "Pasfoto belum tersedia."
        );

      if (
        !/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}\.(jpg|jpeg|png|webp)$/i.test(file)
      )
        return gagal(
          422,
          "Nama file pasfoto perlu diperiksa."
        );

      const url = new URL(
        "/storage/v1/object/authenticated/member-photos/" +
        file,
        SUPABASE_URL
      );

      const foto = await fetch(url, {

        headers: {
          apikey: SUPABASE_SECRET_KEY
        },

        redirect: "error",
        signal: AbortSignal.timeout(8000)

      });

      if (!foto.ok)
        return gagal(
          502,
          "FOTO-HTTP" + foto.status
        );

      const tipe = foto.headers
        .get("content-type")
        ?.split(";")[0];

      if (
        !["image/jpeg", "image/png", "image/webp"]
          .includes(tipe)
      )
        return gagal(
          415,
          "Format pasfoto tidak didukung."
        );

      const data = Buffer.from(
        await foto.arrayBuffer()
      );

      if (!data.length || data.length > 2 * 1024 * 1024)
        return gagal(
          422,
          "Ukuran pasfoto tidak sesuai."
        );

      res.setHeader("Content-Type", tipe);

      res.setHeader(
        "X-Content-Type-Options",
        "nosniff"
      );

      res.setHeader(
        "Cross-Origin-Resource-Policy",
        "same-origin"
      );

      return res.status(200).send(data);

    }
      // Mengambil tanda tangan milik anggota
if (req.query?.ttd === "1") {

  tahap = "TANDA-TANGAN";

  const file = m.signature_path;

  if (!file)
    return gagal(
      404,
      "Tanda tangan belum tersedia."
    );

  if (
    typeof file !== "string" ||
    !/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}\/[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}\.png$/i.test(file) ||
    file.split("/")[0].toLowerCase() !==
      String(sesi[0].member_id).toLowerCase()
  )
    return gagal(
      422,
      "Lokasi tanda tangan tidak valid."
    );

  const url = new URL(
    "/storage/v1/object/authenticated/member-signatures/" +
    file,
    SUPABASE_URL
  );

  const ttd = await fetch(url, {
    headers: {
      apikey: SUPABASE_SECRET_KEY
    },
    redirect: "error",
    signal: AbortSignal.timeout(8000)
  });

  if (!ttd.ok)
    return gagal(
      502,
      "Tanda tangan gagal dimuat."
    );

  const tipe = ttd.headers
    .get("content-type")
    ?.split(";")[0];

  if (tipe !== "image/png")
    return gagal(
      415,
      "Format tanda tangan tidak didukung."
    );

  const data = Buffer.from(
    await ttd.arrayBuffer()
  );

  if (!data.length || data.length > 2 * 1024 * 1024)
    return gagal(
      422,
      "Ukuran tanda tangan tidak sesuai."
    );

  res.setHeader("Content-Type", "image/png");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Cross-Origin-Resource-Policy", "same-origin");

  return res.status(200).send(data);

}
    // 7. Mengambil KTA milik anggota

    tahap = "KTA";

    const [kartu] = await baca("member_cards", {

     select: "card_number,verification_token,issued_at",
      member_id: id,
      card_status: "eq.active",
      revoked_at: "is.null",

      or: "(expires_at.is.null,expires_at.gt." +
          new Date().toISOString() + ")",

      order: "issued_at.desc.nullslast",
      limit: 1

    });

    // 8. Mengirim biodata anggota

     const { photo_path, signature_path, ...profile } = m;

return res.status(200).json({

  ok: true,

  profile: {
    ...profile,
    photo_path: photo_path
      ? "/api/anggota-saya?foto=1"
      : null,
    signature_available: Boolean(signature_path)
  },

  card: kartu ?? null,

      nama: m.full_name,

      nia: m.nia,

      jenis_kelamin: m.gender,

      universitas: m.university,

      fakultas: m.faculty,

      program_studi: m.study_program,

      tahun_kampus: m.campus_entry_year,

      tahun: m.entry_year,

      komisariat: m.commissariat_name,

      kode_komisariat: m.commissariat_code,

      jabatan: m.position,

      foto: m.photo_path
        ? "/api/anggota-saya?foto=1"
        : null,

     nomor_kta: kartu?.card_number ?? null,

     verification_token: kartu?.verification_token ?? null

    });

  } catch {

    return gagal(
      503,
      "Data belum dapat dimuat. " +
      tahap + "-" + kode
    );

  }

};
