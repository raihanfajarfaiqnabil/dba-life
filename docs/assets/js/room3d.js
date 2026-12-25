/* ---------- Simulator Kamar 3D (Three.js) + Fallback 2D Otomatis ---------- */
const Room3D = (() => {
  let active = false, loading = false, failed = false;
  let renderer, scene, cam, raf, container;
  let state = 'sit', stateT = 0, walkTarget = null;
  let charG, headG, torsoM, armL, armR, legL, legR, handCup, handPhone, deskCup, screenMat, winMat, sunLight, lampLight, wallBackM, wallLeftM, floorM, serverLeds = [], catG, zzzGroup, steamGroup;
  let props = {}, ray, mouse, clickables = [], stepAcc = 0;
  // Gerak, kamera, sensor, dan aksi
  let upperG, elbL, elbR, kneeL, kneeR, handItem, itemKind = '', tableItems = {};
  let camMode = 'bebas', seated = true, job = null, last = 0, sway = { yaw: 0, pitch: 0 }, sensorOn = false, base = null;
  const input = { x: 0, y: 0 }, keys = new Set();
  const CHAIR = { x: 0.85, z: -1.18 };
  const BLOCKS = [[-3.55, -1.75, -0.65, 2.15], [-0.6, 2.3, -2.7, -0.8], [2.5, 3.5, -2.55, -1.75], [2.85, 3.6, -0.75, 0.15], [-1.9, -1.05, -2.7, -2.0]];
  // stand = tempat karakter berdiri, look = arah hadap, dur = lama animasi
  const SPOTS = {
    laptop: { stand: [0.85, -0.55], look: [0.85, -2], label: '💻 Duduk & buka laptop', act: 'laptop' },
    coffee: { stand: [2.5, -0.3], look: [3.2, -0.3], label: '☕ Ambil kopi', act: 'coffee', dur: 4.2 },
    eat:    { stand: [2.55, 0.15], look: [3.2, -0.1], label: '🥪 Makan roti', act: 'eat', dur: 4.6 },
    water:  { stand: [2.55, -0.7], look: [3.2, -0.55], label: '💧 Minum air', act: 'water', dur: 3.8 },
    read:   { stand: [-1.45, -1.5], look: [-1.45, -2.35], label: '📖 Ambil buku', act: 'read', dur: 5 },
    petCat: { stand: [0.25, 1.6], look: [0.25, 1.05], label: '🐈 Elus kucing', act: 'petCat', dur: 2.6, need: 'cat' },
    plant:  { stand: [-0.75, -1.85], look: [-0.95, -2.55], label: '🪴 Siram tanaman', act: 'plant', dur: 3, need: 'plant' },
    sleep:  { stand: [-1.45, 0.75], look: [-2.65, 0.75], label: '🛏️ Tidur', act: 'sleep' },
    outside:{ stand: [-3.2, -1.9], look: [-3.8, -1.9], label: '🚪 Keluar rumah', act: 'outside' }
  };
  let yaw = 0.62, pitch = 0.44, dist = 8.4, dragging = false, dragMoved = false, px = 0, py = 0;

  const WALLS = { navy: [0x1e293b, 0x172033], cream: [0x474238, 0x3a352c], sage: [0x1c3631, 0x152925], cyber: [0x1b1035, 0x120a24], loft: [0x3d2b24, 0x2f201b] };
  const FLOORS = { oak: 0x6b4c35, walnut: 0x3e2719, slate: 0x334155, marble: 0x64748b };

  const canWebGL = () => {
    try {
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
      const c = document.createElement('canvas');
      return !!(window.WebGLRenderingContext && (c.getContext('webgl') || c.getContext('experimental-webgl')));
    } catch { return false; }
  };

  function mat(color, opts = {}) {
    return new THREE.MeshStandardMaterial({ color, roughness: opts.rough ?? 0.65, metalness: opts.metal ?? 0.08, ...opts });
  }
  function box(w, h, d, m, x = 0, y = 0, z = 0) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    mesh.position.set(x, y, z); mesh.castShadow = true; mesh.receiveShadow = true;
    return mesh;
  }
  function cyl(rt, rb, h, m, x = 0, y = 0, z = 0, seg = 14) {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m);
    mesh.position.set(x, y, z); mesh.castShadow = true; mesh.receiveShadow = true;
    return mesh;
  }

  function buildScene() {
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b1120);
    cam = new THREE.PerspectiveCamera(40, 1, 0.1, 60);
    ray = new THREE.Raycaster();
    mouse = new THREE.Vector2();

    // Pencahayaan
    scene.add(new THREE.AmbientLight(0xcbd5e1, 0.58));
    sunLight = new THREE.DirectionalLight(0xfff4e0, 0.92);
    sunLight.position.set(5, 9, 6);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(1024, 1024);
    sunLight.shadow.camera.near = 1; sunLight.shadow.camera.far = 25;
    sunLight.shadow.camera.left = -6; sunLight.shadow.camera.right = 6;
    sunLight.shadow.camera.top = 6; sunLight.shadow.camera.bottom = -6;
    scene.add(sunLight);

    const fill = new THREE.PointLight(0x38bdf8, 0.35, 12);
    fill.position.set(-3, 3.5, 2);
    scene.add(fill);

    // Lantai & dinding (bisa dimodifikasi warnanya di menu Dekorasi)
    floorM = mat(FLOORS.oak, { rough: 0.8 });
    const floor = box(7.6, 0.2, 6.6, floorM, 0, -0.1, 0);
    floor.userData.floor = true;
    scene.add(floor);
    const rug = box(3.4, 0.03, 2.4, mat(0x1e293b, { rough: 0.95 }), 0.2, 0.015, 0.6);
    rug.userData.floor = true;
    scene.add(rug);

    wallBackM = mat(WALLS.navy[0], { rough: 0.9 });
    wallLeftM = mat(WALLS.navy[1], { rough: 0.9 });
    scene.add(box(7.6, 3.8, 0.18, wallBackM, 0, 1.8, -3.3));
    scene.add(box(0.18, 3.8, 6.6, wallLeftM, -3.8, 1.8, 0));

    // Pintu keluar ke Perumahan di dinding kiri depan
    const doorG = new THREE.Group();
    doorG.add(box(0.12, 2.25, 1.05, mat(0x7c4a26, { rough: 0.7 }), 0, 1.125, 0));
    doorG.add(new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 10), mat(0xfbbf24, { metal: 0.8 }))).position.set(0.09, 1.05, 0.35);
    doorG.position.set(-3.68, 0, -1.9);
    doorG.traverse(o => { if (o.isMesh) o.userData.act = 'outside'; });
    scene.add(doorG); clickables.push(doorG);

    // Jendela di dinding belakang kiri
    winMat = new THREE.MeshBasicMaterial({ color: 0x7dd3fc });
    scene.add(box(1.9, 1.45, 0.08, mat(0xe2e8f0), -1.8, 2.25, -3.19));
    scene.add(box(1.72, 1.27, 0.1, winMat, -1.8, 2.25, -3.18));
    scene.add(box(0.06, 1.3, 0.12, mat(0xcbd5e1), -1.8, 2.25, -3.16));
    scene.add(box(1.76, 0.06, 0.12, mat(0xcbd5e1), -1.8, 2.25, -3.16));

    // Poster dinding "KEEP CALM & BACKUP"
    scene.add(box(1.2, 0.85, 0.05, mat(0x0f172a), 0.55, 2.35, -3.19));
    scene.add(box(1.06, 0.72, 0.06, mat(0x0284c7, { emissive: 0x0369a1, emissiveIntensity: 0.35 }), 0.55, 2.35, -3.18));

    // Rak buku
    scene.add(box(1.4, 0.08, 0.32, mat(0x8b5e3c), 2.3, 2.3, -3.05));
    [[0xf87171, 0.14, 0.38, 1.8], [0x38bdf8, 0.12, 0.44, 1.96], [0xfbbf24, 0.16, 0.34, 2.13], [0x34d399, 0.13, 0.41, 2.3], [0xa78bfa, 0.15, 0.36, 2.48]]
      .forEach(([c, w, h, x]) => scene.add(box(w, h, 0.24, mat(c), x, 2.34 + h / 2, -3.05)));

    // Kasur di sisi kiri (klik untuk tidur)
    const bedG = new THREE.Group();
    bedG.add(box(1.75, 0.38, 2.7, mat(0x475569), 0, 0.19, 0));
    bedG.add(box(1.65, 0.22, 2.58, mat(0xf1f5f9), 0, 0.49, 0));
    bedG.add(box(1.68, 0.18, 1.75, mat(0x2563eb, { rough: 0.85 }), 0, 0.56, 0.42));
    bedG.add(box(1.1, 0.16, 0.5, mat(0xffffff), 0, 0.66, -0.95));
    bedG.add(box(1.78, 0.9, 0.14, mat(0x334155), 0, 0.45, -1.35));
    bedG.position.set(-2.65, 0, 0.75);
    bedG.traverse(o => { if (o.isMesh) o.userData.act = 'sleep'; });
    scene.add(bedG); clickables.push(bedG);

    // Meja kerja di kanan-tengah
    const deskG = new THREE.Group();
    deskG.add(box(2.7, 0.1, 1.15, mat(0xb7793f, { rough: 0.6 }), 0, 0.95, 0));
    [[-1.2, -0.45], [1.2, -0.45], [-1.2, 0.45], [1.2, 0.45]].forEach(([x, z]) => deskG.add(box(0.1, 0.95, 0.1, mat(0x334155, { metal: 0.4 }), x, 0.475, z)));
    deskG.position.set(0.85, 0, -2.0);
    scene.add(deskG);

    // Kursi kerja
    const chairG = new THREE.Group();
    chairG.add(box(0.74, 0.1, 0.72, mat(0x334155), 0, 0.56, 0));
    chairG.add(box(0.74, 0.85, 0.1, mat(0x1e293b), 0, 1.0, 0.34));
    chairG.add(cyl(0.06, 0.06, 0.52, mat(0x64748b, { metal: 0.6 }), 0, 0.28, 0));
    chairG.add(cyl(0.38, 0.38, 0.06, mat(0x475569, { metal: 0.5 }), 0, 0.03, 0, 5));
    chairG.position.set(0.85, 0, -1.15);
    scene.add(chairG);

    // Laptop (klik untuk buka OS)
    const lapG = new THREE.Group();
    lapG.add(box(0.88, 0.04, 0.58, mat(0x94a3b8, { metal: 0.5, rough: 0.3 }), 0, 0.02, 0));
    const lid = new THREE.Group();
    lid.position.set(0, 0.04, -0.28); lid.rotation.x = -0.22;
    lid.add(box(0.88, 0.56, 0.03, mat(0x64748b, { metal: 0.5 }), 0, 0.28, 0));
    screenMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    lid.add(box(0.8, 0.48, 0.01, screenMat, 0, 0.28, 0.02));
    lapG.add(lid);
    lapG.position.set(0.85, 1.0, -2.02);
    lapG.traverse(o => { if (o.isMesh) o.userData.act = 'laptop'; });
    scene.add(lapG); clickables.push(lapG);

    // Cangkir kopi di meja (klik untuk minum)
    deskCup = new THREE.Group();
    deskCup.add(cyl(0.085, 0.075, 0.18, mat(0xffffff), 0, 0.09, 0));
    deskCup.add(cyl(0.07, 0.07, 0.02, mat(0x3b1f0e), 0, 0.175, 0));
    deskCup.position.set(1.58, 1.0, -1.82);
    deskCup.traverse(o => { if (o.isMesh) o.userData.act = 'coffee'; });
    scene.add(deskCup); clickables.push(deskCup);

    // Uap kopi
    steamGroup = new THREE.Group();
    for (let i = 0; i < 4; i++) {
      const s = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.45 }));
      s.position.set((i - 1.5) * 0.03, i * 0.12, 0);
      steamGroup.add(s);
    }
    steamGroup.position.copy(deskCup.position).add(new THREE.Vector3(0, 0.2, 0));
    scene.add(steamGroup);

    // Karakter 3D artikulasi
    charG = new THREE.Group();
    torsoM = mat(AVATARS[P.avatar] || AVATARS.sky, { rough: 0.7 });
    const skinM = mat(0xf2c29b, { rough: 0.75 });
    const hairM = mat(0x231712, { rough: 0.85 });
    const pantsM = mat(0x1e293b, { rough: 0.85 });

    charG.rotation.order = 'YXZ';
    upperG = new THREE.Group(); upperG.position.y = 0.72; charG.add(upperG);
    upperG.add(box(0.54, 0.68, 0.3, torsoM, 0, 0.33, 0));
    headG = new THREE.Group(); headG.position.set(0, 0.86, 0);
    headG.add(new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 16), skinM));
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.255, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), hairM);
    hair.position.set(0, 0.03, 0.01); hair.rotation.x = 0.3; headG.add(hair);
    const eyeM = new THREE.MeshBasicMaterial({ color: 0x111827 });
    headG.add(box(0.045, 0.045, 0.03, eyeM, -0.08, 0.01, -0.23));
    headG.add(box(0.045, 0.045, 0.03, eyeM, 0.08, 0.01, -0.23));
    headG.add(box(0.1, 0.02, 0.02, new THREE.MeshBasicMaterial({ color: 0x9f1239 }), 0, -0.09, -0.225));
    upperG.add(headG);

    const arm = x => {
      const sh = new THREE.Group(); sh.position.set(x, 0.6, 0);
      sh.add(box(0.14, 0.28, 0.14, torsoM, 0, -0.12, 0));
      const el = new THREE.Group(); el.position.y = -0.26;
      el.add(box(0.11, 0.24, 0.11, skinM, 0, -0.11, 0));
      el.add(new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), skinM)).position.set(0, -0.25, 0);
      sh.add(el); upperG.add(sh); return [sh, el];
    };
    [armL, elbL] = arm(-0.34); [armR, elbR] = arm(0.34);
    handCup = new THREE.Group();
    handCup.add(cyl(0.075, 0.065, 0.16, mat(0xffffff), 0, 0, 0));
    handCup.add(cyl(0.06, 0.06, 0.02, mat(0x3b1f0e), 0, 0.075, 0));
    handCup.position.set(0, -0.27, -0.09); handCup.visible = false; elbR.add(handCup);
    handPhone = new THREE.Group();
    handPhone.add(box(0.11, 0.2, 0.02, mat(0x0f172a, { metal: 0.6 }), 0, 0, 0));
    handPhone.add(box(0.09, 0.17, 0.024, new THREE.MeshBasicMaterial({ color: 0x38bdf8 }), 0, 0, 0));
    handPhone.position.set(-0.03, -0.3, -0.08); handPhone.visible = false; elbR.add(handPhone);
    const bread = () => box(0.2, 0.08, 0.14, mat(0xd9a05b));
    const glass = () => cyl(0.065, 0.055, 0.18, mat(0x7dd3fc, { transparent: true, opacity: 0.75 }));
    const book = () => { const g = new THREE.Group(); g.add(box(0.3, 0.04, 0.22, mat(0xdc2626)), box(0.27, 0.02, 0.2, mat(0xffffff), 0, 0.03, 0)); return g; };
    const can = () => { const g = new THREE.Group(); g.add(cyl(0.09, 0.09, 0.16, mat(0x22c55e)), box(0.03, 0.03, 0.2, mat(0x22c55e), 0, 0.02, -0.14)); return g; };
    handItem = { eat: bread(), water: glass(), read: book(), plant: can() };
    for (const m of Object.values(handItem)) { m.position.set(0, -0.28, -0.09); m.visible = false; elbR.add(m); }

    const leg = x => {
      const hip = new THREE.Group(); hip.position.set(x, 0.72, 0);
      hip.add(box(0.19, 0.36, 0.19, pantsM, 0, -0.17, 0));
      const kn = new THREE.Group(); kn.position.y = -0.35;
      kn.add(box(0.16, 0.34, 0.16, pantsM, 0, -0.16, 0), box(0.18, 0.09, 0.28, mat(0xf8fafc), 0, -0.33, -0.05));
      hip.add(kn); charG.add(hip); return [hip, kn];
    };
    [legL, kneeL] = leg(-0.14); [legR, kneeR] = leg(0.14);
    charG.position.set(CHAIR.x, -0.02, CHAIR.z);
    scene.add(charG);

    // Meja camilan (kopi, roti, air) dan meja buku
    const snack = new THREE.Group();
    snack.add(box(0.7, 0.08, 0.95, mat(0x8b5e3c), 0, 0.82, 0), box(0.1, 0.8, 0.1, mat(0x334155), 0, 0.4, 0), box(0.5, 0.05, 0.6, mat(0x334155), 0, 0.03, 0));
    tableItems.water = glass(); tableItems.water.position.set(0, 0.95, -0.28);
    tableItems.eat = bread(); tableItems.eat.position.set(0, 0.9, 0.2);
    snack.add(box(0.34, 0.02, 0.3, mat(0xffffff), 0, 0.87, 0.2), tableItems.water, tableItems.eat, cyl(0.08, 0.07, 0.17, mat(0xf87171), 0, 0.95, 0));
    snack.position.set(3.2, 0, -0.3); scene.add(snack);
    const stand = new THREE.Group();
    stand.add(box(0.75, 0.08, 0.5, mat(0x8b5e3c), 0, 0.75, 0), box(0.1, 0.72, 0.1, mat(0x334155), 0, 0.37, 0));
    tableItems.read = book(); tableItems.read.position.set(0, 0.82, 0); stand.add(tableItems.read);
    stand.position.set(-1.48, 0, -2.35); scene.add(stand);
    for (const [g, k] of [[snack, 'eat'], [stand, 'read']]) { g.traverse(o => { if (o.isMesh) o.userData.spot = k; }); clickables.push(g); }
    tableItems.water.userData.spot = 'water';

    // Zzz saat tidur
    zzzGroup = new THREE.Group();
    for (let i = 0; i < 3; i++) {
      const s = new THREE.Mesh(new THREE.OctahedronGeometry(0.09 + i * 0.025), new THREE.MeshBasicMaterial({ color: 0x93c5fd }));
      s.position.set(i * 0.2, i * 0.3, 0);
      zzzGroup.add(s);
    }
    zzzGroup.position.set(-2.5, 1.25, 0.1);
    zzzGroup.visible = false;
    scene.add(zzzGroup);

    // Item toko & perlengkapan (bisa dipakai/lepas & diklik!)
    const plant = new THREE.Group();
    plant.add(cyl(0.24, 0.18, 0.38, mat(0xc2410c), 0, 0.19, 0));
    for (let i = 0; i < 5; i++) {
      const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.55, 6), mat(0x22c55e));
      leaf.position.set(Math.cos(i * 1.25) * 0.14, 0.52, Math.sin(i * 1.25) * 0.14);
      leaf.rotation.z = (i % 2 ? 0.35 : -0.35);
      plant.add(leaf);
    }
    plant.position.set(-0.95, 0, -2.55);
    scene.add(plant); props.plant = plant;

    const lamp = new THREE.Group();
    lamp.add(cyl(0.12, 0.14, 0.05, mat(0xe2e8f0), 0, 0.025, 0));
    lamp.add(cyl(0.025, 0.025, 0.5, mat(0xcbd5e1), 0, 0.27, 0));
    lamp.add(new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.2, 12), mat(0xfbbf24, { emissive: 0xf59e0b, emissiveIntensity: 0.7 }))).position.set(0.08, 0.54, 0);
    lampLight = new THREE.PointLight(0xfde68a, 0.9, 5.5);
    lampLight.position.set(0.1, 0.45, 0.1);
    lamp.add(lampLight);
    lamp.position.set(-0.1, 1.0, -2.25);
    scene.add(lamp); props.lamp = lamp;

    const mon = new THREE.Group();
    mon.add(box(0.08, 0.24, 0.08, mat(0x94a3b8), 0, 0.12, 0));
    mon.add(box(0.32, 0.03, 0.2, mat(0x94a3b8), 0, 0.015, 0));
    mon.add(box(0.95, 0.56, 0.05, mat(0x0f172a), 0, 0.48, 0));
    mon.add(box(0.87, 0.48, 0.06, new THREE.MeshBasicMaterial({ color: 0x10b981 }), 0, 0.48, 0.01));
    mon.position.set(1.72, 1.0, -2.25); mon.rotation.y = -0.38;
    scene.add(mon); props.monitor = mon;

    catG = new THREE.Group();
    const catM = mat(0xf59e0b, { rough: 0.8 });
    catG.add(box(0.46, 0.28, 0.3, catM, 0, 0.14, 0));
    catG.add(new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 12), catM)).position.set(0.24, 0.3, 0);
    catG.add(new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.12, 4), catM)).position.set(0.2, 0.47, -0.07);
    catG.add(new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.12, 4), catM)).position.set(0.2, 0.47, 0.07);
    catG.position.set(0.25, 0.03, 1.05);
    catG.traverse(o => { if (o.isMesh) o.userData.act = 'petCat'; });
    scene.add(catG); props.cat = catG;

    const esp = new THREE.Group();
    esp.add(box(0.36, 0.42, 0.3, mat(0xef4444, { metal: 0.3 }), 0, 0.21, 0));
    esp.add(box(0.28, 0.06, 0.24, mat(0x1e293b), 0, 0.03, 0.08));
    esp.position.set(2.0, 1.0, -1.78);
    esp.traverse(o => { if (o.isMesh) o.userData.act = 'coffee'; });
    scene.add(esp); props.espresso = esp;

    const srv = new THREE.Group();
    srv.add(box(0.75, 1.55, 0.65, mat(0x0f172a, { metal: 0.5 }), 0, 0.775, 0));
    serverLeds = [];
    for (let i = 0; i < 4; i++) {
      const led = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.04, 0.02), new THREE.MeshBasicMaterial({ color: i % 2 ? 0x38bdf8 : 0x34d399 }));
      led.position.set(-0.2 + i * 0.12, 1.3 - i * 0.26, 0.33);
      srv.add(led); serverLeds.push(led);
    }
    srv.position.set(2.95, 0, -2.15);
    scene.add(srv); props.server = srv;

    const rgb = box(2.7, 0.05, 0.05, new THREE.MeshBasicMaterial({ color: 0xa855f7 }), 0.85, 1.02, -2.6);
    scene.add(rgb); props.rgb = rgb;

    // 8. Gitar Akustik (klik untuk main gitar -> +8 fokus + suara gitar!)
    const gui = new THREE.Group();
    gui.add(cyl(0.22, 0.24, 0.1, mat(0xd97706), 0, 0.35, 0));
    gui.add(box(0.07, 0.65, 0.05, mat(0x451a03), 0, 0.85, 0));
    gui.position.set(2.85, 0.05, 0.75); gui.rotation.z = 0.16; gui.rotation.y = -0.5;
    gui.traverse(o => { if (o.isMesh) o.userData.act = 'playGuitar'; });
    scene.add(gui); props.guitar = gui;

    syncProps();
    updateDayNight();
  }

  function syncProps() {
    if (!scene) return;
    const eq = P.equipped || {};
    Object.entries(props).forEach(([k, g]) => { g.visible = !!P.items[k] && eq[k] !== false; });
    if (torsoM) torsoM.color.set(AVATARS[P.avatar] || AVATARS.sky);
    const cfg = P.roomCfg || {};
    const wc = WALLS[cfg.wall] || WALLS.navy;
    if (wallBackM) wallBackM.color.setHex(wc[0]);
    if (wallLeftM) wallLeftM.color.setHex(wc[1]);
    if (floorM) floorM.color.setHex(FLOORS[cfg.floor] || FLOORS.oak);
  }

  function updateDayNight() {
    if (!scene) return;
    const m = P.minutes % 1440;
    const night = m >= 1140 || m < 360, dusk = (m >= 1020 && m < 1140) || (m >= 360 && m < 450);
    winMat.color.setHex(night ? 0x0b1530 : dusk ? 0xfb923c : 0x7dd3fc);
    sunLight.intensity = night ? 0.3 : dusk ? 0.65 : 0.95;
    sunLight.color.setHex(night ? 0x93c5fd : dusk ? 0xfdba74 : 0xfff7ed);
    if (lampLight) lampLight.intensity = night ? 1.45 : 0.6;
  }

  const free = (x, z) => x > -3.45 && x < 3.45 && z > -2.85 && z < 3.0 && !BLOCKS.some(([a, b, c, d]) => x > a && x < b && z > c && z < d);
  const heading = (dx, dz) => Math.atan2(-dx, -dz);
  function getUp() { if (!seated) return; seated = false; charG.position.set(CHAIR.x - 1.0, 0, -0.6); }

  // Berjalan ke benda lalu memainkan animasinya
  function perform(kind) {
    const sp = SPOTS[kind]; if (!sp || !charG) return;
    getUp();
    job = { kind, sp, phase: 'go', t: 0 }; state = 'walk'; walkTarget = { x: sp.stand[0], z: sp.stand[1] };
  }
  function setState(next, target) {
    if (!charG) return;
    if (next === 'coffee') return perform('coffee');
    job = null; state = next; stateT = 0;
    if (target) { getUp(); walkTarget = target; }
    if (next === 'sit' || next === 'type') { seated = true; }
    if (next === 'sleep') seated = false;
  }

  const ease = (o, k, v, f = 0.18) => { o[k] += (v - o[k]) * f; };
  const turn = (to, f = 0.2) => { let d = to - charG.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); charG.rotation.y += d * f; };

  function move(dt, t) {
    let x = input.x + (keys.has('d') || keys.has('arrowright') ? 1 : 0) - (keys.has('a') || keys.has('arrowleft') ? 1 : 0);
    let y = input.y + (keys.has('w') || keys.has('arrowup') ? 1 : 0) - (keys.has('s') || keys.has('arrowdown') ? 1 : 0);
    const len = Math.hypot(x, y);
    if (len < 0.15 || state === 'sleep') return false;
    x /= Math.max(1, len); y /= Math.max(1, len);
    getUp(); job = null;
    let dx, dz;
    if (camMode === 'belakang' || camMode === 'mata') {      // kendali karakter: maju/mundur + belok
      charG.rotation.y -= x * 2.4 * dt;
      dx = -Math.sin(charG.rotation.y) * y; dz = -Math.cos(charG.rotation.y) * y;
    } else {                                                 // relatif terhadap layar
      const a = camMode === 'depan' ? 0 : yaw;
      dx = Math.cos(a) * x - Math.sin(a) * y; dz = -Math.sin(a) * x - Math.cos(a) * y;
      if (Math.hypot(dx, dz) > 0.05) turn(heading(dx, dz), 0.25);
    }
    const sp = 2.1 * dt, nx = charG.position.x + dx * sp, nz = charG.position.z + dz * sp;
    if (free(nx, charG.position.z)) charG.position.x = nx;
    if (free(charG.position.x, nz)) charG.position.z = nz;
    state = 'move';
    return true;
  }

  function walkCycle(t) {
    const sw = Math.sin(t * 9) * 0.6;
    legL.rotation.x = sw; legR.rotation.x = -sw;
    kneeL.rotation.x = -Math.max(0, -sw); kneeR.rotation.x = -Math.max(0, sw);
    armL.rotation.set(-sw * 0.7, 0, -0.06); armR.rotation.set(sw * 0.7, 0, 0.06);
    elbL.rotation.x = elbR.rotation.x = 0.25;
    charG.position.y = Math.abs(Math.sin(t * 9)) * 0.04;
    stepAcc += 0.016; if (stepAcc > 0.34) { stepAcc = 0; if (typeof beep === 'function') beep('step'); }
  }
  const relax = () => { for (const l of [legL, legR, kneeL, kneeR]) ease(l.rotation, 'x', 0); };
  function idle(t) {
    relax(); ease(charG.position, 'y', 0);
    armL.rotation.set(Math.sin(t * 1.5) * 0.03, 0, -0.08); armR.rotation.set(Math.sin(t * 1.5) * 0.03, 0, 0.08);
    elbL.rotation.x = elbR.rotation.x = 0.1;
  }
  function sitPose() {
    ease(charG.position, 'x', CHAIR.x, 0.14); ease(charG.position, 'z', CHAIR.z, 0.14); ease(charG.position, 'y', -0.02);
    turn(0);
    legL.rotation.x = legR.rotation.x = 1.5; kneeL.rotation.x = kneeR.rotation.x = -1.5;
  }

  // Animasi memakai benda: 0-0.9 dtk ambil, tengah gunakan, akhir kembalikan
  function useItem(t) {
    const { kind, sp } = job, u = job.t, end = sp.dur, holding = u > 0.55 && u < end - 0.4;
    turn(heading(sp.look[0] - sp.stand[0], sp.look[1] - sp.stand[1]));
    idle(t);
    const reach = Math.max(0, Math.sin(Math.min(1, u / 1.1) * Math.PI), Math.sin(Math.max(0, Math.min(1, (u - end + 0.9) / 0.9)) * Math.PI));
    let bend = reach * (kind === 'petCat' ? 1.1 : 0.35), rx = 0.1 + reach * 1.2, ex = 0.15, head = -reach * 0.25;
    if (holding && u > 1.1 && u < end - 0.9) {
      const sip = (Math.sin((u - 1.1) * 3.4 - Math.PI / 2) + 1) / 2;
      if (kind === 'coffee' || kind === 'water') { rx = 0.55 + sip * 0.55; ex = 1.0 + sip * 0.85; head = sip * 0.28; }
      if (kind === 'eat') { rx = 0.5 + sip * 0.5; ex = 1.1 + sip * 0.9; head = Math.sin(u * 14) * 0.05; }
      if (kind === 'read') { rx = 0.55; ex = 1.15; head = -0.38; armL.rotation.set(0.55, 0, 0.3); elbL.rotation.x = 1.15; }
      if (kind === 'plant') { rx = 0.95 + Math.sin(u * 5) * 0.1; ex = 0.3; bend = 0.3; head = -0.3; }
      if (kind === 'petCat') { rx = 1.2 + Math.sin(u * 9) * 0.25; bend = 1.1; head = -0.3; }
    }
    armR.rotation.set(rx, 0, 0.06); elbR.rotation.x = ex;
    upperG.rotation.x = -bend; headG.rotation.x = head;
    if (kind === 'petCat') { legL.rotation.x = legR.rotation.x = bend * 0.9; kneeL.rotation.x = kneeR.rotation.x = -bend * 1.6; charG.position.y = -bend * 0.22; }
    if (holding) {
      if (kind === 'coffee') { handCup.visible = true; deskCup.visible = false; }
      else if (handItem[kind]) { handItem[kind].visible = true; if (tableItems[kind]) tableItems[kind].visible = false; }
    }
    if (u >= end) { job = null; state = 'stand'; stateT = 0; }
  }

  const lens = f => { if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix(); } };
  function placeCamera() {
    const k = 0.14, aspect = cam.aspect || 1, zoom = dist / 8.4;
    const ry = charG.rotation.y, fx = -Math.sin(ry), fz = -Math.cos(ry), c = charG.position;
    let pos, look;
    if (camMode === 'belakang' || camMode === 'depan') {
      const sign = camMode === 'depan' ? 1 : -1, d = 2.7 * zoom;
      pos = new THREE.Vector3(Math.max(-3.6, Math.min(3.6, c.x + sign * fx * d)), 2.35, Math.max(-3.05, c.z + sign * fz * d));
      look = new THREE.Vector3(c.x - sign * fx * 0.4, 1.15, c.z - sign * fz * 0.4);
    } else if (camMode === 'mata') {
      const h = seated ? 1.42 : 1.6, a = ry + sway.yaw;
      pos = new THREE.Vector3(c.x + fx * 0.1, h, c.z + fz * 0.1);
      look = new THREE.Vector3(pos.x - Math.sin(a), h - 0.72 - sway.pitch, pos.z - Math.cos(a));
      lens(70); cam.position.copy(pos); cam.lookAt(look); headG.visible = false; return;
    } else {
      const d = dist * Math.max(1, 1.05 / aspect), a = yaw + sway.yaw, p = Math.max(0.15, Math.min(1.2, pitch + sway.pitch));
      pos = new THREE.Vector3(Math.sin(a) * Math.cos(p) * d, Math.sin(p) * d + 1.1, Math.cos(a) * Math.cos(p) * d);
      look = new THREE.Vector3(0, 1.0, -0.4);
    }
    headG.visible = true; lens(40);
    cam.position.lerp(pos, k * 1.4); cam.lookAt(look);
  }

  function animate(now) {
    raf = requestAnimationFrame(animate);
    if (!active || !renderer || !container?.isConnected) { last = now; return; }
    const t = now * 0.001, dt = Math.min(0.05, (now - (last || now)) / 1000); last = now; stateT += dt;

    if (screenMat) screenMat.color.setHSL(0.55 + Math.sin(t * 2) * 0.02, 0.85, 0.56 + Math.sin(t * 7) * 0.04);
    serverLeds.forEach((l, i) => { l.visible = Math.sin(t * (4 + i * 2.3)) > -0.2; });
    if (props.rgb?.visible) props.rgb.material.color.setHSL((t * 0.12) % 1, 0.85, 0.62);
    if (catG?.visible) { catG.position.y = 0.03 + Math.abs(Math.sin(t * 2.2)) * 0.03; catG.rotation.y = Math.sin(t * 0.8) * 0.25; }
    steamGroup.visible = true;
    steamGroup.children.forEach((s, i) => { const p = (t * 0.5 + i * 0.25) % 1; s.position.y = p * 0.55; s.material.opacity = (1 - p) * 0.45; });

    handCup.visible = false; handPhone.visible = false; deskCup.visible = true; zzzGroup.visible = false;
    Object.values(handItem).forEach(m => m.visible = false);
    Object.values(tableItems).forEach(m => m.visible = true);
    charG.rotation.x = charG.rotation.z = 0; headG.rotation.set(0, 0, 0); upperG.rotation.set(0, 0, 0);

    if (move(dt, t)) walkCycle(t);
    else if (state === 'move') { state = 'stand'; stateT = 0; }
    else if (state === 'walk' && walkTarget) {
      const dx = walkTarget.x - charG.position.x, dz = walkTarget.z - charG.position.z, d = Math.hypot(dx, dz);
      if (d < 0.1) {
        stateT = 0;
        if (!job) state = 'stand';
        else if (job.kind === 'laptop') { job = null; seated = true; state = 'sit'; }
        else if (job.sp.dur) { job.phase = 'use'; state = 'use'; }
        else { job = null; state = 'stand'; }
      } else {
        const step = Math.min(d, 2.4 * dt);
        charG.position.x += dx / d * step; charG.position.z += dz / d * step;
        turn(heading(dx, dz), 0.3); walkCycle(t);
      }
    } else if (state === 'use' && job) { job.t += dt; useItem(t); }
    else if (state === 'sit' || state === 'type') {
      sitPose();
      const spd = state === 'type' ? 16 : 3.5, amp = state === 'type' ? 0.16 : 0.03;
      armL.rotation.set(0.55 + Math.sin(t * spd) * amp * 0.4, 0, 0.05); armR.rotation.set(0.55 - Math.sin(t * spd) * amp * 0.4, 0, -0.05);
      elbL.rotation.x = 1.0 + Math.sin(t * spd) * amp; elbR.rotation.x = 1.0 - Math.sin(t * spd) * amp;
      headG.rotation.x = -0.12 + Math.sin(t * 1.6) * 0.04;
      if (state === 'type' && stateT > 2) state = 'sit';
    } else if (state === 'phone') {
      if (seated) sitPose(); else idle(t);
      handPhone.visible = true;
      armR.rotation.set(0.5, 0, -0.1); elbR.rotation.x = 1.6 + Math.sin(t * 2.5) * 0.04;
      headG.rotation.x = -0.3;
    } else if (state === 'stretch') {
      getUp(); relax(); ease(charG.position, 'y', 0);
      const s = Math.sin(t * 4) * 0.18;
      armL.rotation.set(0, 0, -2.85 + s); armR.rotation.set(0, 0, 2.85 + s); elbL.rotation.x = elbR.rotation.x = 0;
      upperG.rotation.z = s * 0.6;
      if (stateT > 2.8) { state = 'stand'; stateT = 0; }
    } else if (state === 'sleep') {
      charG.position.set(-2.65, 0.82, 1.35); charG.rotation.set(Math.PI / 2, Math.PI, 0);
      armL.rotation.set(0, 0, -0.15); armR.rotation.set(0, 0, 0.15); elbL.rotation.x = elbR.rotation.x = 0;
      for (const l of [legL, legR, kneeL, kneeR]) l.rotation.x = 0;
      zzzGroup.visible = true;
      zzzGroup.children.forEach((z, i) => { const p = (t * 0.55 + i * 0.33) % 1; z.position.y = p * 1.1; z.rotation.y = t * 2; });
    } else if (state === 'wave' || state === 'dance') {
      getUp(); idle(t);
      if (state === 'wave') { turn(heading(cam.position.x - charG.position.x, cam.position.z - charG.position.z)); armR.rotation.set(0, 0, 2.5 + Math.sin(t * 12) * 0.35); }
      else {
        charG.rotation.y += dt * 4; charG.position.y = Math.abs(Math.sin(t * 7)) * 0.14;
        armL.rotation.set(0, 0, -1.8 - Math.sin(t * 7)); armR.rotation.set(0, 0, 1.8 - Math.sin(t * 7)); upperG.rotation.z = Math.sin(t * 7) * 0.18;
      }
      if (stateT > 3) { state = 'stand'; stateT = 0; }
    } else {
      // diam di tempat: jangan teleport kembali ke kursi
      if (state !== 'stand') { state = 'stand'; }
      idle(t);
    }
    // bangun dari kasur: berdiri di samping tempat tidur
    if (state !== 'sleep' && !seated && charG.position.y > 0.5) charG.position.set(-1.45, 0, 0.75);

    placeCamera();
    renderer.render(scene, cam);
  }

  // Benda terdekat yang bisa dipakai
  function nearby() {
    if (!active || !charG || state === 'sleep' || state === 'use' || state === 'walk') return null;
    if (seated) return null;
    let best = null, bd = 0.95;
    for (const [k, sp] of Object.entries(SPOTS)) {
      if (sp.need && !props[sp.need]?.visible) continue;
      const d = Math.hypot(sp.stand[0] - charG.position.x, sp.stand[1] - charG.position.z);
      if (d < bd) { bd = d; best = { key: k, label: sp.label, act: sp.act }; }
    }
    return best;
  }

  /* Sensor gerak HP: miringkan untuk melihat-lihat, kocok untuk melambai */
  function onTilt(e) {
    if (e.gamma == null) return;
    const landscape = innerWidth > innerHeight;
    const g = landscape ? e.beta : e.gamma, b = landscape ? e.gamma : e.beta;
    base ||= { g, b };
    const clamp = v => Math.max(-0.6, Math.min(0.6, v));
    sway.yaw = clamp(-(g - base.g) / 60); sway.pitch = clamp((b - base.b) / 90);
  }
  let shakeAt = 0;
  function onShake(e) {
    const a = e.acceleration; if (!a || Math.hypot(a.x || 0, a.y || 0, a.z || 0) < 14 || Date.now() - shakeAt < 2500) return;
    shakeAt = Date.now(); setState('dance');
  }
  async function sensor(on) {
    sensorOn = false; base = null; sway.yaw = sway.pitch = 0;
    removeEventListener('deviceorientation', onTilt); removeEventListener('devicemotion', onShake);
    if (!on) return false;
    try {
      for (const E of [window.DeviceOrientationEvent, window.DeviceMotionEvent])
        if (E?.requestPermission && await E.requestPermission() !== 'granted') return false;
    } catch { return false; }
    if (!window.DeviceOrientationEvent) return false;
    addEventListener('deviceorientation', onTilt); addEventListener('devicemotion', onShake);
    return (sensorOn = true);
  }

  function resize() {
    if (!renderer || !container) return;
    const w = container.clientWidth || 600, h = container.clientHeight || 340;
    renderer.setSize(w, h, false);
    cam.aspect = w / h; cam.updateProjectionMatrix();
  }

  function bindInput(dom) {
    const pts = new Map(); let gap = 0;
    dom.onpointerdown = e => { pts.set(e.pointerId, [e.clientX, e.clientY]); dragging = true; dragMoved = false; gap = 0; px = e.clientX; py = e.clientY; dom.setPointerCapture(e.pointerId); };
    dom.onpointermove = e => {
      if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, [e.clientX, e.clientY]);
      if (pts.size === 2) {
        const [a, b] = [...pts.values()], g = Math.hypot(a[0] - b[0], a[1] - b[1]);
        if (gap) zoom(dist * gap / g); gap = g; dragMoved = true; return;
      }
      const dx = e.clientX - px, dy = e.clientY - py;
      if (Math.hypot(dx, dy) > 4) dragMoved = true;
      if (camMode === 'bebas') { yaw -= dx * 0.007; pitch = Math.max(0.18, Math.min(1.15, pitch + dy * 0.006)); }
      px = e.clientX; py = e.clientY;
    };
    dom.onpointercancel = e => { pts.delete(e.pointerId); dragging = false; };
    dom.onpointerup = e => {
      pts.delete(e.pointerId); dragging = false;
      if (dragMoved || pts.size) return;
      const r = dom.getBoundingClientRect();
      mouse.x = ((e.clientX - r.left) / r.width) * 2 - 1;
      mouse.y = -((e.clientY - r.top) / r.height) * 2 + 1;
      ray.setFromCamera(mouse, cam);
      for (const h of ray.intersectObjects(scene.children, true)) {
        let o = h.object, shown = true; while (o) { shown &&= o.visible; o = o.parent; }
        if (!shown) continue;
        const d = h.object.userData;
        if (d.spot) { ACT[SPOTS[d.spot].act]?.(); return; }
        if (d.act) { ACT[d.act]?.(); return; }
        if (d.floor) {
          const x = Math.max(-1.6, Math.min(2.6, h.point.x)), z = Math.max(-0.6, Math.min(2.8, h.point.z));
          if (free(x, z)) setState('walk', { x, z });
          return;
        }
      }
    };
    dom.addEventListener('wheel', e => { e.preventDefault(); zoom(dist + e.deltaY * 0.005); }, { passive: false });
  }
  const zoom = v => { dist = Math.max(4.5, Math.min(12.5, v)); };

  async function mount(el) {
    container = el;
    if (P.lite || failed || !canWebGL()) { active = false; return false; }
    if (!window.THREE) {
      if (loading) return false;
      loading = true;
      try { await loadScript('https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js'); }
      catch { failed = true; loading = false; return false; }
      loading = false;
    }
    if (!renderer) {
      try {
        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'low-power' });
        renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
        renderer.shadowMap.enabled = true;
        buildScene();
        bindInput(renderer.domElement);
        addEventListener('resize', resize);
      } catch { failed = true; return false; }
    }
    if (!el.contains(renderer.domElement)) el.append(renderer.domElement);
    renderer.domElement.className = 'c3d';
    active = true; resize(); syncProps(); updateDayNight();
    if (!raf) raf = requestAnimationFrame(animate);
    return true;
  }

  function unmount() { active = false; if (renderer?.domElement?.parentNode) renderer.domElement.remove(); }

  return {
    mount, unmount, syncProps, updateDayNight, setState, perform, nearby, sensor,
    isActive: () => active, state: () => job?.kind || state,
    stick(x, y) { input.x = x; input.y = y; },
    key(k, down) { down ? keys.add(k) : keys.delete(k); },
    release() { keys.clear(); input.x = input.y = 0; },
    zoomBy: f => zoom(dist * f),
    cycleCamera() { const m = ['bebas', 'belakang', 'depan', 'mata']; camMode = m[(m.indexOf(camMode) + 1) % m.length]; return camMode; },
    position: () => charG && { x: charG.position.x, z: charG.position.z, seated }
  };
})();
