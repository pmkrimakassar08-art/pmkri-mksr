const { createHash } = require("node:crypto");

module.exports = async (req, res) => {

  res.setHeader("Cache-Control", "private, no-store");
  res.setHeader("Vary", "Cookie");

  const gagal = (status, message) =>
    res.status(status).json({ ok: false, message });

  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return gagal(405, "Gunakan GET.");
  }

  // Memeriksa sesi perangkat anggota
  const token = req.cookies?.["__Host-pmkri"];

  if (
    typeof token !== "string" ||
    !/^[a-f0-9]{64}$/.test(token)
  )
    return gagal(
      401,
      "Silakan login terlebih dahulu."
    );

  const {
    SUPABASE_URL,
    SUPABASE_SECRET_KEY
  } = process.env;

  if (!SUPABASE_URL || !SUPABASE_SECRET_KEY)
    return gagal(
      503,
      "Konfigurasi server belum lengkap."
    );

  try {

    const hash = createHash("sha256")
      .update(token)
      .digest("hex");

    const url = new URL(
      "/rest/v1/member_devices",
      SUPABASE_URL
    );

    url.search = new URLSearchParams({
      select: "members!member_id!inner(full_name,entry_year,member_cards!member_id(card_number))",
      device_token_hash: "eq." + hash,
      verified_at: "not.is.null",
      revoked_at: "is.null",
      expires_at: "gt.now",
      "members.membership_status": "eq.active",
      "members.member_cards.card_status": "eq.active",
      "members.member_cards.revoked_at": "is.null",
      "members.member_cards.or":
        "(expires_at.is.null,expires_at.gt.now)",
      limit: "2"
    });

    const result = await fetch(url, {
      headers: {
        apikey: SUPABASE_SECRET_KEY
      },
      redirect: "error",
      signal: AbortSignal.timeout(8000)
    });

    if (!result.ok) throw new Error();

    const rows = await result.json();

    if (
      !Array.isArray(rows) ||
      rows.length !== 1 ||
      !rows[0].members
    )
      return gagal(
        401,
        "Sesi tidak berlaku atau anggota tidak aktif."
      );

    const m = rows[0].members;

    return res.status(200).json({
      ok: true,
      nama: m.full_name,
      tahun: m.entry_year,
      nomor_kta:
        m.member_cards[0]?.card_number ?? null
    });

  } catch {

    return gagal(
      503,
      "Data anggota belum dapat dimuat."
    );

  }

};
