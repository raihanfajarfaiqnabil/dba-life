/* ---------- Simulator Kamar 3D (Three.js) + Fallback 2D Otomatis ---------- */
const Room3D = (() => {
  let active = false, loading = false, failed = false;
  let renderer, scene, cam, raf, container;
  let state = 'sit', stateT = 0, walkTarget = null;
  let charG, headG, torsoM, armL, armR, legL, legR, handCup, handPhone, deskCup, screenMat, winMat, sunLight, lampLight, wallBackM, wallLeftM, floorM, serverLeds = [], catG, zzzGroup, steamGroup;
  let props = {}, ray, mouse, clickables = [], stepAcc = 0;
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

    charG.add(box(0.54, 0.68, 0.3, torsoM, 0, 1.05, 0));

    headG = new THREE.Group(); headG.position.set(0, 1.58, 0);
    headG.add(new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 16), skinM));
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.255, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.58), hairM);
    hair.position.y = 0.03; headG.add(hair);
    const eyeM = new THREE.MeshBasicMaterial({ color: 0x111827 });
    headG.add(box(0.045, 0.045, 0.03, eyeM, -0.08, 0.01, -0.22));
    headG.add(box(0.045, 0.045, 0.03, eyeM, 0.08, 0.01, -0.22));
    charG.add(headG);

    armL = new THREE.Group(); armL.position.set(-0.34, 1.32, 0);
    armL.add(box(0.14, 0.52, 0.14, torsoM, 0, -0.22, 0));
    armL.add(new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), skinM)).position.set(0, -0.5, 0);
    charG.add(armL);

    armR = new THREE.Group(); armR.position.set(0.34, 1.32, 0);
    armR.add(box(0.14, 0.52, 0.14, torsoM, 0, -0.22, 0));
    armR.add(new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), skinM)).position.set(0, -0.5, 0);
    // Cangkir kopi di tangan kanan
    handCup = new THREE.Group();
    handCup.add(cyl(0.075, 0.065, 0.16, mat(0xffffff), 0, 0, 0));
    handCup.add(cyl(0.06, 0.06, 0.02, mat(0x3b1f0e), 0, 0.075, 0));
    handCup.position.set(0, -0.52, -0.1);
    handCup.visible = false;
    armR.add(handCup);
    // Smartphone 3D di tangan kanan (muncul saat Ambil HP!)
    handPhone = new THREE.Group();
    handPhone.add(box(0.11, 0.2, 0.02, mat(0x0f172a, { metal: 0.6 }), 0, 0, 0));
    handPhone.add(box(0.09, 0.17, 0.024, new THREE.MeshBasicMaterial({ color: 0x38bdf8 }), 0, 0, 0));
    handPhone.position.set(-0.04, -0.52, -0.1);
    handPhone.visible = false;
    armR.add(handPhone);
    charG.add(armR);

    legL = new THREE.Group(); legL.position.set(-0.14, 0.72, 0);
    legL.add(box(0.18, 0.68, 0.18, pantsM, 0, -0.34, 0));
    charG.add(legL);

    legR = new THREE.Group(); legR.position.set(0.14, 0.72, 0);
    legR.add(box(0.18, 0.68, 0.18, pantsM, 0, -0.34, 0));
    charG.add(legR);

    charG.position.set(0.85, 0.12, -1.18);
    scene.add(charG);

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

  function setState(next, target) {
    state = next; stateT = 0;
    if (target) walkTarget = target;
  }

  function animate(now) {
    raf = requestAnimationFrame(animate);
    if (!active || !renderer || !container?.isConnected) return;
    const t = now * 0.001;
    stateT += 0.016;

    cam.position.set(Math.sin(yaw) * Math.cos(pitch) * dist, Math.sin(pitch) * dist + 1.1, Math.cos(yaw) * Math.cos(pitch) * dist);
    cam.lookAt(0, 1.0, -0.5);

    if (screenMat) screenMat.color.setHSL(0.55 + Math.sin(t * 2) * 0.02, 0.85, 0.56 + Math.sin(t * 7) * 0.04);
    serverLeds.forEach((l, i) => { l.visible = Math.sin(t * (4 + i * 2.3)) > -0.2; });
    if (props.rgb?.visible) props.rgb.material.color.setHSL((t * 0.12) % 1, 0.85, 0.62);
    if (catG?.visible) { catG.position.y = 0.03 + Math.abs(Math.sin(t * 2.2)) * 0.03; catG.rotation.y = Math.sin(t * 0.8) * 0.25; }
    if (steamGroup) {
      steamGroup.visible = deskCup.visible;
      steamGroup.children.forEach((s, i) => { const p = (t * 0.5 + i * 0.25) % 1; s.position.y = p * 0.55; s.material.opacity = (1 - p) * 0.45; });
    }

    handCup.visible = false; handPhone.visible = false; deskCup.visible = true; zzzGroup.visible = false;
    charG.rotation.set(0, 0, 0);
    headG.rotation.set(0, 0, 0);

    if (state === 'sit' || state === 'type') {
      charG.position.lerp(new THREE.Vector3(0.85, 0.12, -1.18), 0.14);
      legL.rotation.x = -1.45; legR.rotation.x = -1.45;
      const spd = state === 'type' ? 16 : 3.5, amp = state === 'type' ? 0.16 : 0.04;
      armL.rotation.set(-1.15 + Math.sin(t * spd) * amp, 0, 0.08);
      armR.rotation.set(-1.15 - Math.sin(t * spd) * amp, 0, -0.08);
      headG.rotation.x = 0.12 + Math.sin(t * 1.6) * 0.04;
      if (state === 'type' && stateT > 2) state = 'sit';
    } else if (state === 'phone') {
      charG.position.lerp(new THREE.Vector3(0.85, 0.12, -1.18), 0.14);
      legL.rotation.x = -1.45; legR.rotation.x = -1.45;
      handPhone.visible = true;
      armR.rotation.set(-1.75 + Math.sin(t * 2.5) * 0.05, 0.15, -0.28);
      armL.rotation.set(-0.9, 0, 0.12);
      headG.rotation.set(0.18, -0.15, 0);
    } else if (state === 'coffee') {
      charG.position.lerp(new THREE.Vector3(0.85, 0.12, -1.18), 0.14);
      legL.rotation.x = -1.45; legR.rotation.x = -1.45;
      deskCup.visible = false; handCup.visible = true;
      const sip = Math.sin(Math.min(1, stateT / 1.4) * Math.PI);
      armR.rotation.set(-1.1 - sip * 1.05, 0, -0.25 - sip * 0.2);
      armL.rotation.set(-0.9, 0, 0.1);
      headG.rotation.x = -sip * 0.22;
      if (stateT > 2.6) state = 'sit';
    } else if (state === 'stretch') {
      charG.position.lerp(new THREE.Vector3(0.3, 0, 0.2), 0.12);
      charG.rotation.y = Math.PI;
      legL.rotation.x = 0; legR.rotation.x = 0;
      const sway = Math.sin(t * 4) * 0.18;
      armL.rotation.set(-2.9, 0, 0.35 + sway);
      armR.rotation.set(-2.9, 0, -0.35 + sway);
      headG.rotation.z = sway * 0.5;
      if (stateT > 2.6) state = 'sit';
    } else if (state === 'sleep') {
      charG.position.lerp(new THREE.Vector3(-2.65, 0.78, 0.35), 0.12);
      charG.rotation.set(-Math.PI / 2, 0, 0);
      armL.rotation.set(-0.2, 0, 0.2); armR.rotation.set(-0.2, 0, -0.2);
      legL.rotation.x = 0; legR.rotation.x = 0;
      zzzGroup.visible = true;
      zzzGroup.children.forEach((z, i) => { const p = (t * 0.55 + i * 0.33) % 1; z.position.y = p * 1.1; z.rotation.y = t * 2; });
    } else if (state === 'walk' && walkTarget) {
      const dx = walkTarget.x - charG.position.x, dz = walkTarget.z - charG.position.z;
      const d = Math.hypot(dx, dz);
      if (d < 0.12) { state = 'stand'; stateT = 0; }
      else {
        const step = Math.min(d, 0.05);
        charG.position.x += (dx / d) * step; charG.position.z += (dz / d) * step;
        charG.position.y = Math.abs(Math.sin(t * 10)) * 0.04;
        charG.rotation.y = Math.atan2(-dx, -dz);
        const sw = Math.sin(t * 10) * 0.55;
        legL.rotation.x = sw; legR.rotation.x = -sw;
        armL.rotation.x = -sw * 0.7; armR.rotation.x = sw * 0.7;
        stepAcc += 0.016;
        if (stepAcc > 0.34) { stepAcc = 0; if (typeof beep === 'function') beep('step'); }
      }
    } else if (state === 'stand' || state === 'wave') {
      legL.rotation.x = 0; legR.rotation.x = 0;
      charG.position.y = 0;
      if (state === 'wave') {
        charG.rotation.y = Math.PI;
        armR.rotation.set(-2.6, 0, -0.4 + Math.sin(t * 12) * 0.35);
        armL.rotation.set(0, 0, 0.1);
        if (stateT > 2.2) state = 'sit';
      } else {
        armL.rotation.set(0, 0, 0.08); armR.rotation.set(0, 0, -0.08);
        if (stateT > 4) state = 'sit';
      }
    }

    renderer.render(scene, cam);
  }

  function resize() {
    if (!renderer || !container) return;
    const w = container.clientWidth || 600, h = container.clientHeight || 340;
    renderer.setSize(w, h, false);
    cam.aspect = w / h; cam.updateProjectionMatrix();
  }

  function bindInput(dom) {
    dom.onpointerdown = e => { dragging = true; dragMoved = false; px = e.clientX; py = e.clientY; dom.setPointerCapture(e.pointerId); };
    dom.onpointermove = e => {
      if (!dragging) return;
      const dx = e.clientX - px, dy = e.clientY - py;
      if (Math.hypot(dx, dy) > 4) dragMoved = true;
      yaw -= dx * 0.007; pitch = Math.max(0.18, Math.min(1.15, pitch + dy * 0.006));
      px = e.clientX; py = e.clientY;
    };
    dom.onpointerup = e => {
      dragging = false;
      if (dragMoved) return;
      const r = dom.getBoundingClientRect();
      mouse.x = ((e.clientX - r.left) / r.width) * 2 - 1;
      mouse.y = -((e.clientY - r.top) / r.height) * 2 + 1;
      ray.setFromCamera(mouse, cam);
      const hits = ray.intersectObjects(scene.children, true);
      for (const h of hits) {
        if (h.object.userData.act) { ACT[h.object.userData.act]?.(); return; }
        if (h.object.userData.floor) {
          const x = Math.max(-1.4, Math.min(2.6, h.point.x)), z = Math.max(-0.8, Math.min(2.4, h.point.z));
          setState('walk', { x, z });
          say('Jalan-jalan sebentar di kamar...');
          return;
        }
      }
    };
    dom.addEventListener('wheel', e => { e.preventDefault(); dist = Math.max(5.5, Math.min(12.5, dist + e.deltaY * 0.005)); }, { passive: false });
  }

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

  return { mount, unmount, syncProps, updateDayNight, setState, isActive: () => active };
})();
