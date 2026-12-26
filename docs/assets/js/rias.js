/* ---------- Rias: bentuk wajah, make up, jenggot, tato, warna rambut, dan angin pada kain ---------- */
window.Rias = (() => {
  const sm = v => { const u = Math.max(0, Math.min(1, v)); return u * u * (3 - 2 * u); };
  const FACE = [['tirus', 'Tirus wajah'], ['mata', 'Besar mata'], ['hidung', 'Lebar hidung'], ['alisY', 'Tinggi alis']];
  const LIPS = ['', '#b8435a', '#d9727e', '#9c2c2c', '#c9856b', '#7a2b48'];
  const HAIR = ['', '#0c0b0d', '#4a2c1c', '#8a5a34', '#c9a066', '#7a1f2b', '#8d8f98'];
  const PICK = {   // [nilai, nama]
    alis: [['', 'Alis asli'], ['1', 'Alis rapi'], ['2', 'Alis tebal']],
    blush: [['', 'Tanpa blush on'], ['1', 'Pipi merona'], ['2', 'Merona tebal']],
    glow: [['', 'Kulit asli'], ['1', 'Halus & bedak'], ['2', 'Glowing']],
    jenggot: [['', 'Tanpa jenggot'], ['1', 'Brewok tipis'], ['2', 'Brewok lebat']],
    kumis: [['', 'Tanpa kumis'], ['1', 'Kumis tipis'], ['2', 'Kumis tebal']],
    tato: [['', 'Tanpa tato'], ['garis', 'Tato garis'], ['bunga', 'Tato bunga']]
  };
  const headStyle = st => [st.skin, st.alis, st.blush, st.glow, st.jenggot, st.kumis, st.lip, st.rambut].map(v => v || '').join(';');
  const painted = st => ['alis', 'blush', 'glow', 'jenggot', 'kumis', 'lip', 'rambut'].some(k => st[k]);

  // geser titik wajah pada pose diam
  function morph(actor, style) {
    const T = window.THREE, rest = actor.rest, F = rest?.face, f = style.face || {};
    if (!F?.LEyeBlinkTop) return;
    const key = FACE.map(([k]) => f[k] || 0).join();
    const eyes = [F.LEyeBlinkTop, F.REyeBlinkTop], ey = eyes[0].y - .004, cx = (eyes[0].x + eyes[1].x) / 2;
    const my = F.MUpperLip.y, ny = (ey + my) / 2 - .002;
    const bend = (x, y, z) => {
      const low = sm((ey - .008 - y) / .06) * sm((y - (my - .068)) / .03), mid = x - cx;
      x = cx + mid * (1 - .17 * (f.tirus || 0) * low);
      y -= .006 * (f.tirus || 0) * low * sm(1 - Math.abs(mid) / .03);
      for (const e of eyes) { const w = sm(1 - Math.hypot(x - e.x, y - ey) / .028) * sm((z - e.z + .03) / .02); x += (x - e.x) * .26 * (f.mata || 0) * w; y += (y - ey) * .3 * (f.mata || 0) * w; }
      if (z > eyes[0].z - .004) {
        x += (x - cx) * .45 * (f.hidung || 0) * sm(1 - Math.hypot(x - cx, y - ny) / .028);
        for (const b of [F.LOuterEyebrow, F.ROuterEyebrow, F.LInnerEyebrow, F.RInnerEyebrow]) if (b) y += .0035 * (f.alisY || 0) * sm(1 - Math.hypot(x - b.x, y - b.y) / .02);
      }
      return [x, y];
    };
    for (const [mesh, pts] of rest.pts) {
      const orig = mesh.userData.orig ||= mesh.geometry;
      if (mesh.userData.morphKey === key) continue;
      mesh.userData.morphKey = key;
      if (!FACE.some(([k]) => f[k])) { mesh.userData.full = mesh.geometry = orig; continue; }
      const geo = orig.clone(), at = orig.attributes.position, out = new Float32Array(at.count * 3);
      mesh.geometry = orig; mesh.skeleton.update();
      const a = new T.Vector3(), b = new T.Vector3(), J = new T.Matrix3(), d = new T.Vector3();
      for (let i = 0; i < at.count; i++) {
        const [y, z, x] = pts[i], [nx, ny2] = bend(x, y, z);
        let px = at.getX(i), py = at.getY(i), pz = at.getZ(i);
        if (Math.abs(nx - x) + Math.abs(ny2 - y) > 1e-5) {   // cari pergeseran di ruang geometri yang menghasilkan pergeseran di dunia
          const world = (dx, dy, dz, v) => { v.set(px + dx, py + dy, pz + dz); mesh.applyBoneTransform(i, v); return v.applyMatrix4(mesh.matrixWorld); };
          world(0, 0, 0, a);
          const cols = [[.001, 0, 0], [0, .001, 0], [0, 0, .001]].map(c => world(...c, b).sub(a).multiplyScalar(1000).toArray());
          J.set(cols[0][0], cols[1][0], cols[2][0], cols[0][1], cols[1][1], cols[2][1], cols[0][2], cols[1][2], cols[2][2]).invert();
          d.set(nx - x, ny2 - y, 0).applyMatrix3(J); px += d.x; py += d.y; pz += d.z;
        }
        out.set([px, py, pz], i * 3);
      }
      geo.setAttribute('position', new T.BufferAttribute(out, 3)); geo.computeVertexNormals();
      mesh.userData.full = mesh.geometry = geo;
    }
  }

  // peta posisi: untuk tiap titik tekstur, di mana letaknya pada badan
  const maps = {};
  function posMap(actor, part, size) {
    const id = actor.id + part;
    if (maps[id]) return maps[id];
    const T = window.THREE, P = new Float32Array(size * size * 3).fill(NaN);
    actor.group.traverse(o => {
      if (!o.isSkinnedMesh || !o.userData.base?.name.endsWith(part)) return;
      const geo = o.userData.orig || o.userData.full || o.geometry, now = o.geometry;
      o.geometry = geo; o.skeleton.update();
      const at = geo.attributes.position, uv = geo.attributes.uv, ix = geo.index, v = new T.Vector3();
      const W = [], U = [];
      for (let i = 0; i < at.count; i++) { v.fromBufferAttribute(at, i); o.applyBoneTransform(i, v); v.applyMatrix4(o.matrixWorld); actor.group.worldToLocal(v); W.push([v.x, v.y, v.z]); U.push([uv.getX(i) * size, uv.getY(i) * size]); }
      o.geometry = now;
      const n = ix ? ix.count : at.count;
      for (let t = 0; t < n; t += 3) {
        const [i, j, k] = [0, 1, 2].map(q => ix ? ix.getX(t + q) : t + q), A = U[i], B = U[j], C = U[k];
        const den = (B[1] - C[1]) * (A[0] - C[0]) + (C[0] - B[0]) * (A[1] - C[1]); if (!den) continue;
        const x1 = Math.ceil(Math.max(A[0], B[0], C[0])), y1 = Math.ceil(Math.max(A[1], B[1], C[1]));
        for (let y = Math.floor(Math.min(A[1], B[1], C[1])); y <= y1; y++) for (let x = Math.floor(Math.min(A[0], B[0], C[0])); x <= x1; x++) {
          const l1 = ((B[1] - C[1]) * (x + .5 - C[0]) + (C[0] - B[0]) * (y + .5 - C[1])) / den, l2 = ((C[1] - A[1]) * (x + .5 - C[0]) + (A[0] - C[0]) * (y + .5 - C[1])) / den, l3 = 1 - l1 - l2;
          if (l1 < -.03 || l2 < -.03 || l3 < -.03) continue;
          const p = (((y % size) + size) % size * size + ((x % size) + size) % size) * 3;
          for (let q = 0; q < 3; q++) P[p + q] = l1 * W[i][q] + l2 * W[j][q] + l3 * W[k][q];
        }
      }
    });
    return maps[id] = P;
  }

  const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
  const noise = i => (Math.imul(i, 2654435761) >>> 24) / 255;
  function paintHead(actor, canvas, style) {
    const F = actor.rest?.face; if (!F?.MUpperLip || !painted(style)) return canvas;
    const size = canvas.width, P = posMap(actor, 'head', size), g = canvas.getContext('2d');
    const img = g.getImageData(0, 0, size, size), d = img.data;
    let soft = null;
    if (style.glow) { const c = document.createElement('canvas'); c.width = c.height = size; const q = c.getContext('2d'); q.filter = 'blur(3px)'; q.drawImage(canvas, 0, 0); soft = q.getImageData(0, 0, size, size).data; }
    const UL = F.MUpperLip, BL = F.MBottomLip, cx = UL.x, ey = F.LEyeBlinkTop.y - .004;
    const half = Math.abs(F.LMouthCorner.x - F.RMouthCorner.x) / 2, ly = (UL.y + BL.y) / 2, lh = Math.abs(UL.y - BL.y) / 2 + .0035;
    const brows = [['L', F.LInnerEyebrow, F.LOuterEyebrow], ['R', F.RInnerEyebrow, F.ROuterEyebrow]];
    const lip = style.lip && rgb(style.lip), hair = style.rambut && rgb(style.rambut);
    const mix = (i, c, a) => { for (let q = 0; q < 3; q++) d[i + q] += (c[q] - d[i + q]) * a; };
    for (let t = 0, i = 0; t < size * size; t++, i += 4) {
      const x = P[t * 3]; if (x !== x) continue;
      const y = P[t * 3 + 1], z = P[t * 3 + 2], ax = Math.abs(x - cx), lum = (d[i] + d[i + 1] + d[i + 2]) / 3;
      const skin = d[i] > 70 && d[i] > d[i + 1] && d[i] - d[i + 2] > 18, front = z > UL.z - .045;
      if (soft && skin && y > BL.y - .05) { const k = .55; for (let q = 0; q < 3; q++) d[i + q] += (soft[i + q] - d[i + q]) * k; mix(i, [255, 232, 222], style.glow === '2' ? .2 : .1); }
      const lr = ((x - cx) / (half * .94)) ** 2 + ((y - ly) / lh) ** 2;
      if (lip && front && lr < 1.25) mix(i, lip.map(c => c * Math.min(1.35, .35 + lum / 200)), .6 * sm((1.25 - lr) / .45));
      if (style.blush && front && skin) for (const s of [-1, 1]) { const r = Math.hypot(x - cx - s * .04, (y - (ey + ly) / 2 - .004) * 1.25); if (r < .028) mix(i, [236, 96, 112], sm(1 - r / .028) * (style.blush === '2' ? .5 : .3)); }
      if (style.alis && z > UL.z - .03 && y > ey + .006) for (const [, a, b] of brows) {
        const u = Math.max(-.12, Math.min(1.15, (x - a.x) / (b.x - a.x))), by = a.y + (b.y - a.y) * u + .0035 * Math.sin(u * 2.6) + .001;
        const w = (style.alis === '2' ? .0046 : .0028) * (1 - .45 * Math.max(0, u - .4));
        if (u > -.12 && u < 1.15 && Math.abs(y - by) < w) mix(i, hair || [46, 28, 20], .72 * sm(1 - Math.abs(y - by) / w) * (.75 + .25 * noise(t)));
      }
      const beard = style.jenggot && z > UL.z - .075 && y < ly - .002 && y > ly - .062 && ax < .062 && lr > 1.3 && (y < ly - .014 || ax > half + .006);
      if (beard && skin) mix(i, [34, 26, 24], (style.jenggot === '2' ? .82 : .45) * (.45 + .55 * noise(t)) * sm((ly - .002 - y) / .012) * sm((.062 - ax) / .014));
      if (style.kumis && front && y > UL.y + .0035 && y < UL.y + (style.kumis === '2' ? .016 : .012) && ax < half * 1.15 && ax > .0015) mix(i, [34, 26, 24], (style.kumis === '2' ? .85 : .5) * (.5 + .5 * noise(t)) * sm((half * 1.15 - ax) / .01));
      if (hair && lum < 110) { const a = Math.max(sm((y - ey - .025) / .045), sm((UL.z - .07 - z) / .035) * sm((y - ly) / .04)); if (a) mix(i, hair.map(c => Math.min(255, c * (.45 + lum / 70))), .85 * a); }
    }
    g.putImageData(img, 0, 0);
    return canvas;
  }
  // tato di lengan bawah kiri (terlihat pada baju lengan pendek)
  function paintBody(actor, canvas, style) {
    const w = actor.rest?.wrist; if (!style.tato || !w) return canvas;
    const size = canvas.width, P = posMap(actor, 'body', size), g = canvas.getContext('2d');
    const img = g.getImageData(0, 0, size, size), d = img.data, a = w.elbow, b = w.hand, ab = b.clone().sub(a), L = ab.length(); ab.normalize();
    for (let t = 0, i = 0; t < size * size; t++, i += 4) {
      const x = P[t * 3]; if (x !== x) continue;
      const vx = x - a.x, vy = P[t * 3 + 1] - a.y, vz = P[t * 3 + 2] - a.z, u = (vx * ab.x + vy * ab.y + vz * ab.z) / L;
      if (u < .2 || u > .75 || Math.hypot(vx - ab.x * u * L, vy - ab.y * u * L, vz - ab.z * u * L) > .06) continue;
      const th = Math.atan2(vz - ab.z * u * L, vy - ab.y * u * L);
      const ink = style.tato === 'garis' ? Math.abs(Math.sin(u * 46 + Math.sin(th * 3) * 1.6)) < .22 : Math.abs(Math.hypot((u * 26) % 3 - 1.5, ((th + 3.2) * 2.4) % 3 - 1.5) - .75 - .3 * Math.cos(5 * Math.atan2(((th + 3.2) * 2.4) % 3 - 1.5, (u * 26) % 3 - 1.5))) < .17;
      if (ink) for (let q = 0; q < 3; q++) d[i + q] += ([28, 48, 62][q] - d[i + q]) * .72;
    }
    g.putImageData(img, 0, 0);
    return canvas;
  }

  // angin: makin besar "berat" sebuah titik, makin jauh ia berayun; bergerak cepat membuat ayunan lebih besar
  function wind(mesh, weight, amp) {
    const T = window.THREE, geo = mesh.geometry, at = geo.attributes.position, w = new Float32Array(at.count);
    for (let i = 0; i < at.count; i++) w[i] = weight(i) * amp;
    geo.setAttribute('sway', new T.BufferAttribute(w, 1));
    const u = { uT: { value: 0 }, uG: { value: 1 } }, material = mesh.material.clone();
    material.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, u);
      sh.vertexShader = 'attribute float sway; uniform float uT; uniform float uG;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        transformed.x += sway * uG * (sin(uT * 2.3 + position.y * 11.0 + position.z * 7.0) + .4 * sin(uT * 5.1 + position.x * 23.0));
        transformed.z += sway * uG * .7 * sin(uT * 1.9 + position.x * 13.0 + position.y * 5.0);`);
    };
    material.customProgramCacheKey = () => 'angin';
    mesh.material = material;
    const last = new T.Vector3(), now = new T.Vector3(); let before = 0;
    mesh.onBeforeRender = () => {
      const t = performance.now() / 1000; mesh.getWorldPosition(now);
      const speed = before && t > before ? Math.min(3, now.distanceTo(last) / (t - before)) : 0;
      u.uG.value += (1 + speed * 1.4 - u.uG.value) * .08; u.uT.value = t; last.copy(now); before = t;
    };
  }

  return { FACE, LIPS, HAIR, PICK, headStyle, painted, morph, paintHead, paintBody, wind };
})();

/* ---------- Kakak pembimbing: karakter dan sifatnya bisa dipilih ---------- */
window.Kakak = (() => {
  const LIST = { dini: ['Kak Dini', 'dini'], fafa: ['Kak Fafa', 'fafa'], fuli: ['Kak Fuli', 'fuli'], feye: ['Kak Feye', 'feye'], mei: ['Kak Mei', 'f6'], raka: ['Kak Raka', 'm1'] };
  const SIFAT = {
    sabar: ['Sabar', n => `Halo ${n}! Aku sudah datang. Pelan-pelan saja, ketuk aku kalau butuh bantuan.`],
    tegas: ['Tegas', n => `${n}, aku sudah di sini. Kerjakan misimu dulu, tanya kalau mentok.`],
    lucu: ['Lucu', n => `Halo ${n}! Bantuan datang, gratis, tanpa antre. Ketuk aku, ya!`]
  };
  const pilih = () => { const [nama, look] = LIST[P.kakak] || LIST.dini; return { nama, look, style: () => (P.bajuKakak || P.gayaKakakSet) ? { ...window.Wardrobe?.PRESETS[look], ...(P.bajuKakak ? { outfit: P.bajuKakak, top: '', bottom: '' } : {}), ...P.gayaKakakSet, ...(P.age < 18 && P.gayaKakakSet?.atas === 'crop' ? { atas: '' } : {}) } : window.Wardrobe?.PRESETS[look] }; };
  const sapa = n => (SIFAT[P.kakakSifat] || SIFAT.sabar)[1](n);
  const ganti = t => t.replace(/Kak Dini/g, pilih().nama);
  // nama di semua tulisan dan suara mengikuti pilihan
  addEventListener('DOMContentLoaded', () => {
    const fix = node => {
      if (pilih().nama === 'Kak Dini') return;
      if (node.nodeType === 3) { if (node.nodeValue.includes('Kak Dini')) node.nodeValue = ganti(node.nodeValue); return; }
      if (node.nodeType !== 1 || node.closest('[data-asli]')) return;
      for (const img of node.matches('img.dini') ? [node] : node.querySelectorAll('img.dini')) img.src = `assets/chars/thumb_${pilih().look}.jpg`;
      node.childNodes.forEach(fix);
    };
    new MutationObserver(list => list.forEach(m => m.type === 'characterData' ? fix(m.target) : m.addedNodes.forEach(fix))).observe(document.body, { childList: true, subtree: true, characterData: true });
    fix(document.body);
    const synth = window.speechSynthesis;
    if (synth) { const speak = synth.speak.bind(synth); synth.speak = u => { u.text = ganti(u.text); speak(u); }; }
  });
  return { LIST, SIFAT, pilih, sapa };
})();
