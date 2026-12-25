// GET /api/proxy?url=https://...&dark=1&adblock=1&priv=1
// GET /api/proxy?search=1&engine=google|ddg|bing|wiki&q=...&dark=1&priv=1
// Proxy web & mesin pencari aman untuk Browser Chrome simulasi di DBA Life.
// Melindungi dari SSRF (blokir IP lokal/privat) dan mencegah error "refused to connect" akibat X-Frame-Options.

const BLOCKED_HOST = /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|169\.254\.|0\.|\[::1\]|metadata\.google)/i;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function unwrapDdg(href) {
  try {
    const u = new URL(href.startsWith('//') ? 'https:' + href : href, 'https://duckduckgo.com');
    const uddg = u.searchParams.get('uddg');
    return uddg || u.href;
  } catch { return href; }
}

async function doSearch(engine, q, dark, priv) {
  const results = [];
  // 1. Wikipedia API (cepat & selalu stabil untuk istilah/materi)
  if (engine === 'wiki') {
    try {
      const r = await fetch(`https://id.wikipedia.org/w/api.php?action=opensearch&search=${encodeURIComponent(q)}&limit=10&format=json`, { headers: { 'user-agent': 'DBALifeBrowser/1.0' } });
      const d = await r.json();
      const titles = d[1] || [], descs = d[2] || [], urls = d[3] || [];
      for (let i = 0; i < titles.length; i++) results.push({ title: titles[i], snippet: descs[i] || 'Artikel Wikipedia Bahasa Indonesia', url: urls[i] });
    } catch {}
  } else {
    // 2. Live Web Search via DuckDuckGo HTML (bebas blokir X-Frame-Options & CAPTCHA)
    try {
      const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 9000);
      const r = await fetch(`https://html.duckduckgo.com/html/?q=${encodeURIComponent(q)}`, {
        signal: ctl.signal,
        headers: { 'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36', 'accept-language': 'id-ID,id;q=0.9,en;q=0.8' }
      });
      clearTimeout(t);
      const html = await r.text();
      const blocks = html.split(/class="result results_links/i).slice(1, 14);
      for (const b of blocks) {
        const tm = b.match(/class="result__a"[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/i);
        const sm = b.match(/class="result__snippet"[^>]*>([\s\S]*?)<\/a>|class="result__snippet"[^>]*>([\s\S]*?)<\/div>/i);
        if (tm) {
          const url = unwrapDdg(tm[1].replace(/&amp;/g, '&'));
          const title = tm[2].replace(/<[^>]+>/g, '').trim();
          const snippet = (sm ? (sm[1] || sm[2] || '') : '').replace(/<[^>]+>/g, '').trim();
          if (title && /^https?:\/\//i.test(url)) results.push({ title, snippet, url });
        }
      }
    } catch {}
    // Fallback Wikipedia jika hasil web kosong
    if (!results.length) {
      try {
        const r = await fetch(`https://id.wikipedia.org/w/api.php?action=opensearch&search=${encodeURIComponent(q)}&limit=8&format=json`);
        const d = await r.json();
        for (let i = 0; i < (d[1] || []).length; i++) results.push({ title: d[1][i], snippet: d[2][i] || '', url: d[3][i] });
      } catch {}
    }
  }

  const brand = { google: ['Google', '#4285f4'], bing: ['Bing', '#008373'], ddg: ['DuckDuckGo', '#de5833'], wiki: ['Wikipedia', '#38bdf8'] }[engine] || ['Google', '#4285f4'];
  const bg = priv ? '#151026' : dark ? '#0b1120' : '#ffffff';
  const fg = priv || dark ? '#f1f5f9' : '#111827';
  const mut = priv || dark ? '#94a3b8' : '#4b5563';
  const cardBg = priv ? '#1f1838' : dark ? '#111a2e' : '#f8fafc';
  const linkCol = priv || dark ? '#60a5fa' : '#1a0dab';

  return `<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
  <style>
    body{font-family:system-ui,-apple-system,sans-serif;margin:0;padding:16px;background:${bg};color:${fg};line-height:1.5}
    .top{display:flex;gap:8px;align-items:center;margin-bottom:14px;flex-wrap:wrap}
    .logo{font-weight:800;font-size:20px;color:${brand[1]}}
    form{display:flex;gap:6px;flex:1;min-width:200px}
    input{flex:1;padding:8px 12px;border-radius:99px;border:1px solid #475569;background:${cardBg};color:${fg};font-size:14px}
    button{padding:8px 14px;border-radius:99px;border:0;background:${brand[1]};color:#fff;font-weight:600;cursor:pointer}
    .res{background:${cardBg};border-radius:12px;padding:12px 14px;margin-bottom:10px;border:1px solid rgba(148,163,184,.18)}
    .res a{color:${linkCol};font-size:16px;font-weight:600;text-decoration:none}
    .res a:hover{text-decoration:underline}
    .url{font-size:12px;color:#10b981;word-break:break-all;margin:2px 0 4px}
    .sn{font-size:13.5px;color:${mut}}
    .priv{font-size:12px;padding:4px 10px;border-radius:99px;background:#581c87;color:#f3e8ff}
  </style></head><body>
  <div class="top">
    <span class="logo">${brand[0]}</span>
    ${priv ? '<span class="priv">🕵️ Mode Privat (Incognito)</span>' : ''}
    <form onsubmit="event.preventDefault();parent.postMessage({search:this.q.value},'*')">
      <input name="q" value="${esc(q)}" placeholder="Cari apa saja di web..."><button>Cari</button>
    </form>
  </div>
  ${results.length
    ? results.map(r => `<div class="res"><a href="${esc(r.url)}" onclick="event.preventDefault();parent.postMessage({nav:${JSON.stringify(r.url)}},'*')">${esc(r.title)}</a><div class="url">${esc(r.url)}</div><div class="sn">${esc(r.snippet)}</div></div>`).join('')
    : `<div class="res"><b>Tidak ada hasil ditemukan untuk "${esc(q)}".</b><div class="sn">Coba kata kunci lain atau ketik URL langsung di address bar.</div></div>`}
  </body></html>`;
}

// Tolak alamat IP literal IPv6, nama internal, dan port tak lazim
const allowed = u => ['http:', 'https:'].includes(u.protocol) && !u.port && !u.username &&
  u.hostname.includes('.') && !u.hostname.startsWith('[') && !/\.(local|internal|localhost)\.?$/i.test(u.hostname) && !BLOCKED_HOST.test(u.hostname);

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  // PENTING: halaman luar selalu diisolasi (origin terpisah), termasuk bila tautannya dibuka langsung,
  // sehingga skripnya tidak bisa membaca sesi login aplikasi ini.
  res.setHeader('Content-Security-Policy', 'sandbox allow-scripts allow-forms');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  if (req.method !== 'GET') return res.status(405).send('Method not allowed');

  const dark = req.query?.dark === '1';
  const adblock = req.query?.adblock === '1';
  const priv = req.query?.priv === '1';

  // Mode pencarian langsung (bebas "refused to connect"!)
  if (req.query?.search === '1') {
    const q = String(req.query?.q || '').trim().slice(0, 200);
    const engine = String(req.query?.engine || 'google');
    res.setHeader('content-type', 'text/html; charset=utf-8');
    return res.status(200).send(await doSearch(engine, q || 'Database Administrator SQL', dark, priv));
  }

  const raw = String(req.query?.url || '').trim();
  let u;
  try { u = new URL(/^https?:\/\//i.test(raw) ? raw : 'https://' + raw); }
  catch { return res.status(400).send('URL tidak valid'); }
  if (!allowed(u))
    return res.status(403).send('Alamat ini diblokir demi keamanan');

  // Jika user mengetik langsung google.com / bing.com / duckduckgo.com dengan query, arahkan ke doSearch agar tidak diblokir
  if (/^(www\.)?(google\.com|google\.co\.id|bing\.com)$/i.test(u.hostname)) {
    const q = u.searchParams.get('q') || '';
    const eng = /bing/i.test(u.hostname) ? 'bing' : 'google';
    res.setHeader('content-type', 'text/html; charset=utf-8');
    return res.status(200).send(await doSearch(eng, q || 'DBA Life SQL', dark, priv));
  }

  try {
    const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 12000);
    // Ikuti pengalihan satu per satu agar setiap tujuan ikut diperiksa
    let r;
    for (let hop = 0; ; hop++) {
      r = await fetch(u.href, {
        signal: ctl.signal,
        redirect: 'manual',
        headers: {
          'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36',
          'accept': 'text/html,application/xhtml+xml,text/plain;q=0.9,*/*;q=0.8',
          'accept-language': 'id-ID,id;q=0.9,en;q=0.8'
        }
      });
      const loc = r.status >= 300 && r.status < 400 && r.headers.get('location');
      if (!loc) break;
      u = new URL(loc, u);
      if (hop >= 4 || !allowed(u)) { clearTimeout(t); return res.status(403).send('Pengalihan diblokir demi keamanan'); }
    }
    clearTimeout(t);
    const ct = r.headers.get('content-type') || 'text/html; charset=utf-8';
    const text = (await r.text()).slice(0, 420000);
    if (!ct.includes('html')) {
      res.setHeader('content-type', 'text/plain; charset=utf-8');
      return res.status(200).send(text);
    }
    let html = text
      .replace(/<meta[^>]+http-equiv=["']?(Content-Security-Policy|refresh)["']?[^>]*>/gi, '')
      .replace(/top\.location\s*=/gi, 'void 0; //');
    if (adblock) html = html.replace(/<script[^>]*(doubleclick|googlesyndication|adservice|analytics|googletagmanager)[^>]*>[\s\S]*?<\/script>/gi, '');
    const inject = `<base href="${u.origin}${u.pathname.replace(/[^/]*$/, '')}">` +
      (dark || priv ? '<style>html{filter:invert(0.92) hue-rotate(180deg)!important;background:#111!important}img,video,svg{filter:invert(1) hue-rotate(180deg)!important}</style>' : '') +
      `<script>
      document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!a||a.href.startsWith('javascript:')||a.getAttribute('href')?.startsWith('#'))return;e.preventDefault();parent.postMessage({nav:a.href},'*')},true);
      document.addEventListener('submit',e=>{const f=e.target;if(!f||!f.action)return;e.preventDefault();const fd=new FormData(f),qs=new URLSearchParams(fd).toString();const target=f.action+(f.action.includes('?')?'&':'?')+qs;parent.postMessage({nav:target},'*')},true);
      <\/script>`;
    html = /<head[^>]*>/i.test(html) ? html.replace(/<head[^>]*>/i, m => m + inject) : inject + html;
    res.setHeader('content-type', 'text/html; charset=utf-8');
    return res.status(200).send(html);
  } catch {
    res.setHeader('content-type', 'text/html; charset=utf-8');
    return res.status(502).send(`<body style="font-family:system-ui;background:#0f172a;color:#f8fafc;padding:24px"><h3>Gagal memuat ${esc(u.hostname)}</h3><p style="color:#94a3b8">Situs tidak bisa dijangkau.</p><p><a href="${esc(u.href)}" target="_blank" rel="noopener" style="color:#38bdf8">Buka langsung di tab browser asli ↗</a></p></body>`);
  }
};
