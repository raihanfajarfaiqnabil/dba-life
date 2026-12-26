/* Pemandangan di luar jendela (langit, gunung, sawah, desa dan sapi) dan pengatur pagi/siang/sore/malam.
   Digambar ke kanvas lalu ditempel ke kaca; disegarkan sekitar 8x per detik. */
window.Jendela = (() => {
  const W = 640, H = 416;
  let cv, g, tex, last = -1, lastKey = '';
  const mix = (a, b, u) => { const p = v => [1, 3, 5].map(i => parseInt(v.slice(i, i + 2), 16)); const x = p(a), y = p(b); return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * u)).join(',')})`; };
  // [menit, langit atas, langit bawah, gunung jauh, gunung dekat, tanah]
  const KEYS = [
    [0, '#050b1f', '#14224a', '#16213f', '#0d1630', '#0a1420'], [300, '#111c45', '#3b3a6b', '#2a2d55', '#1a2142', '#111d24'],
    [390, '#4c7fc4', '#ffc58a', '#8a8fb8', '#4f6a78', '#4f7a3a'], [540, '#3b91e0', '#cdeafd', '#86a6c9', '#3f7d63', '#5fa13f'],
    [780, '#2b7fd9', '#bfe3fb', '#7f9fc4', '#35755a', '#62a83c'], [990, '#4a7fc0', '#ffe0a8', '#8d93b4', '#476b58', '#6d9a3a'],
    [1065, '#3d3b78', '#ff8a4c', '#6b4e7a', '#3b2f52', '#3d4a2c'], [1140, '#0b1437', '#4a3a68', '#252a52', '#161d3c', '#121c1c'], [1440, '#050b1f', '#14224a', '#16213f', '#0d1630', '#0a1420']
  ];
  function palette(m) {
    let i = 0; while (i < KEYS.length - 2 && m >= KEYS[i + 1][0]) i++;
    const a = KEYS[i], b = KEYS[i + 1], u = (m - a[0]) / (b[0] - a[0]);
    return [1, 2, 3, 4, 5].map(k => mix(a[k], b[k], u));
  }
  function ridge(base, amp, seed, color) {
    g.fillStyle = color; g.beginPath(); g.moveTo(0, H);
    for (let x = 0; x <= W; x += 8) g.lineTo(x, base - amp * (.55 * Math.abs(Math.sin(x * .0071 + seed)) + .3 * Math.abs(Math.sin(x * .019 + seed * 2.3)) + .08 * Math.sin(x * .09 + seed)));
    g.lineTo(W, H); g.fill();
  }
  const disc = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  function cloud(x, y, s, c) { g.fillStyle = c; for (const [dx, dy, r] of [[0, 0, 24], [26, -10, 30], [58, 0, 22], [30, 8, 28]]) { g.beginPath(); g.ellipse(x + dx * s, y + dy * s, r * s, r * s * .68, 0, 0, 7); g.fill(); } }
  function car(x, y, s, color, dir, night) {
    g.save(); g.translate(x, y); g.scale(s * dir, s);
    g.fillStyle = color; g.beginPath(); g.roundRect(-30, -16, 60, 16, 6); g.fill(); g.beginPath(); g.roundRect(-16, -28, 30, 14, [10, 10, 0, 0]); g.fill();
    g.fillStyle = night ? '#fde68a' : '#dbeafe'; g.fillRect(-11, -25, 10, 9); g.fillRect(2, -25, 9, 9);
    disc(-17, 1, 7, '#0f172a'); disc(17, 1, 7, '#0f172a');
    if (night) { g.fillStyle = 'rgba(253,230,138,.35)'; g.beginPath(); g.moveTo(30, -10); g.lineTo(86, -20); g.lineTo(86, 4); g.fill(); disc(30, -9, 4, '#fef9c3'); disc(-30, -9, 3, '#ef4444'); }
    g.restore();
  }
  function paint(t, m, weather) {
    const night = m >= 1140 || m < 360, kelabu = weather === 'hujan' || weather === 'mendung';
    const [top, bottom, far, near, land] = palette(m);
    const sky = g.createLinearGradient(0, 0, 0, 270); sky.addColorStop(0, top); sky.addColorStop(1, bottom); g.fillStyle = sky; g.fillRect(0, 0, W, H);
    if (night && !kelabu) for (let i = 0; i < 90; i++) disc((i * 137.5) % W, (i * 61.8) % 190, i % 9 ? 1.1 : 2, `rgba(255,255,255,${.45 + .4 * Math.sin(t * 1.5 + i)})`);
    // matahari dari timur (kiri) ke barat (kanan); bulan saat malam
    if (!kelabu) {
      const day = (m - 360) / 780;
      if (day >= 0 && day <= 1) { const x = 60 + day * 520, y = 230 - Math.sin(day * Math.PI) * 180; const glow = g.createRadialGradient(x, y, 4, x, y, 90); glow.addColorStop(0, 'rgba(255,244,200,.9)'); glow.addColorStop(1, 'rgba(255,244,200,0)'); g.fillStyle = glow; g.fillRect(x - 90, y - 90, 180, 180); disc(x, y, 24, '#fff6c9'); }
      else { disc(500, 72, 28, '#eef2ff'); disc(512, 64, 25, top); }
    }
    const cl = kelabu ? 'rgba(130,143,165,.95)' : night ? 'rgba(90,105,150,.35)' : 'rgba(255,255,255,.88)';
    for (let i = 0; i < (kelabu ? 9 : 4); i++) cloud((i * 190 + t * (7 + i % 3 * 3)) % (W + 160) - 100, 40 + (i * 47) % 100, .8 + (i % 3) * .2, cl);
    ridge(262, 150, 1.3, far);
    // gunung utama dengan puncak
    g.fillStyle = near; g.beginPath(); g.moveTo(150, 270); g.lineTo(318, 96); g.quadraticCurveTo(336, 82, 356, 98); g.lineTo(520, 270); g.fill();
    g.fillStyle = night ? 'rgba(190,200,235,.35)' : 'rgba(255,255,255,.75)'; g.beginPath(); g.moveTo(292, 123); g.lineTo(318, 96); g.quadraticCurveTo(336, 82, 356, 98); g.lineTo(382, 125); g.lineTo(358, 116); g.lineTo(338, 132); g.lineTo(318, 114); g.fill();
    const musim = window.Musim?.warna(), salju = window.Musim?.kini() === 'salju';
    ridge(286, 46, 4.1, salju && !night ? '#dbe4f0' : near);
    g.fillStyle = musim?.[6] && !night ? musim[6] : land; g.fillRect(0, 278, W, H - 278);
    // petak sawah, rumah, pohon
    g.strokeStyle = 'rgba(255,255,255,.14)'; g.lineWidth = 3; for (let x = -200; x < W + 200; x += 70) { g.beginPath(); g.moveTo(320 + (x - 320) * .45, 280); g.lineTo(x, 332); g.stroke(); }
    for (const [x, c] of [[46, '#dc2626'], [112, '#ea580c'], [470, '#b91c1c'], [556, '#c2410c']]) {
      g.fillStyle = night ? '#1e293b' : '#f1ede4'; g.fillRect(x, 286, 44, 26); g.fillStyle = night ? '#3b1d1d' : salju ? '#eef2f8' : c; g.beginPath(); g.moveTo(x - 6, 288); g.lineTo(x + 22, 266); g.lineTo(x + 50, 288); g.fill();
      g.fillStyle = night ? '#fde047' : '#475569'; g.fillRect(x + 9, 294, 10, 10); g.fillRect(x + 27, 294, 10, 10);
    }
    for (let i = 0; i < 11; i++) { const x = (i * 71 + 20) % W, y = 318 - (i % 3) * 6; g.fillStyle = '#3f2d1f'; g.fillRect(x - 2, y - 14, 4, 16); disc(x, y - 20, 11 + i % 3 * 2, night ? '#0b2016' : musim?.[5] || '#2f7d3a'); }
    // padang rumput, jalan setapak, pagar, dan sapi
    g.fillStyle = night ? (salju ? '#5b6b8c' : '#0e2016') : musim?.[4] || '#6fae3f'; g.fillRect(0, 334, W, H - 334);
    g.strokeStyle = night ? '#2b241c' : '#c4a574'; g.lineWidth = 16; g.beginPath(); g.moveTo(330, 420); g.bezierCurveTo(300, 380, 420, 360, 340, 320); g.stroke();
    const sapi = (x, y, s, dir, fase) => {
      g.save(); g.translate(x + Math.sin(t * .12 + fase) * 16, y); g.scale(s * dir, s);
      const putih = night ? '#94a3b8' : '#f8fafc', hitam = '#1f2937', tunduk = Math.sin(t * .7 + fase) > 0 ? 9 : 0;
      g.fillStyle = hitam; for (const kx of [-19, -9, 9, 17]) g.fillRect(kx, -10, 5, 14);
      g.fillStyle = putih; g.beginPath(); g.roundRect(-24, -30, 48, 23, 9); g.fill();
      g.fillStyle = hitam; g.beginPath(); g.ellipse(-8, -23, 10, 7, .3, 0, 7); g.ellipse(13, -14, 7, 5, 0, 0, 7); g.fill();
      g.fillStyle = putih; g.beginPath(); g.roundRect(20, -34 + tunduk, 17, 16, 6); g.fill(); g.fillStyle = '#f9a8b4'; g.fillRect(30, -26 + tunduk, 8, 8); disc(27, -28 + tunduk, 1.8, hitam);
      g.strokeStyle = hitam; g.lineWidth = 2; g.beginPath(); g.moveTo(-24, -26); g.quadraticCurveTo(-32, -18, -28 + Math.sin(t * 3 + fase) * 3, -8); g.stroke();
      g.restore();
    };
    sapi(95, 362, .9, 1, 0); sapi(215, 350, .7, -1, 2); sapi(480, 366, 1.05, -1, 4); sapi(575, 348, .65, 1, 1);
    g.strokeStyle = night ? '#3f3428' : '#8b5e34'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, 386); g.lineTo(W, 386); g.moveTo(0, 398); g.lineTo(W, 398); g.stroke();
    for (let x = 14; x < W; x += 44) g.fillStyle = night ? '#4a3d2e' : '#a06c3c', g.fillRect(x, 376, 7, 32);
    if (!night) for (let i = 0; i < 3; i++) { const x = (t * 26 + i * 170) % (W + 60) - 30, y = 110 + i * 22 + Math.sin(t * 5 + i) * 3; g.strokeStyle = '#334155'; g.lineWidth = 2; g.beginPath(); g.moveTo(x - 8, y - 4); g.quadraticCurveTo(x - 4, y - 7, x, y); g.quadraticCurveTo(x + 4, y - 7, x + 8, y - 4); g.stroke(); }
    window.Musim?.lukisPartikel(g, t, W, H);
    if (window.Musim?.kini() === 'kemarau' && !night) { g.fillStyle = 'rgba(255,170,40,.12)'; g.fillRect(0, 0, W, H); }
    if (kelabu) { g.fillStyle = 'rgba(100,116,139,.28)'; g.fillRect(0, 0, W, H); }
    if (window.Alam?.badai()) { g.fillStyle = 'rgba(8,12,30,.45)'; g.fillRect(0, 0, W, H); }
    if (window.Alam?.kilat()) { g.fillStyle = 'rgba(220,230,255,.45)'; g.fillRect(0, 0, W, H); g.strokeStyle = '#fff'; g.lineWidth = 4; g.beginPath(); let x = 120 + (t * 977) % 400, y = 0; g.moveTo(x, y); while (y < 260) { x += Math.random() * 50 - 25; y += 34; g.lineTo(x, y); } g.stroke(); }
  }
  return {
    material(T, baru) {   // satu kanvas dipakai semua kaca
      if (!cv) { cv = document.createElement('canvas'); cv.width = W; cv.height = H; g = cv.getContext('2d'); }
      if (baru || !tex) tex = new T.CanvasTexture(cv), tex.colorSpace = T.SRGBColorSpace; lastKey = ''; last = -1;
      return new T.MeshBasicMaterial({ map: tex, toneMapped: false, fog: false });
    },
    draw(t, minutes = 480, weather = 'cerah') {
      if (!tex) return;
      const key = Math.floor(minutes) + weather + (window.Musim?.kini() || '');
      if (key === lastKey && t - last < .12 && t >= last) return;
      last = t; lastKey = key; paint(t, ((minutes % 1440) + 1440) % 1440, weather); tex.needsUpdate = true;
    },
    canvas: () => cv,
    // ganti waktu: pagi -> siang -> sore -> malam
    next() {
      const slots = [[420, 'Pagi', 'fa-mug-hot'], [720, 'Siang', 'fa-sun'], [1050, 'Sore', 'fa-cloud-sun'], [1260, 'Malam', 'fa-moon']];
      const m = P.minutes % 1440, s = slots.find(x => x[0] > m + 20) || slots[0];
      if (s[0] <= m) { P.day++; window.onDayAdvance?.(); }
      P.minutes = s[0]; Room3D.updateDayNight(); save(); window.taskbar?.(); window.hud?.();
      window.toast?.(`Sekarang ${s[1].toLowerCase()}. Lihat ke luar jendela.`);
    }
  };
})();
