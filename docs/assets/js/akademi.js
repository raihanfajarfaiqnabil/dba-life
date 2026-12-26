/* Akademi ngobrol: latihan PDKT yang sehat (18+) atau latihan berteman (di bawah 18), gombalan, dan bahan obrolan.
   Setiap jawaban dijelaskan alasannya: mendengar, jujur, menghormati batas, dan menerima penolakan. */
window.Akademi = (() => {
  const dewasa = () => P.age >= 18;
  const nama = () => window.Kakak?.pilih().nama || 'Kak Dini';
  const acak = (k, d) => window.Obrolan.acak(k, d);
  const poin = n => { P.akrab = Math.max(0, Math.min(100, (P.akrab || 0) + n)); save(); };
  // [situasi/kalimat Kakak, jawaban terbaik, kenapa, jawaban kurang, kenapa, jawaban keliru, kenapa]
  const PDKT = [
    ['Pemula: menyapa', [
      ['Pagi. Kamu sudah bangun rupanya.', 'Pagi, Kak. Tidurnya enak?', 'Sapaan hangat ditambah pertanyaan ringan membuka obrolan.', 'Iya.', 'Jawaban satu kata membuat obrolan berhenti.', 'Kok baru nyapa sekarang?', 'Menuntut membuat orang enggan mendekat.'],
      ['Aku lagi bikin teh.', 'Teh apa, Kak? Favorit Kakak yang mana?', 'Tertarik pada hal kecil miliknya adalah awal kedekatan.', 'Oh.', 'Tidak ada yang bisa ditanggapi balik.', 'Buatin aku juga sekarang.', 'Meminta dengan memaksa terasa tidak sopan.'],
      ['Ada apa? Dari tadi lihat ke sini.', 'Mau ngajak ngobrol sebentar, boleh?', 'Jujur dan minta izin membuatnya nyaman.', 'Enggak, ge-er.', 'Mengejek saat ditanya membuatnya menjauh.', 'Suka-suka aku.', 'Ketus menutup pintu obrolan.'],
      ['Hari ini kerjaanmu banyak?', 'Lumayan, Kak. Kakak sendiri bagaimana?', 'Jawab, lalu kembalikan pertanyaan supaya dua arah.', 'Banyak.', 'Kurang membuka diri.', 'Jangan tanya-tanya kerjaan.', 'Menolak perhatian terasa dingin.']]],
    ['Dasar: mendengarkan', [
      ['Aku agak capek hari ini.', 'Capek karena apa, Kak? Cerita saja, aku dengar.', 'Bertanya dan mendengar lebih berarti daripada buru-buru memberi saran.', 'Tidur saja.', 'Sarannya benar, tetapi ia belum merasa didengar.', 'Aku lebih capek lagi.', 'Membandingkan capek membuatnya merasa tidak penting.'],
      ['Tadi masakanku gosong.', 'Wah, sayang. Tapi Kakak sudah usaha. Mau kita coba lagi bareng?', 'Menghargai usaha dan menawarkan diri membantu.', 'Ya sudah, beli saja.', 'Praktis, tetapi melewatkan perasaannya.', 'Makanya hati-hati.', 'Menyalahkan tidak membantu siapa pun.'],
      ['Aku dulu ingin jadi guru.', 'Kenapa guru, Kak? Apa yang Kakak suka dari mengajar?', 'Pertanyaan terbuka mengundang cerita panjang.', 'Oh, gitu.', 'Cerita penting lewat begitu saja.', 'Kenapa tidak jadi? Gagal, ya?', 'Menebak kegagalan bisa melukai.'],
      ['Menurutmu aku cerewet, ya?', 'Enggak. Aku senang dengar Kakak cerita.', 'Jujur dan menenangkan tanpa berlebihan.', 'Sedikit sih.', 'Bercanda terlalu dini bisa terasa serius.', 'Iya, banget.', 'Membuatnya berhenti bercerita.']]],
    ['Menengah: memuji dengan tulus', [
      ['Aku baru ganti gaya rambut.', 'Cocok, Kak. Kelihatan lebih segar.', 'Pujian spesifik dan sederhana terasa tulus.', 'Bagus kok.', 'Aman, tetapi terlalu umum.', 'Yang lama lebih bagus.', 'Komentar pedas tanpa diminta tidak enak didengar.'],
      ['Query-mu tadi rapi juga.', 'Berkat Kakak yang sabar ngajarin.', 'Menerima pujian sambil menghargai perannya.', 'Memang aku jago.', 'Terkesan sombong.', 'Ah, Kakak bohong.', 'Menolak pujian membuat pemberinya canggung.'],
      ['Kenapa kamu baik banget hari ini?', 'Karena Kakak juga sering baik ke aku.', 'Jujur, tanpa mengharap balasan.', 'Biar dapat sesuatu.', 'Kebaikan bersyarat terasa seperti transaksi.', 'Aku selalu baik, kamu saja yang tidak lihat.', 'Menuduh merusak suasana.'],
      ['Aku tidak pintar berdandan.', 'Kakak sudah enak dilihat apa adanya, apalagi kalau sedang tersenyum.', 'Memuji hal yang membuatnya nyaman jadi diri sendiri.', 'Belajar saja dari video.', 'Tidak menjawab rasa ragunya.', 'Iya, kelihatan.', 'Menyakiti di titik yang sedang rapuh.']]],
    ['Mahir: mengajak dan menghargai batas', [
      ['Akhir pekan ini aku belum ada rencana.', 'Mau minum kopi di teras bareng? Kalau mau istirahat juga tidak apa-apa.', 'Ajakan jelas sekaligus memberi ruang untuk menolak.', 'Terserah Kakak.', 'Ia tidak tahu kamu ingin mengajak.', 'Pokoknya temani aku.', 'Memaksa bukan ajakan.'],
      ['Maaf, hari ini aku tidak bisa.', 'Tidak apa-apa, Kak. Lain kali saja. Semoga urusannya lancar.', 'Menerima penolakan dengan tenang membuatmu dipercaya.', 'Oh. Ya sudah.', 'Nada kecewa bisa membuatnya merasa bersalah.', 'Kenapa? Sama siapa? Jawab.', 'Menginterogasi adalah tanda mengontrol.'],
      ['Aku belum siap membahas itu.', 'Baik. Kalau nanti mau cerita, aku ada.', 'Menghormati batasnya.', 'Tapi aku penasaran.', 'Mendahulukan rasa ingin tahumu.', 'Berarti kamu menyembunyikan sesuatu.', 'Curiga tanpa alasan merusak kepercayaan.'],
      ['Kamu kok diam?', 'Aku sedang cari kata. Aku senang dekat sama Kakak.', 'Jujur soal perasaan tanpa mendesak jawaban.', 'Tidak apa-apa.', 'Perasaanmu tidak tersampaikan.', 'Kamu yang harusnya peka.', 'Orang tidak bisa membaca pikiran.']]],
    ['Expert: hubungan yang sehat', [
      ['Aku merasa kita jarang ngobrol minggu ini.', 'Iya, aku juga merasa. Malam ini kita ngobrol tanpa HP, mau?', 'Mengakui lalu menawarkan langkah nyata.', 'Kan aku sibuk.', 'Membela diri membuatnya merasa diabaikan.', 'Kamu juga sibuk terus.', 'Saling menyalahkan tidak menyelesaikan apa-apa.'],
      ['Aku tadi tersinggung dengan candaanmu.', 'Maaf, Kak. Aku tidak bermaksud, dan tidak akan aku ulang.', 'Minta maaf tanpa "tapi" dan berjanji berubah.', 'Cuma bercanda kok.', 'Meremehkan perasaannya.', 'Baperan.', 'Melabeli orang menutup komunikasi.'],
      ['Aku mau ikut kursus, waktunya bakal berkurang untukmu.', 'Aku dukung. Kita atur jadwal yang enak buat berdua.', 'Pasangan yang baik mendukung pertumbuhan.', 'Ya sudah, terserah.', 'Dukungan setengah hati.', 'Batalkan saja, aku lebih penting.', 'Menghalangi impian adalah perilaku mengontrol.'],
      ['Boleh aku pinjam HP-mu? Eh, bercanda. Kamu percaya aku, kan?', 'Percaya. Privasi masing-masing juga tetap kita jaga.', 'Percaya dan punya batas pribadi bisa berjalan bersama.', 'Tergantung.', 'Jawaban menggantung menimbulkan tanda tanya.', 'Kalau sayang, kasih semua kata sandimu.', 'Sayang tidak perlu dibuktikan dengan menyerahkan privasi.']]]];
  const TEMAN = [
    ['Pemula: berkenalan', [
      ['Halo, kamu yang baru, ya?', 'Iya, Kak. Namaku sudah tahu? Senang kenalan.', 'Menyapa balik dengan ramah.', 'Iya.', 'Obrolan berhenti di situ.', 'Memangnya kenapa?', 'Terdengar tidak ramah.'],
      ['Kamu suka apa?', 'Aku suka utak-atik data. Kakak sukanya apa?', 'Berbagi lalu bertanya balik.', 'Tidak tahu.', 'Tidak memberi bahan obrolan.', 'Rahasia.', 'Membuat orang sungkan.']]],
    ['Dasar: menjadi teman yang baik', [
      ['Aku lagi sedih.', 'Mau cerita? Kalau berat, kita bisa minta bantuan orang dewasa yang dipercaya.', 'Mendengar dan tahu kapan perlu bantuan.', 'Jangan sedih.', 'Perasaan tidak bisa disuruh pergi.', 'Lebay.', 'Meremehkan teman menyakitkan.'],
      ['Kita beda pendapat soal ini.', 'Tidak apa-apa. Coba jelaskan alasan Kakak.', 'Menghargai perbedaan.', 'Ya sudah.', 'Tidak belajar apa-apa.', 'Pendapatku yang benar.', 'Menutup diskusi.']]],
    ['Menengah: berani dan sopan', [
      ['Ikut kerja kelompok, ya?', 'Siap. Bagianku yang mana?', 'Proaktif dan jelas.', 'Lihat nanti.', 'Membuat teman menunggu.', 'Kerjakan saja sendiri.', 'Tidak bertanggung jawab.'],
      ['Ada yang menyuruhmu merahasiakan sesuatu yang bikin tidak nyaman.', 'Aku akan cerita ke orang tua atau guru.', 'Rahasia yang membuat tidak nyaman tidak perlu disimpan sendirian.', 'Aku diam saja.', 'Kamu bisa terus merasa tertekan.', 'Aku turuti saja.', 'Keselamatanmu lebih penting daripada permintaan itu.']]]];
  const GOMBAL = ['Kak, kamu itu seperti primary key. Cuma satu dan tidak tergantikan.', 'Kalau hatiku tabel, Kakak sudah aku kunci dengan UNIQUE.', 'Aku boleh JOIN sama Kakak? Biar datanya lengkap.', 'Tanpa Kakak, hariku seperti query tanpa hasil.', 'Kakak tahu bedanya Kakak sama kopi? Kopi bikin melek, Kakak bikin betah.', 'Aku tidak butuh index, matamu sudah gampang dicari.', 'Kalau kangen itu bug, aku belum mau memperbaikinya.', 'Senyum Kakak itu seperti COMMIT. Bikin semuanya terasa aman.', 'Aku mau jadi backup Kakak. Ada kalau dibutuhkan.', 'Hari ini cerah, tapi kalah sama Kakak.', 'Kakak capek tidak? Soalnya dari pagi muter terus di kepalaku.', 'Aku bukan tukang parkir, tapi aku mau bilang: hati-hati, nanti aku sayang.', 'Mie ayam enak, tapi lebih enak kalau makannya sama Kakak.', 'Boleh pinjam waktunya? Janji tidak aku DELETE.', 'Kalau Kakak jadi sinyal, aku rela diam di satu tempat.', 'Aku belajar database supaya bisa menyimpan semua ceritamu dengan rapi.', 'Kakak itu hujan di musim kemarau. Ditunggu.', 'Lampu kamar boleh mati, asal Kakak tetap di rumah.', 'Aku hitung sapi di teras, sampai lupa karena lihat Kakak.', 'Kalau rindu punya log, isinya nama Kakak semua.'];
  const BAHAN = [['Kak, makanan masa kecil favorit Kakak apa?', 'Klepon buatan nenek. Sekali gigit, gulanya lompat.'], ['Kalau bisa liburan besok, mau ke mana?', 'Ke danau yang sepi, bawa termos dan tikar.'], ['Lagu apa yang lagi sering Kakak putar?', 'Yang pelan-pelan, cocok buat beres-beres.'], ['Hal kecil apa yang bikin Kakak senang hari ini?', 'Kamu nanya begini. Serius.'], ['Kakak tim pagi atau tim malam?', 'Pagi. Kopinya masih terasa istimewa.'], ['Pelajaran paling susah dulu apa?', 'Fisika. Sampai sekarang aku curiga sama katrol.'], ['Kalau punya uang lebih, mau beli apa?', 'Kursi yang enak. Punggung itu aset.'], ['Kakak takut apa?', 'Kecoa terbang. Tidak ada negosiasi.'], ['Film yang bikin Kakak nangis?', 'Film keluarga. Aku pura-pura kelilipan.'], ['Apa yang Kakak banggakan dari diri sendiri?', 'Aku tidak gampang menyerah, walau sering mengeluh dulu.'], ['Kalau jadi hewan, mau jadi apa?', 'Kucing. Tidur 16 jam dan tetap disayang.'], ['Cuaca favorit Kakak?', 'Mendung adem. Tidak panas, jemuran masih selamat.'], ['Tips biar tidak gampang panik saat server error?', 'Tarik napas, baca log, jangan langsung restart.'], ['Kakak punya cita-cita yang belum kesampaian?', 'Punya kebun kecil. Sedang dicicil niatnya.'], ['Enaknya malam ini makan apa?', 'Yang hangat. Mie ayam selalu jawaban yang sah.'], ['Siapa yang paling berpengaruh buat Kakak?', 'Ibuku. Cerewetnya sekarang menurun ke aku.'], ['Kakak lebih suka dipuji atau dibantu?', 'Dibantu. Pujian tidak bisa cuci piring.'], ['Hal yang Kakak ingin aku lakukan lebih sering?', 'Istirahat tepat waktu. Itu saja sudah bikin tenang.']];

  let panel = null;
  const tutup = () => { panel?.remove(); panel = null; };
  function kotak(judul, isi, tombol) {
    if (!panel) { window.Bareng?.tutup(); window.Tivi?.tutup(); window.Musim?.tutup(); window.Ekspresi?.tutup(); panel = document.createElement('div'); panel.id = 'akademiPanel'; panel.className = 'lembar'; document.body.append(panel); }
    panel.innerHTML = `<div class="kepala"><b><i class="fa-solid fa-heart"></i> ${esc(judul)}</b><span>♥ ${P.akrab || 0}</span><button data-x aria-label="Tutup"><i class="fa-solid fa-xmark"></i></button></div>${isi}<div class="pilihan satu">${tombol.map(([t], i) => `<button data-i="${i}">${t}</button>`).join('')}</div>`;
    panel.querySelector('[data-x]').onclick = tutup;
    panel.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { window.Suara?.klik(); tombol[+b.dataset.i][1](); });
    panel.scrollTop = 0;
  }
  const ucapKakak = (teks, emosi = 'senyum') => { window.say?.(`${nama()}: ${teks}`); const a = Room3D.duo().tutorActor; a?.bicara?.(Math.min(8, 1 + teks.length / 16)); a?.emote?.(emosi, 3); };
  const ucapAku = teks => { window.say?.(`${P.name}: ${teks}`); Room3D.duo().actor?.bicara?.(2.5); };
  const daftar = () => dewasa() ? PDKT : TEMAN;
  const maju = () => (P.akademi ||= {});
  function buka() {
    if (panel) return tutup();
    utama();
  }
  function utama() {
    const d = daftar(), lulus = i => (maju()[(dewasa() ? 'p' : 't') + i] || 0) >= d[i][1].length;
    kotak(dewasa() ? 'Akademi PDKT' : 'Akademi Berteman', `<p>Pilih tingkat. Setiap jawaban dijelaskan alasannya, lalu dipraktikkan langsung dengan ${esc(nama())}.</p>`, [
      ...d.map(([j, s], i) => [`${lulus(i) ? '✅' : '📘'} Tingkat ${i + 1}. ${j} (${maju()[(dewasa() ? 'p' : 't') + i] || 0}/${s.length})`, () => soal(i)]),
      ['💬 Bahan obrolan (biar tidak mati topik)', bahan],
      ...(dewasa() ? [['😄 Gombalin ' + esc(nama()), gombal]] : [])]);
  }
  function soal(i) {
    const [judul, s] = daftar()[i], kunci = (dewasa() ? 'p' : 't') + i, n = acak('soal' + kunci, s.map((_, x) => x)), [tanya, a, ka, b, kb, c, kc] = s[n];
    ucapKakak(tanya);
    const jawab = (teks, alasan, nilai) => () => {
      tutup(); ucapAku(teks);
      setTimeout(() => {
        if (nilai > 0) { const m = maju(); m[kunci] = Math.min(s.length, (m[kunci] || 0) + 1); }
        poin(nilai); ucapKakak(nilai > 1 ? acak('senang', ['Aku suka cara kamu menjawab.', 'Itu manis, tahu.', 'Nah, begitu enak didengarnya.']) : nilai > 0 ? 'Hmm, boleh juga.' : acak('kurang', ['Eh, kok begitu.', 'Aku jadi sedikit canggung.', 'Coba pikirkan lagi, ya.']), nilai > 1 ? 'malu' : nilai > 0 ? 'senyum' : 'sedih');
        kotak(judul, `<p><b>${nilai > 1 ? 'Jawaban terbaik' : nilai > 0 ? 'Cukup, tapi bisa lebih baik' : 'Sebaiknya jangan'}.</b> ${esc(alasan)}</p>${nilai > 1 ? '' : `<p>Contoh yang lebih baik: <i>"${esc(a)}"</i>. ${esc(ka)}</p>`}`, [['➡️ Lanjut latihan', () => soal(i)], ['📚 Pilih tingkat', utama]]);
      }, 1300);
    };
    const pilihan = [[a, jawab(a, ka, 3)], [b, jawab(b, kb, 1)], [c, jawab(c, kc, -2)]].sort(() => Math.random() - .5);
    kotak(judul, `<p><b>${esc(nama())}:</b> ${esc(tanya)}</p>`, pilihan.map(([t, f]) => [esc(t), f]));
  }
  function bahan() {
    const tiga = []; while (tiga.length < 3) { const x = acak('bahan', BAHAN); if (!tiga.includes(x)) tiga.push(x); }
    kotak('Bahan obrolan', '<p>Pilih satu untuk ditanyakan. Sesudah dijawab, gali lagi dengan "kenapa" atau ceritakan versimu.</p>', [
      ...tiga.map(([q, j]) => [esc(q), () => { tutup(); ucapAku(q); setTimeout(() => { poin(2); ucapKakak(j); setTimeout(() => kotak('Balas apa?', `<p><b>${esc(nama())}:</b> ${esc(j)}</p>`, [['Kenapa begitu, Kak?', () => { tutup(); ucapAku('Kenapa begitu, Kak?'); setTimeout(() => ucapKakak(acak('kenapa', ['Panjang ceritanya. Intinya, itu bikin aku merasa di rumah.', 'Entahlah, dari dulu begitu. Kamu sendiri?', 'Karena mengingatkanku pada hari yang tenang.'])), 1200); }], ['Kalau aku lain lagi…', () => { tutup(); ucapAku('Kalau aku lain lagi, Kak.'); setTimeout(() => ucapKakak('Oh ya? Ceritakan, aku mau dengar.'), 1200); }], ['🔁 Topik lain', bahan]]), 2200); }, 1300); }]),
      ['🔁 Ganti tiga topik', bahan], ['📚 Kembali', utama]]);
  }
  function gombal() {
    if (!dewasa()) return utama();
    const tiga = []; while (tiga.length < 3) { const x = acak('gombal', GOMBAL); if (!tiga.includes(x)) tiga.push(x); }
    kotak('Gombalan', '<p>Gombal itu untuk mencairkan suasana. Sesekali saja, dan berhenti kalau ia tidak nyaman.</p>', [
      ...tiga.map(q => [esc(q), () => {
        tutup(); ucapAku(q.replace(/^Kak, /, 'Kak, ')); Room3D.duo().actor?.emote?.('kedip', 3);
        setTimeout(() => {
          const a = P.akrab || 0; poin(2);
          ucapKakak(a < 25 ? acak('g0', ['Hah? Kita baru kenal, lho.', 'Belajar dari mana itu?', 'Hmm. Kerjakan tugasmu dulu.']) : a < 60 ? acak('g1', ['Bisa saja kamu.', 'Aduh, aku hampir senyum.', 'Lumayan. Nilainya tujuh.']) : acak('g2', ['Ih, kamu ini. Aku jadi malu.', 'Lagi, dong. Eh, jangan. Nanti aku keterusan senyum.', 'Iya, aku juga senang ada kamu.']), a < 25 ? 'bingung' : a < 60 ? 'senyum' : 'malu');
          Room3D.duo().tutorActor?.emoji?.(a < 25 ? '🤨' : a < 60 ? '😊' : '🥰'); setTimeout(gombal, 3200);
        }, 1400);
      }]),
      ['🔁 Gombalan lain', gombal], ['📚 Kembali', utama]]);
  }
  return { buka, tutup, utama, gombal, bahan, soal };
})();
