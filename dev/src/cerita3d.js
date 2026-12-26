/* Prolog yang dimainkan, 3D: kamu dan Kakak (kakak tingkat, tetangga kos). Menggantikan film 2D. */
window.StoryIntro = (() => {
  let T, box, renderer, scene, cam, set, me, kak, token = 0, done = null, raf = 0, last = 0, camA, camB, camT = 0, walkers = [], tick3d = [], suaraHidup = true, lanjut = null;
  const nama = () => window.Kakak?.pilih().nama || 'Kak Dini';
  const aku = () => P.name || 'Kamu';

  /* ---- bahan set ---- */
  const mat = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: .75, ...o });
  const kayu = (c = '#a9713f', rep = 2) => {
    const k = document.createElement('canvas'); k.width = k.height = 256; const g = k.getContext('2d'); g.fillStyle = c; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 220; i++) { g.strokeStyle = `rgba(60,30,10,${Math.random() * .18})`; g.lineWidth = 1 + Math.random() * 2; const y = Math.random() * 256; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(80, y + 8, 170, y - 8, 256, y); g.stroke(); }
    for (let x = 0; x < 256; x += 64) { g.fillStyle = 'rgba(40,20,5,.35)'; g.fillRect(x, 0, 2, 256); }
    const t = new T.CanvasTexture(k); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep, rep); return mat('#ffffff', { map: t, roughness: .55 });
  };
  const add = (geo, m, x, y, z, parent = set) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o; };
  const boks = (w, h, d, m, x, y, z, p) => add(new T.BoxGeometry(w, h, d), m.isMaterial ? m : mat(m), x, y, z, p);
  const tabung = (a, b, h, m, x, y, z, p) => add(new T.CylinderGeometry(a, b, h, 24), m.isMaterial ? m : mat(m), x, y, z, p);
  function kanvas(w, h, draw, pw, ph, x, y, z, live = false) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, 0);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
    const o = add(new T.PlaneGeometry(pw, ph), new T.MeshBasicMaterial({ map: t }), x, y, z); o.castShadow = false;
    if (live) tick3d.push(s => { draw(g, s); t.needsUpdate = true; });
    return o;
  }
  function ruang(dinding, lantai) {
    boks(9, .1, 7, kayu(lantai, 4), 0, -.05, 0).castShadow = false;
    boks(9, 3.4, .1, dinding, 0, 1.7, -2.6); boks(.1, 3.4, 7, dinding, -4.5, 1.7, 0); boks(9, .12, .04, '#e2e8f0', 0, .06, -2.53);
    set.add(new T.HemisphereLight(0xdbe7ff, 0x3b2a1a, .9));
  }
  function lampu(x, y, z, c = 0xffd59a, k = 14) { const l = new T.PointLight(c, k, 8, 2); l.position.set(x, y, z); set.add(l); add(new T.SphereGeometry(.09, 16, 12), new T.MeshBasicMaterial({ color: c }), x, y, z).castShadow = false; return l; }
  function jendela(x, malam, hujan) {
    boks(1.75, 1.35, .06, '#e2e8f0', x, 1.85, -2.54);
    kanvas(320, 240, (g, s) => {
      const l = g.createLinearGradient(0, 0, 0, 240); l.addColorStop(0, malam ? '#0b1030' : '#7cc4f8'); l.addColorStop(1, malam ? '#283058' : '#fde9b8'); g.fillStyle = l; g.fillRect(0, 0, 320, 240);
      g.fillStyle = malam ? '#fef9c3' : '#fff3b0'; g.beginPath(); g.arc(250, 55, malam ? 18 : 30, 0, 7); g.fill();
      for (let i = 0; i < 9; i++) { const h = 50 + (i * 47) % 90; g.fillStyle = malam ? '#111633' : '#5b7aa6'; g.fillRect(i * 38, 240 - h, 32, h); g.fillStyle = '#fde68a'; if (malam) for (let j = 0; j < h - 20; j += 18) g.fillRect(i * 38 + 6 + (j % 2) * 14, 248 - h + j, 6, 8); }
      if (hujan) { g.strokeStyle = 'rgba(200,225,255,.6)'; for (let i = 0; i < 70; i++) { const px = (i * 53) % 320, py = (i * 97 + s * 420) % 240; g.beginPath(); g.moveTo(px, py); g.lineTo(px - 4, py + 14); g.stroke(); } }
      g.fillStyle = '#e2e8f0'; g.fillRect(157, 0, 6, 240);
    }, 1.6, 1.2, x, 1.85, -2.5, true);
  }
  function kursi(x, z, hadap = 0) {
    const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = hadap; set.add(g);
    boks(.55, .08, .52, '#334155', 0, .5, 0, g); boks(.52, .6, .08, '#334155', 0, .87, -.25, g);
    for (const [a, b] of [[-.22, -.2], [.22, -.2], [-.22, .2], [.22, .2]]) tabung(.03, .025, .47, '#94a3b8', a, .235, b, g);
  }
  function meja(x, z, w = 1.6, d = .8) { boks(w, .07, d, kayu('#b07a45', 1), x, .76, z); for (const a of [-1, 1]) for (const b of [-1, 1]) boks(.07, .73, .07, '#1f2937', x + a * (w / 2 - .08), .365, z + b * (d / 2 - .08)); }
  function laptop(x, z, hadap, isi) {
    const g = new T.Group(); g.position.set(x, .8, z); g.rotation.y = hadap; set.add(g);
    boks(.5, .025, .34, '#cbd5e1', 0, 0, 0, g);
    const c = document.createElement('canvas'); c.width = 320; c.height = 200; const k = c.getContext('2d'), t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
    const tutup = new T.Group(); tutup.position.set(0, .01, .17); tutup.rotation.x = .25; g.add(tutup); boks(.5, .32, .018, '#94a3b8', 0, .16, 0, tutup);
    const layar = add(new T.PlaneGeometry(.46, .28), new T.MeshBasicMaterial({ map: t }), 0, .16, -.012, tutup); layar.rotation.y = Math.PI;
    tick3d.push(s => { k.fillStyle = '#0b1220'; k.fillRect(0, 0, 320, 200); k.font = '600 17px monospace'; isi(k, s); t.needsUpdate = true; });
  }
  const tulis = (baris, warna = '#7dd3fc') => (k, s) => { baris().forEach((b, i) => { k.fillStyle = warna; k.fillText(b.slice(0, Math.max(0, Math.floor(s * 18 - i * 14))), 14, 30 + i * 26); }); };
  function mangkuk(x, y, z) {
    tabung(.14, .09, .1, '#f8fafc', x, y + .05, z); tabung(.125, .125, .02, '#eab308', x, y + .1, z);
    for (let i = 0; i < 7; i++) { const m = add(new T.TorusGeometry(.045, .008, 6, 14), mat('#fde68a'), x + Math.cos(i) * .05, y + .115, z + Math.sin(i * 2) * .05); m.rotation.x = Math.PI / 2; }
    boks(.34, .012, .018, '#7c4a21', x + .05, y + .14, z);
    for (let i = 0; i < 3; i++) { const u = add(new T.SphereGeometry(.035, 8, 6), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .25 }), x, y + .2, z); u.castShadow = false; tick3d.push(s => { const f = (s * .5 + i / 3) % 1; u.position.set(x + Math.sin(f * 6 + i) * .03, y + .15 + f * .4, z); u.material.opacity = .3 * (1 - f); u.scale.setScalar(.7 + f); }); }
  }
  function kasur(x, z) { boks(1.5, .32, 2.2, kayu('#7a4a28', 1), x, .16, z); boks(1.4, .2, 2.1, '#e2e8f0', x, .42, z); boks(1.42, .1, 1.35, '#2563eb', x, .55, z + .36); boks(.9, .16, .42, '#f8fafc', x, .58, z - .75); boks(1.55, .9, .1, kayu('#6b3f22', 1), x, .6, z - 1.14); }
  function tanaman(x, z) { tabung(.17, .13, .32, '#b45309', x, .16, z); for (let i = 0; i < 9; i++) { const d = add(new T.SphereGeometry(.13, 10, 8), mat(i % 2 ? '#16a34a' : '#15803d'), x + Math.cos(i * 2.4) * .13, .45 + i * .035, z + Math.sin(i * 2.4) * .13); d.scale.set(1, .6, 1); } }
  function rak(x) { boks(1.4, .06, .28, kayu('#8b5a2b', 1), x, 2.15, -2.4); ['#ef4444', '#38bdf8', '#f59e0b', '#22c55e', '#a855f7', '#f472b6'].forEach((c, i) => boks(.1, .34 - (i % 3) * .04, .22, c, x - .55 + i * .13, 2.35, -2.4)); }

  /* ---- pemain ---- */
  const taruh = (a, x, z, hadap = 0, anim = 'idle', y = 0) => { a.host.visible = true; a.host.rotation.set(0, hadap, 0); a.host.position.set(x, y, z); a.host.rotation.y = hadap; a.anim = anim; a.rig.actor?.play(anim); walkers = walkers.filter(w => w.a !== a); };
  const hadapkan = (a, b) => { a.host.rotation.y = Math.atan2(b.host.position.x - a.host.position.x, b.host.position.z - a.host.position.z); };
  const gerak = (a, anim) => { a.anim = anim; a.rig.actor?.play(anim); };
  const jalan = (a, x, z, v = 1.15) => new Promise(ok => { walkers = walkers.filter(w => w.a !== a); a.host.position.y = 0; walkers.push({ a, x, z, v, ok, step: 0 }); });
  const rasa = (a, m, s = 3) => a.rig.actor?.emote(m, s);

  /* ---- dialog dan interaksi ---- */
  const tunggu = s => new Promise(ok => setTimeout(ok, s * 1000));
  function bicara(who, text, a) {
    return new Promise(ok => {
      const my = token, out = $('.cine-text', box), mulai = performance.now();
      $('.cine-who', box).textContent = who;
      let selesai = false, timer;
      const habis = () => { if (selesai || my !== token) return; selesai = true; clearInterval(typer); clearTimeout(timer); out.textContent = text; if (a && a.anim === 'talk') gerak(a, 'idle'); lanjut = null; window.speechSynthesis?.cancel(); ok(); };
      const typer = setInterval(() => { out.textContent = text.slice(0, Math.floor((performance.now() - mulai) / 30)); }, 40);
      if (a && a.anim === 'idle') gerak(a, 'talk');
      lanjut = habis; timer = setTimeout(habis, 2200 + text.length * 70);
      if (suaraHidup && !P.mute && window.speechSynthesis && a) {
        const u = new SpeechSynthesisUtterance(text.replace(/\bSQL\b/g, 'es ki el').replace(/\bDBA\b/g, 'de be a'));
        u.lang = 'id-ID'; u.pitch = a === kak ? 1.15 : who === 'Bu Rina' ? 1.35 : P.gender === 'm' ? .85 : 1.2; const v = window.pickVoice?.(); if (v) u.voice = v;
        u.onend = () => setTimeout(habis, 500); speechSynthesis.speak(u);
      }
    });
  }
  function pilih(daftar, petunjuk = 'Giliranmu') {
    return new Promise(ok => {
      const c = $('.cine-choices', box);
      $('.cine-who', box).textContent = petunjuk; $('.cine-text', box).textContent = '';
      c.innerHTML = daftar.map((t, i) => `<button class="${daftar.length === 1 ? 'pri pulse' : ''}" data-c="${i}">${esc(t)}</button>`).join('');
      $$('[data-c]', c).forEach(b => b.onclick = () => { c.innerHTML = ''; Suara.klik(); ok(+b.dataset.c); });
    });
  }
  const pesan = (dari, teks, i = 0) => { const p = document.createElement('div'); p.className = 'cine-pesan'; p.style.top = 70 + i * 62 + 'px'; p.innerHTML = `<b>${esc(dari)}</b><span>${esc(teks)}</span>`; box.append(p); Suara.klik(); };

  /* ---- pilihan bercabang: jawaban ngawur, ngambek, atau tidur tetap membawa cerita maju ---- */
  let catat = { baik: 0, ngawur: 0, ngambek: 0, tidur: 0 };
  const rebah = (a, x, z) => { a.host.visible = true; a.host.position.set(x, .66, z); a.host.rotation.set(-Math.PI / 2, 0, 0); gerak(a, 'idle'); rasa(a, 'ngantuk', 6); };
  async function besok(judul) { $('.cine-tag', box).textContent = judul; box.classList.remove('ganti'); void box.offsetWidth; box.classList.add('ganti'); Suara.alarm(); await tunggu(1.1); }
  // opsi: [teks, jenis, aksi, ulangi?]. Bila ulangi, ceritanya berlanjut ke hari berikutnya lalu pertanyaannya muncul lagi tanpa opsi itu.
  async function cabang(opsi, petunjuk) {
    const sisa = opsi.slice();
    for (;;) {
      const my = token, i = await pilih(sisa.map(o => o[0]), petunjuk); const [, jenis, aksi, ulang] = sisa[i]; catat[jenis]++;
      await aksi?.(); if (my !== token || !ulang) return i;
      sisa.splice(i, 1);
    }
  }

  /* ---- adegan ---- */
  const SCENES = [
    { chap: 'Bab 1 · 04.40', cam: [[2.6, 2.2, 3.4], [-.6, .9, -.4], [1.5, 1.8, 2.9], [-.8, 1, -.5]], async run() {
      ruang('#26304d', '#7a5231'); jendela(.9, true); kasur(-1.9, -1.2); meja(1.9, -1.9, 1.2, .6); rak(-.7); tanaman(3.2, -2);
      kanvas(160, 64, (g, s) => { g.fillStyle = '#020617'; g.fillRect(0, 0, 160, 64); g.fillStyle = '#f87171'; g.font = '800 40px monospace'; if (Math.sin(s * 9) > -.5) g.fillText('04:40', 20, 46); }, .34, .14, 1.9, .9, -1.8, true);
      lampu(2.4, 1.3, -1.9, 0xffb45c, 9); lampu(-1, 2.8, 1, 0x93b4ff, 8);
      taruh(me, -1.25, -.8, .4, 'sit', .06); taruh(kak, 3.6, .9, -1.8); kak.host.visible = false;
      catat = { baik: 0, ngawur: 0, ngambek: 0, tidur: 0 }; Suara.alarm();
      const bangun = () => { taruh(me, -1, -.5, .5); gerak(me, 'yawn'); Suara.lega(); rasa(me, 'sedih', 4); };
      await cabang([['Matikan alarm dan bangun', 'baik', bangun],
        ['Tunda 10 menit', 'tidur', async () => { rebah(me, -1.9, -.35); await bicara(aku(), 'Sepuluh menit saja… zzz…', me); await besok('Satu jam kemudian'); taruh(me, -1.25, -.8, .4, 'sit', .06); await bicara('', 'Sepuluh menitmu jadi satu jam. Kereta pertama sudah lewat.'); }, true],
        ['Tarik selimut, tidur lagi', 'tidur', async () => { rebah(me, -1.9, -.35); await bicara(aku(), 'Hari ini libur… kata siapa? Kata aku.', me); await besok('Besok paginya · 04.40'); taruh(me, -1.25, -.8, .4, 'sit', .06); await bicara('', 'Bolos sehari, dan atasan mengirim dua puluh pesan. Alarm bunyi lagi.'); }, true],
        ['Omeli alarmnya', 'ngawur', async () => { bangun(); rasa(me, 'marah', 4); await bicara(aku(), 'Kamu itu ya! Tidak punya perasaan! Bunyi terus!', me); }]]);
      await bicara(aku(), 'Jam empat empat puluh lagi. Badan rasanya belum selesai tidur.', me);
      kak.host.visible = true; await jalan(kak, .35, -.15); hadapkan(kak, me); hadapkan(me, kak); gerak(kak, 'wave');
      await bicara(nama(), `Lampumu sudah nyala, jadi aku mampir. Kakak tingkat yang tinggal di sebelah boleh bawa teh, kan?`, kak); gerak(kak, 'idle'); rasa(kak, 'senyum', 4);
      const minum = async () => { gerak(me, 'drink'); Suara.seruput(); await tunggu(1.6); gerak(me, 'idle'); rasa(me, 'senyum', 3); };
      await cabang([['Terima tehnya', 'baik', async () => { await minum(); await bicara(nama(), 'Hati-hati di jalan. Jangan lupa makan.', kak); }],
        ['Tolak halus', 'baik', async () => { await bicara(nama(), 'Ya sudah, kutaruh di meja. Dinginnya kamu yang tanggung.', kak); }],
        ['“Teh ini sudah di-backup belum?”', 'ngawur', async () => { rasa(kak, 'bingung', 4); await bicara(nama(), 'Kamu masih mimpi, ya? Minum dulu biar sadar.', kak); await minum(); }],
        ['Ngambek, masih ngantuk', 'ngambek', async () => { rasa(me, 'marah', 4); await bicara(nama(), 'Iya, iya. Ngambeknya pagi sekali. Tehnya tetap buat kamu.', kak); }]]);
    } },
    { chap: 'Bab 2 · Sebelas malam, masih di kantor', cam: [[-2.4, 1.9, 2.6], [0, .9, -1], [-1.2, 1.5, 1.6], [.1, 1, -1.1]], async run() {
      ruang('#1c2233', '#4b5563'); jendela(-2.2, true, true); meja(0, -1.1, 1.8, .8); meja(2.4, -1.6, 1.3, .7); kursi(0, -1.85, 0); kursi(2.4, -2.2); tanaman(-3.6, -2);
      laptop(0, -1, 0, tulis(() => ['> laporan_final_v7', 'revisi: 12', 'status: MENUNGGU'], '#fca5a5')); lampu(.9, 2.6, -.6, 0xcfe0ff, 12);
      taruh(me, 0, -1.72, 0, 'sit', -.05); kak.host.visible = false;
      await bicara('', 'Tiga jam di jalan, seharian di meja. Ponselmu masih juga berbunyi.');
      ['Revisi lagi ya', 'Sekarang bisa?', 'URGENT!!'].forEach((t, i) => setTimeout(() => box && pesan('Atasan', t, i), i * 600));
      await tunggu(2.2); rasa(me, 'sedih', 8); Suara.napas(1.4);
      await bicara(aku(), 'Kalau begini terus, kapan aku hidupnya?', me); $$('.cine-pesan', box).forEach(p => p.remove());
      Suara.dering(); pesan(nama(), 'Mie ayamnya keburu dingin. Pulang, yuk.');
      await cabang([['Tutup laptop dan pulang', 'baik'],
        ['Lembur sampai pagi', 'tidur', async () => { $$('.cine-pesan', box).forEach(p => p.remove()); await besok('Besok paginya, masih di kantor'); rasa(me, 'ngantuk', 8); await bicara('', 'Laporan selesai pukul lima. Atasanmu membalas: “Ganti format, ya.”'); pesan(nama(), 'Mie ayam kemarin sudah jadi sejarah. Malam ini pulang?'); }, true],
        ['Tidur di meja', 'tidur', async () => { $$('.cine-pesan', box).forEach(p => p.remove()); rasa(me, 'ngantuk', 6); await bicara(aku(), 'Merem sebentar saja…', me); await besok('Tiga jam kemudian'); await bicara('', 'Pipimu tercetak bentuk keyboard. Satpam menyuruhmu pulang.'); }],
        ['Balas atasan: “WHERE waktu tidurku?”', 'ngawur', async () => { await bicara('', 'Atasanmu membalas tiga tanda tanya. Kamu menutup laptop sebelum ia sempat mengetik lagi.'); }]]);
      $$('.cine-pesan', box).forEach(p => p.remove()); Suara.klik();
      taruh(me, .1, -1.3, 1.2); await jalan(me, 3.8, .4);
    } },
    { chap: 'Bab 3 · Mie ayam dan keputusan', cam: [[0, 2.2, 3.3], [0, .85, -.6], [.9, 1.6, 2.1], [0, .95, -.6]], async run() {
      ruang('#33415c', '#8a5a34'); jendela(-1.9, true); rak(1.9); tanaman(-3.3, -1.9); tanaman(3.3, -1.9); meja(0, -.7, 1.5, .85); kursi(-1.05, -.7, Math.PI / 2); kursi(1.05, -.7, -Math.PI / 2);
      mangkuk(-.45, .795, -.7); mangkuk(.45, .795, -.7); lampu(0, 2.3, -.4, 0xffd59a, 18);
      taruh(kak, .95, -.7, -Math.PI / 2, 'sit', -.05); taruh(me, -3, 1.4, 1.9); await jalan(me, -1.6, .2);
      await bicara(nama(), 'Duduk dulu. Ceritanya sambil makan.', kak);
      await cabang([['Duduk dan makan bareng', 'baik'],
        ['Ambil baksonya Kakak duluan', 'ngawur', async () => { rasa(kak, 'kaget', 3); await bicara(nama(), 'Heh! Itu bakso terakhirku!', kak); }],
        ['Ngambek, tidak lapar', 'ngambek', async () => { rasa(me, 'marah', 3); await bicara(nama(), 'Perutmu barusan bunyi. Duduk, jangan drama.', kak); }],
        ['Langsung rebahan di lantai', 'tidur', async () => { await bicara(nama(), 'Bangun. Mie-nya tidak bisa menyuap dirinya sendiri.', kak); }]]);
      taruh(me, -.95, -.7, Math.PI / 2, 'sit', -.05); Suara.seruput(); await tunggu(1.2); Suara.lega(); rasa(me, 'senyum', 3);
      await bicara(aku(), 'Kak... aku mau berhenti. Aku mau jadi DBA lepas, kerja dari kamar sendiri.', me); rasa(kak, 'kaget', 2);
      await bicara(nama(), 'Berani juga. Kenapa?', kak);
      const alasan = ['Supaya punya waktu untuk orang terdekat', 'Supaya kerja kerasku kembali ke aku', 'Supaya bisa terus belajar', 'Supaya bisa kerja sambil pakai piyama'], i = await pilih(alasan); P.why = alasan[i]; save(); Suara.baik(); rasa(kak, 'senyum', 4);
      if (i === 3) { catat.ngawur++; await bicara(nama(), 'Jujur sekali. Piyama boleh, asal query-nya benar.', kak); }
      await bicara(nama(), 'Alasan yang bagus. Kalau begitu aku ajari dari nol, asal kamu yang pegang keyboard.', kak);
    } },
    { chap: 'Bab 4 · Telepon pertama', cam: [[2.7, 1.9, 2.4], [-.2, 1, -.9], [1.6, 1.7, 2], [0, 1, -.9]], async run() {
      ruang('#41546e', '#9a6a3f'); jendela(-1.6, false); rak(1.3); kasur(-3.2, -1.2); meja(.3, -1.2, 1.7, .8); kursi(.3, -1.95); tanaman(2.8, -1.9);
      laptop(.3, -1.1, 0, tulis(() => ['klien: (belum ada)', 'saldo: cukup 2 bulan', 'mencari proyek...'])); mangkuk(.95, .795, -1.25); lampu(1.4, 2.5, .2, 0xfff1c4, 12);
      taruh(me, .3, -1.82, 0, 'sit', -.05); taruh(kak, 2.7, .6, -2.2); await jalan(kak, 1.35, -.75); kak.host.rotation.y = -1.9;
      await bicara('', 'Dua minggu tanpa klien. Lalu ponselmu berdering.'); Suara.dering();
      await cabang([['Angkat telepon', 'baik'],
        ['Angkat: “Halo, mie ayam di sini”', 'ngawur', async () => { await bicara('Bu Rina', 'Hah? Saya cari DBA, bukan mie ayam. Tapi… boleh pesan satu nanti.'); }],
        ['Biarkan berdering, lagi malas', 'ngambek', async () => { await besok('Lima panggilan kemudian'); Suara.dering(); await bicara(nama(), 'Itu klien, bukan alarm. Angkat.', kak); }, true],
        ['Tidur saja', 'tidur', async () => { rebah(me, -3.2, -.35); await besok('Besok paginya'); taruh(me, .3, -1.82, 0, 'sit', -.05); Suara.dering(); await bicara('', 'Delapan panggilan tak terjawab. Ponselmu berdering lagi.'); }, true]]);
      await bicara('Bu Rina', 'Tolong saya. Data stok toko berantakan, padahal besok pagi ada kiriman besar!'); rasa(me, 'kaget', 2);
      gerak(kak, 'wave'); await bicara(nama(), 'Itu klien pertamamu. Tarik napas dulu, aku di sebelahmu.', kak); gerak(kak, 'idle'); Suara.napas();
      await bicara(aku(), 'Siap, Bu. Saya periksa sekarang.', me);
    } },
    { chap: 'Bab 5 · Satu kesempatan', cam: [[-1.7, 2, 1], [.4, .95, -1.2], [-.55, 1.8, -2.4], [.35, .85, -1]], async run() {
      let status = 'RUSAK', warna = '#fca5a5';
      ruang('#1f2a44', '#8a5a34'); jendela(-1.6, true); rak(1.3); meja(.3, -1.2, 1.7, .8); kursi(.3, -1.95); tanaman(2.8, -1.9);
      laptop(.3, -1.1, 0, (k, s) => { k.fillStyle = warna; k.fillText('TABEL produk', 14, 28); for (let i = 0; i < 5; i++) { const ok = status !== 'RUSAK' || i % 2; k.fillStyle = ok ? '#14532d' : '#7f1d1d'; k.fillRect(14, 42 + i * 28, 292, 22); k.fillStyle = '#fff'; k.fillText(`baris ${i + 1}  ${ok ? 'aman' : 'NULL'}`, 22, 59 + i * 28); } });
      mangkuk(.95, .795, -1.25); lampu(.3, 2.4, -.2, 0xcfe0ff, 11);
      taruh(me, .3, -1.82, 0, 'sit', -.05); taruh(kak, 1.35, -1.1, -1.8); rasa(me, 'sedih', 3);
      await bicara(nama(), 'Separuh tabel kosong. Satu perintah salah, selesai. Apa yang kamu lakukan pertama?', kak);
      for (let benar = false; !benar;) {
        const i = await pilih(['BACKUP dulu', 'Langsung UPDATE', 'DROP lalu buat ulang', 'Restart server sambil berdoa', 'Tidur, besok saja']);
        if (i === 3) { catat.ngawur++; rasa(kak, 'bingung', 3); await bicara(nama(), 'Doanya boleh, restart-nya jangan dulu. Data yang hilang tidak balik karena dinyalakan ulang.', kak); continue; }
        if (i === 4) { catat.tidur++; rasa(me, 'ngantuk', 5); await besok('Besok paginya'); Suara.dering(); await bicara('Bu Rina', 'Truk kirimannya sudah di depan toko! Datanya bagaimana?!'); rasa(me, 'kaget', 3); continue; }
        if (i === 0) { benar = true; Suara.baik(); rasa(kak, 'senyum', 4); rasa(me, 'senyum', 4); warna = '#86efac'; await bicara(nama(), 'Tepat. Ada cadangan, jadi salah pun masih bisa diperbaiki.', kak); }
        else { Suara.buruk(); Suara.aduh(); rasa(me, 'kaget', 2); rasa(kak, 'kaget', 2); await bicara(nama(), i === 1 ? 'Tunggu! Tanpa WHERE dan tanpa cadangan, semua baris bisa tertimpa. Coba lagi.' : 'Jangan! DROP menghapus tabelnya beserta isinya. Coba lagi.', kak); }
      }
      await pilih(['Jalankan pemulihan']); status = 'AMAN'; Suara.baik(); await bicara('', 'Baris demi baris kembali. Pukul empat pagi, semuanya hijau.');
    } },
    { chap: 'Giliranmu', cam: [[0, 1.9, 4.2], [0, 1, -.6], [0, 1.6, 2.9], [0, 1.05, -.6]], async run() {
      ruang('#475a7d', '#a4744a'); jendela(-2.3, false); jendela(2.3, false); rak(0); tanaman(-1.9, -1.8); tanaman(1.9, -1.8); meja(2.8, -.6, 1, .6); mangkuk(2.8, .795, -.6); lampu(0, 2.7, .6, 0xfff1c4, 16);
      taruh(me, -2.6, .4, 1.6); taruh(kak, 2.6, .4, -1.6); await Promise.all([jalan(me, -.55, 0), jalan(kak, .55, 0)]); me.host.rotation.y = kak.host.rotation.y = 0;
      gerak(me, 'wave'); gerak(kak, 'wave'); rasa(me, 'senyum', 20); rasa(kak, 'senyum', 20); Suara.baik();
      await bicara(nama(), 'Bu Rina sudah transfer, dan temannya juga minta bantuan. Sekarang giliranmu yang main.', kak);
      await cabang([['“Siap, Kak!”', 'baik'], ['“Boleh tidur dulu tidak?”', 'tidur', async () => { await bicara(nama(), 'Boleh. Memang sudah malam. Tidur yang benar, di kasur.', kak); }], ['“Aku mau digaji mie ayam.”', 'ngawur', async () => { await bicara(nama(), 'Deal. Satu bug, satu mangkuk.', kak); }]]);
    } },
    { chap: 'Malam itu', cam: [[1.4, 2.2, 2.8], [-1.7, .7, -1], [-.2, 1.9, 1.4], [-1.9, .65, -1.4]], async run() {
      ruang('#1c2440', '#6b4a2f'); jendela(.9, true); kasur(-1.9, -1.2); meja(1.9, -1.9, 1.2, .6); rak(-.7); tanaman(3.2, -2); lampu(2.4, 1.3, -1.9, 0xffb45c, 7); lampu(-1, 2.8, 1, 0x6d7fd6, 5);
      taruh(me, 1.2, .6, -2.4); kak.host.visible = false; await jalan(me, -.9, -.4);
      const komentar = catat.tidur > 2 ? 'Juara tidur hari ini: kamu.' : catat.ngawur > 2 ? 'Jawabanmu hari ini ajaib semua.' : catat.ngambek > 1 ? 'Ngambekmu sudah reda, kan?' : 'Hari yang panjang, dan kamu hebat.';
      pesan(nama(), komentar + ' Selamat tidur.');
      await pilih(['Rebahkan badan dan tidur']); rebah(me, -1.9, -.35); $$('.cine-pesan', box).forEach(p => p.remove());
      await bicara(aku(), 'Besok hari pertama di kamar sendiri…', me); box.classList.add('gelapkan'); await tunggu(1.6);
    } }
  ];

  /* ---- panggung ---- */
  function buang(o) { o?.traverse(c => { c.geometry?.dispose(); for (const m of [].concat(c.material || [])) { m.map?.dispose(); m.dispose(); } }); }
  async function adegan(i) {
    const my = ++token, s = SCENES[i];
    if (!s) return selesai();
    window.speechSynthesis?.cancel(); lanjut = null; walkers = []; tick3d = [];
    if (set) { scene.remove(set); buang(set); }
    set = new T.Group(); scene.add(set);
    $('.cine-tag', box).textContent = s.chap; $('.cine-choices', box).innerHTML = ''; $('.cine-text', box).textContent = ''; $('.cine-who', box).textContent = '';
    $$('.cine-pesan', box).forEach(p => p.remove()); $$('.cine-bar i', box).forEach((d, n) => d.classList.toggle('on', n <= i));
    [camA, camB] = [[s.cam[0], s.cam[1]], [s.cam[2], s.cam[3]]].map(([p, l]) => ({ p: new T.Vector3(...p), l: new T.Vector3(...l) })); camT = 0;
    box.classList.remove('ganti'); void box.offsetWidth; box.classList.add('ganti');
    // janji dari adegan lama tidak pernah dipenuhi lagi setelah token berubah
    await s.run();
    if (my === token) adegan(i + 1);
  }
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(.1, (now - last) / 1000); last = now;
    const W = innerWidth, H = innerHeight;
    if (renderer.domElement.width !== Math.floor(W * renderer.getPixelRatio()) || cam.aspect !== W / H) { renderer.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); }
    for (const w of [...walkers]) {
      const h = w.a.host, dx = w.x - h.position.x, dz = w.z - h.position.z, d = Math.hypot(dx, dz), s = Math.min(d, w.v * dt);
      if (d < .05) { walkers.splice(walkers.indexOf(w), 1); gerak(w.a, 'idle'); w.ok(); continue; }
      if (w.a.anim !== 'walk') { w.a.anim = 'walk'; w.a.rig.actor?.play('walk', w.v); }
      h.position.x += dx / d * s; h.position.z += dz / d * s; h.rotation.y = Math.atan2(dx, dz);
      if ((w.step += s) > .55) { w.step = 0; Suara.langkah(.7); }
    }
    if (camA) {
      camT += dt; tick3d.forEach(f => f(camT));
      const k = Math.min(1, camT / 9), e = k * k * (3 - 2 * k), jauh = Math.max(1, Math.min(1.9, .95 / cam.aspect));
      const look = camA.l.clone().lerp(camB.l, e), pos = camA.p.clone().lerp(camB.p, e).sub(look).multiplyScalar(jauh).add(look);
      cam.position.copy(pos); cam.lookAt(look.x, look.y - (jauh - 1) * .45, look.z);
    }
    renderer.render(scene, cam);
  }
  function selesai() {
    token++; window.speechSynthesis?.cancel(); cancelAnimationFrame(raf);
    if (renderer) { buang(set); renderer.dispose(); renderer.forceContextLoss(); }
    box?.remove(); box = renderer = scene = set = null; walkers = [];
    document.body.classList.remove('cine-on'); P.storySeen = 1; save();
    const cb = done; done = null; cb?.();
  }
  async function mulai() {
    const my = ++token, tombol = $('[data-go]', box);
    tombol.disabled = true; tombol.textContent = 'Menyiapkan 3D...'; Suara.klik();
    try {
      T = await Gfx3D.load();
      renderer = new T.WebGLRenderer({ canvas: $('canvas', box), antialias: true });
      renderer.setPixelRatio(Math.min(1.5, devicePixelRatio || 1)); renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
      scene = new T.Scene(); scene.background = new T.Color('#0b1020'); cam = new T.PerspectiveCamera(42, innerWidth / innerHeight, .1, 40);
      const matahari = new T.DirectionalLight(0xfff0d8, 1.1); matahari.position.set(2, 4, 3); matahari.castShadow = true; scene.add(matahari);
      const buat = async (id, style) => { const a = { host: new T.Group(), rig: {}, anim: 'idle' }; scene.add(a.host); a.host.visible = false; await Human.attach(a.host, a.rig, id, { style }); return a; };
      [me, kak] = await Promise.all([buat(Human.myLook() || (P.gender === 'm' ? 'm1' : 'f4'), () => window.Warga?.myStyle() || {}), buat(window.Kakak?.pilih().look || 'dini', window.Kakak?.pilih().style)]);
      if (!me.rig.actor || !kak.rig.actor) throw new Error('karakter');
    } catch (e) { if (my !== token) return; window.toast?.('Prolog butuh koneksi untuk memuat 3D. Langsung ke permainan.'); return selesai(); }
    if (my !== token || !box) return;
    $('.cine-start', box).remove(); last = performance.now(); raf = requestAnimationFrame(frame); adegan(0);
  }
  function start(cb) {
    if (box) { done = cb; return; }
    done = cb;
    box = document.createElement('div'); box.id = 'storyOverlay'; box.className = 'cine';
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Prolog permainan');
    box.innerHTML = `<canvas aria-hidden="true"></canvas>
      <div class="cine-top"><div class="cine-bar">${SCENES.map(() => '<i></i>').join('')}</div><div class="cine-ctl"><span class="cine-tag"></span>
        <button data-mute aria-label="Suara"><i class="fa-solid fa-volume-high"></i></button><button data-skip><i class="fa-solid fa-gamepad"></i> Langsung main</button></div></div>
      <div class="cine-bottom"><b class="cine-who"></b><p class="cine-text" aria-live="polite"></p><div class="cine-choices"></div></div>
      <div class="cine-start"><span class="cine-lencana"><i class="fa-solid fa-gamepad"></i> GAME SIMULASI 3D</span><h2>DBA LIFE</h2>
        <p>Ini game, kamu yang memainkannya. Di prolog, ketuk tombol untuk menggerakkan ceritanya.</p>
        <button class="pri pulse" data-go><i class="fa-solid fa-play"></i> Play Game</button></div>`;
    document.body.append(box); document.body.classList.add('cine-on');
    $('[data-skip]', box).onclick = selesai;
    $('[data-go]', box).onclick = mulai;
    $('[data-mute]', box).onclick = e => { suaraHidup = !suaraHidup; e.currentTarget.innerHTML = `<i class="fa-solid ${suaraHidup ? 'fa-volume-high' : 'fa-volume-xmark'}"></i>`; if (!suaraHidup) window.speechSynthesis?.cancel(); };
    $('.cine-bottom', box).addEventListener('click', e => { if (!e.target.closest('button')) lanjut?.(); });
  }
  return { start };
})();
