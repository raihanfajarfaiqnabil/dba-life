// GET /api/health -> cek apakah server dan env Vercel sudah siap (tanpa membocorkan nilai key).
// GET /api/health?probe=1 -> tes koneksi singkat ke Gemini.
const { handler, gemini, MODEL } = require('./_lib');

module.exports = handler(['GET'], async req => {
  const out = {
    ok: true,
    gemini: Boolean(String(process.env.GEMINI_API_KEY || '').trim()),
    model: MODEL,
    time: new Date().toISOString()
  };
  if (req.query?.probe === '1' && out.gemini) {
    try {
      const reply = await gemini({ contents: [{ role: 'user', parts: [{ text: 'Balas: OK' }] }], temperature: 0, maxTokens: 16 });
      out.probe = 'ok'; out.sample = reply.trim().slice(0, 20);
    } catch (e) {
      out.probe = 'error'; out.error = e.message;
    }
  }
  return out;
});
