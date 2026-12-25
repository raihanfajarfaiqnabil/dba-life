// Utilitas bersama untuk fungsi serverless Vercel.
// File berawalan "_" tidak dijadikan endpoint oleh Vercel.
// RAHASIA: GEMINI_API_KEY hanya dibaca dari Environment Variables Vercel, tidak pernah dikirim ke browser.

const FIREBASE_API_KEY = process.env.FIREBASE_API_KEY || 'AIzaSyCq2DWdK4M20KvZ-5m51nsrlVn5vi7_YUo'; // web key publik
const DB_URL = process.env.FIREBASE_DB_URL || 'https://evermoreproject23-default-rtdb.asia-southeast1.firebasedatabase.app';
const MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);

class HttpError extends Error { constructor(status, msg) { super(msg); this.status = status; } }

function cors(req, res) {
  const origin = req.headers.origin || '';
  // Default: hanya domain yang sama (tanpa header CORS). Domain tambahan lewat env ALLOWED_ORIGINS.
  if (origin && ALLOWED_ORIGINS.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Headers', 'authorization, content-type');
    res.setHeader('Access-Control-Allow-Methods', 'POST, GET, OPTIONS');
  }
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'OPTIONS') { res.status(204).end(); return true; }
  return false;
}

async function json(url, opts = {}) {
  const r = await fetch(url, opts);
  const text = await r.text();
  let body; try { body = text ? JSON.parse(text) : null; } catch { body = text; }
  return { ok: r.ok, status: r.status, body, headers: r.headers };
}

/** Verifikasi ID token Firebase dari header Authorization: Bearer <token>. */
async function verifyUser(req) {
  const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  if (!token || token.length > 4096) throw new HttpError(401, 'Harus login dulu');
  const r = await json(`https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${FIREBASE_API_KEY}`, {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ idToken: token })
  });
  const u = r.body?.users?.[0];
  if (!r.ok || !u) throw new HttpError(401, 'Sesi login tidak valid, muat ulang halaman');
  const anonymous = !u.providerUserInfo?.length && !u.email;
  return { uid: u.localId, email: u.email || null, anonymous, token };
}

/** Baca data Realtime DB atas nama pengguna (Rules Firebase tetap berlaku). */
async function dbGet(user, path) {
  const r = await json(`${DB_URL}/${path}.json?auth=${encodeURIComponent(user.token)}`);
  if (!r.ok) throw new HttpError(r.status === 401 ? 403 : 502, 'Gagal membaca database: ' + (r.body?.error || r.status));
  return r.body;
}

async function requireAdmin(user) {
  if (user.anonymous || (await dbGet(user, `dbsim/admins/${user.uid}`)) !== true)
    throw new HttpError(403, 'Hanya akun pengajar (admin) yang boleh memakai fitur ini');
}

/**
 * Kuota harian per pengguna. Penghitung disimpan di dbsim/quota/<uid>/<tanggal>
 * dan Rules hanya mengizinkan naik +1, sehingga tidak bisa direset dari browser.
 */
async function useQuota(user, limit) {
  const day = new Date().toISOString().slice(0, 10);
  const url = `${DB_URL}/dbsim/quota/${user.uid}/${day}.json?auth=${encodeURIComponent(user.token)}`;
  for (let attempt = 0; attempt < 4; attempt++) {
    const cur = await json(url, { headers: { 'X-Firebase-ETag': 'true' } });
    if (!cur.ok) throw new HttpError(503, 'Kuota tidak bisa dicek. Pastikan Rules Firebase terbaru sudah dipasang.');
    const used = Number(cur.body) || 0;
    if (used >= limit) throw new HttpError(429, `Batas harian tercapai (${limit}x). Coba lagi besok.`);
    const put = await json(url, { method: 'PUT', headers: { 'if-match': cur.headers.get('etag') }, body: JSON.stringify(used + 1) });
    if (put.ok) return { used: used + 1, limit };
    if (put.status !== 412) throw new HttpError(503, 'Kuota tidak bisa diperbarui (cek Rules Firebase)');
  }
  throw new HttpError(429, 'Terlalu banyak permintaan bersamaan, coba lagi');
}

