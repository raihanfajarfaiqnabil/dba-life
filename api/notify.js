// POST /api/notify (admin) atau GET /api/notify (Vercel Cron)
// Mengirim Web Push FCM HTTP v1 ke pengguna yang mengaktifkan notifikasi.
// Membutuhkan Environment Variable Vercel: FIREBASE_SERVICE_ACCOUNT (JSON service account Firebase).
const crypto = require('crypto');
const { handler, verifyUser, requireAdmin, readBody, HttpError } = require('./_lib');

const DB_URL = process.env.FIREBASE_DB_URL || 'https://evermoreproject23-default-rtdb.asia-southeast1.firebasedatabase.app';

async function getAccessToken(sa) {
  const now = Math.floor(Date.now() / 1000);
  const b64 = o => Buffer.from(JSON.stringify(o)).toString('base64url');
  const unsigned = b64({ alg: 'RS256', typ: 'JWT' }) + '.' + b64({
    iss: sa.client_email,
    scope: 'https://www.googleapis.com/auth/firebase.messaging https://www.googleapis.com/auth/firebase.database https://www.googleapis.com/auth/userinfo.email',
    aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600
  });
  const sig = crypto.createSign('RSA-SHA256').update(unsigned).sign(sa.private_key, 'base64url');
  const r = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: `grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer&assertion=${unsigned}.${sig}`
  });
  const d = await r.json();
  if (!r.ok || !d.access_token) throw new HttpError(502, 'Gagal autentikasi FCM service account');
  return d.access_token;
}

module.exports = handler(['GET', 'POST'], async req => {
  const isCron = req.method === 'GET';
  if (isCron) {
    const secret = process.env.CRON_SECRET;
    if (secret && req.headers.authorization !== 'Bearer ' + secret) throw new HttpError(401, 'Unauthorized cron');
  } else {
    const user = await verifyUser(req);
    await requireAdmin(user);
  }

  const rawSa = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!rawSa) return { ok: false, skipped: true, reason: 'FIREBASE_SERVICE_ACCOUNT belum diisi di Environment Variables Vercel' };
  let sa; try { sa = JSON.parse(rawSa); } catch { throw new HttpError(500, 'FIREBASE_SERVICE_ACCOUNT bukan JSON valid'); }

  const token = await getAccessToken(sa);
  const b = isCron ? {} : await readBody(req);
  const res = await fetch(`${DB_URL}/dbsim/pushTokens.json?access_token=${encodeURIComponent(token)}`);
  const map = (await res.json()) || {};

  let sent = 0, failed = 0;
  for (const [uid, info] of Object.entries(map)) {
    if (!info?.token) continue;
    if (isCron && !(info.pending > 0)) continue;
    const title = isCron ? 'DBA Life: Ada Tugas Menunggumu!' : String(b.title || 'Tugas Baru di DBA Life').slice(0, 80);
    const body = isCron
      ? `Halo ${info.name || 'DBA'}! Masih ada ${info.pending} misi/review belum selesai. Yuk kerjakan sekarang!`
      : String(b.body || 'Pengajar baru saja menambahkan materi/tugas baru!').slice(0, 200);
    const fcm = await fetch(`https://fcm.googleapis.com/v1/projects/${sa.project_id}/messages:send`, {
      method: 'POST',
      headers: { authorization: 'Bearer ' + token, 'content-type': 'application/json' },
      body: JSON.stringify({ message: { token: info.token, notification: { title, body }, data: { url: '/', tag: isCron ? 'dbalife-reminder' : 'dbalife-new' } } })
    });
    if (fcm.ok) sent++;
    else {
      failed++;
      // Hapus token kadaluarsa/tidak valid
      if (fcm.status === 404 || fcm.status === 400) fetch(`${DB_URL}/dbsim/pushTokens/${uid}.json?access_token=${encodeURIComponent(token)}`, { method: 'DELETE' }).catch(() => {});
    }
  }
  return { ok: true, sent, failed };
});
