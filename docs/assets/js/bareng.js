/* Bareng Kakak: menu pilihan (ngobrol, sayang, bercanda, dilayani, jadian) dan pagi hari bangun tidur. */
window.Bareng = (() => {
  let panel = null;
  const nama = () => window.Kakak?.pilih().nama || 'Kak Dini';
  const dewasa = () => P.age >= 18;
  const jadian = () => dewasa() && P.jadianKakak;
  const acak = a => a[Math.floor(Math.random() * a.length)];
  const kata = t => window.say?.(`${nama()}: ${t}`);
  const poin = n => { P.akrab = Math.max(0, Math.min(100, (P.akrab || 0) + n)); save(); };
  const tutup = () => { panel?.remove(); panel = null; };
  function menu(judul, daftar) {
    tutup(); window.Tivi?.tutup();
    panel = document.createElement('div'); panel.id = 'barengPanel';
    panel.innerHTML = `<div class="kepala"><b>${esc(judul)}</b><span><i class="fa-solid fa-heart"></i> ${P.akrab || 0}</span><button data-x aria-label="Tutup"><i class="fa-solid fa-xmark"></i></button></div>
      <div class="pilihan">${daftar.map(([ikon, t], i) => `<button data-i="${i}"><i class="fa-solid ${ikon}"></i> ${esc(t)}</button>`).join('')}</div>`;
    document.body.append(panel);
    panel.querySelector('[data-x]').onclick = tutup;
    panel.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { window.Suara?.klik(); tutup(); daftar[+b.dataset.i][2](); });
  }
  const adegan = (act, detik, teks) => { Room3D.adeganKakak(act, detik); if (teks) setTimeout(() => kata(teks), 900); };

  function buka() {
    const d = [['fa-comments', 'Ngobrol (bisa balas-balasan)', () => window.Obrolan?.topik()], ['fa-hand-holding-heart', 'Sayang (elus kepala)', () => { poin(3); adegan('elus', 5, acak(['Hehe, pintar. Terus semangat, ya.', 'Capek, ya? Sini, aku elus dulu.'])); }],
      ['fa-hand-fist', 'Pukul pelan (bercanda)', pukul], ['fa-mug-hot', 'Minta dilayani', layani], ['fa-tv', 'Nonton TV bareng', () => { kata('Ayo, aku ambil remotnya.'); Room3D.rest('watch', 'sofa'); Tivi.remote(); }],
      ['fa-hands', 'Tos semangat', () => { poin(2); adegan('suapi', 3, 'Tos! Kita pasti bisa.'); window.Suara?.baik(); }],
      ['fa-laptop-code', 'Tanya soal database', () => ACT.tutor?.()]];
    d.unshift(['fa-wand-magic-sparkles', 'Perintah bebas (ketik / bicara)', () => window.Perintah?.buka()]);
    d.push(['fa-hand-holding-heart', 'Elus kepala Kakak', () => { poin(3); adegan('balasElus', 5, 'Eh... hehe. Nyaman juga dielus.'); }], ['fa-person-walking', 'Gerakan / emote', () => window.Benda?.gaya()]);
    d.push(['fa-briefcase', 'Suruh kerja (cari uang)', () => window.Rumahku?.suruhKerja()], ['fa-box', 'Suruh ambil paket', () => window.Rumahku?.suruhPaket()], ['fa-utensils', 'Masak lalu makan bareng', () => window.Dapur?.masakBareng()], ['fa-mug-saucer', 'Seduh kopi bareng', () => window.Dapur?.kopi({ auto: true })], ['fa-shirt', 'Ganti baju Kakak', () => window.Rumahku?.baju()]);
    if (jadian()) d.splice(2, 0, ['fa-moon', 'Ajak tidur bareng', () => { poin(5); kata('Iya, sudah waktunya istirahat.'); Room3D.tidurBareng(() => { P.minutes = 360; P.day++; P.energy = 100; save(); hud(); kata('Pagi. Tidurmu nyenyak sekali.'); }); }], ['fa-bed', 'Rebahan bareng', () => { poin(3); Room3D.rest('lie', 'bed'); setTimeout(() => adegan('peluk', 20, 'Sini, rebahan di sampingku.'), 700); }], ['fa-people-pulling', 'Peluk', () => { poin(4); adegan('peluk', 6, 'Sini. Kamu sudah kerja keras hari ini.'); }], ['fa-heart', 'Cium', () => { poin(5); adegan('kecup', 5, 'Eh... iya, aku juga sayang kamu.'); }]);
    else if (dewasa()) d.push(['fa-envelope-open-text', 'Nyatakan perasaan', nyatakan]);
    d.push(['fa-graduation-cap', dewasa() ? 'Akademi PDKT dan gombalan' : 'Akademi berteman', () => window.Akademi?.buka()]);
    menu(nama(), d);
  }
  function ngobrol() {
    menu('Kamu mau bilang apa?', [
      ['fa-face-tired', 'Aku capek hari ini', () => { poin(2); adegan('ngobrol', 6, 'Istirahat sebentar tidak apa-apa. Mau aku buatkan minum?'); }],
      ['fa-circle-question', 'Kakak sudah makan?', () => { poin(2); adegan('ngobrol', 6, 'Belum. Pesan mie ayam yuk, makan bareng di meja.'); }],
      ['fa-face-laugh', 'Ceritakan yang lucu', () => { poin(2); adegan('ngobrol', 7, acak(['Ada DBA lupa pakai WHERE. Sekarang semua pelanggannya bernama Budi.', 'Kenapa database putus sama servernya? Katanya sudah tidak ada koneksi.'])); }],
      ['fa-face-grin-stars', 'Terima kasih, Kak', () => { poin(3); adegan('ngobrol', 5, 'Sama-sama. Aku senang lihat kamu berkembang.'); }]]);
  }
  function pukul() {
    poin(-4); adegan('pukul', 3); window.Suara?.aduh(P.kakak !== 'raka');
    setTimeout(() => { kata(acak(['Aduh! Sakit tahu!', 'Hei! Kenapa dipukul?'])); menu('Kakak cemberut', [
      ['fa-hands-praying', 'Maaf, cuma bercanda', () => { poin(3); adegan('elus', 4, 'Hmm... ya sudah, dimaafkan.'); }],
      ['fa-face-grin-tongue', 'Habisnya lucu', () => { poin(-2); adegan('ngobrol', 4, 'Dasar. Nanti aku balas, lho.'); }],
      ['fa-mug-saucer', 'Aku buatkan teh, ya', () => { poin(5); adegan('ngobrol', 5, 'Nah, itu baru benar. Aku tunggu.'); }]]); }, 1100);
  }
  function layani() {
    const d = [['fa-mug-hot', 'Buatkan kopi', () => { poin(1); kata('Siap, tunggu di situ.'); Room3D.antarKakak('snack', () => { P.energy = Math.min(100, P.energy + 12); save(); hud(); window.Suara?.seruput(); adegan('suapi', 5, 'Kopinya. Hati-hati, masih panas.'); }); }],
      ['fa-bowl-food', 'Masakkan sesuatu', () => { poin(1); kata('Aku ke dapur dulu.'); Room3D.antarKakak('kitchen', () => { P.hunger = Math.min(100, P.hunger + 25); save(); hud(); adegan('suapi', 5, 'Sudah matang. Buka mulutmu.'); }); }]];
    d.push(['fa-utensils', 'Suapi aku', () => { poin(3); P.hunger = Math.min(100, P.hunger + 10); save(); hud(); adegan('suapi', 6, 'Aaa... pelan-pelan makannya.'); }]);
    const pijat = di => () => { poin(3); P.energy = Math.min(100, P.energy + 15); save(); hud(); Room3D.rest(di[0], di[1]); setTimeout(() => { adegan('pijat', 12, 'Seharian duduk terus, pantas pegal.'); window.Suara?.lega(); }, 1200); };
    if (dewasa()) d.push(['fa-bed', 'Pijat kaki di kasur', pijat(['lie', 'bed'])], ['fa-couch', 'Pijat kaki di sofa', pijat(['watch', 'sofa'])]);
    menu('Minta apa?', d);
  }
  function nyatakan() {
    if ((P.akrab || 0) < 25) return adegan('ngobrol', 5, 'Kita baru saja akrab. Sering-sering ngobrol dulu, ya.');
    menu('Kamu mau bilang...', [
      ['fa-heart', 'Aku sayang Kakak. Mau jadi pasanganku?', () => { P.jadianKakak = 1; poin(10); window.Suara?.baik(); adegan('peluk', 7, 'Aku kira kamu tidak akan pernah bilang. Iya, aku mau.'); }],
      ['fa-face-smile', 'Tidak jadi', () => adegan('ngobrol', 4, 'Ada apa sih? Ya sudah.')]]);
  }
  // pagi hari: bangun di kasur, lalu Kakak datang menyapa
  function pagi() {
    if (typeof Room3D === 'undefined') return;
    const coba = n => { if (!Room3D.isActive() || !Room3D.position()) return n < 40 && setTimeout(() => coba(n + 1), 400); Room3D.bangun(() => {
      const jam = Math.floor(P.minutes / 60) % 24, salam = jam < 11 ? 'Selamat pagi' : jam < 15 ? 'Selamat siang' : jam < 19 ? 'Selamat sore' : 'Selamat malam';
      kata(`${salam}, ${P.name}. Nyenyak tidurnya? Mau mulai dari mana?`);
      menu('Kakak menunggu jawabanmu', [
        ['fa-face-smile', 'Nyenyak, Kak. Ayo kerja', () => { poin(2); adegan('ngobrol', 5, 'Semangat. Buka laptopmu, cek Email Tugas.'); }],
        ['fa-mug-hot', 'Ngopi dulu', () => { adegan('ngobrol', 4, 'Boleh. Aku temani.'); setTimeout(() => ACT.coffee?.(), 1500); }],
        ['fa-bed', 'Lima menit lagi', () => { adegan('ngobrol', 4, 'Lima menitmu biasanya satu jam. Ayo bangun.'); }]]);
    }); };
    coba(0);
  }
  return { buka, pagi, tutup, menu };
})();
