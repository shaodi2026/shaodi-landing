// Same-origin-friendly proxy: browser -> this function -> Pinggy tunnel -> bind service.
// Reads current upstream from https://go.shaodi.cn/bind-config.json (field "upstream", fallback "base").
let cache = { base: null, at: 0 };
async function upstream() {
  if (cache.base && Date.now() - cache.at < 60000) return cache.base;
  const r = await fetch('https://go.shaodi.cn/bind-config.json', { cache: 'no-store' });
  const c = await r.json();
  cache = { base: c.upstream || c.base, at: Date.now() };
  return cache.base;
}
module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', 'https://go.shaodi.cn');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') { res.status(204).end(); return; }
  try {
    const base = await upstream();
    const path = req.query.p || '/healthz';
    const qs = new URLSearchParams(req.query); qs.delete('p');
    const url = base + path + (qs.toString() ? '?' + qs.toString() : '');
    const headers = { 'X-Pinggy-No-Screen': '1' };
    if (req.headers['content-type']) headers['Content-Type'] = req.headers['content-type'];
    if (req.headers['authorization']) headers['Authorization'] = req.headers['authorization'];
    const init = { method: req.method, headers };
    if (req.method === 'POST') init.body = typeof req.body === 'string' ? req.body : JSON.stringify(req.body || {});
    const r = await fetch(url, init);
    const text = await r.text();
    res.status(r.status);
    res.setHeader('Content-Type', r.headers.get('content-type') || 'application/json');
    res.send(text);
  } catch (e) {
    res.status(502).json({ error: 'proxy_unavailable' });
  }
};
