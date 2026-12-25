// POST /api/generate  (khusus admin/pengajar)
// Body: { kind: 'paket' | 'materi', topic, level, count, avoid: [judul yang sudah ada] }
// Mengembalikan materi + kuis + praktik SQL. Browser pengajar menguji tiap praktik
// dengan mesin SQLite sebelum menyimpannya ke Firebase.
const { handler, verifyUser, requireAdmin, useQuota, gemini, readBody, HttpError } = require('./_lib');

const LEVELS = ['Pemula', 'Menengah', 'Mahir', 'Expert'];
const S = (type, extra = {}) => ({ type, ...extra });
const str = S('STRING'), int = S('INTEGER'), bool = S('BOOLEAN');
const quiz = S('ARRAY', {
  items: S('OBJECT', {
    properties: { q: str, options: S('ARRAY', { items: str }), answer: int, explain: str },
    required: ['q', 'options', 'answer', 'explain']
  })
});
const SCHEMA = {
  materi: S('ARRAY', { items: S('OBJECT', { properties: { title: str, level: str, body: str, quiz }, required: ['title', 'level', 'body', 'quiz'] }) }),
  paket: S('ARRAY', {
    items: S('OBJECT', {
      properties: {
        title: str, level: str, from: str, materi: str, quiz, story: str, setup: str,
        solution: str, checkType: S('STRING', { enum: ['result', 'state'] }), checkSql: str, ordered: bool, xp: int
      },
      required: ['title', 'level', 'from', 'materi', 'quiz', 'story', 'setup', 'solution', 'checkType', 'checkSql', 'ordered', 'xp']
    })
  })
};

const SYSTEM = `Kamu penyusun kurikulum mata kuliah/pelajaran Database Administrator (DBA) untuk siswa SMK/mahasiswa Indonesia.
Tulis dalam Bahasa Indonesia yang jelas dan ramah. Blok kode di materi diapit tiga backtick (\`\`\`).
Mesin database simulator adalah SQLite (sql.js). WAJIB pakai sintaks SQLite yang valid: INTEGER PRIMARY KEY (bukan AUTO_INCREMENT),
TEXT/INTEGER/REAL, tanpa stored procedure, tanpa ENUM, tanpa SHOW CREATE. Perintah simulasi tambahan yang tersedia:
CREATE USER x IDENTIFIED BY 'pass6karakter', GRANT/REVOKE priv ON tabel TO x, CREATE ROLE, SHOW GRANTS FOR x, BACKUP DATABASE, SET GLOBAL var=nilai.
Aturan praktik:
- "setup": skrip SQL lengkap yang membuat tabel bertema dunia nyata Indonesia (toko, sekolah, rumah sakit, ojek online, perpustakaan, dsb.) beserta 5-12 baris data.
- "story": instruksi tugas dari tokoh pemberi tugas ("from", mis. "Bu Rina (Kepala Toko)"), spesifik: sebut kolom yang harus ditampilkan dan urutannya.
- checkType "result": siswa harus menjalankan SELECT yang hasilnya sama dengan "checkSql" (biasanya sama dengan solution). ordered=true hanya bila ada ORDER BY yang menentukan urutan unik.
- checkType "state": "checkSql" adalah satu SELECT yang menghasilkan 1 bila database sudah sesuai tugas dan 0 bila belum (contoh: SELECT COUNT(*)=1 FROM produk WHERE nama='X'). Harus bernilai 0 sebelum solution dijalankan.
- "solution": kunci jawaban yang lulus penilaian.
- "quiz": 3 soal pilihan ganda, 4 opsi, "answer" = indeks opsi benar (0-3), "explain" singkat.
- xp: Pemula 50-80, Menengah 90-130, Mahir 140-180, Expert 190-250.
Setiap item harus berbeda topik/kasus/tabel satu sama lain dan dari daftar judul yang dihindari.`;

module.exports = handler(['POST'], async req => {
  const user = await verifyUser(req);
  await requireAdmin(user);
  const b = await readBody(req);
  const kind = b.kind === 'materi' ? 'materi' : 'paket';
  const count = Math.max(1, Math.min(8, parseInt(b.count) || 4));
  const level = LEVELS.includes(b.level) ? b.level : 'campuran';
  const topic = String(b.topic || '').slice(0, 300) || 'topik DBA yang beragam sesuai level';
  const avoid = (Array.isArray(b.avoid) ? b.avoid : []).map(t => String(t).slice(0, 80)).slice(0, 150);
  const quota = await useQuota(user, Number(process.env.ADMIN_DAILY_LIMIT) || 60);

  const prompt = `Buat ${count} ${kind === 'materi' ? 'materi (title, level, body panjang 150-400 kata, quiz)' : 'paket pembelajaran (materi singkat + quiz + praktik SQL)'}.
Level: ${level === 'campuran' ? 'campuran dari ' + LEVELS.join(', ') : level}. Nilai "level" harus salah satu dari: ${LEVELS.join(', ')}.
Topik: ${topic}.
Variasi seed: ${Date.now() % 100000}.
Judul yang SUDAH ADA (jangan diulang persis, tapi boleh membuat latihan pengulangan konsep yang sama dengan kasus berbeda):
${avoid.join(' | ') || '(belum ada)'}`;

  const text = await gemini({ system: SYSTEM, contents: [{ role: 'user', parts: [{ text: prompt }] }], schema: SCHEMA[kind], temperature: 1, maxTokens: 30000 });
  let items;
  try { items = JSON.parse(text); } catch { throw new HttpError(502, 'Format jawaban AI rusak, coba lagi'); }
  if (!Array.isArray(items)) throw new HttpError(502, 'Format jawaban AI tidak sesuai');
  return { kind, items: items.slice(0, count), quota };
});
