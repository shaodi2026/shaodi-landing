let cache = { base: "", at: 0 };
async function upstream() {
  if (cache.base && Date.now() - cache.at < 60000) return cache.base;
  const r = await fetch("https://go.shaodi.cn/bind-config.json");
  const c = await r.json();
  cache = { base: c.upstream || c.base, at: Date.now() };
  return cache.base;
}
const cors = {
  "Access-Control-Allow-Origin": "https://go.shaodi.cn",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};
export default async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  try {
    const base = await upstream();
    const u = new URL(req.url);
    const headers = { "X-Pinggy-No-Screen": "1" };
    const ct = req.headers.get("content-type");
    if (ct) headers["Content-Type"] = ct;
    const auth = req.headers.get("authorization");
    if (auth) headers["Authorization"] = auth;
    const init = { method: req.method, headers };
    if (req.method === "POST") init.body = await req.text();
    const r = await fetch(base + u.pathname + u.search, init);
    const text = await r.text();
    return new Response(text, { status: r.status, headers: { ...cors, "Content-Type": r.headers.get("content-type") || "application/json" } });
  } catch (e) {
    return new Response(JSON.stringify({ error: "proxy_unavailable" }), { status: 502, headers: { ...cors, "Content-Type": "application/json" } });
  }
};
export const config = { path: "/api/*" };
