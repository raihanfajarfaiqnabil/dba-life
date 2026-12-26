/* ---------- Peta mini, tombol ekspresi & jongkok, kurir paket, pengaman grafis ---------- */
(() => {
  const inWorld = () => typeof World3D !== 'undefined' && World3D.isActive();
  const inRoom = () => !inWorld() && $('#os').style.display !== 'block' && Room3D.isActive();

  /* Belanja online: barang diantar kurir ke depan pintu kamar */
  const due = () => (P.paket || []).filter(x => x.at <= Date.now());
  window.Kirim = {
    ada: () => due().length > 0,
    dipesan: id => !!(P.paket || []).find(x => x.id === id),
    order(id, name) {
      (P.paket ||= []).push({ id, name, at: Date.now() + 20000 }); save();
      toast(`${name} dipesan. Kurir sampai di depan pintu sekitar 20 detik.`);
    },
    ambil() {
      const got = due(); if (!got.length) return;
      got.forEach(x => { P.items[x.id] = 1; (P.equipped ||= {})[x.id] = true; });
      P.paket = P.paket.filter(x => !got.includes(x)); save(); beep('ok');
      Room3D.syncProps(); toast(`Paket dibuka: ${got.map(x => x.name).join(', ')} sudah dipasang.`);
      typeof QuestSys !== 'undefined' && QuestSys.complete('q8_style');
    }
  };
  ACT.paket = () => Kirim.ambil();
  let rang = 0;
  setInterval(() => {
    const n = due().length;
    if (n > rang) { window.Sfx?.door(true); beep('ok'); toast('Ting tong! Paketmu sudah di depan pintu.'); Room3D.syncProps(); }
    rang = n;
  }, 1000);

  /* Peta mini kanan atas */
  const map = Object.assign(document.createElement('canvas'), { id: 'miniMap', width: 260, height: 200 });
  map.setAttribute('aria-label', 'Peta, ketuk untuk menandai tujuan'); map.tabIndex = 0;
  document.body.append(map);
  const ROOM = [-4.5, 6.5, -3.5, 4.5];
  const PLACES = [[0.25, -2.4, 'Laptop'], [-3.4, 1.65, 'Kasur'], [-4.0, -0.55, 'Lemari'], [-4.2, -1.9, 'Pintu'], [5.6, 0.3, 'Dapur']];
  const NAMES = { home: 'Rumah', cafe: 'Kafe', office: 'Kantor', mall: 'Mall', wisata: 'Wisata', pond: 'Kolam' };
  /* Peta besar: ketuk untuk menandai tujuan */
  const big = Object.assign(document.createElement('div'), { id: 'bigMap', hidden: true });
  big.innerHTML = '<div><canvas width="780" height="600"></canvas><div class="row"><span>Ketuk peta untuk menandai tujuan.</span><button data-hapus>Hapus tanda</button><button data-tutup class="pri">Tutup</button></div></div>';
  document.body.append(big);
  const bigC = big.querySelector('canvas');
  let view = null, beacon = null;
  map.onclick = () => { big.hidden = false; draw(); };
  map.onkeydown = e => { if (e.key === 'Enter') map.onclick(); };
  big.querySelector('[data-tutup]').onclick = () => big.hidden = true;
  big.querySelector('[data-hapus]').onclick = () => { delete P.tanda; save(); draw(); };
  big.onclick = e => { if (e.target === big) big.hidden = true; };
  bigC.onclick = e => {
    if (!view) return;
    const r = bigC.getBoundingClientRect(), px = (e.clientX - r.left) / r.width * bigC.width, py = (e.clientY - r.top) / r.height * bigC.height, k = bigC.width / 260;
    const x = view.box[0] + (px / k - 10) / (260 - 20) * (view.box[1] - view.box[0]), z = view.box[2] + (py / k - 28) / (200 - 38) * (view.box[3] - view.box[2]);
    P.tanda = { at: view.id, x: Math.max(view.box[0], Math.min(view.box[1], x)), z: Math.max(view.box[2], Math.min(view.box[3], z)) };
    save(); beep('click'); draw();
  };
  // tiang cahaya di dunia 3D pada titik yang ditandai
  function pin(mark) {
    const scene = mark && (mark.at === 'world' ? World3D.ctx()?.scene : Room3D.scene?.());
    if (!scene || !window.THREE) { beacon?.parent?.remove(beacon); return; }
    if (!beacon) {
      const T = window.THREE, m = new T.MeshBasicMaterial({ color: '#fb7185', transparent: true, opacity: .5, depthWrite: false });
      beacon = new T.Group();
      const post = new T.Mesh(new T.CylinderGeometry(.05, .05, 2.2, 10), m); post.position.y = 1.1;
      const ring = new T.Mesh(new T.TorusGeometry(.34, .035, 8, 40), m); ring.rotation.x = Math.PI / 2; ring.position.y = .09;
      const tip = new T.Mesh(new T.ConeGeometry(.17, .34, 16), m); tip.rotation.x = Math.PI; tip.position.y = 2.35;
      beacon.add(post, ring, tip); beacon.traverse(o => o.raycast = () => {});
    }
    beacon.position.set(mark.x, 0, mark.z);
    if (beacon.parent !== scene) scene.add(beacon);
  }
  function draw() {
    const W = 260, H = 200;
    let at, box, places, title;
    if (inWorld()) {
      const pos = World3D.ctx()?.pos; if (!pos) return (map.hidden = true);
      at = pos; box = [-24, 24, -10, 18]; title = 'Perumahan';
      places = Object.entries(World3D.spots).filter(([k]) => NAMES[k]).map(([k, s]) => [s.x, s.z, NAMES[k]]);
      if (pos.z > 40) { title = 'Di dalam gedung'; box = [pos.x - 10, pos.x + 10, pos.z - 8, pos.z + 8]; places = []; }
    } else if (inRoom()) {
      at = Room3D.position(); if (!at) return (map.hidden = true);
      box = ROOM; places = PLACES; title = 'Kamar';
    } else return (map.hidden = true);
    map.hidden = false;
    view = { id: inWorld() ? 'world' : 'room', box };
    let mark = P.tanda?.at === view.id && !(at.z > 40) ? P.tanda : null;
    if (mark && Math.hypot(mark.x - at.x, mark.z - at.z) < (view.id === 'world' ? 1.4 : .7)) { delete P.tanda; mark = null; save(); toast('Kamu sampai di tempat yang ditandai.'); beep('ok'); }
    pin(mark);
    const X = x => 10 + (x - box[0]) / (box[1] - box[0]) * (W - 20), Y = z => 28 + (z - box[2]) / (box[3] - box[2]) * (H - 38);
    for (const cv of big.hidden ? [map] : [map, bigC]) {
      const g = cv.getContext('2d'); g.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0);
      g.clearRect(0, 0, W, H);
      g.fillStyle = 'rgba(8,14,28,.8)'; g.beginPath(); g.roundRect(0, 0, W, H, 14); g.fill();
      g.font = 'bold 15px system-ui,sans-serif'; g.fillStyle = '#7dd3fc'; g.textAlign = 'left';
      g.fillText(mark ? `${title} · tanda ${Math.round(Math.hypot(mark.x - at.x, mark.z - at.z))} m` : title, 14, 20);
      g.strokeStyle = 'rgba(148,163,184,.6)'; g.lineWidth = 1.5; g.strokeRect(10, 28, W - 20, H - 38);
      if (view.id === 'world') { g.fillStyle = 'rgba(100,116,139,.55)'; g.fillRect(10, Y(2.9), W - 20, Y(8.1) - Y(2.9)); }
      g.font = '13px system-ui,sans-serif'; g.textAlign = 'center';
      for (const [x, z, n] of places) { g.fillStyle = '#facc15'; g.beginPath(); g.arc(X(x), Y(z), 4, 0, 7); g.fill(); g.fillStyle = '#e2e8f0'; g.fillText(n, Math.max(30, Math.min(W - 30, X(x))), Math.min(H - 6, Y(z) + 16)); }
      if (mark) {
        g.strokeStyle = '#fb7185'; g.lineWidth = 2; g.setLineDash([5, 4]); g.beginPath(); g.moveTo(X(at.x), Y(at.z)); g.lineTo(X(mark.x), Y(mark.z)); g.stroke(); g.setLineDash([]);
        g.fillStyle = '#fb7185'; g.beginPath(); g.arc(X(mark.x), Y(mark.z), 6, 0, 7); g.fill();
      }
      g.fillStyle = '#34d399'; g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.arc(Math.max(12, Math.min(W - 12, X(at.x))), Math.max(30, Math.min(H - 12, Y(at.z))), 6, 0, 7); g.fill(); g.stroke();
    }
  }
  setInterval(draw, 250);

  /* Jongkok, ekspresi, dan HP */
  const EMO = [['senyum', 'Senyum'], ['kedip', 'Kedip'], ['kaget', 'Kaget'], ['cium', 'Cium jauh'], ['sedih', 'Sedih']];
  let e = 0, back = 0;
  const bar = Object.assign(document.createElement('div'), { id: 'gerakBar' });
  bar.innerHTML = '<button data-g="kamera" title="Kamera"><i class="fa-solid fa-video"></i></button><button data-g="ai" title="Asisten AI"><i class="fa-solid fa-robot"></i></button><button data-g="hp" title="HP"><i class="fa-solid fa-mobile-screen-button"></i></button><button data-g="lompat" title="Lompat atau bangun (Spasi)"><i class="fa-solid fa-arrow-up"></i></button><button data-g="pdkt" title="Akademi ngobrol dan PDKT"><i class="fa-solid fa-heart"></i></button><button data-g="bantuan" title="Bantuan"><i class="fa-solid fa-circle-question"></i></button><button data-g="jongkok" title="Jongkok (Z)"><i class="fa-solid fa-person-praying"></i></button><button data-g="wajah" title="Ekspresi (X)"><i class="fa-solid fa-face-smile"></i></button><button data-g="waktu" title="Cuaca, musim, dan waktu"><i class="fa-solid fa-cloud-sun"></i></button><button data-g="bantal" title="Lempar bantal ke Kakak (B)"><i class="fa-solid fa-cloud"></i></button><button data-g="tepok" title="Tepok jidat (J)"><i class="fa-solid fa-hand-back-fist"></i></button>';
  document.body.append(bar);
  const me = () => Room3D.actor?.();
  const act = k => {
    if (k === 'kamera') return window.Jendelan?.kamera();
    if (k === 'ai') return window.Jendelan?.ai();
    if (k === 'hp') return PhoneUI.toggle();
    if (k === 'waktu') return window.Musim?.buka();
    if (k === 'bantal') return Usil.throwPillow();
    if (k === 'tepok') return Usil.facepalm();
    if (k === 'lompat') return window.Ekspresi?.lompat();
    if (k === 'pdkt') return window.Akademi?.buka();
    if (k === 'bantuan') return window.Bantuan?.buka();
    const a = me(); if (!a) return;
    Room3D.berdiri();
    if (k === 'jongkok') { a.crouch = !a.crouch; toast(a.crouch ? 'Jongkok. Tekan lagi untuk berdiri.' : 'Berdiri.'); }
    else if (window.Benda) return window.Benda.gaya();
    else { const [id, n] = EMO[e++ % EMO.length]; a.emote(id, 3.5); toast('Ekspresi: ' + n); Room3D.stage(); Room3D.focus('me'); clearTimeout(back); back = setTimeout(() => Room3D.unfocus(), 3500); }
  };
  bar.querySelectorAll('button').forEach(b => b.onclick = () => act(b.dataset.g));
  addEventListener('keydown', ev => {
    if (!inRoom() || /INPUT|TEXTAREA|SELECT/.test(ev.target.tagName) || ev.ctrlKey || ev.metaKey || ev.repeat) return;
    const k = ev.key.toLowerCase(); if (k === 'z') act('jongkok'); else if (k === 'x') act('wajah');
  });
  setInterval(() => { bar.hidden = !(inRoom() || inWorld()) || !!$('#studio'); bar.querySelectorAll('[data-g=jongkok],[data-g=lompat],[data-g=pdkt],[data-g=wajah],[data-g=bantal],[data-g=tepok],[data-g=waktu]').forEach(b => b.hidden = inWorld()); }, 400);

  /* HP lemah ("kentang"): kalau gambar patah-patah, turunkan efek otomatis */
  let frames = 0, from = 0, low = 0;
  const meter = now => {
    requestAnimationFrame(meter);
    if (document.hidden || !inRoom()) { from = 0; return; }
    if (!from) { from = now; frames = 0; return; }
    frames++;
    if (now - from < 4000) return;
    low = frames / ((now - from) / 1000) < 22 ? low + 1 : 0; from = 0;
    if (low >= 3 && !P.gfx && Gfx3D.quality() === 'high') { Gfx3D.toggleQuality(); save(); toast('Grafis diturunkan otomatis supaya lancar. Bisa diubah di Menu.'); }
  };
  requestAnimationFrame(meter);
})();
