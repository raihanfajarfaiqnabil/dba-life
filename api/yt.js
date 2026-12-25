// GET /api/yt?q=...
// Pencarian YouTube ringan tanpa API key untuk aplikasi YouTube simulasi di DBA Life.
// Mengambil hasil halaman YouTube dan mengekstrak daftar video dari ytInitialData.

const MAX_ITEMS = 24;
const TIMEOUT_MS = 9000;
const VIDEO_ID_RE = /^[A-Za-z0-9_-]{11}$/;
const DESKTOP_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36';

function textOf(node) {
  if (!node) return '';
  if (typeof node === 'string') return node;
  if (typeof node.simpleText === 'string') return node.simpleText;
  if (Array.isArray(node.runs)) {
    return node.runs.map(r => (r && typeof r.text === 'string' ? r.text : '')).join('');
  }
  return '';
}

function extractInitialData(html) {
  if (typeof html !== 'string' || !html) return null;

  // 1. Cari deklarasi standar `var ytInitialData = {...};</script>` atau `window["ytInitialData"] = {...};`
  const marker = html.match(/(?:var\s+ytInitialData|window\["ytInitialData"\])\s*=\s*/);
  if (marker) {
    const startSearch = marker.index + marker[0].length;
    const braceStart = html.indexOf('{', startSearch);
    if (braceStart >= 0 && braceStart - startSearch < 32) {
      let depth = 0;
      let inStr = false;
      let escaped = false;
      for (let i = braceStart; i < html.length; i++) {
        const ch = html[i];
        if (inStr) {
          if (escaped) {
            escaped = false;
          } else if (ch === '\\') {
            escaped = true;
          } else if (ch === '"') {
            inStr = false;
          }
        } else if (ch === '"') {
          inStr = true;
        } else if (ch === '{') {
          depth++;
        } else if (ch === '}') {
          depth--;
          if (depth === 0) {
            try {
              return JSON.parse(html.slice(braceStart, i + 1));
            } catch {
              break;
            }
          }
        }
      }
    }
  }

  // 2. Fallback regex langsung
  const m = html.match(/var\s+ytInitialData\s*=\s*(\{[\s\S]*?\});\s*<\/script>/);
  if (m && m[1]) {
    try {
      return JSON.parse(m[1]);
    } catch {
      return null;
    }
  }
  return null;
}

function collectVideos(root) {
  const items = [];
  const seen = new Set();

  function pushRenderer(vr) {
    if (!vr || typeof vr !== 'object' || items.length >= MAX_ITEMS) return;
    const id = typeof vr.videoId === 'string' ? vr.videoId.trim() : '';
    if (!VIDEO_ID_RE.test(id) || seen.has(id)) return;
    const title = textOf(vr.title).trim();
    if (!title) return;

    seen.add(id);
    const channel =
      textOf(vr.ownerText).trim() ||
      textOf(vr.longBylineText).trim() ||
      textOf(vr.shortBylineText).trim() ||
      'YouTube';
    const views =
      textOf(vr.shortViewCountText).trim() ||
      textOf(vr.viewCountText).trim() ||
      '';
    const isLive = Array.isArray(vr.badges) &&
      vr.badges.some(b => /LIVE/i.test(b?.metadataBadgeRenderer?.label || b?.metadataBadgeRenderer?.style || ''));
    const length = textOf(vr.lengthText).trim() || (isLive ? 'LIVE' : '');

    items.push({
      id,
      title,
      channel,
      views,
      length,
      thumb: `https://i.ytimg.com/vi/${id}/mqdefault.jpg`
    });
  }

  function walk(node, depth) {
    if (!node || typeof node !== 'object' || depth > 20 || items.length >= MAX_ITEMS) return;
    if (Array.isArray(node)) {
      for (let i = 0; i < node.length && items.length < MAX_ITEMS; i++) {
        walk(node[i], depth + 1);
      }
      return;
    }
    if (node.videoRenderer) {
      pushRenderer(node.videoRenderer);
      return;
    }
    for (const key of Object.keys(node)) {
      if (items.length >= MAX_ITEMS) break;
      const val = node[key];
      if (val && typeof val === 'object') walk(val, depth + 1);
    }
  }

  walk(root, 0);
  return items;
}

module.exports = async (req, res) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cache-Control', 's-maxage=600, stale-while-revalidate=3600');

  if (req.method !== 'GET') {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(405).json({ ok: false, items: [] });
  }

  const rawQ = Array.isArray(req.query?.q) ? req.query.q[0] : req.query?.q;
  const q = String(rawQ || '').trim();
  if (q.length < 1 || q.length > 120) {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).json({ ok: false, items: [] });
  }

  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), TIMEOUT_MS);
  try {
    const url = `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}&hl=id&gl=ID`;
    const r = await fetch(url, {
      signal: ctl.signal,
      headers: {
        'user-agent': DESKTOP_UA,
        accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'accept-language': 'id-ID,id;q=0.9,en-US;q=0.8,en;q=0.7',
        cookie: 'CONSENT=YES+cb.20210328-17-p0.en+FX+667'
      }
    });
    if (!r.ok) {
      res.setHeader('Cache-Control', 'no-store');
      return res.status(200).json({ ok: false, items: [] });
    }
    const html = await r.text();
    const data = extractInitialData(html);
    if (!data) {
      res.setHeader('Cache-Control', 'no-store');
      return res.status(200).json({ ok: false, items: [] });
    }
    const items = collectVideos(data);
    return res.status(200).json({ ok: true, items });
  } catch {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).json({ ok: false, items: [] });
  } finally {
    clearTimeout(timer);
  }
};
