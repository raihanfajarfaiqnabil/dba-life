/* Keseharian: buku yang bisa dibaca, kopi di meja kerja, bersandar, panel yang bisa digeser, dan benda kamar mandi di tangan. */
window.Harian = (() => {
  const V = (x, y, z) => new window.THREE.Vector3(x, y, z);
  const tunggu = ms => new Promise(r => setTimeout(r, ms));
  const kata = t => window.say?.(t);
  const halus = u => u * u * (3 - 2 * u);
  async function jalanKe(x, z, batas = 9000) { Room3D.setState('walk', { x, z }); const mulai = Date.now(); while (Date.now() - mulai < batas) { await tunggu(200); const p = Room3D.position(); if (p && Math.hypot(p.x - x, p.z - z) < .38) return; } }
  function animasi(detik, f) { return new Promise(ok => { const mulai = performance.now(); (function putar() { const u = Math.min(1, (performance.now() - mulai) / (detik * 1000)); f(u); if (u < 1) return setTimeout(putar, 30); ok(); })(); }); }
  const tulang = (a, n) => a?.group.getObjectByName('Bip01_' + n);
  function genggam(a, sisi = 'R') { const p = V(0, 0, 0); let n = 0; for (const b of ['Finger01', 'Finger11', 'Finger2', 'Finger21']) { const o = tulang(a, `${sisi}_${b}`); if (o) { p.add(o.getWorldPosition(V(0, 0, 0))); n++; } } return n ? p.divideScalar(n) : null; }
  // lengan diarahkan supaya pergelangan menuju titik dunia
  function lengan(a, sisi, titik) {
    const b = tulang(a, sisi + '_UpperArm'); if (!b) return;
    a.group.updateMatrixWorld(true);
    const o = b.getWorldPosition(V(0, 0, 0)), depan = V(0, 0, 1).applyQuaternion(a.group.getWorldQuaternion(new window.THREE.Quaternion())).setY(0).normalize();
    const luar = V(depan.z, 0, -depan.x).multiplyScalar(sisi === 'L' ? 1 : -1);
    Human.aim(a, sisi + '_UpperArm', sisi + '_Forearm', o.clone().lerp(titik, .35).addScaledVector(luar, .14).setY(Math.min(o.y - .14, (o.y + titik.y) / 2 - .1)));
    a.group.updateMatrixWorld(true); Human.aim(a, sisi + '_Forearm', sisi + '_Hand', titik);
  }
  const depanBadan = a => V(0, 0, 1).applyQuaternion(a.group.getWorldQuaternion(new window.THREE.Quaternion())).setY(0).normalize();
  const kepala = a => tulang(a, 'Head')?.getWorldPosition(V(0, 0, 0));

  /* ----- buku ----- */
  const BUKU = [
    { j: 'Kisah Tabel yang Rapi', w: '#1d4ed8', h: ['Sebuah toko kecil mencatat semua pesanan dalam satu tabel raksasa. Nama pelanggan ditulis berulang di setiap baris.', 'Suatu hari Bu Sari pindah rumah. Alamatnya harus diganti di empat puluh baris, dan tiga baris terlewat. Kurir pun tersesat.', 'DBA muda memecah tabel itu: pelanggan, pesanan, produk. Alamat cukup diganti sekali. Inilah normalisasi.', 'Pelajaran: satu fakta, satu tempat.'] },
    { j: 'Indeks, Daftar Isi Ajaib', w: '#15803d', h: ['Mencari satu nama di sejuta baris tanpa indeks ibarat membalik setiap halaman buku.', 'Indeks bekerja seperti daftar isi: database melompat langsung ke halaman yang tepat.', 'CREATE INDEX idx_nama ON pelanggan(nama);', 'Jangan berlebihan. Setiap indeks harus ikut diperbarui saat data ditambah, jadi menulis menjadi lebih lambat.'] },
    { j: 'Malam Ketika Server Mati', w: '#b91c1c', h: ['Pukul dua pagi, lampu server berkedip merah. Disk rusak.', 'Raka tidak panik. Semalam ia menjalankan cadangan, dan minggu lalu ia sudah mencoba memulihkannya.', 'Cadangan yang belum pernah diuji hanyalah harapan. Cadangan yang sudah diuji adalah rencana.', 'Ingat aturan 3-2-1: tiga salinan, dua media, satu di tempat lain.'] },
    { j: 'Transaksi: Semua atau Tidak', w: '#7c3aed', h: ['Transfer uang punya dua langkah: saldo pengirim berkurang, saldo penerima bertambah.', 'Bila listrik padam di tengahnya, uang tidak boleh hilang.', 'BEGIN; ... COMMIT; membuat dua langkah itu berhasil bersama. ROLLBACK membatalkannya bersama.', 'Itulah huruf A pada ACID: atomicity.'] }
  ];
  let bacaAktif = null;
  function rakBuku() {
    window.Bareng.menu('Pilih buku', [...BUKU.map((b, i) => ['fa-book', b.j, () => baca(i)]), ['fa-bolt', 'Baca sekilas', () => ACT_asliBaca?.()]]);
  }
  let ACT_asliBaca = null;
  function halamanKanvas(b, n) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 360; const g = c.getContext('2d');
    g.fillStyle = '#fdf6e3'; g.fillRect(0, 0, 512, 360); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(252, 0, 8, 360);
    const tulis = (teks, x, judul) => { g.fillStyle = '#3b2607'; g.font = '700 17px Georgia, serif'; g.fillText(judul, x, 34, 215); g.font = '15px Georgia, serif'; let baris = '', y = 66; for (const k of teks.split(' ')) { if (g.measureText(baris + k).width > 215) { g.fillText(baris, x, y); baris = ''; y += 22; } baris += k + ' '; } g.fillText(baris, x, y); };
    tulis(b.h[n] || '', 22, b.j); tulis(b.h[n + 1] || 'Tamat.', 276, `halaman ${n + 2}`);
    const t = new window.THREE.CanvasTexture(c); t.colorSpace = window.THREE.SRGBColorSpace; return t;
  }
  async function baca(i) {
    if (bacaAktif) return; const b = BUKU[i], T = window.THREE; bacaAktif = {};
    const kursi = Room3D.benda3d().kursi, asal = kursi?.position.z, putar = kursi?.rotation.y;
    try {
      await jalanKe(-2.35, -1.96); Room3D.hadap(-2.35, -2.85); Room3D.gaya('tunjuk', 1.1); await tunggu(1200);
      await jalanKe(.95, -1.05);
      // kursi ditarik mundur dulu, lalu diduduki menghadap kamar
      if (kursi) await animasi(.9, u => { kursi.position.z = asal + .55 * halus(u); });
      if (kursi) await animasi(.7, u => { kursi.rotation.y = putar + Math.PI * halus(u); });   // diputar menghadap kamar
      Room3D.bangku(.25, -.02, -.98, Math.PI);
      const { scene, actor } = Room3D.duo();
      const buku = new T.Group(); buku.position.set(.25, .93, -.6); buku.rotation.set(-1.0, 0, 0); scene.add(buku);
      const isi = new T.Mesh(new T.PlaneGeometry(.46, .32), new T.MeshBasicMaterial({ map: halamanKanvas(b, 0), toneMapped: false })); isi.position.z = .012; buku.add(isi);
      const sampul = new T.Mesh(new T.BoxGeometry(.49, .345, .018), new T.MeshStandardMaterial({ color: b.w, roughness: .7 })); buku.add(sampul);
      // halaman menghadap pembaca (karakter melihat ke arah +z)
      buku.rotation.set(-.95, Math.PI, 0, 'YXZ');
      if (actor) actor.pose = () => { for (const [s, x] of [['L', .48], ['R', .02]]) lengan(actor, s, V(x, .9, -.64)); };
      Room3D.sorot([1.45, 1.75, -.15], [.25, .95, -.72]);
      let n = 0; const d = document.createElement('div'); d.className = 'pergiBar buku'; document.body.append(d);
      await new Promise(selesai => {
        const gambar = () => {
          d.innerHTML = `<b>${esc(b.j)} · halaman ${n + 1}–${n + 2} dari ${b.h.length}</b><div class="buku-isi"><p>${esc(b.h[n] || '')}</p><p>${esc(b.h[n + 1] || 'Tamat.')}</p></div><div><button data-b="-2" ${n ? '' : 'disabled'}>Sebelumnya</button><button data-b="2" ${n + 2 < b.h.length ? '' : 'disabled'}>Balik halaman</button><button data-b="0">Tutup buku</button></div>`;
          d.querySelectorAll('[data-b]').forEach(t => t.onclick = () => { const l = +t.dataset.b; if (!l) return selesai(); n += l; isi.material.map.dispose(); isi.material.map = halamanKanvas(b, n); window.beep?.('click'); gambar(); });
        };
        gambar(); bacaAktif.selesai = selesai;
        bacaAktif.jaga = setInterval(() => { if (Room3D.state() !== 'bangku') selesai(); }, 600);
      });
      clearInterval(bacaAktif.jaga); d.remove(); scene.remove(buku); if (actor) actor.pose = null; Room3D.sorot(null);
      Room3D.berdiri(); P.focus = Math.min(100, P.focus + 12); P.xp = (P.xp || 0) + (n >= 2 ? 10 : 0); save(); window.hud?.(); kata('Buku dikembalikan. Kursinya kumajukan lagi.');
      await jalanKe(1.0, -1.0, 4000);
    } finally {
      if (kursi) await animasi(.7, u => { kursi.rotation.y = putar + Math.PI * (1 - halus(u)); });
      if (kursi) await animasi(.8, u => { kursi.position.z = asal + .55 * (1 - halus(u)); });
      bacaAktif = null;
    }
  }

  /* ----- kopi di meja kerja ----- */
  let minumSibuk = false;
  async function kopiMeja() {
    if (minumSibuk) return; minumSibuk = true;
    const cup = Room3D.benda3d().cangkir, asal = cup?.position.clone();
    try {
      if (!cup) return;
      await jalanKe(1.15, -1.3); Room3D.bangku(.25, -.02, -1.55, 0);
      await tunggu(700); const { actor } = Room3D.duo(); if (!actor) return;
      Room3D.sorot([2.1, 1.85, -.4], [.5, 1.1, -1.8]);
      for (let n = 0; n < 3 && Room3D.state() === 'bangku'; n++) {
        await animasi(3, u => {
          const v = halus(Math.min(1, Math.sin(Math.PI * u) * 1.35)), h = kepala(actor); if (!h) return;
          const mulut = h.addScaledVector(depanBadan(actor), .17); mulut.y -= .13;
          cup.position.lerpVectors(asal, mulut, v); cup.rotation.x = -v * .35;
          actor.pose = () => lengan(actor, 'R', cup.position.clone().add(V(.1, .07, .03)));
        });
        window.Suara?.seruput(); P.energy = Math.min(100, P.energy + 4); P.focus = Math.min(100, P.focus + 3); save(); window.hud?.();
        actor.pose = null; await tunggu(500);
      }
      actor.emote?.('senyum', 2); kata('Kopi di meja kerja. Fokus naik.'); Room3D.sorot(null);
    } finally { if (cup && asal) { cup.position.copy(asal); cup.rotation.x = 0; } minumSibuk = false; }
  }

  /* ----- bersandar saat duduk ----- */
  let sandar = null, tombol = null;
  const duduk = () => typeof Room3D !== 'undefined' && Room3D.isActive() && ['bangku', 'watch', 'meja', 'sit'].includes(Room3D.state()) && !bacaAktif && !minumSibuk && !window.Pergi?.sibuk() && !window.Dapur?.sibuk();
  function lepasSandar() { if (sandar) { const a = Room3D.duo().actor; if (a && a.pose === sandar) a.pose = null; sandar = null; } }
  function bersandar() {
    if (sandar) return lepasSandar();
    const a = Room3D.duo().actor; if (!a) return;
    sandar = () => {
      a.group.updateMatrixWorld(true);
      const s = tulang(a, 'Spine'); if (!s) return;
      const d = depanBadan(a), p = s.getWorldPosition(V(0, 0, 0));
      Human.aim(a, 'Spine', 'Neck', p.addScaledVector(d, -.42).add(V(0, 1, 0)));
      a.group.updateMatrixWorld(true);
      const h = kepala(a); if (!h) return;
      const luar = V(d.z, 0, -d.x);
      for (const [sisi, k] of [['L', 1], ['R', -1]]) {   // tangan di belakang kepala, siku membuka
        const b = tulang(a, sisi + '_UpperArm'); a.group.updateMatrixWorld(true); const o = b.getWorldPosition(V(0, 0, 0));
        Human.aim(a, sisi + '_UpperArm', sisi + '_Forearm', o.clone().addScaledVector(luar, k * .3).add(V(0, .12, 0)));
        a.group.updateMatrixWorld(true); Human.aim(a, sisi + '_Forearm', sisi + '_Hand', h.clone().addScaledVector(d, -.13).addScaledVector(luar, k * .05));
      }
    };
    a.pose = sandar; a.emote?.('senyum', 4); kata('Bersandar santai dulu.'); P.energy = Math.min(100, P.energy + 3); save(); window.hud?.();
  }

  /* ----- panel bisa digeser ----- */
  const BISA_GESER = '#barengPanel,#perintahPanel,#langkahPanel,.pergiBar';
  function geserkan(p) {
    if (p.dataset.geser) return; p.dataset.geser = '1';
    const posisi = P?.posisiPanel?.[p.id || 'bar'];
    const taruh = (x, y) => { const r = p.getBoundingClientRect(); x = Math.max(4, Math.min(innerWidth - r.width - 4, x)); y = Math.max(4, Math.min(innerHeight - 60, y)); Object.assign(p.style, { left: x + 'px', top: y + 'px', right: 'auto', bottom: 'auto', transform: 'none' }); };
    const pegangan = document.createElement('div'); pegangan.className = 'pegangan'; pegangan.innerHTML = '<i class="fa-solid fa-grip-lines"></i>'; pegangan.title = 'Geser panel';
    p.prepend(pegangan);
    pegangan.onpointerdown = e => {
      const r = p.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top; pegangan.setPointerCapture(e.pointerId);
      pegangan.onpointermove = m => taruh(m.clientX - dx, m.clientY - dy);
      pegangan.onpointerup = () => { pegangan.onpointermove = null; const q = p.getBoundingClientRect(); (P.posisiPanel ||= {})[p.id || 'bar'] = [q.left, q.top]; save(); };
    };
    if (posisi) taruh(posisi[0], posisi[1]);
  }

  /* ----- benda di tangan (kamar mandi) ----- */
  let alat = null, puterAlat = 0;
  function lepasAlat() { clearInterval(puterAlat); if (alat) { alat.g.parent?.remove(alat.g); const a = Room3D.duo().actor; if (a && a.pose === alat.pose) a.pose = null; alat = null; } }
  function buatAlat(nama) {
    const T = window.THREE, g = new T.Group(), m = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: .35, ...o });
    const tabung = (r1, r2, h, mt, y) => { const o = new T.Mesh(new T.CylinderGeometry(r1, r2, h, 18), mt); o.position.y = y; g.add(o); return o; };
    const label = (teks, warna) => { const c = document.createElement('canvas'); c.width = 128; c.height = 64; const x = c.getContext('2d'); x.fillStyle = warna; x.fillRect(0, 0, 128, 64); x.fillStyle = '#fff'; x.font = '700 24px system-ui'; x.textAlign = 'center'; x.fillText(teks, 64, 40); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return m(0xffffff, { map: t }); };
    if (nama === 'sampo') { tabung(.038, .038, .15, label('SAMPO', '#7c3aed'), .02); tabung(.015, .02, .035, m(0xf8fafc), .11); }
    else if (nama === 'krim') { tabung(.042, .042, .05, label('CREAM', '#db2777'), 0); tabung(.044, .044, .015, m(0xfbcfe8, { metalness: .4 }), .034); }
    else if (nama === 'sabun') { const o = new T.Mesh(new T.SphereGeometry(.045, 16, 10), m(0xbbf7d0)); o.scale.set(1.4, .6, .9); g.add(o); }
    else if (nama === 'tisu') { const o = new T.Mesh(new T.PlaneGeometry(.14, .16, 6, 6), m(0xffffff, { side: T.DoubleSide, roughness: 1 })); const p = o.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 60) * .008 + Math.cos(p.getY(i) * 45) * .008); o.geometry.computeVertexNormals(); g.add(o); }
    else if (nama === 'gayung') { const mt = m(0x0ea5e9, { side: T.DoubleSide }); const o = new T.Mesh(new T.CylinderGeometry(.085, .065, .1, 20, 1, true), mt); g.add(o); tabung(.065, .065, .008, mt, -.05); const gagang = new T.Mesh(new T.BoxGeometry(.14, .02, .03), mt); gagang.position.set(.14, .02, 0); g.add(gagang); const air = tabung(.012, .035, 1, m(0x7dd3fc, { transparent: true, opacity: .75, roughness: .05 }), -.4); air.name = 'air'; air.visible = false; }
    return g;
  }
  // gerak: 'kepala' (keramas/guyur), 'wajah' (skincare), 'badan' (sabun), 'ambil' (tisu)
  function pakaiAlat(nama, gerak, detik) {
    lepasAlat(); const { scene, actor } = Room3D.duo(); if (!actor || !window.THREE) return;
    const g = buatAlat(nama); scene.add(g); const mulai = performance.now();
    const pose = () => {
      const u = Math.min(1, (performance.now() - mulai) / (detik * 1000)), t = performance.now() / 1000, h = kepala(actor); if (!h) return;
      const d = depanBadan(actor), luar = V(d.z, 0, -d.x);
      let kanan, kiri;
      if (gerak === 'kepala') { kanan = h.clone().addScaledVector(luar, -.14).add(V(0, .2 + Math.sin(t * 7) * .02, 0)); kiri = h.clone().addScaledVector(luar, .12).add(V(0, .1 + Math.cos(t * 7) * .03, 0)).addScaledVector(d, .04); }
      else if (gerak === 'wajah') { kanan = h.clone().addScaledVector(d, .16).addScaledVector(luar, -.06 + Math.sin(t * 5) * .03).add(V(0, -.05 + Math.cos(t * 5) * .03, 0)); kiri = h.clone().addScaledVector(d, .2).addScaledVector(luar, .1).add(V(0, -.3, 0)); }
      else if (gerak === 'badan') { const s = tulang(actor, 'Spine2')?.getWorldPosition(V(0, 0, 0)) || h; kanan = s.clone().addScaledVector(d, .22).addScaledVector(luar, Math.sin(t * 4) * .13).add(V(0, Math.cos(t * 3) * .08, 0)); kiri = s.clone().addScaledVector(d, .2).addScaledVector(luar, .12).add(V(0, -.06, 0)); }
      else { const v = Math.sin(Math.PI * Math.min(1, u)); kanan = h.clone().addScaledVector(d, .18 + v * .2).addScaledVector(luar, -.14).add(V(0, -.42 + v * .1, 0)); }
      lengan(actor, 'R', kanan); if (kiri) lengan(actor, 'L', kiri);
      const p = genggam(actor) || kanan; g.position.copy(p); g.rotation.set(0, Math.atan2(d.x, d.z), 0);
      if (nama === 'gayung') { g.rotation.z = u > .25 ? -1.1 : 0; const air = g.getObjectByName('air'); air.visible = u > .3; air.scale.y = .7; air.position.set(-.08, -.36, 0); }
      if (nama === 'sampo') g.rotation.z = 2.3;
    };
    actor.pose = pose; alat = { g, pose };
    puterAlat = setTimeout(lepasAlat, detik * 1000 + 150);
  }
  /* genangan yang melebar lalu tersedot ke lubang air */
  let genang = null;
  function genangan(x, z, detik) {
    const T = window.THREE, { scene } = Room3D.duo(); genang?.parent?.remove(genang);
    genang = new T.Group(); genang.position.set(x, .026, z); scene.add(genang); const g = genang;
    const lubang = new T.Mesh(new T.CircleGeometry(.08, 20), new T.MeshStandardMaterial({ color: 0x334155, metalness: .8, roughness: .3 })); lubang.rotation.x = -Math.PI / 2; lubang.position.set(.32, .001, .28); g.add(lubang);
    const air = new T.Mesh(new T.CircleGeometry(.5, 36), new T.MeshStandardMaterial({ color: 0x7dd3fc, transparent: true, opacity: .5, roughness: .03, metalness: .3 })); air.rotation.x = -Math.PI / 2; air.position.y = .003; g.add(air);
    const cincin = new T.Mesh(new T.TorusGeometry(.12, .008, 6, 24), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .7 })); cincin.rotation.x = -Math.PI / 2; cincin.position.copy(lubang.position); g.add(cincin);
    animasi(detik, u => { const isi = u < .5 ? halus(u * 2) : 1 - halus((u - .5) * 2); air.scale.setScalar(.2 + isi); air.position.set(.32 * (1 - isi) * (u > .5), .003, .28 * (1 - isi) * (u > .5)); cincin.visible = u > .4 && u < .98; cincin.scale.setScalar(1.6 - (performance.now() / 500 % 1)); }).then(() => { if (genang === g) { scene.remove(g); genang = null; } });
  }

  addEventListener('DOMContentLoaded', () => setTimeout(() => {
    ACT_asliBaca = ACT.read; ACT.read = () => (bacaAktif ? null : rakBuku());
    ACT.wardrobe = () => { window.beep?.('door'); window.Warga.openStyle(); };
    const kopiLama = ACT.coffee;
    ACT.coffee = () => window.Bareng.menu('Kopi', [['fa-mug-saucer', 'Minum kopi di meja kerja', kopiMeja], ['fa-mug-hot', 'Seduh sendiri (tuang, gula, air, aduk)', () => window.Dapur.kopi()], ['fa-bolt', 'Ambil cepat', () => kopiLama?.()]]);
    new MutationObserver(() => document.querySelectorAll(BISA_GESER).forEach(geserkan)).observe(document.body, { childList: true });
    tombol = Object.assign(document.createElement('button'), { id: 'sandarBtn', hidden: true, onclick: bersandar }); tombol.innerHTML = '<i class="fa-solid fa-couch"></i> Bersandar'; document.body.append(tombol);
    setInterval(() => { const ada = duduk() && !document.querySelector('#langkahPanel,.pergiBar.buku,#phoneWrap:not([hidden]),#barengPanel'); tombol.hidden = !ada; if (!ada) lepasSandar(); }, 500);
  }, 50));

  return { baca, rakBuku, kopiMeja, bersandar, pakaiAlat, lepasAlat, genangan };
})();
