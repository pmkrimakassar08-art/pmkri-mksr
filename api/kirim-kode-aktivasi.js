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

    const errorCode = /^[A-Z0-9_]{1,30}$/.test(rawCode)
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
    
    // 5. Membuat kode aktivasi melalui Supabase

    codeRequested = true;

    const rpcResponse = await call(
      "/rest/v1/rpc/create_activation_code",
      {
        method: "POST",
        body: JSON.stringify({
          p_member_id: member.id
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

    if (
      typeof code !== "string" ||
      !/^[A-F0-9]{32}$/.test(code)
    ) {
      return fail(
        502,
        "Pembuatan kode belum terkonfirmasi."
      );
    }

    // 6. Mengirim email kepada anggota

    const preview =
      process.env.VERCEL_ENV !== "production";

    const info = await mailer.sendMail({

      from: {
        name: "PMKRI Cabang Makassar",
        address: SMTP_USER
      },

      to: {
        address: email,
        name: ""
      },

      subject:
        (preview ? "[UJI COBA] " : "") +
        "Kode Aktivasi Anggota PMKRI Makassar",

      text: [
        "PERHIMPUNAN MAHASISWA KATOLIK REPUBLIK INDONESIA",
        "CABANG MAKASSAR - Sanctus Albertus Magnus",
        "",
        "Salam sejahtera, " + member.full_name + ".",
        "",
        "Kode aktivasi akun anggota Anda:",
        code,
        "",
        "Kode berlaku 24 jam sejak diterbitkan dan hanya dapat digunakan sekali.",
        "Buka: " + LOGIN_URL,
        "Masukkan nama lengkap, tahun masuk PMKRI, dan kode tersebut.",
        "Jangan bagikan kode kepada siapa pun.",
        "",
        "Jika Anda tidak meminta aktivasi, hubungi administrator PMKRI.",
        "",
        "Pro Ecclesia et Patria"
      ].join("\n")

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
