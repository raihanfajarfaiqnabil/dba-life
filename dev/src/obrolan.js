/* Ngobrol bersambung: Kakak bicara, kamu membalas, Kakak menanggapi lagi. Kalimatnya bergantian, tidak itu-itu saja. */
window.Obrolan = (() => {
  const nama = () => window.Kakak?.pilih().nama || 'Kak Dini';
  const dewasa = () => P.age >= 18, pasangan = () => dewasa() && !!P.jadianKakak;
  const sudah = {};
  // pilih kalimat yang belum dipakai; kalau habis, mulai lagi
  function acak(kunci, daftar) {
    let s = sudah[kunci] ||= [];
    if (s.length >= daftar.length) s = sudah[kunci] = [s[s.length - 1]];
    const sisa = daftar.map((_, i) => i).filter(i => !s.includes(i)), i = sisa[Math.floor(Math.random() * sisa.length)] ?? 0;
    s.push(i); return daftar[i];
  }
  const poin = n => { P.akrab = Math.max(0, Math.min(100, (P.akrab || 0) + n)); save(); };
  const main = fn => () => { window.Bareng.tutup(); fn(); };

  function ucap(teks, emosi) {
    window.say?.(`${nama()}: ${teks}`);
    const a = Room3D.duo().tutorActor; a?.bicara?.(Math.min(8, 1 + teks.length / 16)); a?.emote?.(emosi || 'senyum', 2.5);
  }
  // satu giliran: Kakak bicara lalu menunggu balasanmu
  function giliran(teks, balasan, emosi) {
    ucap(teks, emosi);
    const d = balasan.map(([ikon, t, terus, n = 1]) => [ikon, t, () => { poin(n); const a = Room3D.duo().actor; a?.bicara?.(2); a?.emote?.('senyum', 2); window.say?.(`${P.name}: ${t}`); setTimeout(terus, 1700); }]);
    d.push(['fa-shuffle', 'Ganti topik', topik], ['fa-hand', 'Sudah dulu, Kak', main(() => ucap(acak('pamit', ['Oke. Panggil aku kalau butuh.', 'Siap. Aku di sini saja, kok.', 'Ya sudah, semangat lanjutnya.']))), 0]);
    window.Bareng.menu(`${nama()}: ${teks.length > 46 ? teks.slice(0, 44) + '…' : teks}`, d);
  }
  const lanjut = (teks, balasan, emosi) => () => giliran(teks, balasan, emosi);

  const TOPIK = {
    hari: () => giliran(acak('hari', ['Hari ini bagaimana? Ceritakan ke aku.', 'Dari tadi kelihatan serius. Ada apa?', 'Sudah istirahat belum? Jujur, ya.']), [
      ['fa-face-tired', 'Capek banget, Kak', () => giliran(acak('capek', ['Sini duduk dulu. Mau kopi atau mie ayam?', 'Capek itu tanda kamu sudah berusaha. Mau aku temani istirahat?']), [
        ['fa-mug-hot', 'Kopi, deh', main(() => Dapur.kopi({ auto: true }))], ['fa-bowl-food', 'Mie ayam bareng', main(() => Dapur.masakBareng())], ['fa-couch', 'Duduk bareng saja', main(() => { Room3D.rest('watch', 'sofa'); setTimeout(() => Room3D.adeganKakak('ngobrol', 15), 700); })]], 'sedih')],
      ['fa-face-smile', 'Lancar, kok', lanjut('Wah, bagus. Bagian mana yang paling kamu suka?', [['fa-database', 'Waktu query-nya jalan', lanjut('Rasanya seperti menang, kan? Itu yang bikin betah.', [['fa-face-grin', 'Betul banget', () => topik()]])], ['fa-coins', 'Waktu gajinya masuk', lanjut('Hahaha, jujur sekali. Jangan lupa traktir aku.', [['fa-bowl-food', 'Ayo mie ayam', main(() => Dapur.masakBareng())], ['fa-face-grin-tongue', 'Nanti, ya', () => topik()]], 'kedip')]])],
      ['fa-face-frown', 'Ada yang bikin kesal', lanjut('Aku dengarkan. Soal tugas atau soal lain?', [['fa-bug', 'Query error terus', lanjut('Baca pesan errornya pelan-pelan, mulai dari baris yang disebut. Biasanya koma atau nama kolom.', [['fa-thumbs-up', 'Oke, aku coba', main(() => ucap('Nah, gitu. Kalau masih mentok, panggil aku.'))]])], ['fa-cloud-rain', 'Lagi tidak semangat', lanjut('Tidak apa-apa. Tidak semua hari harus hebat. Mau lihat sapi di teras?', [['fa-tree', 'Ayo ke teras', main(() => Kamar3.keTeras())], ['fa-hands', 'Di sini saja', main(() => Room3D.adeganKakak('elus', 6))]], 'sedih')]], 'sedih')]]),
    lucu: () => giliran(acak('tebak', ['Tebak, kenapa programmer takut ke pantai?', 'Tebak, apa bedanya kamu sama tabel tanpa indeks?', 'Tebak, sapi apa yang jago database?']), [
      ['fa-circle-question', 'Nyerah, Kak', () => giliran(acak('jawab', ['Jawabannya: rahasia. Aku juga baru mengarang soalnya.', 'Kalau tabel tanpa indeks dicari lama. Kalau kamu, baru dipanggil sudah nengok.', 'Sapi SQL. Soalnya tiap pagi bilang: SELECT rumput.']), [['fa-face-laugh', 'Garing, Kak', lanjut('Tapi kamu senyum, tuh. Aku lihat.', [['fa-face-grin', 'Sedikit', () => topik()]], 'kedip')], ['fa-rotate', 'Lagi, dong', () => TOPIK.lucu()]], 'kedip')],
      ['fa-lightbulb', 'Aku coba tebak', lanjut('Berani juga. Apa jawabanmu?', [['fa-comment', 'Takut kena gelombang error', lanjut('Hahaha, lumayan! Kamu lulus jadi pelawak magang.', [['fa-rotate', 'Lagi, dong', () => TOPIK.lucu()]])], ['fa-face-grin-tongue', 'Yang penting jawab', lanjut('Curang. Nilaimu tetap seratus karena percaya diri.', [['fa-face-smile', 'Hore', () => topik()]])]])]]),
    masa: () => pasangan() ? giliran(acak('masa', ['Kalau lihat teras, aku suka membayangkan nanti anak-anak kita main di situ.', 'Menurutmu, rumah kita nanti seperti apa?', 'Kalau nanti sudah berkeluarga, hari Minggu kita mau ngapain?']), [
      ['fa-children', 'Anak-anak kejar-kejaran di teras', lanjut('Satu lari bawa bola, satu lagi nangis minta es krim. Ramai, ya.', [['fa-face-laugh', 'Kamu yang beli es krimnya', lanjut('Siap. Asal kamu yang membujuk mereka mandi.', [['fa-handshake', 'Sepakat', () => TOPIK.masa()]], 'kedip')], ['fa-database', 'Nanti kuajari SQL', lanjut('Kasihan, belum bisa baca sudah disuruh SELECT.', [['fa-face-grin', 'Biar pintar', () => topik()]])]])],
      ['fa-house-chimney', 'Kecil saja, ada kebun dan sapi', lanjut('Aku yang tanam bunga, kamu yang urus sapinya.', [['fa-face-smile', 'Boleh, asal bareng', lanjut('Pasti bareng. Aku senang kamu memikirkannya juga.', [['fa-heart', 'Aku sayang kamu', main(() => Room3D.adeganKakak('peluk', 7))]])], ['fa-face-grin-tongue', 'Sapinya galak, ah', () => TOPIK.masa()]])]])
      : giliran(acak('cita', ['Lima tahun lagi kamu mau jadi apa?', 'Kalau sudah jago, mau bikin apa?']), [
        ['fa-database', 'DBA di perusahaan besar', lanjut('Bisa. Mulai dari rajin backup, ya.', [['fa-thumbs-up', 'Siap', () => topik()]])],
        ['fa-lightbulb', 'Bikin aplikasi sendiri', lanjut('Keren. Nanti aku jadi penguji pertamanya.', [['fa-handshake', 'Janji', () => topik()]])]]),
    soal: () => {
      const [t, benar, salah, kenapa] = acak('soal', [['Perintah mengambil data itu apa?', 'SELECT', 'FETCH ALL', 'SELECT dipakai untuk membaca baris.'], ['Supaya UPDATE tidak mengubah semua baris, pakai apa?', 'WHERE', 'ORDER BY', 'WHERE membatasi baris yang diubah.'], ['Kunci unik tiap baris disebut?', 'Primary key', 'Foreign key', 'Primary key tidak boleh kembar.'], ['Menggabungkan dua tabel pakai?', 'JOIN', 'UNION SAJA', 'JOIN menyambung baris lewat kolom yang cocok.']]);
      const b = [['fa-a', benar, lanjut(`Betul! ${kenapa}`, [['fa-forward', 'Soal lagi', () => TOPIK.soal()]]), 2], ['fa-b', salah, lanjut(`Belum tepat. ${kenapa}`, [['fa-rotate', 'Coba soal lain', () => TOPIK.soal()]], 'sedih'), 0]];
      giliran(t, Math.random() < .5 ? b : [b[1], b[0]]);
    }
  };
  function topik() {
    window.Bareng.menu('Mau ngobrol apa?', [['fa-sun', 'Hari ini', TOPIK.hari], ['fa-face-laugh', 'Bercanda', TOPIK.lucu], ['fa-cloud', pasangan() ? 'Membayangkan masa depan kita' : 'Cita-cita', TOPIK.masa], ['fa-database', 'Kuis database', TOPIK.soal]]);
  }
  return { topik, acak };
})();