let discoveredModels = null;
async function listFlashModels(key) {
  if (discoveredModels) return discoveredModels;
  const r = await json('https://generativelanguage.googleapis.com/v1beta/models?pageSize=50', { headers: { 'x-goog-api-key': key } });
  if (!r.ok || !Array.isArray(r.body?.models)) return [];
  const names = r.body.models
    .filter(m => m.supportedGenerationMethods?.includes('generateContent') && /gemini/i.test(m.name))
    .map(m => m.name.replace(/^models\//, ''));
  // Prioritaskan model flash terbaru (bukan embedding/tts/image/thinking-only)
  const flash = names.filter(n => /flash/i.test(n) && !/tts|image|audio|embedding|live/i.test(n));
  discoveredModels = [...flash, ...names.filter(n => !flash.includes(n) && !/tts|image|audio|embedding|live/i.test(n))].slice(0, 6);
  return discoveredModels;
}

/** Panggil Gemini dengan fallback model otomatis + auto-discovery ListModels. */
async function gemini({ system, contents, schema, temperature = 0.9, maxTokens = 8192 }) {
  const key = String(process.env.GEMINI_API_KEY || '').trim();
  if (!key) throw new HttpError(503, 'GEMINI_API_KEY belum diisi di Environment Variables Vercel');
  let models = [...new Set([MODEL, 'gemini-2.5-flash', 'gemini-2.5-flash-lite', 'gemini-2.0-flash'].filter(Boolean))];
  const errors = [];

  async function tryModels(list) {
    for (const m of list) {
      const cap = /2\.5|3/.test(m) ? Math.min(maxTokens, 16384) : Math.min(maxTokens, 8192);
      const body = {
        systemInstruction: system ? { parts: [{ text: system }] } : undefined,
        contents,
        generationConfig: {
          temperature, maxOutputTokens: cap,
          ...(schema ? { responseMimeType: 'application/json', responseSchema: schema } : {})
        },
        safetySettings: ['HARM_CATEGORY_HARASSMENT', 'HARM_CATEGORY_HATE_SPEECH', 'HARM_CATEGORY_SEXUALLY_EXPLICIT', 'HARM_CATEGORY_DANGEROUS_CONTENT']
          .map(category => ({ category, threshold: 'BLOCK_MEDIUM_AND_ABOVE' }))
      };
      const r = await json(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(m)}:generateContent`, {
        method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': key }, body: JSON.stringify(body)
      });
      if (r.ok) {
        const cand = r.body?.candidates?.[0];
        const text = cand?.content?.parts?.map(p => p.text || '').join('') || '';
        if (!text) throw new HttpError(422, cand?.finishReason === 'SAFETY' ? 'Pesan diblokir filter keamanan' : 'AI tidak memberi jawaban');
        return { text, model: m };
      }
      const apiMsg = String(r.body?.error?.message || '').replace(/AIza[0-9A-Za-z_-]+/g, '[KEY]').slice(0, 140);
      console.error('Gemini error', m, r.status, apiMsg);
      errors.push(`${m}(${r.status}): ${apiMsg}`);
      if (r.status === 401 || r.status === 403) throw new HttpError(502, 'API Key Gemini ditolak: ' + apiMsg);
    }
    return null;
  }

  let res = await tryModels(models);
  if (!res) {
    const extra = (await listFlashModels(key)).filter(m => !models.includes(m));
    if (extra.length) res = await tryModels(extra);
  }
  if (res) return res.text;
  if (errors.some(e => e.includes('(429)'))) throw new HttpError(429, 'Kuota Gemini sedang penuh, coba beberapa saat lagi');
  throw new HttpError(502, 'Layanan AI bermasalah: ' + (errors[0] || 'tidak diketahui'));
}

async function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') { try { return JSON.parse(req.body); } catch { throw new HttpError(400, 'Body bukan JSON'); } }
  return {};
}

/** Bungkus handler: CORS, metode, dan penanganan error yang seragam. */
function handler(methods, fn) {
  return async (req, res) => {
    if (cors(req, res)) return;
    if (!methods.includes(req.method)) return res.status(405).json({ error: 'Metode tidak diizinkan' });
    try { res.status(200).json(await fn(req, res)); }
    catch (e) {
      const status = e.status || 500;
      if (status >= 500) console.error(e);
      res.status(status).json({ error: status >= 500 && !e.status ? 'Terjadi kesalahan server' : e.message });
    }
  };
}

module.exports = { HttpError, verifyUser, dbGet, requireAdmin, useQuota, gemini, readBody, handler, MODEL };
