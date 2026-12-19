const { createHash } = require("node:crypto");

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "private, no-store");

  const fail = status =>
    res.status(status).json({ ok: false });

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return fail(405);
  }

  if (
    !req.headers.host ||
    req.headers.origin !== "https://" + req.headers.host ||
    req.headers["x-pmkri-logout"] !== "1"
  ) {
    return fail(403);
  }

  const token = req.cookies?.["__Host-pmkri"];

  if (
    typeof token === "string" &&
    /^[a-f0-9]{64}$/.test(token)
  ) {
    const {
      SUPABASE_URL,
      SUPABASE_SECRET_KEY
    } = process.env;

    if (!SUPABASE_URL || !SUPABASE_SECRET_KEY) {
      return fail(503);
    }

    try {
      const hash = createHash("sha256")
        .update(token)
        .digest("hex");

      const url = new URL(
        "/rest/v1/member_devices",
        SUPABASE_URL
      );

      url.search = new URLSearchParams({
        device_token_hash: "eq." + hash,
        revoked_at: "is.null"
      });

      const response = await fetch(url, {
        method: "PATCH",
        headers: {
          apikey: SUPABASE_SECRET_KEY,
          "Content-Type": "application/json",
          Prefer: "return=minimal"
        },
        body: JSON.stringify({
          revoked_at: new Date().toISOString()
        }),
        redirect: "error",
        signal: AbortSignal.timeout(8000)
      });

      if (response.status !== 204) {
        return fail(502);
      }

    } catch {
      return fail(502);
    }
  }

  res.setHeader(
    "Set-Cookie",
    "__Host-pmkri=; Path=/; Max-Age=0; Secure; HttpOnly; SameSite=Lax"
  );

  return res.status(200).json({
    ok: true
  });
};
