/* ---------- Karakter anime 3D orisinal: tubuh, wajah, rambut, dan busana dibuat sendiri ---------- */
window.Anime = (() => {
  const LIST = {
    m_rai:   { nama: 'Raihan', skin: '#f0c6a2', eye: '#4a2c1c', hair: '#141217', tip: '#33303c', style: 'sapu', top: 'kemeja', c1: '#17171c', motif: 'gelombang', bottom: 'lurus', c2: '#141418', shoe: 'sneaker', s1: '#f6f6f4', s2: '#d8d8d6' },
    m_kairo: { nama: 'Kairo', skin: '#e9b993', eye: '#5d6b78', hair: '#17151c', tip: '#b9c0d4', style: 'jabrik', top: 'sweater', c1: '#1c1c22', bottom: 'kargo', c2: '#4a4b55', shoe: 'sneaker', s1: '#f4f4f4', s2: '#141418' },
    m_arsa:  { nama: 'Arsa', skin: '#f4cdb0', eye: '#7a5230', hair: '#1a1719', tip: '#4a3a34', style: 'cepak', top: 'rompi', c1: '#202127', c3: '#f2f1ee', bottom: 'lurus', c2: '#1d1e24', shoe: 'sneaker', s1: '#f4f2ee', s2: '#a3262e' },
    m_genta: { nama: 'Genta', skin: '#f6d6bd', eye: '#3f6f66', hair: '#121016', tip: '#2e2a44', style: 'acak', top: 'kerahtegak', c1: '#f0eff2', bottom: 'balon', c2: '#17171d', shoe: 'bot', s1: '#111116', s2: '#2a2a32' },
    f_sekar: { nama: 'Sekar', skin: '#f8d9c4', eye: '#6b5846', hair: '#9a8270', tip: '#d8c3ae', style: 'bob', top: 'blus', c1: '#2b2a31', bottom: 'lipit', c2: '#ded4c8', c3: '#5b6577', shoe: 'bot', s1: '#2a2224', s2: '#8a6a44', belt: '#6a4a30' },
    f_nara:  { nama: 'Nara', skin: '#fbdcc8', eye: '#2f6f9c', hair: '#4d3830', tip: '#8a6a58', style: 'panjang', top: 'blus', c1: '#f4efe6', bottom: 'gaun', c2: '#252f55', c3: '#c3a45c', shoe: 'pantofel', s1: '#b8944a', s2: '#252f55', pita: '#252f55' },
    f_kia:   { nama: 'Kia', dewasa: 1, kacamata: 1, jam: 1, skin: '#f9d8c6', eye: '#4a3026', hair: '#1b171a', tip: '#3a2e33', style: 'sanggul', top: 'kaos', c1: '#6f8a45', bottom: 'lurus', c2: '#2a2a33', shoe: 'sneaker', s1: '#f7f7f5', s2: '#6f8a45' },
    f_mika:  { nama: 'Mika', skin: '#fde0cf', eye: '#2a8f86', hair: '#c98f9c', tip: '#f3cdd2', style: 'terurai', top: 'kaos', c1: '#f5f5f8', bottom: 'olahraga', c2: '#26262e', shoe: 'sneaker', s1: '#f8f8f8', s2: '#c98f9c' }
  };
  const has = id => !!LIST[id];
  let T, grad;
  const shade = (hex, k) => '#' + [1, 3, 5].map(i => Math.max(0, Math.min(255, parseInt(hex.slice(i, i + 2), 16) * k | 0)).toString(16).padStart(2, '0')).join('');
  function toon(color, extra = {}) {
    if (!grad) { grad = new T.DataTexture(new Uint8Array([150, 150, 150, 255, 215, 215, 215, 255, 255, 255, 255, 255]), 3, 1); grad.minFilter = grad.magFilter = T.NearestFilter; grad.needsUpdate = true; }
    return new T.MeshToonMaterial({ color, gradientMap: grad, side: T.DoubleSide, ...extra });
  }
  const lineMats = {};
  function outline(mesh, w) {   // garis tepi khas anime
    const m = lineMats[w] ||= (() => { const x = new T.MeshBasicMaterial({ color: '#15121a', side: T.BackSide }); x.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n transformed += normal * ${w.toFixed(4)};`); }; x.customProgramCacheKey = () => 'garis' + w; return x; })();
    const o = new T.Mesh(mesh.geometry, m); o.raycast = () => {}; mesh.add(o);
  }
  function add(to, geo, mat, pos = [0, 0, 0], opt = {}) {
    const m = new T.Mesh(geo, mat);
    m.position.set(...pos); if (opt.rot) m.rotation.set(...opt.rot); if (opt.scale) m.scale.set(...opt.scale);
    m.castShadow = true; to.add(m);
    if (opt.line !== 0) outline(m, opt.line || .0032);
    return m;
  }
  // tabung dari daftar lingkaran [y, jariX, jariZ, geserZ]; lipatan = kerutan kain
  function loft(rings, seg = 40, fold = 0, waves = 7) {
    const pos = [], uv = [], idx = [], n = rings.length;
    rings.forEach(([y, rx, rz, dz = 0], j) => {
      for (let i = 0; i <= seg; i++) {
        const a = i / seg * Math.PI * 2, f = 1 + fold * Math.sin(a * waves + j * 1.3) * (j / n);
        pos.push(Math.sin(a) * rx * f, y, Math.cos(a) * rz * f + dz); uv.push(i / seg, j / (n - 1));
      }
    });
    for (let j = 0; j < n - 1; j++) for (let i = 0; i < seg; i++) { const a = j * (seg + 1) + i, b = a + 1, c = a + seg + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    return g;
  }
  const ball = (r, w = 20, h = 14) => new T.SphereGeometry(r, w, h);
  const box = (x, y, z, r = .012) => { const g = new T.BoxGeometry(x, y, z, 4, 4, 4), p = g.attributes.position, v = new T.Vector3(), c = new T.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); c.set(Math.max(-x / 2 + r, Math.min(x / 2 - r, v.x)), Math.max(-y / 2 + r, Math.min(y / 2 - r, v.y)), Math.max(-z / 2 + r, Math.min(z / 2 - r, v.z))); v.sub(c).setLength(r).add(c); p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); return g; };
  // helai rambut: pita meruncing mengikuti kurva
  function strand(pts, width, thick = .35) {
    const c = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), N = 14, S = 8, pos = [], col = [], idx = [];
    const up = new T.Vector3(), side = new T.Vector3(), nrm = new T.Vector3(), center = new T.Vector3(0, .01, -.005);
    for (let j = 0; j <= N; j++) {
      const t = j / N, p = c.getPoint(t), d = c.getTangent(t);
      up.copy(p).sub(center).normalize(); side.crossVectors(d, up).normalize(); nrm.crossVectors(side, d).normalize();
      const w = width * Math.max(.04, Math.sin(Math.min(1, t * .72 + .28) * Math.PI)) ;
      for (let i = 0; i <= S; i++) {
        const a = i / S * Math.PI * 2, q = p.clone().addScaledVector(side, Math.cos(a) * w).addScaledVector(nrm, Math.sin(a) * w * thick);
        pos.push(q.x, q.y, q.z); col.push(t);
      }
    }
    for (let j = 0; j < N; j++) for (let i = 0; i < S; i++) { const a = j * (S + 1) + i, b = a + 1, e = a + S + 1, f = e + 1; idx.push(a, e, b, b, e, f); }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); g.userData.t = col;
    return g;
  }

  /* wajah digambar di kanvas: mata besar, alis, mulut */
  function faceTexture(d, female, mood) {
    const c = document.createElement('canvas'); c.width = c.height = 512;
    const g = c.getContext('2d');
    g.fillStyle = d.skin; g.fillRect(0, 0, 512, 512);
    for (const [x, s] of [[170, -1], [342, 1]]) {
      const shut = mood === 'blink' || mood === 'cium' || (mood === 'kedip' && s > 0);
      const y = 284, w = female ? 55 : 48, h = female ? 52 : 34;
      if (female) { const bl = g.createRadialGradient(x + s * 14, y + 76, 4, x + s * 14, y + 76, 40); bl.addColorStop(0, 'rgba(240,120,120,.42)'); bl.addColorStop(1, 'rgba(240,120,120,0)'); g.fillStyle = bl; g.fillRect(x - 55, y + 46, 140, 62); }
      if (shut) { g.strokeStyle = '#2a1c22'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - w, y); g.quadraticCurveTo(x, y + 22, x + w, y); g.stroke(); }
      else {
        g.save(); g.beginPath(); g.moveTo(x - w, y + 2); g.quadraticCurveTo(x - s * 6, y - h * 1.25, x + w, y - 4); g.quadraticCurveTo(x + w * .5, y + h, x, y + h * .85); g.quadraticCurveTo(x - w * .8, y + h * .7, x - w, y + 2); g.closePath();
        g.fillStyle = '#fff'; g.fill(); g.clip();
        const ir = g.createLinearGradient(0, y - h, 0, y + h); ir.addColorStop(0, shade(d.eye, .35)); ir.addColorStop(.55, d.eye); ir.addColorStop(1, shade(d.eye, 1.9));
        g.fillStyle = ir; g.beginPath(); g.ellipse(x, y, w * .56, h * (female ? .92 : 1.05), 0, 0, 7); g.fill();
        g.fillStyle = '#100a10'; g.beginPath(); g.ellipse(x, y, w * .24, h * .42, 0, 0, 7); g.fill();
        g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x - w * .2, y - h * .34, w * .17, h * .2, -.4, 0, 7); g.fill(); g.beginPath(); g.arc(x + w * .24, y + h * .3, w * .08, 0, 7); g.fill();
        g.fillStyle = 'rgba(40,20,40,.22)'; g.fillRect(x - w, y - h * 1.3, w * 2, h * .55);
        g.restore();
        g.strokeStyle = '#221620'; g.lineCap = 'round'; g.lineWidth = female ? 13 : 11; g.beginPath(); g.moveTo(x - w - 2, y + 3); g.quadraticCurveTo(x - s * 6, y - h * 1.28, x + w + 2, y - 4); g.stroke();
        if (female) { g.lineWidth = 4; g.beginPath(); g.moveTo(x + s * w, y - 5); g.lineTo(x + s * (w + 13), y - 18); g.stroke(); }
        g.strokeStyle = shade(d.skin, .62); g.lineWidth = 3; g.beginPath(); g.moveTo(x - w * .5, y + h + 3); g.quadraticCurveTo(x, y + h + 8, x + w * .6, y + h - 3); g.stroke();
      }
      g.strokeStyle = shade(d.hair, female ? 1.15 : .9); g.lineWidth = female ? 6 : 9; g.lineCap = 'round';
      g.beginPath(); g.moveTo(x - s * w, y - h - (female ? 20 : 13)); g.quadraticCurveTo(x, y - h - (female ? 33 : 25) + (mood === 'sedih' ? 10 : 0), x + s * (w + 4), y - h - (mood === 'sedih' ? 8 : female ? 20 : 24)); g.stroke();
    }
    g.strokeStyle = shade(d.skin, .68); g.lineWidth = 3.5; g.beginPath(); g.moveTo(258, 352); g.lineTo(251, 362); g.stroke();
    g.strokeStyle = female ? '#b8495c' : '#8a4a44'; g.fillStyle = '#a63a4c'; g.lineWidth = 5.5; g.beginPath();
    if (mood === 'kaget' || mood === 'bicara') { g.ellipse(256, 402, 14, mood === 'kaget' ? 20 : 12, 0, 0, 7); g.fill(); }
    else if (mood === 'senyum' || mood === 'kedip') { g.moveTo(228, 392); g.quadraticCurveTo(256, 428, 284, 392); g.closePath(); g.fill(); }
    else if (mood === 'cium') { g.ellipse(256, 400, 9, 11, 0, 0, 7); g.stroke(); }
    else { g.moveTo(236, 400); g.quadraticCurveTo(256, mood === 'sedih' ? 388 : female ? 412 : 402, 276, 400); g.stroke(); }
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
    return t;
  }

  function motifTexture(kind, base, accent) {
    const c = document.createElement('canvas'); c.width = c.height = 512;
    const g = c.getContext('2d'); g.fillStyle = base; g.fillRect(0, 0, 512, 512);
    let s = 11; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
    if (kind === 'gelombang') {   // batik ombak hitam abu (kanvas v=0 di bawah)
      for (const [y, w, col] of [[120, 34, '#8c8a90'], [200, 16, '#cfccd2'], [235, 5, '#cfccd2']]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); for (let x = 0; x <= 512; x += 6) g.lineTo(x, y + Math.sin(x / 512 * Math.PI * 8) * 34); g.stroke(); }
      g.strokeStyle = '#a9a6ad'; g.lineWidth = 2.5; for (let i = 0; i < 90; i++) { let x = r() * 512, y = 250 + r() * 90; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += Math.sin(k * 2 + i) * 8; y += 13; g.lineTo(x, y); } g.stroke(); }
      g.fillStyle = '#d8d6da'; for (let i = 0; i < 130; i++) { g.beginPath(); g.arc(r() * 512, r() * 512, 1 + r() * 3, 0, 7); g.fill(); }
    } else {   // sulur bunga emas di tepi bawah gaun
      g.strokeStyle = accent; g.fillStyle = accent; g.lineWidth = 4;
      for (const y of [492, 470]) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
      for (let x = 20; x < 512; x += 92) { g.beginPath(); g.moveTo(x, 466); g.bezierCurveTo(x + 50, 420, x - 30, 370, x + 24, 300); g.stroke(); for (const [dx, dy, R] of [[24, 300, 13], [2, 392, 17], [34, 436, 10]]) for (let k = 0; k < 6; k++) { g.beginPath(); g.ellipse(x + dx + Math.cos(k) * R, dy + Math.sin(k) * R, R * .6, R * .34, k, 0, 7); g.fill(); } }
    }
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = T.RepeatWrapping; t.anisotropy = 4;
    return t;
  }

  function hairdo(head, d) {
    const base = new T.Color(d.hair), tip = new T.Color(d.tip), mat = toon('#ffffff', { vertexColors: true });
    let s = 5; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
    const lock = (pts, w, th) => {
      const g = strand(pts, w, th), c = new Float32Array(g.userData.t.length * 3), col = new T.Color();
      g.userData.t.forEach((t, i) => col.copy(base).lerp(tip, Math.max(0, t - .45) * 1.5 + (r() - .5) * .08).toArray(c, i * 3));
      g.setAttribute('color', new T.BufferAttribute(c, 3));
      add(head, g, mat, [0, 0, 0], { line: .0014 });
    };
    // kulit kepala tertutup, wajah tetap terbuka
    const cap = new T.SphereGeometry(.118, 80, 60), p = cap.attributes.position, col = new Float32Array(p.count * 3), keep = [];
    for (let i = 0; i < p.count; i++) { p.setXYZ(i, p.getX(i) * 1.02, p.getY(i) * 1.06 + .012, p.getZ(i) * 1.06 - .012); base.toArray(col, i * 3); }
    const ix = cap.index.array;
    for (let i = 0; i < ix.length; i += 3) if (![ix[i], ix[i + 1], ix[i + 2]].some(k => p.getZ(k) > .03 && p.getY(k) < .072 - Math.abs(p.getX(k)) * .1 || p.getY(k) < -.075)) keep.push(ix[i], ix[i + 1], ix[i + 2]);
    cap.setIndex(keep); cap.setAttribute('color', new T.BufferAttribute(col, 3)); cap.computeVertexNormals(); add(head, cap, mat);
    const at = (a, y, rad) => [Math.sin(a) * rad, y, Math.cos(a) * rad - .012];
    const st = d.style, long = st === 'panjang' || st === 'terurai';
    if (st === 'sanggul') {   // rambut ditarik ke atas, sanggul, dan dua helai di samping
      add(head, ball(.052, 28, 20), toon(d.hair), [0, .148, -.055], { scale: [1.05, .9, 1] });
      for (let i = 0; i < 9; i++) { const q = i / 9 * 6.283; lock([[Math.cos(q) * .045, .148 + Math.sin(q) * .04, -.06], [Math.cos(q + 1.2) * .056, .148 + Math.sin(q + 1.2) * .048, -.075], [Math.cos(q + 2.4) * .03, .148 + Math.sin(q + 2.4) * .026, -.104]], .011, .5); }
      add(head, new T.TorusGeometry(.036, .008, 8, 30), toon('#9aa0ad'), [0, .118, -.048], { rot: [1.25, 0, 0], line: .0016 });
      for (const s of [-1, 1]) {
        lock([[s * .006, .13, .06], [s * .032, .108, .108], [s * .068, .072, .108], [s * .098, .035, .078]], .024, .35);
        lock([[s * -.004, .13, .05], [s * .018, .115, .11], [s * .048, .09, .116], [s * .082, .07, .098]], .02, .35);
        lock([[s * .004, .128, .055], [s * .06, .112, .1], [s * .1, .06, .085], [s * .112, .0, .04]], .022, .45);
        lock([[s * .075, .085, .082], [s * .104, .01, .075], [s * .09, -.075, .07], [s * .098, -.13, .055]], .009);
      }
      return;
    }
    // poni
    for (let i = 0; i < 11; i++) {
      const x = -.085 + i * .017, len = st === 'cepak' ? .048 : .07 + r() * .03;
      if (st !== 'sapu') lock([[x * .5, .125, .05], [x * .9, .1, .118], [x * 1.05 + (r() - .5) * .02, .1 - len, .122]], st === 'cepak' ? .016 : .015);
    }
    if (st === 'jabrik' || st === 'acak' || st === 'cepak' || st === 'sapu') {
      // helai tumbuh mengikuti bentuk kepala lalu jatuh sesuai gravitasi (drop) atau berdiri (jabrik)
      const [n, L, drop, w] = { jabrik: [110, .062, .25, .017], acak: [120, .055, .85, .019], cepak: [120, .03, .7, .017], sapu: [80, .03, .8, .018] }[st];
      for (let i = 0, made = 0; made < n && i < 900; i++) {
        const ny = -.25 + r() * 1.2, a = r() * 6.283, q = Math.sqrt(Math.max(0, 1 - ny * ny)), nv = [Math.sin(a) * q, ny, Math.cos(a) * q];
        if (ny > 1 || nv[2] > .35 && ny < .72 || Math.abs(nv[0]) > .8 && ny < .02 && nv[2] > 0) continue;
        made++;
        const P = (rad, dy, back) => [nv[0] * rad * 1.02, nv[1] * rad * 1.08 + .01 - dy, nv[2] * rad * 1.05 - .012 - back];
        const bk = st === 'sapu' ? .03 : .008;
        lock([P(.108, 0, 0), P(.122 + L * .25, L * drop * .25, bk * .5), P(.119 + L * (.5 + r() * .4), L * drop, bk)], w, .4);
      }
      if (st === 'sapu') for (let i = 0; i < 9; i++) { const x = -.075 + i * .018; lock([[x, .076, .096], [x + .02, .135 + r() * .03, .09 - r() * .02], [x + .06 + r() * .02, .14 + r() * .03 - Math.abs(x) * .4, .02], [x + .08, .09 + r() * .03, -.05]], .02, .45); }
      return;
    }
    const n = 46, low = st === 'bob' ? -.105 : -.42;
    for (let i = 0; i < n; i++) {
      const a = .95 + i / (n - 1) * (6.283 - 1.9), w = long ? .021 : .022, bk = -Math.min(0, Math.cos(a));
      const end = low * (long ? .55 + .45 * bk : 1) + (r() - .5) * .035, flare = st === 'terurai' ? .03 : 0;
      const pts = [at(a, .115, .045), at(a, .06, .122), at(a, -.045, .126 + (st === 'bob' ? .014 : .004))];
      if (long) pts.push(at(a, -.17, .11 + .05 * bk + flare), at(a + (r() - .5) * .2, end, .1 + .06 * bk + flare * 2));
      else pts.push(at(a * .96 + .12, end, .098));
      if (long) for (const q of pts.slice(2)) q[2] -= .03 * bk;
      lock(pts, w, .4);
    }
    for (const s of [-1, 1]) lock([[s * .06, .11, .07], [s * .105, .03, .075], [s * .1, -.07, .07], [s * .09, long ? -.24 : -.1, long ? .095 : .055]], .017);
    lock([[0, .128, 0], [.015, .175, .015], [.045, .165, .03]], .006);
  }

  function hand(skin, s, glove) {
    const g = new T.Group(), m = toon(glove || skin);
    add(g, box(.052, .062, .024, .011), m, [0, -.033, 0], { line: .0022 });
    for (let i = 0; i < 4; i++) add(g, new T.CapsuleGeometry(.0062, .032 - Math.abs(i - 1.5) * .004, 4, 8), toon(skin), [(i - 1.5) * .0132, -.082, .002], { line: .0018 });
    add(g, new T.CapsuleGeometry(.0074, .024, 4, 8), toon(skin), [-s * .03, -.038, .008], { rot: [0, 0, -s * .5], line: .0018 });
    return g;
  }

  function build(id) {
    T = window.THREE;
    const d = LIST[id], fem = id[0] === 'f', group = new T.Group();
    const joint = (name, parent, pos) => { const j = new T.Object3D(); j.name = 'Bip01_' + name; j.position.set(...pos); parent.add(j); return j; };
    const J = {}, hipY = fem ? .9 : .93, sh = fem ? .14 : .175;
    J.pelvis = joint('Pelvis', group, [0, hipY, 0]);
    J.spine = joint('Spine', J.pelvis, [0, .04, 0]);
    J.neck = joint('Neck', J.spine, [0, .48, -.008]);
    J.head = joint('Head', J.neck, [0, .155, .008]);
    const skin = toon(d.skin), c1 = d.motif ? toon('#ffffff', { map: motifTexture('gelombang', d.c1) }) : toon(d.c1), c2 = toon(d.c2);
    const tucked = d.top === 'rompi' ? toon(d.c3) : c1, sleeveM = d.top === 'rompi' ? tucked : c1;
    // leher & kepala
    add(J.neck, new T.CylinderGeometry(fem ? .031 : .04, fem ? .034 : .046, .12, 20), skin, [0, .04, 0], { line: .0022 });
    const hg = new T.SphereGeometry(.11, 64, 48), p = hg.attributes.position, uv = hg.attributes.uv;
    for (let i = 0; i < p.count; i++) {
      let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const low = Math.max(0, -y / .11);
      x *= 1 - (fem ? .46 : .36) * Math.pow(low, 1.7); z = z > 0 ? z * (1 - .06 * low) : z * (1 - .32 * low); y *= fem ? 1.04 : 1.1;
      p.setXYZ(i, x, y, z);
      uv.setXY(i, z > 0 ? .5 + x / .212 : .02, z > 0 ? .5 + y / .232 : .02);
    }
    hg.computeVertexNormals();
    const faceMat = toon('#ffffff', { side: T.FrontSide });
    const head = add(J.head, hg, faceMat, [0, 0, 0], { line: .0026 });
    for (const s of [-1, 1]) add(J.head, ball(.022), skin, [s * .105, -.008, -.008], { scale: [.45, 1.1, .8], line: .002 });
    add(J.head, new T.ConeGeometry(.0075, .02, 10), skin, [0, -.028, .105], { rot: [1.25, 0, 0], line: 0 });
    hairdo(J.head, d);
    if (d.kacamata) {   // bingkai bulat tipis
      const m = toon('#b9bcc6');
      for (const s of [-1, 1]) { add(J.head, new T.TorusGeometry(.027, .0017, 8, 40), m, [s * .034, -.012, .117], { rot: [0, s * .12, 0], line: .001 }); add(J.head, box(.002, .002, .1, .001), m, [s * .075, -.006, .068], { rot: [0, s * .28, 0], line: 0 }); }
      add(J.head, box(.016, .002, .002, .001), m, [0, -.004, .12], { line: 0 });
    }
    // badan atas
    const w = fem ? 1 : 1.18, over = d.top === 'sweater' || d.top === 'kaos' ? 1.16 : 1;
    const hem = d.top === 'sweater' ? -.07 : d.top === 'kaos' ? -.11 : d.top === 'kemeja' ? -.09 : .02;
    const torso = (grow, low) => loft([[low, .118 * w * over, .082 * over], [Math.max(low, .1), (fem ? .095 : .115) * w * over, (fem ? .07 : .082) * over], [.23, (fem ? .118 : .14) * w * (over * .5 + .5), (fem ? .094 : .098) * over, fem ? .006 : 0], [.33, .135 * w, (fem ? .092 : .1) * over], [.41, sh * .86, .075], [.455, sh * .6, .056], [.5, .045, .042]].map(([y, a, b, z]) => [y, a + grow, b + grow, z]), 48, over > 1 ? .03 : .008, 9);
    const shirt = add(J.spine, torso(0, hem), tucked);
    if (d.motif) shirt.material = c1;
    if (d.top === 'rompi') {
      add(J.spine, torso(.008, .03), c1);
      const v = new T.Shape(); v.moveTo(-.052, .5); v.lineTo(.052, .5); v.lineTo(0, .27);
      add(J.spine, new T.ShapeGeometry(v), tucked, [0, 0, .114], { rot: [-.06, 0, 0], line: 0 });
      add(J.spine, box(.028, .17, .008, .003), toon('#15151a'), [0, .38, .122], { rot: [-.1, 0, 0], line: .0018 });
      for (let i = 0; i < 4; i++) add(J.spine, ball(.0085, 10, 8), toon('#6a6a74'), [0, .235 - i * .055, .113 - i * .006], { line: .0012 });
    }
    if (d.top === 'kemeja' || d.top === 'rompi') for (const s of [-1, 1]) add(J.spine, box(.052, .022, .06, .004), tucked, [s * .034, .495, .034], { rot: [.5, s * .5, -s * .35], line: .0016 });
    if (d.top === 'kemeja') for (let i = 0; i < 5; i++) add(J.spine, ball(.0075, 10, 8), toon('#050507'), [0, .39 - i * .085, (i < 2 ? .112 : .1) * (fem ? 1 : 1.02)], { line: .001 });
    if (d.top === 'kerahtegak') { add(J.spine, new T.CylinderGeometry(.052, .06, .06, 24, 1, true), c1, [0, .52, -.004]); for (let i = 0; i < 4; i++) add(J.spine, ball(.012, 12, 8), toon('#b9bcc6'), [0, .43 - i * .09, .115 - i * .006], { line: .0016 }); }
    if (d.top === 'blus') {
      add(J.spine, new T.CylinderGeometry(.043, .05, .06, 24, 1, true), c1, [0, .515, -.004]);
      for (let i = 0; i < 3; i++) add(J.spine, new T.TorusGeometry(.062 + i * .02, .006, 8, 48), c1, [0, .44 - i * .018, .05 + i * .006], { rot: [1.15, 0, 0], scale: [1, .8, 1], line: .0014 });
    }
    if (d.pita) { const m = toon(d.pita); add(J.spine, ball(.016), toon(d.c3), [0, .44, .122]); for (const s of [-1, 1]) add(J.spine, box(.012, .11, .006, .002), m, [s * .02, .38, .12], { rot: [0, 0, s * .28], line: .0014 }); }
    if (d.top === 'sweater') { add(J.spine, new T.TorusGeometry(.05, .009, 8, 32), c1, [0, .5, -.004], { rot: [1.5, 0, 0] });
      const metal = toon('#c9cdd6'), chain = new T.CatmullRomCurve3([[-.045, .49, .04], [-.022, .4, .108], [0, .33, .122], [.022, .4, .108], [.045, .49, .04]].map(q => new T.Vector3(...q)));
      add(J.spine, new T.TubeGeometry(chain, 40, .0028, 6), metal, [0, 0, 0], { line: 0 }); add(J.spine, box(.024, .042, .007, .003), metal, [0, .305, .125], { line: .0016 }); }
    // lengan
    for (const [s, n] of [[1, 'L_'], [-1, 'R_']]) {
      const up = joint(n + 'UpperArm', J.spine, [s * sh, .405, -.006]), fore = joint(n + 'Forearm', up, [0, -.27, 0]), hnd = joint(n + 'Hand', fore, [0, -.245, 0]);
      const big = over > 1 ? 1.14 : 1, short = d.top === 'kaos' || d.top === 'kemeja', rolled = d.top === 'rompi';
      add(up, ball((fem ? .036 : .044) * big), sleeveM, [-s * .006, -.006, 0], { line: .0018 });
      add(up, loft(short ? [[-.19, .047 * big, .047 * big], [-.09, .046 * big, .046 * big], [.0, .042 * big, .042 * big]] : [[-.275, .034 * big, .034 * big], [-.14, .039 * big, .039 * big], [0, .042 * big, .042 * big]], 28, .05, 5), sleeveM);
      if (short || rolled) { add(up, new T.CylinderGeometry(.03, .026, .28, 20), skin, [0, -.14, 0], { line: .0022 }); add(fore, new T.CylinderGeometry(.027, .02, .25, 20), skin, [0, -.122, 0], { line: .0022 }); add(fore, ball(.028), skin); if (rolled) add(fore, new T.TorusGeometry(.036, .014, 10, 28), sleeveM, [0, -.02, 0], { rot: [1.57, 0, 0] }); }
      else {
        const puff = d.top === 'blus' || d.top === 'kerahtegak';
        add(fore, ball(.034 * big), sleeveM);
        add(fore, loft(puff ? [[-.215, .026, .026], [-.19, .052, .052], [-.09, .046, .046], [.005, .035, .035]] : [[-.235, .027 * big, .027 * big], [-.2, .037 * big, .037 * big], [-.1, .035 * big, .035 * big], [.005, .035 * big, .035 * big]], 28, .09, 5), sleeveM);
        add(fore, new T.CylinderGeometry(.025, .023, .045, 20), d.top === 'kerahtegak' ? toon('#15151a') : sleeveM, [0, -.228, 0], { line: .002 });
      }
      if ((d.nama === 'Raihan' || d.jam) && s > 0) add(fore, new T.TorusGeometry(.023, .007, 8, 24), toon('#101014'), [0, -.215, 0], { rot: [1.57, 0, 0], line: .0016 });
      const h = hand(d.skin, s, d.top === 'kerahtegak' ? '#15151a' : null); hnd.add(h);
      J[n + 'ua'] = up; J[n + 'fa'] = fore; J[n + 'hd'] = hnd;
    }
    // pinggul & kaki
    const rok = d.bottom === 'lipit' || d.bottom === 'gaun';
    add(J.pelvis, loft([[-.085, fem ? .11 : .118, .075], [-.02, fem ? .132 : .134, .092, -.004], [.075, fem ? .093 : .118, .072]], 40), rok ? toon(shade(d.c2, .9)) : c2);
    if (d.bottom !== 'gaun') add(J.pelvis, new T.TorusGeometry(fem ? .098 : .126, .012, 10, 48), toon(d.belt || '#17171c'), [0, .068, 0], { rot: [1.57, 0, 0], scale: [1, .72, 1], line: .002 });
    for (const [s, n] of [[1, 'L_'], [-1, 'R_']]) {
      const th = joint(n + 'Thigh', J.pelvis, [s * (fem ? .068 : .078), -.04, 0]), calf = joint(n + 'Calf', th, [0, -.41, 0]), foot = joint(n + 'Foot', calf, [0, -.4, 0]);
      J[n + 'th'] = th; J[n + 'ca'] = calf;
      if (rok) {
        add(th, new T.CylinderGeometry(.05, .034, .41, 20), toon(d.bottom === 'gaun' ? '#1e2748' : '#2c2e3c'), [0, -.205, 0]);
        add(calf, new T.CylinderGeometry(.034, .024, .4, 20), toon(d.bottom === 'gaun' ? '#1e2748' : '#2c2e3c'), [0, -.2, 0]);
      } else {
        const balon = d.bottom === 'balon', kargo = d.bottom === 'kargo', wide = balon ? 1.75 : kargo ? 1.18 : d.bottom === 'olahraga' ? .9 : 1;
        add(th, ball(.064 * (balon ? 1.3 : 1)), c2, [0, -.01, 0], { line: .0024 });
        add(th, loft(balon ? [[-.42, .085, .09], [-.25, .105, .11], [-.08, .09, .095], [.02, .062, .068]] : [[-.42, .045 * wide, .048 * wide], [-.2, .056 * wide, .06 * wide], [.0, .064, .07]], 32, .05, 6), c2);
        add(calf, loft(balon ? [[-.25, .045, .048], [-.2, .095, .1], [-.08, .1, .105], [.015, .083, .088]] : kargo ? [[-.36, .036, .038], [-.31, .058, .062], [-.15, .052, .055], [.015, .054, .058]] : [[-.375, .042 * wide, .046 * wide], [-.2, .045 * wide, .048 * wide], [.015, .048 * wide, .05 * wide]], 32, kargo || balon ? .09 : .025, 6), c2);
        if (!balon) add(calf, ball(.046 * wide), c2, [0, 0, 0], { line: 0 });
        if (balon) add(calf, loft([[-.39, .033, .035], [-.3, .04, .042], [-.24, .044, .046]], 24, .08, 4), toon('#101014'));
        if (kargo) { add(th, box(.03, .11, .085, .008), c2, [s * .068, -.29, 0]); add(th, box(.034, .032, .09, .006), toon(shade(d.c2, .8)), [s * .07, -.235, 0], { line: .0018 }); }
        if (d.bottom === 'olahraga') { add(th, box(.006, .41, .016, .002), toon('#f2f2f4'), [s * .05, -.2, 0], { line: 0 }); add(calf, box(.006, .37, .016, .002), toon('#f2f2f4'), [s * .04, -.19, 0], { line: 0 }); }
      }
      // sepatu
      const a = toon(d.s1), b = toon(d.s2);
      if (d.shoe === 'bot') { add(foot, new T.CylinderGeometry(.043, .04, .12, 24), a, [0, .025, 0]); add(foot, box(.084, .06, .17, .028), a, [0, -.03, .035]); add(foot, box(.09, .022, .178, .007), b, [0, -.062, .035]); for (let i = 0; i < 4; i++) add(foot, box(.046, .007, .008, .003), b, [0, .065 - i * .024, .042], { line: 0 }); }
      else if (d.shoe === 'pantofel') { add(foot, box(.062, .042, .15, .019), a, [0, -.033, .035]); add(foot, box(.024, .04, .03, .006), a, [0, -.06, -.022]); add(foot, ball(.012), b, [0, -.01, .085]); }
      else { add(foot, box(.088, .064, .18, .028), a, [0, -.022, .038]); add(foot, box(.096, .026, .192, .01), toon('#f4f4f2'), [0, -.058, .038]); add(foot, box(.092, .03, .065, .012), b, [0, -.026, -.022], { line: .0018 }); add(foot, box(.05, .012, .07, .005), b, [0, .012, .055], { line: .0016 }); }
    }
    if (d.bottom === 'kargo') { const m = toon('#c9cdd6'); const c = new T.CatmullRomCurve3([[.07, .05, .085], [.15, -.14, .075], [.155, -.2, .03], [.12, .02, -.05]].map(q => new T.Vector3(...q))); for (let i = 0; i < 34; i++) { const t = i / 33, l = add(J.pelvis, new T.TorusGeometry(.0085, .0024, 6, 12), m, c.getPointAt(t).toArray(), { line: 0 }); l.quaternion.setFromUnitVectors(new T.Vector3(1, 0, 0), c.getTangentAt(t)); if (i % 2) l.rotateX(1.57); } }
    // rok
    let skirt = null;
    if (rok) {
      skirt = joint('Skirt', J.pelvis, [0, .06, 0]);
      const pleat = (top, low, r0, r1, f) => loft(Array.from({ length: 12 }, (_, i) => { const t = 1 - i / 11; return [top + (low - top) * t, r0 + (r1 - r0) * Math.pow(t, .8), (r0 + (r1 - r0) * Math.pow(t, .8)) * .85]; }), 96, f, 18);
      if (d.bottom === 'lipit') {
        add(skirt, pleat(0, -.66, .096, .29, .09), c2);
        add(skirt, pleat(-.56, -.72, .262, .325, .13), toon(d.c3, { transparent: true, opacity: .88 }));
        const b = toon('#b08a4c'); add(J.pelvis, new T.TorusGeometry(.112, .013, 8, 40), toon(d.belt), [0, .02, 0], { rot: [1.45, .22, 0], scale: [1, .8, 1] }); add(J.pelvis, new T.TorusGeometry(.032, .009, 8, 24), b, [.04, -.04, .13]); add(J.spine, new T.TorusGeometry(.028, .006, 8, 6), b, [0, .34, .116]);
      } else {
        add(skirt, pleat(-.01, -.76, .095, .3, .06), toon('#f4efe6'));
        add(skirt, pleat(.0, -.72, .1, .33, .085), toon('#ffffff', { map: motifTexture('bunga', d.c2, d.c3) }));
        const apron = new T.CylinderGeometry(.11, .366, .72, 24, 8, true, -.45, .9); add(skirt, apron, toon('#f4efe6'), [0, -.362, .004], { scale: [1, 1, .87], line: 0 });
        add(J.pelvis, loft([[.03, .105, .082], [.13, .098, .076]], 40), toon(d.c2)); for (let i = 0; i < 3; i++) add(J.pelvis, box(.055, .006, .006, .002), toon(d.c3), [0, .05 + i * .025, .083 - i * .002], { line: 0 });
      }
    }
    return { d, fem, group, J, head, faceMat, skirt, hipY };
  }

  /* actor dengan antarmuka yang sama seperti karakter realistis */
  function actor(id, opts = {}) {
    const m = build(id), { group, J } = m, faces = {};
    group.rotation.y = opts.turn || 0;
    group.traverse(o => { if (o.isMesh && opts.userData) Object.assign(o.userData, opts.userData); });
    const face = k => faces[k] ||= faceTexture(m.d, m.fem, k);
    const setFace = k => { if (m.faceMat.map !== face(k)) { m.faceMat.map = face(k); m.faceMat.needsUpdate = true; } };
    setFace('biasa');
    let anim = 'idle', rate = 1, mood = null, until = 0, phase = 0, last = performance.now(), blink = 2;
    const cur = {};
    const ease = (o, prop, v, k) => { o[prop] += (v - o[prop]) * k; };
    function step(dt, now) {
      const t = now / 1000, k = Math.min(1, dt * 10);
      const P = { y: m.hipY + Math.sin(t * 2) * .004, sx: 0, sz: 0, hx: 0, hz: Math.sin(t * .6) * .025, hy: Math.sin(t * .37) * .08, skirt: 1, skirtX: 0,
        L: { th: 0, ca: .02, uax: .02, uaz: m.fem ? .1 : .13, fax: -.1 }, R: { th: 0, ca: .02, uax: .02, uaz: m.fem ? -.1 : -.13, fax: -.1 } };
      if (anim === 'walk' || anim === 'run') {
        const run = anim === 'run'; phase += dt * (run ? 11 : 6.5) * Math.max(.7, Math.min(1.8, rate / (run ? 3.6 : 1.4)));
        for (const [n, o] of [['L', 0], ['R', Math.PI]]) { const a = Math.sin(phase + o), q = P[n]; q.th = -a * (run ? .85 : .5); q.ca = .08 + Math.max(0, Math.cos(phase + o)) * (run ? 1.4 : .8); q.uax = a * (run ? .8 : .4); q.fax = run ? -1.3 : -.25; }
        P.y += Math.abs(Math.cos(phase)) * (run ? .045 : .02) - .015; P.sx = run ? .16 : .03;
      } else if (anim === 'sit') { P.y = .74; P.skirt = .62; P.skirtX = -.85; for (const q of [P.L, P.R]) { q.th = -1.52; q.ca = 1.52; q.uax = -.35; q.fax = -.9; } }
      else if (anim === 'wave') { P.R.uaz = -2.5; P.R.uax = -.2; P.R.fax = -.35; cur.wave = Math.sin(t * 9) * .4; }
      else if (anim === 'talk') { P.R.uax = -.25 + Math.sin(t * 3) * .15; P.R.fax = -1.1 + Math.sin(t * 4.3) * .25; P.L.fax = -.5; P.hx = Math.sin(t * 2.6) * .05; }
      else if (anim === 'drink') { P.R.uax = -.75; P.R.fax = -1.75; P.hx = -.12 - Math.max(0, Math.sin(t * 1.6)) * .14; }
      else if (anim === 'stretch' || anim === 'yawn') { const up = anim === 'stretch'; P.L.uaz = up ? 2.8 : .3; P.R.uaz = up ? -2.8 : -.6; if (!up) { P.R.uax = -1.1; P.R.fax = -1.9; } P.hx = -.18; P.sx = -.07; }
      if (act.crouch && anim !== 'sit') { P.y = .52; P.sx = .3; P.skirt = .6; P.skirtX = -.5; for (const q of [P.L, P.R]) { q.th = -1.25; q.ca = 2.15; q.uax = -.5; q.fax = -.5; } }
      ease(J.pelvis.position, 'y', P.y, k);
      ease(J.spine.rotation, 'x', P.sx, k); ease(J.head.rotation, 'x', P.hx, k); ease(J.head.rotation, 'y', anim === 'idle' ? P.hy : 0, k); ease(J.head.rotation, 'z', P.hz, k);
      J.spine.scale.z = 1 + Math.sin(t * 2) * .008;
      for (const n of ['L', 'R']) {
        const q = P[n];
        for (const [j, axis, v] of [['th', 'x', q.th], ['ca', 'x', q.ca], ['ua', 'x', q.uax], ['ua', 'z', q.uaz], ['fa', 'x', q.fax], ['fa', 'z', n === 'R' && anim === 'wave' ? cur.wave : 0]]) ease(J[n + '_' + j].rotation, axis, v, k);
      }
      if (m.skirt) { ease(m.skirt.scale, 'y', P.skirt, k); ease(m.skirt.rotation, 'x', P.skirtX, k); m.skirt.rotation.z = Math.sin(t * 1.8) * .018 + (anim === 'walk' ? Math.sin(phase) * .05 : 0); }
      blink -= dt; if (blink < -.13) blink = 2 + Math.random() * 3;
      setFace(mood && now < until ? mood : blink < 0 ? 'blink' : anim === 'talk' && Math.sin(t * 13) > .2 ? 'bicara' : 'biasa');
    }
    const act = {
      id, key: id, anime: true, group, userData: opts.userData || {}, hand: J.R_hd,
      get anim() { return anim; },
      play(name, speed) { anim = name; rate = speed || 1; },
      emote(name, secs = 2) { mood = name; until = performance.now() + secs * 1000; }
    };
    m.head.frustumCulled = false;
    m.head.onBeforeRender = () => {
      const now = performance.now(), dt = Math.min(.1, (now - last) / 1000);
      if (dt < .008) return;
      last = now; step(dt, now); act.pose?.(dt);
    };
    step(.1, performance.now());
    return act;
  }
  return { LIST, has, actor };
})();
