/* Jalan-jalan: gerbang, kendaraan (motor, mobil, Rajek, jemputan teman), perjalanan, pantai, dan kafe. */
window.Pergi = (() => {
  let T, scene, sibuk = false, tempat = '', bar = null, rute = null, raf = 0;
  const area = {}, orang = [], PUSAT = { jalan: -80, pantai: -130, kafe: -185 };
  const nama = () => window.Kakak?.pilih().nama || 'Kak Dini';
  const kata = t => window.say?.(t);
  const tunggu = ms => new Promise(r => setTimeout(r, ms));
  const lerp = (a, b, u) => a + (b - a) * u, halus = u => u * u * (3 - 2 * u);
  const mat = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: .65, ...o });
  const box = (w, h, d, m, x, y, z, g) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  const sil = (r1, r2, h, m, x, y, z, g, n = 18) => { const o = new T.Mesh(new T.CylinderGeometry(r1, r2, h, n), m); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; };
  const bola = (r, m, x, y, z, g) => { const o = new T.Mesh(new T.SphereGeometry(r, 14, 10), m); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; };

  /* ----- tekstur ----- */
  function tekstur(gambar, rx = 1, ry = 1, s = 256) {
    const c = document.createElement('canvas'); c.width = c.height = s; gambar(c.getContext('2d'), s);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); return t;
  }
  const bintik = (dasar, warna, n, besar = 2) => (g, s) => { g.fillStyle = dasar; g.fillRect(0, 0, s, s); for (let i = 0; i < n; i++) { g.fillStyle = warna[i % warna.length]; g.fillRect(Math.random() * s, Math.random() * s, 1 + Math.random() * besar, 1 + Math.random() * besar); } };
  const papan = dasar => (g, s) => { g.fillStyle = dasar; g.fillRect(0, 0, s, s); for (let i = 0; i < 160; i++) { g.strokeStyle = `rgba(60,30,8,${Math.random() * .25})`; const y = Math.random() * s; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(s * .3, y + 6, s * .7, y - 6, s, y); g.stroke(); } g.fillStyle = 'rgba(30,15,5,.6)'; for (let x = 0; x < s; x += s / 4) g.fillRect(x, 0, 3, s); };
  const bata = (g, s) => { g.fillStyle = '#d6cfc4'; g.fillRect(0, 0, s, s); for (let y = 0; y < 8; y++) for (let x = -1; x < 4; x++) { g.fillStyle = `hsl(${12 + Math.random() * 10},${45 + Math.random() * 15}%,${40 + Math.random() * 12}%)`; g.fillRect(x * 64 + (y % 2) * 32 + 2, y * 32 + 2, 60, 28); } };

  function langit(g, r, atas, bawah) {
    const t = tekstur((c, s) => { const l = c.createLinearGradient(0, 0, 0, s); l.addColorStop(0, atas); l.addColorStop(.55, bawah); l.addColorStop(1, bawah); c.fillStyle = l; c.fillRect(0, 0, s, s); c.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < 9; i++) { const x = (i * 97) % s, y = 40 + (i * 37) % 70; for (let j = 0; j < 5; j++) { c.beginPath(); c.ellipse(x + j * 9, y + (j % 2) * 4, 12, 6, 0, 0, 7); c.fill(); } } });
    const k = new T.Mesh(new T.SphereGeometry(r, 32, 16), new T.MeshBasicMaterial({ map: t, side: T.BackSide, fog: false, toneMapped: false })); k.raycast = () => {}; g.add(k); return k;
  }
  const malam = () => { const m = P.minutes % 1440; return m < 340 || m > 1120; };
  function lampuLuar(g) {
    const h = new T.HemisphereLight(0xffffff, 0x8a7f6a, 1.1), d = new T.DirectionalLight(0xfff2d6, 1.6); d.position.set(4, 8, 5); d.target.position.set(0, 0, 0); g.add(h, d, d.target);
    g.userData.terang = () => { h.intensity = malam() ? .45 : 1.1; d.intensity = malam() ? .5 : 1.6; };
  }

  /* ----- orang tambahan (pengemudi, pengunjung) ----- */
  const TAMPANG = ['m1', 'f4', 'm2', 'f2', 'm3', 'f3'];
  function orangBaru(induk, look) {
    const g = new T.Group(), rig = {}; induk.add(g);
    const o = { g, rig, main: (a, v = 1) => { o.mau = [a, v]; rig.actor?.play(a, v); }, mau: ['idle', 1] };
    window.Human?.attach(g, rig, look, { onReady: a => a.play(...o.mau) });
    return o;
  }
  function helm(o, warna) {
    const a = o.rig?.actor || o, h = a?.group.getObjectByName('Bip01_Head'); if (!h || !scene) return null;
    const g = new T.Group(), m = mat(warna, { roughness: .25, metalness: .3 });
    const k = new T.Mesh(new T.SphereGeometry(.15, 20, 12, 0, 6.29, 0, 1.7), m); g.add(k); box(.2, .03, .06, mat(0x0f172a, { metalness: .8, roughness: .1 }), 0, -.01, .13, g);
    a.group.updateMatrixWorld(true); g.position.copy(h.getWorldPosition(new T.Vector3())); g.position.y += .09;
    g.quaternion.copy(a.group.getWorldQuaternion(new T.Quaternion())); scene.add(g); h.attach(g); return g;
  }

  /* ----- kendaraan: hadap depan = sumbu +x lokal ----- */
  function roda(g, x, z, r, rodaList) {
    const w = new T.Group(); w.position.set(x, r, z);
    const ban = new T.Mesh(new T.TorusGeometry(r * .78, r * .22, 10, 24), mat(0x111827, { roughness: .9 })); w.add(ban);
    const pusat = sil(r * .25, r * .25, .09, mat(0xcbd5e1, { metalness: .9, roughness: .25 }), 0, 0, 0, w); pusat.rotation.x = Math.PI / 2;
    for (let i = 0; i < 3; i++) box(r * 1.3, .025, .02, mat(0x94a3b8, { metalness: .8 }), 0, 0, 0, w).rotation.z = i * Math.PI / 3;
    g.add(w); rodaList.push(w);
  }
  function motor(warna) {
    const g = new T.Group(), r = [], cat = mat(warna, { roughness: .2, metalness: .5 }), hitam = mat(0x111827), krom = mat(0xcbd5e1, { metalness: .9, roughness: .2 });
    roda(g, -.6, 0, .28, r); roda(g, .62, 0, .28, r);
    box(.62, .28, .3, cat, -.28, .52, 0, g); box(.5, .1, .24, hitam, -.3, .71, 0, g); box(.34, .1, .36, hitam, .14, .34, 0, g);
    const depan = box(.18, .62, .32, cat, .42, .62, 0, g); depan.rotation.z = .28; const garpu = box(.07, .55, .2, krom, .56, .5, 0, g); garpu.rotation.z = .38;
    box(.05, .05, .66, krom, .34, 1.0, 0, g); for (const z of [-.31, .31]) box(.07, .07, .1, hitam, .34, 1.0, z, g);
    bola(.075, mat(0xfef9c3, { emissive: 0xfde68a, emissiveIntensity: .8 }), .5, .86, 0, g); box(.06, .07, .2, mat(0xef4444, { emissive: 0x7f1d1d }), -.63, .58, 0, g);
    box(.34, .04, .06, krom, -.55, .28, -.18, g);
    g.userData = { roda: r, kursi: [{ x: -.14, y: .26, z: 0 }, { x: -.48, y: .28, z: 0 }] };   // pengemudi, pembonceng
    return g;
  }
  function mobil(warna) {
    const g = new T.Group(), r = [], cat = mat(warna, { roughness: .18, metalness: .55 }), hitam = mat(0x111827), kaca = mat(0x93c5fd, { transparent: true, opacity: .35, roughness: .05, metalness: .4 });
    for (const x of [-.85, .85]) for (const z of [-.6, .6]) roda(g, x, z, .27, r);
    box(2.45, .12, 1.18, hitam, 0, .3, 0, g); for (const z of [-.57, .57]) box(2.45, .42, .08, cat, 0, .55, z, g);
    box(.62, .34, 1.14, cat, .93, .56, 0, g); box(.45, .4, 1.14, cat, -1.0, .58, 0, g);
    const depan = box(.04, .42, 1.06, kaca, .6, .95, 0, g); depan.rotation.z = .35;
    for (const x of [-.05, -.65]) for (const z of [-.27, .27]) { box(.34, .1, .4, mat(0x44403c), x, .42, z, g); box(.09, .42, .4, mat(0x44403c), x - .2, .66, z, g); }
    const setir = new T.Mesh(new T.TorusGeometry(.13, .018, 8, 20), hitam); setir.position.set(.45, .82, -.27); setir.rotation.y = Math.PI / 2; g.add(setir);
    for (const z of [-.4, .4]) { bola(.08, mat(0xfef9c3, { emissive: 0xfde68a, emissiveIntensity: .8 }), 1.24, .6, z, g); box(.03, .1, .18, mat(0xef4444, { emissive: 0x7f1d1d }), -1.24, .64, z, g); }
    g.userData = { roda: r, kursi: [{ x: -.05, y: .02, z: -.27 }, { x: -.05, y: .02, z: .27 }, { x: -.65, y: .02, z: .27 }] };
    return g;
  }
  const putarRoda = (k, jarak) => k.userData.roda.forEach(w => { w.rotation.z -= jarak / .26; });
  // posisi kursi ke-i dalam koordinat dunia
  const kursi = (k, i) => { const s = k.userData.kursi[i]; k.updateWorldMatrix(true, false); const p = k.localToWorld(new T.Vector3(s.x, 0, s.z)); return { x: p.x, y: s.y, z: p.z }; };
  const hadapDepan = k => { const a = k.rotation.y; return Math.atan2(-Math.cos(a), Math.sin(a)); };   // yaw karakter yang menghadap arah kendaraan

  function animasi(detik, f) {
    return new Promise(ok => { const mulai = performance.now(); (function putar() { const u = Math.min(1, (performance.now() - mulai) / (detik * 1000)); f(u); if (u < 1) return setTimeout(putar, 30); ok(); })(); });
  }
  async function jalanKe(x, z, batas = 9000) { Room3D.setState('walk', { x, z }); const mulai = Date.now(); while (Date.now() - mulai < batas) { await tunggu(200); const p = Room3D.position(); if (p && Math.hypot(p.x - x, p.z - z) < .35) return; } }
  function gelap(f) { return new Promise(ok => { const d = document.createElement('div'); d.id = 'gelapPindah'; document.body.append(d); setTimeout(() => { f(); setTimeout(() => { d.remove(); ok(); }, 450); }, 350); }); }

  /* ----- adegan perjalanan ----- */
  function bangunJalan() {
    const g = new T.Group(); g.position.x = PUSAT.jalan; scene.add(g);
    g.userData.langit = langit(g, 30, '#60a5fa', '#fde6c8'); lampuLuar(g);
    const rumput = tekstur(bintik('#4d8b31', ['#3f7a28', '#5ea03c', '#72b04a'], 2400), 14, 14); const tanah = new T.Mesh(new T.PlaneGeometry(60, 60), mat(0xffffff, { map: rumput, roughness: 1 })); tanah.rotation.x = -Math.PI / 2; tanah.position.y = -.03; g.add(tanah);
    const aspal = tekstur(bintik('#3b3f46', ['#2b2f36', '#52565e', '#6b7077'], 3000), 16, 2); const j = new T.Mesh(new T.PlaneGeometry(60, 4.2), mat(0xffffff, { map: aspal, roughness: .95 })); j.rotation.x = -Math.PI / 2; g.add(j);
    const geser = [];
    for (let i = 0; i < 20; i++) geser.push(box(1.2, .01, .12, mat(0xfacc15), -30 + i * 3, .008, 0, g));
    for (let i = 0; i < 26; i++) {
      const p = new T.Group(), kiri = i % 2 ? -1 : 1; p.position.set(-30 + i * 2.3, 0, -3.4 - (i % 3) * 1.3);
      if (i % 4 === 0) { const dinding = [0xfde68a, 0xbae6fd, 0xfbcfe8, 0xd9f99d][i % 16 / 4]; box(1.8, 1.3, 1.2, mat(dinding), 0, .65, -1, p); const atap = new T.Mesh(new T.ConeGeometry(1.45, .8, 4), mat(0x9f3a2c)); atap.position.set(0, 1.7, -1); atap.rotation.y = Math.PI / 4; p.add(atap); box(.36, .7, .04, mat(0x7c4a26), -.4, .35, -.38, p); box(.45, .4, .04, mat(0x93c5fd, { metalness: .4 }), .4, .72, -.38, p); }
      else { sil(.08, .12, 1.1, mat(0x6b4426), 0, .55, 0, p); for (let d = 0; d < 3; d++) bola(.45 - d * .08, mat([0x2f7d3a, 0x3f9142, 0x4d8b31][(i + d) % 3]), (d - 1) * .28 * kiri, 1.3 + d * .22, 0, p); }
      g.add(p); geser.push(p);
    }
    for (let i = 0; i < 6; i++) { const p = new T.Group(); p.position.set(-30 + i * 10, 0, 2.55); sil(.04, .05, 2.4, mat(0x475569, { metalness: .7 }), 0, 1.2, 0, p); box(.5, .05, .08, mat(0x475569), 0, 2.4, -.2, p); bola(.09, mat(0xfef3c7, { emissive: 0xfde68a, emissiveIntensity: 1 }), .2, 2.34, -.2, p); g.add(p); geser.push(p); }
    g.userData.geser = geser; g.visible = false; return g;
  }

  async function perjalanan(tujuan, jenis, bareng) {
    const g = area.jalan ||= bangunJalan(); g.visible = true; g.userData.terang();
    const k = jenis === 'mobil' || jenis === 'jemput' ? mobil(jenis === 'mobil' ? 0xdc2626 : 0x2563eb) : motor(jenis === 'rajek' ? 0x16a34a : 0x1d4ed8);
    k.position.set(0, 0, .7); g.add(k); k.updateWorldMatrix(true, false);
    const X = PUSAT.jalan, supir = jenis === 'rajek' || jenis === 'jemput';
    Room3D.pindah({ minX: X - 3, maxX: X + 3, minZ: -1, maxZ: 2 }, { x: X, z: .7 }, -Math.PI / 2);
    let pengemudi = null, i = 0;
    if (supir) { pengemudi = orangBaru(k, jenis === 'rajek' ? 'm1' : 'f4'); const s = k.userData.kursi[0]; pengemudi.g.position.set(s.x, s.y, s.z); pengemudi.g.rotation.y = Math.PI / 2; pengemudi.main('sit'); i = 1; }
    const a = kursi(k, i); Room3D.bangku(a.x, a.y, a.z, hadapDepan(k));
    if (bareng && i + 1 < k.userData.kursi.length) { const b = kursi(k, i + 1); Room3D.kakakDi({ ...b, yaw: hadapDepan(k), anim: 'sit' }); } else Room3D.kakakDi({ sembunyi: true });
    Room3D.sorot([X + 3.4, 2.1, 4.2], [X, .9, .4]);
    let helmnya = []; const pasangHelm = setTimeout(() => { if (jenis === 'motor' || jenis === 'rajek') { const d = Room3D.duo(); helmnya = [d.actor && helm(d.actor, 0x16a34a), pengemudi && helm(pengemudi, 0x15803d), bareng && i + 1 < 2 && d.tutorActor && helm(d.tutorActor, 0x1d4ed8)].filter(Boolean); } }, 900);
    let lewati = false; const tombol = tombolBar([['fa-forward', 'Lewati perjalanan', () => { lewati = true; }]], `Menuju ${tujuan === 'pantai' ? 'pantai' : tujuan === 'kafe' ? 'kafe' : 'rumah'}…`);
    const teks = { rajek: 'Driver Rajek: Siap, pegangan ya. Kita jalan santai.', jemput: 'Temanmu: Akhirnya keluar juga! Yuk, cari angin.', motor: 'Motor jalan. Helm sudah terpasang.', mobil: 'Mobil jalan. Jendela terbuka, anginnya enak.' }; kata(teks[jenis]);
    let lalu = performance.now(); const mulai = lalu;
    while (performance.now() - mulai < 11000 && !lewati) {
      await tunggu(30);
      const kini = performance.now(), d = (kini - lalu) / 1000 * 5.5; lalu = kini;
      g.userData.geser.forEach(o => { o.position.x -= d; if (o.position.x < -30) o.position.x += 60; });
      putarRoda(k, d); k.position.y = Math.sin(kini / 90) * .008;
    }
    clearTimeout(pasangHelm); tombol.remove(); helmnya.forEach(h => h.parent?.remove(h));
    return () => { g.visible = false; g.remove(k); };
  }

  /* ----- pantai ----- */
  function bangunPantai() {
    const g = new T.Group(); g.position.x = PUSAT.pantai; scene.add(g);
    langit(g, 34, '#38bdf8', '#fde7c3'); lampuLuar(g);
    const pasir = tekstur(bintik('#e9d3a1', ['#d9bd84', '#f4e3bb', '#c9a96e', '#fff4d6'], 5000), 10, 6);
    const darat = new T.Mesh(new T.PlaneGeometry(60, 30), mat(0xffffff, { map: pasir, roughness: 1 })); darat.rotation.x = -Math.PI / 2; darat.position.set(0, 0, 11); darat.userData.floor = true; g.add(darat);
    const geo = new T.PlaneGeometry(60, 24, 90, 48); geo.rotateX(-Math.PI / 2);
    const air = new T.Mesh(geo, mat(0x0ea5e9, { transparent: true, opacity: .86, roughness: .12, metalness: .35 })); air.position.set(0, .03, -16); air.raycast = () => {}; g.add(air);
    const buih = []; const busaT = tekstur((c, s) => { c.clearRect(0, 0, s, s); for (let i = 0; i < 700; i++) { const x = Math.random() * s, y = s / 2 + Math.sin(x / 19) * 22 + (Math.random() - .5) * 38; c.fillStyle = `rgba(255,255,255,${.25 + Math.random() * .7})`; c.beginPath(); c.arc(x, y, 1 + Math.random() * 4, 0, 7); c.fill(); } }, 5, 1);
    for (let i = 0; i < 3; i++) { const b = new T.Mesh(new T.PlaneGeometry(50, 1.1), new T.MeshBasicMaterial({ map: busaT, transparent: true, depthWrite: false })); b.rotation.x = -Math.PI / 2; b.raycast = () => {}; g.add(b); buih.push(b); }
    const batang = mat(0x8b6b45, { map: tekstur((c, s) => { c.fillStyle = '#9a7650'; c.fillRect(0, 0, s, s); c.fillStyle = 'rgba(60,35,10,.55)'; for (let y = 0; y < s; y += 24) c.fillRect(0, y, s, 7); }, 1, 3) }), daun = mat(0x15803d, { side: T.DoubleSide, roughness: .8 });
    const daunDaun = [];
    for (const [x, z, miring] of [[-8.6, -.4, .18], [7.6, -.4, -.2], [-11, 4, .12], [10.4, 4.4, -.14]]) {
      const p = new T.Group(); p.position.set(x, 0, z); g.add(p); let px = 0, py = 0;
      for (let i = 0; i < 7; i++) { const s = sil(.12 - i * .007, .14 - i * .007, .48, batang, px, py + .24, 0, p, 10); s.rotation.z = -miring * (i / 4); px += Math.sin(miring * (i / 4)) * .46; py += .45; }
      const mahkota = new T.Group(); mahkota.position.set(px, py + .05, 0); p.add(mahkota); daunDaun.push(mahkota);
      for (let i = 0; i < 9; i++) { const bentuk = new T.PlaneGeometry(1.7, .42, 8, 1); const v = bentuk.attributes.position; for (let n = 0; n < v.count; n++) { const u = (v.getX(n) + .85) / 1.7; v.setXYZ(n, v.getX(n) + .85, -u * u * .7 + .1 * Math.sin(u * 3), v.getY(n) * (1 - u * .85) * (n % 2 ? 1 : .8)); } bentuk.computeVertexNormals(); const d = new T.Mesh(bentuk, daun); d.rotation.y = i * .7; d.castShadow = true; mahkota.add(d); }
      for (let i = 0; i < 3; i++) bola(.12, mat(0x65a30d), Math.cos(i * 2.1) * .16, -.12, Math.sin(i * 2.1) * .16, mahkota);
    }
    for (const [x, warna] of [[-3.6, 0xef4444], [-.4, 0x2563eb], [3.0, 0xfacc15]]) {
      const p = new T.Group(); p.position.set(x, 0, 1.4); g.add(p);
      sil(.03, .03, 2.0, mat(0xe2e8f0, { metalness: .6 }), .6, 1.0, 0, p);
      for (let i = 0; i < 10; i++) { const s = new T.Mesh(new T.ConeGeometry(1.15, .42, 4, 1, true, i * Math.PI / 5, Math.PI / 5), mat(i % 2 ? warna : 0xf8fafc, { side: T.DoubleSide })); s.position.set(.6, 2.1, 0); s.castShadow = true; p.add(s); }
      box(.62, .06, 1.25, mat(0xffffff, { map: tekstur(papan('#b98a55')) }), -.15, .3, .15, p); const sandar = box(.62, .06, .55, mat(0xf8fafc), -.15, .5, -.66, p); sandar.rotation.x = .7;
      box(.5, .03, .9, mat(warna, { roughness: 1 }), -.15, .345, .2, p); for (const a of [-.42, .12]) for (const b of [-.4, .7]) box(.05, .28, .05, mat(0x8b5e3c), a, .14, b, p);
    }
    const warung = new T.Group(); warung.position.set(6.2, 0, 3.2); g.add(warung);
    box(1.7, .9, .7, mat(0xffffff, { map: tekstur(papan('#a9713f'), 2, 1) }), 0, .45, 0, warung); for (const x of [-.8, .8]) sil(.05, .05, 2.1, mat(0x8b5e3c), x, 1.05, -.2, warung); const at = box(2.1, .1, 1.2, mat(0xd9a441, { map: tekstur(bintik('#d9a441', ['#b7832a', '#f0c060'], 900, 5)) }), 0, 2.12, 0, warung); at.rotation.x = .14;
    for (let i = 0; i < 4; i++) { bola(.13, mat(0x84cc16), -.55 + i * .36, 1.02, 0, warung); sil(.006, .006, .16, mat(0xef4444), -.52 + i * .36, 1.18, 0, warung).rotation.z = -.3; }
    const batu = mat(0x9ca3af, { roughness: .95, flatShading: true });
    for (let i = 0; i < 160; i++) { const b = new T.Mesh(new T.DodecahedronGeometry(.025 + (i % 7 === 0 ? .08 : (i % 3) * .012), 0), batu); const x = ((i * 37) % 180) / 10 - 9; b.position.set(x, .02, -3.4 + ((i * 53) % 23) / 10 + (i % 11 === 0 ? 6 : 0)); b.rotation.set(i, i * 2, i * 3); b.castShadow = true; g.add(b); }
    for (let i = 0; i < 5; i++) { const b = new T.Mesh(new T.DodecahedronGeometry(.5 + (i % 3) * .22, 1), batu); b.position.set(-10.5 - (i % 2) * .7, .18, -3.5 + i * .9); b.scale.y = .65; b.rotation.y = i; g.add(b); }
    const istana = new T.Group(); istana.position.set(1.4, 0, -1.4); g.add(istana);
    const lubang = new T.Group(); lubang.position.set(-1.8, 0, -1.2); g.add(lubang);
    const parkir = motor(0x1d4ed8); parkir.position.set(-7.4, 0, 4.6); g.add(parkir);
    const jalanOrang = [];
    for (let i = 0; i < 5; i++) { const o = orangBaru(g, TAMPANG[i]); o.fase = i * 7.3; o.lajur = [-2.4, 3.4, 4.6, -.9, 5.3][i]; jalanOrang.push(o); }
    g.userData = { ...g.userData, air, buih, daunDaun, istana, lubang, jalanOrang, pasir: mat(0xd9bd84, { map: pasir, roughness: 1 }) };
    g.visible = false; return g;
  }
  function tickPantai(g, t, dt) {
    const d = g.userData, p = d.air.geometry.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), tepi = Math.max(0, (z + 6) / 18); p.setY(i, Math.sin(x * .55 + t * 1.3) * .07 + Math.sin(z * 1.15 + t * 2.2 + Math.sin(x * .2)) * (.09 + .16 * (1 - Math.abs(z - 4) / 20)) * (1 - tepi * .9)); }
    p.needsUpdate = true; d.air.geometry.computeVertexNormals();
    d.buih.forEach((b, i) => { const u = (t * .16 + i / 3) % 1; b.position.set(Math.sin(t * .3 + i) * .6, .06 + .12 * Math.sin(u * Math.PI) * (1 - u), -7.2 + halus(u) * 3.8); b.material.opacity = u < .75 ? Math.min(1, u * 4) : (1 - u) * 4; });
    d.daunDaun.forEach((m, i) => { m.rotation.z = Math.sin(t * .9 + i * 2) * .06; m.rotation.x = Math.cos(t * .7 + i) * .04; });
    // pengunjung datang, bersantai sebentar, lalu pergi
    d.jalanOrang.forEach(o => {
      const u = ((t + o.fase) % 36) / 36, x = u < .3 ? lerp(-13, o.fase % 9 - 4.5, u / .3) : u < .65 ? o.fase % 9 - 4.5 : lerp(o.fase % 9 - 4.5, 13, (u - .65) / .35), diam = u >= .3 && u < .65;
      o.g.position.set(x, 0, o.lajur); o.g.rotation.y = diam ? Math.PI : Math.PI / 2; const mau = diam ? 'idle' : 'walk'; if (o.kini !== mau) { o.kini = mau; o.main(mau, 1.1); }
    });
  }

  /* ----- kafe ----- */
  function bangunKafe() {
    const g = new T.Group(); g.position.x = PUSAT.kafe; scene.add(g);
    langit(g, 30, '#93c5fd', '#fcd9b6'); lampuLuar(g);
    const lantai = new T.Mesh(new T.PlaneGeometry(13, 10), mat(0xffffff, { map: tekstur(papan('#b07d4c'), 4, 3), roughness: .5 })); lantai.rotation.x = -Math.PI / 2; lantai.position.set(0, 0, .8); lantai.userData.floor = true; g.add(lantai);
    const tanah = new T.Mesh(new T.CircleGeometry(29, 40), mat(0xffffff, { map: tekstur(bintik('#7a9a58', ['#5f8041', '#94b36c'], 2400), 14, 14), roughness: 1 })); tanah.rotation.x = -Math.PI / 2; tanah.position.y = -.04; g.add(tanah);
    const tb = mat(0xffffff, { map: tekstur(bata, 4, 1.4), roughness: .9 }); box(13, 3.2, .2, tb, 0, 1.6, -4.1, g); for (const x of [-6.5, 6.5]) box(.2, 3.2, 5, tb, x, 1.6, -1.6, g);
    for (const x of [-4.2, 4.2]) { box(2.2, 1.5, .06, mat(0xbae6fd, { metalness: .5, roughness: .08, emissive: 0x334155 }), x, 1.85, -3.97, g); box(2.34, .08, .1, mat(0x3f2a14), x, 1.06, -3.95, g); box(.06, 1.5, .08, mat(0x3f2a14), x, 1.85, -3.94, g); }
    const plang = (teks, w, h, latar, warna, x, y, z) => { const t = tekstur((c, s) => { c.fillStyle = latar; c.fillRect(0, 0, s, s); c.fillStyle = warna; c.textAlign = 'center'; c.textBaseline = 'middle'; const baris = teks.split('\n'); c.font = `800 ${baris.length > 1 ? 26 : 34}px system-ui`; c.save(); c.translate(s / 2, s / 2); c.scale(Math.min(1, h / w * 1.6), Math.min(1.9, w / h)); baris.forEach((b, i) => c.fillText(b, 0, (i - (baris.length - 1) / 2) * 34)); c.restore(); }); const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, toneMapped: false })); m.position.set(x, y, z); g.add(m); };
    plang('KOPI EVERMORE', 2.6, .5, '#3b2607', '#ffe9a3', 0, 2.75, -3.96); plang('Kopi susu  15k\nEs cokelat  18k\nRoti bakar  12k', 1.5, 1.0, '#1f2937', '#f8fafc', 0, 1.9, -3.96);
    box(3.6, 1.05, .7, mat(0xffffff, { map: tekstur(papan('#6b4426'), 3, 1) }), 0, .52, -2.7, g); box(3.75, .07, .82, mat(0xe7e5e4, { roughness: .2, metalness: .2 }), 0, 1.08, -2.7, g);
    box(.5, .42, .4, mat(0x9ca3af, { metalness: .85, roughness: .25 }), 1.2, 1.33, -2.75, g); for (let i = 0; i < 6; i++) sil(.055, .045, .11, mat(0xf8fafc), -1.5 + i * .18, 1.17, -2.6, g);
    for (let i = 0; i < 5; i++) { sil(.1, .1, .05, mat(0xc2803c), -.2 + (i % 3) * .16, 1.14 + (i > 2 ? .05 : 0), -2.55, g); }
    const barista = orangBaru(g, 'f2'); barista.g.position.set(-.4, 0, -3.35);
    const meja = (x, z) => { sil(.42, .42, .05, mat(0xffffff, { map: tekstur(papan('#a9713f')) }), x, .74, z, g, 28); sil(.04, .04, .72, mat(0x1f2937, { metalness: .7 }), x, .37, z, g); sil(.24, .26, .03, mat(0x1f2937, { metalness: .7 }), x, .02, z, g); for (const s of [-1, 1]) { box(.46, .06, .46, mat(0x8b5e3c), x + s * .72, .44, z, g); box(.06, .52, .46, mat(0x8b5e3c), x + s * .95, .72, z, g); for (const a of [-.18, .18]) for (const b of [-.18, .18]) sil(.02, .02, .43, mat(0x1f2937, { metalness: .7 }), x + s * .72 + a, .21, z + b, g, 8); } };
    meja(-3.4, .2); meja(0, .9); meja(3.4, .2); meja(-2.6, 3.1);
    for (const x of [-3.4, 0, 3.4]) { sil(.006, .006, .9, mat(0x111827), x, 2.85, .4, g, 6); sil(.06, .22, .2, mat(0x111827), x, 2.35, .4, g); bola(.08, mat(0xfef3c7, { emissive: 0xfde68a, emissiveIntensity: 1.6 }), x, 2.24, .4, g); }
    for (const [x, z] of [[-5.9, -3.4], [5.9, -3.4], [5.9, 1.2], [-5.9, 1.2]]) { sil(.24, .18, .46, mat(0xc2410c), x, .23, z, g); for (let i = 0; i < 16; i++) bola(.14, mat(i % 2 ? 0x2f855a : 0x166534), x + Math.cos(i * 2.4) * .2, .6 + (i % 5) * .13, z + Math.sin(i * 2.4) * .2, g); }
    const gelas = new T.Group(); gelas.position.set(.18, .77, .9); sil(.05, .04, .13, mat(0xe0f2fe, { transparent: true, opacity: .4 }), 0, .065, 0, gelas); const isi = sil(.044, .036, .1, mat(0x8a6a52), 0, .055, 0, gelas); gelas.visible = false; g.add(gelas);
    const tamu = [];
    for (let i = 0; i < 3; i++) { const o = orangBaru(g, TAMPANG[[2, 5, 4][i]]); o.fase = i * 13; o.kursi = [[-2.68, .2, -1], [4.12, .2, -1], [-3.32, 3.1, 1]][i]; tamu.push(o); }
    g.userData = { ...g.userData, barista, tamu, gelas, isi }; g.visible = false; return g;
  }
  function tickKafe(g, t) {
    const d = g.userData; d.barista.g.position.x = Math.sin(t * .35) * 1.2; const b = Math.abs(Math.cos(t * .35)) > .4 ? 'walk' : 'idle'; if (d.barista.kini !== b) { d.barista.kini = b; d.barista.main(b, .7); } d.barista.g.rotation.y = b === 'walk' ? (Math.cos(t * .35) > 0 ? Math.PI / 2 : -Math.PI / 2) : 0;
    // tamu masuk, duduk minum, lalu pulang
    d.tamu.forEach(o => {
      const u = ((t + o.fase) % 40) / 40, [x, z, s] = o.kursi, pintu = [0, 5.4];
      const duduk = u >= .18 && u < .8, w = u < .18 ? u / .18 : (u - .8) / .2;
      if (duduk) { o.g.position.set(x, -.04, z); o.g.rotation.y = -s * -Math.PI / 2 * -1; o.g.rotation.y = s > 0 ? -Math.PI / 2 : Math.PI / 2; o.g.rotation.y = x > (x + s * -.72) ? -Math.PI / 2 : Math.PI / 2; }
      else { const a = u < .18 ? pintu : [x, z], k = u < .18 ? [x, z] : pintu; o.g.position.set(lerp(a[0], k[0], w), 0, lerp(a[1], k[1], w)); o.g.rotation.y = Math.atan2(k[0] - a[0], k[1] - a[1]); }
      o.g.visible = !(u > .98 || u < .005); const mau = duduk ? 'sit' : 'walk'; if (o.kini !== mau) { o.kini = mau; o.main(mau, 1.1); }
    });
  }

  /* ----- tombol kegiatan di tempat tujuan ----- */
  function tombolBar(daftar, judul) {
    const d = document.createElement('div'); d.className = 'pergiBar';
    d.innerHTML = `<b>${esc(judul)}</b><div>${daftar.map(([i, t], n) => `<button data-n="${n}"><i class="fa-solid ${i}"></i> ${esc(t)}</button>`).join('')}</div>`;
    d.querySelectorAll('button').forEach(b => b.onclick = () => { window.beep?.('click'); daftar[+b.dataset.n][2](); });
    document.body.append(d); return d;
  }
  // layar tegak perlu kamera sedikit lebih jauh
  const sorot = (p, l) => { const s = innerWidth < innerHeight ? 1.55 : 1; Room3D.sorot(p.map((v, i) => l[i] + (v - l[i]) * s), l); };
  const segar = (energi, fokus) => { P.energy = Math.min(100, P.energy + energi); P.focus = Math.min(100, P.focus + fokus); save(); window.hud?.(); };
  let kegiatan = false;
  async function santai(x, y, z, yaw, lihat, bareng, kalimat, energi, fokus, kx) {
    if (kegiatan) return; kegiatan = true;
    try {
      await jalanKe(x + .1, z + .9, 7000); Room3D.bangku(x, y, z, yaw); if (bareng) Room3D.kakakDi({ ...kx, anim: 'sit' });
      sorot(lihat[0], lihat[1]); kata(kalimat); segar(energi, fokus);
    } finally { kegiatan = false; }
  }
  let istanaTahap = 0, lubangTahap = 0;
  async function pasirMain(jenis) {
    if (kegiatan) return; kegiatan = true;
    const g = area.pantai, d = g.userData, X = PUSAT.pantai;
    try {
      const t = jenis === 'lubang' ? d.lubang : d.istana;
      await jalanKe(X + t.position.x, t.position.z + .75, 8000); Room3D.hadap(X + t.position.x, t.position.z); Room3D.sorot([X + t.position.x + 1.5, 1.5, t.position.z + 2], [X + t.position.x, .25, t.position.z]);
      Room3D.duo().actor && (Room3D.duo().actor.crouch = true); await tunggu(1500);
      if (jenis === 'lubang') {
        lubangTahap++; t.clear(); const dalam = Math.min(3, lubangTahap);
        const l = new T.Mesh(new T.CircleGeometry(.18 + dalam * .07, 24), mat(dalam > 2 ? 0x6b5a3a : 0x9c8255, { roughness: 1 })); l.rotation.x = -Math.PI / 2; l.position.y = .012; t.add(l);
        const bibir = new T.Mesh(new T.TorusGeometry(.19 + dalam * .07, .035 + dalam * .014, 8, 24), d.pasir); bibir.rotation.x = Math.PI / 2; bibir.position.y = .02; t.add(bibir);
        if (dalam > 2) { const a = new T.Mesh(new T.CircleGeometry(.2, 20), mat(0x38bdf8, { transparent: true, opacity: .7, roughness: .05 })); a.rotation.x = -Math.PI / 2; a.position.y = .016; t.add(a); }
        kata(dalam > 2 ? 'Sampai keluar air laut!' : 'Lubangnya makin dalam.');
      } else {
        if (jenis === 'perbaiki') { t.scale.y = 1; t.rotation.z = 0; kata('Istananya sudah tegak lagi.'); }
        else {
          istanaTahap = Math.min(5, istanaTahap + 1); t.scale.y = 1;
          const tambah = [() => box(.9, .16, .9, d.pasir, 0, .08, 0, t), () => { for (const [x, z] of [[-.36, -.36], [.36, -.36], [-.36, .36], [.36, .36]]) { sil(.13, .15, .36, d.pasir, x, .34, z, t); const k = new T.Mesh(new T.ConeGeometry(.15, .18, 14), d.pasir); k.position.set(x, .61, z); t.add(k); } }, () => { box(.42, .34, .42, d.pasir, 0, .33, 0, t); box(.14, .2, .02, mat(0x6b5a3a), 0, .26, .22, t); }, () => { sil(.14, .17, .34, d.pasir, 0, .67, 0, t); const k = new T.Mesh(new T.ConeGeometry(.2, .26, 16), d.pasir); k.position.set(0, .97, 0); t.add(k); }, () => { sil(.008, .008, .3, mat(0x8b5e3c), 0, 1.24, 0, t, 6); box(.18, .11, .01, mat(0xef4444), .09, 1.33, 0, t); for (let i = 0; i < 12; i++) bola(.025, mat(0xf8fafc), Math.cos(i * .52) * .56, .03, Math.sin(i * .52) * .56, t); }];
          tambah[istanaTahap - 1]?.(); kata(istanaTahap >= 5 ? 'Istana pasirmu jadi. Benderanya berkibar!' : `Istana pasir ${istanaTahap}/5.`);
        }
      }
      await tunggu(900); if (Room3D.duo().actor) Room3D.duo().actor.crouch = false; segar(2, 4); Room3D.sorot(null);
    } finally { kegiatan = false; }
  }
  function menuPantai(bareng) {
    const X = PUSAT.pantai;
    return [
      ['fa-umbrella-beach', 'Bersantai di kursi pantai', () => santai(X - .55, -.15, 1.55, Math.PI, [[X + 1.8, 1.8, 4.4], [X - .4, .7, -1]], bareng, 'Rebah santai di bawah payung, dengar ombak.', 14, 10, { x: X + 2.85, y: -.15, z: 1.55, yaw: Math.PI })],
      ['fa-glass-water', 'Es kelapa muda', async () => { await jalanKe(X + 5.3, 3.9, 9000); Room3D.hadap(X + 6.2, 3.2); Room3D.gaya('tunjuk', 1.5); await tunggu(1600); Room3D.gaya('cuci', 2); window.Suara?.seruput(); if ((P.money || 0) >= 10000) { P.money -= 10000; segar(12, 8); kata('Kelapa mudanya segar banget. (-Rp10.000)'); } else kata('Penjual: Kali ini gratis, deh.'); }],
      ['fa-chess-rook', 'Bangun istana pasir', () => pasirMain('istana')],
      ['fa-wrench', 'Perbaiki istana', () => pasirMain('perbaiki')],
      ['fa-circle-down', 'Gali lubang', () => pasirMain('lubang')],
      ['fa-water', 'Main air di tepi', async () => { await jalanKe(X + .5, -3.2, 9000); Room3D.hadap(X + .5, -8); Room3D.gaya('hore', 4); window.Kamar3?.bunyiAir(3, .12); kata('Ombak kena kaki. Dingin!'); segar(5, 6); }]
    ];
  }
  function menuKafe(bareng) {
    const X = PUSAT.kafe, g = area.kafe;
    const pesan = async (apa, harga, warna) => {
      if (kegiatan) return;
      if ((P.money || 0) < harga) return window.toast?.('Saldo RAIE belum cukup.', true);
      kegiatan = true;
      try {
        await jalanKe(X, -1.7, 9000); Room3D.hadap(X, -3.3); kata('Barista: Siap, duduk dulu saja. Nanti diantar.'); await tunggu(1800);
        P.money -= harga; await jalanKe(X - .72, 1.7, 7000); Room3D.bangku(X - .72, -.04, .9, -Math.PI / 2); if (bareng) Room3D.kakakDi({ x: X + .72, y: -.04, z: .9, yaw: Math.PI / 2, anim: 'sit' });
        sorot([X + .3, 1.9, 3.3], [X, .85, .9]); const gl = g.userData.gelas; g.userData.isi.material.color.set(warna); gl.position.set(-.2, .77, .9); gl.visible = true;
        await tunggu(1200);
        for (let n = 3; n > 0; n--) { await animasi(2.2, u => { const v = halus(Math.min(1, Math.sin(Math.PI * u) * 1.4)); gl.position.set(lerp(-.2, -.56, v), lerp(.77, 1.0, v), .9); gl.rotation.z = v * .45; }); g.userData.isi.scale.y = (n - 1) / 3 + .05; window.Suara?.seruput(); segar(4, 4); }
        kata(`${apa} habis. Santai dulu sebelum pulang.`); g.userData.isi.scale.y = 1; gl.visible = false;
      } finally { kegiatan = false; }
    };
    return [
      ['fa-mug-hot', 'Kopi susu (15k)', () => pesan('Kopi susu', 15000, 0x8a6a52)],
      ['fa-glass-water', 'Es cokelat (18k)', () => pesan('Es cokelat', 18000, 0x5b3a22)],
      ['fa-couch', 'Duduk bersandar', () => santai(X - 4.12, -.04, .2, -Math.PI / 2, [[X - 2, 1.8, 2.8], [X - 3.4, .9, .2]], bareng, 'Bersandar, dengar suara kafe. Kerjaan bisa nanti.', 10, 8, { x: X - 2.68, y: -.04, z: .2, yaw: Math.PI / 2 })],
      ...(bareng ? [['fa-comments', `Ngobrol dengan ${nama()}`, () => window.Obrolan?.topik()]] : [])
    ];
  }

  /* ----- berangkat dan pulang ----- */
  const BATAS = { pantai: X => ({ minX: X - 9.5, maxX: X + 9.5, minZ: -3.4, maxZ: 6 }), kafe: X => ({ minX: X - 6, maxX: X + 6, minZ: -1.9, maxZ: 4.6 }) };
  function putarTempat() {
    cancelAnimationFrame(raf); let lalu = performance.now();
    const loop = () => { if (!tempat) return; raf = requestAnimationFrame(loop); const kini = performance.now(), g = area[tempat]; if (g?.visible) (tempat === 'pantai' ? tickPantai : tickKafe)(g, kini / 1000, (kini - lalu) / 1000); lalu = kini; };
    loop();
  }
  async function berangkat(tujuan, jenis, bareng) {
    if (sibuk || tempat) return;
    if (jenis === 'rajek') { if ((P.money || 0) < 12000) return window.toast?.('Saldo RAIE belum cukup untuk Rajek.', true); }
    sibuk = true; rute = { tujuan, jenis, bareng };
    try {
      if (!window.Kamar3.diTeras()) { window.Kamar3.keTeras(true); await tunggu(1200); }
      const X = -30, teras = window.Kamar3.teras(), mobilan = jenis === 'mobil' || jenis === 'jemput';
      const k = mobilan ? mobil(jenis === 'mobil' ? 0xdc2626 : 0x2563eb) : motor(jenis === 'rajek' ? 0x16a34a : 0x1d4ed8);
      let supir = null, i = 0;
      teras.add(k); window.Rumahku?.gerbang(true);
      if (jenis === 'rajek' || jenis === 'jemput') {
        kata(jenis === 'rajek' ? 'Pesanan Rajek diterima. Driver menuju rumahmu.' : 'Temanmu: Aku sudah di jalan, tunggu di depan ya!');
        supir = orangBaru(k, jenis === 'rajek' ? 'm1' : 'f4'); const s = k.userData.kursi[0]; supir.g.position.set(s.x, s.y, s.z); supir.g.rotation.y = Math.PI / 2; supir.main('sit'); i = 1;
        k.position.set(-13, 0, 8.3); await jalanKe(X, 5.4);
        let lx = -13; await animasi(3.6, u => { const x = lerp(-13, 0, halus(u)); putarRoda(k, x - lx); lx = x; k.position.x = x; }); window.beep?.('click');
        await jalanKe(X - .3, 6.3, 5000);
      } else {
        k.position.set(mobilan ? -4.6 : 3.4, 0, 4.4); k.rotation.y = -Math.PI / 2;
        kata(mobilan ? 'Ke mobil dulu.' : 'Ambil motor dulu.'); await jalanKe(X + k.position.x + (mobilan ? 1 : -.8), 4.4);
      }
      const a = kursi(k, i); Room3D.bangku(a.x, a.y, a.z, hadapDepan(k));
      const ada = bareng && i + 1 < k.userData.kursi.length;
      if (ada) Room3D.kakakDi({ ...kursi(k, i + 1), yaw: hadapDepan(k), anim: 'sit' });
      const ikut = () => { const p = kursi(k, i); Room3D.geserBangku(p.x, p.y, p.z, hadapDepan(k)); if (ada) Room3D.kakakDi({ ...kursi(k, i + 1), yaw: hadapDepan(k), anim: 'sit' }); };
      await tunggu(900); window.beep?.('door');
      if (supir) { let lx = 0; await animasi(3.2, u => { const x = lerp(0, 13, u * u); putarRoda(k, x - lx); lx = x; k.position.x = x; ikut(); }); }
      else {
        // keluar halaman lewat gerbang lalu belok ke jalan
        const jalur = new T.CatmullRomCurve3([[k.position.x, 4.4], [k.position.x * .55, 5.0], [0, 5.9], [0, 7.3], [1.6, 8.3], [12, 8.3]].map(([x, z]) => new T.Vector3(x, 0, z)));
        let lalu = 0; await animasi(5.2, u => { const s = halus(u), p = jalur.getPointAt(s), arah = jalur.getTangentAt(s); k.position.copy(p); k.rotation.y = Math.atan2(-arah.z, arah.x); putarRoda(k, (s - lalu) * jalur.getLength()); lalu = s; ikut(); });
      }
      if (jenis === 'rajek') { P.money -= 12000; save(); window.hud?.(); }
      let beresJalan;
      await gelap(() => { teras.remove(k); window.Rumahku?.gerbang(false); window.Kamar3.sembunyikanTeras(true); document.body.classList.add('pergi'); });
      beresJalan = await perjalanan(tujuan, jenis, bareng);
      await tiba(tujuan, bareng, beresJalan);
    } finally { sibuk = false; }
  }
  async function tiba(tujuan, bareng, beresJalan) {
    const g = area[tujuan] ||= tujuan === 'pantai' ? bangunPantai() : bangunKafe(), X = PUSAT[tujuan];
    await gelap(() => {
      beresJalan(); g.visible = true; g.userData.terang(); tempat = tujuan;
      Room3D.pindah(BATAS[tujuan](X), { x: X - (tujuan === 'pantai' ? 5.5 : 0), z: tujuan === 'pantai' ? 4.2 : 3.9 }, 0);
      Room3D.kakakDi(bareng ? { ikut: true } : { sembunyi: true }); Room3D.sorot(null); putarTempat();
    });
    kata(tujuan === 'pantai' ? 'Sampai di Pantai Evermore. Ombaknya lagi bagus.' : 'Sampai di Kopi Evermore. Wangi kopinya terasa.');
    bar?.remove(); bar = tombolBar([...(tujuan === 'pantai' ? menuPantai(bareng) : menuKafe(bareng)), ['fa-person-walking', 'Berdiri', () => { Room3D.sorot(null); Room3D.berdiri(); if (bareng) Room3D.kakakDi({ ikut: true }); }], ['fa-house', 'Pulang', pulang]], tujuan === 'pantai' ? 'Pantai Evermore' : 'Kopi Evermore');
    P.jalan2 = (P.jalan2 || 0) + 1; save();
  }
  async function pulang() {
    if (sibuk || !tempat || kegiatan) return;
    sibuk = true; const { jenis, bareng } = rute, asal = tempat;
    try {
      bar?.remove(); bar = null; kata('Waktunya pulang.');
      let beresJalan;
      await gelap(() => { area[asal].visible = false; tempat = ''; });
      beresJalan = await perjalanan('rumah', jenis, bareng);
      const teras = window.Kamar3.teras();
      await gelap(() => { beresJalan(); window.Kamar3.sembunyikanTeras(false); document.body.classList.remove('pergi'); Room3D.sorot(null); window.Kamar3.batasTeras({ x: -30, z: 6.0 }, 0); Room3D.kakakDi(bareng ? { ikut: true } : null); });
      window.Rumahku?.gerbang(true); await tunggu(900);
      await jalanKe(-30, 3.0, 8000); window.Rumahku?.gerbang(false); Room3D.kakakDi(null);
      kata('Sampai rumah lagi. Segar!'); segar(8, 12);
    } finally { sibuk = false; }
  }

  function menu() {
    if (tempat) return window.toast?.('Kamu sedang di luar. Pilih Pulang dulu.');
    if (sibuk) return;
    const pilih = (j, d) => window.Bareng.menu(j, d);
    pilih('Mau ke mana?', [['fa-person-running', 'Joging / jalan komplek', () => pilih('Olahraga sama siapa?', [['fa-people-arrows', `Ajak ${nama()}`, () => window.Komplek.pergi(true)], ['fa-person', 'Sendiri', () => window.Komplek.pergi(false)]])], ['fa-umbrella-beach', 'Pantai', () => naik('pantai')], ['fa-mug-saucer', 'Kafe', () => naik('kafe')], ['fa-road-barrier', 'Buka / tutup gerbang', () => window.Rumahku?.gerbang()]]);
    function naik(t) { pilih('Naik apa?', [['fa-motorcycle', 'Motor sendiri', () => teman(t, 'motor')], ['fa-car', 'Mobil sendiri', () => teman(t, 'mobil')], ['fa-helmet-safety', 'Rajek (Rp12.000)', () => teman(t, 'rajek')], ['fa-user-group', 'Dijemput teman', () => teman(t, 'jemput')]]); }
    function teman(t, j) { if (j === 'rajek') return void berangkat(t, j, false); pilih('Pergi sama siapa?', [['fa-people-arrows', `Ajak ${nama()}`, () => berangkat(t, j, true)], ['fa-person', 'Sendiri', () => berangkat(t, j, false)]]); }
  }

  return {
    build(t, s) { T = t; scene = s; tempat = ''; sibuk = kegiatan = false; bar?.remove(); bar = null; for (const k in area) delete area[k]; document.body.classList.remove('pergi'); istanaTahap = lubangTahap = 0; },
    menu, berangkat, pulang, motor: (c) => motor(c), mobil: (c) => mobil(c), aktif: () => tempat, sibuk: () => sibuk
  };
})();
