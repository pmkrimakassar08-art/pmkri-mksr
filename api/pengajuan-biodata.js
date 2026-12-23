// PMKRI Makassar - API pengajuan perubahan biodata.
const { createHash } = require("node:crypto");

const FIELDS = new Set([
  "full_name", "phone", "address", "university", "faculty", "study_program"
]);

function readDeviceToken(cookieHeader) {
  if (typeof cookieHeader !== "string") return null;
  const matches = cookieHeader.split(";")
    .map(part => part.trim())
    .filter(part => part.startsWith("__Host-pmkri="))
    .map(part => part.slice("__Host-pmkri=".length));
  return matches.length === 1 && /^[a-f0-9]{64}$/.test(matches[0])
    ? matches[0] : null;
}

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "private, no-store");
  res.setHeader("Vary", "Cookie");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Cross-Origin-Resource-Policy", "same-origin");

  const fail = (status, message) =>
    res.status(status).json({ ok: false, message });

  if (!["GET", "POST"].includes(req.method)) {
    res.setHeader("Allow", "GET, POST");
    return fail(405, "Metode permintaan tidak diizinkan.");
  }

  const { origin, host } = req.headers;
  if (typeof host !== "string" ||
      req.headers["sec-fetch-site"] === "cross-site" ||
      (origin && origin !== "https://" + host) ||
      (req.method === "POST" && origin !== "https://" + host)) {
    return fail(403, "Asal permintaan ditolak.");
  }

  const token = readDeviceToken(req.headers.cookie);
  if (!token) return fail(401, "Sesi belum aktif. Silakan login anggota.");

  const { SUPABASE_URL: url, SUPABASE_SECRET_KEY: key } = process.env;
  if (!url || !key) return fail(503, "Konfigurasi server belum lengkap.");

  const hash = createHash("sha256").update(token).digest("hex");
  let rpc = "get_member_profile_requests";
  let payload = { p_device_hash: hash };

  if (req.method === "POST") {
    if (!/^application\/json(?:\s*;|$)/i.test(req.headers["content-type"] || "")) {
      return fail(415, "Format permintaan harus JSON.");
    }

    let body = req.body;
    try {
      if (typeof body === "string") {
        if (body.length > 12000) return fail(413, "Data terlalu panjang.");
        body = JSON.parse(body);
      }
    } catch {
      return fail(400, "Data formulir tidak valid.");
    }

    if (!body || typeof body !== "object" || Array.isArray(body) ||
        !FIELDS.has(body.field_name) ||
        typeof body.new_value !== "string" ||
        typeof body.reason !== "string") {
      return fail(400, "Lengkapi jenis data, data baru, dan alasan pengajuan.");
    }

    const value = body.new_value.trim();
    const reason = body.reason.trim();
    const maxLength = body.field_name === "address" ? 500 :
      body.field_name === "phone" ? 30 : 150;

    if (!value || value.length > maxLength ||
        /[\x00-\x1f\x7f]/.test(value) ||
        reason.length < 5 || reason.length > 1000) {
      return fail(400, "Periksa data baru dan alasan pengajuan.");
    }

    rpc = "submit_member_profile_request";
    payload = {
      p_device_hash: hash,
      p_field_name: body.field_name,
      p_new_value: value,
      p_reason: reason
    };
  }

  try {
    const base = new URL(url);
    if (base.protocol !== "https:" || base.username || base.password) {
      throw new Error("Konfigurasi tidak valid.");
    }

    const result = await fetch(new URL("/rest/v1/rpc/" + rpc, base), {
      method: "POST",
      redirect: "error",
      signal: AbortSignal.timeout(8000),
      headers: {
        apikey: key,
        "Content-Type": "application/json",
        Accept: "application/json"
      },
      body: JSON.stringify(payload)
    });

    if (!result.ok) throw new Error("RPC gagal.");
    const data = await result.json();
    if (!data || typeof data !== "object" || Array.isArray(data)) {
      throw new Error("Format RPC tidak sesuai.");
    }

    if (data.ok !== true) {
      if (data.code === "SESSION") {
        return fail(401, "Sesi tidak valid atau sudah berakhir. Silakan login kembali.");
      }
      const errors = {
        FIELD: [400, "Jenis data tidak diizinkan."],
        VALIDATION: [400, "Periksa kembali data baru dan alasan pengajuan."],
        UNCHANGED: [409, "Data baru sama dengan data saat ini."],
        PENDING: [409, "Masih ada pengajuan untuk data ini."],
        LIMIT: [429, "Batas pengajuan harian tercapai. Coba lagi nanti."]
      };
      if (typeof data.code === "string" &&
          Object.prototype.hasOwnProperty.call(errors, data.code)) {
        return fail(...errors[data.code]);
      }
      throw new Error("RPC belum terkonfirmasi.");
    }

    if (req.method === "GET") {
      if (!data.current || typeof data.current !== "object" ||
          Array.isArray(data.current) || !Array.isArray(data.requests)) {
        throw new Error("Format riwayat tidak sesuai.");
      }
      return res.status(200).json({
        ok: true,
        current: data.current,
        requests: data.requests
      });
    }

    if (typeof data.id !== "string" ||
        !/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(data.id)) {
      throw new Error("Identitas pengajuan belum terkonfirmasi.");
    }
    return res.status(201).json({
      ok: true,
      id: data.id,
      message: "Pengajuan berhasil dikirim. Menunggu persetujuan administrator."
    });
  } catch {
    return fail(503, "Layanan pengajuan belum terkonfirmasi. Periksa kembali riwayat pengajuan sebelum mencoba lagi.");
  }
};
