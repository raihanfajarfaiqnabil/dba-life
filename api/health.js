// GET /api/health -> cek apakah server dan env Vercel sudah siap (tanpa membocorkan nilai key).
const { handler, MODEL } = require('./_lib');

module.exports = handler(['GET'], async () => ({
  ok: true,
  gemini: Boolean(process.env.GEMINI_API_KEY),
  model: MODEL,
  time: new Date().toISOString()
}));
