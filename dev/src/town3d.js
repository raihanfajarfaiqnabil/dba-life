/* ---------- Ruangan 3D yang bisa dimasuki (mall, kafe, kantor), bianglala, dan mengemudi ---------- */
(() => {
  const built = {};
  let cur = null, mode = null, back = null, W = null, spin = [], car = { v: 0, a: 0 };
  const money = (cost, label) => {
    if (P.money < cost) { toast(`Saldo RAIE belum cukup (Rp${cost.toLocaleString('id')})`, true); return false; }
    P.money -= cost; logRaie(-cost, label); save(); beep('ok'); return true;
  };
  const ball = (r, m, x, y, z) => { const o = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 12), m); o.position.set(x, y, z); o.castShadow = true; return o; };
  const tube = (rt, rb, h, m, x, y, z) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, 20), m); o.position.set(x, y, z); o.castShadow = true; return o; };

  /* Model kecil untuk etalase */
  function model(id) {
    const { box, mat } = W, g = new THREE.Group(), dark = mat(0x111827, 0.4, 0.5);
    if (id === 'sofa') g.add(box(1.3, 0.3, 0.6, mat(0x2563eb, 0.9), 0, 0.2, 0), box(1.3, 0.5, 0.18, mat(0x1d4ed8, 0.9), 0, 0.55, -0.22), box(0.18, 0.45, 0.6, mat(0x1d4ed8, 0.9), -0.65, 0.35, 0), box(0.18, 0.45, 0.6, mat(0x1d4ed8, 0.9), 0.65, 0.35, 0));
    if (id === 'tv') g.add(box(1.2, 0.72, 0.07, dark, 0, 0.55, 0), box(1.1, 0.62, 0.02, new THREE.MeshBasicMaterial({ color: 0x38bdf8 }), 0, 0.55, 0.05, false), box(0.4, 0.06, 0.25, dark, 0, 0.03, 0));
    if (id === 'ac') g.add(box(1.15, 0.34, 0.28, mat(0xf8fafc, 0.3), 0, 0.55, 0), box(1.0, 0.05, 0.05, mat(0x64748b), 0, 0.43, 0.15), box(0.1, 0.05, 0.02, new THREE.MeshBasicMaterial({ color: 0x22c55e }), 0.4, 0.62, 0.15, false));
    if (id === 'plant') { g.add(tube(0.2, 0.15, 0.3, mat(0xc2410c), 0, 0.15, 0)); for (const [x, y, z] of [[0, 0.65, 0], [-0.16, 0.5, 0.05], [0.16, 0.52, -0.04]]) g.add(ball(0.2, mat(0x16a34a, 0.9), x, y, z)); }
    if (id === 'espresso') g.add(box(0.55, 0.6, 0.45, mat(0xdc2626, 0.3, 0.5), 0, 0.3, 0), box(0.45, 0.14, 0.05, dark, 0, 0.45, 0.24), tube(0.09, 0.07, 0.14, mat(0xf8fafc), 0, 0.08, 0.3));
    if (id === 'gamingchair') g.add(box(0.55, 0.1, 0.5, dark, 0, 0.45, 0), box(0.55, 0.75, 0.1, mat(0xdc2626, 0.6), 0, 0.85, -0.22), tube(0.05, 0.05, 0.35, dark, 0, 0.23, 0), tube(0.3, 0.3, 0.05, dark, 0, 0.05, 0));
    if (id === 'fridge') g.add(box(0.6, 1.05, 0.55, mat(0xcbd5e1, 0.3, 0.6), 0, 0.53, 0), box(0.04, 0.4, 0.04, dark, -0.2, 0.65, 0.3));
    if (id === 'guitar') { const wood = mat(0xd97706, 0.45); const a = tube(0.28, 0.28, 0.14, wood, 0, 0.3, 0), b = tube(0.2, 0.2, 0.14, wood, 0, 0.62, 0); a.rotation.x = b.rotation.x = Math.PI / 2; g.add(a, b, box(0.08, 0.6, 0.06, mat(0x451a03), 0, 1.0, 0)); }
    return g;
  }

  function shell(id, ox, w, d, floor, wall, title, color) {
    const { box, mat, sign } = W, g = new THREE.Group(), oz = 70;
    const P2 = { id, g, ox, oz, bounds: [ox - w / 2, ox + w / 2, oz - d / 2, oz + d / 2], blocks: [], stations: [] };
    const f = box(w, 0.2, d, mat(floor, 0.45, 0.1), ox, -0.08, oz, false); f.userData.ground = true; g.add(f);
    for (let x = -w / 2 + 1.2; x < w / 2; x += 1.2) g.add(box(0.02, 0.005, d, mat(0x94a3b8), ox + x, 0.026, oz, false));
    for (let z = -d / 2 + 1.2; z < d / 2; z += 1.2) g.add(box(w, 0.005, 0.02, mat(0x94a3b8), ox, 0.026, oz + z, false));
    const wm = mat(wall, 0.85);
    g.add(box(w, 3.4, 0.2, wm, ox, 1.7, oz - d / 2 - 0.1, false), box(0.2, 3.4, d, wm, ox - w / 2 - 0.1, 1.7, oz, false), box(0.2, 3.4, d, wm, ox + w / 2 + 0.1, 1.7, oz, false), box(w, 0.25, 0.2, wm, ox, 0.12, oz + d / 2 + 0.1, false));
    g.add(sign(title, ox, 2.95, oz - d / 2 + 0.04, Math.min(7, w * 0.45), color));
    for (const x of [-w / 4, w / 4]) { const l = new THREE.PointLight(0xfff2d8, 6, 14, 1.6); l.position.set(ox + x, 3.2, oz); g.add(l, box(1.2, 0.06, 0.3, new THREE.MeshBasicMaterial({ color: 0xfff7e0 }), ox + x, 3.35, oz - d / 2 + 0.3, false)); }
    W.scene.add(g); built[id] = P2; return P2;
  }
  // titik interaksi: berdiri di (x,z) relatif pusat ruangan, benda bisa diketuk
  function station(p, x, z, label, act, obj, block) {
    const st = { x: p.ox + x, z: p.oz + z, label, act };
    p.stations.push(st);
    if (obj) { obj.traverse(o => { if (o.isMesh) o.userData.station = st; }); p.g.add(obj); }
    if (block) p.blocks.push([p.ox + block[0], p.ox + block[1], p.oz + block[2], p.oz + block[3]]);
    return st;
  }
  const person = (p, x, z, color, name, sub, gender, rot = 0) => {
    const a = W.makeAvatar(color, name, sub, 0x2b1d16, gender); a.g.position.set(p.ox + x, 0, p.oz + z); a.g.rotation.y = rot; p.g.add(a.g); W.update(a, 0.016, 0, 0, 0, 0, false, null); return a;
  };
  const exitDoor = (p, x, z) => {
    const { box, mat, sign } = W, g = new THREE.Group();
    g.add(box(1.3, 0.04, 0.7, mat(0x16a34a), p.ox + x, 0.04, p.oz + z, false), sign('KELUAR', p.ox + x, 0.6, p.oz + z + 0.2, 1.3, '#15803d'));
    station(p, x, z, 'Keluar ke jalan', leaveDoor, g);
  };

  /* Animasi duduk sambil makan/minum */
  function sit(x, z, rot, sec, label, done) {
    mode = { kind: 'sit', t: 0, sec, x, z, rot, done };
    const bowl = new THREE.Group(), { mat } = W;
    bowl.add(tube(0.14, 0.09, 0.1, mat(label === 'kopi' ? 0xf8fafc : 0xdc2626), 0, 0, 0), tube(0.12, 0.12, 0.02, mat(label === 'kopi' ? 0x5c3a21 : 0xfacc15), 0, 0.05, 0));
    bowl.position.set(x + Math.sin(rot) * 0.55, 0.82, z + Math.cos(rot) * 0.55); W.scene.add(bowl); mode.prop = bowl;
    W.teleport(x, z, rot);
  }
  const table = (p, x, z) => {
    const { mat } = W, g = new THREE.Group();
    g.add(tube(0.55, 0.55, 0.06, mat(0xfef3c7, 0.5), p.ox + x, 0.72, p.oz + z), tube(0.06, 0.06, 0.7, mat(0x475569), p.ox + x, 0.36, p.oz + z), tube(0.25, 0.25, 0.45, mat(0xf97316), p.ox + x - 0.85, 0.23, p.oz + z));
    p.blocks.push([p.ox + x - 0.5, p.ox + x + 0.5, p.oz + z - 0.5, p.oz + z + 0.5]); return g;
  };

  function buildMall() {
    const p = shell('mall', 0, 22, 13, 0x9aa8bb, 0xcbd5e1, 'DBA TOWN SQUARE', '#b91c1c'), { box, mat, sign } = W;
    // Furnitur: etalase 3D yang berputar
    ['sofa', 'tv', 'ac', 'plant', 'espresso', 'gamingchair', 'fridge', 'guitar'].forEach((id, i) => {
      const item = SHOP.find(s => s[0] === id), x = -9.6 + (i % 4) * 2.1, z = i < 4 ? -4.6 : -1.4;
      const g = new THREE.Group(), m = model(id);
      m.position.set(p.ox + x, 0.55, p.oz + z); spin.push(m);
      g.add(tube(0.75, 0.82, 0.5, mat(0x334155, 0.4), p.ox + x, 0.25, p.oz + z), m, sign(`Rp${item[2].toLocaleString('id')}`, p.ox + x, 0.3, p.oz + z + 0.84, 1.25, '#0f172a'));
      station(p, x, z + 1.35, `${P.items[id] ? 'Sudah punya' : 'Beli'} ${item[1]}`, function () {
        if (P.items[id]) return toast(`${item[1]} sudah ada di kamarmu.`);
        if (!money(item[2], `Beli ${item[1]}`)) return;
        P.items[id] = 1; (P.equipped ||= {})[id] = true; save(); this.label = `Sudah punya ${item[1]}`; m.userData.pop = 2; toast(`${item[1]} dibeli dan sudah dipasang di kamar.`); QuestSys.complete('q8_style');
      }, g, [x - 0.8, x + 0.8, z - 0.8, z + 0.8]);
    });
    // Butik: manekin warna baju
    Object.entries(AVATARS).forEach(([k, hex], i) => {
      const x = -1.2 + i * 1.3, g = new THREE.Group();
      g.add(tube(0.3, 0.36, 0.1, mat(0x0f172a), p.ox + x, 0.05, p.oz - 5.4), tube(0.03, 0.03, 0.7, mat(0x94a3b8), p.ox + x, 0.45, p.oz - 5.4), box(0.55, 0.65, 0.3, mat(hex, 0.8), p.ox + x, 1.12, p.oz - 5.4), ball(0.2, mat(0xe7d3bd), p.ox + x, 1.68, p.oz - 5.4));
      station(p, x, -4.3, 'Coba warna baju ini', () => { P.avatar = k; save(); W.meAv.tm.color.set(hex); beep('ok'); toast('Baju baru dipakai!'); QuestSys.complete('q8_style'); }, g, [x - 0.4, x + 0.4, -5.8, -5.0]);
    });
    // Salon rambut
    const salon = new THREE.Group(), colors = ['#231712', '#4a2c1d', '#c27824', '#1e3a8a', '#e11d48', '#e2e8f0'];
    salon.add(box(0.7, 0.45, 0.7, mat(0xbe185d), p.ox + 5.9, 0.25, p.oz - 5.2), box(0.7, 0.8, 0.14, mat(0xbe185d), p.ox + 5.9, 0.85, p.oz - 5.55), box(0.9, 1.2, 0.05, mat(0xbae6fd, 0.05, 0.9), p.ox + 7.0, 1.5, p.oz - 6.45, false), sign('SALON', p.ox + 6.2, 2.25, p.oz - 6.44, 1.8, '#be185d'));
    station(p, 5.9, -4.3, 'Salon: ganti warna rambut', () => { P.hairColor = colors[(colors.indexOf(P.hairColor) + 1) % colors.length]; save(); W.meAv.hm.color.set(P.hairColor); beep('click'); }, salon, [5.5, 6.3, -5.7, -4.8]);
    // Food court
    const stall = new THREE.Group();
    stall.add(box(2.6, 1.0, 0.7, mat(0xf97316, 0.7), p.ox + 8.8, 0.5, p.oz - 2.6), box(2.9, 0.12, 1.1, mat(0xdc2626), p.ox + 8.8, 2.3, p.oz - 2.6), sign('MIE AYAM', p.ox + 8.8, 2.65, p.oz - 2.05, 2.4, '#dc2626'), tube(0.22, 0.2, 0.3, mat(0x94a3b8, 0.2, 0.8), p.ox + 8.2, 1.15, p.oz - 2.6));
    station(p, 8.8, -1.6, 'Pesan mie ayam (Rp15.000)', () => { if (money(15000, 'Mie ayam food court')) sit(p.ox + 6.65, p.oz + 0.8, Math.PI / 2, 6, 'mie', () => { tick(12, 10, 6, 45); save(); toast('Kenyang!'); }); }, stall, [7.5, 10.1, -3.2, -2.1]);
    person(p, 8.8, -3.3, '#f59e0b', 'Pak Kumis', 'Mie ayam', 'male');
    p.g.add(table(p, 7.5, 0.8), table(p, 9.3, 2.6));
    // Dealer mobil
    const dealer = new THREE.Group(), cx = p.ox - 7.5, cz = p.oz + 3.4, paint = mat(0xdc2626, 0.2, 0.7);
    dealer.add(tube(1.9, 1.9, 0.12, mat(0x1e293b, 0.3, 0.6), cx, 0.06, cz));
    const show = new THREE.Group(); show.position.set(cx, 0.1, cz);
    show.add(box(1.3, 0.4, 2.3, paint, 0, 0.45, 0), box(1.2, 0.4, 1.2, paint, 0, 0.83, -0.1), box(1.24, 0.26, 1.05, mat(0x93c5fd, 0.1, 0.8), 0, 0.86, -0.1));
    for (const x of [-0.68, 0.68]) for (const z of [-0.75, 0.75]) { const w = tube(0.27, 0.27, 0.16, mat(0x111827), x, 0.27, z); w.rotation.z = Math.PI / 2; show.add(w); }
    spin.push(show); dealer.add(show, sign('DEALER · Rp1.500.000', cx, 0.35, cz + 2.05, 2.6, '#0f172a'));
    station(p, -5.3, 3.4, 'Beli mobil', () => buyHome('car', 'Mobil', 1500000, 'Mobil terparkir di samping rumah. Dekati lalu tekan Naik mobil.'), dealer, [-9.3, -5.9, 1.6, 5.2]);
    // Maket properti
    const house = (x, label, key, cost, floors) => {
      const g = new THREE.Group(), hx = p.ox + x, hz = p.oz + 4.3, m = new THREE.Group(); m.position.set(hx, 0.8, hz);
      m.add(box(0.8, 0.45, 0.6, mat(0xf8fafc), 0, 0.23, 0), box(0.9, 0.12, 0.7, mat(0x0284c7), 0, 0.52, 0));
      if (floors) m.add(box(0.6, 0.35, 0.5, mat(0xfef3c7), 0, 0.76, 0), box(0.7, 0.1, 0.6, mat(0x0284c7), 0, 0.98, 0));
      else for (let i = -3; i <= 3; i++) m.add(box(0.04, 0.2, 0.04, mat(0xffffff), i * 0.17, 0.1, 0.55));
      spin.push(m); g.add(box(1.3, 0.8, 1.0, mat(0x334155), hx, 0.4, hz), m, sign(label, hx, 0.45, hz + 0.54, 1.25, '#0369a1'));
      station(p, x, 3.0, `Beli ${label.toLowerCase()} (Rp${cost.toLocaleString('id')})`, () => buyHome(key, label, cost, 'Lihat hasilnya di rumahmu.'), g, [x - 0.7, x + 0.7, 3.75, 4.85]);
    };
    house(-2.4, 'Halaman', 'yard', 300000, false); house(0, 'Lantai dua', 'floor2', 2500000, true);
    exitDoor(p, 3.4, 5.6);
    person(p, 2.2, -1.6, '#0ea5e9', 'Mbak Sinta', 'Pramuniaga', 'female');
    return p;
  }
  function buyHome(key, label, cost, msg) {
    P.home ||= {};
    if (P.home[key]) return toast(`${label} sudah kamu miliki.`);
    if (!money(cost, label)) return;
    P.home[key] = 1; save(); World3D.syncHome(); toast(msg);
  }

  function buildCafe() {
    const p = shell('cafe', 40, 14, 11, 0x8b6b4a, 0x5c3d28, 'KAFE DBA', '#92400e'), { box, mat } = W;
    const bar = new THREE.Group();
    bar.add(box(5, 1.05, 0.8, mat(0x3f2a1a, 0.6), p.ox - 2, 0.52, p.oz - 3.4), box(5.2, 0.1, 0.95, mat(0xe7e5e4, 0.3), p.ox - 2, 1.1, p.oz - 3.4), box(0.9, 0.55, 0.5, mat(0xdc2626, 0.3, 0.6), p.ox - 3.6, 1.42, p.oz - 3.4));
    for (let i = 0; i < 8; i++) bar.add(tube(0.08, 0.06, 0.16, mat(0xf8fafc), p.ox - 2 + i * 0.25, 1.23, p.oz - 3.35));
    station(p, -2, -2.3, 'Pesan kopi (Rp12.000)', () => { if (money(12000, 'Kopi Kafe DBA')) sit(p.ox - 0.85, p.oz + 0.8, -Math.PI / 2, 6, 'kopi', () => { tick(10, 30, 15, 3); save(); toast('Segar! Energi bertambah.'); }); }, bar, [-4.6, 0.6, -3.9, -2.9]);
    person(p, -2, -4.3, '#065f46', 'Barista Dito', 'Kopi', 'male');
    p.g.add(table(p, -1.6, 0.8), table(p, 3.4, -1), table(p, 2.4, 2.6), table(p, -4.6, 2.4));
    const friend = person(p, 4.6, -1, '#e11d48', 'Nadia', 'Teman', 'female', -Math.PI / 2);
    station(p, 4.6, 0, 'Ajak teman jalan bareng', () => World3D.openCafe(), friend.g);
    exitDoor(p, 0.8, 4.6);
    return p;
  }

  function buildOffice() {
    const p = shell('office', -40, 14, 11, 0x334155, 0x1e293b, 'KANTOR & SERVER', '#0369a1'), { box, mat } = W;
    const leds = [];
    for (let i = 0; i < 5; i++) {
      const x = -5.4 + i * 1.5, g = new THREE.Group();
      g.add(box(1.0, 2.2, 0.7, mat(0x0b0f17, 0.3, 0.7), p.ox + x, 1.1, p.oz - 4.6));
      for (let j = 0; j < 8; j++) { const l = box(0.62, 0.06, 0.03, new THREE.MeshBasicMaterial({ color: j % 3 ? 0x22c55e : 0x38bdf8 }), p.ox + x, 0.35 + j * 0.23, p.oz - 4.23, false); leds.push(l); g.add(l); }
      station(p, x, -3.4, 'Periksa server ini', () => {
        mode = { kind: 'scan', t: 0, sec: 3, leds: leds.slice(i * 8, i * 8 + 8), x: p.ox + x, z: p.oz - 3.4, rot: Math.PI, done: () => {
          if (P.srvDay !== P.day) { P.srvDay = P.day; P.srvSeen = {}; }
          if (!P.srvSeen[i]) { P.srvSeen[i] = 1; P.xp += 10; save(); toast('Server sehat. +10 XP'); } else toast('Server ini sudah diperiksa hari ini.');
        } };
      }, g, [x - 0.55, x + 0.55, -5, -4.2]);
    }
    spin.push({ userData: { leds } });
    const desk = new THREE.Group();
    desk.add(box(2.2, 0.1, 1.0, mat(0x92673f), p.ox + 4, 0.76, p.oz - 1), box(0.1, 0.72, 0.9, mat(0x1f2937), p.ox + 3, 0.38, p.oz - 1), box(0.1, 0.72, 0.9, mat(0x1f2937), p.ox + 5, 0.38, p.oz - 1), box(0.8, 0.5, 0.05, mat(0x0f172a), p.ox + 4, 1.2, p.oz - 1.2), box(0.72, 0.42, 0.02, new THREE.MeshBasicMaterial({ color: 0x38bdf8 }), p.ox + 4, 1.2, p.oz - 1.16, false));
    station(p, 4, 0.1, 'Absen shift & tantangan SQL', () => World3D.openOffice(), desk, [2.9, 5.1, -1.6, -0.4]);
    person(p, -4, 1.5, '#059669', 'Pak Dimas', 'IT Lead', 'male', Math.PI / 2);
    exitDoor(p, 0, 4.6);
    return p;
  }

  const BUILD = { mall: buildMall, cafe: buildCafe, office: buildOffice };
  const DOOR = { mall: [20, 0.6], cafe: [-8.5, 8.2], office: [8.5, -0.3] };
  async function go(id) {
    if (!World3D.isActive()) await World3D.enter();
    W = World3D.ctx(); if (!W.scene) return;
    end();
    const p = built[id] || BUILD[id](); cur = id;
    W.setPlace(p); W.teleport(p.ox, p.oz + p.bounds[3] - p.oz - 2.2, Math.PI);
    back ||= W.view(0, 0.78, matchMedia('(max-width: 700px)').matches ? 13 : 10);
    if (id === 'cafe') QuestSys.complete('q6_cafe');
    if (id === 'office') QuestSys.complete('q7_office');
    beep('door');
    toast('Jalan mendekati benda, lalu tekan tombol biru atau ketuk bendanya.');
  }
  function leaveDoor() {
    const [x, z] = DOOR[cur] || [0, 2.4];
    end(); cur = null; W.setPlace(null); W.teleport(x, z); if (back) { W.view(...back); back = null; } beep('door');
  }
  function end() {
    if (!mode) return;
    if (mode.prop) W.scene.remove(mode.prop);
    mode = null; W.meG.visible = true; W.meAv.pose = null;
  }

  async function ride() {
    W = World3D.ctx();
    if (!money(25000, 'Tiket bianglala')) return;
    mode = { kind: 'ride', t: 0, sec: 16, done: () => { tick(10, 6, 30, -4); save(); toast('Pemandangan dari atas bikin segar!'); } };
    W.meG.visible = false; toast('Bianglala naik. Nikmati pemandangannya.');
  }
  function drive() {
    W = World3D.ctx(); const c = W.home()?.getObjectByName('mycar'); if (!c) return;
    mode = { kind: 'drive', t: 0, sec: 1e9, c }; car = { v: 0, a: c.rotation.y || Math.PI / 2 };
    if (c.position.z < 2) c.position.set(c.position.x, 0, 4.4);
    W.meG.visible = false; toast('WASD atau analog untuk mengemudi. Tekan tombol biru untuk turun.');
  }
  function getOut() {
    const c = mode.c; end();
    W.teleport(c.position.x, c.position.z + 1.6);
  }

  window.Town = {
    go, ride,
    locked: () => !!mode,
    use(st) { if (!cur || mode) return; if (Math.hypot(W.pos.x - st.x, W.pos.z - st.z) > 2.6) { W.teleport(st.x, st.z, Math.PI); } st.act(); },
    near(pos) {
      if (mode?.kind === 'drive') return { key: 'out', label: 'Turun dari mobil', act: getOut };
      if (mode) return null;
      if (cur) {
        let best = null, bd = 1.5;
        built[cur].stations.forEach((st, i) => { const d = Math.hypot(st.x - pos.x, st.z - pos.z); if (d < bd) { bd = d; best = { key: cur + i + st.label, label: st.label, act: () => st.act() }; } });
        return best;
      }
      const c = World3D.ctx().home()?.getObjectByName('mycar');
      return c && Math.hypot(c.position.x - pos.x, c.position.z - pos.z) < 2.6 ? { key: 'car', label: 'Naik mobil', act: drive } : null;
    },
    tick(dt, t) {
      if (!W) return;
      for (const m of spin) {
        if (m.userData.leds) { m.userData.leds.forEach((l, i) => { l.visible = mode?.leds?.includes(l) ? Math.sin(t * 30 + i) > 0 : Math.sin(t * (2 + i % 5) + i) > -0.6; }); continue; }
        m.rotation.y += dt * (m.userData.pop > 0 ? 12 : 0.6);
        if (m.userData.pop > 0) { m.userData.pop -= dt; m.scale.setScalar(1 + Math.sin(m.userData.pop * 8) * 0.12); } else m.scale.setScalar(1);
      }
      if (!mode) return;
      mode.t += dt;
      const av = W.meAv, cam = W.cam;
      av.pose = mode.kind === 'sit' ? 'sit' : mode.kind === 'scan' ? 'talk' : null;
      if (mode.kind === 'sit') {
        W.teleport(mode.x, mode.z, mode.rot);
        av.hipsG.position.y = 0.5; av.lL.rotation.x = av.lR.rotation.x = -1.5; av.kneeL.rotation.x = av.kneeR.rotation.x = 1.5;
        av.aR.rotation.x = -0.7 - Math.max(0, Math.sin(mode.t * 4)) * 0.5; av.elbR.rotation.x = -1.2 - Math.max(0, Math.sin(mode.t * 4)) * 0.6; av.aL.rotation.x = -0.5; av.elbL.rotation.x = -0.9;
      } else if (mode.kind === 'scan') {
        W.teleport(mode.x, mode.z, mode.rot);
        av.aR.rotation.x = -1.3 + Math.sin(mode.t * 9) * 0.2; av.elbR.rotation.x = -0.4;
      } else if (mode.kind === 'ride') {
        const a = -Math.PI / 2 + (mode.t / mode.sec) * Math.PI * 2;
        cam.position.set(-20 + Math.cos(a) * 3.1, 5.0 + Math.sin(a) * 3.1, -1.6); cam.lookAt(2, 1.2, 7);
      } else if (mode.kind === 'drive') {
        const k = W.keys, c = mode.c;
        const gas = (k.KeyW ? 1 : 0) - (k.KeyS ? 1 : 0) + W.wInput.y, steer = (k.KeyD ? 1 : 0) - (k.KeyA ? 1 : 0) + W.wInput.x;
        car.v += (Math.max(-1, Math.min(1, gas)) * 9 - car.v) * Math.min(1, dt * 2);
        car.a -= Math.max(-1, Math.min(1, steer)) * dt * 2 * Math.max(-1, Math.min(1, car.v / 3));
        const pos = { x: c.position.x + Math.sin(car.a) * car.v * dt, z: c.position.z + Math.cos(car.a) * car.v * dt };
        const want = { ...pos }; W.collide(pos, 1.15);
        if (Math.hypot(pos.x - want.x, pos.z - want.z) > 0.02) car.v *= 0.4;
        c.position.set(pos.x, 0, pos.z); c.rotation.y = car.a; W.teleport(pos.x, pos.z, car.a);
        cam.position.lerp(new THREE.Vector3(pos.x - Math.sin(car.a) * 7, 4, pos.z - Math.cos(car.a) * 7), Math.min(1, dt * 3)); cam.lookAt(pos.x, 1, pos.z);
      }
      if (mode.t >= mode.sec) { const done = mode.done; end(); done?.(); }
    },
    leave() { if (!W) return; end(); if (cur) { cur = null; W.setPlace(null); if (back) { W.view(...back); back = null; } } }
  };
})();
