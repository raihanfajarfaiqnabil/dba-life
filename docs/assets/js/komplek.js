/* Komplek perumahan: joging dan jalan kaki keliling, rumah tetangga bergerbang, selokan, lampu jalan, lampu merah, kendaraan lewat.
   Area terpisah (x = -260) dan hanya dirender saat kamu di sana. */
window.Komplek = (() => {
  let T, scene, g = null, aktif = false, sibuk = false, raf = 0, bar = null, kendaraan = [], pejalan = [], lampuJalan = [], sinar = [], merah = [], jog = null, jarak = 0, lalu = null, hemi, surya, langit, bareng = false;
  const X = -260, tunggu = ms => new Promise(r => setTimeout(r, ms)), kata = s => window.say?.(s);
  const BLOK = { x: 14, z: 7 }, BATAS = { minX: X - 21, maxX: X + 21, minZ: -13, maxZ: 13 };
  // lintasan di tengah jalan (searah jarum jam dari depan rumah)
  const RUTE = [[0, 9.4], [-16.4, 9.4], [-16.4, -9.4], [16.4, -9.4], [16.4, 9.4], [0, 9.4]];
  const mat = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: .75, ...o });
  const box = (w, h, d, m, x, y, z, p = g) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m.isMaterial ? m : mat(m)); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  const sil = (a, b, h, m, x, y, z, p = g, n = 12) => { const o = new T.Mesh(new T.CylinderGeometry(a, b, h, n), m.isMaterial ? m : mat(m)); o.position.set(x, y, z); o.castShadow = true; p.add(o); return o; };
  const bola = (r, m, x, y, z, p = g) => { const o = new T.Mesh(new T.SphereGeometry(r, 12, 9), m.isMaterial ? m : mat(m)); o.position.set(x, y, z); o.castShadow = true; p.add(o); return o; };
  const grup = (x, y, z, ry = 0, p = g) => { const o = new T.Group(); o.position.set(x, y, z); o.rotation.y = ry; p.add(o); return o; };
  function tekstur(gambar, rx, ry, w = 256, h = 256) { const c = document.createElement('canvas'); c.width = w; c.height = h; gambar(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); return t; }
  const bintik = (d, w, n) => (c, lw, lh) => { c.fillStyle = d; c.fillRect(0, 0, lw, lh); for (let i = 0; i < n; i++) { c.fillStyle = w[i % w.length]; c.fillRect(Math.random() * lw, Math.random() * lh, 2, 2); } };
  const bidang = (w, d, m, x, y, z, lantai) => { const o = new T.Mesh(new T.PlaneGeometry(w, d), m); o.rotation.x = -Math.PI / 2; o.position.set(x, y, z); o.receiveShadow = true; if (lantai) o.userData.floor = true; g.add(o); return o; };
  const tulisan = (teks, w, h, x, y, z, latar = '#14532d', p = g) => { const o = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tekstur((c, lw, lh) => { c.fillStyle = latar; c.fillRect(0, 0, lw, lh); c.fillStyle = '#fff'; c.font = '700 60px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(teks, lw / 2, lh / 2, lw - 20); }, 1, 1, 512, 128), toneMapped: false })); o.position.set(x, y, z); p.add(o); return o; };

  function rumah(x, z, ry, cat, atap, i, rendah) {
    const r = grup(x, 0, z, ry), kaca = mat(0x93c5fd, { metalness: .5, roughness: .1 }), putih = 0xf8fafc;
    box(6.2, 2.6, 4, cat, 0, 1.3, -1, r); if (i % 3) { box(4.4, 2.2, 3.6, cat, -.8, 3.7, -1.1, r); box(4.9, .22, 4.1, atap, -.8, 4.9, -1.1, r); box(1.8, .12, 3.8, atap, 2.3, 2.66, -1, r); box(2.2, .08, .9, putih, -.8, 2.66, 1.3, r); for (let k = 0; k < 7; k++) box(.05, .6, .05, 0x334155, -1.8 + k * .34, 3.0, 1.7, r); for (const a of [-1.9, .3]) box(1.1, 1.1, .08, kaca, a, 3.7, .74, r); }
    else { const k = new T.Mesh(new T.ConeGeometry(4.6, 1.7, 4), mat(atap)); k.rotation.y = Math.PI / 4; k.scale.z = .68; k.position.set(0, 3.45, -1); k.castShadow = true; r.add(k); }
    box(1, 1.9, .08, 0x7c4a21, -.4, .95, 1.02, r); for (const a of [-2.2, 1.7]) { box(1.3, 1.0, .08, putih, a, 1.45, 1.01, r); box(1.14, .86, .1, kaca, a, 1.45, 1.02, r); }
    // pagar dan gerbang
    if (!rendah) { for (const s of [-1, 1]) { box(2.1, .7, .14, 0xe2e8f0, s * 2.35, .35, 3.0, r); box(.24, 1.25, .24, atap, s * 1.2, .62, 3.0, r); bola(.1, lampuJalan[0] || new T.MeshBasicMaterial({ color: 0xfde68a }), s * 1.2, 1.33, 3.0, r); }
      for (let k = 0; k < 11; k++) box(.04, 1.0, .04, 0x1f2937, -1.0 + k * .2, .55, 3.0, r); for (const y of [.2, .95]) box(2.2, .05, .05, 0x1f2937, 0, y, 3.0, r); }
    for (const s of [-1, 1]) { sil(.18, .13, .25, 0xc2410c, s * 2.7, .12, 2.2, r); bola(.28, 0x16a34a, s * 2.7, .45, 2.2, r); }
    tulisan('No. ' + (i + 1), .5, .14, 1.2, 1.05, 3.14, '#1e3a8a', r);
    return r;
  }
  function pohon(x, z, s = 1) { sil(.09 * s, .14 * s, 1.3 * s, 0x7c4a21, x, .65 * s, z); for (let i = 0; i < 4; i++) bola(.55 * s, i % 2 ? 0x15803d : 0x22a34a, x + Math.cos(i * 1.7) * .3 * s, (1.6 + (i % 3) * .2) * s, z + Math.sin(i * 1.7) * .3 * s); }

  function motorModel(jenis, warna) {
    const m = window.Pergi.motor(warna), hitam = 0x111827;
    if (jenis === 'moge') { m.scale.set(1.28, 1.15, 1.2); box(.5, .24, .36, warna, .08, .66, 0, m); box(.3, .3, .3, 0x475569, .06, .36, 0, m); for (const z of [-.2, .2]) { const k = sil(.055, .065, .7, mat(0xcbd5e1, { metalness: .9, roughness: .2 }), -.45, .36, z, m); k.rotation.z = Math.PI / 2; } }
    else if (jenis === 'astrea') { m.scale.set(.95, .95, .9); bola(.14, warna, .52, .9, 0, m); box(.1, .5, .46, 0xf8fafc, .4, .55, 0, m); box(.3, .03, .3, hitam, -.68, .7, 0, m); }
    else { box(.5, .06, .34, hitam, .12, .3, 0, m); box(.1, .56, .42, warna, .44, .58, 0, m); }
    return m;
  }

  function bangun() {
    g = new T.Group(); g.position.set(X, 0, 0); g.visible = false; scene.add(g);
    kendaraan = []; pejalan = []; lampuJalan = []; sinar = []; merah = [];
    hemi = new T.HemisphereLight(0xffffff, 0x8a7f6a, 1.15); surya = new T.DirectionalLight(0xfff2d6, 1.5); surya.position.set(6, 12, 8); surya.target.position.set(0, 0, 0); g.add(hemi, surya, surya.target);
    langit = new T.Mesh(new T.SphereGeometry(60, 24, 12), new T.MeshBasicMaterial({ color: 0x93cfff, side: T.BackSide, fog: false, toneMapped: false })); langit.raycast = () => {}; g.add(langit);
    bidang(100, 80, mat(0xffffff, { map: tekstur(bintik('#4d8b31', ['#3a7324', '#63a63f'], 3000), 30, 24) }), 0, -.03, 0);
    const aspal = () => mat(0xffffff, { map: tekstur(bintik('#3b4048', ['#30343b', '#4b515a'], 2600), 14, 2), roughness: .95 });
    for (const s of [-1, 1]) { bidang(37.6, 4.6, aspal(), 0, .001 + (s > 0 ? .001 : 0), s * 9.4, true); bidang(4.6, 14.4, aspal(), s * 16.4, .004, 0, true);
      for (let x = -13; x <= 13; x += 2.6) box(1.2, .006, .1, 0xfacc15, x, .012, s * 9.4); for (let z = -5.2; z <= 5.2; z += 2.6) box(.1, .006, 1.2, 0xfacc15, s * 16.4, .012, z); }
    // trotoar dan selokan di sisi luar
    const trotoar = mat(0xffffff, { map: tekstur((c, w, h) => { c.fillStyle = '#9ca3af'; c.fillRect(0, 0, w, h); c.strokeStyle = '#6b7280'; c.lineWidth = 5; for (let i = 0; i <= 4; i++) { c.strokeRect(i * 64, 0, 64, 128); c.strokeRect(i * 64, 128, 64, 128); } }, 24, 1) });
    for (const s of [-1, 1]) { bidang(46, 1.7, trotoar, 0, .006, s * 13.1, true); box(42, .03, .45, 0x1f2937, 0, .004, s * 11.95); box(42, .012, .3, mat(0x2563eb, { roughness: .1, metalness: .3 }), 0, .018, s * 11.95);
      box(.45, .03, 24, 0x1f2937, s * 18.95, .004, 0); box(.3, .012, 24, mat(0x2563eb, { roughness: .1, metalness: .3 }), s * 18.95, .018, 0); }
    bidang(2.4, 1.0, mat(0x9ca3af), 0, .03, 11.95, true);
    // taman di tengah
    box(BLOK.x * 2, .1, BLOK.z * 2, mat(0xffffff, { map: tekstur(bintik('#5a9c3a', ['#4a8a2e', '#72b350'], 3000), 12, 6) }), 0, .03, 0);
    for (const s of [-1, 1]) { box(BLOK.x * 2, .22, .18, 0xe2e8f0, 0, .11, s * BLOK.z); box(.18, .22, BLOK.z * 2, 0xe2e8f0, s * BLOK.x, .11, 0); }
    for (let i = 0; i < 12; i++) pohon(-12 + (i % 6) * 4.8, i < 6 ? -4.6 : 4.4, .8);
    sil(3, 3.1, .16, 0xe2e8f0, 0, .14, 0, g, 30); sil(2.7, 2.7, .04, mat(0x38bdf8, { roughness: .08 }), 0, .23, 0, g, 30);
    for (const x of [-7, 7]) { box(1.5, .08, .45, 0xa16207, x, .5, 2.4); box(1.5, .45, .08, 0xa16207, x, .78, 2.62); for (const a of [-.65, .65]) box(.08, .46, .4, 0x334155, x + a, .25, 2.4); }
    tulisan('TAMAN EVERMORE', 3.2, .7, 0, 1.0, BLOK.z - .25); for (const x of [-1.6, 1.6]) sil(.05, .05, 1.3, 0x334155, x, .65, BLOK.z - .26);
    // rumah sendiri dan tetangga
    const CAT = [0xfde68a, 0xbfdbfe, 0xfecaca, 0xbbf7d0, 0xe9d5ff, 0xfed7aa], ATAP = [0x9f3a2c, 0x1e3a8a, 0x334155, 0x0f766e];
    let n = 0; const r = (x, z, ry, rendah) => { rumah(x, z, ry, CAT[n % 6], ATAP[n % 4], n, rendah); n++; };
    for (const x of [-15, -7.5, 0, 7.5, 15]) r(x, -18, 0);
    for (const z of [-7.5, 2]) { r(-23.5, z, Math.PI / 2); r(23.5, z, -Math.PI / 2); }
    for (const x of [-15, -7.5, 7.5, 15]) r(x, 20, Math.PI);
    rumah(0, 19, Math.PI, 0xf1f5f9, 0x9f3a2c, 98, true); tulisan('RUMAH EVERMORE', 2.4, .55, 0, 2.35, 15.9, '#7c2d12').rotation.y = Math.PI;
    for (const x of [-1.5, 1.5]) { box(.3, 1.7, .3, 0xf8fafc, x, .85, 14.6); bola(.13, new T.MeshBasicMaterial({ color: 0xfde68a }), x, 1.82, 14.6); }
    // warung minuman
    const w = grup(9, 0, 12.9, Math.PI); box(2, .85, .7, 0xa16207, 0, .43, 0, w); box(2.3, .1, 1.1, 0xdc2626, 0, 2.05, -.1, w); for (const x of [-1, 1]) sil(.04, .04, 1.2, 0x78350f, x, 1.45, 0, w); for (let i = 0; i < 6; i++) sil(.07, .07, .24, [0x22c55e, 0xf97316, 0x38bdf8][i % 3], -.7 + i * .28, .98, 0, w); tulisan('WARUNG BU SARI', 2, .38, 0, 1.72, .46, '#7f1d1d', w);
    // lampu jalan, tiang listrik dan kabel
    const bohlam = new T.MeshBasicMaterial({ color: 0x9ca3af, toneMapped: false }); lampuJalan.push(bohlam);
    for (const x of [-18, -9, 9, 18]) for (const s of [-1, 1]) { sil(.06, .09, 3.6, 0x475569, x, 1.8, s * 12.55); box(.08, .08, .8, 0x475569, x, 3.55, s * 12.2); box(.3, .1, .34, bohlam, x, 3.46, s * 11.85); }
    for (const [x, z] of [[-9, 9.4], [9, 9.4], [-9, -9.4], [9, -9.4]]) { const l = new T.PointLight(0xffd99a, 0, 13, 1.2); l.position.set(x, 3.2, z); g.add(l); sinar.push(l); }
    for (const s of [-1, 1]) { for (const x of [-20, -5, 13]) { sil(.1, .13, 5, 0x78350f, x, 2.5, s * 14.2); box(1.1, .08, .08, 0x78350f, x, 4.8, s * 14.2); }
      for (const dy of [4.6, 4.85]) for (const [a, b] of [[-20, -5], [-5, 13]]) { const k = new T.TubeGeometry(new T.QuadraticBezierCurve3(new T.Vector3(a, dy, s * 14.2), new T.Vector3((a + b) / 2, dy - .7, s * 14.2), new T.Vector3(b, dy, s * 14.2)), 16, .014, 4); g.add(new T.Mesh(k, mat(0x111827))); } }
    // lampu merah di dua sudut
    for (const [x, z] of [[-13.6, 11.6], [13.6, -11.6]]) { sil(.07, .08, 3, 0x1f2937, x, 1.5, z); box(.34, .92, .3, 0x111827, x, 3.3, z); merah.push([0xef4444, 0xfacc15, 0x22c55e].map((c, i) => { const b = bola(.1, new T.MeshBasicMaterial({ color: 0x27272a, toneMapped: false }), x, 3.58 - i * .28, z + .14); b.userData.c = c; return b; })); }
    box(.5, .012, 4.4, 0xf8fafc, -13.2, .012, 9.4); for (let i = 0; i < 6; i++) box(1.6, .012, .4, 0xf8fafc, -11.6, .013, 7.7 + i * .68);
  }

  function isiHidup() {
    if (kendaraan.length) return;
    const daftar = [['moge', 0x111827, 4.2], ['astrea', 0x1d4ed8, 3.0], ['matic', 0xdc2626, 3.6], ['mobil', 0xf8fafc, 3.4]];
    daftar.forEach(([jenis, warna, v], i) => { const m = jenis === 'mobil' ? window.Pergi.mobil(warna) : motorModel(jenis, warna); g.add(m); let orang = null; if (jenis !== 'mobil') { const o = new T.Group(); o.position.set(-.14, .26, 0); o.rotation.y = Math.PI / 2; m.add(o); const rig = {}; window.Human?.attach(o, rig, ['m1', 'm2', 'f2'][i % 3], { onReady: a => a.play('sit') }); orang = o; } kendaraan.push({ m, v, s: i * 24 + 8, orang }); });
    ['f4', 'm3'].forEach((look, i) => { const o = grup(0, 0, 0), rig = {}; window.Human?.attach(o, rig, look, { onReady: a => a.play(i ? 'walk' : 'run', i ? 1.2 : 2.9) }); pejalan.push({ o, v: i ? 1.1 : 2.5, s: 20 + i * 40 }); });
    const t = grup(-7.6, 0, 13.1, Math.PI), rig = {}; window.Human?.attach(t, rig, 'f3', { onReady: a => a.play('idle') });
  }
  // posisi pada lintasan persegi: kendaraan di lajur luar, pejalan di trotoar dalam
  function lintasan(s, lx, lz) {
    const p = 4 * (lx + lz); s = ((s % p) + p) % p;
    if (s < 2 * lx) return [lx - s, lz, -1, 0]; s -= 2 * lx;
    if (s < 2 * lz) return [-lx, lz - s, 0, -1]; s -= 2 * lz;
    if (s < 2 * lx) return [-lx + s, -lz, 1, 0]; s -= 2 * lx;
    return [lx, -lz + s, 0, 1];
  }

  function putar() {
    cancelAnimationFrame(raf); let t0 = performance.now();
    const loop = now => {
      if (!aktif) return; raf = requestAnimationFrame(loop); const dt = Math.min(.1, Math.max(0, (now - t0) / 1000)); t0 = now; const t = now / 1000;
      const m = P.minutes % 1440, gelap = m < 340 || m > 1080;
      hemi.intensity = gelap ? .42 : 1.15; surya.intensity = gelap ? .35 : 1.5; langit.material.color.setHex(gelap ? 0x0b1230 : m > 990 ? 0xffb38a : 0x93cfff);
      lampuJalan[0].color.setHex(gelap ? 0xfff0b3 : 0x9ca3af); sinar.forEach(l => { l.intensity = gelap ? 14 : 0; });
      const fase = t % 14, hijau = fase < 8, kuning = fase >= 8 && fase < 9.5; merah.forEach(l => l.forEach((b, i) => b.material.color.setHex((i === 0 && !hijau && !kuning) || (i === 1 && kuning) || (i === 2 && hijau) ? b.userData.c : 0x27272a)));
      const pos = Room3D.position();
      for (const k of kendaraan) {
        const [x, z, dx, dz] = lintasan(k.s, 17.5, 10.5), depanStop = dx < 0 && z > 0 && x > -12.9 && x < -11.6;
        const halang = pos && Math.hypot(pos.x - X - (x + dx * 2), pos.z - (z + dz * 2)) < 1.7, jalan = !halang && !(depanStop && !hijau);
        if (jalan) { k.s += k.v * dt; k.m.userData.roda.forEach(w => { w.rotation.z -= k.v * dt / .28; }); }
        k.m.position.set(x, 0, z); k.m.rotation.y = Math.atan2(-dz, dx);
      }
      for (const j of pejalan) { j.s += j.v * dt; const [x, z, dx, dz] = lintasan(j.s, 14.8, 7.8); j.o.position.set(x, 0, z); j.o.rotation.y = Math.atan2(dx, dz); }
      if (jog) {
        const [tx, tz] = RUTE[jog.ke], ax = tx - jog.x, az = tz - jog.z, d = Math.hypot(ax, az), s = Math.min(d, jog.v * dt);
        if (d < .1) { jog.ke++; if (jog.ke >= RUTE.length) { jog.ke = 1; jog.putaran++; kata(`Satu putaran selesai! Total ${jog.putaran}.`); P.focus = Math.min(100, (P.focus || 0) + 6); save(); window.hud?.(); } }
        else { jog.x += ax / d * s; jog.z += az / d * s; jarak += s; const yaw = Math.atan2(-ax, -az); let beda = Math.atan2(Math.sin(yaw - jog.o.yaw), Math.cos(yaw - jog.o.yaw)); jog.o.yaw += beda * Math.min(1, dt * 8); jog.o.x = X + jog.x; jog.o.z = jog.z; }
      } else {
        if (pos && lalu) { const d = Math.hypot(pos.x - lalu.x, pos.z - lalu.z); if (d < 1) jarak += d; } lalu = pos && { x: pos.x, z: pos.z };
        Room3D.jauhi?.(X - BLOK.x - .2, X + BLOK.x + .2, -BLOK.z - .2, BLOK.z + .2);
      }
      const b = bar?.querySelector('b'); if (b) b.textContent = `Komplek Evermore · ${Math.round(jarak)} m · ${Math.round(jarak * .07)} kkal`;
    };
    raf = requestAnimationFrame(loop);
  }

  function mulaiJog(v) {
    const p = Room3D.position(); if (!p) return;
    const lari = v > 2;
    if (jog) { jog.v = v; jog.o.anim = lari ? 'run' : 'walk'; jog.o.rate = lari ? 3 : 1.4; return; }
    const x = p.x - X;
    // gabung ke lintasan dari titik terdekat
    let ke = 1, best = 1e9; const awal = { x, z: p.z };
    for (let i = 1; i < RUTE.length; i++) { const [ax, az] = RUTE[i - 1], [bx, bz] = RUTE[i], u = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (p.z - az) * (bz - az)) / ((bx - ax) ** 2 + (bz - az) ** 2))), qx = ax + (bx - ax) * u, qz = az + (bz - az) * u, d = Math.hypot(x - qx, p.z - qz); if (d < best) { best = d; ke = i; awal.x = qx; awal.z = qz; } }
    jog = { x: awal.x, z: awal.z, ke, v, putaran: 0, o: { x: X + awal.x, y: 0, z: awal.z, yaw: Math.PI / 2, tilt: 0, anim: lari ? 'run' : 'walk', rate: lari ? 3 : 1.4 } };
    Room3D.renang(jog.o); kata(lari ? 'Joging dimulai. Atur napas.' : 'Jalan santai keliling komplek.');
  }
  function berhenti() { if (!jog) return; const p = { x: jog.o.x, z: jog.z }; jog = null; lalu = null; Room3D.selesaiRenang(p); }
  function panel() {
    bar?.remove(); bar = document.createElement('div'); bar.className = 'pergiBar';
    const isi = [['🏃 Joging', () => mulaiJog(3.2)], ['🚶 Jalan santai', () => mulaiJog(1.4)], ['✋ Berhenti', berhenti], ['🤸 Peregangan', () => { berhenti(); Room3D.gaya('hore', 3.5); kata('Regangkan dulu biar tidak kram.'); }], ['👋 Sapa tetangga', sapa], ['🥤 Minum di warung (5k)', warung], ['🏠 Pulang', pulang]];
    bar.innerHTML = `<b>Komplek Evermore</b><div>${isi.map(([t], i) => `<button data-i="${i}">${t}</button>`).join('')}</div>`;
    bar.querySelectorAll('button').forEach(b => b.onclick = () => isi[+b.dataset.i][1]()); document.body.append(bar);
  }
  const SAPAAN = ['Pak RT: Pagi! Rajin olahraga sekarang, ya.', 'Bu Sari: Mampir dulu, ada es teh segar.', 'Tetangga: Eh, kamu yang kerja dari rumah itu? Wi-Fi saya lemot, lho.', 'Anak komplek: Kak, lari bareng yuk!', 'Pak Satpam: Aman, komplek aman. Lanjutkan.'];
  function sapa() { berhenti(); Room3D.gaya('lambai', 2.2); kata(SAPAAN[Math.floor(Math.random() * SAPAAN.length)]); }
  async function warung() {
    if (sibuk) return; sibuk = true; berhenti();
    try {
      Room3D.setState('walk', { x: X + 9, z: 11.6 }); for (let i = 0; i < 80 && aktif; i++) { await tunggu(250); const p = Room3D.position(); if (p && Math.hypot(p.x - X - 9, p.z - 11.6) < .5) break; }
      if (!aktif) return; if ((P.money || 0) < 5000) return window.toast?.('Saldo RAIE belum cukup.', true);
      P.money -= 5000; Room3D.hadap(X + 9, 12.9); Room3D.gaya('minum', 3); window.Suara?.seruput(); P.energy = Math.min(100, (P.energy || 0) + 12); save(); window.hud?.(); kata('Bu Sari: Ini es tehnya. Segar, kan? (-Rp5.000)');
    } finally { sibuk = false; }
  }
  function gelapkan(f) { return new Promise(ok => { const d = document.createElement('div'); d.id = 'gelapPindah'; document.body.append(d); setTimeout(() => { f(); setTimeout(() => { d.remove(); ok(); }, 450); }, 350); }); }
  async function pergi(ajak) {
    if (aktif || sibuk || window.Pergi?.aktif() || window.Pergi?.sibuk()) return; sibuk = true;
    try {
      if (!window.Kamar3.diTeras()) { window.Kamar3.keTeras(true); await tunggu(1200); }
      window.Halaman?.bersih(); window.Rumahku?.gerbang(true); Room3D.setState('walk', { x: -30, z: 6.3 }); await tunggu(2600);
      bareng = ajak; if (!g) bangun();
      await gelapkan(() => {
        window.Rumahku?.gerbang(false); window.Kamar3.sembunyikanTeras(true); document.body.classList.add('pergi'); g.visible = true; aktif = true; jarak = 0; lalu = null; jog = null;
        Room3D.pindah(BATAS, { x: X, z: 11 }, 0); Room3D.kakakDi(ajak ? { ikut: true } : { sembunyi: true }); isiHidup(); putar();
      });
      panel(); kata('Udara komplek segar. Pilih joging atau jalan sendiri pakai analog.'); P.jalan2 = (P.jalan2 || 0) + 1; save();
    } finally { sibuk = false; }
  }
  async function pulang() {
    if (!aktif || sibuk) return; sibuk = true;
    try {
      berhenti(); bar?.remove(); bar = null; const m = Math.round(jarak);
      await gelapkan(() => { aktif = false; g.visible = false; document.body.classList.remove('pergi'); window.Kamar3.sembunyikanTeras(false); window.Kamar3.batasTeras({ x: -30, z: 6.0 }, 0); Room3D.kakakDi(bareng ? { ikut: true } : null); });
      window.Rumahku?.gerbang(true); Room3D.setState('walk', { x: -30, z: 3 }); await tunggu(2600); window.Rumahku?.gerbang(false); Room3D.kakakDi(null);
      kata(`Sampai rumah. Tadi menempuh ${m} meter.`); P.energy = Math.max(0, (P.energy || 0) - Math.min(15, m / 40)); P.focus = Math.min(100, (P.focus || 0) + Math.min(20, m / 15)); P.olahraga = (P.olahraga || 0) + m; save(); window.hud?.();
    } finally { sibuk = false; }
  }
  return { build(t, s) { T = t; scene = s; g = null; aktif = sibuk = false; jog = null; bar?.remove(); bar = null; cancelAnimationFrame(raf); }, pergi, pulang, aktif: () => aktif };
})();
