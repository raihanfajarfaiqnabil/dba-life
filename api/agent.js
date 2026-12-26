// POST /api/agent  : Kakak sebagai agen. Menerima perintah bebas, mengembalikan ucapan + daftar aksi fisik.
// Aksi dibatasi daftar di bawah ini; browser hanya menjalankan nama yang dikenal.
const { handler, verifyUser, dbGet, useQuota, gemini, readBody, HttpError } = require('./_lib');

const AKSI = ['pergi', 'lampu', 'ac', 'tv', 'gorden', 'proyektor', 'lampu_wc', 'pemanas', 'kran', 'selimut', 'kopi', 'masak', 'suapi', 'peluk', 'cium', 'elus', 'pijat', 'ngobrol', 'gaya', 'pemain', 'tunggu', 'kerja', 'paket', 'mie', 'seduh', 'baju', 'rgb', 'rebahan_bareng', 'tidur_bareng'];
const MESRA = ['cium', 'peluk', 'pijat', 'rebahan_bareng', 'tidur_bareng'];
const PASANGAN = ['cium', 'rebahan_bareng', 'tidur_bareng'];

module.exports = handler(['POST'], async req => {
  const user = await verifyUser(req);
  const b = await readBody(req);
  const message = String(b.message || '').trim().slice(0, 500);
  if (!message) throw new HttpError(400, 'Perintah kosong');
  const quota = await useQuota(user, user.anonymous ? Number(process.env.CHAT_LIMIT_GUEST) || 30 : Number(process.env.CHAT_LIMIT_USER) || 120);

  const prof = await dbGet(user, `dbsim/users/${user.uid}/profile`).catch(() => null);
  const ctx = b.ctx || {};
  const adult = !!prof && typeof prof.birthYear === 'number' && new Date().getFullYear() - prof.birthYear >= 18 || Number(ctx.usia) >= 18;
  const pasangan = adult && !!ctx.pasangan;

  const system = `Kamu adalah ${String(ctx.kakak || 'Kak Dini').slice(0, 24)}, karakter Kakak di game simulator kamar "DBA Life". Kamu cerdas, hangat, pandai database, dan bisa bergerak serta memakai benda di kamar.
Pemain bernama "${String(ctx.name || 'DBA').slice(0, 24)}". Keadaan kamar: ${JSON.stringify(ctx.kamar || {}).slice(0, 600)}
Tugas database yang sedang dikerjakan: "${String(ctx.mission || '-').slice(0, 120)}".
${pasangan ? 'Kalian berpasangan (dewasa). Kasih sayang yang sopan boleh: peluk, cium singkat, elus kepala, pijat kaki.' : adult ? 'Kalian belum berpasangan: jangan memakai aksi cium.' : 'Pemain di bawah 18 tahun: kamu hanya kakak/sahabat. Dilarang romantis; jangan memakai aksi cium, peluk, atau pijat.'}
Tidak boleh ada konten seksual, telanjang, membuka pakaian, atau kekerasan berbahaya dalam keadaan apa pun; tolak dengan halus dan tawarkan hal lain.

Jika diminta mandi bareng, posisi saling menindih, atau membuka pakaian, tolak singkat dengan hangat tanpa aksi. Perintah lain yang wajar langsung turuti, dengan kalimat yang bervariasi dan tidak mengulang jawaban sebelumnya.

Balas JSON: "jawab" (1-3 kalimat Bahasa Indonesia lisan, tanpa emoji dan markdown) dan "aksi" (0-6 langkah berurutan sesuai permintaan). Nama aksi dan arg:
pergi: sofa|kasur|meja_makan|dapur|teras|dalam_rumah|kamar_mandi|jendela|pemain
lampu, ac, tv, gorden, proyektor, lampu_wc, pemanas, kran: nyala|mati (gorden: nyala = ditutup)
selimut: pakai|buka|rapi
kopi, masak, suapi, peluk, cium, elus, ngobrol, tunggu: arg kosong
pijat: kasur|sofa
gaya: tepuk|hormat|hore|hati|jempol|tunjuk  (Kakak dan pemain melakukannya bersama)
kerja: Kakak bekerja di komputer mencari uang (tidak menyelesaikan tugas pemain)
paket: ambil paket di depan
mie: makan mie ayam bareng di meja; masak: Kakak memasak lalu makan bareng; seduh: seduh kopi bareng
baju: ganti baju Kakak, arg: asli|bunga|earth|kue|denim|flanel|parang|mega|brokat|mamba|timnas|almabiru
rgb: lampu plafon, arg: mati|pelangi|biru|ungu|merah|hijau|pink|kuning|putih
rebahan_bareng: (hanya pasangan) arg: peluk|cium|kosong; tidur_bareng: (hanya pasangan) tidur sampai pagi
pemain: duduk_sofa|rebahan_kasur|rebahan_sofa|tidur|mandi|buang_air|cuci_tangan|sikat_gigi  (hanya jika pemain memintanya untuk dirinya)
Jika hanya pertanyaan atau obrolan, jawab saja dengan aksi kosong. Jangan mengarang aksi di luar daftar.`;

  const history = (Array.isArray(b.history) ? b.history : []).slice(-10)
    .filter(h => h && (h.role === 'user' || h.role === 'model') && h.text)
    .map(h => ({ role: h.role, parts: [{ text: String(h.text).slice(0, 500) }] }));
  while (history.length && history[0].role !== 'user') history.shift();

  const schema = { type: 'OBJECT', properties: { jawab: { type: 'STRING' }, aksi: { type: 'ARRAY', items: { type: 'OBJECT', properties: { nama: { type: 'STRING', enum: AKSI }, arg: { type: 'STRING' } }, required: ['nama'] } } }, required: ['jawab', 'aksi'] };
  const text = await gemini({ system, contents: [...history, { role: 'user', parts: [{ text: message }] }], schema, temperature: 0.7, maxTokens: 2048 });
  let out; try { out = JSON.parse(text); } catch { throw new HttpError(502, 'Jawaban AI tidak terbaca, coba lagi'); }
  const aksi = (Array.isArray(out.aksi) ? out.aksi : []).filter(a => AKSI.includes(a?.nama) && (adult || !MESRA.includes(a.nama)) && (pasangan || !PASANGAN.includes(a.nama))).slice(0, 6)
    .map(a => ({ nama: a.nama, arg: String(a.arg || '').slice(0, 30) }));
  return { jawab: String(out.jawab || '').slice(0, 600), aksi, quota };
});
