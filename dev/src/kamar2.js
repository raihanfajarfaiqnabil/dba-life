/* Isi kamar tambahan: bingkai foto emas, monitor kedua + CPU, layar laptop hidup, kursi kerja baru. */
window.Kamar2 = (() => {
  let T, lap, lapG2, mon, monG2, sinar, kilau = [], fans = [], last = -1;
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const texOf = c => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
  const box = (w, h, d, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
  const std = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: .6, ...o });

  /* ----- Layar laptop & monitor: desktop dengan aplikasi asli game ----- */
  const APPS = [['#ea580c', 'Email'], ['#0284c7', 'SQL'], ['#2563eb', 'Code'], ['#111827', 'Term'], ['#7c3aed', 'ERD'], ['#059669', 'Monitor'], ['#d97706', 'Backup'], ['#dc2626', 'Insiden']];
  const SQL = ['SELECT nama, stok', 'FROM produk', 'WHERE stok < 10', 'ORDER BY stok;'];
  function desktop(g, t) {
    const W = g.canvas.width, H = g.canvas.height, bg = g.createLinearGradient(0, 0, W, H); bg.addColorStop(0, '#1d4ed8'); bg.addColorStop(1, '#0b1026'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
    g.textAlign = 'center'; g.font = '700 13px system-ui';
    APPS.forEach(([c, n], i) => { const x = 16 + (i / 4 | 0) * 62, y = 16 + (i % 4) * 66; g.fillStyle = c; g.beginPath(); g.roundRect(x, y, 40, 40, 9); g.fill(); g.fillStyle = '#fff'; g.font = '800 17px system-ui'; g.fillText(n[0], x + 20, y + 27); g.font = '600 11px system-ui'; g.fillText(n, x + 20, y + 54); });
    g.textAlign = 'left'; g.fillStyle = '#0f172a'; g.beginPath(); g.roundRect(146, 22, W - 160, H - 68, 10); g.fill(); g.fillStyle = '#1e293b'; g.fillRect(146, 22, W - 160, 24);
    ['#ef4444', '#f59e0b', '#22c55e'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(W - 30 - i * 16, 34, 5, 0, 7); g.fill(); });
    g.fillStyle = '#e2e8f0'; g.font = '700 13px system-ui'; g.fillText('SQL Workbench', 156, 39);
    let n = Math.floor(t * 9) % 90;
    g.font = '600 15px monospace';
    SQL.forEach((l, i) => { const s = l.slice(0, Math.max(0, n)); n -= l.length; g.fillStyle = i ? '#e2e8f0' : '#7dd3fc'; g.fillText(s, 158, 70 + i * 20); });
    [['nama', 'stok'], ['Kopi', '4'], ['Gula', '7'], ['Teh', '9']].forEach((r, i) => { g.fillStyle = i ? (i % 2 ? '#111c33' : '#172441') : '#1d4ed8'; g.fillRect(156, 152 + i * 22, W - 180, 22); g.fillStyle = '#f8fafc'; g.fillText(r[0], 164, 168 + i * 22); g.fillText(r[1], W - 76, 168 + i * 22); });
    g.fillStyle = 'rgba(2,6,23,.8)'; g.fillRect(0, H - 30, W, 30); APPS.slice(0, 6).forEach(([c], i) => { g.fillStyle = c; g.beginPath(); g.roundRect(10 + i * 28, H - 25, 20, 20, 5); g.fill(); });
    const d = new Date(); g.fillStyle = '#e2e8f0'; g.font = '600 12px system-ui'; const m = (window.P?.minutes ?? d.getHours() * 60) % 1440; g.fillText(`${String(m / 60 | 0).padStart(2, '0')}:${String(Math.floor(m % 60)).padStart(2, '0')}`, W - 50, H - 10);
  }
  function monitoring(g, t) {
    const W = g.canvas.width, H = g.canvas.height; g.fillStyle = '#04110d'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#86efac'; g.font = '700 18px system-ui'; g.textAlign = 'left'; g.fillText('Monitor Server · produksi', 16, 28);
    [['CPU', '#38bdf8', 1.3], ['RAM', '#a78bfa', .7], ['Query/dtk', '#34d399', 2.1]].forEach(([n, c, f], k) => {
      const y = 52 + k * 66; g.fillStyle = '#0b2019'; g.fillRect(14, y, W - 28, 56); g.fillStyle = '#cbd5e1'; g.font = '600 13px system-ui'; g.fillText(n, 22, y + 17);
      g.strokeStyle = c; g.lineWidth = 3; g.beginPath();
      for (let x = 0; x <= W - 44; x += 8) { const v = .5 + .28 * Math.sin(x * .03 * f + t * f * 2 + k) + .16 * Math.sin(x * .11 + t * 3); g[x ? 'lineTo' : 'moveTo'](22 + x, y + 52 - v * 32); }
      g.stroke();
    });
  }

  /* ----- Bingkai emas ----- */
  function emas(c) {
    const g = c.getContext('2d'), W = c.width, H = c.height, gr = g.createLinearGradient(0, 0, W, H);
    ['#7a5412', '#f7e08a', '#b8860b', '#fff3b0', '#9a6b12', '#f0cf66', '#6e4a0e'].forEach((s, i) => gr.addColorStop(i / 6, s));
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 2200; i++) { g.fillStyle = i % 2 ? 'rgba(255,250,210,.28)' : 'rgba(80,50,5,.28)'; g.fillRect(Math.random() * W, Math.random() * H, 2, 2); }
    g.strokeStyle = 'rgba(90,58,6,.75)'; g.lineWidth = 3;   // ukiran sulur
    for (let x = 0; x < W; x += 32) for (const y of [16, H - 16]) { g.beginPath(); g.arc(x + 16, y, 11, 0, 4.6); g.arc(x + 16, y, 5, 4.6, 8.4); g.stroke(); }
    for (let y = 0; y < H; y += 32) for (const x of [16, W - 16]) { g.beginPath(); g.arc(x, y + 16, 11, 0, 4.6); g.arc(x, y + 16, 5, 4.6, 8.4); g.stroke(); }
    return texOf(c);
  }
  function bingkai(scene, clickables) {
    const g = new T.Group(), peta = emas(canvas(256, 320));
    const gold = new T.MeshStandardMaterial({ map: peta, bumpMap: peta, bumpScale: 3, metalness: .72, roughness: .28, emissive: 0xffd36b, emissiveMap: peta, emissiveIntensity: .22 });
    const W = 1.04, H = 1.3, b = .11;
    for (const s of [-1, 1]) { g.add(box(W, b, .09, gold, 0, s * (H - b) / 2, .02), box(b, H - b * 2, .09, gold, s * (W - b) / 2, 0, .02)); }
    for (const s of [-1, 1]) { g.add(box(W - b * 2, .025, .11, gold, 0, s * (H / 2 - b - .012), .02), box(.025, H - b * 2, .11, gold, s * (W / 2 - b - .012), 0, .02)); }
    for (const x of [-1, 1]) for (const y of [-1, 1]) {
      const pusat = new T.Vector3(x * (W - b) / 2, y * (H - b) / 2, .075);
      const bola = new T.Mesh(new T.SphereGeometry(.052, 18, 12), gold); bola.position.copy(pusat); bola.scale.z = .55;
      const cincin = new T.Mesh(new T.TorusGeometry(.066, .014, 8, 28), gold); cincin.position.copy(pusat); g.add(bola, cincin);
    }
    const foto = new T.TextureLoader().load('assets/foto_raihan.jpg'); foto.colorSpace = T.SRGBColorSpace; foto.anisotropy = 4;
    const gambar = new T.Mesh(new T.PlaneGeometry(W - b * 2 - .05, H - b * 2 - .05), new T.MeshBasicMaterial({ map: foto, toneMapped: false })); gambar.position.z = .03; g.add(gambar);
    const pk = canvas(256, 48), p = pk.getContext('2d'); p.fillStyle = '#3b2607'; p.fillRect(0, 0, 256, 48); p.strokeStyle = '#f7e08a'; p.lineWidth = 3; p.strokeRect(4, 4, 248, 40); p.fillStyle = '#ffe9a3'; p.font = '800 24px Georgia,serif'; p.textAlign = 'center'; p.fillText('RAIHAN EVERMORE', 128, 32);
    const plakat = new T.Mesh(new T.PlaneGeometry(.56, .105), new T.MeshBasicMaterial({ map: texOf(pk), toneMapped: false })); plakat.position.set(0, -H / 2 - .09, .03); g.add(plakat);
    // kilau menyapu dan bintang berkelip
    const sk = canvas(128, 16), s2 = sk.getContext('2d'), sg = s2.createLinearGradient(0, 0, 128, 0); sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(.5, 'rgba(255,248,214,.55)'); sg.addColorStop(1, 'rgba(255,255,255,0)'); s2.fillStyle = sg; s2.fillRect(0, 0, 128, 16);
    sinar = new T.Mesh(new T.PlaneGeometry(.16, H * .98), new T.MeshBasicMaterial({ map: texOf(sk), transparent: true, blending: T.AdditiveBlending, depthWrite: false })); sinar.position.z = .09; sinar.rotation.z = -.35; g.add(sinar);
    const bk = canvas(64, 64), q = bk.getContext('2d'); q.strokeStyle = '#fff6c9'; q.lineWidth = 3; q.beginPath(); q.moveTo(32, 4); q.lineTo(32, 60); q.moveTo(4, 32); q.lineTo(60, 32); q.stroke(); const rg = q.createRadialGradient(32, 32, 0, 32, 32, 16); rg.addColorStop(0, '#fff'); rg.addColorStop(1, 'rgba(255,230,140,0)'); q.fillStyle = rg; q.fillRect(0, 0, 64, 64);
    const bintang = texOf(bk); kilau = [[-.5, .62], [.52, .2], [.46, -.6], [-.53, -.25], [.05, .66]].map(([x, y]) => { const sp = new T.Sprite(new T.SpriteMaterial({ map: bintang, transparent: true, blending: T.AdditiveBlending, depthWrite: false })); sp.position.set(x, y, .13); g.add(sp); return sp; });
    const lampu = new T.PointLight(0xffd98a, .9, 2.2, 1.6); lampu.position.set(0, .8, .45); g.add(lampu);
    g.position.set(2.05, 1.9, -3.44); g.scale.setScalar(.9);
    g.traverse(o => { if (o.isMesh) o.userData.act = 'foto'; });
    scene.add(g); clickables.push(g);
  }

  /* ----- Monitor kedua dan CPU di meja ----- */
  function meja(scene, clickables) {
    const hitam = std(0x111827, { metalness: .5, roughness: .4 });
    mon = canvas(384, 256); monG2 = mon.getContext('2d'); const mt = texOf(mon); mon.tex = mt;
    const m = new T.Group();
    m.add(box(.92, .58, .035, hitam, 0, .47, 0), box(.07, .2, .04, hitam, 0, .11, -.03), box(.34, .025, .2, hitam, 0, .012, 0));
    const layar = new T.Mesh(new T.PlaneGeometry(.87, .53), new T.MeshBasicMaterial({ map: mt, toneMapped: false })); layar.position.set(0, .47, .019); m.add(layar);
    m.position.set(-.68, 1.0, -2.66); m.rotation.y = .34; m.traverse(o => { if (o.isMesh) o.userData.act = 'laptop'; }); scene.add(m); clickables.push(m);
    const pc = new T.Group(), rgb = [0x38bdf8, 0xa855f7, 0x22d3ee];
    pc.add(box(.24, .52, .46, hitam, 0, .26, 0), box(.004, .44, .38, std(0x93c5fd, { transparent: true, opacity: .18, roughness: .05 }), -.123, .27, 0));
    fans = rgb.map((c, i) => { const f = new T.Group(); f.add(new T.Mesh(new T.TorusGeometry(.055, .008, 8, 24), new T.MeshBasicMaterial({ color: c, toneMapped: false }))); for (let k = 0; k < 5; k++) { const d = box(.045, .016, .004, std(0x475569)); d.rotation.z = k * 1.2566; d.position.set(Math.cos(k * 1.2566) * .025, Math.sin(k * 1.2566) * .025, 0); f.add(d); } f.position.set(0, .12 + i * .14, .234); pc.add(f); return f; });
    pc.add(box(.02, .02, .006, new T.MeshBasicMaterial({ color: 0x22c55e }), .07, .5, .233));
    pc.position.set(1.44, 1.0, -2.6); pc.rotation.y = -.25; scene.add(pc);
    const keyb = box(.52, .025, .18, hitam, -.52, 1.012, -2.14); keyb.rotation.y = .2; scene.add(keyb);
    scene.add(box(.075, .035, .11, hitam, -.12, 1.018, -2.1));
  }

  return {
    // layar laptop: kanvas hidup sebagai pengganti cahaya polos
    layar(THREE_) { T = THREE_; lap = canvas(384, 240); lapG2 = lap.getContext('2d'); lap.tex = texOf(lap); desktop(lapG2, 6); return new T.MeshBasicMaterial({ map: lap.tex, toneMapped: false }); },
    build(THREE_, scene, clickables) { T = THREE_; last = -1; meja(scene, clickables); bingkai(scene, clickables); },
    tick(t) {
      kilau.forEach((s, i) => { const v = Math.max(0, Math.sin(t * 2.2 + i * 1.7)) ** 6; s.scale.setScalar(.02 + v * .2); });
      if (sinar) { const u = (t % 3.4) / 1.1; sinar.visible = u < 1; sinar.position.x = -.42 + u * .84; }
      fans.forEach((f, i) => f.rotation.z = -t * (7 + i));
      if (t - last < .18 && t >= last) return; last = t;
      if (lap) { desktop(lapG2, t); if (P.offDuty) { lapG2.fillStyle = '#04060a'; lapG2.fillRect(0, 0, 2048, 2048); } lap.tex.needsUpdate = true; }
      if (mon) { monitoring(monG2, t); if (P.offDuty) { monG2.fillStyle = '#04060a'; monG2.fillRect(0, 0, 2048, 2048); } mon.tex.needsUpdate = true; }
    },
    // kursi kerja ramping: sandaran tidak menutupi kepala
    kursi(THREE_, g) {
      T = THREE_;
      const kain = std(0x334155, { roughness: .9 }), tepi = std(0x0f172a, { roughness: .5 }), besi = std(0x94a3b8, { metalness: .85, roughness: .3 });
      g.add(box(.62, .09, .6, kain, 0, .53, 0), box(.64, .03, .62, tepi, 0, .48, 0));
      g.add(box(.07, .36, .05, besi, 0, .68, .33), box(.5, .46, .07, kain, 0, .98, .36), box(.52, .03, .085, tepi, 0, 1.22, .36));
      for (const s of [-1, 1]) g.add(box(.04, .2, .05, besi, s * .34, .63, .04), box(.07, .035, .34, tepi, s * .34, .745, .02));
      const tiang = new T.Mesh(new T.CylinderGeometry(.045, .055, .42, 14), besi); tiang.position.y = .27; g.add(tiang);
      for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2, kaki = box(.36, .04, .06, tepi, Math.cos(a) * .18, .07, Math.sin(a) * .18); kaki.rotation.y = -a; const roda = new T.Mesh(new T.SphereGeometry(.035, 10, 8), tepi); roda.position.set(Math.cos(a) * .35, .035, Math.sin(a) * .35); g.add(kaki, roda); }
    }
  };
})();
