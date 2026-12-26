/* Menu untuk benda-benda di kamar, gerakan tubuh, dan gunanya jongkok. */
window.Benda = (() => {
  const menu = (j, d) => window.Bareng.menu(j, d);
  const nama = () => window.Kakak?.pilih().nama || 'Kak Dini';
  const kata = t => window.say?.(t);
  const dewasa = () => P.age >= 18;
  const duduk = (x, y, z, yaw) => () => Room3D.bangku(x, y, z, yaw);

  const GAYA = [['fa-hand', 'Lambaikan tangan', () => Room3D.setState('wave')], ['fa-music', 'Joget', () => Room3D.setState('dance')], ['fa-child-reaching', 'Peregangan', () => Room3D.setState('stretch')],
    ['fa-hands-clapping', 'Tepuk tangan', 'tepuk'], ['fa-person-military-pointing', 'Hormat', 'hormat'], ['fa-champagne-glasses', 'Hore!', 'hore'], ['fa-heart', 'Bentuk hati', 'hati'], ['fa-thumbs-up', 'Sodorkan jempol', 'jempol'], ['fa-hand-point-right', 'Tunjuk', 'tunjuk']];
  function gaya() {
    if (window.Ekspresi) return Ekspresi.buka();
    menu('Gerakan', [...GAYA.map(([i, t, f]) => [i, t, typeof f === 'string' ? () => Room3D.gaya(f, 4) : f]),
      ['fa-people-arrows', `Ajak ${nama()} ikut`, () => menu('Gerakan bareng', GAYA.filter(g => typeof g[2] === 'string').map(([i, t, f]) => [i, t, () => { Room3D.gaya(f, 5); Room3D.gayaKakak(f, 5); kata(`${nama()}: Ayo, bareng!`); }]))],
      ...[['fa-face-smile', 'Senyum', 'senyum'], ['fa-face-grin-wink', 'Kedip', 'kedip'], ['fa-face-surprise', 'Kaget', 'kaget'], ['fa-face-frown', 'Sedih', 'sedih']].map(([i, t, m]) => [i, 'Wajah: ' + t, () => Room3D.actor()?.emote(m, 4)])]);
  }

  const asli = {};
  function pasang() {
    for (const k of ['sleep', 'sofa', 'coffee', 'cook']) asli[k] = ACT[k];
    ACT.sleep = () => {
      const rebah = () => Room3D.rest('lie', 'bed');
      menu('Kasur', [['fa-moon', 'Tidur', () => { P.jamAsli = false; asli.sleep(); }], ['fa-bed', 'Rebahan', rebah],
        ['fa-layer-group', 'Selimuti badan', () => { rebah(); Kamar3.aturSelimut('pakai'); }], ['fa-up-long', 'Buka selimut', () => Kamar3.aturSelimut('buka')], ['fa-broom', 'Rapikan selimut', () => Kamar3.aturSelimut('rapi')],
        ['fa-chair', 'Duduk di tepi kasur', duduk(-2.72, -.02, 2.0, -Math.PI / 2)], ['fa-tv', 'Rebahan sambil TV', () => { rebah(); Tivi.remote(); }]]);
    };
    ACT.sofa = () => {
      if (!P.items.tv) return asli.sofa();
      menu('Sofa', [['fa-couch', 'Duduk', () => Room3D.rest('watch', 'sofa')], ['fa-bed', 'Rebahan', () => Room3D.rest('lie', 'sofa')], ['fa-tv', 'Remote TV', () => Tivi.remote()],
        ['fa-user-group', `Duduk bareng ${nama()}`, () => { Room3D.rest('watch', 'sofa'); setTimeout(() => { Room3D.adeganKakak('ngobrol', 20); kata(`${nama()}: Sini, cerita. Hari ini bagaimana?`); setTimeout(() => Bareng.buka(), 1200); }, 600); }]]);
    };
    ACT.cook = () => menu('Dapur', [['fa-fire-burner', 'Masak', () => asli.cook()], ['fa-mug-hot', 'Seduh kopi sendiri', () => Dapur.kopi()], ['fa-mug-saucer', `Seduh bareng ${nama()}`, () => Dapur.kopi({ auto: true })], ['fa-mug-hot', 'Ambil kopi cepat', () => asli.coffee()], ['fa-utensils', `${nama()} masak, makan bareng`, () => Dapur.masakBareng()], ['fa-hands-bubbles', 'Cuci piring', () => { Room3D.jalanKe('cook', () => { Room3D.hadap(5.96, .4); Room3D.gaya('cuci', 5); Kamar3.bunyiAir(4, .07); setTimeout(() => kata('Piring bersih.'), 5000); }); }]]);
    ACT.gorden = () => menu('Jendela', [['fa-window-maximize', P.gorden ? 'Buka gorden' : 'Tutup gorden', () => Alam.tarik()], ['fa-mountain-sun', 'Lihat pemandangan desa', () => Kamar3.keTeras()], ['fa-cloud-sun', 'Ganti waktu', () => { P.jamAsli = false; Jendela.next(); }]]);
    ACT.jendela = ACT.gorden;
    ACT.jamDinding = () => menu(`Sekarang ${new Date().toLocaleTimeString('id-ID')}`, [['fa-clock', P.jamAsli === false ? 'Waktu game ikut jam asli' : 'Bebaskan waktu game', () => { P.jamAsli = P.jamAsli === false; save(); window.toast?.(P.jamAsli === false ? 'Waktu game berjalan sendiri.' : 'Siang dan malam di game mengikuti jam asli.'); }], ['fa-cloud-sun', 'Lompat pagi/siang/sore/malam', () => { P.jamAsli = false; Jendela.next(); }]]);
    const pintuLama = ACT.outside;
    ACT.outside = () => menu('Pintu depan', [['fa-tree', 'Keluar ke teras', () => Kamar3.keTeras()], ['fa-box', 'Ambil paket', () => (ACT.paket ? ACT.paket() : Room3D.perform('paket'))], ['fa-road', 'Coba pergi jauh', () => pintuLama()]]);
    ACT.teras = () => Kamar3.masuk();
    ACT.terasDuduk = () => menu('Kursi teras', [['fa-chair', 'Duduk santai', duduk(-31.9, -.02, -1.88, Math.PI)], ['fa-comments', `Ngobrol dengan ${nama()}`, () => { Room3D.bangku(-31.9, -.02, -1.88, Math.PI); setTimeout(() => Obrolan.topik(), 900); }]]);
    ACT.terasKopi = () => { Room3D.bangku(-30.7, -.02, -1.88, Math.PI); setTimeout(() => { Room3D.gaya('tunjuk', 1); window.Suara?.seruput(); P.energy = Math.min(100, P.energy + 10); save(); hud(); kata('Kopi di teras, sambil lihat sawah. Tenang.'); }, 700); };
    ACT.terasSiram = () => { Room3D.hadap(-27.6, -2.6); Room3D.gaya('elusKucing', 4); Kamar3.bunyiAir(3, .07); setTimeout(() => { P.focus = Math.min(100, P.focus + 5); save(); hud(); kata('Bunganya segar lagi.'); }, 3500); };
    ACT.terasSapi = () => { Room3D.hadap(-36.5, 7); Room3D.gaya('tunjuk', 3); window.Suara?.baik(); kata(`${nama()}: Itu sapinya Pak Bram. Mooo... dia menyapa balik.`); };

    const k = () => Kamar3.wc();
    const ubah = (f, t) => () => { f(k()); save(); window.Suara?.klik(); window.beep?.('click'); if (t) kata(t()); };
    ACT.wcKloset = () => menu('Kloset', [['fa-droplet', 'Buang air kecil', () => Kamar3.pakai('bak')], ['fa-toilet', 'Buang air besar', () => Kamar3.pakai('bab')]]);
    ACT.wcShower = () => menu('Shower', [['fa-shower', 'Mandi', () => Kamar3.pakai('mandi')], ['fa-temperature-half', k().panas ? 'Ganti air dingin' : 'Nyalakan pemanas', ubah(w => { w.panas = !w.panas; }, () => k().panas ? 'Pemanas air menyala.' : 'Air dingin.')]]);
    ACT.wcKran = () => menu(`Ember ${Math.round(k().air * 100)}%`, [['fa-faucet', k().kran ? 'Matikan kran' : 'Buka kran', ubah(w => { w.kran = !w.kran; if (w.kran) Kamar3.bunyiAir(6, .06); })], ['fa-hand-holding-droplet', 'Gayung air', () => { if (k().air < .15) return kata('Embernya kosong. Buka kran dulu.'); k().air -= .15; save(); Room3D.hadap(5.2, 4.2); Room3D.gaya('elusKucing', 2); Kamar3.bunyiAir(1.5, .16); }]]);
    ACT.wcWastafel = () => menu('Wastafel', [['fa-hands-bubbles', 'Cuci tangan', () => Kamar3.pakai('cuci')], ['fa-tooth', 'Sikat gigi', () => Kamar3.pakai('sikat')], ['fa-jar', 'Pakai skincare', () => Kamar3.pakai('skincare')], ['fa-toilet-paper', 'Ambil tisu dan lap', () => Kamar3.pakai('tisu')]]);
    ACT.wcLampu = ubah(w => { w.lampu = !w.lampu; }, () => `Lampu kamar mandi ${k().lampu ? 'menyala' : 'mati'}.`);
    ACT.wcPanas = ubah(w => { w.panas = !w.panas; }, () => `Pemanas air ${k().panas ? 'menyala' : 'mati'}.`);
    ACT.wcPintu = ubah(w => { w.pintu = !w.pintu; });
    ACT.proyektor = () => Film.buka();
    ACT.gaya = gaya;
    ACT.coffee = () => menu('Kopi', [['fa-mug-hot', 'Seduh sendiri (tuang, gula, air, aduk)', () => Dapur.kopi()], ['fa-bolt', 'Ambil cepat', () => asli.coffee()]]);
  }

  // jongkok ada gunanya: cari barang jatuh di kolong, atau elus kucing
  const KOLONG = [['kasur', -2.2, 2.0, 1.0], ['sofa', 4.25, .3, 1.0], ['meja', .25, -.9, .9], ['lemari', -3.2, -.22, .9], ['kulkas', 5.3, -1.9, .9]];
  let tombol, sasaran = null;
  function cekJongkok() {
    const a = typeof Room3D !== 'undefined' && Room3D.isActive() && Room3D.actor(), p = a?.crouch && Room3D.position();
    sasaran = null;
    if (p) { if (Math.hypot(p.x - .45, p.z - 1.55) < 1.1) sasaran = ['kucing']; else sasaran = KOLONG.find(([, x, z, r]) => Math.hypot(p.x - x, p.z - z) < r) || ['lantai']; }
    tombol.hidden = !sasaran || !!document.querySelector('#barengPanel');
    if (sasaran) tombol.innerHTML = `<i class="fa-solid fa-magnifying-glass"></i> ${sasaran[0] === 'kucing' ? 'Elus kucing' : sasaran[0] === 'lantai' ? 'Periksa lantai' : 'Cek kolong ' + sasaran[0]}`;
  }
  function periksa() {
    const [n] = sasaran || []; if (!n) return;
    Room3D.gaya('elusKucing', 2.5); window.Suara?.klik();
    if (n === 'kucing') { window.Suara?.baik(); return kata('Kucingnya mendengkur senang.'); }
    const s = P.kolong ||= {}, kunci = P.day + ':' + n;
    if (n === 'lantai' || s[kunci]) return kata('Tidak ada apa-apa di sini.');
    s[kunci] = 1; const u = 1000 * (1 + Math.floor(Math.random() * 5)); P.money = (P.money || 0) + u; save(); hud(); window.Suara?.baik(); window.toast?.(`Ketemu uang jatuh di kolong ${n}: Rp${u.toLocaleString('id')}`);
  }
  addEventListener('DOMContentLoaded', () => {
    pasang();
    tombol = Object.assign(document.createElement('button'), { id: 'cariBtn', hidden: true }); tombol.onclick = periksa; document.body.append(tombol); setInterval(cekJongkok, 350);
  });
  return { gaya, menu };
})();
