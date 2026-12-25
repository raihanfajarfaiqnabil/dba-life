/* ---------- Materi & tugas yang bertambah otomatis (dibuat di perangkat, tanpa API) ----------
   Setiap nomor urut selalu menghasilkan soal yang sama, jadi progres pemain tetap cocok. */
const AutoMateri = (() => {
  const THEMES = [
    { place: 'Toko Buku Pelita', from: 'Bu Ani (Toko Buku)', t: 'buku', items: ['Novel Senja', 'Kamus Mini', 'Atlas Dunia', 'Komik Robot', 'Buku Resep', 'Ensiklopedia'], cats: ['Fiksi', 'Referensi', 'Hobi'] },
    { place: 'Apotek Sehat', from: 'Pak Budi (Apotek)', t: 'obat', items: ['Vitamin C', 'Obat Batuk', 'Plester', 'Minyak Kayu Putih', 'Antiseptik', 'Masker'], cats: ['Suplemen', 'Luar', 'Alat'] },
    { place: 'Bengkel Jaya', from: 'Mas Eko (Bengkel)', t: 'sparepart', items: ['Busi', 'Kampas Rem', 'Oli Mesin', 'Aki', 'Ban Dalam', 'Rantai'], cats: ['Mesin', 'Rem', 'Listrik'] },
    { place: 'Kedai Kopi Rimba', from: 'Kak Sinta (Kedai)', t: 'menu', items: ['Espresso', 'Latte', 'Teh Lemon', 'Roti Bakar', 'Donat', 'Cokelat Panas'], cats: ['Kopi', 'NonKopi', 'Camilan'] },
    { place: 'Kebun Tanaman Asri', from: 'Pak Tani Umar', t: 'tanaman', items: ['Monstera', 'Lidah Mertua', 'Kaktus', 'Anggrek', 'Sirih Gading', 'Aglonema'], cats: ['Daun', 'Bunga', 'Sukulen'] }
  ];
  const rng = seed => { let a = seed * 2654435761 >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ a >>> 15, a | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const Q = (q, options, answer, explain) => ({ q, options, answer, explain });
  const TOPICS = [
    ['Pemula', 'Menyaring data', d => ({ materi: `WHERE menyaring baris.\n\`\`\`\nSELECT nama, stok FROM ${d.t} WHERE stok < ${d.lim};\n\`\`\``, story: `Tampilkan nama dan stok dari tabel ${d.t} yang stoknya di bawah ${d.lim}.`, sql: `SELECT nama, stok FROM ${d.t} WHERE stok < ${d.lim}`, quiz: Q('Klausa untuk menyaring baris adalah...', ['ORDER BY', 'WHERE', 'LIMIT', 'AS'], 1, 'WHERE menyaring baris sebelum ditampilkan.') })],
    ['Pemula', 'Mengurutkan', d => ({ materi: `ORDER BY mengurutkan, LIMIT membatasi.\n\`\`\`\nSELECT nama, harga FROM ${d.t} ORDER BY harga DESC LIMIT 3;\n\`\`\``, story: `Tampilkan nama dan harga 3 data termahal di ${d.t}, urut dari yang paling mahal.`, sql: `SELECT nama, harga FROM ${d.t} ORDER BY harga DESC LIMIT 3`, ordered: true, quiz: Q('Urutan dari besar ke kecil memakai...', ['ASC', 'DOWN', 'DESC', 'REVERSE'], 2, 'DESC berarti menurun.') })],
    ['Menengah', 'Menghitung per kategori', d => ({ materi: `GROUP BY mengelompokkan baris.\n\`\`\`\nSELECT kategori, COUNT(*) FROM ${d.t} GROUP BY kategori;\n\`\`\``, story: `Hitung jumlah data per kategori di ${d.t}. Tampilkan kategori lalu jumlahnya.`, sql: `SELECT kategori, COUNT(*) FROM ${d.t} GROUP BY kategori`, quiz: Q('Fungsi untuk menghitung baris adalah...', ['SUM', 'COUNT', 'MAX', 'LEN'], 1, 'COUNT(*) menghitung baris.') })],
    ['Menengah', 'Menyaring hasil grup', d => ({ materi: `HAVING menyaring hasil GROUP BY.\n\`\`\`\nSELECT kategori, SUM(stok) FROM ${d.t} GROUP BY kategori HAVING SUM(stok) > 10;\n\`\`\``, story: `Tampilkan kategori dan total stok dari ${d.t}, hanya kategori yang total stoknya lebih dari ${d.lim}.`, sql: `SELECT kategori, SUM(stok) FROM ${d.t} GROUP BY kategori HAVING SUM(stok) > ${d.lim}`, quiz: Q('Beda HAVING dengan WHERE?', ['HAVING menyaring grup', 'HAVING mengurutkan', 'WHERE menyaring grup', 'Tidak ada'], 0, 'WHERE untuk baris, HAVING untuk grup.') })],
    ['Menengah', 'Mengubah data dengan aman', d => ({ materi: `UPDATE selalu dipasangkan dengan WHERE.\n\`\`\`\nUPDATE ${d.t} SET harga = 1000 WHERE nama = 'X';\n\`\`\``, story: `Harga ${d.a} naik menjadi ${d.price}. Ubah hanya ${d.a}.`, solution: `UPDATE ${d.t} SET harga = ${d.price} WHERE nama = '${d.a}'`, state: `SELECT (SELECT harga FROM ${d.t} WHERE nama='${d.a}')=${d.price} AND (SELECT SUM(harga) FROM ${d.t})=${d.sumAfter}`, quiz: Q('UPDATE tanpa WHERE akan...', ['Gagal', 'Mengubah semua baris', 'Mengubah 1 baris', 'Menghapus tabel'], 1, 'Semua baris ikut berubah.') })],
    ['Mahir', 'Membuat index', d => ({ materi: `Index mempercepat pencarian.\n\`\`\`\nCREATE INDEX nama_index ON tabel(kolom);\n\`\`\``, story: `Pencarian berdasarkan nama di ${d.t} lambat. Buat index bernama idx_${d.t}_nama pada kolom nama.`, solution: `CREATE INDEX idx_${d.t}_nama ON ${d.t}(nama)`, state: `SELECT COUNT(*)=1 FROM sqlite_master WHERE type='index' AND name='idx_${d.t}_nama' AND tbl_name='${d.t}'`, quiz: Q('Kekurangan index adalah...', ['Baca jadi lambat', 'Menambah beban saat menulis', 'Data hilang', 'Tidak bisa SELECT'], 1, 'Setiap insert/update juga memperbarui index.') })],
    ['Mahir', 'Membuat view', d => ({ materi: `View adalah query yang disimpan.\n\`\`\`\nCREATE VIEW nama_view AS SELECT ...;\n\`\`\``, story: `Buat view bernama stok_tipis berisi nama dan stok dari ${d.t} yang stoknya di bawah ${d.lim}.`, solution: `CREATE VIEW stok_tipis AS SELECT nama, stok FROM ${d.t} WHERE stok < ${d.lim}`, state: `SELECT (SELECT COUNT(*) FROM sqlite_master WHERE type='view' AND name='stok_tipis')=1 AND (SELECT COUNT(*) FROM stok_tipis)=${d.low}`, quiz: Q('View menyimpan...', ['Salinan data', 'Definisi query', 'File backup', 'Password'], 1, 'Datanya tetap di tabel asal.') })],
    ['Expert', 'Transaksi aman', d => ({ materi: `Transaksi menjamin semua perubahan berhasil bersama.\n\`\`\`\nBEGIN;\nUPDATE ...;\nCOMMIT;\n\`\`\``, story: `Dalam satu transaksi, pindahkan 1 stok dari ${d.a} ke ${d.b}.`, solution: `BEGIN; UPDATE ${d.t} SET stok = stok - 1 WHERE nama = '${d.a}'; UPDATE ${d.t} SET stok = stok + 1 WHERE nama = '${d.b}'; COMMIT`, state: `SELECT (SELECT stok FROM ${d.t} WHERE nama='${d.a}')=${d.sa - 1} AND (SELECT stok FROM ${d.t} WHERE nama='${d.b}')=${d.sb + 1}`, quiz: Q('Perintah membatalkan transaksi adalah...', ['COMMIT', 'ROLLBACK', 'DROP', 'REVOKE'], 1, 'ROLLBACK mengembalikan keadaan semula.') })]
  ];
  const cache = [];
  function make(n) {
    if (cache[n]) return cache[n];
    const r = rng(n + 7), th = THEMES[(n * 2 + Math.floor(n / TOPICS.length)) % THEMES.length], [level, name, build] = TOPICS[n % TOPICS.length];
    const rows = th.items.map((nama, i) => ({ nama, kat: th.cats[i % 3], harga: (5 + i * 7 + Math.floor(r() * 6)) * 1000, stok: 2 + Math.floor(r() * 30) }));
    rows.sort(() => r() - .5);
    const a = rows[0], b = rows[1], lim = 8 + Math.floor(r() * 12), price = a.harga + 5000;
    const d = { t: th.t, lim, price, a: a.nama, b: b.nama, sa: a.stok, sb: b.stok, low: rows.filter(x => x.stok < lim).length, sumAfter: rows.reduce((s, x) => s + x.harga, 0) + 5000 };
    const x = build(d);
    const setup = `CREATE TABLE ${th.t}(id INTEGER PRIMARY KEY, nama TEXT, kategori TEXT, harga INTEGER, stok INTEGER);\nINSERT INTO ${th.t}(nama,kategori,harga,stok) VALUES ${rows.map(v => `('${v.nama}','${v.kat}',${v.harga},${v.stok})`).join(',')};`;
    return cache[n] = {
      id: `auto${n}`, level, title: `${name}: ${th.place} #${n + 1}`, from: th.from, materi: x.materi, story: x.story, setup, app: 'sql', auto: 1,
      check: x.state ? { type: 'state', sql: x.state } : { type: 'result', sql: x.sql, ordered: !!x.ordered },
      solution: (x.solution || x.sql) + ';', quiz: [x.quiz]
    };
  }
  const list = () => Array.from({ length: P.autoN || 0 }, (_, n) => make(n));
  const materi = () => list().map(m => ({ id: 'm-' + m.id, title: m.title, level: m.level, body: m.materi, quiz: m.quiz, extra: 1 }));
  // Selalu sediakan minimal 2 tugas baru, plus 1 setiap hari permainan berganti
  function grow() {
    const before = P.autoN || 0;
    let n = before;
    if (P.autoDay !== P.day) { if (P.autoDay != null) n++; P.autoDay = P.day; }
    while (n - Array.from({ length: n }, (_, i) => i).filter(i => P.done['auto' + i]).length < 2) n++;
    P.autoN = Math.min(200, n);
    return P.autoN - before;
  }
  return { list, materi, make, grow };
})();
