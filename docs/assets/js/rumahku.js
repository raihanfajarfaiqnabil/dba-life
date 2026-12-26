/* Detail rumah: saklar dinding bertombol, lampu RGB di tepi plafon, kabel komputer,
   halaman berpagar dengan gerbang, kotak paket di teras, dan ganti baju Kakak. */
window.Rumahku = (() => {
  let T, saklar = [], strip, lampuRGB = [], kotak, isiKotak, tutupKotak, buka = 0, bukaSampai = 0, daunGerbang = [], gerbangBuka = false, sudutGerbang = 0;
  const WARNA = [['Mati', null], ['Pelangi', 'pelangi'], ['Biru', 0x38bdf8], ['Ungu', 0xa855f7], ['Merah', 0xef4444], ['Hijau', 0x22c55e], ['Pink', 0xf472b6], ['Kuning hangat', 0xfbbf24], ['Putih', 0xffffff]];
  const mode = () => P.strip ?? 1;
  const nama = () => window.Kakak?.pilih().nama || 'Kak Dini';
  const box = (w, h, d, m, x, y, z, g) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); g.add(o); return o; };
  const std = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: .5, ...o });
  function tulisan(teks, w, h, latar, warna, px) {
    const c = document.createElement('canvas'); c.width = 256; c.height = Math.round(256 * h / w); const g = c.getContext('2d');
    g.fillStyle = latar; g.fillRect(0, 0, c.width, c.height); g.fillStyle = warna; g.font = `800 ${px}px system-ui`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(teks, c.width / 2, c.height / 2);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
    return new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, toneMapped: false }));
  }

  function panelSaklar(scene, clickables) {
    const g = new T.Group(); g.position.set(-4.46, 1.35, -1.12); g.rotation.y = Math.PI / 2;   // menghadap ke dalam kamar
    box(.4, .34, .025, std(0xf8fafc), 0, 0, 0, g);
    saklar = [['LAMPU', 'light'], ['AC', 'ac'], ['RGB', 'rgbStrip']].map(([label, act], i) => {
      const x = (i - 1) * .128, s = new T.Group(); s.position.set(x, .02, .022);
      box(.1, .17, .012, std(0x94a3b8), 0, 0, -.004, s);
      const tuas = box(.08, .15, .03, std(0xffffff, { roughness: .25 }), 0, 0, .012, s);
      const led = box(.016, .016, .006, new T.MeshBasicMaterial({ color: 0xef4444 }), 0, .058, .048, s);
      const t = tulisan(label, .12, .04, '#f8fafc', '#0f172a', 58); t.position.set(x, -.125, .016);
      g.add(s, t); s.traverse(o => { if (o.isMesh) o.userData.act = act; }); clickables.push(s);
      return { act, tuas, led };
    });
    scene.add(g);
  }
  function lampuPlafon(induk) {
    strip = new T.MeshBasicMaterial({ color: 0x38bdf8, toneMapped: false });
    const sisi = [[11, .07, .05, 1, 3.74, -3.44], [11, .07, .05, 1, 3.74, 4.44], [.05, .07, 7.9, -4.44, 3.74, .5], [.05, .07, 7.9, 6.44, 3.74, .5]];
    for (const [w, h, d, x, y, z] of sisi) box(w, h, d, strip, x, y, z, induk).userData.shell = true;
    lampuRGB = [[-3.8, 3.4, -2.9], [5.8, 3.4, 3.8]].map(p => { const l = new T.PointLight(0x38bdf8, 0, 7, 1.4); l.position.set(...p); induk.parent ? induk.parent.add(l) : induk.add(l); return l; });
  }
  /* hiasan tembok di sekitar kamar mandi supaya tidak polos */
  function kanvas(w, h, gambar) { const c = document.createElement('canvas'); c.width = 256; c.height = Math.round(256 * h / w); gambar(c.getContext('2d'), c.width, c.height); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: t, roughness: .7 })); }
  function hiasan(induk) {
    const kayu = std(0x8b5e3c, { roughness: .6 }), pot = std(0xc2410c), daun = std(0x2f855a, { roughness: .9 });
    const bingkai = (w, h, x, y, z, gambar) => { const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = Math.PI; const b = new T.Mesh(new T.PlaneGeometry(w + .1, h + .1), kayu); const a = kanvas(w, h, gambar); a.position.z = .006; g.add(b, a); induk.add(g); };
    const sawah = (g, w, h) => { const l = g.createLinearGradient(0, 0, 0, h); l.addColorStop(0, '#fbbf77'); l.addColorStop(.55, '#fde68a'); g.fillStyle = l; g.fillRect(0, 0, w, h); g.fillStyle = '#3f6c8f'; g.beginPath(); g.moveTo(0, h * .65); g.lineTo(w * .35, h * .25); g.lineTo(w * .65, h * .65); g.lineTo(w * .82, h * .4); g.lineTo(w, h * .65); g.fill(); for (let i = 0; i < 5; i++) { g.fillStyle = i % 2 ? '#4d7c0f' : '#65a30d'; g.fillRect(0, h * (.62 + i * .08), w, h * .08); } };
    const ombak = (g, w, h) => { g.fillStyle = '#bae6fd'; g.fillRect(0, 0, w, h); g.fillStyle = '#fef08a'; g.beginPath(); g.arc(w * .72, h * .25, h * .12, 0, 7); g.fill(); for (let i = 0; i < 4; i++) { g.fillStyle = ['#38bdf8', '#0ea5e9', '#0284c7', '#fcd9a0'][i]; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 8) g.lineTo(x, h * (.5 + i * .14) + Math.sin(x / 22 + i) * 6); g.lineTo(w, h); g.fill(); } };
    bingkai(.9, .62, 2.05, 2.05, 4.43, sawah); bingkai(.62, .8, 3.0, 2.0, 4.43, ombak); bingkai(.5, .5, 5.0, 1.45, 2.505, sawah);
    // rak gantung dengan tanaman rambat
    box(1.1, .05, .22, kayu, 3.0, 1.2, 4.33, induk);
    for (const x of [2.62, 3.0, 3.38]) { const p = new T.Mesh(new T.CylinderGeometry(.08, .06, .13, 14), pot); p.position.set(x, 1.29, 4.33); induk.add(p); for (let j = 0; j < 9; j++) { const d = new T.Mesh(new T.SphereGeometry(.045, 8, 6), daun); d.scale.set(1, .5, 1); d.position.set(x + Math.cos(j * 2.1) * .07, 1.4 - (j % 4) * .07, 4.27 + Math.sin(j) * .05); induk.add(d); } }
  }
  function kabel(scene) {
    const m = std(0x0b0f19, { roughness: .7 });
    for (const titik of [[[.05, 1.02, -2.6], [-.2, 1.012, -2.8], [-.55, 1.02, -2.74]], [[-.65, 1.02, -2.74], [.2, .985, -2.9], [1.0, 1.0, -2.86], [1.4, 1.05, -2.8]], [[.42, 1.02, -2.6], [.8, 1.008, -2.74], [1.34, 1.04, -2.72]], [[1.5, 1.04, -2.84], [1.62, .6, -3.1], [1.6, .05, -3.3]]]) {
      scene.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(titik.map(p => new T.Vector3(...p))), 24, .011, 6), m));
    }
  }
  /* teras: pagar keliling, gerbang, jalan setapak, kotak paket */
  function halaman(teras, clickables) {
    const putih = std(0xf1f5f9), besi = std(0x1f2937, { metalness: .7, roughness: .35 }), tembok = std(0xd6c3a5, { roughness: .9 });
    const batu = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#8d877b'; g.fillRect(0, 0, 128, 128); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = `hsl(40,10%,${58 + Math.random() * 16}%)`; g.fillRect(x * 32 + (y % 2) * 8 + 2, y * 32 + 2, 28, 28); } const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(1.5, 4); return t; })();
    const setapak = box(1.3, .02, 3.3, std(0xffffff, { roughness: 1, map: batu }), 0, -.001, 4.9, teras); setapak.userData.floor = true;
    // jalan raya di depan rumah
    box(34, .02, 2.4, std(0x3b3f46, { roughness: .95 }), 0, -.02, 8.2, teras); for (let x = -16; x <= 16; x += 2) box(.9, .006, .09, std(0xfacc15), x, -.004, 8.2, teras);
    for (const x of [-11.2, 11.2]) { box(.16, 1, 9.7, tembok, x, .5, 1.75, teras); for (let z = -2.8; z <= 6.4; z += 1.15) box(.24, 1.14, .24, putih, x, .57, z, teras); }
    for (const s of [-1, 1]) { box(10.3, 1, .16, tembok, s * 6.05, .5, 6.6, teras); box(.3, 1.5, .3, putih, s * .85, .75, 6.6, teras); const b = new T.Mesh(new T.SphereGeometry(.12, 12, 10), new T.MeshBasicMaterial({ color: 0xfde68a, toneMapped: false })); b.position.set(s * .85, 1.62, 6.6); teras.add(b); }
    for (const s of [-1, 1]) { const daun = new T.Group(); daun.position.set(s * .7, 0, 6.6); for (let i = 0; i < 6; i++) box(.035, 1.15, .035, besi, -s * (.06 + i * .12), .62, 0, daun); for (const y of [.2, 1.02]) box(.7, .05, .05, besi, -s * .35, y, 0, daun); teras.add(daun); daunGerbang[(s + 1) / 2] = daun; daun.traverse(o => { if (o.isMesh) o.userData.act = 'terasGerbang'; }); clickables.push(daun); }
    gerbangBuka = false; sudutGerbang = 0;
    const papan = tulisan('RUMAH EVERMORE', .9, .22, '#3b2607', '#ffe9a3', 24); papan.position.set(0, 1.45, 6.52); papan.rotation.y = Math.PI; teras.add(papan);
    for (const x of [-.95, .95]) box(.06, .8, .06, besi, x, 1.6, 6.6, teras);
    box(1.96, .06, .08, besi, 0, 2.0, 6.6, teras);
    // kotak paket di samping pintu
    kotak = new T.Group(); kotak.position.set(1.0, 0, -2.72);
    const merah = std(0xdc2626);
    box(.6, .05, .42, merah, 0, .03, 0, kotak); box(.6, .42, .04, merah, 0, .24, -.19, kotak); box(.6, .42, .04, merah, 0, .24, .19, kotak); for (const x of [-.28, .28]) box(.04, .42, .38, merah, x, .24, 0, kotak);
    isiKotak = new T.Group(); box(.4, .28, .3, std(0xb9854f, { roughness: .9 }), 0, .26, 0, isiKotak); box(.41, .012, .08, std(0xe8d9a8), 0, .405, 0, isiKotak); kotak.add(isiKotak);
    tutupKotak = new T.Group(); tutupKotak.position.set(0, .46, -.21); box(.64, .05, .46, merah, 0, 0, .23, tutupKotak); kotak.add(tutupKotak);
    const t = tulisan('KOTAK PAKET', .48, .11, '#ffffff', '#b91c1c', 34); t.position.set(0, .26, .213); kotak.add(t);
    teras.add(kotak); kotak.traverse(o => { if (o.isMesh) o.userData.act = 'terasPaket'; }); clickables.push(kotak);
  }

  function ambilDiTeras() {
    Room3D.hadap(-29, -2.72); bukaSampai = performance.now() + 2600; window.beep?.('door');
    if (!window.Kirim?.ada()) return window.say?.('Kotaknya masih kosong. Pesan barang dulu di Toko.');
    Room3D.gaya('elusKucing', 2); setTimeout(() => window.Kirim.ambil(), 1500);
  }
  // Kakak pergi ke depan, kembali membawa paket
  function suruhPaket() {
    if (!window.Kirim?.ada()) { window.say?.(`${nama()}: Belum ada paket, kok. Pesan dulu di Toko.`); return Promise.resolve(); }
    window.say?.(`${nama()}: Siap, aku ambilkan paketnya.`);
    return new Promise(ok => Room3D.kakakPaket(() => { window.Kirim.ambil(); window.say?.(`${nama()}: Ini paketnya, sudah aku pasangkan.`); window.Suara?.baik(); ok(); }));
  }
  function suruhKerja() {
    const hari = P.kerjaKakak?.hari === P.day ? P.kerjaKakak : (P.kerjaKakak = { hari: P.day, kali: 0 });
    if (hari.kali >= 3) { window.say?.(`${nama()}: Hari ini aku sudah kerja tiga sesi. Besok lagi, ya.`); return Promise.resolve(); }
    if (Room3D.position()?.seated) { window.say?.(`${nama()}: Kursinya masih kamu pakai. Berdiri dulu.`); return Promise.resolve(); }
    window.say?.(`${nama()}: Oke, aku kerjakan proyek sampingan. Tugasmu tetap tugasmu, ya.`);
    return new Promise(ok => Room3D.kakakKerja(() => { hari.kali++; P.money = (P.money || 0) + 15000; save(); window.hud?.(); window.toast?.(`${nama()} menghasilkan Rp15.000 dari kerja sampingan.`); window.say?.(`${nama()}: Selesai. Hasilnya masuk ke saldo.`); ok(); }));
  }

  const BAJU = [['asli', 'Bawaan'], ['bunga', 'Floral'], ['earth', 'Earth tone'], ['kue', 'Pastel'], ['denim', 'Denim'], ['flanel', 'Flanel'], ['parang', 'Batik Parang'], ['mega', 'Megamendung'], ['brokat', 'Kebaya brokat'], ['mamba', 'Serba hitam'], ['timnas', 'Jersey Timnas'], ['almabiru', 'Almamater']];
  function pakaiBaju(id) {
    if (!BAJU.some(b => b[0] === id)) return;
    P.bajuKakak = id === 'asli' ? '' : id; save();
    const a = Room3D.duo().tutorActor; if (a) window.Wardrobe?.apply(a, window.Kakak.pilih().style() || {});
    a?.emote?.('senyum', 3); window.say?.(`${nama()}: Bagaimana? Cocok, tidak?`);
  }
  const baju = () => window.Warga.openStyle(null, true);
  const bajuLama = () => window.Bareng.menu(`Baju ${nama()}`, BAJU.map(([id, n]) => ['fa-shirt', n + ((P.bajuKakak || 'asli') === id ? ' ✓' : ''), () => { pakaiBaju(id); setTimeout(baju, 400); }]));

  function warna(i) { P.strip = ((i % WARNA.length) + WARNA.length) % WARNA.length; save(); window.say?.(`Lampu RGB: ${WARNA[P.strip][0]}.`); }
  const menuRGB = () => window.Bareng.menu('Lampu RGB plafon', WARNA.map(([n], i) => ['fa-lightbulb', n + (mode() === i ? ' ✓' : ''), () => { window.beep?.('click'); warna(i); }]));

  addEventListener('DOMContentLoaded', () => {
    ACT.rgbStrip = menuRGB; ACT.terasPaket = ambilDiTeras; ACT.terasGerbang = () => window.Pergi.menu();
  });

  return {
    build(t, { scene, clickables, shell, teras }) { T = t; panelSaklar(scene, clickables); lampuPlafon(shell); hiasan(shell); kabel(scene); if (teras) halaman(teras, clickables); },
    tick(t, dt) {
      if (!strip) return;
      sudutGerbang += ((gerbangBuka ? 1.55 : 0) - sudutGerbang) * Math.min(1, dt * 3.5); daunGerbang.forEach((d, i) => { d.rotation.y = (i ? 1 : -1) * sudutGerbang; });
      const dev = P.roomDev || {}, m = mode(), w = WARNA[m]?.[1];
      for (const s of saklar) { const on = s.act === 'light' ? dev.light : s.act === 'ac' ? dev.ac : m > 0; const goal = on ? .28 : -.28; s.tuas.rotation.x += (goal - s.tuas.rotation.x) * Math.min(1, dt * 18); s.led.material.color.setHex(on ? 0x22c55e : 0xef4444); }
      if (w === null || w === undefined) { strip.color.setHex(0x1f2937); lampuRGB.forEach(l => { l.intensity = 0; }); }
      else { if (w === 'pelangi') strip.color.setHSL((t * .08) % 1, .9, .58); else strip.color.setHex(w); lampuRGB.forEach(l => { l.color.copy(strip.color); l.intensity = 2.4; }); }
      if (kotak) { isiKotak.visible = !!window.Kirim?.ada(); buka += ((performance.now() < bukaSampai ? 1 : 0) - buka) * Math.min(1, dt * 6); tutupKotak.rotation.x = -buka * 1.5; }
    },
    gerbang(v = !gerbangBuka) { gerbangBuka = v; window.beep?.('door'); }, suruhPaket, suruhKerja, baju, pakaiBaju, menuRGB, warna, BAJU: BAJU.map(b => b[0]), jumlah: WARNA.length
  };
})();
