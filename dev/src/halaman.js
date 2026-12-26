/* Halaman modern: lantai cor, kolam renang + pelampung, air mancur, kebun buah, WC bilas, jemuran, lampu pagar, langit berawan dan burung.
   Semua ada di dalam grup teras (koordinat lokal, x teras = -30), jadi hanya dirender saat pemain di luar. */
window.Halaman = (() => {
  let T, akar, clickables, air, airTex, kolam, pelampung = [], tetes = [], mancur, awan = [], burung = [], angin = [], daun = [], jemur, kain = [], lampu = [], sinar = [], pintuWC, sudutWC = 0, wcBuka = false, pohon = [], keranjang, percik = [], musik = null;
  let renangO = null, mode = '', bar = null, sibuk = false, asliMat = null, basahSampai = 0, t0 = 0, kunciPohon = '';
  const X = -30, KOLAM = { x1: 5.0, x2: 9.8, z1: -.3, z2: 4.3, dasar: -1.15, muka: -.1 };
  const tunggu = ms => new Promise(r => setTimeout(r, ms));
  const kata = s => window.say?.(s);
  const mat = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: .7, ...o });
  const box = (w, h, d, m, x, y, z, g = akar) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  const sil = (r1, r2, h, m, x, y, z, g = akar, n = 14) => { const o = new T.Mesh(new T.CylinderGeometry(r1, r2, h, n), m); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; };
  const bola = (r, m, x, y, z, g = akar) => { const o = new T.Mesh(new T.SphereGeometry(r, 12, 10), m); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; };
  const tandai = (o, act) => { o.traverse(c => { if (c.isMesh) c.userData.act = act; }); clickables.push(o); return o; };
  const grup = (x, y, z, g = akar) => { const o = new T.Group(); o.position.set(x, y, z); g.add(o); return o; };
  function tekstur(gambar, rx, ry, n = 256) { const c = document.createElement('canvas'); c.width = c.height = n; gambar(c.getContext('2d'), n); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); return t; }
  const cor = () => tekstur((g, n) => { g.fillStyle = '#b9b6ae'; g.fillRect(0, 0, n, n); for (let i = 0; i < 5000; i++) { g.fillStyle = ['#aaa79f', '#c8c5bd', '#9d9a93'][i % 3]; g.fillRect(Math.random() * n, Math.random() * n, 2, 2); } g.strokeStyle = '#8f8c85'; g.lineWidth = 3; g.strokeRect(0, 0, n, n); }, 1, 1);
  const ubin = (a, b) => tekstur((g, n) => { g.fillStyle = a; g.fillRect(0, 0, n, n); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x * 3 + y * 5) % 4 ? a : b; g.fillRect(x * 32 + 1, y * 32 + 1, 30, 30); } }, 3, 3);

  /* ----- lantai: rumput berlubang di kolam, cor di seluruh halaman ----- */
  function lantai() {
    const lama = akar.children.find(o => o.geometry?.type === 'CircleGeometry');
    if (lama) {
      const s = new T.Shape(); s.absarc(0, 0, 17, 0, Math.PI * 2);
      const l = new T.Path(), K = KOLAM; l.moveTo(K.x1, -K.z1); l.lineTo(K.x2, -K.z1); l.lineTo(K.x2, -K.z2); l.lineTo(K.x1, -K.z2); l.closePath(); s.holes.push(l);
      const g = new T.ShapeGeometry(s, 40), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) + 17) / 34, (uv.getY(i) + 17) / 34);
      lama.geometry.dispose(); lama.geometry = g;
    }
    const peta = cor(), slab = (x1, x2, z1, z2) => { const m = mat(0xffffff, { map: peta.clone(), roughness: .92 }); m.map.needsUpdate = true; m.map.repeat.set((x2 - x1) / 1.5, (z2 - z1) / 1.5); const o = new T.Mesh(new T.PlaneGeometry(x2 - x1, z2 - z1), m); o.rotation.x = -Math.PI / 2; o.position.set((x1 + x2) / 2, .002, (z1 + z2) / 2); o.receiveShadow = true; o.userData.floor = true; akar.add(o); };
    const K = KOLAM;
    slab(-11, K.x1, -3, 6.6); slab(K.x2, 11, -3, 6.6); slab(K.x1, K.x2, -3, K.z1); slab(K.x1, K.x2, K.z2, 6.6);
    // tembok belakang rumah diperpanjang
    for (const s of [-1, 1]) { box(4, 1.7, .14, mat(0xe2e8f0), s * 9, .85, -3.08); box(4.1, .08, .2, mat(0x475569), s * 9, 1.74, -3.08); }
  }

  /* ----- kolam renang ----- */
  function buatKolam() {
    const K = KOLAM, w = K.x2 - K.x1, d = K.z2 - K.z1, cx = (K.x1 + K.x2) / 2, cz = (K.z1 + K.z2) / 2, dalam = -K.dasar;
    const keramik = mat(0xffffff, { map: ubin('#38bdf8', '#0ea5e9'), roughness: .25 });
    kolam = grup(0, 0, 0);
    box(w, .06, d, keramik, cx, K.dasar - .03, cz, kolam);
    for (const [bw, bd, x, z] of [[w, .08, cx, K.z1 - .04], [w, .08, cx, K.z2 + .04], [.08, d, K.x1 - .04, cz], [.08, d, K.x2 + .04, cz]]) box(bw, dalam, bd, keramik, x, K.dasar / 2 - .01, z, kolam);
    const tepi = mat(0xf1f5f9, { roughness: .5 });
    for (const [bw, bd, x, z] of [[w + .5, .24, cx, K.z1 - .12], [w + .5, .24, cx, K.z2 + .12], [.24, d, K.x1 - .12, cz], [.24, d, K.x2 + .12, cz]]) box(bw, .08, bd, tepi, x, .04, z, kolam);
    airTex = tekstur((g, n) => { g.fillStyle = '#38bdf8'; g.fillRect(0, 0, n, n); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 3; for (let i = 0; i < 60; i++) { const x = Math.random() * n, y = Math.random() * n; g.beginPath(); g.ellipse(x, y, 10 + Math.random() * 22, 3 + Math.random() * 5, 0, 0, Math.PI * (1 + Math.random())); g.stroke(); } }, 2, 2);
    air = new T.Mesh(new T.PlaneGeometry(w, d, 24, 24), mat(0xffffff, { map: airTex, transparent: true, opacity: .68, roughness: .08, metalness: .15, depthWrite: false })); air.rotation.x = -Math.PI / 2; air.position.set(cx, K.muka, cz); kolam.add(air);
    // tangga besi
    const krom = mat(0xcbd5e1, { metalness: .9, roughness: .2 });
    for (const z of [1.7, 2.2]) { sil(.025, .025, 1.3, krom, K.x1 + .14, -.25, z, kolam); }
    for (const y of [-.7, -.4, -.1]) box(.12, .03, .5, krom, K.x1 + .14, y, 1.95, kolam);
    tandai(kolam, 'halKolam');
    // pelampung bebek dan flamingo
    pelampung = [[0xfacc15, 0xf97316, 8.3, .6], [0xf472b6, 0x111827, 6.6, 3.2]].map(([c, c2, x, z]) => {
      const g = grup(x, K.muka, z), m = mat(c, { roughness: .35 }), r = new T.Mesh(new T.TorusGeometry(.36, .12, 12, 28), m); r.rotation.x = Math.PI / 2; r.castShadow = true; g.add(r);
      sil(.06, .09, .34, m, 0, .18, -.36, g); bola(.13, m, 0, .4, -.38, g); const p = sil(0, .05, .14, mat(c2), 0, .38, -.53, g); p.rotation.x = -Math.PI / 2; for (const s of [-1, 1]) bola(.02, mat(0x111111), s * .07, .45, -.47, g);
      g.userData = { x, z }; return tandai(g, 'halKolam');
    });
    percik = Array.from({ length: 30 }, () => { const o = bola(.025, new T.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: .9 }), 0, -5, 0); o.userData.u = 1; return o; });
  }
  function ciprat(x, z, n = 14) { let k = 0; for (const o of percik) if (o.userData.u >= 1 && k < n) { k++; const a = Math.random() * 6.3, v = .4 + Math.random() * .9; o.userData = { u: 0, x, z, vx: Math.cos(a) * v * .6, vz: Math.sin(a) * v * .6, vy: 1.2 + Math.random() * 1.6 }; } }

  /* ----- air mancur ----- */
  function buatMancur() {
    const g = grup(-3.3, 0, 4.2), batu = mat(0xe2e8f0, { roughness: .4 });
    sil(.85, .95, .3, batu, 0, .15, 0, g, 28); const a = sil(.76, .76, .03, mat(0x38bdf8, { transparent: true, opacity: .8, roughness: .05 }), 0, .31, 0, g, 28); a.castShadow = false;
    sil(.09, .14, .75, batu, 0, .6, 0, g); sil(.34, .14, .12, batu, 0, 1.0, 0, g, 22); bola(.09, batu, 0, 1.12, 0, g);
    mancur = Array.from({ length: 80 }, (_, i) => { const o = new T.Mesh(new T.SphereGeometry(.022, 6, 5), new T.MeshBasicMaterial({ color: 0xbae6fd, transparent: true, opacity: .85 })); g.add(o); return o; });
    tandai(g, 'halMancur');
  }

  /* ----- kursi santai tepi kolam (tiga tempat) ----- */
  const KURSI = [[4.1, .5], [4.1, 2.3], [4.1, 4.1]];
  function buatKursi() {
    const rangka = mat(0xf8fafc), busa = [0x0ea5e9, 0xf97316, 0x22c55e];
    KURSI.forEach(([x, z], i) => {
      const g = grup(x, 0, z); box(.62, .08, 1.0, rangka, 0, .34, 0, g); box(.54, .07, .94, mat(busa[i]), 0, .41, 0, g);
      const s = box(.54, .07, .7, mat(busa[i]), 0, .66, -.68, g); s.rotation.x = .9; for (const a of [-.26, .26]) for (const b of [-.42, .42]) box(.06, .32, .06, rangka, a, .16, b, g); tandai(g, 'halSantai' + i);
    });
    const meja = grup(4.1, 0, 1.4); sil(.2, .2, .04, rangka, 0, .46, 0, meja); sil(.03, .03, .46, rangka, 0, .23, 0, meja);
    const kelapa = bola(.11, mat(0x65a30d), 0, .57, 0, meja); kelapa.scale.y = .9; const s = sil(.008, .008, .2, mat(0xef4444), .03, .72, 0, meja); s.rotation.z = -.35; tandai(meja, 'halKelapa');
    const payung = grup(3.9, 0, 1.4); sil(.025, .025, 2.1, rangka, -.3, 1.05, 0, payung); const atap = sil(.02, 1.15, .4, mat(0xef4444, { side: T.DoubleSide }), -.3, 2.2, 0, payung, 8);
    const spk = grup(3.95, 0, 3.2); box(.22, .28, .18, mat(0x111827), 0, .14, 0, spk); bola(.06, mat(0x475569), 0, .14, .09, spk); tandai(spk, 'halMusik');
  }

  /* ----- kebun dan pohon buah ----- */
  const BUAH = { mangga: [0xf59e0b, 'Mangga'], jambu: [0xf43f5e, 'Jambu air'], jeruk: [0xf97316, 'Jeruk'], rambutan: [0xdc2626, 'Rambutan'] };
  const LUBANG = [[-9.6, 4.6], [-7.8, 4.9], [-6.0, 4.6], [-9.6, 2.8]];
  function buatKebun() {
    const tanah = mat(0x5b3a22, { roughness: 1 });
    for (let r = 0; r < 4; r++) {
      const z = -2.1 + r * .85, b = grup(-8.4, 0, z); box(3.6, .14, .55, tanah, 0, .06, 0, b); box(3.72, .1, .05, mat(0x92400e), 0, .08, .31, b); box(3.72, .1, .05, mat(0x92400e), 0, .08, -.31, b);
      for (let i = 0; i < 9; i++) { const p = grup(-1.6 + i * .4, .13, 0, b); if (r % 2) { for (let k = 0; k < 4; k++) { const d = bola(.09, mat(0x22c55e), Math.cos(k * 1.6) * .07, .07, Math.sin(k * 1.6) * .07, p); d.scale.y = .5; } } else { sil(.015, .02, .3, mat(0x15803d), 0, .15, 0, p); for (let k = 0; k < 5; k++) bola(.06, mat(0x16a34a), Math.cos(k * 2.4) * .08, .18 + k * .03, Math.sin(k * 2.4) * .08, p); if (i % 2) bola(.045, mat(0xef4444), .09, .2, .04, p); } daun.push(p); }
      tandai(b, 'halSiram');
    }
    pohon = LUBANG.map(([x, z], i) => { const g = grup(x, 0, z); sil(.48, .52, .08, tanah, 0, .03, 0, g, 22); tandai(g, 'halPohon' + i); const isi = grup(0, 0, 0, g); g.userData.isi = isi; return g; });
    kunciPohon = '';
  }
  const kebun = () => Array.isArray(P.kebun) ? P.kebun : (P.kebun = []);
  const tahap = d => !d ? 0 : (umur => umur > 180 ? 3 : umur > 60 ? 2 : 1)((Date.now() - d.t) / 1000);
  function segarkanPohon() {
    const k = LUBANG.map((_, i) => `${kebun()[i]?.jenis || ''}${tahap(kebun()[i])}`).join(); if (k === kunciPohon) return; kunciPohon = k;
    pohon.forEach((g, i) => {
      const d = kebun()[i], s = tahap(d), isi = g.userData.isi; isi.clear(); if (!s) return;
      const tinggi = [0, .3, .95, 1.5][s], r = [0, .12, .4, .62][s];
      sil(.03 + s * .025, .04 + s * .035, tinggi, mat(0x7c4a21), 0, tinggi / 2, 0, isi);
      for (let j = 0; j < (s === 1 ? 3 : 7); j++) bola(r * (j ? .72 : 1), mat(j % 2 ? 0x15803d : 0x22a34a), j ? Math.cos(j * 1.05) * r * .8 : 0, tinggi + (j % 3) * r * .3, j ? Math.sin(j * 1.05) * r * .8 : 0, isi);
      if (s === 3) for (let j = 0; j < 9; j++) { const b = bola(.07, mat(BUAH[d.jenis][0], { roughness: .35 }), Math.cos(j * 2.2) * r * 1.15, tinggi - .12 + (j % 4) * .16, Math.sin(j * 2.2) * r * 1.15, isi); b.scale.y = d.jenis === 'mangga' ? 1.35 : 1; }
      isi.traverse(c => { if (c.isMesh) c.userData.act = 'halPohon' + i; });
    });
  }

  /* ----- WC luar untuk bilas dan ganti ----- */
  function buatWC() {
    const g = grup(9.6, 0, -2.0), dinding = mat(0xfef3c7), atap = mat(0x0f766e);
    box(1.7, 2.1, .08, dinding, 0, 1.05, -.72, g); for (const x of [-.85, .85]) box(.08, 2.1, 1.5, dinding, x, 1.05, 0, g); for (const x of [-.65, .65]) box(.36, 2.1, .08, dinding, x, 1.05, .72, g);
    box(1.9, .12, 1.7, atap, 0, 2.18, 0, g); box(.96, .14, .08, atap, 0, 2.02, .74, g);
    pintuWC = grup(-.47, 0, .74, g); box(.93, 1.95, .05, mat(0x0d9488), .465, .98, 0, pintuWC); bola(.04, mat(0xfbbf24, { metalness: .9 }), .8, 1.0, .05, pintuWC);
    sil(.02, .02, 1.9, mat(0xcbd5e1, { metalness: .9 }), .5, .95, -.62, g); sil(.1, .05, .05, mat(0xcbd5e1, { metalness: .9 }), .5, 1.9, -.45, g);
    tandai(g, 'halBilas');
  }

  /* ----- jemuran dan keranjang cucian ----- */
  function buatJemuran() {
    jemur = grup(-4.9, 0, .7); const tiang = mat(0x94a3b8, { metalness: .7 });
    for (const x of [-.95, .95]) { sil(.035, .035, 1.7, tiang, x, .85, 0, jemur); box(.05, .05, .5, tiang, x, 1.68, 0, jemur); }
    for (const z of [-.18, .18]) box(1.9, .012, .012, mat(0xf8fafc), 0, 1.68, z, jemur);
    kain = [[0x2563eb, -.55, .62], [0xf43f5e, .02, .5], [0xfacc15, .55, .56]].map(([c, x, h]) => { const p = grup(x, 1.67, .18, jemur), m = mat(c, { side: T.DoubleSide, roughness: .9 }); box(.42, h, .015, m, 0, -h / 2, 0, p); for (const a of [-.16, .16]) box(.03, .07, .03, mat(0xb45309), a, 0, 0, p); p.visible = false; return p; });
    keranjang = grup(.0, 0, -.5, jemur); sil(.27, .2, .34, mat(0xd6a85c, { side: T.DoubleSide }), 0, .17, 0, keranjang); const isi = grup(0, .3, 0, keranjang); for (let i = 0; i < 4; i++) { const b = bola(.12, mat([0x2563eb, 0xf43f5e, 0xfacc15, 0x10b981][i]), Math.cos(i * 1.6) * .1, .02 * i, Math.sin(i * 1.6) * .1, isi); b.scale.y = .55; } keranjang.userData.isi = isi;
    tandai(jemur, 'halJemur');
  }

  /* ----- lampu pagar ----- */
  function buatLampu() {
    lampu = []; sinar = [];
    const titik = [[-11, -2], [-11, 2], [-11, 6.4], [11, -2], [11, 2], [11, 6.4], [-6, 6.6], [6, 6.6]];
    for (const [x, z] of titik) { sil(.03, .04, .5, mat(0x1f2937), x, 1.25, z); const b = bola(.11, new T.MeshBasicMaterial({ color: 0x78716c, toneMapped: false }), x, 1.55, z); lampu.push(b); tandai(b, 'halLampu'); }
    for (const [x, z] of [[-8, 2], [8, 2], [0, 5.5]]) { const l = new T.PointLight(0xffe2a8, 0, 9, 1.3); l.position.set(x, 2.3, z); akar.add(l); sinar.push(l); }
    const s = grup(1.25, 1.0, 6.48); box(.18, .24, .06, mat(0xf8fafc), 0, 0, 0, s); box(.05, .09, .03, mat(0x0ea5e9), 0, 0, -.04, s); tandai(s, 'halLampu');
  }

  /* ----- langit: awan bergerak, burung, daun tertiup angin ----- */
  function buatLangit() {
    const gumpal = tekstur((g, n) => { for (let i = 0; i < 16; i++) { const x = 50 + Math.random() * 156, y = 105 + Math.random() * 60, r = 22 + Math.random() * 34, l = g.createRadialGradient(x, y, 0, x, y, r); l.addColorStop(0, 'rgba(255,255,255,.95)'); l.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = l; g.fillRect(x - r, y - r, r * 2, r * 2); } }, 1, 1);
    awan = Array.from({ length: 9 }, (_, i) => { const o = new T.Sprite(new T.SpriteMaterial({ map: gumpal, transparent: true, depthWrite: false, fog: false })); o.position.set(-15 + i * 3.7, 5 + (i * 7 % 5) * .55, -11 + (i * 13 % 9) * 2.2); o.scale.set(4.2 + i % 3, 2.2, 1); akar.add(o); return o; });
    const hitam = mat(0x334155, { side: T.DoubleSide });
    burung = Array.from({ length: 5 }, (_, i) => { const g = grup(0, 0, 0); box(.06, .06, .24, hitam, 0, 0, 0, g); const s = [-1, 1].map(k => { const p = grup(0, 0, 0, g); box(.34, .012, .12, hitam, k * .18, 0, 0, p); return p; }); g.userData.sayap = s; return g; });
    angin = Array.from({ length: 34 }, (_, i) => { const o = new T.Mesh(new T.PlaneGeometry(.09, .055), new T.MeshBasicMaterial({ color: [0x84cc16, 0xfacc15, 0x65a30d][i % 3], side: T.DoubleSide })); akar.add(o); return o; });
  }

  function build(three, teras, klik) {
    T = three; akar = teras; clickables = klik; renangO = null; mode = ''; sibuk = false; asliMat = null; daun = []; wcBuka = false; sudutWC = 0; bar?.remove(); bar = null; matikanMusik();
    lantai(); buatKolam(); buatMancur(); buatKursi(); buatKebun(); buatWC(); buatJemuran(); buatLampu(); buatLangit(); aksi();
  }

  /* ----- berenang ----- */
  function panel(judul, daftar) {
    bar?.remove(); bar = document.createElement('div'); bar.className = 'pergiBar'; bar.id = 'halBar';
    bar.innerHTML = `<b>${judul}</b><div>${daftar.map(([, t], i) => `<button data-i="${i}">${t}</button>`).join('')}</div>`;
    bar.querySelectorAll('button').forEach(b => b.onclick = () => daftar[+b.dataset.i][2]()); document.body.append(bar);
  }
  const tutupPanel = () => { bar?.remove(); bar = null; };
  async function berjalan(x, z) { Room3D.setState('walk', { x: X + x, z }); for (let i = 0; i < 45; i++) { await tunggu(200); const p = Room3D.position(); if (p && Math.hypot(p.x - X - x, p.z - z) < .35) return; } }
  async function renang() {
    if (sibuk || renangO) return; sibuk = true;
    try {
      await berjalan(4.7, 1.95); if (!window.Kamar3.diTeras()) return;
      renangO = { x: X + KOLAM.x1 + .5, y: KOLAM.dasar, z: 1.95, yaw: -Math.PI / 2, tilt: 0 }; mode = 'diam'; t0 = performance.now(); Room3D.renang(renangO);
      Room3D.kakakDi({ x: X + KURSI[2][0], y: .06, z: KURSI[2][1] + .05, yaw: Math.PI, anim: 'sit' });
      ciprat(KOLAM.x1 + .6, 1.95, 22); window.Kamar3.bunyiAir(1.6, .18); kata('Byur! Airnya segar.');
      pilihanRenang();
    } finally { sibuk = false; }
  }
  const pilihanRenang = () => panel('Di kolam renang', [['', '🏊 Berenang bolak-balik', () => { mode = 'renang'; kata('Gaya bebas, pelan-pelan saja.'); }], ['', '🛟 Mengambang di pelampung', () => { mode = 'pelampung'; kata('Mengambang sambil lihat awan.'); }], ['', '💦 Main air', () => { mode = 'diam'; ciprat(renangO.x - X, renangO.z, 30); window.Kamar3.bunyiAir(1.2, .2); }], ['', '🪜 Naik dari kolam', naik]]);
  function naik() {
    if (!renangO) return; renangO = null; mode = ''; tutupPanel(); Room3D.kakakDi(null);
    Room3D.selesaiRenang({ x: X + 4.65, z: 1.95 }); window.Kamar3.bunyiAir(1.2, .12); basah(true); kata('Bajumu basah kuyup. Bilas dan ganti di WC luar, ya.');
  }
  function basah(v) {
    const g = Room3D.duo().actor?.group; if (!g) return;
    if (v && !asliMat) { asliMat = []; g.traverse(o => { if (o.isMesh && o.material && !Array.isArray(o.material)) { const m = o.material.clone(); m.color?.multiplyScalar(.68); if ('roughness' in m) m.roughness = .25; asliMat.push([o, o.material]); o.material = m; } }); basahSampai = performance.now() + 120000; }
    else if (!v && asliMat) { asliMat.forEach(([o, m]) => { o.material.dispose(); o.material = m; }); asliMat = null; }
  }

  /* ----- aksi ----- */
  function matikanMusik() { if (musik) { clearInterval(musik.id); musik.ac.close?.(); musik = null; } }
  function putarMusik() {
    if (musik) { matikanMusik(); return kata('Musik dimatikan.'); }
    if (P.mute) return kata('Suara sedang dimatikan di pengaturan.');
    const ac = new (window.AudioContext || window.webkitAudioContext)(), nada = [392, 440, 523, 440, 587, 523, 440, 330, 392, 523, 659, 587]; let i = 0;
    const main = () => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime; o.type = 'triangle'; o.frequency.value = nada[i % nada.length] * (i % 8 === 7 ? .5 : 1); g.gain.setValueAtTime(.06, t); g.gain.exponentialRampToValueAtTime(.001, t + .42); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .45); i++; };
    musik = { ac, id: setInterval(main, 330) }; kata('Musik santai diputar.');
  }
  async function bilas() {
    if (sibuk) return; sibuk = true;
    try {
      await berjalan(9.6, -.7); if (!window.Kamar3.diTeras()) return;
      wcBuka = true; window.beep?.('door'); await tunggu(700); await berjalan(9.6, -1.95); Room3D.sembunyiPemain(true); wcBuka = false; window.beep?.('door');
      kata('Pintu ditutup. Bilas, keringkan, ganti baju bersih…'); window.Kamar3.bunyiAir(4, .14); await tunggu(4600);
      const kotor = !!asliMat; basah(false); if (kotor) { P.cucian = 'kotor'; save(); }
      wcBuka = true; Room3D.sembunyiPemain(false); window.beep?.('door'); await tunggu(600); await berjalan(9.6, -.6); wcBuka = false;
      P.energy = Math.min(100, (P.energy || 0) + 8); save(); window.hud?.(); kata(kotor ? 'Segar! Baju basahnya masuk keranjang, tinggal dicuci dan dijemur.' : 'Segar habis bilas.');
    } finally { sibuk = false; Room3D.sembunyiPemain(false); }
  }
  function cucian() {
    const s = P.cucian || '';
    if (s === 'kotor' || !s) { Room3D.hadap(X - 4.9, .2); Room3D.gaya('cuci', 4); window.Kamar3.bunyiAir(3.5, .12); kata('Dikucek dulu… diperas…'); setTimeout(() => { P.cucian = 'jemur'; P.jemurSejak = Date.now(); save(); Room3D.gaya('lambai', 2); kata('Sudah dijemur. Angin halaman bikin cepat kering.'); }, 4200); }
    else if (Date.now() - (P.jemurSejak || 0) < 60000) kata(`Masih lembap. Kira-kira ${Math.ceil((60000 - (Date.now() - P.jemurSejak)) / 1000)} detik lagi.`);
    else { P.cucian = 'bersih'; save(); Room3D.gaya('lambai', 2); P.focus = Math.min(100, (P.focus || 0) + 6); window.hud?.(); kata('Jemuran kering dan wangi. Sudah dilipat.'); }
  }
  async function santai(i) {
    const [x, z] = KURSI[i]; await berjalan(x - .75, z); if (!window.Kamar3.diTeras()) return;
    Room3D.bangku(X + x, .06, z + .05, Math.PI);
    panel('Bersantai di tepi kolam', [['', '🥥 Minum es kelapa', () => ACT.halKelapa()], ['', '🎵 Musik', putarMusik], ['', '🧍 Berdiri', () => { tutupPanel(); Room3D.setState('walk', { x: X + x - .8, z }); }]]);
  }
  function pohonAksi(i) {
    const d = kebun()[i], s = tahap(d);
    const jalanDekat = async f => { if (sibuk) return; sibuk = true; try { await berjalan(LUBANG[i][0] + .8, LUBANG[i][1]); Room3D.hadap(X + LUBANG[i][0], LUBANG[i][1]); f(); } finally { sibuk = false; } };
    if (!s) return panel('Lubang tanam', [...Object.entries(BUAH).map(([k, [, n]]) => ['', '🌱 Tanam ' + n, () => { tutupPanel(); jalanDekat(() => { Room3D.gaya('elusKucing', 3); setTimeout(() => { kebun()[i] = { jenis: k, t: Date.now() }; save(); kata(`${n} ditanam. Disiram biar cepat besar.`); }, 2000); }); }]), ['', 'Batal', tutupPanel]]);
    const n = BUAH[d.jenis][1];
    panel(`${n}: ${['', 'baru tumbuh', 'masih remaja', 'berbuah'][s]}`, [s === 3 ? ['', '🧺 Petik buah', () => { tutupPanel(); jalanDekat(() => { Room3D.gaya('lambai', 2.5); setTimeout(() => { P.panen = (P.panen || 0) + 3; d.t = Date.now() - 61000; kunciPohon = ''; save(); kata(`Dapat 3 ${n}. Total simpanan buah: ${P.panen}.`); }, 1800); }); }] : ['', '💧 Siram', () => { tutupPanel(); jalanDekat(() => { Room3D.gaya('elusKucing', 3); window.Kamar3.bunyiAir(2.5, .08); d.t -= 30000; save(); kata('Disiram. Tumbuhnya makin cepat.'); }); }], ['', 'Tutup', tutupPanel]]);
  }
  function aksi() {
    ACT.halKolam = () => { if (!renangO) panel('Kolam renang', [['', '🤿 Masuk kolam', () => { tutupPanel(); renang(); }], ['', 'Nanti saja', tutupPanel]]); };
    ACT.halMancur = () => { Room3D.hadap(X - 3.3, 4.2); Room3D.gaya('elusKucing', 2.5); window.Kamar3.bunyiAir(2, .08); kata('Cipratan air mancurnya adem.'); };
    KURSI.forEach((_, i) => { ACT['halSantai' + i] = () => santai(i); });
    ACT.halKelapa = () => { Room3D.gaya('minum', 3); window.Suara?.seruput(); P.energy = Math.min(100, (P.energy || 0) + 6); P.hunger = Math.min(100, (P.hunger || 0) + 4); save(); window.hud?.(); kata('Es kelapa muda, segar sekali.'); };
    ACT.halMusik = putarMusik;
    ACT.halSiram = () => { Room3D.gaya('elusKucing', 3); window.Kamar3.bunyiAir(2.5, .08); P.focus = Math.min(100, (P.focus || 0) + 3); save(); kata('Sayurnya disiram.'); };
    LUBANG.forEach((_, i) => { ACT['halPohon' + i] = () => pohonAksi(i); });
    ACT.halBilas = bilas; ACT.halJemur = cucian;
    ACT.halLampu = () => { P.lampuPagar = !P.lampuPagar; save(); window.beep?.('switch'); kata(P.lampuPagar ? 'Lampu pagar dinyalakan.' : 'Lampu pagar dimatikan.'); };
  }
  // titik yang bisa didekati (koordinat dunia)
  const titik = () => [['Berenang', 'halKolam', X + 4.75, 1.95], ['Air mancur', 'halMancur', X - 2.3, 4.2], ...KURSI.map(([x, z], i) => ['Bersantai', 'halSantai' + i, X + x - .7, z]), ['Bilas dan ganti baju', 'halBilas', X + 9.6, -.7], ['Cuci dan jemur', 'halJemur', X - 4.9, .2], ['Siram kebun', 'halSiram', X - 6.3, -.8], ...LUBANG.map(([x, z], i) => [kebun()[i] ? 'Rawat pohon' : 'Tanam pohon buah', 'halPohon' + i, X + x + .75, z]), ['Lampu pagar', 'halLampu', X + 1.25, 5.9]];

  function tick(t, dt) {
    if (!air) return;
    segarkanPohon();
    airTex.offset.set(t * .025 % 1, t * .018 % 1);
    const p = air.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 3 + t * 2) * .018 + Math.cos(p.getY(i) * 4 + t * 1.6) * .014); p.needsUpdate = true;
    mancur.forEach((o, i) => { const u = (t * .8 + i / 80) % 1, a = i * 2.4, r = u * .55; o.position.set(Math.cos(a) * r, 1.14 + u * 1.5 - u * u * 2.3, Math.sin(a) * r); });
    percik.forEach(o => { const d = o.userData; if (d.u >= 1) { o.position.y = -5; return; } d.u += dt / .75; const s = d.u * .75; o.position.set(d.x + d.vx * s, KOLAM.muka + d.vy * s - 3.4 * s * s, d.z + d.vz * s); });
    if (renangO) {
      const s = (performance.now() - t0) / 1000, K = KOLAM, cx = (K.x1 + K.x2) / 2, cz = (K.z1 + K.z2) / 2;
      if (mode === 'renang') {
        const a = s * .55, x = cx - Math.cos(a) * 1.55, z = cz + Math.sin(a) * 1.3, dx = Math.sin(a) * 1.55, dz = Math.cos(a) * 1.3;
        renangO.yaw = Math.atan2(-dx, -dz); renangO.tilt = -1.3; const fx = dx / Math.hypot(dx, dz), fz = dz / Math.hypot(dx, dz);
        renangO.x = X + x - fx * .8; renangO.z = z - fz * .8; renangO.y = K.muka - .3; if (Math.random() < dt * 9) ciprat(x, z, 3);
      } else if (mode === 'pelampung') {
        const f = pelampung[0], x = cx + Math.sin(s * .2) * 1.2, z = cz + Math.cos(s * .16) * 1.0;
        renangO.x = X + x; renangO.z = z; renangO.tilt = .12; renangO.yaw += dt * .12; renangO.y = K.muka - 1.15 + Math.sin(s * 2) * .03; f.position.set(x, K.muka + .02, z); f.rotation.y = renangO.yaw;
      } else { renangO.y = K.dasar + Math.sin(s * 2.2) * .035; renangO.tilt = 0; }
      gerakTangan(s);
    }
    Room3D.jauhi?.(X + KOLAM.x1 - .2, X + KOLAM.x2 + .2, KOLAM.z1 - .2, KOLAM.z2 + .2);
    if (bar?.textContent.startsWith('Bersantai') && Room3D.state() !== 'bangku') tutupPanel();
    pelampung.forEach((f, i) => { if (mode === 'pelampung' && !i) return; f.position.y = KOLAM.muka + Math.sin(t * 1.5 + i * 2) * .02; f.position.x = f.userData.x + Math.sin(t * .25 + i) * .3; f.rotation.y += dt * .12; });
    sudutWC += ((wcBuka ? -1.7 : 0) - sudutWC) * Math.min(1, dt * 5); pintuWC.rotation.y = sudutWC;
    const s = P.cucian; kain.forEach((k, i) => { k.visible = s === 'jemur'; k.rotation.x = Math.sin(t * 2.3 + i) * .28 - .15; }); keranjang.userData.isi.visible = s === 'kotor';
    const nyala = !!P.lampuPagar; lampu.forEach(b => b.material.color.setHex(nyala ? 0xfde68a : 0x78716c)); sinar.forEach(l => { l.intensity = nyala ? 9 : 0; });
    daun.forEach((d, i) => { d.rotation.z = Math.sin(t * 1.8 + i * .7) * .12; });
    awan.forEach(o => { o.position.x += dt * .22; if (o.position.x > 17) o.position.x = -17; const m = P.minutes % 1440; o.material.opacity = m > 360 && m < 1080 ? .9 : .25; });
    burung.forEach((b, i) => { const a = t * .32 + i * .5, r = 7 + i * .5; b.position.set(Math.cos(a) * r, 4.3 + Math.sin(t * .8 + i) * .4 + i * .15, Math.sin(a) * r * .6 - 1); b.rotation.y = -a + Math.PI; b.userData.sayap.forEach((w, k) => { w.rotation.z = (k ? -1 : 1) * Math.sin(t * 9 + i) * .55; }); });
    angin.forEach((o, i) => { const u = (t * (.09 + (i % 5) * .012) + i * .137) % 1; o.position.set(-11 + u * 22, .3 + Math.abs(Math.sin(u * 14 + i)) * 1.1, -2.6 + (i * 2.9 % 9)); o.rotation.set(t * 4 + i, t * 3 + i * 2, 0); });
    if (asliMat && performance.now() > basahSampai) basah(false);
  }
  function gerakTangan(s) {
    const a = Room3D.duo().actor; if (!a) return;
    a.pose = () => {
      const g = a.group, b = n => g.getObjectByName('Bip01_' + n); if (!b('L_UpperArm') || mode === 'pelampung') return;
      g.updateMatrixWorld(true); const q = g.getWorldQuaternion(new T.Quaternion()), atas = new T.Vector3(0, 1, 0).applyQuaternion(q), depan = new T.Vector3(0, 0, 1).applyQuaternion(q), kanan = new T.Vector3(1, 0, 0).applyQuaternion(q);
      for (const [sisi, k] of [['L', 1], ['R', -1]]) {
        const bahu = b(sisi + '_UpperArm').getWorldPosition(new T.Vector3()), f = s * 3.4 + (k > 0 ? Math.PI : 0);
        const arah = mode === 'renang' ? atas.clone().multiplyScalar(Math.cos(f)).addScaledVector(depan, Math.sin(f)).addScaledVector(kanan, k * .28) : kanan.clone().multiplyScalar(k).addScaledVector(depan, .35 + Math.sin(s * 2 + k) * .3).addScaledVector(atas, -.25);
        arah.normalize(); Human.aim(a, sisi + '_UpperArm', sisi + '_Forearm', bahu.clone().addScaledVector(arah, .3)); g.updateMatrixWorld(true); Human.aim(a, sisi + '_Forearm', sisi + '_Hand', bahu.clone().addScaledVector(arah, .62));
      }
    };
  }
  // keluar dari halaman: semua dibereskan
  function bersih() { if (renangO) { renangO = null; mode = ''; Room3D.selesaiRenang(); Room3D.kakakDi(null); basah(true); } tutupPanel(); matikanMusik(); }
  return { build, tick, titik, bersih, renang, sedangRenang: () => !!renangO };
})();
