/* Kasur dan dapur bertekstur: serat kayu, kain bermotif, keramik, granit, plus perlengkapannya. */
window.Perabot = (() => {
  const tex = (T, w, h, draw, rx = 1, ry = 1) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 4; return t;
  };
  const rnd = (a, b) => a + Math.random() * (b - a);
  const mat = (T, map, o = {}) => new T.MeshStandardMaterial({ map, bumpMap: map, bumpScale: .5, roughness: .85, ...o });
  const kayu = (base, gelap) => (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) { g.strokeStyle = gelap; g.globalAlpha = rnd(.08, .35); g.lineWidth = rnd(1, 3); const y = rnd(0, h); g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * .3, y + rnd(-9, 9), w * .6, y + rnd(-9, 9), w, y); g.stroke(); }
    g.globalAlpha = .5; g.fillStyle = gelap; for (let x = 0; x < w; x += w / 3) g.fillRect(x, 0, 2, h); g.globalAlpha = 1;
  };
  const kain = (base, motif) => (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 3) { g.fillStyle = `rgba(255,255,255,${rnd(.02, .07)})`; g.fillRect(0, y, w, 1); }
    motif?.(g, w, h);
  };
  const bunga = color => (g, w, h) => {
    g.fillStyle = color;
    for (let y = 32; y < h; y += 64) for (let x = 32 + (y / 64 % 2 | 0) * 32; x < w + 32; x += 64) {
      for (let k = 0; k < 4; k++) { g.beginPath(); g.ellipse(x + Math.cos(k * 1.571) * 9, y + Math.sin(k * 1.571) * 9, 8, 4, k * 1.571, 0, 7); g.fill(); }
      g.beginPath(); g.arc(x + 32, y + 32, 2.5, 0, 7); g.fill();
    }
  };
  // balok bersudut tumpul (kain terlihat empuk)
  function empuk(T, w, h, d, r, m, x = 0, y = 0, z = 0) {
    const s = new T.Shape(), a = w / 2 - r, b = d / 2 - r;
    s.moveTo(-a, -d / 2); s.lineTo(a, -d / 2); s.quadraticCurveTo(w / 2, -d / 2, w / 2, -b); s.lineTo(w / 2, b); s.quadraticCurveTo(w / 2, d / 2, a, d / 2);
    s.lineTo(-a, d / 2); s.quadraticCurveTo(-w / 2, d / 2, -w / 2, b); s.lineTo(-w / 2, -b); s.quadraticCurveTo(-w / 2, -d / 2, -a, -d / 2);
    const bv = Math.min(h / 2.2, r * .6), geo = new T.ExtrudeGeometry(s, { depth: h - bv * 2, bevelThickness: bv, bevelSize: bv, bevelOffset: -bv, bevelSegments: 4, curveSegments: 8 });
    geo.rotateX(-Math.PI / 2); geo.translate(0, -(h - bv * 2) / 2, 0);
    const p = geo.attributes.position, uv = geo.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + .5, p.getZ(i) / d + .5);
    const mesh = new T.Mesh(geo, m); mesh.position.set(x, y, z); mesh.castShadow = mesh.receiveShadow = true; return mesh;
  }
  const add = (T, g, geo, m, x, y, z) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  const boxG = (T, w, h, d) => new T.BoxGeometry(w, h, d);

  function bed(T, g) {
    const rangka = mat(T, tex(T, 256, 256, kayu('#8a5a34', '#3b2212'), 1, 1), { roughness: .6 });
    for (const x of [-.82, .82]) for (const z of [-1.28, 1.28]) add(T, g, new T.CylinderGeometry(.055, .04, .14, 10), rangka, x, .07, z);
    add(T, g, boxG(T, 1.78, .26, 2.72), rangka, 0, .26, 0);
    g.add(empuk(T, 1.66, .26, 2.58, .12, mat(T, tex(T, 256, 384, kain('#eef2f7', (q, w, h) => { q.strokeStyle = 'rgba(100,116,139,.35)'; q.lineWidth = 2; for (let x = 0; x < w; x += 32) { q.beginPath(); q.moveTo(x, 0); q.lineTo(x, h); q.stroke(); } }))), 0, .52, 0));
    // selimut batik biru dengan lipatan atas putih
    const selimut = mat(T, tex(T, 256, 384, kain('#1e4e8c', (q, w, h) => { bunga('rgba(226,232,255,.8)')(q, w, h); q.strokeStyle = '#d9a441'; q.lineWidth = 6; q.strokeRect(9, 9, w - 18, h - 18); })), { roughness: .95 });
    const s1 = empuk(T, 1.74, .18, 1.72, .12, selimut, 0, .67, .46); s1.userData.selimut = true; g.add(s1);
    const s2 = empuk(T, 1.75, .09, .3, .05, mat(T, tex(T, 256, 64, kain('#f8fafc'))), 0, .75, -.34); s2.userData.selimut = true; g.add(s2);
    const s3 = empuk(T, 1.77, .06, .46, .04, mat(T, tex(T, 256, 64, kain('#c2703d', (q, w, h) => { q.fillStyle = '#f4d8b8'; for (let x = 0; x < w; x += 22) q.fillRect(x, 0, 6, h); }))), 0, .775, 1.02); s3.userData.selimut = true; g.add(s3);
    for (const [x, c, rz] of [[-.4, '#fdfdfd', .05], [.4, '#dbeafe', -.06]]) { const b = empuk(T, .7, .2, .46, .17, mat(T, tex(T, 128, 96, kain(c))), x, .75, -.92); b.rotation.y = rz; g.add(b); }
    const gl = empuk(T, .34, .16, .34, .12, mat(T, tex(T, 128, 128, kain('#d97706', bunga('#fff7ed')))), .08, .84, -.62); gl.userData.guling = true; g.add(gl);
    // sandaran kepala berlapis kain dengan kancing
    add(T, g, boxG(T, 1.82, 1.1, .1), rangka, 0, .62, -1.39);
    const jok = mat(T, tex(T, 256, 160, kain('#475a7a', (q, w, h) => { q.strokeStyle = 'rgba(8,15,35,.45)'; q.lineWidth = 3; for (let x = -h; x < w; x += 44) { q.beginPath(); q.moveTo(x, 0); q.lineTo(x + h, h); q.moveTo(x + h, 0); q.lineTo(x, h); q.stroke(); } })));
    add(T, g, boxG(T, 1.62, .66, .06), jok, 0, .82, -1.32);
    const kancing = new T.MeshStandardMaterial({ color: 0xd9a441, metalness: .7, roughness: .35 });
    for (let x = -.6; x <= .61; x += .3) for (const y of [.7, .96]) add(T, g, new T.SphereGeometry(.022, 8, 6), kancing, x, y, -1.28);
  }

  function kitchen(T, g) {
    const lemari = mat(T, tex(T, 256, 256, kayu('#a9784a', '#5b3718')), { roughness: .55 });
    const granit = mat(T, tex(T, 256, 256, (q, w, h) => { q.fillStyle = '#2f3440'; q.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { q.fillStyle = ['#e5e7eb', '#9ca3af', '#111827', '#d6b98c'][i % 4]; q.globalAlpha = rnd(.3, .9); q.fillRect(rnd(0, w), rnd(0, h), rnd(1, 3), rnd(1, 3)); } q.globalAlpha = 1; }), { roughness: .25, metalness: .15, bumpScale: .1 });
    g.children.forEach(o => {
      if (!o.isMesh || o.geometry.type !== 'BoxGeometry') return;
      const { width: w, height: h, depth: d } = o.geometry.parameters;
      if (w > .6 && h < .1) o.material = granit; else if (w > .6 || (d > .3 && h > .1) || d > .7) o.material = lemari;
    });
    // dinding keramik di belakang meja
    const keramik = mat(T, tex(T, 256, 256, (q, w, h) => { q.fillStyle = '#e7e2d6'; q.fillRect(0, 0, w, h); for (let y = 0, r = 0; y < h; y += 32, r++) for (let x = -(r % 2) * 32; x < w; x += 64) { q.fillStyle = (x + y * 3) % 5 === 0 ? '#2a9d8f' : ['#fdfbf5', '#f4efe2'][(r + (x > 0 ? x / 64 : 0)) % 2 | 0]; q.fillRect(x + 2, y + 2, 60, 28); } }), { roughness: .25, bumpScale: .3 });
    add(T, g, boxG(T, .04, .8, 1.18), keramik, .39, 1.3, 0);
    // rak kayu berisi stoples dan bumbu
    add(T, g, boxG(T, .2, .04, 1.12), lemari, .28, 1.74, 0);
    const kaca = new T.MeshStandardMaterial({ color: 0xdbeafe, transparent: true, opacity: .45, roughness: .1 });
    [['#b45309', -.42], ['#65a30d', -.22], ['#dc2626', -.02], ['#eab308', .18]].forEach(([c, z]) => {
      add(T, g, new T.CylinderGeometry(.055, .055, .11, 14), new T.MeshStandardMaterial({ color: c, roughness: .7 }), .28, 1.815, z);
      add(T, g, new T.CylinderGeometry(.064, .064, .15, 14), kaca, .28, 1.835, z);
      add(T, g, new T.CylinderGeometry(.05, .05, .025, 14), lemari, .28, 1.925, z);
    });
    for (let i = 0; i < 3; i++) add(T, g, new T.CylinderGeometry(.09 - i * .006, .07, .018, 20), new T.MeshStandardMaterial({ color: [0xf8fafc, 0x93c5fd, 0xf8fafc][i], roughness: .2 }), .27, 1.77 + i * .022, .42);
    // gantungan spatula, sendok sayur, wajan
    const baja = new T.MeshStandardMaterial({ color: 0xb8c4d4, metalness: .9, roughness: .25 });
    add(T, g, boxG(T, .02, .02, .7), baja, .355, 1.56, -.1);
    for (const [z, kind] of [[-.38, 0], [-.22, 1], [-.06, 0]]) { add(T, g, boxG(T, .012, .26, .014), baja, .34, 1.42, z); add(T, g, kind ? new T.SphereGeometry(.035, 12, 8) : boxG(T, .012, .08, .07), baja, .34, 1.27, z); }
    const wajan = add(T, g, new T.CylinderGeometry(.13, .1, .035, 24), new T.MeshStandardMaterial({ color: 0x1f2937, metalness: .7, roughness: .4 }), .33, 1.3, .22); wajan.rotation.z = Math.PI / 2;
    add(T, g, boxG(T, .02, .18, .03), lemari, .33, 1.48, .22);
    // talenan dan sayur
    add(T, g, boxG(T, .26, .025, .2), mat(T, tex(T, 128, 128, kayu('#d9a86c', '#8a5a2b'))), -.12, .915, .25);
    [['#dc2626', -.17, .22], ['#f97316', -.08, .29], ['#16a34a', -.05, .2]].forEach(([c, x, z]) => add(T, g, new T.SphereGeometry(.036, 12, 10), new T.MeshStandardMaterial({ color: c, roughness: .5 }), x, .962, z));
  }
  return { bed, kitchen };
})();
