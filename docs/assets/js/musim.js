/* Cuaca dan musim pilihan sendiri: langit jendela, halaman, pepohonan, tanah, dan partikel salju/daun/bunga. */
window.Musim = (() => {
  const MUSIM = [['biasa', 'Hijau biasa', 'fa-seedling'], ['semi', 'Musim semi', 'fa-spa'], ['kemarau', 'Kemarau', 'fa-sun'], ['gugur', 'Musim gugur', 'fa-leaf'], ['salju', 'Musim salju', 'fa-snowflake']];
  const CUACA = [['auto', 'Berubah sendiri', 'fa-shuffle'], ['cerah', 'Cerah', 'fa-sun'], ['mendung', 'Mendung', 'fa-cloud'], ['hujan', 'Hujan', 'fa-cloud-rain'], ['badai', 'Badai petir', 'fa-cloud-bolt']];
  // [rumput, daun tua, daun muda, atap, padang jendela, pohon jendela, sawah]
  const WARNA = {
    biasa: ['#4d8b31', '#2f7d3a', '#3f9142', '#9f3a2c', '#6fae3f', '#2f7d3a', null],
    semi: ['#66a83e', '#f472b6', '#fbcfe8', '#9f3a2c', '#85c44d', '#ec7fb4', '#7ec850'],
    kemarau: ['#b59a55', '#8a7a34', '#a3903f', '#a8482f', '#c2a75c', '#8f7d36', '#c7a04a'],
    gugur: ['#8d7a35', '#c2571a', '#e0a11b', '#7f2f22', '#a58b3a', '#c96a1d', '#b07a2a'],
    salju: ['#e8eef7', '#dbe4f0', '#f4f7fb', '#e2e8f0', '#e6edf7', '#cbd8ea', '#dfe7f2']
  };
  const kini = () => WARNA[P.musim] ? P.musim : 'biasa';
  const warna = () => WARNA[kini()];
  const pilihan = () => P.cuacaPilih || 'auto';
  let T, teras, bahan = null, tanah, partikel, data = [], terpasang = '', panel = null;

  function tekstur(jenis) {
    const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
    let s = 11; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
    g.fillStyle = WARNA[jenis][0]; g.fillRect(0, 0, 256, 256);
    const titik = (n, warnaTitik, rx, ry) => { for (let i = 0; i < n; i++) { g.fillStyle = warnaTitik[i % warnaTitik.length]; g.beginPath(); g.ellipse(r() * 256, r() * 256, rx, ry, r() * 3.14, 0, 7); g.fill(); } };
    if (jenis === 'salju') { titik(500, ['#ffffff', '#d5deec'], 2.4, 1.8); titik(60, ['#bfdbfe'], 1, 1); }
    else if (jenis === 'gugur') { titik(700, ['#6f6a2c', '#a89244'], 1, 3); titik(150, ['#c2410c', '#d97706', '#eab308', '#7c2d12'], 4.5, 2.6); }
    else if (jenis === 'kemarau') { titik(500, ['#a08643', '#c9b06a'], 1, 3); g.strokeStyle = 'rgba(92,64,32,.55)'; g.lineWidth = 1.5; for (let i = 0; i < 40; i++) { let x = r() * 256, y = r() * 256; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += r() * 24 - 12; y += r() * 24 - 12; g.lineTo(x, y); } g.stroke(); } }
    else { titik(900, jenis === 'semi' ? ['#57942f', '#8fca58'] : ['#3f7628', '#62a241'], 1, 3); if (jenis === 'semi') titik(90, ['#f472b6', '#fde047', '#ffffff', '#c084fc'], 2, 2); }
    const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.repeat.set(12, 12); return t;
  }
  // kumpulkan bahan halaman sekali, berdasarkan warna aslinya
  function catat() {
    bahan = [];
    teras.traverse(o => {
      if (!o.isMesh || !o.material?.color) return;
      const h = '#' + o.material.color.getHexString(), k = WARNA.biasa.indexOf(h);
      if (k >= 0 && k < 4) bahan.push([o, k]);
    });
    tanah = bahan.find(([o, k]) => k === 0 && o.geometry.type === 'CircleGeometry')?.[0];
    for (const [o] of bahan) o.material = o.material.clone();
  }
  function pasang() {
    const m = kini(); if (m === terpasang || !teras) return; terpasang = m;
    if (!bahan) catat();
    for (const [o, k] of bahan) o.material.color.set(WARNA[m][k]);
    if (tanah) { tanah.material.map?.dispose(); tanah.material.map = tekstur(m); tanah.material.color.set(0xffffff); tanah.material.needsUpdate = true; }
  }
  const jenisPartikel = () => {
    const m = kini(), hujan = P.weather === 'hujan';
    if (m === 'salju') return { n: 420, warna: ['#ffffff'], s: .075, jatuh: .55, goyang: .25 };
    if (hujan) return { n: 420, warna: ['#bfdbfe'], s: .045, jatuh: 6, goyang: .02 };
    if (m === 'gugur') return { n: 150, warna: ['#ea580c', '#f59e0b', '#b91c1c', '#ca8a04'], s: .14, jatuh: .5, goyang: .7 };
    if (m === 'semi') return { n: 130, warna: ['#f9a8d4', '#fbcfe8', '#ffffff'], s: .09, jatuh: .35, goyang: .6 };
    if (m === 'kemarau') return { n: 70, warna: ['#d6b36a'], s: .05, jatuh: -.04, goyang: 1.2 };
    return null;
  };
  let kunciP = '';
  function siapkanPartikel() {
    const j = jenisPartikel(), kunci = kini() + P.weather; if (kunci === kunciP) return; kunciP = kunci;
    if (partikel) { teras.remove(partikel); partikel.geometry.dispose(); partikel.material.dispose(); partikel = null; }
    if (!j) return;
    const pos = new Float32Array(j.n * 3), col = new Float32Array(j.n * 3), c = new T.Color(); data = [];
    for (let i = 0; i < j.n; i++) { data.push([Math.random() * 18 - 9, Math.random(), Math.random() * 18 - 7, Math.random() * 6.28]); c.set(j.warna[i % j.warna.length]); col.set([c.r, c.g, c.b], i * 3); }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('color', new T.BufferAttribute(col, 3));
    const bulat = document.createElement('canvas'); bulat.width = bulat.height = 32; const b = bulat.getContext('2d'); b.fillStyle = '#fff'; b.beginPath(); b.arc(16, 16, 15, 0, 7); b.fill();
    partikel = new T.Points(geo, new T.PointsMaterial({ map: new T.CanvasTexture(bulat), alphaTest: .4, size: j.s, vertexColors: true, transparent: true, opacity: .9, depthWrite: false }));
    partikel.frustumCulled = false; partikel.userData.j = j; partikel.raycast = () => {}; teras.add(partikel);
  }

  /* ----- dipakai pemandangan jendela ----- */
  function lukisPartikel(g, t, W, H) {
    const j = jenisPartikel(); if (!j || kini() === 'biasa') return;
    const n = Math.min(130, j.n), hujan = j.jatuh > 3;
    for (let i = 0; i < n; i++) {
      const x = ((i * 137.5 + Math.sin(t * 1.3 + i) * 26 * j.goyang + (kini() === 'kemarau' ? t * 40 : 0)) % W + W) % W, y = ((i * 61.8 + t * (hujan ? 520 : j.jatuh * 90)) % H + H) % H;
      g.fillStyle = j.warna[i % j.warna.length];
      if (hujan) g.fillRect(x, y, 1.5, 13);
      else { g.beginPath(); g.ellipse(x, y, j.s * 36, j.s * (kini() === 'salju' ? 36 : 20), t * 2 + i, 0, 7); g.fill(); }
    }
  }

  /* ----- pengaturan ----- */
  function setCuaca(k) {
    P.cuacaPilih = k; save();
    if (k !== 'auto') window.Alam?.ganti(k);
    gambar();
  }
  function setMusim(k) {
    P.musim = k; save();
    if (k === 'salju' && P.cuacaPilih === 'auto') window.Alam?.ganti('mendung');
    window.say?.(`${MUSIM.find(x => x[0] === k)[1]} di luar rumah. Lihat lewat jendela atau keluar ke teras.`); gambar();
  }
  const tutup = () => { panel?.remove(); panel = null; };
  function gambar() {
    if (!panel) return;
    const tombol = (daftar, aktif, attr) => daftar.map(([k, n, i]) => `<button data-${attr}="${k}" class="${k === aktif ? 'pri' : ''}"><i class="fa-solid ${i}"></i> ${n}</button>`).join('');
    panel.innerHTML = `<div class="kepala"><b><i class="fa-solid fa-cloud-sun"></i> Cuaca dan musim</b><button data-x aria-label="Tutup"><i class="fa-solid fa-xmark"></i></button></div>
      <p>Cuaca</p><div class="pilihan">${tombol(CUACA, pilihan(), 'c')}</div>
      <p>Musim</p><div class="pilihan">${tombol(MUSIM, kini(), 'm')}</div>
      <p>Suara dan waktu</p><div class="pilihan"><button data-petir class="${P.tanpaPetir ? '' : 'pri'}"><i class="fa-solid fa-bolt"></i> Kilat dan guntur: ${P.tanpaPetir ? 'mati' : 'nyala'}</button><button data-waktu><i class="fa-solid fa-clock"></i> Ganti pagi/siang/sore/malam</button><button data-teras><i class="fa-solid fa-tree"></i> Lihat dari teras</button></div>`;
    panel.querySelector('[data-x]').onclick = tutup;
    panel.querySelectorAll('[data-c]').forEach(b => b.onclick = () => setCuaca(b.dataset.c));
    panel.querySelectorAll('[data-m]').forEach(b => b.onclick = () => setMusim(b.dataset.m));
    panel.querySelector('[data-petir]').onclick = () => { P.tanpaPetir = !P.tanpaPetir; save(); gambar(); };
    panel.querySelector('[data-waktu]').onclick = () => { P.jamAsli = false; Jendela.next(); };
    panel.querySelector('[data-teras]').onclick = () => { tutup(); window.Kamar3?.keTeras(); };
  }
  function buka() {
    if (panel) return tutup();
    window.Bareng?.tutup(); window.Tivi?.tutup();
    panel = document.createElement('div'); panel.id = 'musimPanel'; panel.className = 'lembar'; document.body.append(panel); gambar();
  }

  return {
    buka, tutup, warna, kini, pilihan, setMusim, setCuaca, lukisPartikel, MUSIM: MUSIM.map(x => x[0]),
    tick(t, dt) {
      T = window.THREE; const g = window.Kamar3?.teras(); if (!g) return;
      if (g !== teras) { teras = g; bahan = null; terpasang = ''; kunciP = ''; partikel = null; }
      if (!teras.visible) return;
      pasang(); siapkanPartikel();
      if (!partikel) return;
      const j = partikel.userData.j, a = partikel.geometry.attributes.position;
      for (let i = 0; i < data.length; i++) {
        const d = data[i]; d[1] -= dt * j.jatuh / 6; if (d[1] < 0) d[1] += 1; if (d[1] > 1) d[1] -= 1;
        a.setXYZ(i, d[0] + Math.sin(t * .9 + d[3]) * j.goyang, d[1] * 6, d[2] + Math.cos(t * .7 + d[3]) * j.goyang * .6);
      }
      a.needsUpdate = true;
    }
  };
})();
