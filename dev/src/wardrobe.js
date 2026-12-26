/* ---------- Lemari: motif nusantara, outfit, hijab, aksesori, bentuk badan ---------- */
window.Wardrobe = (() => {
  const tiles = {};
  // ubin motif 128px digambar sendiri
  // serat kain (anyaman miring) supaya baju polos tidak terlihat seperti plastik
  let serat = null;
  function kain() {
    if (serat) return serat;
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const g = c.getContext('2d'); g.fillStyle = '#eeeeee'; g.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 4) for (let x = 0; x < 256; x += 4) {
      const v = ((x / 4 + y / 4) % 3 === 0 ? 210 : 244) + ((x * 7 + y * 13) % 17) - 8;
      g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x, y, 4, 3);
    }
    g.globalAlpha = .12; g.fillStyle = '#777'; for (let x = 0; x < 256; x += 16) g.fillRect(x, 0, 2, 256); g.globalAlpha = 1;
    return serat = c;
  }
  const seratTex = (T, rep) => { const t = new T.CanvasTexture(kain()); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.repeat.set(rep, rep); t.anisotropy = 4; return t; };
  function tile(name, c1, c2, c3) {
    const key = [name, c1, c2, c3].join();
    if (tiles[key]) return tiles[key];
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const g = c.getContext('2d');
    g.fillStyle = c1; g.fillRect(0, 0, 128, 128);
    g.strokeStyle = c2; g.fillStyle = c2; g.lineCap = 'round';
    const dot = (x, y, r, col = c2) => { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
    const oval = (x, y, rx, ry, a, col) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, 7); g.fill(); };
    if (name === 'parang') { for (let i = -128; i < 256; i += 42) { g.lineWidth = 11; g.strokeStyle = c2; g.beginPath(); for (let y = -10; y <= 138; y += 4) g.lineTo(i + y + Math.sin(y / 9) * 6, y); g.stroke(); for (let y = 6; y < 128; y += 22) dot(i + y + 20, y, 4, c3); } }
    else if (name === 'kawung') { for (let x = 0; x <= 128; x += 64) for (let y = 0; y <= 128; y += 64) { for (let k = 0; k < 4; k++) { const a = Math.PI / 4 + k * Math.PI / 2; oval(x + Math.cos(a) * 20, y + Math.sin(a) * 20, 19, 11, a, c2); oval(x + Math.cos(a) * 20, y + Math.sin(a) * 20, 9, 4, a, c3); } dot(x, y, 4, c3); } }
    else if (name === 'mega') { for (const [x, y] of [[32, 32], [96, 96], [96, 32], [32, 96]]) for (let r = 28; r > 4; r -= 7) { g.strokeStyle = r % 14 ? c2 : c3; g.lineWidth = 3.5; g.beginPath(); g.arc(x - 10, y, r * .6, Math.PI, 0); g.arc(x + 8, y, r * .72, Math.PI * 1.15, Math.PI * .4); g.arc(x - 6, y + 6, r * .5, 0, Math.PI); g.stroke(); } }
    else if (name === 'truntum') { for (let x = 0; x <= 128; x += 32) for (let y = 0; y <= 128; y += 32) { const ox = (y / 32) % 2 ? 16 : 0; for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; oval(x + ox + Math.cos(a) * 7, y + Math.sin(a) * 7, 4, 1.6, a, c2); } dot(x + ox, y, 2.4, c3); } }
    else if (name === 'tenun') { for (let y = 0; y < 128; y += 32) { g.fillStyle = c2; for (let x = 0; x < 128; x += 16) { g.beginPath(); g.moveTo(x + 8, y + 2); g.lineTo(x + 15, y + 14); g.lineTo(x + 8, y + 26); g.lineTo(x + 1, y + 14); g.fill(); dot(x + 8, y + 14, 3, c3); g.fillStyle = c2; } g.fillStyle = c3; g.fillRect(0, y + 28, 128, 2); } }
    else if (name === 'songket') { for (let x = 0; x < 128; x += 16) for (let y = 0; y < 128; y += 16) { const d = Math.abs(((x + 64) % 64) - 32) + Math.abs(((y + 64) % 64) - 32); g.save(); g.translate(x + 8, y + 8); g.rotate(Math.PI / 4); g.fillStyle = d % 32 ? c2 : c3; g.fillRect(-3, -3, 6, 6); g.restore(); } }
    else if (name === 'sasirangan') { for (let y = 8; y < 128; y += 24) { g.strokeStyle = y % 48 > 8 ? c2 : c3; g.lineWidth = 6; g.setLineDash([7, 5]); g.beginPath(); for (let x = 0; x <= 128; x += 4) g.lineTo(x, y + Math.sin(x / 128 * Math.PI * 4) * 8); g.stroke(); } g.setLineDash([]); }
    else if (name === 'flanel') { for (let i = 0; i < 128; i += 32) { g.globalAlpha = .6; g.fillStyle = c2; g.fillRect(i, 0, 12, 128); g.fillRect(0, i, 128, 12); g.globalAlpha = 1; g.fillStyle = c3; g.fillRect(i + 22, 0, 2, 128); g.fillRect(0, i + 22, 128, 2); } }
    else if (name === 'gingham') { g.globalAlpha = .5; g.fillStyle = c2; for (let i = 0; i < 128; i += 16) { g.fillRect(i, 0, 8, 128); g.fillRect(0, i, 128, 8); } g.globalAlpha = 1; }
    else if (name === 'brokat') { g.strokeStyle = c2; g.lineWidth = 1; g.globalAlpha = .35; for (let i = -128; i < 256; i += 10) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 128, 128); g.moveTo(i + 128, 0); g.lineTo(i, 128); g.stroke(); } g.globalAlpha = 1; for (let x = 0; x <= 128; x += 42.67) for (let y = 0; y <= 128; y += 42.67) { for (let k = 0; k < 6; k++) { const a = k * 1.047; oval(x + Math.cos(a) * 10, y + Math.sin(a) * 10, 7, 4, a, c2); } dot(x, y, 4, c3); for (let k = 0; k < 8; k++) dot(x + 21 + Math.cos(k * .785) * 6, y + 21 + Math.sin(k * .785) * 6, 1.6, c3); } }
    else if (name === 'rajut') { for (let x = 0; x < 128; x += 8) { g.fillStyle = c2; g.fillRect(x, 0, 3, 128); for (let y = 0; y < 128; y += 6) { g.strokeStyle = c3; g.lineWidth = 1; g.beginPath(); g.moveTo(x + 3, y); g.lineTo(x + 5.5, y + 3); g.lineTo(x + 8, y); g.stroke(); } } }
    else if (name === 'garis') { for (let y = 0; y < 128; y += 16) { g.fillStyle = c2; g.fillRect(0, y, 128, 7); } }
    else if (name === 'denim') { for (let i = 0; i < 2600; i++) { g.fillStyle = i % 2 ? c2 : c3; g.globalAlpha = .35; g.fillRect((i * 53) % 128, (i * 97) % 127, 1, 3); } g.globalAlpha = 1; }
    else if (name === 'bunga') { for (let i = 0; i < 16; i++) { const x = (i % 4) * 32 + (Math.floor(i / 4) % 2 ? 24 : 8), y = Math.floor(i / 4) * 32 + 14; for (let k = 0; k < 5; k++) { const a = k * 1.256; dot(x + Math.cos(a) * 6, y + Math.sin(a) * 6, 4); } dot(x, y, 3, c3); } }
    if (name === 'renda') {   // brokat jaring dengan bunga bertepi emas pucat
      let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
      g.strokeStyle = c2; g.lineWidth = .8; for (let i = 0; i < 260; i++) { const x = r() * 128, y = r() * 128; g.beginPath(); g.moveTo(x, y); g.lineTo(x + r() * 22 - 11, y + r() * 22 - 11); g.stroke(); }
      for (const [x, y] of [[32, 30], [96, 94]]) { for (let k = 0; k < 5; k++) { const a = k * 1.257 - 1.57; g.strokeStyle = c3; g.lineWidth = 1.4; g.beginPath(); g.ellipse(x + Math.cos(a) * 11, y + Math.sin(a) * 11, 11, 6.5, a, 0, 7); g.stroke(); } dot(x, y, 2.5, c3); }
    }
    const bentuk = (x, y, r, n, dalam, col) => { g.fillStyle = col; g.beginPath(); for (let k = 0; k < n * 2; k++) { const a = k * Math.PI / n - Math.PI / 2, rr = k % 2 ? r * dalam : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.fill(); };
    if (name === 'polkadot') { for (let x = 0; x <= 128; x += 32) for (let y = 0; y <= 128; y += 32) { dot(x, y, 7); dot(x + 16, y + 16, 7); } }
    else if (name === 'bintang') { for (let x = 0; x <= 128; x += 42.67) for (let y = 0; y <= 128; y += 42.67) { bentuk(x, y, 11, 5, .45, c2); bentuk(x + 21, y + 21, 6, 5, .45, c3); } }
    else if (name === 'hati') { for (let x = 0; x <= 128; x += 42.67) for (let y = 0; y <= 128; y += 42.67) { const h = (hx, hy, s, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(hx, hy + s); g.bezierCurveTo(hx - s * 2, hy - s * .5, hx - s * .5, hy - s * 1.4, hx, hy - s * .4); g.bezierCurveTo(hx + s * .5, hy - s * 1.4, hx + s * 2, hy - s * .5, hx, hy + s); g.fill(); }; h(x, y, 9, c2); h(x + 21, y + 21, 5, c3); } }
    else if (name === 'zigzag') { g.lineWidth = 6; for (let y = 0; y <= 144; y += 24) { g.strokeStyle = (y / 24) % 2 ? c2 : c3; g.beginPath(); for (let x = 0; x <= 128; x += 16) g.lineTo(x, y + ((x / 16) % 2 ? -8 : 8)); g.stroke(); } }
    else if (name === 'ombak') { g.lineWidth = 5; for (let y = 0; y <= 144; y += 20) { g.strokeStyle = (y / 20) % 2 ? c2 : c3; g.beginPath(); for (let x = 0; x <= 128; x += 4) g.lineTo(x, y + Math.sin(x / 64 * Math.PI * 2) * 6); g.stroke(); } }
    else if (name === 'loreng') { let s = 5; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 26; i++) oval(r() * 128, r() * 128, 8 + r() * 14, 4 + r() * 7, r() * 3, i % 3 ? c2 : c3); }
    else if (name === 'pelangi') { ['#ef4444', '#f97316', '#eab308', '#22c55e', '#0ea5e9', '#6366f1', '#a855f7', '#ec4899'].forEach((col, i) => { g.fillStyle = col; g.fillRect(0, i * 16, 128, 16); }); }
    else if (name === 'sakura') { for (let i = 0; i < 12; i++) { const x = (i % 3) * 43 + (Math.floor(i / 3) % 2 ? 30 : 10), y = Math.floor(i / 3) * 32 + 14; for (let k = 0; k < 5; k++) { const a = k * 1.257; oval(x + Math.cos(a) * 7, y + Math.sin(a) * 7, 7, 4.5, a, c2); } dot(x, y, 3, c3); } }
    return tiles[key] = c;
  }
  const MOTIF = [['', 'Polos'], ['garis', 'Garis'], ['gingham', 'Kotak'], ['flanel', 'Flanel'], ['polkadot', 'Polkadot'], ['bintang', 'Bintang'], ['hati', 'Hati'], ['bunga', 'Bunga'], ['sakura', 'Sakura'], ['zigzag', 'Zigzag'], ['ombak', 'Ombak'], ['loreng', 'Loreng'], ['pelangi', 'Pelangi'], ['denim', 'Denim'], ['rajut', 'Rajut'], ['brokat', 'Brokat'], ['renda', 'Renda'], ['parang', 'Parang'], ['kawung', 'Kawung'], ['mega', 'Megamendung'], ['truntum', 'Truntum'], ['tenun', 'Tenun'], ['songket', 'Songket'], ['sasirangan', 'Sasirangan']];
  const PALET = ['#f8fafc', '#14151a', '#6b7280', '#ef4444', '#b91c1c', '#f97316', '#eab308', '#22c55e', '#15803d', '#14b8a6', '#0ea5e9', '#2563eb', '#1e3a8a', '#7c3aed', '#a855f7', '#ec4899', '#f7b6cf', '#a9805a', '#6b4a2f', '#e2d3b8', '#8a9a7b', '#6d1420'];
  // panjang rok: [akhir rok dari lutut/kaki, lipit]
  const ROK = [['', 'Celana'], ['pendek', 'Rok pendek selutut atas'], ['selutut', 'Rok selutut'], ['lipit', 'Rok lipit'], ['panjang', 'Rok panjang'], ['mekar', 'Rok mekar'], ['gamis', 'Gamis']];
  const BAWAH = [['', 'Panjang'], ['tigaperempat', '7/8'], ['selutut', 'Selutut'], ['pendek', 'Pendek']];
  const geser = (hex, f) => '#' + [1, 3, 5].map(i => Math.max(0, Math.min(255, Math.round(f > 0 ? parseInt(hex.slice(i, i + 2), 16) + (255 - parseInt(hex.slice(i, i + 2), 16)) * f : parseInt(hex.slice(i, i + 2), 16) * (1 + f)))).toString(16).padStart(2, '0')).join('');
  const S = c => ({ c });
  const M = (p, c, c2, c3) => ({ p, c, c2, c3 });
  // id: [nama, kelompok, atasan, bawahan, sepatu, kaos kaki]
  const OUTFITS = {
    asli:     ['Bawaan karakter', 'Santai'],
    parang:   ['Batik Parang Solo', 'Batik & Nusantara', M('parang', '#4a2a14', '#d9a441', '#f4e2b8'), S('#1c1c22'), S('#3b2314')],
    kawung:   ['Batik Kawung Jogja', 'Batik & Nusantara', M('kawung', '#2b1a10', '#c8913c', '#f1ddb0'), S('#20242c'), S('#2a1a10')],
    mega:     ['Megamendung Cirebon', 'Batik & Nusantara', M('mega', '#123a7a', '#8fc3f5', '#ffffff'), S('#111827'), S('#111827')],
    truntum:  ['Truntum Sogan', 'Batik & Nusantara', M('truntum', '#1e130c', '#d7a75a', '#fff1cf'), M('truntum', '#3a2313', '#a9793a', '#e9cf98'), S('#2a1a10')],
    tenun:    ['Tenun Ikat NTT', 'Batik & Nusantara', M('tenun', '#6d1420', '#f0c36b', '#141414'), S('#161616'), S('#161616')],
    songket:  ['Songket Palembang', 'Batik & Nusantara', M('songket', '#6b0f1f', '#e8b647', '#ffe9a8'), M('songket', '#4a0b16', '#c99a35', '#e8b647'), S('#3a2a10')],
    sasi:     ['Sasirangan Banjar', 'Batik & Nusantara', M('sasirangan', '#0f6b63', '#f7d154', '#ffffff'), S('#1f2937'), S('#f1f5f9')],
    koko:     ['Koko Lebaran', 'Batik & Nusantara', S('#f4f1e8'), S('#1f2430'), S('#2b2b2b')],
    sma:      ['Seragam SMA', 'Sekolah & kuliah', S('#f7f8fb'), S('#646c78'), S('#141414'), S('#f8fafc')],
    smk:      ['Seragam SMK', 'Sekolah & kuliah', S('#f7f8fb'), S('#1d3461'), S('#141414'), S('#f8fafc')],
    pramuka:  ['Pramuka', 'Sekolah & kuliah', S('#b9975b'), S('#5a3d22'), S('#141414'), S('#1a1a1a')],
    osis:     ['Seragam batik sekolah', 'Sekolah & kuliah', M('kawung', '#1e4fa0', '#9cc0ee', '#ffffff'), S('#8b929c'), S('#141414'), S('#f8fafc')],
    almakun:  ['Almamater kuning', 'Sekolah & kuliah', S('#f2c230'), S('#1b1f2a'), S('#f8fafc'), S('#f8fafc')],
    almabiru: ['Almamater biru', 'Sekolah & kuliah', S('#1a3f8f'), S('#2a2f3a'), S('#f8fafc'), S('#f8fafc')],
    bumi:     ['Cewek/cowok bumi', 'Viral', S('#a9805a'), S('#e2d3b8'), S('#6b4a2f'), S('#e2d3b8')],
    kue:      ['Cewek kue (pastel)', 'Viral', S('#f7b6cf'), S('#f5eef7'), S('#fbd5e5'), S('#fbd5e5')],
    mamba:    ['Mamba (serba hitam)', 'Viral', S('#14151a'), S('#101116'), S('#0b0b0d'), S('#0b0b0d')],
    skena:    ['Skena', 'Viral', M('garis', '#17181d', '#e7e5e4'), S('#3b3f2f'), S('#101010'), S('#e7e5e4')],
    earth:    ['Earth tone sage', 'Viral', S('#8a9a7b'), S('#c9b79c'), S('#f1ede4'), S('#f1ede4')],
    denim:    ['Denim on denim', 'Viral', M('denim', '#4a6fa5', '#9ab6db', '#27456e'), M('denim', '#2c4268', '#7590b8', '#1a2a47'), S('#efe9df')],
    flanel:   ['Flanel kotak', 'Santai', M('flanel', '#8f1d1d', '#1b1b1f', '#f1e6c8'), M('denim', '#33507d', '#8aa6cf', '#1f3256'), S('#6b4a2f')],
    bunga:    ['Floral', 'Santai', M('bunga', '#2f5d62', '#f6e3c5', '#e76f51'), S('#e8ddcb'), S('#f1ede4')],
    timnas:   ['Jersey Timnas', 'Santai', S('#c8102e'), S('#f4f4f5'), S('#111111'), S('#c8102e')],
    ojol:     ['Jaket ojol', 'Santai', S('#12a150'), S('#23272f'), S('#161616')],
    gingham:  ['Gingham hitam krem', 'Kekinian', M('gingham', '#efe6d2', '#17171b', '#17171b'), M('denim', '#4a6fa5', '#9ab6db', '#27456e'), S('#efe9df')],
    brokat:   ['Kebaya brokat marun', 'Kekinian', M('brokat', '#5c1426', '#b23a55', '#f0c9a0'), M('parang', '#2b1a10', '#b8863a', '#e9d5a8'), S('#3b2314')],
    brokatp:  ['Kebaya brokat putih', 'Kekinian', M('brokat', '#eee9e0', '#ffffff', '#cbb89a'), M('songket', '#4b2e1e', '#b98d4a', '#e3c58a'), S('#d9c6a5')],
    rajut:    ['Rajut marun & jeans', 'Kekinian', M('rajut', '#6d1f2f', '#5a1825', '#8a3446'), M('denim', '#3b5b8c', '#8aa6cf', '#22385e'), S('#f8fafc')],
    sage:     ['Set sage lembut', 'Kekinian', M('rajut', '#9aab8f', '#879a7d', '#b3c2a8'), S('#efe7d6'), S('#efe7d6')],
    fafa:     ['Fafa: cokelat & krem', 'Karakter Raihan', S('#8d5b43'), S('#cbb8a8'), S('#f8fafc'), S('#f8fafc')],
    fuli:     ['Fuli: biru & krem', 'Karakter Raihan', S('#7786b8'), S('#eadfd8'), S('#f8fafc'), S('#f8fafc')],
    marka: ['Arka: jaket cokelat & krem', 'Karakter Raihan', S('#7a4a32'), null, null, null],
    frea: ['Rea: set olahraga hijau', 'Karakter Raihan', S('#56603f'), S('#48512f'), S('#f2f1ec'), S('#f2f1ec')],
    feye:     ['Feye: brokat hitam', 'Karakter Raihan', M('renda', '#14141a', '#3a3a46', '#cdbb94'), S('#f1f0f4'), S('#f8fafc'), S('#f8fafc')],
    kantor:   ['Kemeja kantor', 'Santai', S('#bfdbfe'), S('#1f2937'), S('#1c1410')],
    polka:    ['Polkadot manis', 'Kekinian', M('polkadot', '#b91c1c', '#ffffff', '#ffffff'), S('#14151a'), S('#14151a')],
    sakura:   ['Sakura', 'Kekinian', M('sakura', '#fdf2f8', '#f472b6', '#fde047'), S('#831843'), S('#f8fafc')],
    bintang:  ['Malam berbintang', 'Kekinian', M('bintang', '#111c45', '#fde047', '#93c5fd'), S('#0b1020'), S('#f8fafc')],
    lovely:   ['Hati-hati', 'Kekinian', M('hati', '#ffe4e6', '#e11d48', '#fb7185'), M('denim', '#4a6fa5', '#9ab6db', '#27456e'), S('#f8fafc')],
    pelangi:  ['Pelangi ceria', 'Viral', M('pelangi', '#ef4444', '#eab308', '#0ea5e9'), S('#1f2937'), S('#f8fafc')],
    loreng:   ['Loreng outdoor', 'Viral', M('loreng', '#5b6b3a', '#2f3b1f', '#a3936b'), S('#3f4a2a'), S('#2a1a10')],
    ombak:    ['Pantai', 'Santai', M('ombak', '#e0f2fe', '#0ea5e9', '#0369a1'), S('#e2d3b8'), S('#f8fafc')],
    zigzag:   ['Retro zigzag', 'Santai', M('zigzag', '#fef3c7', '#d97706', '#0f766e'), S('#6b4a2f'), S('#f8fafc')],
    piyama:   ['Piyama', 'Santai', M('garis', '#bfdbfe', '#f8fafc'), M('garis', '#bfdbfe', '#f8fafc'), S('#f8fafc')],
    olahraga: ['Olahraga', 'Santai', S('#2563eb'), S('#111827'), S('#f8fafc'), S('#f8fafc')],
    dokter:   ['Jas putih', 'Profesi', S('#f8fafc'), S('#334155'), S('#111827')],
    barista:  ['Barista', 'Profesi', S('#3f2d20'), S('#1f2937'), S('#111827')],
    pilot:    ['Pilot', 'Profesi', S('#f8fafc'), S('#111c45'), S('#0b0b0d')],
    pesta:    ['Pesta emas', 'Kekinian', M('songket', '#14151a', '#d4a53a', '#ffe9a8'), S('#14151a'), S('#d4a53a')]
  };
  const HIJAB = [['none', 'Tanpa hijab'], ['drape', 'Pashmina lilit'], ['segiempat', 'Segi empat'], ['pashmina', 'Pashmina'], ['bergo', 'Bergo panjang']];
  const HIJAB_COLORS = ['#f4f1ea', '#1b1c22', '#c98b8b', '#8a9a7b', '#a9805a', '#1e3a6e', '#f7b6cf', '#6d1420', '#8b929c', '#b9975b'];
  const ACC = [['kacamata_merah', 'Kacamata merah'], ['kacamata_bening', 'Kacamata bening'], ['kacamata_tebal', 'Kacamata bingkai hitam'], ['jam', 'Jam tangan'], ['tas', 'Tas selempang'], ['kacamata', 'Kacamata bulat'], ['kacamata_kotak', 'Kacamata kotak'], ['kacamata_hitam', 'Kacamata hitam'], ['kalung', 'Kalung'], ['peci', 'Peci hitam'], ['topi', 'Topi']];
  const SKINS = [['', 'Asli'], ['1.1,1.08,1.06', 'Cerah'], ['.94,.88,.82', 'Kuning langsat'], ['.82,.72,.64', 'Sawo matang'], ['.66,.55,.48', 'Gelap manis']];
  const SHOES = ['#f8fafc', '#0b0b0d', '#6b4a2f', '#c8102e', '#1d4ed8', '#f7b6cf'];
  const SOCKS = ['#f8fafc', '#0b0b0d', '#8b929c', '#c8102e', '#f2c230'];
  const BODY = [['h', 'Tinggi', .9, 1.1], ['w', 'Langsing ↔ gemuk', .86, 1.45], ['a', 'Lengan', .85, 1.22], ['l', 'Besar kaki', .88, 1.18], ['j', 'Panjang kaki', .9, 1.14], ['k', 'Besar kepala', .9, 1.12]];

  const PRESETS = {
    marka: { glow: '1', outfit: 'marka', acc: ['jam'] },
    frea: { lip: '#c2525e', blush: '1', glow: '1', outfit: 'frea', soft: 1, sport: 1, acc: ['kacamata', 'jam'], skin: '1.1,1.07,1.05' },
    fafa: { lip: '#b8435a', blush: '1', glow: '1', alis: '1', face: { tirus: .5, mata: .3 }, outfit: 'fafa', soft: 1, pants: 'lebar', hijab: 'drape', hijabColor: '#cdbaa9', acc: ['kacamata_bening', 'jam'], tas: 'krem', skin: '1.1,1.08,1.06' },
    fuli: { lip: '#d9727e', blush: '1', glow: '1', alis: '1', face: { tirus: .5, mata: .35 }, outfit: 'fuli', soft: 1, pants: 'lebar', hijab: 'drape', lengan: 'lonceng', hijabColor: '#ebe3dd', acc: [], tas: 'kepang', skin: '1.1,1.08,1.06' },
    feye: { lip: '#d9727e', blush: '1', glow: '2', face: { tirus: .45, mata: .3 }, outfit: 'feye', soft: 1, pants: 'lebar', tunik: 1, hijab: 'drape', hijabColor: '#e9e8ef', acc: ['kacamata_tebal', 'kalung'], tas: 'rantai', skin: '1.1,1.08,1.06' }
  };
  const images = {};
  const image = src => images[src] ||= new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
  const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
  const lum = (r, g, b) => .299 * r + .587 * g + .114 * b;
  const cache = new Map();

  function parts(style) {
    const o = OUTFITS[style.outfit] || OUTFITS.asli;
    const corak = (motif, warna, asal) => { if (!motif) return warna ? S(warna) : asal; const c = warna || asal?.c || '#7786b8'; return M(motif, c, geser(c, lum(...rgb(c)) > 150 ? -.45 : .6), geser(c, .35)); };
    return { 60: corak(style.motifTop, style.top, o[2]), 120: corak(style.motifBottom, style.bottom, o[3] || (style.skirt ? S('#2a3550') : null)), 180: style.shoes ? S(style.shoes) : o[4], 240: style.sock ? S(style.sock) : o[5] };
  }

  async function bodyTexture(id, base, style, sport) {
    const map = parts(style), size = 1024;
    const c = document.createElement('canvas'); c.width = c.height = size;
    const g = c.getContext('2d', { willReadFrequently: true });
    const maskImg = await image('assets/chars/mask_' + id + '.png');
    g.imageSmoothingEnabled = false; g.drawImage(maskImg, 0, 0, size, size);
    const mask = g.getImageData(0, 0, size, size).data;
    g.imageSmoothingEnabled = true; g.clearRect(0, 0, size, size); g.drawImage(base, 0, 0, size, size);
    const img = g.getImageData(0, 0, size, size), d = img.data;
    const code = i => Math.round(mask[i] / 20) * 20;
    const sum = {}, cnt = {}, pat = {};
    for (let i = 0; i < d.length; i += 16) { const k = code(i); sum[k] = (sum[k] || 0) + lum(d[i], d[i + 1], d[i + 2]); cnt[k] = (cnt[k] || 0) + 1; }
    for (const k of [60, 120, 180, 240]) {
      const p = map[k]; if (!p?.p) continue;
      const pc = document.createElement('canvas'); pc.width = pc.height = size;
      const pg = pc.getContext('2d'); pg.fillStyle = pg.createPattern(tile(p.p, p.c, p.c2, p.c3), 'repeat'); pg.fillRect(0, 0, size, size);
      pat[k] = pg.getImageData(0, 0, size, size).data;
    }
    const flat = {}; for (const k of [60, 120, 180, 240]) if (map[k] && !map[k].p) flat[k] = rgb(map[k].c);
    const tone = style.skin ? style.skin.split(',').map(Number) : null;
    // terang-gelap yang sudah diburamkan: lipatan besar tetap ada, saku/kancing/jahitan lama hilang
    const sm = document.createElement('canvas'); sm.width = sm.height = 48;
    sm.getContext('2d').drawImage(base, 0, 0, 48, 48);
    const soft = document.createElement('canvas'); soft.width = soft.height = size;
    const sg = soft.getContext('2d', { willReadFrequently: true }); sg.drawImage(sm, 0, 0, size, size);
    const blur = sg.getImageData(0, 0, size, size).data;
    for (let i = 0; i < d.length; i += 4) {
      const k = code(i);
      if (k === 20) { if (tone) { d[i] *= tone[0]; d[i + 1] *= tone[1]; d[i + 2] *= tone[2]; } continue; }
      const col = pat[k] ? null : flat[k];
      if (!col && !pat[k]) continue;
      // terang-gelap asli dipertahankan supaya lipatan kain tetap terlihat
      let s = Math.max(.35, Math.min(1.35, .25 + .75 * lum(d[i], d[i + 1], d[i + 2]) / (sum[k] / cnt[k] || 128)));
      if (style.soft || k === 120 || k === 60 && (style.top || style.motifTop)) s = .9 + .1 * Math.max(.6, Math.min(1.3, lum(blur[i], blur[i + 1], blur[i + 2]) / (sum[k] / cnt[k] || 128)));
      const px = (i / 4) % size, py = (i / 4 / size) | 0;   // anyaman benang
      s *= ((px + py * 2) % 10 < 4 ? 1.06 : .955) * (py % 6 ? 1 : .95);
      if (col) { d[i] = col[0] * s; d[i + 1] = col[1] * s; d[i + 2] = col[2] * s; }
      else { d[i] = pat[k][i] * s; d[i + 1] = pat[k][i + 1] * s; d[i + 2] = pat[k][i + 2] * s; }
    }
    g.putImageData(img, 0, 0);
    if (sport) {   // lengan pendek dan lis putih ala baju olahraga
      let sr = 0, sg2 = 0, sb = 0, n = 0;
      for (let i = 0; i < d.length; i += 4) if (code(i) === 20 && d[i] > 90 && d[i] > d[i + 2]) { sr += d[i]; sg2 += d[i + 1]; sb += d[i + 2]; n++; }
      const before = g.getImageData(0, 0, size, size).data;
      const fill = (polys, color) => { g.fillStyle = g.strokeStyle = color; g.lineWidth = 1.5; g.beginPath(); for (const p of polys) { p.forEach(([u, v], i) => g[i ? 'lineTo' : 'moveTo'](u * size, v * size)); g.closePath(); } g.fill(); g.stroke(); };
      const skin = n ? `rgb(${sr / n | 0},${sg2 / n | 0},${sb / n | 0})` : '#e3b69a';
      if (sport.lengan) {
        if (sport.lis) fill(clip(clip(sport.arm, t => t - (sport.cut - .02)), t => sport.cut - t), '#f1efe8');
        fill(clip(clip(sport.arm, t => t - sport.cut), t => sport.wrist - t), skin);
      }
      if (sport.warnaJubah) fill(sport.jubah, sport.warnaJubah);   // kimono menutup bahu sampai pergelangan
      if (sport.crop) fill(clip(clip(sport.torso, y => y - sport.crop[0]), y => sport.crop[1] - y), skin);
      const mid = g.getImageData(0, 0, size, size).data;   // sesudah lengan, sebelum kaki
      if (sport.hem !== null) {
        if (sport.lis) fill(clip(sport.leg, y => sport.hem + .024 - y), '#f1efe8');
        fill(clip(sport.leg, y => sport.hem - y), skin);
      }
      // tangan asli dan sepatu dikembalikan seperti semula
      const after = g.getImageData(0, 0, size, size);
      for (let i = 0; i < after.data.length; i += 4) {
        const k = code(i), legged = after.data[i] !== mid[i] || after.data[i + 1] !== mid[i + 1];
        if ((k === 20 || k === 180) && legged) for (let j = 0; j < 3; j++) after.data[i + j] = before[i + j];
      }
      g.putImageData(after, 0, 0);
    }
    return c;
  }
  // potong segitiga UV di garis f(nilai) = 0, sisakan bagian positif
  function clip(tris, f) {
    const out = [];
    for (const tri of tris) {
      const poly = [];
      for (let i = 0; i < tri.length; i++) {
        const a = tri[i], b = tri[(i + 1) % tri.length], fa = f(a[2]), fb = f(b[2]);
        if (fa > 0) poly.push(a);
        if (fa > 0 !== fb > 0) { const k = fa / (fa - fb); poly.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]); }
      }
      if (poly.length > 2) out.push(poly);
    }
    return out;
  }
  // segitiga lengan (nilai = jarak dari tengah) dan kaki (nilai = tinggi) pada pose diam
  const perempuan = actor => actor.id[0] === 'f' || actor.id === 'dini';
  // batas bawah kain kaki (di bawahnya kulit); null berarti panjang penuh
  function batasKaki(actor, style) {
    const l = actor.rest.legs, k = l.knee.y;
    if (style.skirt && perempuan(actor)) return style.skirt === 'pendek' ? k + .07 : style.skirt === 'selutut' || style.skirt === 'lipit' ? k - .05 : style.skirt === 'mekar' ? l.foot.y + .22 : null;
    if (style.sport) return k + .035;
    if (style.pants === 'lebar') return null;
    return style.bawah === 'pendek' ? k + .09 : style.bawah === 'selutut' ? k - .01 : style.bawah === 'tigaperempat' ? k - .2 : null;
  }
  const terbuka = (actor, style) => !!actor.rest?.legs && (style.sport || style.atas || style.jubah || batasKaki(actor, style) !== null);
  function sportUV(actor, style) {
    const legs = actor.rest?.legs, wrist = actor.rest?.wrist; if (!legs || !wrist) return null;
    const arm = [], leg = [], torso = [], jubah = [], m = legs.unbind.clone().invert(), v = new window.THREE.Vector3(), mid = (legs.lt.x + legs.rt.x) / 2;
    const cut = Math.abs(wrist.elbow.x - mid) - .1, end = Math.abs(wrist.hand.x - mid);
    actor.group.traverse(o => {
      if (!o.isSkinnedMesh || !/body$/.test((o.userData.base || o.material).name)) return;
      const g = o.userData.narrow || o.geometry, p = g.attributes.position, uv = g.attributes.uv, ix = g.index.array;
      for (let i = 0; i < ix.length; i += 3) {
        const q = [0, 1, 2].map(k => { const j = ix[i + k]; v.fromBufferAttribute(p, j).applyMatrix4(m); return { u: uv.getX(j), w: uv.getY(j), x: Math.abs(v.x - mid), y: v.y }; });
        if (q.every(a => a.x > cut - .08 && a.x < end + .06 && a.y > legs.lt.y - .2)) arm.push(q.map(a => [a.u, a.w, a.x]));
        else if (q.every(a => a.x < .3 && a.y < legs.lt.y + .05 && a.y > legs.foot.y - .02)) leg.push(q.map(a => [a.u, a.w, a.y]));
        if (style.jubah && q.every(a => a.x < end && a.y > legs.pelvis.y - .02 && a.y < legs.pelvis.y + .56 && !(a.x < .06 && a.y > legs.pelvis.y + .47))) jubah.push(q.map(a => [a.u, a.w, a.y]));
        if (q.every(a => a.x < .24 && a.y > legs.pelvis.y - .05 && a.y < legs.pelvis.y + .32)) torso.push(q.map(a => [a.u, a.w, a.y]));
      }
    });
    const pl = legs.pelvis.y;
    return { arm, leg, torso, jubah, warnaJubah: style.jubah, cut, wrist: end + .004, hem: batasKaki(actor, style), lengan: style.sport || !!style.atas, lis: !!style.sport, crop: style.atas === 'crop' ? [pl + .085, pl + .15] : null };
  }
  // lengan jaket yang tebal dirampingkan di bawah potongan lengan pendek
  function slim(actor, on) {
    const legs = actor.rest?.legs, wrist = actor.rest?.wrist; if (!legs || !wrist) return;
    actor.group.traverse(o => {
      if (!o.isSkinnedMesh || !/body$/.test((o.userData.base || o.material).name)) return;
      const full = o.userData.narrow ||= o.geometry;
      if (!on) return;
      const geo = full.clone(), p = geo.attributes.position, m = legs.unbind.clone().invert(), v = new window.THREE.Vector3(), mid = (legs.lt.x + legs.rt.x) / 2;
      const ex = Math.abs(wrist.elbow.x - mid), hx = Math.abs(wrist.hand.x - mid), cut = ex - .1;
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i).applyMatrix4(m);
        const x = Math.abs(v.x - mid);
        if (x < cut || x > hx + .03 || v.y < legs.lt.y - .2) continue;
        const t = (x - ex) / (hx - ex), y = wrist.elbow.y + (wrist.hand.y - wrist.elbow.y) * t, z = wrist.elbow.z + (wrist.hand.z - wrist.elbow.z) * t;
        const f = 1 - .24 * ease((x - cut) / .06);
        v.y = y + (v.y - y) * f; v.z = z + (v.z - z) * f;
        v.applyMatrix4(legs.unbind); p.setXYZ(i, v.x, v.y, v.z);
      }
      geo.computeVertexNormals(); o.geometry = geo;
    });
  }
  function headTexture(base, skin) {
    const tone = skin.split(',').map(Number);
    const c = document.createElement('canvas'); c.width = c.height = 768;
    const g = c.getContext('2d'); g.drawImage(base, 0, 0, 768, 768);
    const img = g.getImageData(0, 0, 768, 768), d = img.data;
    for (let i = 0; i < d.length; i += 4) {
      const r = d[i], gg = d[i + 1], b = d[i + 2];
      if (r > 70 && r > gg && gg >= b - 6 && r - b > 18) { d[i] *= tone[0]; d[i + 1] *= tone[1]; d[i + 2] *= tone[2]; }
    }
    g.putImageData(img, 0, 0);
    return c;
  }
  async function texture(key, make) {
    if (!cache.has(key)) {
      cache.set(key, Promise.resolve(make()).then(c => {
        const T = window.THREE, t = new T.CanvasTexture(c);
        t.flipY = false; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
      }));
      if (cache.size > 40) cache.delete(cache.keys().next().value);
    }
    return cache.get(key);
  }

  const bone = (g, n) => g.getObjectByName('Bip01_' + n);
  function shape(actor, body) {
    const b = { h: 1, w: 1, a: 1, l: 1, j: 1, k: 1, ...body }, g = actor.group;
    g.scale.setScalar(b.h);
    const set = (n, x, y, z = y) => bone(g, n)?.scale.set(x, y, z);
    // gemuk atau langsing berlaku untuk seluruh badan, bukan satu bagian saja
    set('Spine', 1, 1 + (b.w - 1) * .7, b.w); set('Neck', 1, 1 / Math.sqrt(b.w)); set('L_Clavicle', 1, 1 / Math.sqrt(b.w)); set('R_Clavicle', 1, 1 / Math.sqrt(b.w));
    set('Head', b.k, b.k);
    const fat = Math.pow(b.w, .7);
    for (const s of ['L_', 'R_']) { set(s + 'UpperArm', 1, b.a * Math.sqrt(b.w)); set(s + 'Hand', 1, 1 / b.a); set(s + 'Thigh', b.j, b.l * fat); set(s + 'Foot', 1 / b.j, 1 / (b.l * fat)); }
    actor.legLift = actor.rest?.legs ? (b.j - 1) * (actor.rest.legs.lt.y - actor.rest.legs.foot.y) : 0;
  }

  const ease = v => { const u = Math.max(0, Math.min(1, v)); return u * u * (3 - 2 * u); };
  function hideLegs(actor, on) {
    const legs = actor.rest?.legs; if (!legs) return;
    const m = legs.unbind.clone().invert(), v = new window.THREE.Vector3(), mid = (legs.lt.x + legs.rt.x) / 2;
    actor.group.traverse(o => {
      if (!o.isSkinnedMesh || actor.cloth?.includes(o) || !/body$/.test((o.userData.base || o.material).name)) return;
      const full = o.userData.narrow ||= o.geometry;
      if (!on) { o.geometry = full; return; }
      if (!o.userData.nolegs) {
        const p = full.attributes.position, ix = full.index.array, keep = [];
        const under = i => { v.fromBufferAttribute(p, i).applyMatrix4(m); return v.y < legs.lt.y - .025 && v.y > legs.foot.y + .05 && Math.abs(v.x - mid) < .27; };
        for (let i = 0; i < ix.length; i += 3) if (!(under(ix[i]) && under(ix[i + 1]) && under(ix[i + 2]))) keep.push(ix[i], ix[i + 1], ix[i + 2]);
        const geo = full.clone(); geo.setIndex(keep); geo.groups = []; o.userData.nolegs = geo;
      }
      o.geometry = o.userData.nolegs;
    });
  }
  // warna titik dipakai sebagai bayangan lipatan
  function shade(geo, f) {
    const n = geo.attributes.position.count, c = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) c.fill(f(i), i * 3, i * 3 + 3);
    geo.setAttribute('color', new window.THREE.BufferAttribute(c, 3));
  }
  /* Kain kepala dibungkus mengikuti bentuk kepala: tepi wajahnya menempel di kulit, jadi tidak ada celah */
  function hood(actor, C, hj, material) {
    const T = window.THREE, rest = actor.rest, F = rest.face;
    const pts = [];
    for (const [mesh, list] of rest.pts) if (!/opacity/.test(mesh.userData.base?.name || mesh.material.name)) for (const [y, z, x] of list) if (!(z < C.z - .088 && y > C.y - .36)) pts.push([x, y, z]);
    // jarak permukaan kepala dari pusat, per arah
    const NLA = 36, NLO = 72, raw = Array.from({ length: NLA + 1 }, () => new Array(NLO).fill(0));
    const cell = (x, y, z) => { const r = Math.hypot(x, y, z); return [Math.round((Math.asin(y / r) / Math.PI + .5) * NLA), (Math.round(Math.atan2(x, z) / (2 * Math.PI) * NLO) + NLO) % NLO, r]; };
    for (const [x, y, z] of pts) { if (y < C.y - .14) continue; const [a, o, r] = cell(x - C.x, y - C.y, z - C.z); if (r < .17) raw[a][o] = Math.max(raw[a][o], r); }
    const near = (g, j, i) => { const out = []; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (g[j + a]) out.push(g[j + a][(i + b + NLO) % NLO]); return out; };
    let R = raw.map((row, j) => row.map((v, i) => Math.max(...near(raw, j, i))));
    for (let k = 0; k < 40 && R.some(r => r.includes(0)); k++) R = R.map((row, j) => row.map((v, i) => v || Math.max(...near(R, j, i))));
    R = R.map((row, j) => row.map((v, i) => Math.max(...near(R, j, i))));
    for (let k = 0; k < 4; k++) R = R.map((row, j) => row.map((v, i) => { const n = near(R, j, i); return Math.max(raw[j][i], n.reduce((t, x) => t + x, 0) / n.length); }));
    const radius = d => {
      const a = (Math.asin(Math.max(-1, Math.min(1, d.y))) / Math.PI + .5) * NLA, o = (Math.atan2(d.x, d.z) / (2 * Math.PI) * NLO + NLO) % NLO;
      const j = Math.min(NLA - 1, Math.floor(a)), i = Math.floor(o) % NLO, u = a - j, v = o - Math.floor(o);
      return (R[j][i] * (1 - v) + R[j][(i + 1) % NLO] * v) * (1 - u) + (R[j + 1][i] * (1 - v) + R[j + 1][(i + 1) % NLO] * v) * u;
    };
    const depth = (x, y) => { let z = -9; for (const [vx, vy, vz] of pts) if (Math.abs(vx - x) < .011 && Math.abs(vy - y) < .011 && vz > z) z = vz; return z > -9 ? z : C.z + .08; };
    const ey = F.LEyeBlinkTop ? F.LEyeBlinkTop.y : C.y, my = F.MUpperLip ? F.MUpperLip.y : C.y - .06;
    const yc = (ey + my) / 2, ax = .063 + .012 * (hj.lebar || 0), top = ey + .05 + .022 * (hj.atas || 0), bottom = my - .04 + .006 * (hj.atas || 0);
    const NP = 120, NT = 44, back = new T.Vector3(0, -.12, -1).normalize(), pos = [], uv = [], dark = [], idx = [], rim = [];
    const oval = Array.from({ length: NP }, (_, i) => { const phi = i / NP * Math.PI * 2, sn = Math.sin(phi), x = C.x + ax * Math.cos(phi) * (sn < 0 ? 1 - .42 * sn * sn : 1), y = sn > 0 ? yc + sn * (top - yc) : yc + sn * (yc - bottom); return [x, y, depth(x, y)]; });
    let zs = oval.map(p => p[2]);   // tepi wajah dihaluskan supaya tidak bergerigi
    for (let k = 0; k < 8; k++) zs = zs.map((z, i) => Math.max(oval[i][2] - .002, (zs[(i + NP - 2) % NP] + zs[(i + NP - 1) % NP] + z + zs[(i + 1) % NP] + zs[(i + 2) % NP]) / 5));
    for (let i = 0; i <= NP; i++) {
      const phi = i / NP * Math.PI * 2, [x, y] = oval[i % NP];
      const edge = new T.Vector3(x, y, zs[i % NP] + .005 + .014 * (hj.maju || 0)).sub(C), r0 = edge.length(), d0 = edge.clone().normalize();
      const turn = new T.Quaternion().setFromUnitVectors(d0, back), tip = Math.exp(-(((phi - Math.PI / 2) / .26) ** 2));
      for (let j = 0; j <= NT; j++) {
        const t = j / NT, d = d0.clone().applyQuaternion(new T.Quaternion().slerp(turn, t));
        const wave = Math.sin(phi * 7 + t * 17) * .6 + Math.sin(phi * 13 - t * 29) * .4, amp = ease(t * 3.5) * ease((1 - t) * 3);
        const r = Math.max(r0 + (radius(d) + .016 - r0) * ease(t / .2), t > .03 ? radius(d) + .009 : 0) + .0024 * wave * amp, p = d.multiplyScalar(r).add(C);
        const m = tip * Math.exp(-((t / .14) ** 2));   // ujung lancip di atas dahi
        p.y += .012 * m; p.z += .016 * m;
        pos.push(p.x, p.y, p.z); uv.push(i / NP * 10, t * 5); dark.push(1 - .16 * Math.max(0, -wave) * amp - .1 * (1 - ease(t / .05)));
        if (!j && i < NP) rim.push(p);
      }
    }
    for (let i = 0; i < NP; i++) for (let j = 0; j < NT; j++) { const a = i * (NT + 1) + j, b = a + NT + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos.map((v, i) => v - [C.x, C.y, C.z][i % 3]), 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    shade(g, i => dark[i]);
    const mesh = new T.Mesh(g, material);
    const tube = new T.TubeGeometry(new T.CatmullRomCurve3(rim.map(p => p.clone().sub(C)), true), 160, .0024, 8, true);
    shade(tube, () => .9);
    mesh.userData.rim = new T.Mesh(tube, material);
    return mesh;
  }

  // serat kain untuk permukaan hijab
  let weave = null;
  function fabric() {
    if (weave) return weave;
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const g = c.getContext('2d'); g.fillStyle = '#808080'; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 256; i += 3) { g.fillStyle = i % 2 ? '#9a9a9a' : '#6a6a6a'; g.fillRect(i, 0, 1, 256); g.fillRect(0, i, 256, 1); }
    weave = new window.THREE.CanvasTexture(c); weave.wrapS = weave.wrapT = window.THREE.RepeatWrapping;
    return weave;
  }

  function eyeLine(actor, C, style) {
    const T = window.THREE, F = actor.rest.face, L = F?.LEyeBlinkTop, R = F?.REyeBlinkTop;
    const p = L && R ? new T.Vector3((L.x + R.x) / 2, (L.y + R.y) / 2 - .0038, Math.max(C.z + .1, L.z + .022)) : C.clone().add(new T.Vector3(0, .004, .109));
    p.y += .012 * (style.kmY || 0);
    return p;
  }
  /* Hijab, peci, kacamata, kalung, topi: dibuat di posisi diam lalu ditempel ke tulang */
  function extras(actor, style) {
    const T = window.THREE, g = actor.group;
    actor.extras?.forEach(o => o.parent?.remove(o)); actor.extras = [];
    const head = bone(g, 'Head'), neck = bone(g, 'Neck');
    if (!head) return;
    const rest = actor.rest, C = rest.head.clone().add(new T.Vector3(0, .075, .012));
    const mat = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: .85, side: T.DoubleSide, ...o });
    const put = (mesh, to, pos) => {
      mesh.position.copy(pos); mesh.traverse(o => { o.castShadow = true; o.userData = { ...actor.userData }; }); mesh.userData = { ...actor.userData };
      // ditempel relatif terhadap tulang pada pose diam
      const m = new T.Matrix4().compose(mesh.position, mesh.quaternion, mesh.scale), local = rest.inv.get(to).clone().multiply(m);
      local.decompose(mesh.position, mesh.quaternion, mesh.scale);
      to.add(mesh); actor.extras.push(mesh);
    };
    const hijab = style.hijab && style.hijab !== 'none' && actor.id !== 'f3' ? style.hijab : null;
    g.traverse(o => { if (o.isMesh && /opacity/.test(o.material.name)) o.visible = !hijab; });
    for (const [mesh, pts] of rest.pts) {   // buang segitiga rambut yang menjulur ke belakang
      const full = mesh.userData.full ||= mesh.geometry;
      if (!hijab) { mesh.geometry = full; continue; }
      const out = i => pts[i][1] < C.z - .088 && pts[i][0] > C.y - .36, src = full.index.array, keep = [];
      for (let i = 0; i < src.length; i += 3) if (!(out(src[i]) || out(src[i + 1]) || out(src[i + 2]))) keep.push(src[i], src[i + 1], src[i + 2]);
      const geo = full.clone(); geo.setIndex(keep); geo.groups = []; mesh.geometry = geo;
    }
    if (hijab) {
      const hm = mat(style.hijabColor || '#c98b8b', { roughness: .82, vertexColors: true });
      const cloth = hood(actor, C, style.hj || {}, hm), rim = cloth.userData.rim; cloth.userData = {};
      put(cloth, head, C); put(rim, head, C);
      wrap(actor, hm, put, hijab, style.hj || {});
      actor.group.traverse(o => { if (o.isMesh && o.material === hm && o.geometry.attributes.uv && !hm.map) { hm.map = seratTex(T, 5); hm.bumpMap = hm.map; hm.bumpScale = 1; hm.needsUpdate = true; } });
    }
    const acc = style.acc || [];
    if (acc.includes('peci') && !hijab) put(new T.Mesh(new T.CylinderGeometry(.093, .103, .085, 28), mat('#0b0b0d', { roughness: .95 })), head, C.clone().add(new T.Vector3(0, .1, -.012)));
    if (acc.includes('topi') && !hijab && !acc.includes('peci')) {
      const capM = mat('#1d4ed8');
      put(new T.Mesh(new T.SphereGeometry(.118, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), capM), head, C.clone().add(new T.Vector3(0, .055, -.008)));
      put(new T.Mesh(new T.BoxGeometry(.11, .01, .09), capM), head, C.clone().add(new T.Vector3(0, .065, .135)));
    }
    const rim2 = ['kacamata_bening', 'kacamata_tebal', 'kacamata_merah'].find(k => acc.includes(k));
    if (rim2) {   // bingkai penuh agak kotak membulat
      const clear = rim2 === 'kacamata_bening', fm = mat(clear ? '#e3b9b0' : rim2 === 'kacamata_merah' ? '#b3202e' : '#0c0c10', { roughness: .15, metalness: .3, transparent: clear, opacity: clear ? .8 : 1 });
      const eye = eyeLine(actor, C, style), n = clear ? 2.4 : 3.2;
      for (const s of [-1, 1]) {
        const pts = Array.from({ length: 40 }, (_, i) => { const a = i / 40 * 6.283, c = Math.cos(a), q = Math.sin(a); return new T.Vector3(Math.sign(c) * Math.abs(c) ** (2 / n) * .0255, Math.sign(q) * Math.abs(q) ** (2 / n) * .0195, -s * c * .002); });
        put(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts, true), 96, clear ? .0017 : .0027, 8, true), fm), head, eye.clone().add(new T.Vector3(s * .0325, 0, 0)));
        if (!hijab) put(new T.Mesh(new T.BoxGeometry(.0025, .0025, .085), fm), head, eye.clone().add(new T.Vector3(s * .059, .008, -.042)));
      }
      put(new T.Mesh(new T.BoxGeometry(.016, .0026, .0022), fm), head, eye.clone().add(new T.Vector3(0, .007, .001)));
    }
    if (acc.includes('jam')) watch(actor, mat, put);
    if (acc.includes('tas')) bag(actor, style, mat, put);
    const frame = ['kacamata', 'kacamata_kotak', 'kacamata_hitam'].find(k => acc.includes(k));
    if (frame) {
      const fm = mat(frame === 'kacamata_kotak' ? '#3b2418' : '#1b1f2a', { roughness: .25, metalness: .7 }), eye = eyeLine(actor, C, style);
      const dark = frame === 'kacamata_hitam', seg = frame === 'kacamata_kotak' ? 4 : 32;
      for (const s of [-1, 1]) {
        const at = eye.clone().add(new T.Vector3(s * .031, 0, 0));
        const lens = new T.Mesh(new T.TorusGeometry(.019, .0015, 8, seg), fm);
        if (seg === 4) lens.geometry.rotateZ(Math.PI / 4);
        lens.scale.set(seg === 4 ? 1.3 : 1.2, seg === 4 ? .95 : .85, 1); put(lens, head, at);
        if (dark) { const glass = new T.Mesh(new T.CircleGeometry(.019, 32), mat('#05070d', { roughness: .1, metalness: .5, transparent: true, opacity: .9 })); glass.scale.set(1.2, .85, 1); put(glass, head, at); }
        if (!hijab) put(new T.Mesh(new T.BoxGeometry(.0022, .0022, .085), fm), head, eye.clone().add(new T.Vector3(s * .056, .006, -.042)));
      }
      put(new T.Mesh(new T.BoxGeometry(.019, .002, .002), fm), head, eye.clone().add(new T.Vector3(0, .005, 0)));
    }
    if (acc.includes('kalung') && neck) {
      const m = new T.Mesh(new T.TorusGeometry(.078, .0045, 8, 40), mat('#f6c453', { roughness: .25, metalness: .9 }));
      m.rotation.x = 1.95; put(m, neck, rest.neck.clone().add(new T.Vector3(0, -.035, .045)));
    }
  }

  // jarak permukaan depan / belakang badan pada titik (x, y) di pose diam
  function surface(rest, x, y, dir = 1) {
    let best = null;
    for (const [vx, vy, vz] of rest.skin) if (Math.abs(vx - x) < .028 && Math.abs(vy - y) < .028 && (best === null || vz * dir > best * dir)) best = vz;
    return best ?? rest.neck.z + .07 * dir;
  }
  // lilitan di leher dan ujung pashmina yang jatuh di depan
  function wrap(actor, material, put, type, hj) {
    const len = (type === 'bergo' ? .3 : type === 'pashmina' ? .16 : .185) * (1 + .45 * (hj.panjang || 0));
    const T = window.THREE, rest = actor.rest, spine = bone(actor.group, 'Spine2') || bone(actor.group, 'Neck'), n = rest.neck;
    if (!rest.inv.get(spine)) return;
    const grid = (NU, NV, at) => {
      const pos = [], uv = [], idx = [];
      for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) { const p = at(i / NU, j / NV); pos.push(...p); uv.push(i / NU * 6, j / NV * 3); }
      for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const a = j * (NU + 1) + i, b = a + 1, c = a + NU + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
      return new T.Mesh(g, material);
    };
    const zero = new T.Vector3(), zc = n.z + .004;
    const smoothen = a => a.map((_, i) => { let t = 0, k = 0; for (let d = -3; d <= 3; d++) if (a[i + d] !== undefined) { t += a[i + d]; k++; } return Math.max(a[i], t / k); });
    // selubung halus di luar badan: tiap titik didorong keluar sejauh permukaan badan di sekitarnya
    // tiap lingkaran kain berbentuk elips halus yang cukup besar untuk melewati badan, lalu menggantung lurus
    const NU = 96, NV = 32, fr = [], bk = [], rxs = [];
    for (let j = 0; j <= NV; j++) {
      const v = j / NV, rx = .066 + .1 * Math.min(1, v * 1.4), hi = n.y + .068 - (len + .018) * v, lo = hi - .06 * v;
      let f = .074 + .034 * v, r = .07 + .04 * v;
      for (const [x, y, z] of rest.skin) {
        const q = (x - n.x) / rx;
        if (y < lo - .02 || y > hi + .012 || Math.abs(q) > .8) continue;
        const need = Math.abs(z - zc) / Math.sqrt(1 - q * q) + .014;
        if (z > zc) f = Math.max(f, need); else r = Math.max(r, need);
      }
      rxs.push(rx); fr.push(Math.min(.21, f)); bk.push(Math.min(.15, r));
    }
    const drape = a => { for (let j = 1; j <= NV; j++) a[j] = Math.max(a[j], a[j - 1]); return smoothen(smoothen(a)); };
    const front = drape(fr), rear = drape(bk), dark = [];
    const cape = grid(NU, NV, (u, v) => {
      const j = Math.round(v * NV), th = u * 6.283, c = Math.cos(th), f = Math.max(0, c);
      const side = Math.sin(th) ** 2, drop = (len + .05) * (1 - side) + .15 * side + (c > 0 ? .055 * f * (1 + (hj.panjang || 0)) : 0);
      const y = n.y + .068 - drop * v;
      const wave = Math.sin(v * 19 + th * 3 + .8 * Math.sin(th * 2)) * .65 + Math.sin(th * 14 + v * 5) * .35 * v, amp = Math.min(1, v * 3) * (1 - .55 * v * v * v);
      dark.push(1 - .2 * Math.max(0, -wave) * amp);
      const ex = rxs[j] * Math.sin(th), ez = (c > 0 ? front[j] : rear[j]) * c, q = 1 + .0065 * wave * amp / Math.hypot(ex, ez);
      return [n.x + ex * q, y, zc + ez * q];
    });
    shade(cape.geometry, i => dark[i]);
    put(cape, spine, zero); Rias.wind(cape, i => (Math.floor(i / (NU + 1)) / NV) ** 3, .0035);
  }
  function watch(actor, mat, put) {
    const T = window.THREE, arm = bone(actor.group, 'L_Forearm'), w = actor.rest.wrist;
    if (!arm || !w) return;
    const at = w.hand.clone().lerp(w.elbow, .09), axis = w.elbow.clone().sub(w.hand).normalize();
    const g = new T.Group(); g.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), axis);
    const band = new T.Mesh(new T.TorusGeometry(.024, .0055, 8, 40), mat('#111114', { roughness: .6 }));
    const out = new T.Vector3(Math.sign(at.x) || 1, 0, 0).applyQuaternion(g.quaternion.clone().invert()).setZ(0).normalize();
    const face = new T.Mesh(new T.CylinderGeometry(.018, .018, .008, 28), mat('#b76e5a', { roughness: .25, metalness: .85 }));
    face.position.copy(out).multiplyScalar(.028); face.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), out);
    const dial = new T.Mesh(new T.CircleGeometry(.014, 28), mat('#0a0c12', { roughness: .1, metalness: .4 }));
    dial.position.copy(out).multiplyScalar(.0325); dial.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), out);
    g.add(band, face, dial); put(g, arm, at);
  }
  // tas selempang di sisi pinggul dengan tali krem, kepang hitam, atau rantai
  function bag(actor, style, mat, put) {
    const T = window.THREE, rest = actor.rest, spine = bone(actor.group, 'Spine1');
    if (!spine || !rest.legs || !rest.inv.get(spine)) return;
    const kind = style.tas || 'krem', leather = mat(kind === 'kepang' ? '#101014' : '#eee8df', { roughness: .45 }), gold = mat('#d9c28a', { roughness: .25, metalness: .9 });
    const cx = -.205, y0 = rest.legs.pelvis.y + .09, sh = rest.neck.y - .055, zero = new T.Vector3();
    const rounded = (x, y, z, r) => { const g = new T.BoxGeometry(x, y, z, 6, 6, 6), q = g.attributes.position, v = new T.Vector3(), c = new T.Vector3(); for (let i = 0; i < q.count; i++) { v.fromBufferAttribute(q, i); c.set(Math.max(r - x / 2, Math.min(x / 2 - r, v.x)), Math.max(r - y / 2, Math.min(y / 2 - r, v.y)), Math.max(r - z / 2, Math.min(z / 2 - r, v.z))); v.sub(c).setLength(r).add(c); q.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); return g; };
    const body = new T.Mesh(rounded(.062, .14, .19, .022), leather); put(body, spine, new T.Vector3(cx, y0 - .03, rest.neck.z - .01));
    const flap = new T.Mesh(rounded(.07, .06, .196, .016), leather); put(flap, spine, new T.Vector3(cx, y0 + .02, rest.neck.z - .01));
    put(new T.Mesh(new T.BoxGeometry(.008, .018, .022), gold), spine, new T.Vector3(cx - .058, y0 - .02, rest.neck.z - .01));
    const x = -.115, pts = [new T.Vector3(cx + .01, y0 + .04, rest.neck.z + .045)];
    for (const k of [.25, .5, .75]) { const y = y0 + .04 + (sh - y0 - .04) * k, px = cx + (x - cx) * k; pts.push(new T.Vector3(px, y, surface(rest, px, y) + .024)); }
    pts.push(new T.Vector3(x, sh, surface(rest, x, sh) + .03), new T.Vector3(x, sh + .035, rest.neck.z));
    for (const k of [1, .66, .33]) { const y = y0 + .04 + (sh - y0 - .04) * k, px = cx + (x - cx) * k; pts.push(new T.Vector3(px, y, surface(rest, px, y, -1) - .014)); }
    pts.push(new T.Vector3(cx + .01, y0 + .04, rest.neck.z - .055));
    const curve = new T.CatmullRomCurve3(pts);
    if (kind === 'rantai') for (let i = 0; i < 74; i++) {
      const link = new T.Mesh(new T.TorusGeometry(.0085, .0024, 6, 14), gold), t = i / 73;
      link.quaternion.setFromUnitVectors(new T.Vector3(1, 0, 0), curve.getTangentAt(t)); if (i % 2) link.rotateX(1.57);
      put(link, spine, curve.getPointAt(t));
    } else for (const phase of kind === 'kepang' ? [0, 2.09, 4.19] : [null]) {
      const path = phase === null ? curve : new T.CatmullRomCurve3(curve.getSpacedPoints(180).map((p, i) => p.add(new T.Vector3(Math.cos(i * .75 + phase) * .0052, 0, Math.sin(i * .75 + phase) * .0052))));
      put(new T.Mesh(new T.TubeGeometry(path, 180, phase === null ? .0065 : .0042, 8), leather), spine, zero);
    }
  }

  /* Kain yang mengikuti kaki: rok panjang, celana lebar, dan ujung tunik */
  function skirt(actor, style) {
    const T = window.THREE, g = actor.group;
    actor.cloth?.forEach(m => { m.parent?.remove(m); m.geometry.dispose(); }); actor.cloth = [];
    hideLegs(actor, style.pants === 'lebar' && !style.skirt);
    if (style.sport || style.atas) slim(actor, true);
    if (!perempuan(actor)) return;
    let body = null; g.traverse(o => { if (!body && o.isSkinnedMesh) body = o; });
    const legs = actor.rest?.legs;
    if (!body || !legs) return;
    const sk = body.skeleton, idx = n => sk.bones.findIndex(b => b.name === 'Bip01_' + n);
    const pelvis = idx('Pelvis'), hip = legs.lt, knee = legs.knee, foot = legs.foot;
    const mid = (hip.x + legs.rt.x) / 2, left = Math.sign(hip.x - mid) || 1;
    const smooth = v => { const u = Math.max(0, Math.min(1, v)); return u * u * (3 - 2 * u); };
    const o = OUTFITS[style.outfit] || OUTFITS.asli, P_ = parts(style);
    const cloth = (p, extra = {}) => {
      const m = new T.MeshStandardMaterial({ color: p.p ? '#ffffff' : p.c, roughness: .9, side: T.DoubleSide, bumpScale: .4, ...extra });
      if (!p.p) { m.map = seratTex(T, 1.6); m.bumpMap = m.map; m.bumpScale = 1.2; }
      else { m.map = new T.CanvasTexture(tile(p.p, p.c, p.c2, p.c3)); m.map.wrapS = m.map.wrapT = T.RepeatWrapping; m.map.colorSpace = T.SRGBColorSpace; m.map.repeat.set(1.5, 1.5); }
      return m;
    };
    // ring(u) = [y, pusatX, pusatZ, jariX, jariZ]; side 0 = kedua kaki, 1 = kiri, -1 = kanan
    const tube = (ring, material, side = 0, NY = 30, NA = 48) => {
      const pos = [], uv = [], si = [], sw = [], index = [];
      for (let j = 0; j <= NY; j++) {
        const [y, cx, cz, rx, rz, pl = 0, d] = ring(j / NY);
        for (let i = 0; i <= NA; i++) {
          const th = i / NA * Math.PI * 2, f = 1 + pl * Math.sin(th * 14);
          let x = cx + rx * f * Math.sin(th), z = cz + rz * f * Math.cos(th);
          if (d) {   // d = [campuran, sisi, pusatZ, jariX, jariZ]: bagian atas celana berbentuk setengah pinggang
            const [k, sx, dz, W, Z] = d;
            x += (mid - sx * .006 * k + sx * W * Math.max(0, sx * Math.sin(th)) - x) * k; z += (dz + Z * Math.cos(th) - z) * k;
          }
          pos.push(x, y, z); uv.push(i / NA * 4, -y * 4);
          const toLeg = smooth((hip.y + .05 - y) / .22), isL = side ? (side > 0 ? 1 : 0) : smooth(((x - mid) * left + .07) / .14), toCalf = smooth((knee.y + .1 - y) / .2);
          // tiap titik mengikuti paling banyak empat tulang
          si.push(pelvis, idx(toCalf > .5 ? 'L_Calf' : 'L_Thigh'), idx(toCalf > .5 ? 'R_Calf' : 'R_Thigh'), 0);
          sw.push(1 - toLeg, toLeg * isL, toLeg * (1 - isL), 0);
        }
      }
      for (let j = 0; j < NY; j++) for (let i = 0; i < NA; i++) { const a = j * (NA + 1) + i, b = a + 1, c = a + NA + 1, d = c + 1; index.push(a, c, b, b, c, d); }
      const geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
      geo.setAttribute('skinIndex', new T.Uint16BufferAttribute(si, 4)); geo.setAttribute('skinWeight', new T.Float32BufferAttribute(sw, 4));
      geo.setIndex(index); geo.applyMatrix4(legs.unbind); geo.computeVertexNormals();
      const mesh = new T.SkinnedMesh(geo, material);
      mesh.frustumCulled = false; mesh.castShadow = true; mesh.userData = { ...actor.userData };
      g.add(mesh); mesh.updateMatrixWorld(true); mesh.bind(sk, new T.Matrix4()); actor.cloth.push(mesh);
      Rias.wind(mesh, i => (Math.floor(i / (NA + 1)) / NY) ** 2, side ? .006 : .011);
    };
    const lerp = (a, b, u) => a + (b - a) * u, z0 = legs.pelvis.z + .004;
    const bottom = P_[120] || o[3] || S('#2a3550');
    if (style.skirt) {
      const gamis = style.skirt === 'gamis', big = gamis ? .05 : style.skirt === 'mekar' ? .11 : 0;
      const pendek = ['pendek', 'selutut', 'lipit'].includes(style.skirt), lipit = style.skirt === 'lipit' ? .07 : 0;
      const top = legs.pelvis.y + (gamis ? .12 : .085), end = pendek ? batasKaki(actor, style) - .015 : foot.y + (style.skirt === 'mekar' ? .2 : .06);
      tube(u => {
        const y = lerp(top, end, u), down = smooth((top - y) / (top - hip.y + .06)), flare = smooth((hip.y - y) / (hip.y - end));
        return [y, mid, z0, .128 + .047 * down + (.035 + big) * flare, .097 + .045 * down + (.05 + big) * flare, (.035 + big * .5) * flare + lipit * smooth(u * 2)];
      }, cloth(gamis ? P_[60] || o[2] || bottom : bottom), 0, 30, 72);
    } else if (style.pants === 'lebar') {
      const m = cloth(bottom);   // pinggul tetap badan asli (dicat), kain hanya menutup kedua kaki
      for (const [h, side] of [[hip, 1], [legs.rt, -1]]) {
        const sx = Math.sign(h.x - mid);
        const top = hip.y + (style.tunik ? -.04 : .05), split = hip.y - .17;
        // keliman bawah atasan: menutup pertemuan baju dan celana supaya tidak saling tembus
        if (side === 1 && !style.tunik) tube(u => [lerp(hip.y + .115, hip.y - .065, u), mid, z0, lerp(.158, .198, smooth(u * 1.4)), lerp(.128, .148, u)], cloth(P_[60] || o[2] || bottom), 0, 14);
        tube(u => {
          const y = lerp(top, foot.y - .015, u), k = style.tunik ? 0 : 1 - smooth(((top - y) / (top - split) - .45) / .55);
          return [y, mid + sx * lerp(.084, .108, u), lerp(z0, foot.z + .025, smooth(u)), lerp(.092, .098, u), lerp(.114, .11, u), 0, [k, sx, z0, lerp(.166, .186, smooth((top - y) / .09)), .128]];
        }, m, side);
      }
    }
    if (style.pants === 'lebar' && style.lengan !== 'lonceng') {   // manset rapi menutup tepi lengan yang bergerigi
      const m = cloth(P_[60] || o[2] || bottom);
      for (const side of ['L_', 'R_']) {
        const arm = bone(g, side + 'Forearm'), hand = bone(g, side + 'Hand');
        if (!arm || !hand) continue;
        const to = arm.worldToLocal(hand.getWorldPosition(new T.Vector3())), len = to.length(); to.normalize();
        const cuff = new T.Mesh(new T.CylinderGeometry(.043, .05, len * .3, 24, 1, true), m);
        cuff.quaternion.setFromUnitVectors(new T.Vector3(0, -1, 0), to); cuff.position.copy(to).multiplyScalar(len * .98);
        cuff.castShadow = true; cuff.userData = { ...actor.userData }; arm.add(cuff); actor.cloth.push(cuff);
      }
    }
    if (style.lengan === 'lonceng') {
      const m = cloth(P_[60] || o[2] || bottom);
      for (const side of ['L_', 'R_']) {
        const arm = bone(g, side + 'Forearm'), hand = bone(g, side + 'Hand');
        if (!arm || !hand) continue;
        const to = arm.worldToLocal(hand.getWorldPosition(new T.Vector3())), len = to.length(); to.normalize();
        const geo = new T.CylinderGeometry(.046, .068, len * .5, 32, 6, true), bell = new T.Mesh(geo, m);
        bell.quaternion.setFromUnitVectors(new T.Vector3(0, -1, 0), to); bell.position.copy(to).multiplyScalar(len * .87);
        bell.castShadow = true; bell.userData = { ...actor.userData }; arm.add(bell); actor.cloth.push(bell);
        Rias.wind(bell, i => .5 - geo.attributes.position.getY(i) / (len * .48), .006);
      }
    }
    if (style.tunik) {
      const top = P_[60] || o[2], m = cloth(top, { transparent: true, opacity: .93 });
      tube(u => { const y = lerp(legs.pelvis.y + .1, hip.y - .22, u), d = smooth(u * 1.8); return [y, mid, z0, .138 + .062 * d + .02 * u, .112 + .05 * d + .02 * u, .03 * u]; }, m, 0, 14);
    }
  }

  // catat posisi tulang saat pose diam, sebelum animasi berjalan
  function prepare(actor) {
    const g = actor.group, T = window.THREE, ry = g.rotation.y;
    g.rotation.y = 0; g.updateMatrixWorld(true);
    const rest = { head: new T.Vector3(), neck: new T.Vector3(), inv: new Map(), pts: new Map() };
    for (const n of ['Head', 'Neck']) { const b = bone(g, n); if (!b) continue; b.getWorldPosition(rest[n.toLowerCase()]); rest.inv.set(b, b.matrixWorld.clone().invert()); }
    for (const n of ['Spine1', 'Spine2', 'L_Forearm']) { const b = bone(g, n); if (b) rest.inv.set(b, b.matrixWorld.clone().invert()); }
    const hand = bone(g, 'L_Hand'), elbow = bone(g, 'L_Forearm');
    if (hand && elbow) rest.wrist = { hand: hand.getWorldPosition(new T.Vector3()), elbow: elbow.getWorldPosition(new T.Vector3()) };
    rest.skin = [];   // titik permukaan badan untuk menempelkan kain dan tali tas
    g.traverse(o => {
      if (!o.isSkinnedMesh || !/body/.test(o.material.name)) return;
      o.skeleton.update();
      const at = o.geometry.attributes.position, v = new T.Vector3();
      for (let i = 0; i < at.count; i++) { v.fromBufferAttribute(at, i); o.applyBoneTransform(i, v); v.applyMatrix4(o.matrixWorld); if (Math.abs(v.x) < .25) rest.skin.push([v.x, v.y, v.z]); }
    });
    // posisi titik rambut pada pose diam, untuk menyembunyikan kuncir di balik hijab
    g.traverse(o => {
      if (!o.isSkinnedMesh || !/head|opacity/.test(o.material.name)) return;
      o.skeleton.update();
      const at = o.geometry.attributes.position, v = new T.Vector3(), out = [];
      for (let i = 0; i < at.count; i++) { v.fromBufferAttribute(at, i); o.applyBoneTransform(i, v); v.applyMatrix4(o.matrixWorld); out.push([v.y, v.z, v.x]); }
      rest.pts.set(o, out);
    });
    rest.face = {};
    g.traverse(o => { if (o.isBone && /LEye|REye|Lip|Mouth|brow|Cheek/.test(o.name)) rest.face[o.name.replace('Bip01_', '')] = o.getWorldPosition(new T.Vector3()); });
    // titik acuan rok, dan matriks dari ruang bind ke pose diam
    let body = null; g.traverse(o => { if (!body && o.isSkinnedMesh) body = o; });
    const pv = bone(g, 'Pelvis');
    if (body && pv) {
      const i = body.skeleton.bones.indexOf(pv), pos = n => bone(g, n).getWorldPosition(new T.Vector3());
      rest.legs = { pelvis: pos('Pelvis'), lt: pos('L_Thigh'), rt: pos('R_Thigh'), knee: pos('L_Calf'), foot: pos('L_Foot'), unbind: pv.matrixWorld.clone().multiply(body.skeleton.boneInverses[i]).invert() };
    }
    g.rotation.y = ry; actor.rest = rest;
  }

  async function apply(actor, style = {}) {
    if (actor.anime) return;   // busana karakter anime sudah menyatu dengan modelnya
    const key = JSON.stringify(style);
    if (actor.styleKey === key) return;
    actor.styleKey = key;
    shape(actor, style.body);
    Rias.morph(actor, style);
    extras(actor, style);
    skirt(actor, style);
    const meshes = []; actor.group.traverse(o => { if (o.isSkinnedMesh) meshes.push(o); });
    const p = parts(style), buka = terbuka(actor, style), recolor = style.skin || style.tato || buka || Object.values(p).some(Boolean);
    const hairTint = style.rambut ? new window.THREE.Color(style.rambut).multiplyScalar(1.6) : null;
    for (const mesh of meshes) {
      const base = mesh.userData.base ||= mesh.material;
      if (/opacity/.test(base.name)) { if (hairTint) { const m = base.clone(); m.color.copy(hairTint); mesh.material = m; } else mesh.material = base; }
    }
    for (const mesh of meshes) {
      const base = mesh.userData.base, kind = base.name.endsWith('body') ? 'body' : base.name.endsWith('head') ? 'head' : null;
      if (!kind) continue;
      if ((kind === 'body' && !recolor) || (kind === 'head' && !style.skin && !Rias.painted(style))) { mesh.material = base; continue; }
      try {
        const id = kind === 'body' ? [style.outfit, style.top, style.bottom, style.shoes, style.sock, style.skin, style.tato, style.soft, style.sport, style.atas, style.bawah, style.skirt, style.pants, style.motifTop, style.motifBottom, style.jubah].join(';') : Rias.headStyle(style);
        const tex = await texture(`${actor.id}|${kind}|${id}`, () => kind === 'body'
          ? bodyTexture(actor.id, base.map.image, style, buka ? sportUV(actor, style) : null).then(c => Rias.paintBody(actor, c, style))
          : Rias.paintHead(actor, headTexture(base.map.image, style.skin || '1,1,1'), style));
        if (actor.styleKey !== key) return;
        const m = base.clone(); m.map = tex; if (kind === 'head' && style.glow === '2') { m.roughness = .48; } if (kind === 'body' && (style.soft || style.sport || style.top || style.motifTop || style.atas) && m.normalScale) m.normalScale.multiplyScalar(.35); mesh.material = m;
      } catch (e) { console.warn('motif', e); }
    }
  }
  return { MOTIF, PALET, ROK, BAWAH, PRESETS, OUTFITS, HIJAB, HIJAB_COLORS, ACC, SKINS, SHOES, SOCKS, BODY, apply, prepare, tile };
})();
