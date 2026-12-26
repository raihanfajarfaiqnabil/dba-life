/* Raipee: toko online di HP/laptop, diantar kurir ke depan pintu, lalu dipasang dan diatur sendiri. */
window.Raipee = (() => {
  let T, scene, clickables, grup, panel = null, pilih = null, keranjang = [], kategori = 'Semua', cari = '', temaKini = '';
  const BARANG = [
    // id, nama, harga, kategori, ikon, warna kartu, tempel ('lantai' | 'dinding')
    ['bingkai', 'Bingkai foto (isi dari Galeri)', 35000, 'Dekorasi', 'fa-image', '#f59e0b', 'dinding'],
    ['lukisan', 'Lukisan pegunungan', 55000, 'Dekorasi', 'fa-mountain-sun', '#10b981', 'dinding'],
    ['jam', 'Jam dinding modern', 40000, 'Dekorasi', 'fa-clock', '#64748b', 'dinding'],
    ['neon', 'Lampu neon tulisan', 85000, 'Lampu', 'fa-bolt', '#ec4899', 'dinding'],
    ['rakdinding', 'Rak dinding + buku', 65000, 'Furnitur', 'fa-book', '#8b5cf6', 'dinding'],
    ['rakbuku', 'Rak buku tinggi', 140000, 'Furnitur', 'fa-book-bookmark', '#6366f1', 'lantai'],
    ['lampulantai', 'Lampu lantai', 75000, 'Lampu', 'fa-lightbulb', '#eab308', 'lantai'],
    ['pohon', 'Tanaman monstera', 45000, 'Dekorasi', 'fa-leaf', '#22c55e', 'lantai'],
    ['beanbag', 'Bean bag santai', 95000, 'Furnitur', 'fa-couch', '#ef4444', 'lantai'],
    ['mejakopi', 'Meja kopi modern', 90000, 'Furnitur', 'fa-table', '#475569', 'lantai'],
    ['karpet', 'Karpet bulu bundar', 60000, 'Dekorasi', 'fa-circle', '#f472b6', 'lantai'],
    ['boneka', 'Boneka beruang', 50000, 'Dekorasi', 'fa-paw', '#a16207', 'lantai']
  ];
  const CAT = [['navy', 'Biru malam', 0, '#24344d'], ['putih', 'Putih gading', 0, '#b4ad9d'], ['pink', 'Pink', 25000, '#b9788c'], ['langit', 'Biru langit', 25000, '#4f86b0'], ['sage', 'Hijau sage', 30000, '#23443d'], ['mint', 'Mint', 30000, '#5fa58c'], ['abu', 'Abu modern', 30000, '#6b7280'], ['terakota', 'Terakota', 35000, '#a5573c'], ['lilac', 'Lilac', 35000, '#7f6aa8'], ['loft', 'Bata loft', 45000, '#5c362a']];
  const LANTAI = [['keramik', 'Keramik putih', 0], ['oak', 'Parket oak', 40000], ['walnut', 'Parket walnut', 50000], ['marmerhitam', 'Marmer hitam', 70000], ['maple', 'Parket maple', 55000]];
  const TEMA = [['', 'Kayu klasik', 0], ['putih', 'Modern putih', 120000], ['hitam', 'Modern hitam', 120000], ['pastel', 'Modern pastel', 120000]];
  const info = t => BARANG.find(b => b[0] === t);
  const rp = n => 'Rp' + n.toLocaleString('id');
  const punya = () => P.perabot ||= [];

  /* ----- model 3D ----- */
  const mat = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: .6, ...o });
  const box = (w, h, d, m, x, y, z, g) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  const sil = (r1, r2, h, m, x, y, z, g, n = 20) => { const o = new T.Mesh(new T.CylinderGeometry(r1, r2, h, n), m); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; };
  const bola = (r, m, x, y, z, g) => { const o = new T.Mesh(new T.SphereGeometry(r, 16, 12), m); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; };
  function kanvas(w, h, gambar) { const c = document.createElement('canvas'); c.width = w; c.height = h; gambar(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; }
  const serat = warna => kanvas(128, 128, g => { g.fillStyle = warna; g.fillRect(0, 0, 128, 128); for (let i = 0; i < 70; i++) { g.strokeStyle = `rgba(40,20,5,${Math.random() * .3})`; const y = Math.random() * 128; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(40, y + 4, 90, y - 4, 128, y); g.stroke(); } });
  const bulu = warna => kanvas(128, 128, g => { g.fillStyle = warna; g.fillRect(0, 0, 128, 128); for (let i = 0; i < 1800; i++) { g.strokeStyle = i % 2 ? 'rgba(255,255,255,.35)' : 'rgba(0,0,0,.2)'; const x = Math.random() * 128, y = Math.random() * 128; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.random() * 4 - 2, y + Math.random() * 4 - 2); g.stroke(); } });
  function buku(g, x0, y, z, lebar) {
    const JUDUL = ['SQL', 'ERD', 'INDEX', 'BACKUP', 'NOSQL', 'JOIN', 'DBA', 'ACID'];
    let x = x0, i = 0;
    while (x < x0 + lebar - .06) { const w = .045 + (i % 3) * .012, h = .24 + (i % 4) * .025; const punggung = kanvas(32, 128, c => { c.fillStyle = `hsl(${(i * 57) % 360},60%,45%)`; c.fillRect(0, 0, 32, 128); c.fillStyle = '#fde68a'; c.fillRect(0, 12, 32, 4); c.fillRect(0, 112, 32, 4); c.translate(16, 64); c.rotate(-Math.PI / 2); c.fillStyle = '#fff'; c.font = '700 17px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(JUDUL[i % 8], 0, 0); }); const m = mat(`hsl(${(i * 57) % 360},60%,40%)`); box(w, h, .2, [m, m, m, m, mat(0xffffff, { map: punggung }), m], x + w / 2, y + h / 2, z, g); x += w + .006; i++; }
  }
  const BUAT = {
    bingkai(g, it) {
      const kayu = mat(0xc9a227, { metalness: .7, roughness: .3 }); box(.78, .62, .04, kayu, 0, 0, 0, g);
      const t = kanvas(256, 192, c => { c.fillStyle = '#e2e8f0'; c.fillRect(0, 0, 256, 192); c.fillStyle = '#64748b'; c.font = '700 20px system-ui'; c.textAlign = 'center'; c.fillText('Belum ada foto', 128, 90); c.font = '14px system-ui'; c.fillText('Jepret lewat Kamera di HP', 128, 116); });
      const foto = it.foto != null ? window.HP?.foto(it.foto) : window.HP?.foto(0);
      if (foto) { const img = new Image(); img.onload = () => { const c = t.image.getContext('2d'), s = Math.max(256 / img.width, 192 / img.height); c.drawImage(img, (256 - img.width * s) / 2, (192 - img.height * s) / 2, img.width * s, img.height * s); t.needsUpdate = true; }; img.src = foto; }
      const a = new T.Mesh(new T.PlaneGeometry(.68, .52), new T.MeshBasicMaterial({ map: t, toneMapped: false })); a.position.z = .022; g.add(a);
    },
    lukisan(g) { box(1.0, .72, .04, mat(0x1f2937), 0, 0, 0, g); const t = kanvas(256, 180, c => { const l = c.createLinearGradient(0, 0, 0, 180); l.addColorStop(0, '#1e3a8a'); l.addColorStop(.6, '#fb923c'); c.fillStyle = l; c.fillRect(0, 0, 256, 180); for (const [y, w] of [[90, '#475569'], [115, '#334155'], [140, '#0f172a']]) { c.fillStyle = w; c.beginPath(); c.moveTo(0, 180); for (let x = 0; x <= 256; x += 32) c.lineTo(x, y - ((x / 32 + y) % 3) * 22); c.lineTo(256, 180); c.fill(); } c.fillStyle = '#fef3c7'; c.beginPath(); c.arc(190, 45, 18, 0, 7); c.fill(); }); const a = new T.Mesh(new T.PlaneGeometry(.92, .64), new T.MeshStandardMaterial({ map: t })); a.position.z = .022; g.add(a); },
    jam(g) { const t = kanvas(256, 256, c => { c.fillStyle = '#f8fafc'; c.fillRect(0, 0, 256, 256); c.strokeStyle = '#0f172a'; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; c.lineWidth = i % 3 ? 3 : 8; c.beginPath(); c.moveTo(128 + Math.cos(a) * 100, 128 + Math.sin(a) * 100); c.lineTo(128 + Math.cos(a) * 118, 128 + Math.sin(a) * 118); c.stroke(); } const d = new Date(), j = (d.getHours() % 12 + d.getMinutes() / 60) * Math.PI / 6 - Math.PI / 2, m = d.getMinutes() * Math.PI / 30 - Math.PI / 2; for (const [a, p, l] of [[j, 60, 9], [m, 92, 5]]) { c.lineWidth = l; c.beginPath(); c.moveTo(128, 128); c.lineTo(128 + Math.cos(a) * p, 128 + Math.sin(a) * p); c.stroke(); } }); const a = new T.Mesh(new T.CircleGeometry(.3, 40), new T.MeshStandardMaterial({ map: t })); a.position.z = .03; g.add(a); const r = new T.Mesh(new T.TorusGeometry(.31, .025, 10, 40), mat(0x0f172a, { metalness: .6 })); r.position.z = .03; g.add(r); },
    neon(g) { const t = kanvas(512, 160, c => { c.clearRect(0, 0, 512, 160); c.font = 'italic 800 76px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = '#f472b6'; c.shadowBlur = 28; c.fillStyle = '#fff'; for (let i = 0; i < 3; i++) c.fillText('Evermore', 256, 80); }); const a = new T.Mesh(new T.PlaneGeometry(1.2, .375), new T.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false })); a.position.z = .03; g.add(a); const l = new T.PointLight(0xf472b6, 1.2, 2.4, 1.5); l.position.z = .25; g.add(l); },
    rakdinding(g) { box(.9, .05, .26, mat(0xffffff, { map: serat('#b98a55') }), 0, -.16, .1, g); for (const x of [-.34, .34]) box(.04, .14, .2, mat(0x1f2937, { metalness: .6 }), x, -.25, .08, g); buku(g, -.42, -.135, .1, .62); bola(.06, mat(0x22c55e), .33, -.07, .1, g); sil(.05, .04, .07, mat(0xc2410c), .33, -.1, .1, g); },
    rakbuku(g) { const k = mat(0xffffff, { map: serat('#8b5e3c') }); for (const x of [-.45, .45]) box(.05, 1.7, .34, k, x, .85, 0, g); box(.95, 1.7, .03, mat(0x3f2a14), 0, .85, -.16, g); for (let i = 0; i < 5; i++) { box(.92, .04, .34, k, 0, .04 + i * .42, 0, g); if (i < 4) buku(g, -.42, .06 + i * .42, .02, i % 2 ? .62 : .84); } },
    lampulantai(g) { sil(.18, .2, .04, mat(0x1f2937, { metalness: .7 }), 0, .02, 0, g); sil(.015, .015, 1.45, mat(0x94a3b8, { metalness: .9, roughness: .2 }), 0, .74, 0, g); sil(.14, .24, .28, mat(0xfef3c7, { emissive: 0xfde68a, emissiveIntensity: .9, side: T.DoubleSide }), 0, 1.54, 0, g); const l = new T.PointLight(0xfde68a, 2.2, 3.5, 1.4); l.position.y = 1.45; g.add(l); },
    pohon(g) { sil(.2, .15, .34, mat(0xe7e5e4), 0, .17, 0, g); sil(.19, .19, .02, mat(0x4a2c16), 0, .34, 0, g); const d = mat(0x15803d, { side: T.DoubleSide, roughness: .5 }); for (let i = 0; i < 12; i++) { const a = i * 2.4, t = .5 + (i % 6) * .13; const tangkai = sil(.008, .01, t - .3, d, Math.cos(a) * .06, (t + .34) / 2, Math.sin(a) * .06, g, 6); tangkai.rotation.z = -Math.cos(a) * .15; const h = new T.Mesh(new T.CircleGeometry(.15, 16), d); h.position.set(Math.cos(a) * .2, t, Math.sin(a) * .2); h.rotation.set(-1.1, -a + Math.PI / 2, 0, 'YXZ'); h.scale.set(1, 1.35, 1); h.castShadow = true; g.add(h); } },
    beanbag(g) { const m = mat(0xffffff, { map: bulu('#dc2626'), roughness: 1 }); const a = bola(.42, m, 0, .24, 0, g); a.scale.set(1, .62, 1); const b = bola(.3, m, 0, .44, -.2, g); b.scale.set(1, .9, .6); },
    mejakopi(g) { sil(.42, .42, .045, mat(0x1f2937, { roughness: .15, metalness: .5 }), 0, .42, 0, g, 36); for (let i = 0; i < 3; i++) { const a = i * 2.1; const k = sil(.018, .012, .43, mat(0xc9a227, { metalness: .8, roughness: .25 }), Math.cos(a) * .24, .21, Math.sin(a) * .24, g, 8); k.rotation.set(Math.sin(a) * .2, 0, -Math.cos(a) * .2); } sil(.06, .05, .08, mat(0xf8fafc), .1, .48, .05, g); box(.22, .03, .16, mat(0x2563eb), -.12, .46, -.06, g); },
    karpet(g) { const m = new T.Mesh(new T.CircleGeometry(.85, 48), mat(0xffffff, { map: bulu('#f9a8d4'), roughness: 1 })); m.rotation.x = -Math.PI / 2; m.position.y = .014; m.receiveShadow = true; g.add(m); },
    boneka(g) { const m = mat(0xffffff, { map: bulu('#a16207'), roughness: 1 }), muka = mat(0xfde6b0); bola(.17, m, 0, .2, 0, g); bola(.13, m, 0, .45, 0, g); for (const s of [-1, 1]) { bola(.055, m, s * .1, .56, 0, g); bola(.07, m, s * .17, .26, .04, g); bola(.08, m, s * .11, .07, .12, g); bola(.014, mat(0x111111), s * .045, .48, .12, g); } bola(.055, muka, 0, .42, .11, g); bola(.018, mat(0x111111), 0, .44, .165, g); }
  };
  // letak dinding: depan (z 4.43), belakang (z -3.38), kiri (x -4.4), kanan (x 6.4)
  function letakkan(g, it) {
    const [, , , , , , tempel] = info(it.t);
    if (tempel === 'lantai') { g.position.set(it.x, 0, it.z); g.rotation.y = (it.r || 0) * Math.PI / 4; return; }
    const d = it.d || 0;
    if (d === 0) { g.position.set(it.x, it.y, 4.42); g.rotation.y = Math.PI; }
    else if (d === 1) { g.position.set(-4.43, it.y, it.x); g.rotation.y = Math.PI / 2; }
    else if (d === 2) { g.position.set(it.x, it.y, -3.4); g.rotation.y = 0; }
    else { g.position.set(6.43, it.y, it.x); g.rotation.y = -Math.PI / 2; }
  }
  function susun() {
    if (!scene) return;
    grup?.parent?.remove(grup); grup = new T.Group(); scene.add(grup);
    punya().forEach((it, i) => {
      if (it.simpan || !BUAT[it.t]) return;
      const g = new T.Group(); BUAT[it.t](g, it); letakkan(g, it); g.userData.i = i; if (it.t === 'karpet') g.position.y = .002;
      g.traverse(o => { if (o.isMesh) { o.userData.act = 'perabot'; o.userData.i = i; } }); grup.add(g);
    });
  }
  // paket yang sudah diambil dari depan pintu menjadi barang di kamar
  function bukaPaket() {
    let ada = false;
    for (const k of Object.keys(P.items || {})) {
      if (!k.startsWith('rp_')) continue;
      const t = k.split('_')[1]; delete P.items[k]; delete P.equipped?.[k]; if (!info(t)) continue;
      const n = punya().length, dinding = info(t)[6] === 'dinding';
      // titik kosong pertama, supaya barang baru tidak menumpuk
      const titik = dinding ? [.6, 1.5, 2.5, 3.4, 4.1].map(x => [x, 2.95]) : [[-1.1, 1.5], [1.9, 3.7], [-1.7, 3.6], [1.6, 1.3], [3.2, 3.6], [-1.7, -.5], [2.3, -.3], [.3, 1.8], [-.9, 3.9]];
      const bebas = ([x, z]) => !punya().some(o => info(o.t)?.[6] === info(t)[6] && !o.simpan && Math.hypot(o.x - x, (dinding ? o.y : o.z) - z) < (dinding ? .7 : .85));
      const [x, z] = titik.find(bebas) || titik[n % titik.length];
      punya().push(dinding ? { t, d: 0, x, y: z } : { t, x, z, r: 0 }); ada = punya().length - 1;
    }
    if (ada !== false) { save(); susun(); atur(ada); window.say?.('Barangnya sudah dibuka. Atur posisinya sesukamu.'); }
  }

  /* ----- atur posisi barang ----- */
  function atur(i = 0) {
    const list = punya(); if (!list.length) return window.toast?.('Belum punya barang dari Raipee.');
    pilih = Math.max(0, Math.min(list.length - 1, i));
    if (!panel) { panel = document.createElement('div'); panel.className = 'pergiBar'; panel.id = 'aturBarang'; document.body.append(panel); }
    const it = list[pilih], b = info(it.t), dinding = b[6] === 'dinding';
    panel.innerHTML = `<b>${esc(b[1])} (${pilih + 1}/${list.length})${it.simpan ? ' · di gudang' : ''}</b><div>
      <button data-a="prev"><i class="fa-solid fa-angle-left"></i> Barang</button><button data-a="next">Barang <i class="fa-solid fa-angle-right"></i></button>
      <button data-a="l"><i class="fa-solid fa-arrow-left"></i></button><button data-a="u"><i class="fa-solid fa-arrow-up"></i></button><button data-a="d"><i class="fa-solid fa-arrow-down"></i></button><button data-a="r"><i class="fa-solid fa-arrow-right"></i></button>
      <button data-a="putar"><i class="fa-solid fa-rotate"></i> ${dinding ? 'Pindah dinding' : 'Putar'}</button>${it.t === 'bingkai' ? '<button data-a="foto"><i class="fa-solid fa-image"></i> Ganti foto</button>' : ''}
      <button data-a="simpan">${it.simpan ? '<i class="fa-solid fa-box-open"></i> Pasang' : '<i class="fa-solid fa-box"></i> Simpan'}</button>
      <button data-a="jual"><i class="fa-solid fa-sack-dollar"></i> Jual ${rp(Math.round(b[2] / 2))}</button><button data-a="ok"><i class="fa-solid fa-check"></i> Selesai</button></div>`;
    panel.querySelectorAll('button').forEach(btn => btn.onclick = () => aksi(btn.dataset.a));
    sorotBarang();
  }
  function sorotBarang() {
    const it = punya()[pilih]; if (!it || !window.Room3D?.sorot && typeof Room3D === 'undefined') return;
    const g = new T.Group(); letakkan(g, it); const p = g.position, maju = new T.Vector3(0, 0, 1).applyQuaternion(g.quaternion);
    const dinding = info(it.t)[6] === 'dinding';
    if (dinding) Room3D.sorot([p.x + maju.x * 2.6, p.y + .4, p.z + maju.z * 2.6], [p.x, p.y, p.z]); else Room3D.sorot([p.x + 1.2, 2.6, p.z + 2.4], [p.x, .5, p.z]);
  }
  const tutupAtur = () => { panel?.remove(); panel = null; if (typeof Room3D !== 'undefined') Room3D.sorot(null); };
  function aksi(a) {
    const list = punya(), it = list[pilih]; if (!it) return tutupAtur();
    const dinding = info(it.t)[6] === 'dinding', L = .2;
    if (a === 'ok') return tutupAtur();
    if (a === 'prev' || a === 'next') return atur((pilih + (a === 'next' ? 1 : list.length - 1)) % list.length);
    const balik = dinding && (it.d === 2 || it.d === 1) ? -1 : 1;   // kiri layar tetap kiri
    const jepit = (v, a2, b2) => Math.max(a2, Math.min(b2, v));
    if (dinding) {
      const batas = it.d === 1 || it.d === 3 ? [-3, 4] : [-4, 6];
      if (a === 'l') it.x = jepit(it.x + L * (it.d === 0 ? 1 : it.d === 2 ? -1 : it.d === 1 ? 1 : -1), ...batas);
      if (a === 'r') it.x = jepit(it.x - L * (it.d === 0 ? 1 : it.d === 2 ? -1 : it.d === 1 ? 1 : -1), ...batas);
      if (a === 'u') it.y = jepit(it.y + L, .6, 3.3); if (a === 'd') it.y = jepit(it.y - L, .6, 3.3);
      if (a === 'putar') { it.d = ((it.d || 0) + 1) % 4; it.x = [2.2, 1.5, 1.8, 1.0][it.d]; }
    } else {
      if (a === 'l') it.x -= L; if (a === 'r') it.x += L; if (a === 'u') it.z -= L; if (a === 'd') it.z += L;
      it.x = jepit(it.x, -4.1, 6.1); it.z = jepit(it.z, -3, 4.1);
      if (a === 'putar') it.r = ((it.r || 0) + 1) % 8;
    }
    void balik;
    if (a === 'simpan') it.simpan = !it.simpan;
    if (a === 'foto') { const n = window.HP?.jumlahFoto() || 0; if (!n) return window.toast?.('Galeri masih kosong. Ambil foto dulu lewat Kamera.'); it.foto = ((it.foto ?? 0) + 1) % n; }
    if (a === 'jual') { const harga = Math.round(info(it.t)[2] / 2); list.splice(pilih, 1); P.money += harga; save(); window.hud?.(); susun(); window.toast?.(`Terjual ${rp(harga)}.`); return list.length ? atur(0) : tutupAtur(); }
    save(); susun(); atur(pilih);
  }

  /* ----- tema furnitur ----- */
  function tema() {
    if (!scene || temaKini === (P.tema || '')) return; temaKini = P.tema || '';
    const warna = { putih: 0xe5e7eb, hitam: 0x1f2937, pastel: 0xc4b5fd }[temaKini];
    scene.traverse(o => {
      if (!o.isMesh || !['wardrobe', 'sleep', 'outside', 'makan', 'laptop', 'wcPintu'].includes(o.userData.act) || Array.isArray(o.material)) return;
      const asli = o.userData.matAsli || o.material, c = asli.color;
      if (!c || !(c.r > c.g && c.g > c.b * 1.05)) return;   // hanya bagian berwarna kayu
      o.userData.matAsli = asli;
      if (!warna) o.material = asli; else { const m = asli.clone(); m.map = null; m.normalMap = null; m.roughnessMap = null; m.bumpMap = null; m.color.set(warna); m.roughness = .28; m.metalness = .15; o.material = m; }
    });
  }

  /* ----- toko ----- */
  function render(body) {
    const CHIP = ['Semua', 'Furnitur', 'Dekorasi', 'Lampu', 'Cat', 'Lantai', 'Renovasi', 'Barangku'];
    const kartu = (ikon, warna, nama, harga, tombol) => `<div class="rp-kartu"><div class="rp-gbr" style="background:${warna}"><i class="fa-solid ${ikon}"></i></div><b>${esc(nama)}</b><span>${harga}</span>${tombol}</div>`;
    let isi = '';
    if (kategori === 'Cat') isi = CAT.map(([k, n, h, w]) => kartu('fa-fill-drip', w, n, h && !P.wallOwned?.[k] ? rp(h) : 'Dimiliki', `<button data-cat="${k}">${(P.roomCfg?.wall || 'navy') === k ? '✓ Terpasang' : 'Pakai'}</button>`)).join('');
    else if (kategori === 'Lantai') isi = LANTAI.map(([k, n, h]) => kartu('fa-border-all', '#92400e', n, h && !P.lantaiOwned?.[k] ? rp(h) : 'Dimiliki', `<button data-lantai="${k}">${(P.roomCfg?.floor || 'keramik') === k ? '✓ Terpasang' : 'Pakai'}</button>`)).join('');
    else if (kategori === 'Renovasi') isi = TEMA.map(([k, n, h]) => kartu('fa-paint-roller', { putih: '#cbd5e1', hitam: '#111827', pastel: '#a78bfa' }[k] || '#92400e', n + ' (furnitur & pintu)', h && !P.temaOwned?.[k] ? rp(h) : 'Dimiliki', `<button data-tema="${k}">${(P.tema || '') === k ? '✓ Terpasang' : 'Renovasi'}</button>`)).join('');
    else if (kategori === 'Barangku') isi = punya().map((it, i) => { const b = info(it.t); return kartu(b[4], b[5], b[1], it.simpan ? 'Di gudang' : 'Terpasang', `<button data-atur="${i}">Atur</button>`); }).join('') || '<p class="mut">Belum ada barang.</p>';
    else isi = BARANG.filter(b => (kategori === 'Semua' || b[3] === kategori) && b[1].toLowerCase().includes(cari.toLowerCase())).map(b => kartu(b[4], b[5], b[1], rp(b[2]), `<button data-beli="${b[0]}">+ Keranjang</button>`)).join('');
    const total = keranjang.reduce((n, t) => n + info(t)[2], 0);
    body.innerHTML = `<div class="rp"><div class="rp-atas"><b><i class="fa-solid fa-bag-shopping"></i> Raipee</b><input data-cari placeholder="Cari barang..." value="${esc(cari)}" aria-label="Cari barang"></div>
      <div class="rp-chip">${CHIP.map(c => `<button data-kat="${c}" class="${c === kategori ? 'on' : ''}">${c}</button>`).join('')}</div>
      <div class="rp-grid">${isi}</div>
      <div class="rp-bawah"><span><i class="fa-solid fa-cart-shopping"></i> ${keranjang.length} barang · <b>${rp(total)}</b><br><small>Saldo ${rp(P.money)}</small></span><button data-bayar ${keranjang.length ? '' : 'disabled'}>Checkout</button></div></div>`;
    const ulang = () => render(body);
    const beli = (milik, k, h) => { if (h && !P[milik]?.[k]) { if (P.money < h) { window.toast?.('Saldo RAIE belum cukup!', true); return false; } P.money -= h; (P[milik] ||= {})[k] = 1; } return true; };
    body.querySelectorAll('[data-kat]').forEach(b => b.onclick = () => { kategori = b.dataset.kat; ulang(); });
    body.querySelector('[data-cari]').onchange = e => { cari = e.target.value; kategori = 'Semua'; ulang(); };
    body.querySelectorAll('[data-beli]').forEach(b => b.onclick = () => { keranjang.push(b.dataset.beli); window.beep?.('ok'); ulang(); });
    body.querySelectorAll('[data-cat]').forEach(b => b.onclick = () => { const k = b.dataset.cat; if (!beli('wallOwned', k, CAT.find(c => c[0] === k)[2])) return; (P.roomCfg ||= {}).wall = k; Room3D.syncProps(); save(); window.hud?.(); ulang(); });
    body.querySelectorAll('[data-lantai]').forEach(b => b.onclick = () => { const k = b.dataset.lantai; if (!beli('lantaiOwned', k, LANTAI.find(c => c[0] === k)[2])) return; (P.roomCfg ||= {}).floor = k; Room3D.syncProps(); save(); window.hud?.(); ulang(); });
    body.querySelectorAll('[data-tema]').forEach(b => b.onclick = () => { const k = b.dataset.tema; if (!beli('temaOwned', k, TEMA.find(c => c[0] === k)[2])) return; P.tema = k; tema(); save(); window.hud?.(); ulang(); });
    body.querySelectorAll('[data-atur]').forEach(b => b.onclick = () => { window.PhoneHide?.(); atur(+b.dataset.atur); });
    body.querySelector('[data-bayar]').onclick = () => {
      if (P.money < total) return window.toast?.('Saldo RAIE belum cukup!', true);
      P.money -= total; keranjang.forEach((t, n) => window.Kirim.order(`rp_${t}_${Date.now().toString(36)}${n}`, info(t)[1])); keranjang = []; save(); window.hud?.(); ulang();
    };
  }

  return {
    build(t, s, k) { T = t; scene = s; clickables = k; temaKini = ''; grup = null; susun(); tema(); tutupAtur(); },
    tick() { if (!scene) return; bukaPaket(); tema(); },
    render, atur, susun, klik: i => atur(i), tutup: tutupAtur
  };
})();
