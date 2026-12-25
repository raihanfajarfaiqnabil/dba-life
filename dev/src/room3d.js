/* ---------- Simulator Kamar 3D (Three.js) + Fallback 2D Otomatis ---------- */
const Room3D = (() => {
  let active = false, loading = false, failed = false;
  let renderer, scene, cam, raf, container;
  let state = 'sit', stateT = 0, walkTarget = null;
  let playerRig, charG, headG, torsoM, armL, armR, legL, legR, handCup, handPhone, deskCup, lapG, chairG;
  let screenMat, winMat, sunLight, ambientLight, fillLight, lampLight, ceilLight, ceilFixture, ceilBulbMat;
  let switchRocker, switchLedMat, wallBackM, wallLeftM, floorM, serverLeds = [], catG, zzzGroup, steamGroup;
  let winRainGroup, cookSteamGroup, cookBurnerMat, catBowlG, catKibbleM;
  let clockHour, clockMin, clockSec;
  let doorPivot, doorTarget = 0, doorJob = null, doorBackMat;
  let acLouver, acLedMat, acDispMat, acParticles;
  let tvScreenMat, tvCanvas, tvCtx, tvTex, tvLedMat, tvLight, tvDrawT = 0;
  let pcScreenMats = [], pcRgbMats = [], pcFanMeshes = [], pcLight;
  let props = {}, ray, mouse, clickables = [], stepAcc = 0, preferFridgeUntil = 0;
  // Gerak, kamera, sensor, kebutuhan, pengunjung, cuaca, dan aksi
  let upperG, elbL, elbR, kneeL, kneeR, handItem, tableItems = {};
  let camMode = 'bebas', seated = true, job = null, last = 0, sway = { yaw: 0, pitch: 0 }, sensorOn = false, base = null;
  let mood = { hungry: false, tired: false };
  let headGlanceYaw = 0;
  let vis = null;
  let curWeather = 'cerah';
  const WEATHERS = ['cerah', 'mendung', 'hujan'];
  const OUTFITS = ['casual', 'hoodie', 'blazer', 'cyber', 'pajama'];
  const HAIRSTYLES = ['short', 'spiky', 'long', 'bob'];
  const input = { x: 0, y: 0 }, keys = new Set();

  // Dimensi studio WFH: x [-4.5 .. 6.5] (11m), z [-3.5 .. 4.5] (8m)
  const ROOM = { minX: -4.5, maxX: 6.5, minZ: -3.5, maxZ: 4.5, cx: 1.0, cz: 0.5 };
  const CHAIR = { x: 0.25, z: -1.55 };
  // [xMin, xMax, zMin, zMax, optionalPropNeed]
  const BLOCKS = [
    [-4.45, -2.35, 0.05, 3.20],           // kasur
    [-4.45, -3.55, -1.10, 0.02],          // lemari pakaian
    [-1.45, 1.90, -3.35, -1.60],          // meja kerja
    [-0.25, 0.75, -1.95, -1.05],          // kursi kerja
    [-2.90, -1.80, -3.35, -2.35],         // meja buku
    [-1.95, -1.30, -3.35, -2.55, 'plant'],
    [1.70, 2.75, -3.40, -2.40, 'server'],
    [2.90, 5.58, -3.45, -2.50],           // kabinet TV
    [5.35, 6.45, -3.45, -2.35, 'fridge'],
    [5.30, 6.40, -1.30, 0.05],            // meja camilan
    [5.40, 6.42, -0.05, 0.86],            // dapur mini
    [2.88, 5.62, 0.62, 2.08, 'sofa']
  ];
  // stand = tempat karakter berdiri, look = arah hadap, dur = lama animasi
  const SPOTS = {
    laptop:   { stand: [0.25, -0.80], look: [0.25, -2.45], label: 'Duduk & buka laptop', act: 'laptop' },
    coffee:   { stand: [4.95, -0.65], look: [5.85, -0.65], label: 'Ambil kopi', act: 'coffee', dur: 4.2 },
    eat:      { stand: [4.95, -0.25], look: [5.85, -0.45], label: 'Makan roti', act: 'eat', dur: 4.6 },
    water:    { stand: [4.95, -1.05], look: [5.85, -0.95], label: 'Minum air', act: 'water', dur: 3.8 },
    cook:     { stand: [4.95, 0.30], look: [5.96, 0.40], label: 'Masak di dapur mini', act: 'cook', dur: 4.2 },
    fridge:   { stand: [5.65, -2.05], look: [5.95, -2.95], label: 'Ambil makanan di kulkas', act: 'eat', dur: 4.6, need: 'fridge' },
    read:     { stand: [-2.35, -2.05], look: [-2.35, -2.85], label: 'Ambil buku', act: 'read', dur: 5 },
    petCat:   { stand: [0.45, 2.15], look: [0.45, 1.55], label: 'Elus kucing', act: 'petCat', dur: 2.6, need: 'cat' },
    feedCat:  { stand: [1.15, 2.20], look: [1.15, 1.55], label: 'Beri makan kucing', act: 'feedCat', dur: 3.0, need: 'cat' },
    plant:    { stand: [-1.62, -2.20], look: [-1.62, -2.95], label: 'Siram tanaman', act: 'plant', dur: 3, need: 'plant' },
    sleep:    { stand: [-2.05, 1.65], look: [-3.45, 1.65], label: 'Tidur', act: 'sleep' },
    wardrobe: { stand: [-3.10, -0.54], look: [-4.08, -0.54], label: 'Buka lemari & ganti outfit', act: 'wardrobe' },
    outside:  { stand: [-3.25, -1.85], look: [-4.45, -1.85], label: 'Keluar rumah', act: 'outside' }
  };
  let yaw = 0.52, pitch = 0.44, dist = 10.6, dragging = false, dragMoved = false, px = 0, py = 0;

  const WALLS = { navy: [0x1e293b, 0x172033], cream: [0x474238, 0x3a352c], sage: [0x1c3631, 0x152925], cyber: [0x1b1035, 0x120a24], loft: [0x3d2b24, 0x2f201b] };
  const FLOORS = { oak: 0x6b4c35, walnut: 0x3e2719, slate: 0x334155, marble: 0x64748b };

  function normWeather(w) { return WEATHERS.includes(w) ? w : 'cerah'; }
  function getWeather() {
    if (typeof P !== 'undefined' && P && WEATHERS.includes(P.weather)) curWeather = P.weather;
    return curWeather;
  }
  function setWeather(w) {
    const next = normWeather(w);
    curWeather = next;
    if (typeof P !== 'undefined' && P) P.weather = next;
    if (scene) updateDayNight();
    return next;
  }

  function ensureDev() {
    if (typeof P === 'undefined' || !P) return { light: true, ac: false, tv: false, pc: false };
    if (!P.roomDev || typeof P.roomDev !== 'object') P.roomDev = {};
    if (P.roomDev.light === undefined) P.roomDev.light = true;
    if (P.roomDev.ac === undefined) P.roomDev.ac = false;
    if (P.roomDev.tv === undefined) P.roomDev.tv = false;
    if (P.roomDev.pc === undefined) P.roomDev.pc = false;
    return P.roomDev;
  }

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
  function rrect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  /* ---------- Rig Karakter Artikulasi Reusable (Pemain & Pengunjung) ---------- */
  function makeRig(shirtHex = 0x0284c7, hairHex = 0x231712, opts = {}) {
    const root = new THREE.Group();
    root.rotation.order = 'YXZ';
    const torsoMat = mat(shirtHex, { rough: 0.7 });
    const sleeveMat = mat(shirtHex, { rough: 0.7 });
    const skinM = mat(0xf2c29b, { rough: 0.75 });
    const hairM = mat(hairHex, { rough: 0.85 });
    const pantsM = mat(opts.pants || 0x1e293b, { rough: 0.85 });
    const shoeM = mat(0xf8fafc, { rough: 0.7 });
    const accentM = mat(shirtHex, { rough: 0.55 });
    const hoodiePocketM = mat(shirtHex, { rough: 0.8 });
    const cyberNeonM = new THREE.MeshBasicMaterial({ color: 0x22d3ee });
    const cyberAccentM = new THREE.MeshBasicMaterial({ color: 0xe879f9 });

    const uG = new THREE.Group(); uG.position.y = 0.72; root.add(uG);
    uG.add(box(0.54, 0.68, 0.3, torsoMat, 0, 0.33, 0));

    // Aksesori outfit 3D (berubah instan via applyRigStyle)
    const outfitGroups = {};

    // 1. Casual: kerah kaus rapi + saku dada kecil
    const gCasual = new THREE.Group();
    gCasual.add(box(0.24, 0.04, 0.22, mat(0xf8fafc, { rough: 0.7 }), 0, 0.665, -0.02));
    gCasual.add(box(0.10, 0.11, 0.02, hoodiePocketM, 0.14, 0.45, -0.155));
    uG.add(gCasual); outfitGroups.casual = gCasual;

    // 2. Hoodie: tudung belakang + tali serut depan + kantong kanguru
    const gHoodie = new THREE.Group();
    gHoodie.add(box(0.42, 0.20, 0.20, hoodiePocketM, 0, 0.64, 0.15));
    gHoodie.add(box(0.32, 0.09, 0.24, hoodiePocketM, 0, 0.66, 0.02));
    const cordM = mat(0xf8fafc, { rough: 0.6 });
    gHoodie.add(box(0.022, 0.22, 0.02, cordM, -0.075, 0.51, -0.16));
    gHoodie.add(box(0.022, 0.22, 0.02, cordM, 0.075, 0.51, -0.16));
    gHoodie.add(box(0.36, 0.16, 0.045, hoodiePocketM, 0, 0.16, -0.158));
    uG.add(gHoodie); outfitGroups.hoodie = gHoodie;

    // 3. Blazer: kemeja putih dalam + kerah lapel + dasi berwarna aksen + kancing
    const gBlazer = new THREE.Group();
    const whiteShirtM = mat(0xf8fafc, { rough: 0.6 });
    const lapelM = mat(0x0f172a, { rough: 0.55 });
    gBlazer.add(box(0.20, 0.44, 0.02, whiteShirtM, 0, 0.46, -0.152));
    gBlazer.add(box(0.26, 0.06, 0.20, whiteShirtM, 0, 0.67, -0.02));
    const lapL = box(0.08, 0.36, 0.026, lapelM, -0.11, 0.48, -0.156); lapL.rotation.z = -0.18;
    const lapR = box(0.08, 0.36, 0.026, lapelM, 0.11, 0.48, -0.156); lapR.rotation.z = 0.18;
    gBlazer.add(lapL, lapR);
    gBlazer.add(box(0.07, 0.06, 0.03, accentM, 0, 0.61, -0.16)); // simpul dasi
    gBlazer.add(box(0.055, 0.32, 0.024, accentM, 0, 0.43, -0.16)); // badan dasi
    const btnM = mat(0x94a3b8, { metal: 0.7, rough: 0.3 });
    gBlazer.add(box(0.028, 0.028, 0.02, btnM, 0.04, 0.24, -0.158), box(0.028, 0.028, 0.02, btnM, 0.04, 0.14, -0.158));
    uG.add(gBlazer); outfitGroups.blazer = gBlazer;

    // 4. Cyber: kerah tinggi techwear + garis neon menyala depan, bahu & punggung
    const gCyber = new THREE.Group();
    const techM = mat(0x111827, { rough: 0.45, metal: 0.35 });
    gCyber.add(box(0.36, 0.11, 0.24, techM, 0, 0.69, 0.02));
    gCyber.add(box(0.38, 0.022, 0.26, cyberNeonM, 0, 0.73, 0.02));
    const chevL = box(0.22, 0.026, 0.024, cyberNeonM, -0.10, 0.44, -0.158); chevL.rotation.z = -0.45;
    const chevR = box(0.22, 0.026, 0.024, cyberNeonM, 0.10, 0.44, -0.158); chevR.rotation.z = 0.45;
    gCyber.add(chevL, chevR);
    gCyber.add(box(0.56, 0.028, 0.32, cyberAccentM, 0, 0.05, 0)); // sabuk neon
    gCyber.add(box(0.05, 0.42, 0.025, cyberNeonM, 0, 0.36, 0.158)); // garis punggung
    gCyber.add(box(0.14, 0.03, 0.18, cyberAccentM, -0.22, 0.66, 0), box(0.14, 0.03, 0.18, cyberAccentM, 0.22, 0.66, 0));
    uG.add(gCyber); outfitGroups.cyber = gCyber;

    // 5. Pajama: garis santai lembut + kerah piyama + kancing kecil
    const gPajama = new THREE.Group();
    const stripeM = mat(0xf8fafc, { rough: 0.88 });
    [0.14, 0.30, 0.46].forEach(sy => gPajama.add(box(0.555, 0.042, 0.312, stripeM, 0, sy, 0)));
    const pColL = box(0.12, 0.08, 0.03, stripeM, -0.10, 0.64, -0.156); pColL.rotation.z = -0.28;
    const pColR = box(0.12, 0.08, 0.03, stripeM, 0.10, 0.64, -0.156); pColR.rotation.z = 0.28;
    gPajama.add(pColL, pColR);
    [0.52, 0.38, 0.24].forEach(by => gPajama.add(box(0.026, 0.026, 0.022, stripeM, 0, by, -0.16)));
    uG.add(gPajama); outfitGroups.pajama = gPajama;

    const hG = new THREE.Group(); hG.position.set(0, 0.86, 0);
    hG.add(new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 16), skinM));
    const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.255, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.52), hairM);
    hairCap.position.set(0, 0.03, 0.01); hairCap.rotation.x = 0.28; hG.add(hairCap);

    // Variasi gaya rambut 3D (short, spiky, long, bob)
    const hairGroups = {};

    const hShort = new THREE.Group();
    hShort.add(box(0.32, 0.06, 0.08, hairM, 0, 0.16, -0.17));
    hShort.add(box(0.06, 0.13, 0.10, hairM, -0.22, 0.04, 0.03));
    hShort.add(box(0.06, 0.13, 0.10, hairM, 0.22, 0.04, 0.03));
    hG.add(hShort); hairGroups.short = hShort;

    const hSpiky = new THREE.Group();
    [
      [0, 0.31, -0.06, -0.35, 0],
      [-0.12, 0.29, -0.08, -0.32, 0.42],
      [0.12, 0.29, -0.08, -0.32, -0.42],
      [0, 0.31, 0.08, 0.30, 0],
      [-0.15, 0.26, 0.06, 0.22, 0.58],
      [0.15, 0.26, 0.06, 0.22, -0.58],
      [0, 0.23, -0.19, -0.78, 0]
    ].forEach(([sx, sy, sz, rx, rz]) => {
      const sp = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.20, 5), hairM);
      sp.position.set(sx, sy, sz); sp.rotation.set(rx, 0, rz); sp.castShadow = true;
      hSpiky.add(sp);
    });
    hG.add(hSpiky); hairGroups.spiky = hSpiky;

    const hLong = new THREE.Group();
    hLong.add(box(0.46, 0.46, 0.16, hairM, 0, -0.12, 0.14));
    hLong.add(box(0.40, 0.20, 0.13, hairM, 0, -0.38, 0.15));
    hLong.add(box(0.09, 0.38, 0.13, hairM, -0.21, -0.09, 0.0));
    hLong.add(box(0.09, 0.38, 0.13, hairM, 0.21, -0.09, 0.0));
    hLong.add(box(0.34, 0.065, 0.08, hairM, 0, 0.16, -0.18));
    hG.add(hLong); hairGroups.long = hLong;

    const hBob = new THREE.Group();
    hBob.add(box(0.45, 0.24, 0.15, hairM, 0, -0.04, 0.14));
    const sideL = box(0.095, 0.27, 0.16, hairM, -0.215, -0.04, -0.01); sideL.rotation.z = -0.10;
    const sideR = box(0.095, 0.27, 0.16, hairM, 0.215, -0.04, -0.01); sideR.rotation.z = 0.10;
    hBob.add(sideL, sideR);
    hBob.add(box(0.36, 0.072, 0.08, hairM, 0, 0.15, -0.19));
    hG.add(hBob); hairGroups.bob = hBob;

    const eyeM = new THREE.MeshBasicMaterial({ color: 0x111827 });
    const eyeL = box(0.045, 0.048, 0.03, eyeM, -0.08, 0.01, -0.23);
    const eyeR = box(0.045, 0.048, 0.03, eyeM, 0.08, 0.01, -0.23);
    const mouth = box(0.1, 0.022, 0.02, new THREE.MeshBasicMaterial({ color: 0x9f1239 }), 0, -0.09, -0.225);
    eyeL.castShadow = eyeR.castShadow = mouth.castShadow = false;
    hG.add(eyeL, eyeR, mouth);
    uG.add(hG);

    const mkArm = x => {
      const sh = new THREE.Group(); sh.position.set(x, 0.6, 0);
      sh.add(box(0.14, 0.28, 0.14, sleeveMat, 0, -0.12, 0));
      const el = new THREE.Group(); el.position.y = -0.26;
      el.add(box(0.11, 0.24, 0.11, skinM, 0, -0.11, 0));
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), skinM);
      hand.position.set(0, -0.25, 0); el.add(hand);
      sh.add(el); uG.add(sh);
      return [sh, el];
    };
    const [aL, eL] = mkArm(-0.34), [aR, eR] = mkArm(0.34);

    const mkLeg = x => {
      const hip = new THREE.Group(); hip.position.set(x, 0.72, 0);
      hip.add(box(0.19, 0.36, 0.19, pantsM, 0, -0.17, 0));
      const kn = new THREE.Group(); kn.position.y = -0.35;
      kn.add(box(0.16, 0.34, 0.16, pantsM, 0, -0.16, 0), box(0.18, 0.09, 0.28, shoeM, 0, -0.33, -0.05));
      hip.add(kn); root.add(hip);
      return [hip, kn];
    };
    const [lL, kL] = mkLeg(-0.14), [lR, kR] = mkLeg(0.14);

    const isFemale = opts.gender === 'f' || opts.gender === 'female' || opts.gender === 'perempuan';
    const rig = {
      root, upperG: uG, headG: hG, torsoM: torsoMat, sleeveM: sleeveMat,
      hairM, pantsM, shoeM, accentM, hoodiePocketM, cyberNeonM, cyberAccentM,
      outfitGroups, hairGroups,
      eyeL, eyeR, mouth,
      armL: aL, elbL: eL, armR: aR, elbR: eR,
      legL: lL, kneeL: kL, legR: lR, kneeR: kR,
      defaultPants: opts.pants || 0x1e293b,
      blinkAt: 2.5 + Math.random() * 2.5
    };
    applyRigStyle(rig, {
      avatarColor: shirtHex,
      outfit: opts.outfit || 'casual',
      hairStyle: opts.hairStyle || (isFemale ? 'long' : 'short'),
      hairColor: hairHex
    });
    return rig;
  }

  function applyRigStyle(rig, cfg = {}) {
    if (!rig || !window.THREE) return;
    const outfit = OUTFITS.includes(cfg.outfit) ? cfg.outfit : 'casual';
    const hairStyle = HAIRSTYLES.includes(cfg.hairStyle) ? cfg.hairStyle : 'short';
    const baseCol = new THREE.Color(0x0284c7);
    try { if (cfg.avatarColor != null) baseCol.set(cfg.avatarColor); } catch {}
    try { if (cfg.hairColor != null && rig.hairM) rig.hairM.color.set(cfg.hairColor); } catch {}

    Object.entries(rig.hairGroups).forEach(([k, g]) => { g.visible = k === hairStyle; });
    Object.entries(rig.outfitGroups).forEach(([k, g]) => { g.visible = k === outfit; });

    if (outfit === 'blazer') {
      rig.torsoM.color.setHex(0x1e293b);
      rig.sleeveM.color.setHex(0x1e293b);
      rig.accentM.color.copy(baseCol);
      rig.pantsM.color.setHex(0x0f172a);
      rig.shoeM.color.setHex(0x1c1917);
    } else if (outfit === 'hoodie') {
      rig.torsoM.color.copy(baseCol);
      rig.sleeveM.color.copy(baseCol);
      rig.hoodiePocketM.color.copy(baseCol).multiplyScalar(0.84);
      rig.pantsM.color.setHex(0x334155);
      rig.shoeM.color.setHex(0xe2e8f0);
    } else if (outfit === 'cyber') {
      rig.torsoM.color.setHex(0x0f172a);
      rig.sleeveM.color.setHex(0x111827);
      rig.cyberNeonM.color.setHex(0x22d3ee);
      rig.cyberAccentM.color.copy(baseCol).lerp(new THREE.Color(0xe879f9), 0.45);
      rig.pantsM.color.setHex(0x111827);
      rig.shoeM.color.setHex(0x06b6d4);
    } else if (outfit === 'pajama') {
      const soft = baseCol.clone().lerp(new THREE.Color(0xdbeafe), 0.52);
      rig.torsoM.color.copy(soft);
      rig.sleeveM.color.copy(soft);
      rig.pantsM.color.copy(soft).multiplyScalar(0.88);
      rig.shoeM.color.setHex(0xfde68a);
    } else {
      rig.torsoM.color.copy(baseCol);
      rig.sleeveM.color.copy(baseCol);
      rig.hoodiePocketM.color.copy(baseCol).multiplyScalar(0.86);
      rig.pantsM.color.setHex(rig.defaultPants || 0x1e293b);
      rig.shoeM.color.setHex(0xf8fafc);
    }
  }

  function makeNameBadge(name) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 64;
    const g = c.getContext('2d');
    g.fillStyle = 'rgba(7,12,24,0.86)';
    rrect(g, 8, 8, 240, 48, 16); g.fill();
    g.strokeStyle = '#38bdf8'; g.lineWidth = 2.5; g.stroke();
    g.fillStyle = '#f8fafc'; g.font = 'bold 21px Inter,system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(String(name || 'Teman').slice(0, 18), 128, 33);
    const tex = new THREE.CanvasTexture(c);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
    sp.scale.set(1.75, 0.44, 1);
    sp.position.set(0, 2.08, 0);
    return { sprite: sp, tex };
  }

  function makePosterTexture() {
    const c = document.createElement('canvas'); c.width = 256; c.height = 176;
    const g = c.getContext('2d');
    const grd = g.createLinearGradient(0, 0, 256, 176);
    grd.addColorStop(0, '#0369a1'); grd.addColorStop(1, '#1d4ed8');
    g.fillStyle = grd; g.fillRect(0, 0, 256, 176);
    g.strokeStyle = 'rgba(255,255,255,0.28)'; g.lineWidth = 4; g.strokeRect(10, 10, 236, 156);
    g.fillStyle = '#e0f2fe'; g.font = 'bold 26px Inter,system-ui,sans-serif'; g.textAlign = 'center';
    g.fillText('KEEP CALM', 128, 68);
    g.fillStyle = '#fde047'; g.font = 'bold 28px Inter,system-ui,sans-serif';
    g.fillText('& BACKUP', 128, 106);
    g.fillStyle = '#bae6fd'; g.font = '13px monospace';
    g.fillText('SELECT * FROM peace;', 128, 142);
    return new THREE.CanvasTexture(c);
  }

  function makeClockFaceTexture() {
    const c = document.createElement('canvas'); c.width = 256; c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = '#f8fafc';
    g.beginPath(); g.arc(128, 128, 122, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#cbd5e1'; g.lineWidth = 6; g.stroke();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const major = i % 3 === 0;
      g.strokeStyle = major ? '#0f172a' : '#64748b';
      g.lineWidth = major ? 6 : 3;
      g.beginPath();
      g.moveTo(128 + Math.sin(a) * (major ? 90 : 98), 128 - Math.cos(a) * (major ? 90 : 98));
      g.lineTo(128 + Math.sin(a) * 112, 128 - Math.cos(a) * 112);
      g.stroke();
    }
    g.fillStyle = '#64748b'; g.font = 'bold 16px Inter,system-ui,sans-serif'; g.textAlign = 'center';
    g.fillText('DBA', 128, 174);
    return new THREE.CanvasTexture(c);
  }

  function drawTvScreen(t) {
    if (!tvCtx || !tvTex) return;
    const g = tvCtx, w = tvCanvas.width, h = tvCanvas.height;
    const grd = g.createLinearGradient(0, 0, w, h);
    const h1 = Math.floor((t * 28) % 360), h2 = (h1 + 75) % 360;
    grd.addColorStop(0, `hsl(${h1},78%,24%)`);
    grd.addColorStop(0.55, `hsl(${h2},75%,32%)`);
    grd.addColorStop(1, '#090d1f');
    g.fillStyle = grd; g.fillRect(0, 0, w, h);
    // Gelombang visual warna-warni
    for (let i = 0; i < 12; i++) {
      const bh = 22 + Math.abs(Math.sin(t * 3.1 + i * 0.7)) * 68;
      g.fillStyle = `hsla(${(h1 + i * 24) % 360}, 92%, 64%, 0.78)`;
      g.fillRect(16 + i * 19, h - 18 - bh, 12, bh);
    }
    g.fillStyle = 'rgba(255,255,255,0.92)';
    g.font = 'bold 16px Inter,system-ui,sans-serif'; g.textAlign = 'left';
    g.fillText('DBA STREAM · LIVE', 16, 26);
    tvTex.needsUpdate = true;
  }

  function updateClockHands(t = 0) {
    if (!clockHour || !clockMin) return;
    const m = ((typeof P !== 'undefined' && P && typeof P.minutes === 'number') ? P.minutes : 480) % 1440;
    const hr = (m / 60) % 12;
    const mn = m % 60;
    clockHour.rotation.z = -(hr / 12) * Math.PI * 2;
    clockMin.rotation.z = -(mn / 60) * Math.PI * 2;
    if (clockSec) clockSec.rotation.z = -((t % 60) / 60) * Math.PI * 2;
  }

  function buildScene() {
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b1120);
    cam = new THREE.PerspectiveCamera(42, 1, 0.1, 80);
    ray = new THREE.Raycaster();
    mouse = new THREE.Vector2();

    // Pencahayaan studio
    ambientLight = new THREE.AmbientLight(0xcbd5e1, 0.58);
    scene.add(ambientLight);
    sunLight = new THREE.DirectionalLight(0xfff4e0, 0.92);
    sunLight.position.set(6, 11, 7);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(1024, 1024);
    sunLight.shadow.camera.near = 1; sunLight.shadow.camera.far = 30;
    sunLight.shadow.camera.left = -8; sunLight.shadow.camera.right = 8;
    sunLight.shadow.camera.top = 8; sunLight.shadow.camera.bottom = -8;
    scene.add(sunLight);

    fillLight = new THREE.PointLight(0x38bdf8, 0.32, 16);
    fillLight.position.set(-2.5, 3.3, 2.5);
    scene.add(fillLight);

    // Lantai & dinding studio WFH (11m x 8m)
    floorM = mat(FLOORS.oak, { rough: 0.8 });
    const floor = box(11.0, 0.2, 8.0, floorM, ROOM.cx, -0.1, ROOM.cz);
    floor.userData.floor = true;
    scene.add(floor);

    // Karpet zona kerja & karpet zona ruang santai (living/lounge)
    const rugWork = box(3.4, 0.026, 2.5, mat(0x1e293b, { rough: 0.95 }), -0.3, 0.013, 0.75);
    rugWork.userData.floor = true;
    scene.add(rugWork);

    const rugLounge = box(3.3, 0.028, 3.2, mat(0x312e81, { rough: 0.95 }), 4.25, 0.014, 0.25);
    rugLounge.userData.floor = true;
    scene.add(rugLounge);
    const rugBorder = box(3.0, 0.030, 2.9, mat(0x3730a3, { rough: 0.95 }), 4.25, 0.015, 0.25);
    rugBorder.userData.floor = true;
    scene.add(rugBorder);

    wallBackM = mat(WALLS.navy[0], { rough: 0.9 });
    wallLeftM = mat(WALLS.navy[1], { rough: 0.9 });
    scene.add(box(11.18, 4.0, 0.18, wallBackM, ROOM.cx, 1.9, -3.59));
    scene.add(box(0.18, 4.0, 8.0, wallLeftM, -4.59, 1.9, ROOM.cz));
    // List bawah dinding (baseboard)
    const trimM = mat(0x0f172a, { rough: 0.75 });
    scene.add(box(11.0, 0.12, 0.04, trimM, ROOM.cx, 0.06, -3.48));
    scene.add(box(0.04, 0.12, 8.0, trimM, -4.48, 0.06, ROOM.cz));

    // Lampu langit-langit (selalu ada) + saklar dinding
    ceilFixture = new THREE.Group();
    ceilFixture.add(cyl(0.18, 0.18, 0.05, mat(0x334155, { metal: 0.5 }), 0, 0.28, 0));
    ceilFixture.add(cyl(0.025, 0.025, 0.28, mat(0x475569, { metal: 0.6 }), 0, 0.14, 0));
    ceilFixture.add(cyl(0.16, 0.44, 0.14, mat(0x1e293b, { metal: 0.35 }), 0, 0, 0, 18));
    ceilBulbMat = new THREE.MeshStandardMaterial({ color: 0xfffbeb, emissive: 0xfde68a, emissiveIntensity: 1.0, roughness: 0.3 });
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.20, 14, 10), ceilBulbMat);
    bulb.position.set(0, -0.06, 0);
    ceilFixture.add(bulb);
    ceilFixture.position.set(1.0, 3.62, 0.0);
    scene.add(ceilFixture);

    ceilLight = new THREE.PointLight(0xfff4d6, 0.85, 18);
    ceilLight.position.set(1.0, 3.42, 0.0);
    scene.add(ceilLight);

    // Saklar lampu di dinding kiri dekat pintu (klik untuk nyala/mati lampu)
    const switchG = new THREE.Group();
    switchG.add(box(0.04, 0.26, 0.20, mat(0xe2e8f0, { rough: 0.4 }), 0, 0, 0));
    switchRocker = box(0.05, 0.10, 0.07, mat(0xf8fafc, { rough: 0.35 }), 0.02, 0, 0);
    switchG.add(switchRocker);
    switchLedMat = new THREE.MeshBasicMaterial({ color: 0x34d399 });
    const swLed = box(0.03, 0.025, 0.025, switchLedMat, 0.025, 0.08, 0);
    swLed.castShadow = false;
    switchG.add(swLed);
    switchG.position.set(-4.48, 1.35, -1.25);
    switchG.traverse(o => { if (o.isMesh) o.userData.act = 'light'; });
    scene.add(switchG); clickables.push(switchG);

    // Pintu keluar berengsel ke Perumahan di dinding kiri
    const doorG = new THREE.Group();
    const frameM = mat(0x4a2c16, { rough: 0.75 });
    doorG.add(box(0.14, 2.36, 0.09, frameM, -4.46, 1.18, -2.67));
    doorG.add(box(0.14, 2.36, 0.09, frameM, -4.46, 1.18, -1.53));
    doorG.add(box(0.14, 0.10, 1.24, frameM, -4.46, 2.33, -2.10));
    doorBackMat = new THREE.MeshBasicMaterial({ color: 0x1e3a5f });
    const portal = box(0.04, 2.25, 1.06, doorBackMat, -4.51, 1.125, -2.10);
    portal.castShadow = false;
    doorG.add(portal);

    doorPivot = new THREE.Group();
    doorPivot.position.set(-4.45, 0, -2.625);
    const doorM = mat(0x7c4a26, { rough: 0.68 });
    const trimDoorM = mat(0x633a1d, { rough: 0.72 });
    doorPivot.add(box(0.09, 2.24, 1.05, doorM, 0, 1.12, 0.525));
    doorPivot.add(box(0.11, 0.78, 0.66, trimDoorM, 0, 1.62, 0.525));
    doorPivot.add(box(0.11, 0.72, 0.66, trimDoorM, 0, 0.62, 0.525));
    const knobM = mat(0xfbbf24, { metal: 0.8, rough: 0.25 });
    const k1 = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), knobM);
    k1.position.set(0.08, 1.05, 0.88);
    const k2 = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), knobM);
    k2.position.set(-0.08, 1.05, 0.88);
    doorPivot.add(k1, k2);
    doorG.add(doorPivot);
    doorG.traverse(o => { if (o.isMesh) o.userData.act = 'outside'; });
    scene.add(doorG); clickables.push(doorG);

    // Jendela + Gorden di dinding belakang kiri
    winMat = new THREE.MeshBasicMaterial({ color: 0x7dd3fc });
    scene.add(box(2.1, 1.5, 0.08, mat(0xe2e8f0), -2.4, 2.25, -3.47));
    scene.add(box(1.92, 1.32, 0.1, winMat, -2.4, 2.25, -3.46));
    // Tetesan hujan 3D di luar kaca jendela (di belakang kisi jendela, aktif saat cuaca 'hujan')
    winRainGroup = new THREE.Group();
    winRainGroup.position.set(-2.4, 2.25, -3.396);
    for (let i = 0; i < 30; i++) {
      const len = 0.11 + (i % 4) * 0.035;
      const dropM = new THREE.MeshBasicMaterial({ color: 0xdbeafe, transparent: true, opacity: 0.62 });
      const drop = new THREE.Mesh(new THREE.BoxGeometry(0.012, len, 0.008), dropM);
      drop.rotation.z = -0.14;
      drop.castShadow = false;
      drop.userData = {
        x0: -0.86 + ((i * 0.6180339) % 1) * 1.72,
        seed: (i * 0.37) % 1,
        spd: 1.15 + (i % 5) * 0.24
      };
      winRainGroup.add(drop);
    }
    winRainGroup.visible = false;
    scene.add(winRainGroup);
    scene.add(box(0.06, 1.35, 0.12, mat(0xcbd5e1), -2.4, 2.25, -3.44));
    scene.add(box(1.96, 0.06, 0.12, mat(0xcbd5e1), -2.4, 2.25, -3.44));
    scene.add(box(2.26, 0.07, 0.22, mat(0xe2e8f0), -2.4, 1.48, -3.40));
    // Batang gorden & tirai kiri-kanan
    const rod = cyl(0.026, 0.026, 2.86, mat(0x94a3b8, { metal: 0.7 }), -2.4, 3.12, -3.35, 10);
    rod.rotation.z = Math.PI / 2; scene.add(rod);
    const curtM = mat(0x334155, { rough: 0.92 }), curtTieM = mat(0xfbbf24, { rough: 0.5 });
    for (const side of [-1, 1]) {
      const cx = -2.4 + side * 1.15;
      for (let f = 0; f < 3; f++) {
        scene.add(box(0.14, 1.88, 0.09, curtM, cx + (f - 1) * 0.11, 2.15, -3.34 + (f % 2 ? 0.03 : -0.02)));
      }
      scene.add(box(0.38, 0.06, 0.14, curtTieM, cx, 1.92, -3.33));
    }

    // Poster dinding "KEEP CALM & BACKUP"
    scene.add(box(1.26, 0.90, 0.05, mat(0x0f172a), -0.15, 2.40, -3.47));
    const posterArt = box(1.14, 0.78, 0.06, new THREE.MeshBasicMaterial({ map: makePosterTexture() }), -0.15, 2.40, -3.46);
    posterArt.castShadow = false;
    scene.add(posterArt);

    // Rak buku dinding
    scene.add(box(1.35, 0.08, 0.32, mat(0x8b5e3c), 1.25, 2.32, -3.33));
    [[0xf87171, 0.14, 0.38, 0.76], [0x38bdf8, 0.12, 0.44, 0.92], [0xfbbf24, 0.16, 0.34, 1.09], [0x34d399, 0.13, 0.41, 1.26], [0xa78bfa, 0.15, 0.36, 1.44]]
      .forEach(([c, w, h, x]) => scene.add(box(w, h, 0.24, mat(c), x, 2.36 + h / 2, -3.33)));

    // Jam dinding analog live (jarum mengikuti P.minutes)
    const clockG = new THREE.Group();
    const bezel = cyl(0.36, 0.36, 0.07, mat(0x1e293b, { metal: 0.4 }), 0, 0, 0, 24);
    bezel.rotation.x = Math.PI / 2; clockG.add(bezel);
    const dial = new THREE.Mesh(new THREE.CircleGeometry(0.32, 24), new THREE.MeshBasicMaterial({ map: makeClockFaceTexture() }));
    dial.position.z = 0.038; clockG.add(dial);
    clockHour = new THREE.Group(); clockHour.position.z = 0.046;
    clockHour.add(box(0.032, 0.17, 0.012, mat(0x0f172a), 0, 0.075, 0));
    clockMin = new THREE.Group(); clockMin.position.z = 0.054;
    clockMin.add(box(0.022, 0.24, 0.012, mat(0x1e293b), 0, 0.105, 0));
    clockSec = new THREE.Group(); clockSec.position.z = 0.062;
    clockSec.add(box(0.012, 0.26, 0.008, new THREE.MeshBasicMaterial({ color: 0xef4444 }), 0, 0.11, 0));
    const pin = cyl(0.026, 0.026, 0.03, mat(0xfbbf24, { metal: 0.7 }), 0, 0, 0.06, 10);
    pin.rotation.x = Math.PI / 2;
    clockG.add(clockHour, clockMin, clockSec, pin);
    clockG.position.set(2.42, 2.52, -3.47);
    scene.add(clockG);
    updateClockHands(0);

    // Panel aksen dinding & kabinet media TV di zona ruang santai (kanan)
    const tvWallG = new THREE.Group();
    for (let i = 0; i < 11; i++) {
      tvWallG.add(box(0.09, 2.5, 0.05, mat(0x4a3121, { rough: 0.75 }), -1.1 + i * 0.22, 1.55, -0.37));
    }
    tvWallG.add(box(2.38, 0.44, 0.60, mat(0x1e293b, { rough: 0.6 }), 0, 0.32, 0));
    tvWallG.add(box(2.42, 0.05, 0.64, mat(0x8b5e3c, { rough: 0.65 }), 0, 0.56, 0));
    tvWallG.add(box(0.95, 0.28, 0.03, mat(0x334155), -0.56, 0.32, 0.30));
    tvWallG.add(box(0.95, 0.28, 0.03, mat(0x334155), 0.56, 0.32, 0.30));
    [[-1.05, -0.22], [1.05, -0.22], [-1.05, 0.22], [1.05, 0.22]].forEach(([x, z]) => tvWallG.add(cyl(0.03, 0.02, 0.12, mat(0x94a3b8, { metal: 0.6 }), x, 0.06, z, 8)));
    tvWallG.position.set(4.25, 0, -3.08);
    scene.add(tvWallG);

    // Kasur di sisi kiri (klik untuk tidur)
    const bedG = new THREE.Group();
    bedG.add(box(1.75, 0.38, 2.7, mat(0x475569), 0, 0.19, 0));
    bedG.add(box(1.65, 0.22, 2.58, mat(0xf1f5f9), 0, 0.49, 0));
    bedG.add(box(1.68, 0.18, 1.75, mat(0x2563eb, { rough: 0.85 }), 0, 0.56, 0.42));
    bedG.add(box(1.1, 0.16, 0.5, mat(0xffffff), 0, 0.66, -0.95));
    bedG.add(box(1.78, 0.9, 0.14, mat(0x334155), 0, 0.45, -1.35));
    bedG.position.set(-3.45, 0, 1.65);
    bedG.traverse(o => { if (o.isMesh) o.userData.act = 'sleep'; });
    scene.add(bedG); clickables.push(bedG);

    // Lemari pakaian 3D di dinding kiri sebelah kasur (klik -> act 'wardrobe')
    const wardrobeG = new THREE.Group();
    const wdBodyM = mat(0x5c3d28, { rough: 0.72 }), wdDoorM = mat(0x734d33, { rough: 0.64 });
    const wdTrimM = mat(0x462c1b, { rough: 0.76 }), wdBrassM = mat(0xfbbf24, { metal: 0.8, rough: 0.25 });
    wardrobeG.add(box(0.64, 0.08, 1.00, wdTrimM, 0, 0.04, 0));
    wardrobeG.add(box(0.66, 2.02, 1.02, wdBodyM, 0, 1.09, 0));
    wardrobeG.add(box(0.72, 0.08, 1.08, wdTrimM, 0, 2.13, 0));
    // Pintu ganda menghadap +X + laci bawah + cermin ramping di pintu kanan
    wardrobeG.add(box(0.035, 1.58, 0.47, wdDoorM, 0.335, 1.27, -0.25));
    wardrobeG.add(box(0.035, 1.58, 0.47, wdDoorM, 0.335, 1.27, 0.25));
    wardrobeG.add(box(0.035, 0.32, 0.96, wdDoorM, 0.335, 0.28, 0));
    wardrobeG.add(box(0.02, 1.38, 0.34, mat(0xcbd5e1, { metal: 0.5, rough: 0.25 }), 0.352, 1.28, 0.25));
    const wdMirror = box(0.015, 1.30, 0.28, mat(0xbae6fd, { metal: 0.88, rough: 0.1 }), 0.36, 1.28, 0.25);
    wdMirror.castShadow = false; wardrobeG.add(wdMirror);
    wardrobeG.add(box(0.03, 0.24, 0.025, wdBrassM, 0.368, 1.20, -0.055));
    wardrobeG.add(box(0.03, 0.24, 0.025, wdBrassM, 0.368, 1.20, 0.055));
    wardrobeG.add(box(0.03, 0.03, 0.22, wdBrassM, 0.368, 0.30, 0));
    wardrobeG.position.set(-4.08, 0, -0.54);
    wardrobeG.traverse(o => { if (o.isMesh) o.userData.act = 'wardrobe'; });
    scene.add(wardrobeG); clickables.push(wardrobeG);

    // Meja kerja di zona kerja kiri-tengah
    const deskG = new THREE.Group();
    deskG.add(box(2.9, 0.1, 1.22, mat(0xb7793f, { rough: 0.6 }), 0, 0.95, 0));
    [[-1.3, -0.48], [1.3, -0.48], [-1.3, 0.48], [1.3, 0.48]].forEach(([x, z]) => deskG.add(box(0.1, 0.95, 0.1, mat(0x334155, { metal: 0.4 }), x, 0.475, z)));
    deskG.position.set(0.25, 0, -2.45);
    scene.add(deskG);

    // Kursi kerja standar (otomatis disembunyikan saat kursi gaming aktif)
    chairG = new THREE.Group();
    chairG.add(box(0.74, 0.1, 0.72, mat(0x334155), 0, 0.56, 0));
    chairG.add(box(0.74, 0.85, 0.1, mat(0x1e293b), 0, 1.0, 0.34));
    chairG.add(cyl(0.06, 0.06, 0.52, mat(0x64748b, { metal: 0.6 }), 0, 0.28, 0));
    chairG.add(cyl(0.38, 0.38, 0.06, mat(0x475569, { metal: 0.5 }), 0, 0.03, 0, 5));
    chairG.position.set(CHAIR.x, 0, CHAIR.z);
    scene.add(chairG);

    // Laptop (klik untuk buka OS)
    lapG = new THREE.Group();
    lapG.add(box(0.88, 0.04, 0.58, mat(0x94a3b8, { metal: 0.5, rough: 0.3 }), 0, 0.02, 0));
    const lid = new THREE.Group();
    lid.position.set(0, 0.04, -0.28); lid.rotation.x = -0.22;
    lid.add(box(0.88, 0.56, 0.03, mat(0x64748b, { metal: 0.5 }), 0, 0.28, 0));
    screenMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    lid.add(box(0.8, 0.48, 0.01, screenMat, 0, 0.28, 0.02));
    lapG.add(lid);
    lapG.position.set(0.25, 1.0, -2.42);
    lapG.traverse(o => { if (o.isMesh) o.userData.act = 'laptop'; });
    scene.add(lapG); clickables.push(lapG);

    // Cangkir kopi di meja (klik untuk minum)
    deskCup = new THREE.Group();
    deskCup.add(cyl(0.085, 0.075, 0.18, mat(0xffffff), 0, 0.09, 0));
    deskCup.add(cyl(0.07, 0.07, 0.02, mat(0x3b1f0e), 0, 0.175, 0));
    deskCup.position.set(1.02, 1.0, -2.18);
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

    // Karakter pemain 3D (pakai makeRig dengan outfit & gaya rambut)
    playerRig = makeRig(AVATARS[P.avatar] || AVATARS.sky, P.hairColor || '#231712', {
      outfit: P.outfit || 'casual',
      hairStyle: P.hairStyle || 'short'
    });
    charG = playerRig.root; upperG = playerRig.upperG; headG = playerRig.headG; torsoM = playerRig.torsoM;
    armL = playerRig.armL; elbL = playerRig.elbL; armR = playerRig.armR; elbR = playerRig.elbR;
    legL = playerRig.legL; kneeL = playerRig.kneeL; legR = playerRig.legR; kneeR = playerRig.kneeR;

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
    const spatula = () => {
      const g = new THREE.Group();
      const handle = cyl(0.014, 0.014, 0.34, mat(0x92400e, { rough: 0.7 }), 0, 0, -0.13, 8);
      handle.rotation.x = Math.PI / 2;
      g.add(handle, box(0.085, 0.018, 0.105, mat(0xcbd5e1, { metal: 0.75, rough: 0.25 }), 0, -0.01, -0.33));
      return g;
    };
    const catFoodPouch = () => {
      const g = new THREE.Group();
      g.add(box(0.14, 0.19, 0.07, mat(0xf59e0b, { rough: 0.6 })), box(0.146, 0.055, 0.074, mat(0xfef08a, { rough: 0.5 }), 0, 0.025, 0));
      return g;
    };
    handItem = { eat: bread(), water: glass(), read: book(), plant: can(), cook: spatula(), feedCat: catFoodPouch() };
    for (const m of Object.values(handItem)) { m.position.set(0, -0.28, -0.09); m.visible = false; elbR.add(m); }

    charG.position.set(CHAIR.x, -0.02, CHAIR.z);
    scene.add(charG);

    // Meja camilan (kopi, roti, air) di sisi kanan ruang santai & meja buku di dekat jendela
    const snack = new THREE.Group();
    snack.add(box(0.7, 0.08, 0.95, mat(0x8b5e3c), 0, 0.82, 0), box(0.1, 0.8, 0.1, mat(0x334155), 0, 0.4, 0), box(0.5, 0.05, 0.6, mat(0x334155), 0, 0.03, 0));
    tableItems.water = glass(); tableItems.water.position.set(0, 0.95, -0.28);
    tableItems.eat = bread(); tableItems.eat.position.set(0, 0.9, 0.2);
    snack.add(box(0.34, 0.02, 0.3, mat(0xffffff), 0, 0.87, 0.2), tableItems.water, tableItems.eat, cyl(0.08, 0.07, 0.17, mat(0xf87171), 0, 0.95, 0));
    snack.position.set(5.85, 0, -0.65); scene.add(snack);

    // Dapur Mini dengan kompor induksi + panci + ketel di sebelah meja camilan (klik -> act 'cook')
    const kitchenG = new THREE.Group();
    kitchenG.add(box(0.66, 0.84, 0.84, mat(0x334155, { rough: 0.65 }), 0, 0.42, 0));
    kitchenG.add(box(0.70, 0.06, 0.88, mat(0xe2e8f0, { rough: 0.32, metal: 0.1 }), 0, 0.87, 0));
    // Pintu kabinet & gagang menghadap -X
    kitchenG.add(box(0.03, 0.52, 0.36, mat(0x475569, { rough: 0.6 }), -0.335, 0.32, -0.20));
    kitchenG.add(box(0.03, 0.52, 0.36, mat(0x475569, { rough: 0.6 }), -0.335, 0.32, 0.20));
    kitchenG.add(box(0.03, 0.16, 0.76, mat(0x475569, { rough: 0.6 }), -0.335, 0.70, 0));
    const kHandleM = mat(0xcbd5e1, { metal: 0.8, rough: 0.2 });
    kitchenG.add(box(0.025, 0.14, 0.022, kHandleM, -0.36, 0.40, -0.05), box(0.025, 0.14, 0.022, kHandleM, -0.36, 0.40, 0.05));
    kitchenG.add(box(0.025, 0.022, 0.18, kHandleM, -0.36, 0.70, 0));
    // Kompor induksi hitam mengilap + ring pemanas menyala
    kitchenG.add(box(0.42, 0.02, 0.44, mat(0x0f172a, { rough: 0.15, metal: 0.35 }), -0.02, 0.91, -0.12));
    cookBurnerMat = new THREE.MeshBasicMaterial({ color: 0x9a3412 });
    const burnerRing = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.011, 8, 20), cookBurnerMat);
    burnerRing.rotation.x = Math.PI / 2; burnerRing.position.set(-0.02, 0.923, -0.12);
    kitchenG.add(burnerRing);
    [[-0.20, -0.22, 0xef4444], [-0.20, -0.16, 0x38bdf8], [-0.20, -0.10, 0x34d399]].forEach(([x, z, c]) => {
      const dot = box(0.02, 0.008, 0.02, new THREE.MeshBasicMaterial({ color: c }), x, 0.922, z);
      dot.castShadow = false; kitchenG.add(dot);
    });
    // Panci stainless + kuah hangat + pegangan kiri/kanan
    const potM = mat(0x94a3b8, { metal: 0.78, rough: 0.24 });
    kitchenG.add(cyl(0.125, 0.11, 0.15, potM, -0.02, 0.995, -0.12, 16));
    kitchenG.add(cyl(0.112, 0.112, 0.016, mat(0xd97706, { rough: 0.35 }), -0.02, 1.058, -0.12, 14));
    kitchenG.add(box(0.03, 0.025, 0.05, mat(0x1e293b), -0.02, 1.03, -0.26), box(0.03, 0.025, 0.05, mat(0x1e293b), -0.02, 1.03, 0.02));
    // Ketel air merah di sisi kanan konter
    const ketM = mat(0xdc2626, { metal: 0.45, rough: 0.28 });
    kitchenG.add(cyl(0.075, 0.10, 0.16, ketM, 0.04, 0.98, 0.24, 14));
    kitchenG.add(cyl(0.055, 0.068, 0.025, mat(0x1e293b), 0.04, 1.07, 0.24, 12));
    kitchenG.add(box(0.022, 0.12, 0.03, mat(0x1e293b), 0.13, 1.02, 0.24));
    const spout = cyl(0.015, 0.022, 0.09, ketM, -0.05, 1.01, 0.24, 8); spout.rotation.z = 0.7; kitchenG.add(spout);
    // Uap masakan panci
    cookSteamGroup = new THREE.Group();
    for (let i = 0; i < 5; i++) {
      const s = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35 }));
      s.position.set(Math.cos(i * 1.4) * 0.045, i * 0.11, Math.sin(i * 1.4) * 0.045);
      s.castShadow = false;
      cookSteamGroup.add(s);
    }
    cookSteamGroup.position.set(-0.02, 1.09, -0.12);
    kitchenG.add(cookSteamGroup);
    kitchenG.position.set(5.96, 0, 0.40);
    kitchenG.traverse(o => { if (o.isMesh && o.parent !== cookSteamGroup) o.userData.act = 'cook'; });
    scene.add(kitchenG); clickables.push(kitchenG);

    const stand = new THREE.Group();
    stand.add(box(0.75, 0.08, 0.5, mat(0x8b5e3c), 0, 0.75, 0), box(0.1, 0.72, 0.1, mat(0x334155), 0, 0.37, 0));
    tableItems.read = book(); tableItems.read.position.set(0, 0.82, 0); stand.add(tableItems.read);
    stand.position.set(-2.35, 0, -2.85); scene.add(stand);
    for (const [g, k] of [[snack, 'eat'], [stand, 'read']]) { g.traverse(o => { if (o.isMesh) o.userData.spot = k; }); clickables.push(g); }
    tableItems.water.userData.spot = 'water';

    // Zzz saat tidur
    zzzGroup = new THREE.Group();
    for (let i = 0; i < 3; i++) {
      const s = new THREE.Mesh(new THREE.OctahedronGeometry(0.09 + i * 0.025), new THREE.MeshBasicMaterial({ color: 0x93c5fd }));
      s.position.set(i * 0.2, i * 0.3, 0);
      zzzGroup.add(s);
    }
    zzzGroup.position.set(-3.3, 1.25, 1.0);
    zzzGroup.visible = false;
    scene.add(zzzGroup);

    /* ---------- Item Toko & Perlengkapan Kamar (syncProps) ---------- */
    const plant = new THREE.Group();
    plant.add(cyl(0.24, 0.18, 0.38, mat(0xc2410c), 0, 0.19, 0));
    for (let i = 0; i < 5; i++) {
      const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.55, 6), mat(0x22c55e));
      leaf.position.set(Math.cos(i * 1.25) * 0.14, 0.52, Math.sin(i * 1.25) * 0.14);
      leaf.rotation.z = (i % 2 ? 0.35 : -0.35);
      plant.add(leaf);
    }
    plant.position.set(-1.62, 0, -2.95);
    scene.add(plant); props.plant = plant;

    const lamp = new THREE.Group();
    lamp.add(cyl(0.12, 0.14, 0.05, mat(0xe2e8f0), 0, 0.025, 0));
    lamp.add(cyl(0.025, 0.025, 0.5, mat(0xcbd5e1), 0, 0.27, 0));
    const lampShade = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.2, 12), mat(0xfbbf24, { emissive: 0xf59e0b, emissiveIntensity: 0.7 }));
    lampShade.position.set(0.08, 0.54, 0); lamp.add(lampShade);
    lampLight = new THREE.PointLight(0xfde68a, 0.9, 5.5);
    lampLight.position.set(0.1, 0.45, 0.1);
    lamp.add(lampLight);
    lamp.position.set(-0.62, 1.0, -2.84);
    scene.add(lamp); props.lamp = lamp;

    const mon = new THREE.Group();
    mon.add(box(0.08, 0.24, 0.08, mat(0x94a3b8), 0, 0.12, 0));
    mon.add(box(0.32, 0.03, 0.2, mat(0x94a3b8), 0, 0.015, 0));
    mon.add(box(0.95, 0.56, 0.05, mat(0x0f172a), 0, 0.48, 0));
    mon.add(box(0.87, 0.48, 0.06, new THREE.MeshBasicMaterial({ color: 0x10b981 }), 0, 0.48, 0.01));
    mon.position.set(1.25, 1.0, -2.74); mon.rotation.y = -0.38;
    scene.add(mon); props.monitor = mon;

    catG = new THREE.Group();
    const catM = mat(0xf59e0b, { rough: 0.8 });
    catG.add(box(0.46, 0.28, 0.3, catM, 0, 0.14, 0));
    const catHead = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 12), catM); catHead.position.set(0.24, 0.3, 0); catG.add(catHead);
    const ear1 = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.12, 4), catM); ear1.position.set(0.2, 0.47, -0.07); catG.add(ear1);
    const ear2 = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.12, 4), catM); ear2.position.set(0.2, 0.47, 0.07); catG.add(ear2);
    catG.position.set(0.45, 0.03, 1.55);
    catG.traverse(o => { if (o.isMesh) o.userData.act = 'petCat'; });
    scene.add(catG); props.cat = catG;

    // Mangkuk makanan & air kucing di sebelah kucing (tampil otomatis saat kucing aktif, klik -> act 'feedCat')
    catBowlG = new THREE.Group();
    catBowlG.add(cyl(0.26, 0.26, 0.012, mat(0x38bdf8, { rough: 0.9 }), 0.06, 0.006, 0, 18));
    catBowlG.add(cyl(0.15, 0.18, 0.085, mat(0xf43f5e, { rough: 0.35 }), -0.03, 0.048, 0, 16));
    catKibbleM = cyl(0.12, 0.12, 0.032, mat(0x78350f, { rough: 0.9 }), -0.03, 0.082, 0, 14);
    catBowlG.add(catKibbleM);
    for (let i = 0; i < 5; i++) {
      const kb = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 6), mat(0x92400e, { rough: 0.85 }));
      kb.position.set(-0.03 + Math.cos(i * 1.25) * 0.055, 0.098, Math.sin(i * 1.25) * 0.055);
      catBowlG.add(kb);
    }
    catBowlG.add(cyl(0.095, 0.115, 0.068, mat(0xe2e8f0, { rough: 0.35 }), 0.22, 0.04, 0.03, 14));
    catBowlG.add(cyl(0.08, 0.08, 0.012, mat(0x38bdf8, { transparent: true, opacity: 0.78 }), 0.22, 0.068, 0.03, 12));
    catBowlG.position.set(1.15, 0, 1.55);
    catBowlG.visible = false;
    catBowlG.traverse(o => { if (o.isMesh) o.userData.act = 'feedCat'; });
    scene.add(catBowlG); clickables.push(catBowlG);

    const esp = new THREE.Group();
    esp.add(box(0.36, 0.42, 0.3, mat(0xef4444, { metal: 0.3 }), 0, 0.21, 0));
    esp.add(box(0.28, 0.06, 0.24, mat(0x1e293b), 0, 0.03, 0.08));
    esp.position.set(1.42, 1.0, -2.14);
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
    srv.position.set(2.22, 0, -2.95);
    scene.add(srv); props.server = srv;

    const rgb = box(2.9, 0.05, 0.05, new THREE.MeshBasicMaterial({ color: 0xa855f7 }), 0.25, 1.02, -3.08);
    scene.add(rgb); props.rgb = rgb;

    // Gitar Akustik
    const gui = new THREE.Group();
    gui.add(cyl(0.22, 0.24, 0.1, mat(0xd97706), 0, 0.35, 0));
    gui.add(box(0.07, 0.65, 0.05, mat(0x451a03), 0, 0.85, 0));
    gui.position.set(5.85, 0.05, 2.35); gui.rotation.z = 0.16; gui.rotation.y = -0.65;
    gui.traverse(o => { if (o.isMesh) o.userData.act = 'playGuitar'; });
    scene.add(gui); props.guitar = gui;

    // 1. AC Split di dinding belakang bagian atas (klik -> act 'ac')
    const acG = new THREE.Group();
    acG.add(box(1.56, 0.42, 0.32, mat(0xf8fafc, { rough: 0.32 }), 0, 0, 0));
    acG.add(box(1.42, 0.03, 0.02, mat(0x94a3b8), 0, 0.02, 0.165));
    acG.add(box(1.38, 0.09, 0.14, mat(0x0f172a), 0, -0.15, 0.10));
    acLedMat = new THREE.MeshBasicMaterial({ color: 0x334155 });
    const acLed = box(0.04, 0.04, 0.02, acLedMat, 0.62, 0.08, 0.165); acLed.castShadow = false; acG.add(acLed);
    acDispMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.15 });
    const acDisp = box(0.18, 0.07, 0.02, acDispMat, 0.44, 0.08, 0.165); acDisp.castShadow = false; acG.add(acDisp);
    acLouver = new THREE.Group();
    acLouver.position.set(0, -0.17, 0.16);
    acLouver.add(box(1.36, 0.06, 0.02, mat(0xe2e8f0), 0, -0.02, 0));
    acG.add(acLouver);
    acParticles = new THREE.Group();
    for (let i = 0; i < 12; i++) {
      const pM = new THREE.MeshBasicMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.38 });
      const pm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.025, 0.04), pM);
      pm.userData.seed = i / 12;
      pm.userData.lane = ((i % 4) - 1.5) * 0.34;
      pm.castShadow = false;
      acParticles.add(pm);
    }
    acParticles.position.set(0, -0.22, 0.22);
    acParticles.visible = false;
    acG.add(acParticles);
    acG.position.set(4.25, 3.28, -3.32);
    acG.traverse(o => { if (o.isMesh && o.parent !== acParticles) o.userData.act = 'ac'; });
    scene.add(acG); props.ac = acG; clickables.push(acG);

    // 2. Smart TV Modern di atas kabinet media (klik -> act 'tv')
    const tvG = new THREE.Group();
    tvG.add(box(2.08, 1.18, 0.06, mat(0x0f172a, { metal: 0.4, rough: 0.35 }), 0, 0.72, 0));
    tvG.add(box(0.08, 0.18, 0.24, mat(0x334155, { metal: 0.5 }), -0.58, 0.09, 0.02));
    tvG.add(box(0.08, 0.18, 0.24, mat(0x334155, { metal: 0.5 }), 0.58, 0.09, 0.02));
    tvCanvas = document.createElement('canvas'); tvCanvas.width = 256; tvCanvas.height = 144;
    tvCtx = tvCanvas.getContext('2d');
    tvTex = new THREE.CanvasTexture(tvCanvas);
    drawTvScreen(0);
    tvScreenMat = new THREE.MeshStandardMaterial({ color: 0x0b0f17, map: tvTex, emissive: 0xffffff, emissiveMap: tvTex, emissiveIntensity: 0, roughness: 0.22, metalness: 0.1 });
    const tvPanel = box(1.96, 1.06, 0.02, tvScreenMat, 0, 0.72, 0.032); tvPanel.castShadow = false;
    tvG.add(tvPanel);
    tvLedMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    const tvLed = box(0.05, 0.02, 0.02, tvLedMat, 0.88, 0.15, 0.035); tvLed.castShadow = false;
    tvG.add(tvLed);
    tvLight = new THREE.PointLight(0x60a5fa, 0, 6.5);
    tvLight.position.set(0, 0.75, 0.65);
    tvG.add(tvLight);
    tvG.position.set(4.25, 0.58, -3.14);
    tvG.traverse(o => { if (o.isMesh) o.userData.act = 'tv'; });
    scene.add(tvG); props.tv = tvG; clickables.push(tvG);

    // 3. Gaming PC (Glass Tower + Dual Monitor + RGB Keyboard) di meja (klik -> act 'gamingpc')
    const pcG = new THREE.Group();
    pcScreenMats = []; pcRgbMats = []; pcFanMeshes = [];
    // Tower kaca RGB di sisi kiri meja
    const tower = new THREE.Group();
    tower.add(box(0.28, 0.56, 0.50, mat(0x0f172a, { metal: 0.55, rough: 0.35 }), 0, 0.28, 0));
    const glassSide = box(0.015, 0.48, 0.44, new THREE.MeshStandardMaterial({ color: 0x1e293b, transparent: true, opacity: 0.34, roughness: 0.15, metalness: 0.3 }), 0.142, 0.28, 0);
    glassSide.castShadow = false; tower.add(glassSide);
    const gpuRgb = new THREE.MeshBasicMaterial({ color: 0xa855f7 }); pcRgbMats.push(gpuRgb);
    tower.add(box(0.14, 0.05, 0.30, gpuRgb, 0.02, 0.24, -0.02));
    const frontStripM = new THREE.MeshBasicMaterial({ color: 0x38bdf8 }); pcRgbMats.push(frontStripM);
    tower.add(box(0.025, 0.50, 0.02, frontStripM, 0.12, 0.28, 0.252));
    for (let i = 0; i < 3; i++) {
      const fMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 }); pcRgbMats.push(fMat);
      const fan = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.014, 8, 16), fMat);
      fan.position.set(0, 0.14 + i * 0.14, 0.254);
      tower.add(fan); pcFanMeshes.push(fan);
    }
    tower.position.set(-0.98, 1.0, -2.50);
    pcG.add(tower);

    // Dual Gaming Monitor dengan strip RGB
    const dualG = new THREE.Group();
    dualG.add(box(0.08, 0.34, 0.08, mat(0x1e293b, { metal: 0.6 }), 0, 0.17, -0.06));
    dualG.add(box(0.42, 0.03, 0.22, mat(0x1e293b, { metal: 0.6 }), 0, 0.015, -0.02));
    for (const side of [-1, 1]) {
      const mg = new THREE.Group();
      mg.position.set(side * 0.44, 0.44, 0);
      mg.rotation.y = -side * 0.16;
      mg.add(box(0.84, 0.50, 0.04, mat(0x090d16, { metal: 0.45 }), 0, 0, 0));
      const sm = new THREE.MeshStandardMaterial({ color: 0x0b0f17, emissive: 0x38bdf8, emissiveIntensity: 0, roughness: 0.25 });
      pcScreenMats.push(sm);
      const scr = box(0.78, 0.44, 0.015, sm, 0, 0, 0.022); scr.castShadow = false;
      mg.add(scr);
      const backRgb = new THREE.MeshBasicMaterial({ color: 0xec4899 }); pcRgbMats.push(backRgb);
      mg.add(box(0.74, 0.025, 0.02, backRgb, 0, 0.22, -0.025));
      dualG.add(mg);
    }
    dualG.position.set(0.36, 1.0, -2.84);
    pcG.add(dualG);

    // Keyboard mekanikal RGB + mousepad + mouse
    const kbG = new THREE.Group();
    kbG.add(box(0.92, 0.012, 0.34, mat(0x0f172a, { rough: 0.9 }), 0, 0.006, 0));
    kbG.add(box(0.46, 0.028, 0.16, mat(0x1e293b, { metal: 0.35 }), -0.14, 0.024, 0));
    const kbRgbM = new THREE.MeshBasicMaterial({ color: 0x22d3ee }); pcRgbMats.push(kbRgbM);
    kbG.add(box(0.47, 0.014, 0.17, kbRgbM, -0.14, 0.014, 0));
    kbG.add(box(0.08, 0.032, 0.12, mat(0x1e293b), 0.26, 0.022, 0.01));
    kbG.add(box(0.02, 0.012, 0.03, kbRgbM, 0.26, 0.038, -0.02));
    kbG.position.set(0.36, 1.0, -2.06);
    pcG.add(kbG);

    pcLight = new THREE.PointLight(0xa855f7, 0, 4.5);
    pcLight.position.set(0.1, 1.55, -2.35);
    pcG.add(pcLight);
    pcG.traverse(o => { if (o.isMesh) o.userData.act = 'gamingpc'; });
    scene.add(pcG); props.gamingpc = pcG; clickables.push(pcG);

    // 4. Kursi Gaming gaya racing (menggantikan chairG saat aktif)
    const gChair = new THREE.Group();
    const gcDark = mat(0x111827, { rough: 0.65 }), gcRed = mat(0xe11d48, { rough: 0.55 }), gcMet = mat(0x475569, { metal: 0.65 });
    gChair.add(cyl(0.42, 0.42, 0.05, gcMet, 0, 0.04, 0, 5));
    gChair.add(cyl(0.055, 0.055, 0.48, gcMet, 0, 0.28, 0));
    gChair.add(box(0.76, 0.12, 0.72, gcDark, 0, 0.55, 0));
    gChair.add(box(0.10, 0.15, 0.72, gcRed, -0.35, 0.58, 0));
    gChair.add(box(0.10, 0.15, 0.72, gcRed, 0.35, 0.58, 0));
    gChair.add(box(0.62, 1.08, 0.11, gcDark, 0, 1.12, 0.34));
    gChair.add(box(0.11, 1.04, 0.14, gcRed, -0.33, 1.12, 0.31));
    gChair.add(box(0.11, 1.04, 0.14, gcRed, 0.33, 1.12, 0.31));
    gChair.add(box(0.40, 0.14, 0.09, gcRed, 0, 1.48, 0.27)); // bantal kepala
    gChair.add(box(0.46, 0.16, 0.08, gcRed, 0, 0.76, 0.27)); // bantal pinggang
    // Sandaran tangan 4D
    for (const s of [-1, 1]) {
      gChair.add(box(0.06, 0.28, 0.06, gcMet, s * 0.40, 0.69, 0.05));
      gChair.add(box(0.09, 0.05, 0.36, gcDark, s * 0.40, 0.84, 0.02));
    }
    gChair.position.set(CHAIR.x, 0, CHAIR.z);
    scene.add(gChair); props.gamingchair = gChair;

    // 5. Sofa 2-Seater Modern di area ruang santai menghadap TV
    const sofaG = new THREE.Group();
    const sfBody = mat(0x283852, { rough: 0.88 }), sfCush = mat(0x334766, { rough: 0.92 }), sfLeg = mat(0x8b5e3c, { rough: 0.65 });
    [[-1.02, -0.38], [1.02, -0.38], [-1.02, 0.38], [1.02, 0.38]].forEach(([x, z]) => sofaG.add(cyl(0.04, 0.025, 0.18, sfLeg, x, 0.09, z, 8)));
    sofaG.add(box(2.36, 0.22, 1.02, sfBody, 0, 0.28, 0));
    sofaG.add(box(0.98, 0.16, 0.82, sfCush, -0.51, 0.46, -0.05));
    sofaG.add(box(0.98, 0.16, 0.82, sfCush, 0.51, 0.46, -0.05));
    sofaG.add(box(2.36, 0.66, 0.22, sfBody, 0, 0.68, 0.40));
    sofaG.add(box(0.96, 0.44, 0.16, sfCush, -0.51, 0.74, 0.28));
    sofaG.add(box(0.96, 0.44, 0.16, sfCush, 0.51, 0.74, 0.28));
    sofaG.add(box(0.22, 0.46, 1.02, sfBody, -1.07, 0.56, 0));
    sofaG.add(box(0.22, 0.46, 1.02, sfBody, 1.07, 0.56, 0));
    // Bantal aksen
    const pil1 = box(0.32, 0.30, 0.12, mat(0xf59e0b, { rough: 0.9 }), -0.78, 0.68, 0.14); pil1.rotation.z = 0.22; pil1.rotation.y = 0.25; sofaG.add(pil1);
    const pil2 = box(0.32, 0.30, 0.12, mat(0x38bdf8, { rough: 0.9 }), 0.78, 0.68, 0.14); pil2.rotation.z = -0.22; pil2.rotation.y = -0.25; sofaG.add(pil2);
    sofaG.position.set(4.25, 0, 1.35);
    scene.add(sofaG); props.sofa = sofaG;

    // 6. Kulkas Mini di ujung kanan belakang (SPOT 'fridge' -> act 'eat')
    const frG = new THREE.Group();
    const frM = mat(0xe2e8f0, { rough: 0.28, metal: 0.25 }), frChrome = mat(0x94a3b8, { metal: 0.85, rough: 0.2 });
    frG.add(box(0.78, 1.30, 0.72, frM, 0, 0.65, 0));
    frG.add(box(0.79, 0.025, 0.02, mat(0x475569), 0, 0.90, 0.355)); // pemisah freezer
    frG.add(box(0.035, 0.22, 0.05, frChrome, -0.28, 1.08, 0.38));
    frG.add(box(0.035, 0.44, 0.05, frChrome, -0.28, 0.62, 0.38));
    // Magnet hiasan & indikator dingin
    frG.add(box(0.07, 0.07, 0.02, new THREE.MeshBasicMaterial({ color: 0x38bdf8 }), 0.16, 1.06, 0.365));
    frG.add(box(0.08, 0.06, 0.02, new THREE.MeshBasicMaterial({ color: 0xf59e0b }), 0.06, 0.74, 0.365));
    frG.add(box(0.06, 0.08, 0.02, new THREE.MeshBasicMaterial({ color: 0x34d399 }), 0.20, 0.68, 0.365));
    frG.position.set(5.95, 0, -2.95);
    frG.traverse(o => { if (o.isMesh) o.userData.spot = 'fridge'; });
    scene.add(frG); props.fridge = frG; clickables.push(frG);

    syncProps();
    updateDayNight();
  }

  function syncDevices() {
    if (!scene) return;
    const dev = ensureDev();
    const m = ((typeof P !== 'undefined' && P && typeof P.minutes === 'number') ? P.minutes : 480) % 1440;
    const night = m >= 1140 || m < 360;

    // AC
    const acOn = !!(props.ac?.visible && dev.ac);
    if (acLedMat) acLedMat.color.setHex(acOn ? 0x38bdf8 : 0x334155);
    if (acDispMat) acDispMat.opacity = acOn ? 0.95 : 0.12;
    if (acParticles) acParticles.visible = acOn;

    // Smart TV
    const tvOn = !!(props.tv?.visible && dev.tv);
    if (tvScreenMat) {
      tvScreenMat.color.setHex(tvOn ? 0xffffff : 0x0b0f17);
      tvScreenMat.emissive.setHex(tvOn ? 0xffffff : 0x000000);
      tvScreenMat.emissiveIntensity = tvOn ? 0.85 : 0;
    }
    if (tvLedMat) tvLedMat.color.setHex(tvOn ? 0x34d399 : 0xef4444);
    if (tvLight) tvLight.intensity = tvOn ? (night ? 1.15 : 0.55) : 0;

    // Gaming PC
    const pcOn = !!(props.gamingpc?.visible && dev.pc);
    pcScreenMats.forEach(sm => {
      sm.color.setHex(pcOn ? 0x1e293b : 0x090d16);
      sm.emissiveIntensity = pcOn ? 0.92 : 0;
    });
    if (pcLight) pcLight.intensity = pcOn ? (night ? 0.9 : 0.45) : 0;
    if (!pcOn) pcRgbMats.forEach(rm => rm.color.setHex(0x1f2937));
  }

  function syncProps() {
    if (!scene) return;
    const eq = P.equipped || {};
    Object.entries(props).forEach(([k, g]) => { g.visible = !!(P.items && P.items[k]) && eq[k] !== false; });
    if (catBowlG) catBowlG.visible = !!props.cat?.visible;
    if (chairG && props.gamingchair) chairG.visible = !props.gamingchair.visible;
    if (lapG) {
      if (props.gamingpc?.visible) { lapG.position.set(-0.46, 1.0, -2.26); lapG.rotation.y = 0.28; }
      else { lapG.position.set(0.25, 1.0, -2.42); lapG.rotation.y = 0; }
    }
    if (playerRig) {
      applyRigStyle(playerRig, {
        avatarColor: AVATARS[P.avatar] || AVATARS.sky,
        outfit: P.outfit || 'casual',
        hairStyle: P.hairStyle || 'short',
        hairColor: P.hairColor || '#231712'
      });
    } else if (torsoM) {
      torsoM.color.set(AVATARS[P.avatar] || AVATARS.sky);
    }
    const cfg = P.roomCfg || {};
    const wc = WALLS[cfg.wall] || WALLS.navy;
    if (wallBackM) wallBackM.color.setHex(wc[0]);
    if (wallLeftM) wallLeftM.color.setHex(wc[1]);
    if (floorM) floorM.color.setHex(FLOORS[cfg.floor] || FLOORS.oak);
    syncDevices();
    updateDayNight();
  }

  function updateDayNight() {
    if (!scene) return;
    const dev = ensureDev();
    const lightOn = !!dev.light;
    const m = ((typeof P !== 'undefined' && P && typeof P.minutes === 'number') ? P.minutes : 480) % 1440;
    const night = m >= 1140 || m < 360, dusk = (m >= 1020 && m < 1140) || (m >= 360 && m < 450);
    const w = getWeather();

    if (winMat) {
      const winHex = w === 'hujan'
        ? (night ? 0x050914 : dusk ? 0x3b4259 : 0x475569)
        : w === 'mendung'
          ? (night ? 0x070c1a : dusk ? 0x64556b : 0x64748b)
          : (night ? 0x0b1530 : dusk ? 0xfb923c : 0x7dd3fc);
      winMat.color.setHex(winHex);
    }
    if (winRainGroup) winRainGroup.visible = w === 'hujan';
    if (doorBackMat) {
      const doorHex = w === 'hujan'
        ? (night ? 0x040710 : dusk ? 0x22293a : 0x1e293b)
        : w === 'mendung'
          ? (night ? 0x050914 : dusk ? 0x2e2a36 : 0x334155)
          : (night ? 0x070d1d : dusk ? 0x452822 : 0x1e3a5f);
      doorBackMat.color.setHex(doorHex);
    }
    if (scene.background) {
      scene.background.setHex(night ? (lightOn ? 0x0b1120 : 0x04070f) : dusk ? (lightOn ? 0x151324 : 0x090814) : (lightOn ? 0x0e172a : 0x080e1a));
    }
    const ambWeather = w === 'hujan' ? 0.84 : w === 'mendung' ? 0.90 : 1.0;
    if (ambientLight) {
      ambientLight.intensity = (night ? (lightOn ? 0.44 : 0.11) : dusk ? (lightOn ? 0.50 : 0.22) : (lightOn ? 0.60 : 0.32)) * ambWeather;
    }
    if (sunLight) {
      const baseSun = night ? (lightOn ? 0.24 : 0.10) : dusk ? (lightOn ? 0.58 : 0.36) : (lightOn ? 0.92 : 0.65);
      const sunMul = w === 'hujan' ? (night ? 0.65 : 0.42) : w === 'mendung' ? (night ? 0.78 : 0.62) : 1.0;
      sunLight.intensity = baseSun * sunMul;
      const sunHex = w === 'hujan'
        ? (night ? 0x475569 : dusk ? 0x64748b : 0x93c5fd)
        : w === 'mendung'
          ? (night ? 0x64748b : dusk ? 0x94a3b8 : 0xcbd5e1)
          : (night ? 0x93c5fd : dusk ? 0xfdba74 : 0xfff7ed);
      sunLight.color.setHex(sunHex);
    }
    if (fillLight) fillLight.intensity = lightOn ? (night ? 0.28 : 0.32) : (night ? 0.05 : 0.10);
    if (ceilLight) ceilLight.intensity = lightOn ? (night ? 1.38 : dusk ? 1.05 : 0.72) : 0;
    if (ceilBulbMat) {
      ceilBulbMat.emissiveIntensity = lightOn ? 1.0 : 0.0;
      ceilBulbMat.color.setHex(lightOn ? 0xfffbeb : 0x475569);
    }
    if (switchRocker) switchRocker.rotation.z = lightOn ? 0.26 : -0.26;
    if (switchLedMat) switchLedMat.color.setHex(lightOn ? 0x34d399 : 0xef4444);
    if (lampLight) lampLight.intensity = props.lamp?.visible ? (night ? 1.55 : lightOn ? 0.55 : 1.05) : 0;

    updateClockHands();
    syncDevices();
  }

  const free = (x, z) =>
    x > ROOM.minX + 0.35 && x < ROOM.maxX - 0.35 && z > ROOM.minZ + 0.35 && z < ROOM.maxZ - 0.35 &&
    !BLOCKS.some(([a, b, c, d, need]) => (!need || props[need]?.visible) && x > a && x < b && z > c && z < d);
  const heading = (dx, dz) => Math.atan2(-dx, -dz);
  function getUp() { if (!seated) return; seated = false; charG.position.set(CHAIR.x - 0.85, 0, -0.85); }

  // Berjalan ke benda lalu memainkan animasinya
  function perform(kind) {
    if (!charG) return;
    if (kind === 'eat' && props.fridge?.visible) {
      const dF = Math.hypot(SPOTS.fridge.stand[0] - charG.position.x, SPOTS.fridge.stand[1] - charG.position.z);
      const dS = Math.hypot(SPOTS.eat.stand[0] - charG.position.x, SPOTS.eat.stand[1] - charG.position.z);
      if (Date.now() < preferFridgeUntil || dF < dS) kind = 'fridge';
    }
    const sp = SPOTS[kind]; if (!sp) return;
    doorJob = null;
    getUp();
    job = { kind, sp, phase: 'go', t: 0 }; state = 'walk'; walkTarget = { x: sp.stand[0], z: sp.stand[1] };
  }
  function setState(next, target) {
    if (!charG) return;
    if (next === 'coffee') return perform('coffee');
    doorJob = null;
    job = null; state = next; stateT = 0;
    if (target) { getUp(); walkTarget = target; }
    if (next === 'sit' || next === 'type') { seated = true; }
    if (next === 'sleep') seated = false;
  }

  function openDoor(cb) {
    if (!active || !scene || !charG || !window.THREE) {
      if (typeof cb === 'function') cb();
      return;
    }
    job = null;
    getUp();
    walkTarget = { x: SPOTS.outside.stand[0], z: SPOTS.outside.stand[1] };
    state = 'walk';
    doorJob = { phase: 'walk', cb, t: 0 };
  }

  function toggle(name) {
    const dev = ensureDev();
    const key = name === 'gamingpc' ? 'pc' : name;
    if (!(key in dev)) return false;
    dev[key] = !dev[key];
    if (scene) {
      syncDevices();
      updateDayNight();
    }
    return dev[key];
  }

  function setMood(m = {}) {
    if (!m || typeof m !== 'object') return;
    if ('hungry' in m) mood.hungry = !!m.hungry;
    if ('tired' in m) mood.tired = !!m.tired;
  }

  function orbit(dYaw = 0, dPitch = 0) {
    if (!scene) return;
    const dy = Number(dYaw) || 0, dp = Number(dPitch) || 0;
    if (camMode === 'bebas') {
      yaw += dy;
      pitch = Math.max(0.16, Math.min(1.25, pitch + dp));
    } else if (camMode === 'atas') {
      sway.yaw += dy;
      sway.pitch = Math.max(-0.25, Math.min(0.85, sway.pitch + dp));
    } else {
      sway.yaw = Math.max(-1.4, Math.min(1.4, sway.yaw + dy));
      sway.pitch = Math.max(-0.55, Math.min(0.65, sway.pitch + dp));
    }
  }

  /* ---------- Sistem Pengunjung 3D (Teman Berkunjung ke Kamar) ---------- */
  const visBusyDoor = () => !!(vis && (vis.phase === 'entering' || vis.phase === 'leaving') && vis.rig.root.position.x < -2.3);

  function disposeVisitor() {
    if (!vis) return;
    if (scene && vis.rig?.root) scene.remove(vis.rig.root);
    if (vis.badge?.tex) vis.badge.tex.dispose();
    if (vis.badge?.sprite?.material) vis.badge.sprite.material.dispose();
    vis = null;
  }

  const visitor = {
    enter(opts = {}) {
      if (!scene || !window.THREE) return;
      disposeVisitor();
      const rawCol = opts.color;
      const shirtHex = (typeof AVATARS !== 'undefined' && AVATARS[rawCol]) || rawCol || 0x38bdf8;
      const defaultHair = (opts.gender === 'f' || opts.gender === 'female' || opts.gender === 'perempuan') ? 0x2a1810 : 0x1e1410;
      const hairHex = opts.hair || defaultHair;
      const rig = makeRig(shirtHex, hairHex, { gender: opts.gender, pants: 0x334155 });
      const badge = makeNameBadge(opts.name || 'Teman');
      rig.root.add(badge.sprite);
      rig.root.position.set(-4.35, 0, -1.95);
      rig.root.rotation.y = heading(1, 0);
      scene.add(rig.root);

      const useSofa = !!props.sofa?.visible;
      const wps = useSofa
        ? [{ x: -2.85, z: -1.75 }, { x: 0.2, z: 0.35 }, { x: 2.2, z: 0.65 }, { x: 3.65, z: 0.55 }]
        : [{ x: -2.85, z: -1.75 }, { x: 0.2, z: 0.35 }, { x: 2.2, z: 0.90 }];

      vis = {
        rig, badge, name: opts.name || 'Teman',
        phase: 'entering', waypoints: wps, wpIdx: 0,
        talking: false, useSofa, leaveCb: null, doorOpened: true, doorClosed: false
      };
      doorTarget = 1.28;
      if (typeof beep === 'function') beep('door');
    },
    leave(cb) {
      if (!vis || !scene || !window.THREE) {
        if (typeof cb === 'function') cb();
        return;
      }
      vis.talking = false;
      vis.leaveCb = cb;
      vis.phase = 'leaving';
      vis.doorOpened = false;
      const p = vis.rig.root.position;
      const wps = [];
      if (p.x > 2.8 && p.z > 0.7) wps.push({ x: 3.1, z: 0.45 });
      wps.push({ x: 0.0, z: 0.1 }, { x: -2.95, z: -1.85 }, { x: -4.40, z: -1.95 });
      vis.waypoints = wps;
      vis.wpIdx = 0;
    },
    talk(on) {
      if (!vis) return;
      vis.talking = !!on;
    },
    present() {
      return !!(vis && vis.phase !== 'leaving');
    }
  };

  const ease = (o, k, v, f = 0.18) => { o[k] += (v - o[k]) * f; };
  const turnObj = (obj, to, f = 0.2) => { let d = to - obj.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); obj.rotation.y += d * f; };
  const turn = (to, f = 0.2) => turnObj(charG, to, f);

  function updateBlink(rig, t, forceClosed, openScale = 1) {
    if (!rig || !rig.eyeL || !rig.eyeR) return;
    if (forceClosed) {
      rig.eyeL.scale.y = rig.eyeR.scale.y = 0.1;
      return;
    }
    if (t >= rig.blinkAt) {
      if (t < rig.blinkAt + 0.15) {
        const p = (t - rig.blinkAt) / 0.15;
        const s = Math.max(0.1, Math.abs(p * 2 - 1) * openScale);
        rig.eyeL.scale.y = rig.eyeR.scale.y = s;
        return;
      }
      rig.blinkAt = t + 3 + Math.random() * 2;
    }
    rig.eyeL.scale.y = rig.eyeR.scale.y = openScale;
  }

  function animateRigWalk(rig, t, isPlayer) {
    const sw = Math.sin(t * 9) * 0.6;
    rig.legL.rotation.x = sw; rig.legR.rotation.x = -sw;
    rig.kneeL.rotation.x = -Math.max(0, -sw); rig.kneeR.rotation.x = -Math.max(0, sw);
    rig.armL.rotation.set(-sw * 0.7, 0, -0.06); rig.armR.rotation.set(sw * 0.7, 0, 0.06);
    rig.elbL.rotation.set(0.25, 0, 0); rig.elbR.rotation.set(0.25, 0, 0);
    rig.root.position.y = Math.abs(Math.sin(t * 9)) * 0.04;
    if (isPlayer) {
      stepAcc += 0.016; if (stepAcc > 0.34) { stepAcc = 0; if (typeof beep === 'function') beep('step'); }
    }
  }

  function updateVisitor(dt, t) {
    if (!vis) return;
    const r = vis.rig, root = r.root;
    r.upperG.position.y = 0.72 + Math.sin(t * 2.1 + 1.1) * 0.011;
    r.upperG.rotation.set(0, 0, 0);
    r.headG.rotation.set(0, 0, 0);
    r.elbL.rotation.set(0.1, 0, 0); r.elbR.rotation.set(0.1, 0, 0);
    r.mouth.scale.set(1, 1, 1);
    updateBlink(r, t, false, 1);

    if (vis.phase === 'entering' || vis.phase === 'leaving') {
      const wp = vis.waypoints[vis.wpIdx];
      if (!wp) {
        if (vis.phase === 'entering') {
          if (!vis.doorClosed && !doorJob) { doorTarget = 0; vis.doorClosed = true; }
          vis.phase = (vis.useSofa && props.sofa?.visible) ? 'seated' : 'idle';
        } else {
          const fn = vis.leaveCb;
          disposeVisitor();
          if (!doorJob) doorTarget = 0;
          if (typeof fn === 'function') fn();
        }
        return;
      }
      const dx = wp.x - root.position.x, dz = wp.z - root.position.z, d = Math.hypot(dx, dz);
      if (d < 0.14) {
        vis.wpIdx++;
      } else {
        const step = Math.min(d, 2.25 * dt);
        root.position.x += (dx / d) * step;
        root.position.z += (dz / d) * step;
        turnObj(root, heading(dx, dz), 0.26);
        animateRigWalk(r, t, false);
      }
      if (vis.phase === 'entering' && !vis.doorClosed && root.position.x > -2.65 && !doorJob) {
        doorTarget = 0; vis.doorClosed = true;
      }
      if (vis.phase === 'leaving' && !vis.doorOpened && root.position.x < -2.35) {
        doorTarget = 1.28; vis.doorOpened = true;
        if (typeof beep === 'function') beep('door');
      }
      return;
    }

    // Jika sofa disembunyikan saat pengunjung duduk, berdiri rapi
    if (vis.phase === 'seated' && !props.sofa?.visible) {
      vis.phase = 'idle';
      root.position.set(2.2, 0, 0.9);
    }

    const toPlayer = heading(charG.position.x - root.position.x, charG.position.z - root.position.z);
    if (vis.phase === 'seated') {
      ease(root.position, 'x', 3.72, 0.14);
      ease(root.position, 'z', 1.18, 0.14);
      ease(root.position, 'y', -0.06, 0.16);
      turnObj(root, 0.28, 0.14); // menghadap ruang & TV sambil agak menyerong ke pemain
      r.legL.rotation.x = r.legR.rotation.x = 1.48;
      r.kneeL.rotation.x = r.kneeR.rotation.x = -1.48;
      let rel = toPlayer - root.rotation.y; rel = Math.atan2(Math.sin(rel), Math.cos(rel));
      r.headG.rotation.y = Math.max(-0.65, Math.min(0.65, rel));
    } else {
      ease(root.position, 'y', 0, 0.18);
      for (const l of [r.legL, r.legR, r.kneeL, r.kneeR]) ease(l.rotation, 'x', 0, 0.18);
      turnObj(root, toPlayer, 0.15);
    }

    if (vis.talking) {
      r.mouth.scale.set(1.1, 1 + Math.abs(Math.sin(t * 13)) * 2.3 + Math.abs(Math.sin(t * 7.2)) * 0.7, 1);
      r.headG.rotation.x = Math.sin(t * 4.5) * 0.12;
      r.headG.rotation.z = Math.sin(t * 2.7) * 0.08;
      r.armR.rotation.set(0.65 + Math.sin(t * 5.2) * 0.28, 0, 0.14 + Math.sin(t * 3.1) * 0.16);
      r.elbR.rotation.set(1.05 + Math.sin(t * 6.4) * 0.30, 0, 0);
      r.armL.rotation.set(0.45 + Math.cos(t * 4.1) * 0.22, 0, -0.14 - Math.cos(t * 2.9) * 0.14);
      r.elbL.rotation.set(0.85 + Math.cos(t * 5.3) * 0.25, 0, 0);
    } else {
      r.armL.rotation.set(Math.sin(t * 1.4) * 0.03, 0, -0.08);
      r.armR.rotation.set(Math.sin(t * 1.4 + 0.5) * 0.03, 0, 0.08);
    }
  }

  function move(dt, t) {
    let x = input.x + (keys.has('d') || keys.has('arrowright') ? 1 : 0) - (keys.has('a') || keys.has('arrowleft') ? 1 : 0);
    let y = input.y + (keys.has('w') || keys.has('arrowup') ? 1 : 0) - (keys.has('s') || keys.has('arrowdown') ? 1 : 0);
    const len = Math.hypot(x, y);
    if (len < 0.15 || state === 'sleep') return false;
    x /= Math.max(1, len); y /= Math.max(1, len);
    getUp(); job = null; doorJob = null;
    let dx, dz;
    if (camMode === 'belakang' || camMode === 'mata') {      // kendali karakter: maju/mundur + belok
      charG.rotation.y -= x * 2.4 * dt;
      dx = -Math.sin(charG.rotation.y) * y; dz = -Math.cos(charG.rotation.y) * y;
    } else {                                                 // relatif terhadap layar
      const a = camMode === 'depan' ? 0 : camMode === 'atas' ? sway.yaw : yaw;
      dx = Math.cos(a) * x - Math.sin(a) * y; dz = -Math.sin(a) * x - Math.cos(a) * y;
      if (Math.hypot(dx, dz) > 0.05) turn(heading(dx, dz), 0.25);
    }
    const sp = (mood.tired ? 1.75 : 2.2) * dt;
    const nx = charG.position.x + dx * sp, nz = charG.position.z + dz * sp;
    if (free(nx, charG.position.z)) charG.position.x = nx;
    if (free(charG.position.x, nz)) charG.position.z = nz;
    state = 'move';
    return true;
  }

  const relax = () => { for (const l of [legL, legR, kneeL, kneeR]) ease(l.rotation, 'x', 0); };

  function applyIdleGlance(t) {
    if (!cam || camMode === 'mata') return;
    const toCam = heading(cam.position.x - charG.position.x, cam.position.z - charG.position.z);
    let rel = toCam - charG.rotation.y;
    rel = Math.atan2(Math.sin(rel), Math.cos(rel));
    const wave = 0.5 + 0.5 * Math.sin(t * 0.55);
    const targetYaw = Math.abs(rel) < 1.8 ? Math.max(-0.42, Math.min(0.42, rel * 0.45)) * wave : Math.sin(t * 0.5) * 0.14;
    headGlanceYaw += (targetYaw - headGlanceYaw) * 0.06;
    headG.rotation.y += headGlanceYaw;
  }

  function applyMoodIdle(t) {
    let eyeOpen = mood.tired ? 0.76 : 1;
    let doingGesture = false;
    // Lapar: secara berkala pegang perut & membungkuk sedikit
    if (mood.hungry) {
      const cy = t % 7.4;
      if (cy < 2.4) {
        doingGesture = true;
        const env = Math.sin((cy / 2.4) * Math.PI);
        armR.rotation.set(0.55 * env + Math.sin(t * 7) * 0.06 * env, 0, -0.44 * env);
        elbR.rotation.set(1.05 * env, 0, -0.42 * env);
        upperG.rotation.x -= 0.22 * env;
        headG.rotation.x -= 0.18 * env;
      }
    }
    // Lelah: postur lebih lesu + menguap berkala (tangan ke mulut & kepala miring)
    if (mood.tired) {
      upperG.rotation.x -= 0.11;
      headG.rotation.x -= 0.12;
      const ycy = (t + 3.4) % 8.4;
      if (!doingGesture && ycy < 2.5) {
        const env = Math.sin((ycy / 2.5) * Math.PI);
        armR.rotation.set(1.02 * env, 0, -0.26 * env);
        elbR.rotation.set(1.52 * env, 0, -0.24 * env);
        headG.rotation.x += 0.28 * env;
        headG.rotation.z += 0.14 * env;
        playerRig.mouth.scale.set(1 + 0.3 * env, 1 + 2.8 * env, 1);
        eyeOpen = Math.min(eyeOpen, Math.max(0.18, 1 - 0.78 * env));
      }
    }
    return eyeOpen;
  }

  function idle(t) {
    relax(); ease(charG.position, 'y', 0);
    const spd = mood.tired ? 0.9 : 1.5;
    armL.rotation.set(Math.sin(t * spd) * 0.03, 0, -0.08);
    armR.rotation.set(Math.sin(t * spd) * 0.03, 0, 0.08);
    elbL.rotation.set(0.1, 0, 0); elbR.rotation.set(0.1, 0, 0);
  }
  function sitPose() {
    ease(charG.position, 'x', CHAIR.x, 0.14); ease(charG.position, 'z', CHAIR.z, 0.14); ease(charG.position, 'y', -0.02);
    turn(0);
    legL.rotation.x = legR.rotation.x = 1.5; kneeL.rotation.x = kneeR.rotation.x = -1.5;
  }

  // Animasi memakai benda: 0-0.9 dtk ambil, tengah gunakan, akhir kembalikan
  function useItem(t) {
    const { kind, sp } = job, u = job.t, end = sp.dur, holding = u > 0.55 && u < end - 0.4;
    const itemKey = kind === 'fridge' ? 'eat' : kind;
    turn(heading(sp.look[0] - sp.stand[0], sp.look[1] - sp.stand[1]));
    idle(t);
    const reach = Math.max(0, Math.sin(Math.min(1, u / 1.1) * Math.PI), Math.sin(Math.max(0, Math.min(1, (u - end + 0.9) / 0.9)) * Math.PI));
    let bend = reach * (kind === 'petCat' ? 1.1 : kind === 'feedCat' ? 0.92 : 0.35), rx = 0.1 + reach * 1.2, ry = 0, rz = 0.06, ex = 0.15, head = -reach * 0.25;
    if (holding && u > 1.1 && u < end - 0.9) {
      const sip = (Math.sin((u - 1.1) * 3.4 - Math.PI / 2) + 1) / 2;
      if (itemKey === 'coffee' || itemKey === 'water') { rx = 0.55 + sip * 0.55; ex = 1.0 + sip * 0.85; head = sip * 0.28; }
      if (itemKey === 'eat') { rx = 0.5 + sip * 0.5; ex = 1.1 + sip * 0.9; head = Math.sin(u * 14) * 0.05; }
      if (itemKey === 'read') { rx = 0.55; ex = 1.15; head = -0.38; armL.rotation.set(0.55, 0, 0.3); elbL.rotation.x = 1.15; }
      if (itemKey === 'plant') { rx = 0.95 + Math.sin(u * 5) * 0.1; ex = 0.3; bend = 0.3; head = -0.3; }
      if (itemKey === 'petCat') { rx = 1.2 + Math.sin(u * 9) * 0.25; bend = 1.1; head = -0.3; }
    }
    if (holding && itemKey === 'cook' && u > 0.7 && u < end - 0.55) {
      bend = 0.22; head = -0.32;
      rx = 0.85 + Math.sin(u * 5.6) * 0.16;
      ry = Math.cos(u * 5.6) * 0.24;
      ex = 0.68 + Math.sin(u * 5.6) * 0.12;
      armL.rotation.set(0.42, 0, -0.14); elbL.rotation.x = 0.72;
    }
    if (holding && itemKey === 'feedCat' && u > 0.65 && u < end - 0.45) {
      bend = 0.95; head = -0.34;
      rx = 1.05 + Math.sin(u * 8) * 0.16;
      rz = -0.32 - Math.sin(u * 6) * 0.18;
      ex = 0.45;
    }
    armR.rotation.set(rx, ry, rz); elbR.rotation.set(ex, 0, 0);
    upperG.rotation.x = -bend; headG.rotation.x = head;
    if (itemKey === 'petCat' || itemKey === 'feedCat') { legL.rotation.x = legR.rotation.x = bend * 0.9; kneeL.rotation.x = kneeR.rotation.x = -bend * 1.6; charG.position.y = -bend * 0.22; }
    if (holding) {
      if (itemKey === 'coffee') { handCup.visible = true; deskCup.visible = false; }
      else if (handItem[itemKey]) { handItem[itemKey].visible = true; if (kind !== 'fridge' && tableItems[itemKey]) tableItems[itemKey].visible = false; }
    }
    if (u >= end) { job = null; state = 'stand'; stateT = 0; }
  }

  const lens = f => { if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix(); } };
  function placeCamera() {
    const k = 0.14, aspect = cam.aspect || 1, zoomRatio = dist / 10.6;
    const ry = charG.rotation.y, fx = -Math.sin(ry), fz = -Math.cos(ry), c = charG.position;
    let pos, look;
    if (ceilFixture) ceilFixture.visible = camMode !== 'atas';

    if (camMode === 'belakang' || camMode === 'depan') {
      const sign = camMode === 'depan' ? 1 : -1, d = 2.9 * zoomRatio;
      const a = ry + sway.yaw, fx2 = -Math.sin(a), fz2 = -Math.cos(a);
      const h = Math.max(1.3, Math.min(4.2, 2.35 + sway.pitch * 2.2));
      pos = new THREE.Vector3(Math.max(-4.2, Math.min(6.2, c.x + sign * fx2 * d)), h, Math.max(-3.2, Math.min(4.2, c.z + sign * fz2 * d)));
      look = new THREE.Vector3(c.x - sign * fx2 * 0.4, 1.15 - sway.pitch * 0.5, c.z - sign * fz2 * 0.4);
    } else if (camMode === 'mata') {
      const h = seated ? 1.42 : 1.6, a = ry + sway.yaw;
      const sp = Math.max(-0.65, Math.min(0.65, sway.pitch));
      pos = new THREE.Vector3(c.x + fx * 0.1, h, c.z + fz * 0.1);
      look = new THREE.Vector3(pos.x - Math.sin(a), h - 0.38 - sp * 1.4, pos.z - Math.cos(a));
      lens(70); cam.position.copy(pos); cam.lookAt(look); headG.visible = false; return;
    } else if (camMode === 'atas') {
      const d = Math.max(9.2, dist * 1.16 * Math.max(1, 0.95 / aspect));
      const a = sway.yaw, tilt = Math.max(0.06, Math.min(0.55, 0.18 + sway.pitch * 0.45));
      pos = new THREE.Vector3(ROOM.cx + Math.sin(a) * Math.sin(tilt) * d, Math.cos(tilt) * d + 1.0, 0.35 + Math.cos(a) * Math.sin(tilt) * d);
      look = new THREE.Vector3(ROOM.cx, 0.2, 0.35);
    } else {
      const d = dist * Math.max(1, 1.05 / aspect), a = yaw + sway.yaw, p = Math.max(0.16, Math.min(1.25, pitch + sway.pitch));
      pos = new THREE.Vector3(ROOM.cx + Math.sin(a) * Math.cos(p) * d, Math.sin(p) * d + 1.1, 0.15 + Math.cos(a) * Math.cos(p) * d);
      look = new THREE.Vector3(ROOM.cx, 0.95, 0.15);
    }
    headG.visible = true; lens(42);
    cam.position.lerp(pos, k * 1.4); cam.lookAt(look);
  }

  function animate(now) {
    raf = requestAnimationFrame(animate);
    if (!active || !renderer || !container?.isConnected) { last = now; return; }
    const t = now * 0.001, dt = Math.min(0.05, (now - (last || now)) / 1000); last = now; stateT += dt;
    const dev = ensureDev();
    if (typeof P !== 'undefined' && P && WEATHERS.includes(P.weather) && P.weather !== curWeather) setWeather(P.weather);

    // Animasi properti & perangkat kamar
    if (screenMat) screenMat.color.setHSL(0.55 + Math.sin(t * 2) * 0.02, 0.85, 0.56 + Math.sin(t * 7) * 0.04);
    serverLeds.forEach((l, i) => { l.visible = Math.sin(t * (4 + i * 2.3)) > -0.2; });
    if (props.rgb?.visible) props.rgb.material.color.setHSL((t * 0.12) % 1, 0.85, 0.62);
    const feedingCat = state === 'use' && job?.kind === 'feedCat';
    if (catG?.visible) {
      if (feedingCat) {
        catG.position.y = 0.03 + Math.abs(Math.sin(t * 11)) * 0.24;
        catG.rotation.y = Math.sin(t * 10) * 0.18;
        catG.rotation.z = Math.sin(t * 11) * 0.10;
      } else {
        catG.position.y = 0.03 + Math.abs(Math.sin(t * 2.2)) * 0.03;
        catG.rotation.y = Math.sin(t * 0.8) * 0.25;
        catG.rotation.z = 0;
      }
    }
    if (catKibbleM) catKibbleM.scale.y = feedingCat ? (1 + Math.min(0.65, (job?.t || 0) * 0.3)) : 1;
    steamGroup.visible = true;
    steamGroup.children.forEach((s, i) => { const p = (t * 0.5 + i * 0.25) % 1; s.position.y = p * 0.55; s.material.opacity = (1 - p) * 0.45; });
    // Animasi kompor induksi & uap panci dapur mini
    const cooking = state === 'use' && job?.kind === 'cook';
    if (cookBurnerMat) cookBurnerMat.color.setHex(cooking ? 0xff4500 : 0x7c2d12);
    if (cookSteamGroup) {
      cookSteamGroup.visible = true;
      const spd = cooking ? 0.95 : 0.36;
      const maxOp = cooking ? 0.58 : 0.22;
      const maxH = cooking ? 0.68 : 0.34;
      cookSteamGroup.children.forEach((s, i) => {
        const p = (t * spd + i * 0.2) % 1;
        s.position.set(Math.cos(t * 2 + i * 1.4) * (0.04 + p * 0.05), p * maxH, Math.sin(t * 2 + i * 1.4) * (0.04 + p * 0.05));
        s.scale.setScalar(0.8 + p * (cooking ? 0.85 : 0.35));
        s.material.opacity = Math.sin(p * Math.PI) * maxOp;
      });
    }
    // Animasi hujan 3D di luar jendela saat cuaca 'hujan'
    if (winRainGroup?.visible) {
      winRainGroup.children.forEach(drop => {
        const d = drop.userData;
        const p = (t * d.spd + d.seed) % 1;
        drop.position.set(d.x0 - p * 0.16, 0.56 - p * 1.12, 0);
        drop.material.opacity = Math.sin(p * Math.PI) * 0.68;
      });
    }
    updateClockHands(t);

    // Animasi pintu berengsel
    if (doorPivot) doorPivot.rotation.y += (doorTarget - doorPivot.rotation.y) * Math.min(1, dt * 8);

    // Animasi AC (louver & partikel angin sejuk)
    if (props.ac?.visible) {
      const acOn = !!dev.ac;
      const targetLouver = acOn ? (0.52 + Math.sin(t * 1.5) * 0.24) : 0;
      if (acLouver) acLouver.rotation.x += (targetLouver - acLouver.rotation.x) * Math.min(1, dt * 6);
      if (acParticles) {
        acParticles.visible = acOn;
        if (acOn) {
          acParticles.children.forEach(pm => {
            const p = (t * 0.55 + pm.userData.seed) % 1;
            pm.position.set(pm.userData.lane + Math.sin(t * 2.5 + pm.userData.seed * 6) * 0.06, -p * 1.25, p * 1.35);
            pm.material.opacity = Math.sin(p * Math.PI) * 0.42;
          });
        }
      }
    }

    // Animasi Smart TV (layar berwarna saat menyala)
    if (props.tv?.visible && dev.tv) {
      if (t - tvDrawT > 0.11) { tvDrawT = t; drawTvScreen(t); }
      if (tvLight) tvLight.color.setHSL((t * 0.08) % 1, 0.72, 0.62);
    }

    // Animasi Gaming PC RGB
    if (props.gamingpc?.visible && dev.pc) {
      pcRgbMats.forEach((rm, i) => rm.color.setHSL((t * 0.16 + i * 0.14) % 1, 0.9, 0.58));
      pcScreenMats.forEach((sm, i) => sm.emissive.setHSL((0.56 + i * 0.18 + Math.sin(t * 1.1) * 0.05) % 1, 0.85, 0.52));
      pcFanMeshes.forEach((f, i) => { f.rotation.z = t * (5 + i); });
      if (pcLight) pcLight.color.setHSL((t * 0.16) % 1, 0.85, 0.6);
    }

    // Reset pose frame karakter pemain
    handCup.visible = false; handPhone.visible = false; deskCup.visible = true; zzzGroup.visible = false;
    Object.values(handItem).forEach(m => m.visible = false);
    Object.values(tableItems).forEach(m => m.visible = true);
    charG.rotation.x = charG.rotation.z = 0; headG.rotation.set(0, 0, 0); upperG.rotation.set(0, 0, 0);
    elbL.rotation.set(0, 0, 0); elbR.rotation.set(0, 0, 0);
    playerRig.mouth.scale.set(1, 1, 1);

    // Napas halus tubuh bagian atas
    const brRate = mood.tired ? 1.5 : 2.2;
    upperG.position.y = 0.72 + Math.sin(t * brRate) * 0.012;
    upperG.scale.y = 1 + Math.sin(t * brRate) * 0.01;
    let eyeOpen = 1;

    if (move(dt, t)) animateRigWalk(playerRig, t, true);
    else if (state === 'move') { state = 'stand'; stateT = 0; }
    else if (doorJob && doorJob.phase === 'open') {
      idle(t);
      turn(heading(SPOTS.outside.look[0] - SPOTS.outside.stand[0], SPOTS.outside.look[1] - SPOTS.outside.stand[1]), 0.3);
      if (doorJob.t < 0.25) { armR.rotation.set(0.75, 0, 0.05); elbR.rotation.x = 0.35; }
      doorJob.t += dt;
      if (doorJob.t >= 0.4) {
        const fn = doorJob.cb;
        doorJob = null;
        setTimeout(() => { if (!visBusyDoor()) doorTarget = 0; }, 1200);
        if (typeof fn === 'function') fn();
      }
    } else if (state === 'walk' && walkTarget) {
      if (doorJob) doorJob.t += dt;
      const dx = walkTarget.x - charG.position.x, dz = walkTarget.z - charG.position.z, d = Math.hypot(dx, dz);
      if (d < 0.14 || (doorJob && doorJob.t > 3.5)) {
        stateT = 0;
        if (doorJob && doorJob.phase === 'walk') {
          doorTarget = 1.28;
          if (typeof beep === 'function') beep('door');
          doorJob.phase = 'open'; doorJob.t = 0;
          walkTarget = null; state = 'stand';
        } else if (!job) {
          state = 'stand';
        } else if (job.kind === 'laptop') {
          job = null; seated = true; state = 'sit';
        } else if (job.sp.dur) {
          job.phase = 'use'; state = 'use';
        } else {
          if (job.sp?.look) charG.rotation.y = heading(job.sp.look[0] - job.sp.stand[0], job.sp.look[1] - job.sp.stand[1]);
          job = null; state = 'stand';
        }
      } else {
        const step = Math.min(d, 2.4 * dt);
        charG.position.x += dx / d * step; charG.position.z += dz / d * step;
        turn(heading(dx, dz), 0.3); animateRigWalk(playerRig, t, true);
      }
    } else if (state === 'use' && job) { job.t += dt; useItem(t); }
    else if (state === 'sit' || state === 'type') {
      sitPose();
      const spd = state === 'type' ? 16 : 3.5, amp = state === 'type' ? 0.16 : 0.03;
      armL.rotation.set(0.55 + Math.sin(t * spd) * amp * 0.4, 0, 0.05); armR.rotation.set(0.55 - Math.sin(t * spd) * amp * 0.4, 0, -0.05);
      elbL.rotation.x = 1.0 + Math.sin(t * spd) * amp; elbR.rotation.x = 1.0 - Math.sin(t * spd) * amp;
      headG.rotation.x = -0.12 + Math.sin(t * 1.6) * 0.04;
      if (state === 'sit') {
        applyIdleGlance(t);
        if (mood.tired) eyeOpen = 0.78;
      }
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
      charG.position.set(-3.45, 0.82, 2.25); charG.rotation.set(Math.PI / 2, Math.PI, 0);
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
      // diam di tempat: napas, melirik kamera alami, dan gestur kebutuhan lapar/lelah
      if (state !== 'stand') { state = 'stand'; }
      idle(t);
      eyeOpen = applyMoodIdle(t);
      applyIdleGlance(t);
    }

    // Kedipan mata karakter pemain (tertutup saat tidur)
    updateBlink(playerRig, t, state === 'sleep', eyeOpen);

    // Bangun dari kasur: berdiri di samping tempat tidur
    if (state !== 'sleep' && !seated && charG.position.y > 0.5) charG.position.set(-2.05, 0, 1.65);

    // Update pengunjung teman 3D
    updateVisitor(dt, t);

    placeCamera();
    renderer.render(scene, cam);
  }

  // Benda terdekat yang bisa dipakai
  function nearby() {
    if (!active || !charG || state === 'sleep' || state === 'use' || state === 'walk') return null;
    if (seated) return null;
    let best = null, bd = 1.05;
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
      if (camMode === 'bebas') { yaw -= dx * 0.007; pitch = Math.max(0.16, Math.min(1.25, pitch + dy * 0.006)); }
      else if (camMode === 'atas') { sway.yaw -= dx * 0.007; sway.pitch = Math.max(-0.25, Math.min(0.85, sway.pitch + dy * 0.005)); }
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
        if (d.spot) {
          if (d.spot === 'fridge') preferFridgeUntil = Date.now() + 250;
          if (typeof ACT !== 'undefined' && typeof ACT[SPOTS[d.spot].act] === 'function') ACT[SPOTS[d.spot].act]();
          else perform(d.spot);
          return;
        }
        if (d.act) {
          if (typeof ACT !== 'undefined' && typeof ACT[d.act] === 'function') ACT[d.act]();
          else if (d.act === 'light' || d.act === 'ac' || d.act === 'tv' || d.act === 'gamingpc') {
            const on = toggle(d.act);
            if (typeof beep === 'function') beep('click');
            if (typeof say === 'function') {
              const nm = { light: 'Lampu kamar', ac: 'AC', tv: 'Smart TV', gamingpc: 'Gaming PC' };
              say(`${nm[d.act]} ${on ? 'dinyalakan' : 'dimatikan'}.`);
            }
          } else if (SPOTS[d.act]) {
            perform(d.act);
          }
          return;
        }
        if (d.floor) {
          const x = Math.max(ROOM.minX + 0.4, Math.min(ROOM.maxX - 0.4, h.point.x));
          const z = Math.max(ROOM.minZ + 0.4, Math.min(ROOM.maxZ - 0.4, h.point.z));
          if (free(x, z)) setState('walk', { x, z });
          return;
        }
      }
    };
    dom.addEventListener('wheel', e => { e.preventDefault(); zoom(dist + e.deltaY * 0.005); }, { passive: false });
  }
  const zoom = v => { dist = Math.max(4.5, Math.min(16.5, v)); };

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
    if (!visBusyDoor()) doorTarget = 0;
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
    cycleCamera() {
      const m = ['bebas', 'belakang', 'depan', 'mata', 'atas'];
      camMode = m[(m.indexOf(camMode) + 1) % m.length];
      if (!sensorOn) { sway.yaw = 0; sway.pitch = 0; }
      return camMode;
    },
    position: () => charG && { x: charG.position.x, z: charG.position.z, seated },
    orbit, toggle, setMood, openDoor, visitor, setWeather, getWeather
  };
})();
