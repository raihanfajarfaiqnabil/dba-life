/* ---------- Lemari: motif nusantara, outfit, hijab, aksesori, bentuk badan ---------- */
window.Wardrobe = (() => {
  const tiles = {};
  // ubin motif 128px digambar sendiri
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
    return tiles[key] = c;
  }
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
    feye:     ['Feye: brokat hitam', 'Karakter Raihan', M('renda', '#14141a', '#3a3a46', '#cdbb94'), S('#f1f0f4'), S('#f8fafc'), S('#f8fafc')],
    kantor:   ['Kemeja kantor', 'Santai', S('#bfdbfe'), S('#1f2937'), S('#1c1410')]
  };
  const HIJAB = [['none', 'Tanpa hijab'], ['drape', 'Pashmina lilit'], ['segiempat', 'Segi empat'], ['pashmina', 'Pashmina'], ['bergo', 'Bergo panjang']];
  const HIJAB_COLORS = ['#f4f1ea', '#1b1c22', '#c98b8b', '#8a9a7b', '#a9805a', '#1e3a6e', '#f7b6cf', '#6d1420', '#8b929c', '#b9975b'];
  const ACC = [['kacamata_merah', 'Kacamata merah'], ['kacamata_bening', 'Kacamata bening'], ['kacamata_tebal', 'Kacamata bingkai hitam'], ['jam', 'Jam tangan'], ['tas', 'Tas selempang'], ['kacamata', 'Kacamata bulat'], ['kacamata_kotak', 'Kacamata kotak'], ['kacamata_hitam', 'Kacamata hitam'], ['kalung', 'Kalung'], ['peci', 'Peci hitam'], ['topi', 'Topi']];
  const SKINS = [['', 'Asli'], ['1.1,1.08,1.06', 'Cerah'], ['.94,.88,.82', 'Kuning langsat'], ['.82,.72,.64', 'Sawo matang'], ['.66,.55,.48', 'Gelap manis']];
  const SHOES = ['#f8fafc', '#0b0b0d', '#6b4a2f', '#c8102e', '#1d4ed8', '#f7b6cf'];
  const SOCKS = ['#f8fafc', '#0b0b0d', '#8b929c', '#c8102e', '#f2c230'];
  const BODY = [['h', 'Tinggi', .9, 1.1], ['w', 'Langsing ↔ gemuk', .86, 1.45], ['a', 'Lengan', .85, 1.22], ['l', 'Besar kaki', .88, 1.18], ['j', 'Panjang kaki', .9, 1.14], ['k', 'Besar kepala', .9, 1.12]];

  const PRESETS = {
    fafa: { lip: '#b8435a', blush: '1', glow: '1', alis: '1', face: { tirus: .5, mata: .3 }, outfit: 'fafa', soft: 1, pants: 'lebar', hijab: 'drape', hijabColor: '#cdbaa9', acc: ['kacamata_bening', 'jam', 'tas'], tas: 'krem', skin: '1.1,1.08,1.06' },
    fuli: { lip: '#d9727e', blush: '1', glow: '1', alis: '1', face: { tirus: .5, mata: .35 }, outfit: 'fuli', soft: 1, pants: 'lebar', hijab: 'drape', lengan: 'lonceng', hijabColor: '#ebe3dd', acc: ['tas'], tas: 'kepang', skin: '1.1,1.08,1.06' },
    feye: { lip: '#d9727e', blush: '1', glow: '2', face: { tirus: .45, mata: .3 }, outfit: 'feye', soft: 1, pants: 'lebar', tunik: 1, hijab: 'drape', hijabColor: '#e9e8ef', acc: ['kacamata_tebal', 'kalung', 'tas'], tas: 'rantai', skin: '1.1,1.08,1.06' }
  };
  const images = {};
  const image = src => images[src] ||= new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
  const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
  const lum = (r, g, b) => .299 * r + .587 * g + .114 * b;
  const cache = new Map();

  function parts(style) {
    const o = OUTFITS[style.outfit] || OUTFITS.asli;
    return { 60: style.top ? S(style.top) : o[2], 120: style.bottom ? S(style.bottom) : o[3], 180: style.shoes ? S(style.shoes) : o[4], 240: style.sock ? S(style.sock) : o[5] };
  }

  async function bodyTexture(id, base, style) {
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
    for (let i = 0; i < d.length; i += 4) {
      const k = code(i);
      if (k === 20) { if (tone) { d[i] *= tone[0]; d[i + 1] *= tone[1]; d[i + 2] *= tone[2]; } continue; }
      const col = pat[k] ? null : flat[k];
      if (!col && !pat[k]) continue;
      // terang-gelap asli dipertahankan supaya lipatan kain tetap terlihat
      let s = Math.max(.35, Math.min(1.35, .25 + .75 * lum(d[i], d[i + 1], d[i + 2]) / (sum[k] / cnt[k] || 128)));
      if (style.soft) s = .82 + .18 * s;   // kain polos: kerah/ritsleting bawaan disamarkan
      const px = (i / 4) % size, py = (i / 4 / size) | 0;   // anyaman benang
      s *= 1 + (((px >> 1) + (py >> 1)) % 2 ? .055 : -.055) + ((Math.imul(i, 2654435761) >>> 28) - 7.5) * .006;
      if (col) { d[i] = col[0] * s; d[i + 1] = col[1] * s; d[i + 2] = col[2] * s; }
      else { d[i] = pat[k][i] * s; d[i + 1] = pat[k][i + 1] * s; d[i + 2] = pat[k][i + 2] * s; }
    }
    g.putImageData(img, 0, 0);
    return c;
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

  // Satu lembar kain: [tinggi, lebar samping, dalam depan, dalam belakang], dengan lubang wajah berbentuk oval
  function hood(type, material) {
    const T = window.THREE;
    const top = [[.158, .002, .002, .002], [.152, .04, .05, .052], [.138, .07, .084, .086], [.115, .092, .108, .11], [.078, .108, .124, .128], [.032, .114, .13, .132], [-.02, .108, .126, .122], [-.07, .093, .114, .106], [-.112, .072, .093, .092]];
    const drop = type === 'drape' ? [[-.15, .092, .112, .11], [-.2, .15, .118, .152], [-.27, .188, .112, .17], [-.34, .186, .09, .168]]
      : type === 'bergo' ? [[-.15, .094, .115, .108], [-.2, .165, .14, .13], [-.28, .22, .158, .142], [-.38, .24, .166, .148], [-.48, .25, .172, .155]]
      : type === 'pashmina' ? [[-.15, .088, .11, .105], [-.19, .122, .134, .12], [-.235, .145, .146, .125]]
      : [[-.15, .092, .112, .106], [-.2, .156, .152, .13], [-.26, .204, .17, .144], [-.31, .22, .176, .148]];
    const d2 = type === 'drape', ox = d2 ? .068 : .071, oy = d2 ? .098 : .095;
    if (d2) top.splice(6, 3, [-.02, .11, .126, .122], [-.07, .102, .114, .11], [-.112, .094, .096, .1]);
    const ease = v => { const u = Math.max(0, Math.min(1, v)); return u * u * (3 - 2 * u); };
    const wide = y => ox * (1 - .3 * ease((-.015 - y) / .08));   // lubang wajah menyempit ke dagu
    const back = y => -.008 * ease((y + .09) / .04) * ease((.09 - y) / .04);
    const peak = (x, y) => .024 * Math.exp(-((x / .022) ** 2) - ((y - .092) / .032) ** 2);   // ujung lancip di atas dahi
    const keys = top.concat(drop), at = y => {
      let i = 0; while (i < keys.length - 2 && keys[i + 1][0] > y) i++;
      const A = keys[i], B = keys[i + 1], u = Math.max(0, Math.min(1, (A[0] - y) / (A[0] - B[0])));
      return [1, 2, 3].map(k => A[k] + (B[k] - A[k]) * u);
    };
    const NY = 88, NA = 112, uv = [], y0 = keys[0][0], y1 = keys[keys.length - 1][0], pos = [], inside = [], idx = [];
    for (let j = 0; j <= NY; j++) for (let i = 0; i <= NA; i++) {
      let y = y0 + (y1 - y0) * j / NY;
      const th = i / NA * Math.PI * 2, [rx, zf, zb] = at(y), c = Math.cos(th);
      let x = rx * Math.sin(th), z = (c > 0 ? zf : zb) * c;
      const q = c > 0 ? (x / wide(y)) ** 2 + ((y + .008) / oy) ** 2 : 9;
      if (q < 1) {
        const k = 1 / Math.sqrt(Math.max(q, .0004)); x *= k; y = (y + .008) * k - .008;
        const [r2, f2] = at(y); z = f2 * Math.sqrt(Math.max(0, 1 - (x / r2) ** 2));
      } else if (j > NY * .7) {   // ujung depan meruncing dan sedikit berlipat
        const u = (j - NY * .7) / (NY * .3);
        y -= Math.max(0, c) ** 5 * (type === 'pashmina' || type === 'drape' ? .03 : .085) * u; z *= 1 + .022 * Math.sin(th * 11) * u;
      }
      if (q >= 1) {   // lipatan kain: halus di kepala, makin dalam ke bawah; belakang dilonggarkan untuk sanggul
        const d = Math.max(0, Math.min(1, (-.05 - y) / .2)), f = 1 + d * (.035 * Math.sin(th * 9 + y * 22) + .018 * Math.sin(th * 17 - y * 40)) + .008 * Math.sin(y * 90 + th * 3);
        x *= f; z *= f * (c < 0 ? 1 - .1 * c : 1);
      }
      if (c > 0) z += back(y) * c ** 4 + peak(x, y);
      x *= 1 - .09 * ease((y - .065) / .08);   // puncak tidak bulat: meramping lalu mucuk di tengah depan
      const tip = Math.exp(-((x / .034) ** 2)) * ease((y - .085) / .055) * Math.max(0, c + .25);
      pos.push(x, y + .02 * tip, z + .014 * tip); inside.push(q < 1); uv.push(i / NA * 8, y * 14);
    }
    for (let j = 0; j < NY; j++) for (let i = 0; i < NA; i++) {
      const a = j * (NA + 1) + i, b = a + 1, c = a + NA + 1, d = c + 1;
      for (const t of [[a, c, b], [b, c, d]]) if (!t.every(v => inside[v])) idx.push(...t);
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    const mesh = new T.Mesh(g, material);
    // lis tepi wajah supaya pinggiran kain rapi
    const rim = [];
    for (let i = 0; i < 64; i++) {
      const a = i / 64 * Math.PI * 2, y = oy * Math.sin(a) - .008, x = wide(y) * Math.cos(a), [rx, zf] = at(y);
      rim.push(new T.Vector3(x, y, zf * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2)) + back(y) + peak(x, y)));
      const last = rim[rim.length - 1]; last.y += .02 * Math.exp(-((last.x / .034) ** 2)) * ease((last.y - .06) / .03);
    }
    mesh.userData.rim = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(rim, true), 128, d2 ? .0024 : .0042, 8, true), material);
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
      const hm = mat(style.hijabColor || '#c98b8b', { roughness: .92, bumpMap: fabric(), bumpScale: .6 });
      const cloth = hood(hijab, hm), rim = cloth.userData.rim; cloth.userData = {};
      put(cloth, head, C); put(rim, head, C);
      if (hijab === 'drape') wrap(actor, hm, put);
      if (hijab === 'pashmina') { const tail = new T.Mesh(new T.BoxGeometry(.075, .26, .012), hm); put(tail, head, C.clone().add(new T.Vector3(.06, -.3, .11))); }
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
      const eye = C.clone().add(new T.Vector3(-.003, -.006, .109)), n = clear ? 2.4 : 3.2;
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
      const fm = mat(frame === 'kacamata_kotak' ? '#3b2418' : '#1b1f2a', { roughness: .25, metalness: .7 }), eye = C.clone().add(new T.Vector3(-.003, -.005, .108));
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
  function wrap(actor, material, put) {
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
    const NU = 96, NV = 32;
    const field = Array.from({ length: NV + 1 }, (_, j) => Array.from({ length: NU }, (_, i) => {
      const v = j / NV, th = i / NU * 6.283, c = Math.cos(th), f = Math.max(0, c);
      const y = n.y + .045 - .125 * v - .055 * v * f - .045 * v * v * Math.sin(th) ** 2;
      const rx = .072 + .072 * v, rz = c > 0 ? .08 + .03 * v : .072 + .04 * v;
      const dx = rx * Math.sin(th), dz = rz * c, len = Math.hypot(dx, dz);
      let need = len;
      for (const [x, py, z] of rest.skin) {
        if (Math.abs(py - y) > .028 || Math.abs(x) > .17) continue;
        const ox = x - n.x, oz = z - zc, along = (ox * dx + oz * dz) / len;
        if (along > need - .01 && Math.abs(ox * dz - oz * dx) / len < .03) need = along + .018;
      }
      return { y, s: Math.min(1.38, need / len), rx, rz };
    }));
    let k = field.map(r => r.map(p => p.s));
    for (const max of [true, false, false, false]) k = k.map((r, j) => r.map((_, i) => {
      const near = [];
      for (let a = -1; a <= 1; a++) for (let b = -2; b <= 2; b++) if (k[j + a]) near.push(k[j + a][(i + b + NU) % NU]);
      return max ? Math.max(...near) : Math.max(field[j][i].s, near.reduce((t, x) => t + x, 0) / near.length);
    }));
    const cape = grid(NU, NV, (u, v) => {
      const i = Math.round(u * NU) % NU, j = Math.round(v * NV), p = field[j][i], th = u * 6.283;
      const fold = 1 + .045 * Math.sin(v * 16 + th * 2) * Math.min(1, v * 3) * (1 - .6 * v) + .008 * Math.sin(th * 5 + v * 7);
      const q = k[j][i] * fold;
      return [n.x + p.rx * q * Math.sin(th), p.y, zc + p.rz * q * Math.cos(th)];
    });
    put(cape, spine, zero); Rias.wind(cape, i => (Math.floor(i / (NU + 1)) / NV) ** 3, .0035);
    const top = n.y - .1, end = rest.legs ? rest.legs.pelvis.y + .02 : n.y - .5, NT = 34;
    const depth = smoothen(smoothen(Array.from({ length: NT + 1 }, (_, j) => {
      const y = top + (end - top) * j / NT;
      return Math.max(surface(rest, .02, y), surface(rest, .045, y), surface(rest, .07, y));
    })));
    const tail = grid(16, NT, (u, v) => {
      const y = top + (end - top) * v, w = .058 + .028 * v, x = .03 + .02 * v + (u - .5) * w;
      return [x, y, depth[Math.round(v * NT)] + .027 + .002 * Math.sin(u * 7 + v * 2) - .006 * (2 * u - 1) ** 2];
    });
    put(tail, spine, zero); Rias.wind(tail, i => (Math.floor(i / 17) / NT) ** 1.6, .011);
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
    const body = new T.Mesh(new T.SphereGeometry(1, 28, 18), leather); body.scale.set(.052, .078, .105); put(body, spine, new T.Vector3(cx, y0 - .03, rest.neck.z - .01));
    const flap = new T.Mesh(new T.SphereGeometry(1, 28, 12, 0, 6.283, 0, 1.45), leather); flap.scale.set(.058, .07, .11); put(flap, spine, new T.Vector3(cx, y0 - .018, rest.neck.z - .01));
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
    if (actor.id[0] !== 'f') return;
    let body = null; g.traverse(o => { if (!body && o.isSkinnedMesh) body = o; });
    const legs = actor.rest?.legs;
    if (!body || !legs) return;
    const sk = body.skeleton, idx = n => sk.bones.findIndex(b => b.name === 'Bip01_' + n);
    const pelvis = idx('Pelvis'), hip = legs.lt, knee = legs.knee, foot = legs.foot;
    const mid = (hip.x + legs.rt.x) / 2, left = Math.sign(hip.x - mid) || 1;
    const smooth = v => { const u = Math.max(0, Math.min(1, v)); return u * u * (3 - 2 * u); };
    const o = OUTFITS[style.outfit] || OUTFITS.asli, P_ = parts(style);
    const cloth = (p, extra = {}) => {
      const m = new T.MeshStandardMaterial({ color: p.p ? '#ffffff' : p.c, roughness: .9, side: T.DoubleSide, bumpMap: fabric(), bumpScale: .4, ...extra });
      if (p.p) { m.map = new T.CanvasTexture(tile(p.p, p.c, p.c2, p.c3)); m.map.wrapS = m.map.wrapT = T.RepeatWrapping; m.map.colorSpace = T.SRGBColorSpace; m.map.repeat.set(1.5, 1.5); }
      return m;
    };
    // ring(u) = [y, pusatX, pusatZ, jariX, jariZ]; side 0 = kedua kaki, 1 = kiri, -1 = kanan
    const tube = (ring, material, side = 0, NY = 30, NA = 48) => {
      const pos = [], uv = [], si = [], sw = [], index = [];
      for (let j = 0; j <= NY; j++) {
        const [y, cx, cz, rx, rz, pl = 0] = ring(j / NY);
        for (let i = 0; i <= NA; i++) {
          const th = i / NA * Math.PI * 2, f = 1 + pl * Math.sin(th * 14), x = cx + rx * f * Math.sin(th), z = cz + rz * f * Math.cos(th);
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
      const top = legs.pelvis.y + (gamis ? .12 : .085), end = foot.y + (style.skirt === 'mekar' ? .2 : .06);
      tube(u => {
        const y = lerp(top, end, u), down = smooth((top - y) / (top - hip.y + .06)), flare = smooth((hip.y - y) / (hip.y - end));
        return [y, mid, z0, .128 + .047 * down + (.035 + big) * flare, .097 + .045 * down + (.05 + big) * flare, (.035 + big * .5) * flare];
      }, cloth(gamis ? P_[60] || o[2] || bottom : bottom), 0, 30, 72);
    } else if (style.pants === 'lebar') {
      const m = cloth(bottom), top = legs.pelvis.y + .09, crotch = hip.y - .085;
      tube(u => { const y = lerp(top, crotch, u), d = smooth(u * 1.6); return [y, mid, z0, .128 + .05 * d, .1 + .045 * d]; }, m, 0, 14);
      for (const [h, side] of [[hip, 1], [legs.rt, -1]]) {
        const sx = Math.sign(h.x - mid);
        tube(u => {
          const y = lerp(hip.y - .04, foot.y - .015, u);
          return [y, mid + sx * lerp(.084, .108, u), lerp(z0, foot.z + .025, smooth(u)), lerp(.092, .098, u), lerp(.128, .11, u)];
        }, m, side);
      }
    }
    if (style.lengan === 'lonceng') {
      const m = cloth(P_[60] || o[2] || bottom);
      for (const side of ['L_', 'R_']) {
        const arm = bone(g, side + 'Forearm'), hand = bone(g, side + 'Hand');
        if (!arm || !hand) continue;
        const to = arm.worldToLocal(hand.getWorldPosition(new T.Vector3())), len = to.length(); to.normalize();
        const geo = new T.CylinderGeometry(.031, .062, len * .42, 32, 6, true), bell = new T.Mesh(geo, m);
        bell.quaternion.setFromUnitVectors(new T.Vector3(0, -1, 0), to); bell.position.copy(to).multiplyScalar(len * .76);
        bell.castShadow = true; bell.userData = { ...actor.userData }; arm.add(bell); actor.cloth.push(bell);
        Rias.wind(bell, i => .5 - geo.attributes.position.getY(i) / (len * .42), .006);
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
    const key = JSON.stringify(style);
    if (actor.styleKey === key) return;
    actor.styleKey = key;
    shape(actor, style.body);
    Rias.morph(actor, style);
    extras(actor, style);
    skirt(actor, style);
    const meshes = []; actor.group.traverse(o => { if (o.isSkinnedMesh) meshes.push(o); });
    const p = parts(style), recolor = style.skin || style.tato || Object.values(p).some(Boolean);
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
        const id = kind === 'body' ? [style.outfit, style.top, style.bottom, style.shoes, style.sock, style.skin, style.tato, style.soft].join(';') : Rias.headStyle(style);
        const tex = await texture(`${actor.id}|${kind}|${id}`, () => kind === 'body'
          ? bodyTexture(actor.id, base.map.image, style).then(c => Rias.paintBody(actor, c, style))
          : Rias.paintHead(actor, headTexture(base.map.image, style.skin || '1,1,1'), style));
        if (actor.styleKey !== key) return;
        const m = base.clone(); m.map = tex; if (kind === 'head' && style.glow === '2') { m.roughness = .48; } mesh.material = m;
      } catch (e) { console.warn('motif', e); }
    }
  }
  return { PRESETS, OUTFITS, HIJAB, HIJAB_COLORS, ACC, SKINS, SHOES, SOCKS, BODY, apply, prepare, tile };
})();
