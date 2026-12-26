/* ---------- Latar 3D lobi & studio (semua dibuat sendiri dari bentuk dan tekstur kanvas) + lobi ---------- */
window.Scenery = (() => {
  const LIST = [['senja', 'Senja di dermaga'], ['gunung', 'Jalan desa & gunung'], ['sakura', 'Jalan sakura'], ['malam', 'Kota malam']];
  let T;
  // acak tetap, supaya pemandangan sama setiap dibuka
  let seed = 1;
  const rnd = (a = 0, b = 1) => { seed = seed * 16807 % 2147483647; return a + (seed / 2147483647) * (b - a); };
  const canvas = (w, h, draw, repeat) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
    if (repeat) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(...repeat); }
    return t;
  };
  const std = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: .85, ...o });
  const lit = (color, o = {}) => new T.MeshBasicMaterial({ color, ...o });
  const add = (g, geo, mat, x = 0, y = 0, z = 0, shadow) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); if (shadow) m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  const box = (g, w, h, d, mat, x, y, z, s) => add(g, new T.BoxGeometry(w, h, d), mat, x, y, z, s);
  const cyl = (g, a, b, h, mat, x, y, z, s, n = 16) => add(g, new T.CylinderGeometry(a, b, h, n), mat, x, y, z, s);
  const sky = stops => canvas(4, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); stops.forEach(([p, c]) => gr.addColorStop(p, c)); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  const soft = (color, size = 128) => canvas(size, size, (g, w) => { const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); gr.addColorStop(0, color); gr.addColorStop(1, color.slice(0, 7) + '00'); g.fillStyle = gr; g.fillRect(0, 0, w, w); });
  const sprite = (g, map, x, y, z, sx, sy, o = {}) => { const s = new T.Sprite(new T.SpriteMaterial({ map, transparent: true, depthWrite: false, fog: false, ...o })); s.position.set(x, y, z); s.scale.set(sx, sy, 1); g.add(s); return s; };
  function clouds(g, color, n, y) {
    const map = canvas(256, 128, c => { for (let i = 0; i < 38; i++) { const x = rnd(50, 206), yy = rnd(55, 88), r = rnd(14, 38), gr = c.createRadialGradient(x, yy, 0, x, yy, r); gr.addColorStop(0, color + 'b0'); gr.addColorStop(1, color + '00'); c.fillStyle = gr; c.fillRect(x - r, yy - r, r * 2, r * 2); } });
    for (let i = 0; i < n; i++) sprite(g, map, rnd(-30, 30), y + rnd(-1.5, 3), -55 + rnd(-3, 3), rnd(12, 22), rnd(4, 7));
  }
  function ridge(g, color, z, h, wide = 90) {
    const s = new T.Shape(); s.moveTo(-wide / 2, -3);
    for (let i = 0; i <= 40; i++) s.lineTo(-wide / 2 + wide * i / 40, h * (.55 + .25 * Math.sin(i * .5 + z) + .2 * rnd()));
    s.lineTo(wide / 2, -3);
    add(g, new T.ShapeGeometry(s), lit(color, { fog: false }), 0, 0, z);
  }
  // daun atau bunga: ribuan titik bertekstur
  function foliage(g, x, y, z, r, n, colors, size) {
    const map = soft('#ffffffff', 32), geo = new T.BufferGeometry(), pos = [], col = [], c = new T.Color();
    for (let i = 0; i < n; i++) {
      const a = rnd(0, 6.28), b = Math.acos(rnd(-1, 1)), d = r * Math.cbrt(rnd(.2, 1));
      pos.push(x + d * Math.sin(b) * Math.cos(a) * 1.25, y + d * Math.cos(b) * .75, z + d * Math.sin(b) * Math.sin(a));
      c.set(colors[Math.floor(rnd(0, colors.length))]); col.push(c.r, c.g, c.b);
    }
    geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new T.Float32BufferAttribute(col, 3));
    const p = new T.Points(geo, new T.PointsMaterial({ size: size * 3.8, map, vertexColors: true, transparent: true, alphaTest: .15 })); g.add(p); return p;
  }
  function tree(g, x, z, colors, h = 2.6) {
    const bark = std('#4b3326');
    cyl(g, .09, .16, h * .6, bark, x, h * .3, z, true);
    for (const s of [-1, 1]) { const b = cyl(g, .04, .08, h * .4, bark, x + s * .22, h * .68, z); b.rotation.z = -s * .6; }
    foliage(g, x, h, z, h * .42, 1100, colors, .13);
  }

  /* Gerobak mie ayam: badan kayu biru, etalase kaca, panci, roda, atap */
  function gerobak(three) {
    T = three; const g = new T.Group();
    const wood = std('#1f5f99', { roughness: .6 }), trim = std('#163f66'), steel = std('#c7ced8', { metalness: .85, roughness: .25 }), black = std('#15171c', { roughness: .7 });
    box(g, 1.7, .5, .72, wood, 0, .72, 0, true); box(g, 1.78, .06, .8, steel, 0, 1.0, 0, true); box(g, 1.72, .05, .74, trim, 0, .47, 0);
    for (let i = -3; i <= 3; i++) box(g, .012, .46, .012, trim, i * .23, .72, .366);
    const glass = new T.MeshStandardMaterial({ color: '#bfe3ff', transparent: true, opacity: .22, roughness: .05, metalness: .3 });
    box(g, .82, .46, .56, glass, -.4, 1.26, 0);
    for (const x of [-.81, .01]) for (const z of [-.28, .28]) box(g, .035, .48, .035, trim, x, 1.27, z);
    box(g, .86, .035, .6, trim, -.4, 1.5, 0);
    for (let i = 0; i < 26; i++) { const t = add(g, new T.TorusGeometry(.055, .012, 6, 18), std(i % 5 ? '#f2d27a' : '#e9c15c'), rnd(-.72, -.1), 1.07 + rnd(0, .09), rnd(-.18, .18)); t.rotation.set(rnd(1.2, 1.9), rnd(0, 3), 0); }
    for (let i = 0; i < 12; i++) box(g, .03, .012, .16, std('#3f8f3a'), rnd(-.7, -.15), 1.2 + rnd(0, .03), rnd(-.1, .1)).rotation.y = rnd(0, 3);
    cyl(g, .2, .18, .32, steel, .35, 1.19, -.05, true, 24); cyl(g, .21, .21, .03, steel, .35, 1.37, -.05, false, 24); add(g, new T.SphereGeometry(.03, 10, 8), black, .35, 1.41, -.05);
    for (let i = 0; i < 3; i++) cyl(g, .09, .05, .035, std('#f8fafc', { roughness: .3 }), .68, 1.05 + i * .037, .12);
    for (const [i, c] of ['#b91c1c', '#3b1d10', '#d97706'].entries()) cyl(g, .028, .032, .18, std(c, { roughness: .35 }), .52 + i * .1, 1.12, -.25);
    for (const x of [-.8, .8]) for (const z of [-.32, .32]) box(g, .045, 1.05, .045, trim, x, 1.52, z, true);
    box(g, 1.9, .07, .9, wood, 0, 2.07, 0, true); box(g, 1.96, .03, .96, steel, 0, 2.12, 0);
    const name = canvas(512, 96, c => { c.fillStyle = '#b91c1c'; c.fillRect(0, 0, 512, 96); c.fillStyle = '#fde68a'; c.font = 'bold 50px system-ui,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('MIE AYAM BAKSO', 256, 50); });
    add(g, new T.PlaneGeometry(1.6, .3), lit('#ffffff', { map: name }), 0, 1.9, .42);
    for (const z of [-.42, .42]) {
      const w = new T.Group(); w.position.set(-.45, .34, z); g.add(w);
      add(w, new T.TorusGeometry(.31, .03, 10, 36), black, 0, 0, 0, true); add(w, new T.TorusGeometry(.27, .012, 6, 36), steel);
      for (let i = 0; i < 8; i++) box(w, .54, .012, .012, steel, 0, 0, 0).rotation.z = i * Math.PI / 8;
    }
    box(g, .06, .46, .06, trim, .68, .24, .28, true); box(g, .06, .46, .06, trim, .68, .24, -.28, true);
    const h = cyl(g, .022, .022, .7, steel, 1.03, .9, 0); h.rotation.x = Math.PI / 2;
    for (const z of [-.33, .33]) box(g, .22, .035, .035, steel, .93, .9, z);
    return g;
  }

  const BUILD = {
    senja(g, out) {
      out.sky = sky([[0, '#22345f'], [.38, '#7a6f9b'], [.55, '#f3a46a'], [.62, '#ffd9a0'], [1, '#6c5a5a']]);
      out.fog = ['#c9957c', 18, 70]; out.sun = ['#ffc98a', -2.5, 2.2, -3]; out.hemi = ['#ffe2c4', '#4a3a55'];
      clouds(g, '#ffc9a3', 9, 7);
      sprite(g, soft('#fff4cfff'), -7, 2.3, -50, 5, 5); sprite(g, soft('#ffb35caa'), -7, 2.3, -51, 16, 12);
      ridge(g, '#59486b', -52, 3.2); ridge(g, '#3b3457', -45, 1.7);
      const plank = canvas(256, 256, c => { for (let i = 0; i < 8; i++) { c.fillStyle = `hsl(20 32% ${rnd(27, 37)}%)`; c.fillRect(i * 32, 0, 31, 256); c.strokeStyle = 'rgba(30,14,8,.35)'; for (let k = 0; k < 6; k++) { c.beginPath(); const x = i * 32 + rnd(3, 28); c.moveTo(x, 0); c.bezierCurveTo(x + rnd(-4, 4), 80, x + rnd(-4, 4), 170, x, 256); c.stroke(); } c.fillStyle = '#1c0f0a'; c.fillRect(i * 32 + 31, 0, 1, 256); } }, [3, 2]);
      box(g, 7, .1, 8, std('#ffffff', { map: plank, roughness: .65 }), 0, -.05, -1.5, true);
      const water = canvas(256, 256, c => { c.fillStyle = '#4d5a86'; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 700; i++) { c.fillStyle = rnd() < .5 ? 'rgba(255,190,130,.45)' : 'rgba(30,36,80,.45)'; c.fillRect(rnd(0, 256), rnd(0, 256), rnd(6, 30), 1.6); } }, [12, 12]);
      add(g, new T.PlaneGeometry(120, 60), std('#ffffff', { map: water, roughness: .25, metalness: .35 }), 0, -.45, -30).rotation.x = -Math.PI / 2;
      for (let i = 0; i < 260; i++) { const z = rnd(-42, -7), m = add(g, new T.PlaneGeometry(rnd(.2, .9), .03), lit('#ffd08a', { transparent: true, opacity: rnd(.3, .9) }), -7 * (-z / 50) + rnd(-1.4, 1.4), -.43, z); m.rotation.x = -Math.PI / 2; }
      const rail = std('#2b2029', { roughness: .5, metalness: .4 });
      for (let x = -3.4; x <= 3.41; x += .85) box(g, .07, .95, .07, rail, x, .47, -5.4, true);
      box(g, 6.9, .08, .11, rail, 0, .96, -5.4, true); for (const y of [.35, .65]) box(g, 6.9, .025, .025, rail, 0, y, -5.4);
      for (const x of [-2.6, 2.6]) { cyl(g, .05, .07, 2.6, rail, x, 1.3, -4.6, true); add(g, new T.SphereGeometry(.13, 16, 12), lit('#ffe6b0'), x, 2.7, -4.6); sprite(g, soft('#ffd58a88'), x, 2.7, -4.55, 1.1, 1.1); }
      out.tick = t => { water.offset.set(t * .006, t * .011); };
    },
    gunung(g, out) {
      out.sky = sky([[0, '#2f6fc4'], [.45, '#84bdf0'], [.62, '#dcefff'], [1, '#cfe3d0']]);
      out.fog = ['#cfe3ee', 25, 90]; out.sun = ['#fff4dc', 3, 6, 3]; out.hemi = ['#dbeeff', '#4d6b35'];
      clouds(g, '#ffffff', 10, 9);
      const cone = new T.ConeGeometry(17, 11, 72, 30, true), p = cone.attributes.position, col = [], c = new T.Color();
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), k = (y + 5.5) / 11, gully = 1 + .06 * Math.sin(a * 17) * (1 - k * .4) + .03 * Math.sin(a * 41 + y * 3);
        p.setXYZ(i, x * gully, k > .97 ? y - .5 : y, z * gully);
        c.set('#3f7350').lerp(new T.Color('#5f6f8f'), Math.min(1, k * 1.5)); c.offsetHSL(0, 0, Math.sin(a * 17) * .03 + rnd(-.015, .015)); col.push(c.r, c.g, c.b);
      }
      cone.setAttribute('color', new T.Float32BufferAttribute(col, 3)); cone.computeVertexNormals();
      add(g, cone, lit('#ffffff', { vertexColors: true, fog: false }), -3, 4.4, -55);
      ridge(g, '#40704a', -40, 2);
      const grass = canvas(256, 256, x => { x.fillStyle = '#5b8f37'; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 2500; i++) { x.fillStyle = `hsl(${rnd(75, 110)} 55% ${rnd(25, 52)}%)`; x.fillRect(rnd(0, 256), rnd(0, 256), 2, rnd(3, 8)); } }, [30, 30]);
      add(g, new T.PlaneGeometry(120, 80), std('#ffffff', { map: grass }), 0, -.02, -35, true).rotation.x = -Math.PI / 2;
      const asphalt = canvas(128, 512, x => { x.fillStyle = '#3a3d44'; x.fillRect(0, 0, 128, 512); for (let i = 0; i < 3000; i++) { x.fillStyle = rnd() < .5 ? '#4a4e57' : '#2c2f35'; x.fillRect(rnd(0, 128), rnd(0, 512), 2, 2); } x.fillStyle = '#f4f4f5'; x.fillRect(61, 60, 6, 200); x.fillRect(5, 0, 3, 512); x.fillRect(120, 0, 3, 512); }, [1, 14]);
      add(g, new T.PlaneGeometry(3, 56), std('#ffffff', { map: asphalt, roughness: .75 }), 0, 0, -24, true).rotation.x = -Math.PI / 2;
      // rumpun padi
      const blade = new T.ConeGeometry(.025, .32, 4), rice = new T.InstancedMesh(blade, std('#8fbc3f'), 2400), o = new T.Object3D();
      for (let i = 0; i < 2400; i++) { const s = i % 2 ? 1 : -1; o.position.set(s * rnd(1.8, 11), .13, rnd(-22, 1)); o.rotation.set(rnd(-.3, .3), rnd(0, 3), rnd(-.3, .3)); o.scale.setScalar(rnd(.6, 1.2)); o.updateMatrix(); rice.setMatrixAt(i, o.matrix); }
      g.add(rice);
      for (const [x, z] of [[-5.5, -17], [6.5, -22]]) { box(g, 2.6, 1.3, 1.8, std('#f1e8d8'), x, .65, z, true); const roof = add(g, new T.ConeGeometry(2.1, 1, 4), std('#b4472f'), x, 1.8, z, true); roof.rotation.y = Math.PI / 4; box(g, .5, .9, .05, std('#6b4327'), x - .4, .45, z + .92); box(g, .55, .45, .05, std('#2c4a66', { roughness: .2 }), x + .6, .75, z + .92); }
      for (const [x, z] of [[-3.6, -9], [4.4, -12], [-7, -25], [3.2, -28]]) tree(g, x, z, ['#2f6b2c', '#3f8a35', '#5aa33f'], rnd(2.4, 3.2));
      for (const x of [2.1]) for (let z = -4; z > -30; z -= 8) { cyl(g, .05, .07, 4, std('#5b4a3a'), x, 2, z); box(g, .7, .05, .05, std('#5b4a3a'), x, 3.8, z); }
    },
    sakura(g, out) {
      out.sky = sky([[0, '#5f9fe0'], [.5, '#b9dcfa'], [.65, '#fdebf0'], [1, '#d9c6c6']]);
      out.fog = ['#e9dbe4', 14, 55]; out.sun = ['#fff1e0', -3, 5, 3]; out.hemi = ['#fff0f6', '#6a5560'];
      clouds(g, '#ffffff', 7, 9);
      const brick = canvas(256, 256, c => { c.fillStyle = '#6d4a44'; c.fillRect(0, 0, 256, 256); for (let r = 0; r < 16; r++) for (let k = -1; k < 8; k++) { c.fillStyle = `hsl(${rnd(8, 18)} 30% ${rnd(44, 58)}%)`; c.fillRect(k * 36 + (r % 2 ? 18 : 0), r * 16, 34, 14); } }, [3, 24]);
      add(g, new T.PlaneGeometry(4, 44), std('#ffffff', { map: brick }), 0, 0, -18, true).rotation.x = -Math.PI / 2;
      box(g, .5, .02, 44, std('#d9b83f'), -.9, .005, -18, true);
      box(g, 9, .06, 44, std('#565b66'), -6.6, -.05, -18, true);
      box(g, 8, .06, 44, std('#6f8a55'), 6, -.05, -18, true);
      for (let z = -2.5; z > -34; z -= 4.2) {
        tree(g, 2.8 + rnd(-.3, .3), z - rnd(0, 1), ['#ffd1e0', '#ffb7cf', '#fff0f5', '#f79ab8'], rnd(2.7, 3.4));
        if (z < -5) tree(g, -2.9, z - 2, ['#ffd1e0', '#ffc2d6', '#fff0f5'], rnd(2.6, 3.1));
        foliage(g, 2.6, .3, z - 2, .45, 260, ['#4f8a3a', '#6aa84a'], .09);
      }
      for (let z = -1; z > -30; z -= 1.1) { cyl(g, .045, .045, .75, std('#e0a526'), -2.05, .37, z, true); box(g, .035, .05, 1.1, std('#e0a526'), -2.05, .66, z - .55); }
      const glass = canvas(128, 256, c => { c.fillStyle = '#e8eef5'; c.fillRect(0, 0, 128, 256); for (let y = 8; y < 256; y += 24) for (let x = 8; x < 120; x += 28) { c.fillStyle = rnd() < .5 ? '#7aa6cf' : '#4f7ba8'; c.fillRect(x, y, 22, 15); } });
      for (const [x, z, h] of [[-13, -30, 13], [-8, -38, 17], [10, -34, 12], [15, -26, 9], [3, -48, 16]]) box(g, 4.5, h, 3, std('#ffffff', { map: glass }), x, h / 2, z);
      const petals = foliage(g, 0, 2.2, -5, 3.6, 220, ['#ffc2d6', '#ffe0ea'], .07);
      out.tick = t => { const p = petals.geometry.attributes.position; for (let i = 0; i < p.count; i++) { let y = p.getY(i) - .006; if (y < 0) y = 4; p.setY(i, y); p.setX(i, p.getX(i) + Math.sin(t + i) * .002); } p.needsUpdate = true; };
    },
    malam(g, out) {
      out.sky = sky([[0, '#050a1f'], [.45, '#16224d'], [.6, '#4a3a6b'], [1, '#10142a']]);
      out.fog = ['#171a38', 20, 75]; out.sun = ['#9fc0ff', 2, 4, 3]; out.hemi = ['#8ea8e8', '#2a2038'];
      for (let i = 0; i < 90; i++) sprite(g, soft('#ffffffff', 32), rnd(-35, 35), rnd(6, 20), -58, .12, .12);
      sprite(g, soft('#eef3ffff'), 9, 10, -55, 2.4, 2.4);
      const win = () => canvas(128, 256, c => { c.fillStyle = '#0d1330'; c.fillRect(0, 0, 128, 256); for (let y = 6; y < 256; y += 14) for (let x = 6; x < 122; x += 15) { c.fillStyle = rnd() < .42 ? (rnd() < .7 ? '#ffd27a' : '#9fd8ff') : '#1a2347'; c.fillRect(x, y, 9, 8); } });
      const maps = [win(), win(), win()];
      for (let i = 0; i < 17; i++) { const h = rnd(4, 14), x = -28 + i * 3.4 + rnd(-.8, .8); box(g, rnd(2, 3), h, 2, lit('#ffffff', { map: maps[i % 3] }), x, h / 2 - .5, rnd(-46, -34)); }
      const paving = canvas(128, 128, c => { for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { c.fillStyle = `hsl(225 12% ${rnd(26, 34)}%)`; c.fillRect(x * 32, y * 32, 31, 31); } }, [6, 6]);
      box(g, 9, .1, 9, std('#ffffff', { map: paving, roughness: .4, metalness: .2 }), 0, -.05, -2, true);
      add(g, new T.PlaneGeometry(90, 28), std('#101a3c', { roughness: .12, metalness: .7 }), 0, -.4, -20).rotation.x = -Math.PI / 2;
      for (let i = 0; i < 150; i++) add(g, new T.PlaneGeometry(.06, rnd(.3, 1.6)), lit(['#ffd27a', '#9fd8ff', '#ff8fc7'][i % 3], { transparent: true, opacity: rnd(.2, .65) }), rnd(-18, 18), -.38, rnd(-30, -9)).rotation.x = -Math.PI / 2;
      for (const [x, z] of [[-3.3, -5.5], [-5.5, -8], [5, -7.5]]) {
        cyl(g, .08, .14, 4, std('#5a4636'), x, 2, z, true, 10);
        for (let i = 0; i < 9; i++) { const leaf = add(g, new T.ConeGeometry(.2, 1.7, 3), std('#1f6b45'), x, 4, z); const a = i / 9 * 6.28; leaf.position.x += Math.cos(a) * .7; leaf.position.z += Math.sin(a) * .7; leaf.rotation.set(Math.sin(a) * 1.9, 0, -Math.cos(a) * 1.9); leaf.scale.z = .15; }
        sprite(g, soft('#ffd58a66'), x, .7, z, 1.6, 1.6);
      }
      const cart = gerobak(T); cart.position.set(2.1, 0, -3.6); cart.rotation.y = -.35; g.add(cart);
      sprite(g, soft('#ffd58a55'), 2.1, 1.7, -3, 2.2, 1.6);
    }
  };

  function build(three, key) {
    T = three; seed = 7 + LIST.findIndex(l => l[0] === key) * 101;
    const g = new T.Group(), out = { group: g, key: BUILD[key] ? key : 'senja' };
    BUILD[out.key](g, out);
    return out;
  }
  function dispose(s) {
    s?.group.traverse(o => { o.geometry?.dispose(); for (const m of [].concat(o.material || [])) { m.map?.dispose(); m.dispose(); } });
    s?.sky.dispose(); s?.group.parent?.remove(s.group);
  }
  return { LIST, build, dispose, gerobak };
})();

