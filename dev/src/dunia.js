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
  map.setAttribute('aria-label', 'Peta');
  document.body.append(map);
  const ROOM = [-4.5, 6.5, -3.5, 4.5];
  const PLACES = [[0.25, -2.4, 'Laptop'], [-3.4, 1.65, 'Kasur'], [-4.0, -0.55, 'Lemari'], [-4.2, -1.9, 'Pintu'], [5.6, 0.3, 'Dapur']];
  const NAMES = { home: 'Rumah', cafe: 'Kafe', office: 'Kantor', mall: 'Mall', wisata: 'Wisata', pond: 'Kolam' };
  function draw() {
    const g = map.getContext('2d'), W = map.width, H = map.height;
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
    const X = x => 10 + (x - box[0]) / (box[1] - box[0]) * (W - 20), Y = z => 28 + (z - box[2]) / (box[3] - box[2]) * (H - 38);
    g.clearRect(0, 0, W, H);
    g.fillStyle = 'rgba(8,14,28,.72)'; g.beginPath(); g.roundRect(0, 0, W, H, 22); g.fill();
    g.font = 'bold 18px system-ui,sans-serif'; g.fillStyle = '#7dd3fc'; g.textAlign = 'left'; g.fillText(title, 14, 21);
    g.strokeStyle = 'rgba(148,163,184,.6)'; g.lineWidth = 2; g.strokeRect(10, 28, W - 20, H - 38);
    g.font = '15px system-ui,sans-serif'; g.textAlign = 'center';
    for (const [x, z, n] of places) { g.fillStyle = '#facc15'; g.beginPath(); g.arc(X(x), Y(z), 4.5, 0, 7); g.fill(); g.fillStyle = '#e2e8f0'; g.fillText(n, Math.max(30, Math.min(W - 30, X(x))), Math.min(H - 6, Y(z) + 18)); }
    g.fillStyle = '#34d399'; g.strokeStyle = '#fff'; g.beginPath(); g.arc(Math.max(12, Math.min(W - 12, X(at.x))), Math.max(30, Math.min(H - 12, Y(at.z))), 7, 0, 7); g.fill(); g.stroke();
  }
  setInterval(draw, 250);

  /* Jongkok, ekspresi, dan HP */
  const EMO = [['senyum', 'Senyum'], ['kedip', 'Kedip'], ['kaget', 'Kaget'], ['cium', 'Cium jauh'], ['sedih', 'Sedih']];
  let e = 0, back = 0;
  const bar = Object.assign(document.createElement('div'), { id: 'gerakBar' });
  bar.innerHTML = '<button data-g="hp" title="HP"><i class="fa-solid fa-mobile-screen-button"></i></button><button data-g="jongkok" title="Jongkok (Z)"><i class="fa-solid fa-person-praying"></i></button><button data-g="wajah" title="Ekspresi (X)"><i class="fa-solid fa-face-smile"></i></button>';
  document.body.append(bar);
  const me = () => Room3D.actor?.();
  const act = k => {
    if (k === 'hp') return PhoneUI.toggle();
    const a = me(); if (!a) return;
    Room3D.stand?.();
    if (k === 'jongkok') { a.crouch = !a.crouch; toast(a.crouch ? 'Jongkok. Tekan lagi untuk berdiri.' : 'Berdiri.'); }
    else { const [id, n] = EMO[e++ % EMO.length]; a.emote(id, 3.5); toast('Ekspresi: ' + n); Room3D.stage(); Room3D.focus('me'); clearTimeout(back); back = setTimeout(() => Room3D.unfocus(), 3500); }
  };
  bar.querySelectorAll('button').forEach(b => b.onclick = () => act(b.dataset.g));
  addEventListener('keydown', ev => {
    if (!inRoom() || /INPUT|TEXTAREA|SELECT/.test(ev.target.tagName) || ev.ctrlKey || ev.metaKey || ev.repeat) return;
    const k = ev.key.toLowerCase(); if (k === 'z') act('jongkok'); else if (k === 'x') act('wajah');
  });
  setInterval(() => { bar.hidden = !(inRoom() || inWorld()) || !!$('#studio'); bar.querySelectorAll('[data-g=jongkok],[data-g=wajah]').forEach(b => b.hidden = inWorld()); }, 400);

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
