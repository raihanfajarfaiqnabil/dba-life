/* Kamar mandi berpintu, teras desa, layar proyektor, dan selimut yang bisa dibuka tutup. */
window.Kamar3 = (() => {
  let T, scene, clickables, pintu, dinding = [], lampuWC, ledPanas, airEmber, pancur, uap, layar, sorot, gulung, pintuTeras, teras, latar, latarTex, sapi = [], selimut, rata = [], sinarTeras;
  let privat = null, sudutPintu = 0, isi = { atas: -.4, gemuk: 0, gulung: 0 }, asal = null, dekatPintu = false, kunci = '';
  const wc = () => P.wc ||= { lampu: true, panas: false, kran: false, air: 0, pintu: false };
  const box = (w, h, d, m, x, y, z, g) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; (g || scene).add(o); return o; };
  const sil = (r1, r2, h, m, x, y, z, g, n = 20) => { const o = new T.Mesh(new T.CylinderGeometry(r1, r2, h, n), m); o.position.set(x, y, z); o.castShadow = true; (g || scene).add(o); return o; };
  const mat = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: .6, ...o });
  const tandai = (o, act) => { o.traverse(c => { if (c.isMesh) c.userData.act = act; }); clickables.push(o); return o; };
  function keramik(a, b, ulang) {
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#cbd5e1'; g.fillRect(0, 0, 128, 128);
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = (x + y) % 2 ? a : b; g.fillRect(x * 32 + 1, y * 32 + 1, 30, 30); }
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(ulang, ulang); return t;
  }

  /* ----- Kamar mandi di pojok kanan depan ----- */
  function kamarMandi() {
    const dm = () => mat(0xffffff, { map: keramik('#e0f2fe', '#bae6fd', 2), transparent: true, opacity: .42, roughness: .3 });
    const tembok = (w, h, d, x, y, z) => { const o = box(w, h, d, dm(), x, y, z); o.castShadow = false; dinding.push(o); return o; };
    tembok(2.16, 2, .08, 5.43, 1, 2.55); tembok(.08, 2, .66, 4.35, 1, 2.88); tembok(.08, 2, .46, 4.35, 1, 4.27); tembok(.08, .24, .84, 4.35, 1.88, 3.62);
    const lantai = box(2.1, .02, 1.9, mat(0xffffff, { map: keramik('#94a3b8', '#64748b', 3), roughness: .35 }), 5.45, .012, 3.52); lantai.userData.floor = true;
    pintu = new T.Group(); pintu.position.set(4.35, 0, 3.19);
    const kusen = mat(0x5b3a22, { roughness: .8 }); for (const z of [3.18, 4.07]) box(.12, 1.82, .06, kusen, 4.35, .91, z).castShadow = false; box(.12, .07, .95, kusen, 4.35, 1.815, 3.625);
    box(.06, 1.78, .87, mat(0x8b5e3c), 0, .89, .43, pintu); sil(.035, .035, .08, mat(0xfbbf24, { metalness: .9, roughness: .2 }), -.06, .9, .72, pintu).rotation.z = Math.PI / 2;
    tandai(pintu, 'wcPintu'); scene.add(pintu);
    const putih = mat(0xf8fafc, { roughness: .2 }), krom = mat(0xcbd5e1, { metalness: .9, roughness: .2 });
    const kloset = new T.Group(); sil(.2, .14, .36, putih, 0, .18, 0, kloset); const dudukan = new T.Mesh(new T.TorusGeometry(.17, .045, 10, 24), putih); dudukan.rotation.x = Math.PI / 2; dudukan.position.y = .39; kloset.add(dudukan); box(.14, .46, .4, putih, .24, .55, 0, kloset); sil(.03, .03, .03, krom, .24, .8, 0, kloset); kloset.position.set(6.12, 0, 4.0); scene.add(kloset); tandai(kloset, 'wcKloset');
    const sh = new T.Group(); sil(.018, .018, 1.3, krom, 0, 1.25, 0, sh); const kepala = sil(.11, .05, .06, krom, -.14, 1.9, 0, sh); kepala.rotation.z = -.5; box(.16, .03, .03, krom, -.07, 1.9, 0, sh); sil(.05, .05, .05, krom, -.03, .95, 0, sh).rotation.z = Math.PI / 2; sh.position.set(6.42, 0, 2.95); scene.add(sh); tandai(sh, 'wcShower');
    const em = new T.Group(); const kulit = mat(0x2563eb, { side: T.DoubleSide, roughness: .35 }); const luar = new T.Mesh(new T.CylinderGeometry(.24, .19, .4, 24, 1, true), kulit); luar.position.y = .2; em.add(luar); sil(.19, .19, .02, kulit, 0, .02, 0, em); airEmber = sil(.215, .2, 1, mat(0x38bdf8, { transparent: true, opacity: .75, roughness: .05 }), 0, .02, 0, em); box(.06, .05, .2, mat(0xef4444), .2, .46, 0, em); sil(.07, .055, .09, mat(0xef4444), .2, .46, .14, em); em.position.set(5.2, 0, 4.18); scene.add(em); tandai(em, 'wcKran');
    const kran = new T.Group(); box(.04, .04, .2, krom, 0, 0, 0, kran); sil(.02, .02, .08, krom, 0, -.04, -.1, kran); box(.12, .025, .025, mat(0xef4444), 0, .06, .02, kran); kran.position.set(5.2, .72, 4.4); scene.add(kran); tandai(kran, 'wcKran');
    pancur = new T.Group(); for (let i = 0; i < 46; i++) pancur.add(new T.Mesh(new T.CylinderGeometry(.005, .005, .09, 4), new T.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: .8 }))); scene.add(pancur);
    uap = new T.Group(); for (let i = 0; i < 16; i++) uap.add(new T.Mesh(new T.SphereGeometry(.09, 8, 6), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .25, depthWrite: false }))); scene.add(uap);
    const wf = new T.Group(); sil(.2, .13, .11, putih, 0, .82, .08, wf); sil(.035, .05, .78, putih, 0, .39, .08, wf); box(.03, .1, .03, krom, 0, .93, -.03, wf); box(.46, .56, .03, mat(0xbae6fd, { metalness: .85, roughness: .08 }), 0, 1.42, -.07, wf); wf.position.set(4.82, 0, 2.66); scene.add(wf); tandai(wf, 'wcWastafel');
    const sk = new T.Group(); box(.16, .2, .03, putih, 0, 0, 0, sk); box(.05, .08, .02, mat(0x94a3b8), 0, 0, .02, sk); sk.position.set(5.35, 1.3, 2.61); scene.add(sk); tandai(sk, 'wcLampu');
    const pm = new T.Group(); box(.22, .3, .08, putih, 0, 0, 0, pm); ledPanas = box(.05, .05, .02, mat(0x38bdf8, { emissive: 0x38bdf8 }), 0, .07, .05, pm); pm.position.set(6.0, 1.45, 2.63); scene.add(pm); tandai(pm, 'wcPanas');
    const bk = new T.Group(), kuning = mat(0xfacc15, { roughness: .35 }); const badan = new T.Mesh(new T.SphereGeometry(.09, 16, 12), kuning); badan.scale.set(1.2, .8, 1); badan.position.y = .07; bk.add(badan);
    const kpl = new T.Mesh(new T.SphereGeometry(.055, 16, 12), kuning); kpl.position.set(.07, .17, 0); bk.add(kpl); box(.05, .02, .04, mat(0xf97316), .135, .16, 0, bk); for (const z of [-.028, .028]) box(.012, .012, .012, mat(0x111111), .115, .188, z, bk);
    bk.position.set(4.62, 0, 4.28); bk.rotation.y = .7; scene.add(bk); tandai(bk, 'wcBebek'); ACT.wcBebek = () => window.Kamar3.bebek();
    lampuWC = new T.PointLight(0xfff1cf, 0, 3.2, 1.4); lampuWC.position.set(5.4, 1.9, 3.5); scene.add(lampuWC);
  }

  /* ----- Teras depan rumah dengan pemandangan desa ----- */
  function buatSapi(x, z, ry) {
    const g = new T.Group(), p = mat(0xf1f5f9), h = mat(0x1f2937);
    box(1.05, .56, .5, p, 0, .72, 0, g); box(.34, .3, .52, h, -.18, .8, 0, g); box(.2, .22, .52, h, .3, .66, 0, g);
    for (const a of [-.4, .4]) for (const b of [-.17, .17]) box(.12, .46, .12, h, a, .23, b, g);
    const kepala = new T.Group(); box(.34, .28, .3, p, .14, 0, 0, kepala); box(.14, .16, .24, mat(0xf9a8b4), .33, -.05, 0, kepala); for (const b of [-.17, .17]) { box(.06, .12, .06, mat(0xd6c6a0), .06, .19, b * .6, kepala); box(.05, .05, .1, h, .32, .06, b * .7, kepala); } kepala.position.set(.55, .86, 0); g.add(kepala);
    g.position.set(x, 0, z); g.rotation.y = ry; g.userData.kepala = kepala; return g;
  }
  function buatTeras() {
    teras = new T.Group(); teras.position.set(-30, 0, 0); teras.visible = false; scene.add(teras);
    const kain = (gambar, rx, ry) => { const c = document.createElement('canvas'); c.width = c.height = 256; gambar(c.getContext('2d')); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); return t; };
    const bintik = (dasar, warna, n, b) => g => { g.fillStyle = dasar; g.fillRect(0, 0, 256, 256); for (let i = 0; i < n; i++) { g.fillStyle = warna[i % warna.length]; g.fillRect(Math.random() * 256, Math.random() * 256, 1 + Math.random() * 2, 1 + Math.random() * b); } };
    const serat = dasar => g => { g.fillStyle = dasar; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 140; i++) { g.strokeStyle = `rgba(55,28,6,${Math.random() * .3})`; const x = Math.random() * 256; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 8, 80, x - 8, 170, x, 256); g.stroke(); } };
    const rumput = new T.Mesh(new T.CircleGeometry(17, 40), mat(0xffffff, { roughness: 1, map: kain(bintik('#4d8b31', ['#3a7324', '#63a63f', '#7fbb52', '#2f5f1f'], 5200, 6), 12, 12) })); rumput.rotation.x = -Math.PI / 2; rumput.position.y = -.04; teras.add(rumput);
    latarTex = new T.Texture(); latar = new T.Mesh(new T.CylinderGeometry(17, 17, 11, 40, 1, true), new T.MeshBasicMaterial({ color: 0x8fb8e8, side: T.BackSide, fog: false, toneMapped: false })); latar.position.y = 3.6; teras.add(latar);
    const kayu = mat(0xffffff, { map: kain(serat('#a2734a'), 1, 3) }), kayu2 = mat(0xffffff, { map: kain(serat('#74492a'), 1, 3) });
    box(14, 2.9, .16, mat(0xffffff, { roughness: .95, map: kain(bintik('#e7d8bf', ['#d6c4a6', '#f2e8d5', '#cbb791'], 3000, 2), 3, 1) }), 0, 1.45, -3.1, teras); const atap = box(14.6, .12, 1.5, mat(0xffffff, { map: kain(g => { g.fillStyle = '#9f3a2c'; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 8; y++) for (let x = -1; x < 8; x++) { g.fillStyle = (x + y) % 2 ? '#b4462f' : '#8c3125'; g.beginPath(); g.arc(x * 36 + (y % 2) * 18, y * 32, 19, 0, Math.PI); g.fill(); } }, 8, 1) }), 0, 3.0, -2.5, teras); atap.rotation.x = .12;
    const pt = new T.Group(); box(1, 2.1, .08, kayu2, .5, 1.05, 0, pt); sil(.05, .05, .06, mat(0xfbbf24, { metalness: .9, roughness: .2 }), .82, 1, .07, pt); pt.position.set(-.5, 0, -2.96); teras.add(pt); tandai(pt, 'teras'); pintuTeras = pt; const dalam = box(1, 2.1, .02, new T.MeshBasicMaterial({ color: 0xffe2b0 }), 0, 1.05, -3.015, teras); dalam.castShadow = false;
    for (const x of [-5.4, -2.4, 2.4, 5.4]) { box(1.1, .8, .06, mat(0x93c5fd, { metalness: .4, roughness: .15 }), x, 1.6, -3.0, teras); box(1.2, .07, .1, kayu2, x, 1.18, -2.98, teras); }
    for (const x of [-1.9, -.7]) { const k = new T.Group(); box(.56, .07, .52, kayu, 0, .44, 0, k); box(.56, .6, .07, kayu, 0, .76, -.25, k); for (const a of [-.23, .23]) for (const b of [-.2, .2]) box(.06, .44, .06, kayu2, a, .22, b, k); k.position.set(x, 0, -1.9); teras.add(k); tandai(k, 'terasDuduk'); }
    const meja = new T.Group(); sil(.32, .32, .05, kayu, 0, .55, 0, meja); sil(.05, .08, .52, kayu2, 0, .27, 0, meja); sil(.06, .05, .12, mat(0xffffff), .1, .64, .05, meja); sil(.09, .07, .16, mat(0xf59e0b), -.1, .66, -.05, meja); meja.position.set(-1.3, 0, -1.3); teras.add(meja); tandai(meja, 'terasKopi');
    for (let i = 0; i < 4; i++) { const pot = new T.Group(); sil(.17, .12, .26, mat(0xc2410c), 0, .13, 0, pot); for (let j = 0; j < 7; j++) { const d = new T.Mesh(new T.SphereGeometry(.1, 8, 6), mat(0x2f855a)); d.position.set(Math.cos(j) * .1, .34 + (j % 3) * .06, Math.sin(j * 2) * .1); pot.add(d); } for (let j = 0; j < 3; j++) { const b = new T.Mesh(new T.SphereGeometry(.045, 8, 6), mat([0xf472b6, 0xfacc15, 0xf87171, 0xa78bfa][i])); b.position.set(Math.cos(j * 2.1) * .12, .52, Math.sin(j * 2.1) * .12); pot.add(b); } pot.position.set(1.4 + i * .65, 0, -2.6); teras.add(pot); tandai(pot, 'terasSiram'); }
    sapi = [buatSapi(-13, 6, -.6), buatSapi(2.5, 10.6, 2.4), buatSapi(13.5, 4.5, 3.6), buatSapi(-14, -1, .3)]; sapi.forEach((s, i) => { teras.add(s); if (!i) tandai(s, 'terasSapi'); });
    for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 11 + (i * 7) % 5, x = Math.cos(a) * r, z = Math.sin(a) * r; if (Math.abs(x) < 11.8 && z > -4.5 && z < 10) continue; sil(.09, .13, 1, kayu2, x, .5, z, teras, 6); const d = new T.Mesh(new T.SphereGeometry(.6 + (i % 3) * .18, 10, 8), mat(i % 2 ? 0x2f7d3a : 0x3f9142)); d.position.set(x, 1.4, z); teras.add(d); }
    sinarTeras = new T.PointLight(0xfff3d6, 0, 22, .8); sinarTeras.position.set(1, 4.5, 2); teras.add(sinarTeras);
  }

  /* ----- Layar proyektor di dinding kiri ----- */
  function proyektor() {
    const c = window.Film.kanvas(), tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace;
    layar = new T.Mesh(new T.PlaneGeometry(2.3, 1.29), new T.MeshBasicMaterial({ map: tex, toneMapped: false })); layar.position.set(-4.47, 2.28, 2.05); layar.rotation.y = Math.PI / 2; scene.add(layar); layar.userData.tex = tex;
    gulung = new T.Group(); sil(.055, .055, 2.4, mat(0xe2e8f0), 0, 0, 0, gulung).rotation.x = Math.PI / 2; gulung.position.set(-4.44, 2.98, 2.05); scene.add(gulung); tandai(gulung, 'proyektor'); tandai(layar, 'proyektor');
    const badan = new T.Group(); box(.3, .14, .34, mat(0xf1f5f9), 0, 0, 0, badan); sil(.055, .055, .06, mat(0x0f172a, { metalness: .7 }), -.18, 0, 0, badan).rotation.z = Math.PI / 2; sil(.015, .015, .6, mat(0x64748b), 0, .36, 0, badan); badan.position.set(-2.2, 3.28, 2.05); scene.add(badan); tandai(badan, 'proyektor');
    const geo = new T.BufferGeometry(), a = [-2.4, 3.28, 2.05], p = [[-4.46, 2.92, .9], [-4.46, 2.92, 3.2], [-4.46, 1.64, 3.2], [-4.46, 1.64, .9]], v = [];
    for (let i = 0; i < 4; i++) v.push(...a, ...p[i], ...p[(i + 1) % 4]);
    geo.setAttribute('position', new T.Float32BufferAttribute(v, 3));
    sorot = new T.Mesh(geo, new T.MeshBasicMaterial({ color: 0xbfdbfe, transparent: true, opacity: .06, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending })); scene.add(sorot);
  }

  /* ----- Selimut: satu kain yang bisa rata, digulung ke kaki, atau menutupi badan ----- */
  function siapkanSelimut(bed) {
    rata = bed.children.filter(o => o.isMesh && (o.userData.selimut));
    if (!rata.length) return;
    const geo = new T.PlaneGeometry(1, 1, 36, 36), m = rata[0].material.clone(); m.side = T.DoubleSide;
    selimut = new T.Mesh(geo, m); selimut.userData.act = 'sleep'; selimut.castShadow = selimut.receiveShadow = true; bed.add(selimut);
    rata.forEach(o => { o.visible = false; });
    const bantal = bed.children.find(o => o.userData.guling); if (bantal) bantal.position.set(0, .9, -1.2);
    kunci = '';
  }
  function bentukSelimut(dt, ctx) {
    if (!selimut) return;
    const rebah = (ctx.state === 'lie' && ctx.restSpot === 'bed') || ctx.state === 'sleep' || ctx.lelap;
    const mode = ctx.state === 'sleep' || ctx.lelap ? 'pakai' : P.selimut || (rebah ? 'buka' : 'rapi');
    const orang = [];
    if (rebah) orang.push(-.28);
    if (ctx.lelap) orang.splice(0, 1, -.36, .36); else if (ctx.temani && rebah) orang.push(.36);
    const target = { atas: mode === 'buka' ? .86 : mode === 'pakai' ? -.42 : -.4, gemuk: mode === 'pakai' && orang.length ? 1 : 0, gulung: mode === 'buka' ? 1 : 0 };
    const k = Math.min(1, dt * 3.2); for (const n in isi) isi[n] += (target[n] - isi[n]) * k;
    const baru = `${isi.atas.toFixed(3)}|${isi.gemuk.toFixed(3)}|${isi.gulung.toFixed(3)}|${orang.join()}`;
    if (baru === kunci) return; kunci = baru;
    const p = selimut.geometry.attributes.position;
    for (let i = 0; i <= 36; i++) for (let j = 0; j <= 36; j++) {
      const n = i * 37 + j, x = -.92 + 1.84 * j / 36, v = i / 36, z = isi.atas + (1.32 - isi.atas) * v, tepi = Math.max(0, (Math.abs(x) - .8) / .12);
      let y = .745 - tepi * .2 + Math.sin(x * 9 + z * 7) * .006;
      y += isi.gulung * .13 * Math.sin(Math.PI * v) * (1 - tepi);
      for (const ox of orang) { const d = x - ox, badan = Math.exp(-d * d / .065), panjang = z > .3 && z < .95 ? 1.35 : 1; y += isi.gemuk * .28 * badan * panjang * Math.min(1, v * 6) * (1 - tepi); }
      p.setXYZ(n, x, y, z);
    }
    p.needsUpdate = true; selimut.geometry.computeVertexNormals(); selimut.geometry.computeBoundingSphere();
  }
  function aturSelimut(mode) { P.selimut = mode === 'rapi' ? '' : mode; save(); window.Suara?.klik(); window.say?.(mode === 'pakai' ? 'Selimut ditarik menutupi badan.' : mode === 'buka' ? 'Selimut dibuka.' : 'Selimut dirapikan.'); }

  /* ----- Suara air ----- */
  let ac = null;
  function bunyiAir(detik, keras = .12) {
    if (P.mute) return;
    try {
      ac ||= new (window.AudioContext || window.webkitAudioContext)();
      const n = ac.sampleRate * detik, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.min(1, i / 4000, (n - i) / 8000);
      const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); f.type = 'bandpass'; f.frequency.value = 1400; g.gain.value = keras * (P.vol?.sfx ?? 1); s.buffer = b; s.connect(f).connect(g).connect(ac.destination); s.start();
    } catch {}
  }

  /* ----- Memakai kamar mandi ----- */
  const tunggu = ms => new Promise(r => setTimeout(r, ms));
  async function jalanKe(x, z) { Room3D.setState('walk', { x, z }); for (let i = 0; i < 60; i++) { await tunggu(200); const p = Room3D.position(); if (p && Math.hypot(p.x - x, p.z - z) < .3) return; } }
  let sibuk = false;
  const flush = () => bunyiAir(2.6, .22), kain = () => bunyiAir(.5, .04);
  const busa = [];
  function gelembung(on) {
    if (on && !busa.length) for (let i = 0; i < 26; i++) { const b = new T.Mesh(new T.SphereGeometry(.035 + (i % 3) * .012, 10, 8), new T.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: .55, roughness: .05 })); scene.add(b); busa.push(b); }
    busa.forEach(b => { b.visible = on; });
  }
  const goyang = u => busa.forEach((b, i) => { const p = (u * 1.5 + i / 26) % 1; b.position.set(5.6 + Math.sin(i * 4) * .7, 1.3 + p * 1.1, 3.5 + Math.cos(i * 3) * .65); b.visible = p < .9; });
  const L = (t, ikon, detik, mulai, gerak, akhir) => ({ t, ikon, detik, mulai, gerak, akhir });

  /* ----- mandi 18+: tetap terlihat, selalu memakai kimono handuk tertutup; baju berpindah ke gantungan ----- */
  let gantungan = null, handukKepala = null, jamNyanyi = 0, ketukBebek = 0;
  const aktorku = () => Room3D.duo().actor;
  function kimono() {
    const a = aktorku(); if (!a || !window.Wardrobe || window.Anime?.has(P.look)) return false;
    const s = P.style || {}, perempuan = a.id[0] === 'f' || a.id === 'dini', kulit = '#c4906f';
    window.Wardrobe.apply(a, { body: s.body, face: s.face, skin: s.skin, lip: s.lip, alis: s.alis, rambut: s.rambut, outfit: 'asli', top: '#f4f1ea', bottom: '#f4f1ea', motifTop: 'rajut', motifBottom: 'rajut', skirt: perempuan ? 'panjang' : '', hijab: 'none', acc: [], tas: '', shoes: kulit, sock: kulit, soft: 1, jubah: '#e9e5dc' });
    return true;
  }
  let tSerat = null;
  function seratKain() {
    if (tSerat) return tSerat;
    const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 64, 64);
    for (let i = 0; i < 64; i += 3) { g.fillStyle = 'rgba(0,0,0,.14)'; g.fillRect(i, 0, 1, 64); g.fillRect(0, i, 64, 1); }
    tSerat = new T.CanvasTexture(c); tSerat.colorSpace = T.SRGBColorSpace; tSerat.wrapS = tSerat.wrapT = T.RepeatWrapping; tSerat.repeat.set(2, 3); return tSerat;
  }
  function gantung() {
    const s = P.style || {}, a = aktorku(), o = window.Wardrobe?.OUTFITS?.[s.outfit];
    const atas = s.top || o?.[2]?.c || '#9f1239', bawah = s.bottom || o?.[3]?.c || '#27272a', hijab = s.hijab && s.hijab !== 'none' ? s.hijabColor || '#c98b8b' : null;
    // rel di dinding kanan, di antara shower dan kloset, jadi tidak menimpa sakelar
    gantungan = new T.Group(); box(.03, .03, .66, mat(0xcbd5e1, { metalness: .9, roughness: .2 }), 6.42, 1.32, 3.47, gantungan);
    const kain = (warna, h, y, z, l = .18) => { box(.045, h, l, mat(warna, { roughness: .95, map: seratKain() }), 6.405, y, z, gantungan); box(.06, .05, l * .7, mat(warna, { roughness: .95 }), 6.405, 1.31, z, gantungan); };
    kain(atas, .5, 1.06, 3.25); kain(bawah, .62, 1.0, 3.48); if (hijab) kain(hijab, .42, 1.1, 3.7, .15);
    for (const z of [3.3, 3.45]) box(.24, .07, .11, mat(s.shoes || '#1f2937', { roughness: .5 }), 6.25, .055, z, gantungan);
    for (const z of [3.62, 3.71]) box(.17, .03, .06, mat(s.sock || '#f8fafc', { roughness: 1 }), 6.25, .035, z, gantungan);
    scene.add(gantungan); a?.emote?.('senyum', 2);
  }
  function handuk(on) {
    handukKepala?.parent?.remove(handukKepala); handukKepala = null; if (!on) return;
    const h = aktorku()?.group.getObjectByName('Bip01_Head'); if (!h) return;
    const g = new T.Group(), m = mat(0xf4f1ea, { roughness: 1 });
    const bola = new T.Mesh(new T.SphereGeometry(.125, 20, 14, 0, 6.29, 0, 1.75), m); bola.scale.set(1, .9, 1.08); g.add(bola);
    const simpul = new T.Mesh(new T.SphereGeometry(.06, 12, 8), m); simpul.position.set(0, .11, -.04); g.add(simpul);
    g.position.copy(h.getWorldPosition(new T.Vector3())); g.position.y += .135; g.rotation.y = Room3D.duo().actor.group.parent?.rotation.y || 0; scene.add(g); h.attach(g); handukKepala = g;
  }
  // juga dipakai saat mandi dibatalkan di tengah jalan: kembalikan baju dan kamera
  function rapikanAkhir() {
    if (gantungan) { scene.remove(gantungan); gantungan = null; }
    handuk(false); window.Harian?.lepasAlat(); Room3D.sorot(null); Room3D.skinPlayer();
  }
  function langkahTerlihat(spa) {
    const air = () => bunyiAir(3.2, .16), nyiram = on => () => { privat.jenis = on ? 'mandi' : 'spa'; };
    const busaDiBadan = u => goyang(u);
    return [
      L('Lepas hijab, sepatu, kaos kaki; ganti kimono handuk', 'fa-shirt', 2.2, () => { kain(); layarGelap(() => { kimono(); gantung(); }); }),
      L('Guyur dari shower', 'fa-shower', 3.5, () => { privat.jenis = 'mandi'; air(); window.Harian?.genangan(5.6, 3.1, 7); }, null, nyiram(false)),
      L('Guyur pakai gayung', 'fa-hand-holding-droplet', 3.2, () => { privat.jenis = 'spa'; bunyiAir(2.4, .18); window.Harian?.pakaiAlat('gayung', 'kepala', 3.2); window.Harian?.genangan(5.6, 3.1, 6); }),
      L('Sabuni badan', 'fa-soap', 3.6, () => { kain(); gelembung(true); window.Harian?.pakaiAlat('sabun', 'badan', 3.6); }, busaDiBadan),
      L('Keramas pakai sampo', 'fa-pump-soap', 4.5, () => { gelembung(true); window.Harian?.pakaiAlat('sampo', 'kepala', 4.5); aktorku()?.emote?.('tawa', 4); }, busaDiBadan),
      L('Bilas sampai bersih', 'fa-shower', 3.5, () => { privat.jenis = 'mandi'; air(); }, busaDiBadan, () => { privat.jenis = 'spa'; gelembung(!!spa); }),
      L('Bungkus rambut pakai handuk', 'fa-wind', 2.6, () => { kain(); handuk(true); aktorku()?.emote?.('senyum', 3); }),
      L('Pakai skincare', 'fa-jar', 3.4, () => { gelembung(false); window.Harian?.pakaiAlat('krim', 'wajah', 3.4); aktorku()?.emote?.('senyum', 3); }),
      L('Pakai baju bersih', 'fa-shirt', 2.2, () => { kain(); gelembung(false); layarGelap(() => { handuk(false); if (gantungan) { scene.remove(gantungan); gantungan = null; } Room3D.skinPlayer(); }); })
    ];
  }
  function bebek() {
    window.beep?.('click');
    if (!(P.age >= 18)) return window.say?.('Kwek!');
    if (++ketukBebek < 3) return window.say?.(ketukBebek === 1 ? 'Kwek!' : 'Kwek kwek… sekali lagi?');
    ketukBebek = 0; window.say?.('Rahasia ditemukan: Spa Time!'); pakai('mandi', false, true);
  }
  const LANGKAH = {
    bak: () => [L('Buka celana, jongkok/duduk', 'fa-shirt', 1.6, kain), L('Buang air kecil', 'fa-droplet', 3, () => bunyiAir(2.4, .05)), L('Bersihkan pakai air', 'fa-hand-holding-droplet', 2.2, () => bunyiAir(1.8, .14)), L('Siram kloset', 'fa-toilet', 2.8, flush), L('Keringkan pakai tisu', 'fa-toilet-paper', 1.8, kain), L('Pakai celana lagi', 'fa-shirt', 1.6, kain)],
    bab: () => [L('Buka celana, duduk di kloset', 'fa-shirt', 1.6, kain), L('Buang air besar', 'fa-toilet', 5, () => window.Suara?.napas(.7)), L('Cebok pakai air', 'fa-hand-holding-droplet', 3, () => bunyiAir(2.6, .16)), L('Siram kloset', 'fa-toilet', 3, flush), L('Lap pakai tisu', 'fa-toilet-paper', 2.2, kain), L('Siram sekali lagi', 'fa-faucet', 2.6, flush), L('Pakai celana lagi', 'fa-shirt', 1.6, kain)],
    mandi: () => [L('Gantung baju, ambil handuk', 'fa-shirt', 1.8, kain), L('Guyur badan', 'fa-shower', 3.5, () => { privat = { jenis: 'mandi' }; bunyiAir(3.2, .16); }, null, () => { privat = { jenis: 'bab' }; }), L('Pakai sabun dan sampo', 'fa-pump-soap', 4, () => gelembung(true), goyang), L('Bilas sampai bersih', 'fa-shower', 3.5, () => { privat = { jenis: 'mandi' }; bunyiAir(3.2, .16); }, goyang, () => { privat = { jenis: 'bab' }; gelembung(false); }), L('Keringkan dengan handuk', 'fa-wind', 2.4, kain), L('Pakai baju bersih', 'fa-shirt', 2, kain)]
  };
  const SELESAI = { bak: 'Lega.', bab: 'Bersih dan lega. Jangan lupa cuci tangan.', mandi: 'Segar! Badan wangi lagi.' };
  async function pakai(jenis, auto = false, spa = false) {
    if (sibuk) return; sibuk = true;
    const tampil = jenis === 'mandi' && P.age >= 18;
    try {
      await jalanKe(3.85, 3.62); await jalanKe(4.95, 3.55);
      if (jenis === 'skincare' || jenis === 'tisu') {
        await jalanKe(4.82, 3.05); Room3D.hadap(4.82, 2.5); await tunggu(300);
        window.Harian?.pakaiAlat(jenis === 'tisu' ? 'tisu' : 'krim', jenis === 'tisu' ? 'ambil' : 'wajah', 3.5); await tunggu(3800);
        if (jenis === 'skincare') { window.Harian?.pakaiAlat('tisu', 'wajah', 2.5); await tunggu(2700); }
        window.say?.(jenis === 'tisu' ? 'Tisunya diambil, tangan dilap.' : 'Skincare beres. Wajah terasa segar.'); P.focus = Math.min(100, P.focus + 4);
      } else if (jenis === 'cuci' || jenis === 'sikat') {
        await jalanKe(4.82, 3.05); Room3D.hadap(4.82, 2.5); Room3D.gaya(jenis === 'cuci' ? 'cuci' : 'sikat', 5); bunyiAir(4, .07); await tunggu(5200);
        window.say?.(jenis === 'cuci' ? 'Tangan bersih.' : 'Gigi bersih, napas segar.'); P.focus = Math.min(100, P.focus + 3);
      } else {
        if (tampil) { await jalanKe(5.85, 3.2); Room3D.hadap(4.1, 4.4); Room3D.sorot([3.9, 2.75, 4.35], [5.75, .95, 2.95]); }
        privat = { jenis: tampil ? 'spa' : 'bab', tampil }; window.beep?.('door'); window.say?.('Pintu ditutup.');
        if (spa) jamNyanyi = setInterval(() => aktorku()?.emoji?.(['🎵', '🎶', '🫧', '🦆'][Math.floor(Math.random() * 4)]), 1100);
        const ok = await Dapur.panelLangkah(spa ? 'Spa Time' : jenis === 'mandi' ? 'Mandi' : jenis === 'bab' ? 'Buang air besar' : 'Buang air kecil', tampil ? langkahTerlihat(spa) : LANGKAH[jenis](), { auto });
        privat = null; gelembung(false); window.beep?.('door'); if (tampil) setTimeout(rapikanAkhir, 500);
        if (spa && ok) window.say?.(`${window.Kakak?.pilih().nama || 'Kak Dini'}: Mandinya lama banget! Gantian dong.`);
        if (!ok) return;
        window.Suara?.lega(); window.say?.(SELESAI[jenis]);
        if (jenis === 'mandi') { P.energy = Math.min(100, P.energy + (wc().panas ? 14 : 8)); P.focus = Math.min(100, P.focus + (wc().panas ? 6 : 12)); } else P.focus = Math.min(100, P.focus + 6);
      }
      save(); window.hud?.();
    } finally { privat = null; gelembung(false); clearInterval(jamNyanyi); sibuk = false; }
  }

  /* ----- Teras ----- */
  const daunPintu = v => { if (!pintuTeras) return; const mulai = performance.now(), a = pintuTeras.rotation.y, b = v ? 1.5 : 0; const l = () => { const u = Math.min(1, (performance.now() - mulai) / 500); pintuTeras.rotation.y = a + (b - a) * u; if (u < 1) requestAnimationFrame(l); }; l(); if (v) window.beep?.('door'); };
  const BATAS_TERAS = { minX: -40.6, maxX: -19.4, minZ: -2.9, maxZ: 6.35 };
  async function keTeras(langsung) {
    if (asal || !teras) return;
    if (!langsung && !Room3D.position()?.seated) { await jalanKe(-3.4, -2.1); Room3D.door?.(true); await tunggu(700); await jalanKe(-4.05, -2.1); setTimeout(() => Room3D.door?.(false), 900); }
    if (asal) return;
    layarGelap(() => { teras.visible = true; document.body.classList.add('teras'); asal = Room3D.pindah(BATAS_TERAS, { x: -30, z: -2.75 }, Math.PI); if (typeof QuestSys !== 'undefined') QuestSys.complete('q10_room'); window.say?.('Di teras. Udara desa, sawah, dan sapi di kejauhan.'); setTimeout(() => Room3D.setState('walk', { x: -30, z: -1.2 }), 300); });
  }
  async function masuk() {
    if (!asal || window.Pergi?.sibuk()) return; window.Halaman?.bersih(); await jalanKe(-30, -2.7); daunPintu(true); await tunggu(600);
    layarGelap(() => { Room3D.pindah(asal, { x: -4.05, z: -2.1 }, -Math.PI / 2); asal = null; teras.visible = false; daunPintu(false); document.body.classList.remove('teras'); bukaPintu(); setTimeout(() => Room3D.setState('walk', { x: -3.0, z: -1.9 }), 250); });
  }
  const sembunyikanTeras = v => { teras.visible = !v; document.body.classList.toggle('teras', !v); };
  const batasTeras = (pos, arah) => Room3D.pindah(BATAS_TERAS, pos, arah);
  const bukaPintu = () => { Room3D.door?.(true); setTimeout(() => Room3D.door?.(false), 1900); };
  function layarGelap(f) { const d = document.createElement('div'); d.id = 'gelapPindah'; document.body.append(d); window.beep?.('door'); setTimeout(() => { f(); setTimeout(() => d.remove(), 450); }, 350); }

  return {
    build(t, s, k, bed) { T = t; scene = s; clickables = k; dinding = []; privat = null; asal = null; document.body.classList.remove('teras'); isi = { atas: -.4, gemuk: 0, gulung: 0 }; kamarMandi(); buatTeras(); window.Halaman?.build(T, teras, clickables); window.Pergi?.build(T, scene); window.Komplek?.build(T, scene); proyektor(); siapkanSelimut(bed); },
    tick(t, dt, ctx) {
      if (!pintu) return;
      const w = wc(), ch = ctx.charG?.position;
      dekatPintu = ch && Math.hypot(ch.x - 4.35, ch.z - 3.62) < .75;
      const bukaan = !privat && (w.pintu || dekatPintu) ? -1.45 : 0; sudutPintu += (bukaan - sudutPintu) * Math.min(1, dt * 5); pintu.rotation.y = sudutPintu;
      for (const d of dinding) { d.material.opacity += ((privat ? (privat.tampil ? .12 : 1) : .42) - d.material.opacity) * Math.min(1, dt * 6); }
      lampuWC.intensity = w.lampu ? 2.6 : 0;
      ledPanas.material.color.setHex(w.panas ? 0xef4444 : 0x38bdf8); ledPanas.material.emissive.setHex(w.panas ? 0xef4444 : 0x38bdf8);
      if (w.kran && w.air < 1) { w.air = Math.min(1, w.air + dt * .09); if (w.air >= 1) window.toast?.('Ember sudah penuh, matikan kran.'); }
      airEmber.scale.y = Math.max(.001, w.air * .34); airEmber.position.y = .03 + w.air * .17; airEmber.visible = w.air > .01;
      const mandi = privat?.jenis === 'mandi';
      pancur.children.forEach((d, i) => { const p = (t * 1.7 + i * .137) % 1, keran = w.kran && i < 8; d.visible = mandi || keran; if (mandi) d.position.set(6.24 - p * .2 + Math.sin(i * 9) * .14 * p, 1.86 - p * 1.8, 2.95 + Math.cos(i * 7) * .14 * p); else if (keran) d.position.set(5.2, .66 - p * .45, 4.3); });
      uap.children.forEach((u, i) => { const p = (t * .22 + i / 16) % 1; u.visible = mandi && w.panas; u.position.set(5.5 + Math.sin(i * 5) * .7, .6 + p * 2, 3.5 + Math.cos(i * 3) * .6); u.scale.setScalar(.6 + p * 1.6); u.material.opacity = .28 * (1 - p); });
      // proyektor
      const film = window.Film.aktif(); layar.visible = sorot.visible = film; if (film) { window.Film.gambar(t); layar.userData.tex.needsUpdate = true; }
      // teras
      if (asal) {
        const kv = window.Jendela?.canvas(); if (kv && !latar.material.map) { latarTex = new T.CanvasTexture(kv); latarTex.colorSpace = T.SRGBColorSpace; latarTex.wrapS = T.MirroredRepeatWrapping; latarTex.repeat.set(6, 1); latar.material.map = latarTex; latar.material.color.set(0xffffff); latar.material.needsUpdate = true; }
        if (latarTex) latarTex.needsUpdate = true;
        const m = P.minutes % 1440; sinarTeras.intensity = m > 360 && m < 1080 ? 3.2 : 1.1;
        sapi.forEach((s, i) => { s.userData.kepala.rotation.z = -.5 - .45 * Math.sin(t * .6 + i * 2); s.userData.kepala.position.y = .8 + .06 * Math.sin(t * 2 + i); });
      }
      if (asal) window.Halaman?.tick(t, dt);
      bentukSelimut(dt, ctx);
    },
    dekat(pos) {
      if (window.Pergi?.aktif() || window.Pergi?.sibuk() || window.Komplek?.aktif()) return null;
      const titik = asal ? [['Masuk rumah', 'teras', -30, -2.6], ['Duduk di teras', 'terasDuduk', -31.9, -1.45], ['Ngopi', 'terasKopi', -31.3, -.8], ['Siram bunga', 'terasSiram', -27.6, -2.1], ['Lihat sapi', 'terasSapi', -39.8, 5.6], ['Kotak paket', 'terasPaket', -29.0, -2.15], ['Gerbang: pergi ke pantai atau kafe', 'terasGerbang', -30, 5.9], ...(window.Halaman?.titik() || [])]
        : [['Kloset', 'wcKloset', 5.65, 3.95], ['Mandi', 'wcShower', 5.9, 3.0], ['Kran & ember', 'wcKran', 5.2, 3.8], ['Wastafel', 'wcWastafel', 4.85, 3.05]];
      let best = null, bd = .75; for (const [label, act, x, z] of titik) { const d = Math.hypot(pos.x - x, pos.z - z); if (d < bd) { bd = d; best = { key: act, label, act }; } }
      return best;
    },
    teras: () => teras, pakai, keTeras, masuk, sembunyikanTeras, batasTeras, aturSelimut, bunyiAir, wc, diTeras: () => !!asal, sembunyi: () => !!privat && !privat.tampil, bebek, reset: () => { asal = null; }
  };
})();