/* ---------- Lobi: karaktermu berdiri di latar 3D pilihanmu ---------- */
window.Lobby = (() => {
  const show = () => window.Studio?.set(Human.myLook(), () => Warga.myStyle());
  function open() {
    if ($('#lobby') || !window.Studio) return;
    const d = document.createElement('div'); d.id = 'lobby';
    d.innerHTML = `<h2>DBA LIFE</h2><div class="mut">Halo, <b>${esc(P.name)}</b> · ${esc(rank())}</div>
      <button class="pri" data-go><i class="fa-solid fa-door-open"></i> Masuk kamar</button>
      <button data-st><i class="fa-solid fa-shirt"></i> Ganti baju</button>
      <button data-bg><i class="fa-solid fa-mountain-sun"></i> <span></span></button>
      <button data-cerita><i class="fa-solid fa-gamepad"></i> Main prolog</button>`;
    document.body.append(d);
    const name = () => { d.querySelector('[data-bg] span').textContent = Scenery.LIST.find(l => l[0] === (P.backdrop || 'senja'))?.[1] || 'Latar'; };
    d.querySelector('[data-go]').insertAdjacentHTML('afterend', '<button data-akun><i class="fa-solid fa-cloud-arrow-up"></i> Akun &amp; simpan online</button>'); d.querySelector('[data-akun]').onclick = () => window.openAccount?.('register');
    d.querySelector('[data-go]').onclick = () => { d.remove(); Studio.close(); beep('ok'); window.Bareng?.pagi(); };
    d.querySelector('[data-st]').onclick = () => { d.hidden = true; Warga.openStyle(() => { d.hidden = false; show(); Studio.view('body'); }); };
    d.querySelector('[data-bg]').onclick = () => { Studio.nextBackdrop(); name(); };
    d.querySelector('[data-cerita]').onclick = () => window.StoryIntro?.start(() => {});
    name(); show();
  }
  return { open };
})();
