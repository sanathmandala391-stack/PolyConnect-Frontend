const SBTET_API_BASE = "https://www.sbtet.telangana.gov.in/api/api";
const ALLOWED_PATH_RE = /^(AdminService|PreExamination|Results)\/[A-Za-z0-9_/-]+$/;

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate");
  res.setHeader("X-Relay-Region", process.env.VERCEL_REGION || "bom1");

  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const parsedUrl = new URL(req.url || "/", "https://polyconnect.local");
  const rawQueryPath = Array.isArray(req.query?.path) ? req.query.path.join("/") : req.query?.path;
  const fallbackPath = parsedUrl.pathname.replace(/^\/api\/sbtet-relay\/?/, "");
  const targetPath = String(rawQueryPath || fallbackPath || "").replace(/^\/+/, "");

  if (!ALLOWED_PATH_RE.test(targetPath) || targetPath.includes("..")) {
    return res.status(400).json({ error: "Invalid SBTET endpoint path" });
  }

  const upstreamParams = new URLSearchParams();
  for (const [key, value] of parsedUrl.searchParams.entries()) {
    if (key === "path" || key === "_t") continue;
    upstreamParams.append(key, value);
  }
  const qs = upstreamParams.toString();
  const targetUrl = `${SBTET_API_BASE}/${targetPath}${qs ? `?${qs}` : ""}`;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 20000);

  try {
    const upstreamRes = await fetch(targetUrl, {
      method: "GET",
      headers: {
        Accept: "application/json, text/plain, */*",
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
      },
      signal: controller.signal,
    });

    const bodyText = await upstreamRes.text();
    const contentType = upstreamRes.headers.get("content-type") || "application/json; charset=utf-8";
    res.setHeader("Content-Type", contentType);
    return res.status(upstreamRes.status).send(bodyText);
  } catch (err) {
    const timedOut = err?.name === "AbortError";
    return res.status(timedOut ? 504 : 502).json({
      error: "Failed to reach SBTET upstream service",
      detail: err?.message || "Upstream error",
    });
  } finally {
    clearTimeout(timeoutId);
  }
}
