// GET /api/proxy?url=https://...&dark=1&adblock=1
// Proxy web aman untuk Browser Chrome simulasi di DBA Life.
// Melindungi dari SSRF (blokir IP lokal/privat) dan menulis ulang link relatif agar halaman terbaca rapi.
const { handler, HttpError } = require('./_lib');

const BLOCKED_HOST = /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|169\.254\.|0\.|\[::1\]|metadata\.google)/i;

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') return res.status(405).send('Method not allowed');
  const raw = String(req.query?.url || '').trim();
  let u;
  try { u = new URL(/^https?:\/\//i.test(raw) ? raw : 'https://' + raw); }
  catch { return res.status(400).send('URL tidak valid'); }
  if (!['http:', 'https:'].includes(u.protocol) || BLOCKED_HOST.test(u.hostname))
    return res.status(403).send('Alamat ini diblokir demi keamanan');

  try {
    const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 12000);
    const r = await fetch(u.href, {
      signal: ctl.signal,
      redirect: 'follow',
      headers: { 'user-agent': 'Mozilla/5.0 (compatible; DBALifeChrome/1.0)', 'accept': 'text/html,application/xhtml+xml,text/plain;q=0.9,*/*;q=0.8' }
    });
    clearTimeout(t);
    const ct = r.headers.get('content-type') || 'text/html; charset=utf-8';
    const text = (await r.text()).slice(0, 400000);
    if (!ct.includes('html')) {
      res.setHeader('content-type', 'text/plain; charset=utf-8');
      return res.status(200).send(text);
    }
    const dark = req.query?.dark === '1';
    const adblock = req.query?.adblock === '1';
    let html = text.replace(/<meta[^>]+http-equiv=["']?Content-Security-Policy["']?[^>]*>/gi, '');
    if (adblock) html = html.replace(/<script[^>]*(doubleclick|googlesyndication|adservice|analytics|googletagmanager)[^>]*>[\s\S]*?<\/script>/gi, '');
    const inject = `<base href="${u.origin}${u.pathname.replace(/[^/]*$/, '')}">` +
      (dark ? '<style>html{filter:invert(0.92) hue-rotate(180deg)!important;background:#111!important}img,video,svg{filter:invert(1) hue-rotate(180deg)!important}</style>' : '') +
      `<script>document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!a||a.href.startsWith('javascript:'))return;e.preventDefault();parent.postMessage({nav:a.href},'*')},true);<\/script>`;
    html = /<head[^>]*>/i.test(html) ? html.replace(/<head[^>]*>/i, m => m + inject) : inject + html;
    res.setHeader('content-type', 'text/html; charset=utf-8');
    return res.status(200).send(html);
  } catch (e) {
    res.setHeader('content-type', 'text/html; charset=utf-8');
    return res.status(502).send(`<body style="font-family:system-ui;background:#0f172a;color:#f8fafc;padding:20px"><h3>Gagal memuat ${u.hostname}</h3><p style="color:#94a3b8">${e.message}</p></body>`);
  }
};
