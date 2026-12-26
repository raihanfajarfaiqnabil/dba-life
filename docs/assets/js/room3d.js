/* ---------- Simulator Kamar 3D (AAA WebGL PBR, IBL, SSAO/Bloom, Articulated Rig & Secondary Motion) ---------- */
const Room3D = (() => {
  let active = false, loading = false, failed = false;
  let renderer, scene, cam, pipeline, raf, container;
  let state = 'sit', stateT = 0, walkTarget = null;
  let playerRig, charG, hipsG, headG, torsoM, armL, armR, legL, legR, handCup, handPhone, deskCup, lapG, chairG;
  let screenMat, winMat, sunLight, hemiLight, fillLight, lampLight, lampShadeMat, ceilLight, ceilFixture, ceilBulbMat;
  let switchRocker, switchLedMat, wallBackM, wallLeftM, floorM, serverLeds = [], catG, zzzGroup;
  let winRainGroup, cookBurnerMat, catBowlG, catKibbleM;
  let clockHour, clockMin, clockSec;
  let doorPivot, doorTarget = 0, doorJob = null, doorBackMat;
  let acLouver, acLedMat, acDispMat;
  let tvScreenMat, tvCanvas, tvCtx, tvTex, tvLedMat, tvLight, tvDrawT = 0;
  let pcScreenMats = [], pcRgbMats = [], pcFanMeshes = [], pcLight;
  let mirrorGroup = null, particlePool = null;
  let props = {}, ray, mouse, clickables = [], preferFridgeUntil = 0;
  // Gerak, fisika locomotion, kamera, sensor, kebutuhan, pengunjung, cuaca, dan aksi
  let upperG, elbL, elbR, kneeL, kneeR, handItem, tableItems = {};
  let camMode = 'bebas', seated = true, job = null, last = 0, sway = { yaw: 0, pitch: 0 }, sensorOn = false, base = null;
  let mood = { hungry: false, tired: false };
  let headGlanceYaw = 0;
  let vis = null, tutorRig = null, beaconG = null, walkStuckT = 0;
  let groutG = null, shellG = null;
  let focusJob = null, serverBoost = 0, fridgeFx = null, acStreaks = null, acSign = null, acSignTemp = 0, notes = [], guitarHome = null;
  const ITEMS = { plant: 'Tanaman hias', lamp: 'Lampu meja', monitor: 'Monitor kedua', espresso: 'Mesin espresso', server: 'Mini server', rgb: 'Lampu RGB', guitar: 'Gitar', ac: 'AC', gamingchair: 'Kursi gaming' };
  let curWeather = 'cerah', lastEnvMood = '', lastFloorKey = '', lastWallKey = '';
  let shakeAmt = 0, steamEmitT = 0, cookEmitT = 0, acEmitT = 0, plantEmitT = 0;
  let pSprinting = false;
  // Pre-allocated scratch vectors for zero-GC animate() loop
  let _camPos = null, _camLook = null, _curCam = null, _curLook = null, _camInit = false, _tmpCol = null, _tmpCol2 = null;

  const WEATHERS = ['cerah', 'mendung', 'hujan'];
  const OUTFITS = ['casual', 'hoodie', 'blazer', 'cyber', 'pajama'];
  const HAIRSTYLES = ['short', 'spiky', 'long', 'bob', 'ponytail'];
  const input = { x: 0, y: 0 }, keys = new Set();

  // Dimensi studio WFH: x [-4.5 .. 6.5] (11m), z [-3.5 .. 4.5] (8m)
  const ROOM = { minX: -4.5, maxX: 6.5, minZ: -3.5, maxZ: 4.5, cx: 1.0, cz: 0.5 };
  const CHAIR = { x: 0.25, z: -1.55 };
  const TUTOR_POS = { x: 2.15, z: -0.35, r: 0.36 };
  // [xMin, xMax, zMin, zMax, optionalPropNeed]
  const BLOCKS = [
    [-4.45, -2.35, 0.05, 3.20, 'bed'],    // kasur
    [-4.45, -3.55, -0.78, 0.34],          // lemari pakaian
    [-1.45, 1.90, -3.35, -1.60],          // meja kerja
    [-0.25, 0.75, -1.95, -1.14],          // kursi kerja
    [-2.90, -1.80, -3.35, -2.35],         // meja buku
    [-1.95, -1.30, -3.35, -2.55, 'plant'],
    [1.70, 2.75, -3.40, -2.40, 'server'],
    [2.90, 5.58, -3.45, -2.50],           // kabinet TV
    [5.35, 6.45, -3.45, -2.35, 'fridge'],
    [5.30, 6.40, -1.30, 0.05, 'snack'],
    [5.40, 6.42, -0.05, 0.86, 'kitchen'],
    [-0.15, 2.15, 2.58, 3.32, 'makan'],
    [-4.15, -3.65, -2.15, -1.65, 'sampah'],
    [2.88, 5.62, 0.62, 2.08, 'sofa'],
    [4.31, 4.39, 2.51, 3.21], [4.31, 4.39, 4.04, 4.5], [4.31, 6.5, 2.51, 2.59],
    [-34.05, -30.8, 3.38, 3.52], [-29.2, -25.95, 3.38, 3.52]   // pagar kayu teras, tengahnya terbuka   // dinding kamar mandi
  ];
  // stand = tempat karakter berdiri, look = arah hadap, dur = lama animasi
  const SPOTS = {
    laptop:   { stand: [0.25, -0.78], look: [0.25, -2.45], label: 'Duduk & buka laptop', act: 'laptop' },
    tutor:    { stand: [1.45, -0.35], look: [2.15, -0.35], label: 'Ngobrol dengan Kakak', act: 'bareng' },
    coffee:   { stand: [4.95, -0.65], look: [5.85, -0.65], label: 'Ambil kopi', act: 'coffee', dur: 4.2, need: 'snack' },
    eat:      { stand: [4.95, -0.25], look: [5.85, -0.45], label: 'Makan roti', act: 'eat', dur: 4.6, need: 'snack' },
    water:    { stand: [4.95, -1.05], look: [5.85, -0.95], label: 'Minum air', act: 'water', dur: 3.8, need: 'snack' },
    cook:     { stand: [5.3, 0.28], look: [5.96, 0.40], label: 'Masak di dapur mini', act: 'cook', dur: 4.2, need: 'kitchen' },
    fridge:   { stand: [5.65, -1.96], look: [5.95, -2.95], label: 'Ambil makanan di kulkas', act: 'eat', dur: 4.6, need: 'fridge' },
    read:     { stand: [-2.35, -1.96], look: [-2.35, -2.85], label: 'Ambil buku', act: 'read', dur: 5 },
    petCat:   { stand: [0.45, 2.15], look: [0.45, 1.55], label: 'Elus kucing', act: 'petCat', dur: 2.6, need: 'cat' },
    feedCat:  { stand: [1.15, 2.20], look: [1.15, 1.55], label: 'Beri makan kucing', act: 'feedCat', dur: 3.0, need: 'cat' },
    plant:    { stand: [-1.62, -2.20], look: [-1.62, -2.95], label: 'Siram tanaman', act: 'plant', dur: 3, need: 'plant' },
    sleep:    { stand: [-1.96, 1.65], look: [-3.45, 1.65], label: 'Tidur', act: 'sleep', need: 'bed' },
    wardrobe: { stand: [-3.10, -0.22], look: [-4.08, -0.22], label: 'Buka lemari & ganti outfit', act: 'wardrobe' },
    outside:  { stand: [-3.25, -1.85], look: [-4.45, -1.85], label: 'Pintu depan', act: 'outside' },
    sofa:     { stand: [4.25, 0.3], look: [4.25, -3.1], label: 'Sofa: duduk atau rebahan', act: 'sofa', need: 'sofa' },
    tvspot:   { stand: [3.1, -2.1], look: [4.25, -3.1], label: 'Nonton TV', act: 'watchTv', need: 'tv' },
    chairrest:{ stand: [1.25, -1.45], look: [0.25, -1.55], label: 'Duduk santai di kursi', act: 'chairRest' },
    paket:    { stand: [-3.15, -2.45], look: [-4.45, -2.45], label: 'Ambil paket di depan pintu', act: 'paket', need: 'paket' },
    mie:      { stand: [-.45, 2.95], look: [1, 2.95], label: 'Makan mie ayam di meja makan', act: 'food', dur: 8, need: 'makan' }
  };
  const MOVABLE = ['fridge', 'plant', 'server', 'guitar', 'cat', 'bed', 'sofa', 'tv', 'kitchen', 'snack', 'makan', 'sampah'];
  // letak awal yang lebih lega dibanding susunan lama
  const LEGA = { bed: { z: .35 }, sampah: { x: 10, z: 4.05 }, sofa: { x: -.4, z: .35 }, kitchen: { z: .9 }, snack: { z: -.25 }, guitar: { z: 1.3 } };
  const BLOCK_HOME = BLOCKS.map(b => b.slice()), SPOT_HOME = JSON.parse(JSON.stringify(SPOTS));
  let yaw = 0.48, pitch = 0.38, dist = 8.8, dragging = false, dragMoved = false, px = 0, py = 0;

  const WALLS = {
    pink:  { c: [0xb9788c, 0xa56a7e], preset: 'plaster' },
    putih: { c: [0xb4ad9d, 0xa49d8e], preset: 'plaster' },
    langit:{ c: [0x4f86b0, 0x44769c], preset: 'plaster' },
    navy:  { c: [0x24344d, 0x1c293f], preset: 'plaster' },
    cream: { c: [0x595246, 0x4b4439], preset: 'plaster' },
    sage:  { c: [0x23443d, 0x1a352f], preset: 'plaster' },
    cyber: { c: [0x241645, 0x1a1034], preset: 'plaster' },
    loft:  { c: [0x5c362a, 0x4a2a20], preset: 'brick' },
    mint:  { c: [0x5fa58c, 0x50907a], preset: 'plaster' },
    abu:   { c: [0x6b7280, 0x5b626e], preset: 'plaster' },
    terakota: { c: [0xa5573c, 0x8e4a33], preset: 'plaster' },
    lilac: { c: [0x7f6aa8, 0x6d5a92], preset: 'plaster' }
  };
  const FLOORS = {
    keramik:{ c: 0xd9d4ca, preset: 'marble', rx: 3, ry: 2, rough: 0.34, metal: 0.04, env: 1.05, bump: 0.006 },
    marmerhitam: { c: 0x30333b, preset: 'marble', rx: 3, ry: 2, rough: 0.18, metal: 0.12, env: 1.2, bump: 0.004 },
    maple:  { c: 0xc69a68, preset: 'wood',   rx: 5, ry: 3, rough: 0.55, metal: 0.04, env: 0.9, bump: 0.02 },
    oak:    { c: 0x7c583c, preset: 'wood',   rx: 4, ry: 3, rough: 0.92, metal: 0.06, env: 0.72, bump: 0.032 },
    walnut: { c: 0x4c301f, preset: 'wood',   rx: 4, ry: 3, rough: 0.86, metal: 0.08, env: 0.80, bump: 0.032 },
    slate:  { c: 0x3b495e, preset: 'slate',  rx: 5, ry: 4, rough: 0.88, metal: 0.14, env: 0.78, bump: 0.028 },
    marble: { c: 0x9aa9bc, preset: 'marble', rx: 4, ry: 3, rough: 0.65, metal: 0.16, env: 1.30, bump: 0.015 }
  };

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

  function applyQuality(mode) {
    const m = (mode === 'high' || mode === 'low') ? mode : (typeof Gfx3D !== 'undefined' ? Gfx3D.quality() : 'low');
    const high = m === 'high';
    if (!renderer || !scene) return m;
    if (sunLight && sunLight.shadow) {
      const sz = high ? 2048 : 1024;
      if (sunLight.shadow.mapSize.x !== sz || sunLight.shadow.mapSize.y !== sz) {
        sunLight.shadow.mapSize.set(sz, sz);
        if (sunLight.shadow.map) { sunLight.shadow.map.dispose(); sunLight.shadow.map = null; }
      }
      sunLight.shadow.needsUpdate = true;
    }
    if (mirrorGroup?.userData?.applyQuality) mirrorGroup.userData.applyQuality(m);
    if (pipeline) pipeline.applyQuality(m);
    else {
      const maxDpr = (typeof Gfx3D !== 'undefined' && Gfx3D.isMobile()) ? 1.5 : (high ? 2 : 1.5);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
    }
    return m;
  }
  if (typeof addEventListener === 'function') {
    addEventListener('gfx-quality-change', e => applyQuality(e && e.detail));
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
      const c = document.createElement('canvas');
      return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl') || c.getContext('experimental-webgl')));
    } catch { return false; }
  };

  function mat(color, opts = {}) {
    const { rough, metal, ...rest } = opts;
    return new THREE.MeshStandardMaterial({ color, roughness: rough ?? 0.65, metalness: metal ?? 0.08, ...rest });
  }
  function pbrMat(preset, color, opts = {}) {
    if (typeof Gfx3D !== 'undefined') {
      return Gfx3D.makePBRMaterial(preset, { color, ...opts });
    }
    return mat(color, opts);
  }
  // Emissive HDR (> 1.0) untuk Selective UnrealBloomPass agar hanya sumber cahaya/layar yang berpendar
  function hdrGlow(color, intensity = 1.85, extra = {}) {
    return new THREE.MeshStandardMaterial({
      color,
      emissive: color,
      emissiveIntensity: intensity,
      roughness: 0.28,
      metalness: 0.05,
      toneMapped: false,
      ...extra
    });
  }
  function applyPackToMat(material, preset, cfg) {
    if (!material || typeof Gfx3D === 'undefined') return;
    const pack = Gfx3D.pbr(preset, { color: cfg.c, repeatX: cfg.rx || 1, repeatY: cfg.ry || 1 });
    material.color.setHex(0xffffff);
    material.map = pack.map;
    material.roughnessMap = pack.roughnessMap;
    material.metalnessMap = pack.metalnessMap;
    material.bumpMap = pack.bumpMap;
    if (cfg.bump != null) material.bumpScale = cfg.bump;
    if (cfg.rough != null) material.roughness = cfg.rough;
    if (cfg.metal != null) material.metalness = cfg.metal;
    if (cfg.env != null) material.envMapIntensity = cfg.env;
    material.needsUpdate = true;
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

  /* ---------- Rig Karakter Artikulasi PBR + Fresnel Rim + Secondary Motion (Pemain & Pengunjung) ---------- */
  function makeRig(shirtHex = 0x0284c7, hairHex = 0x231712, opts = {}) {
    const root = new THREE.Group();
    root.rotation.order = 'YXZ';

    // Bahan PBR kain/kulit/rambut netral (putih) agar tint .color dinamis tetap bertekstur & memiliki Fresnel rim
    const rimCloth = { color: 0x93c5fd, power: 3.2, intensity: 0.30 };
    const torsoMat = pbrMat('fabric', 0xe6e6e6, { tint: shirtHex, repeat: 2, roughness: 0.92, metalness: 0.04, rim: rimCloth });
    const sleeveMat = pbrMat('fabric', 0xe6e6e6, { tint: shirtHex, repeat: 2, roughness: 0.92, metalness: 0.04, rim: rimCloth });
    const skinM = pbrMat('skin', 0xf2c29b, {
      roughness: 0.78, metalness: 0.02, bumpScale: 0.008,
      sss: { color: 0xffa88a, scale: 0.16 },
      rim: { color: 0xfde68a, power: 3.4, intensity: 0.22 }
    });
    const hairM = pbrMat('fabric', 0xdcdcdc, { tint: hairHex, repeat: 2, roughness: 0.85, metalness: 0.08, rim: { color: 0xbae6fd, power: 3.0, intensity: 0.28 } });
    const pantsM = pbrMat('fabric', 0xe2e2e2, { tint: opts.pants || 0x1e293b, repeat: 2, roughness: 0.94, metalness: 0.04, rim: { color: 0x7dd3fc, power: 3.4, intensity: 0.22 } });
    const shoeM = pbrMat('fabric', 0xebebeb, { tint: 0xf8fafc, roughness: 0.72, metalness: 0.08 });
    const accentM = pbrMat('fabric', 0xe6e6e6, { tint: shirtHex, roughness: 0.65, metalness: 0.1 });
    const hoodiePocketM = pbrMat('fabric', 0xe6e6e6, { tint: shirtHex, repeat: 2, roughness: 0.94, metalness: 0.04 });
    const cyberNeonM = hdrGlow(0x22d3ee, 1.9);
    const cyberAccentM = hdrGlow(0xe879f9, 1.8);

    // Contact shadow halus di bawah kaki karakter agar terasa menapak lantai
    let cShadow = null;
    if (typeof Gfx3D !== 'undefined') {
      cShadow = Gfx3D.contactShadow(0.76, 0.76, 0.56);
      root.add(cShadow);
    }

    // Hierarki pivot: root -> hipsG (pinggul/bob/banking/counter-rot) -> upperG (dada/napas) -> headG -> hairPivot (spring)
    const hpsG = new THREE.Group();
    hpsG.position.set(0, 0, 0);
    root.add(hpsG);

    const uG = new THREE.Group(); uG.position.y = 0.72; hpsG.add(uG);
    uG.add(box(0.54, 0.68, 0.3, torsoMat, 0, 0.33, 0));

    // Aksesori outfit 3D (berubah instan via applyRigStyle)
    const outfitGroups = {};

    // 1. Casual: kerah kaus rapi + saku dada kecil
    const gCasual = new THREE.Group();
    gCasual.add(box(0.24, 0.04, 0.22, pbrMat('fabric', 0xf8fafc, { roughness: 0.85 }), 0, 0.665, -0.02));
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

    // 3. Blazer: kemeja putih dalam + kerah lapel + dasi berwarna aksen + kancing metal
    const gBlazer = new THREE.Group();
    const whiteShirtM = pbrMat('fabric', 0xf8fafc, { roughness: 0.78 });
    const lapelM = pbrMat('fabric', 0x0f172a, { roughness: 0.75 });
    gBlazer.add(box(0.20, 0.44, 0.02, whiteShirtM, 0, 0.46, -0.152));
    gBlazer.add(box(0.26, 0.06, 0.20, whiteShirtM, 0, 0.67, -0.02));
    const lapL = box(0.08, 0.36, 0.026, lapelM, -0.11, 0.48, -0.156); lapL.rotation.z = -0.18;
    const lapR = box(0.08, 0.36, 0.026, lapelM, 0.11, 0.48, -0.156); lapR.rotation.z = 0.18;
    gBlazer.add(lapL, lapR);
    gBlazer.add(box(0.07, 0.06, 0.03, accentM, 0, 0.61, -0.16));
    gBlazer.add(box(0.055, 0.32, 0.024, accentM, 0, 0.43, -0.16));
    const btnM = pbrMat('metal', 0xcbd5e1, { roughness: 0.28, metalness: 0.85 });
    gBlazer.add(box(0.028, 0.028, 0.02, btnM, 0.04, 0.24, -0.158), box(0.028, 0.028, 0.02, btnM, 0.04, 0.14, -0.158));
    uG.add(gBlazer); outfitGroups.blazer = gBlazer;

    // 4. Cyber: kerah tinggi techwear + garis neon HDR menyala
    const gCyber = new THREE.Group();
    const techM = pbrMat('metal', 0x1e293b, { roughness: 0.42, metalness: 0.55 });
    gCyber.add(box(0.36, 0.11, 0.24, techM, 0, 0.69, 0.02));
    gCyber.add(box(0.38, 0.022, 0.26, cyberNeonM, 0, 0.73, 0.02));
    const chevL = box(0.22, 0.026, 0.024, cyberNeonM, -0.10, 0.44, -0.158); chevL.rotation.z = -0.45;
    const chevR = box(0.22, 0.026, 0.024, cyberNeonM, 0.10, 0.44, -0.158); chevR.rotation.z = 0.45;
    gCyber.add(chevL, chevR);
    gCyber.add(box(0.56, 0.028, 0.32, cyberAccentM, 0, 0.05, 0));
    gCyber.add(box(0.05, 0.42, 0.025, cyberNeonM, 0, 0.36, 0.158));
    gCyber.add(box(0.14, 0.03, 0.18, cyberAccentM, -0.22, 0.66, 0), box(0.14, 0.03, 0.18, cyberAccentM, 0.22, 0.66, 0));
    uG.add(gCyber); outfitGroups.cyber = gCyber;

    // 5. Pajama: garis santai lembut + kerah piyama + kancing kecil
    const gPajama = new THREE.Group();
    const stripeM = pbrMat('fabric', 0xf8fafc, { roughness: 0.92 });
    [0.14, 0.30, 0.46].forEach(sy => gPajama.add(box(0.555, 0.042, 0.312, stripeM, 0, sy, 0)));
    const pColL = box(0.12, 0.08, 0.03, stripeM, -0.10, 0.64, -0.156); pColL.rotation.z = -0.28;
    const pColR = box(0.12, 0.08, 0.03, stripeM, 0.10, 0.64, -0.156); pColR.rotation.z = 0.28;
    gPajama.add(pColL, pColR);
    [0.52, 0.38, 0.24].forEach(by => gPajama.add(box(0.026, 0.026, 0.022, stripeM, 0, by, -0.16)));
    uG.add(gPajama); outfitGroups.pajama = gPajama;

    const hG = new THREE.Group(); hG.position.set(0, 0.86, 0);
    const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.24, 18, 16), skinM);
    headMesh.castShadow = true; headMesh.receiveShadow = true;
    hG.add(headMesh);
    const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.255, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.52), hairM);
    hairCap.position.set(0, 0.03, 0.01); hairCap.rotation.x = 0.28; hairCap.castShadow = true; hG.add(hairCap);

    // Pivot rambut sekunder (digerakkan oleh spring physics saat melangkah/berbelok)
    const hairPivot = new THREE.Group();
    hG.add(hairPivot);

    // Variasi gaya rambut 3D (short, spiky, long, bob)
    const hairGroups = {};

    const hShort = new THREE.Group();
    hShort.add(box(0.32, 0.06, 0.08, hairM, 0, 0.16, -0.17));
    hShort.add(box(0.06, 0.13, 0.10, hairM, -0.22, 0.04, 0.03));
    hShort.add(box(0.06, 0.13, 0.10, hairM, 0.22, 0.04, 0.03));
    hairPivot.add(hShort); hairGroups.short = hShort;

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
    hairPivot.add(hSpiky); hairGroups.spiky = hSpiky;

    const hLong = new THREE.Group();
    hLong.add(box(0.46, 0.46, 0.16, hairM, 0, -0.12, 0.14));
    hLong.add(box(0.40, 0.20, 0.13, hairM, 0, -0.38, 0.15));
    hLong.add(box(0.09, 0.38, 0.13, hairM, -0.21, -0.09, 0.0));
    hLong.add(box(0.09, 0.38, 0.13, hairM, 0.21, -0.09, 0.0));
    hLong.add(box(0.34, 0.065, 0.08, hairM, 0, 0.16, -0.18));
    hairPivot.add(hLong); hairGroups.long = hLong;

    const hBob = new THREE.Group();
    hBob.add(box(0.45, 0.24, 0.15, hairM, 0, -0.04, 0.14));
    const sideL = box(0.095, 0.27, 0.16, hairM, -0.215, -0.04, -0.01); sideL.rotation.z = -0.10;
    const sideR = box(0.095, 0.27, 0.16, hairM, 0.215, -0.04, -0.01); sideR.rotation.z = 0.10;
    hBob.add(sideL, sideR);
    hBob.add(box(0.36, 0.072, 0.08, hairM, 0, 0.15, -0.19));
    hairPivot.add(hBob); hairGroups.bob = hBob;

    const hPony = new THREE.Group();
    const tail = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 12), hairM);
    tail.scale.set(1, 1.7, 0.85); tail.position.set(0, -0.1, 0.31); tail.rotation.x = -0.3; tail.castShadow = true;
    const knot = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 10), hairM); knot.position.set(0, 0.08, 0.27);
    hPony.add(tail, knot, box(0.12, 0.035, 0.12, mat(0xec4899), 0, 0.055, 0.29));
    for (const x of [-0.22, 0.22]) hPony.add(box(0.05, 0.22, 0.07, hairM, x, -0.02, -0.1));
    hairPivot.add(hPony); hairGroups.ponytail = hPony;

    // Rambut dasar penuh (belakang kepala tidak botak), poni, telinga, hidung, alis, mata
    const crown = new THREE.Mesh(new THREE.SphereGeometry(0.265, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.36), hairM);
    crown.position.set(0, 0.015, 0); hG.add(crown);
    const back = new THREE.Mesh(new THREE.SphereGeometry(0.262, 20, 14, 0, Math.PI, Math.PI * 0.12, Math.PI * 0.66), hairM);
    back.castShadow = true; hG.add(back);   // phi 0..PI = sisi +z (belakang kepala)
    [[-0.11, 0.17, -0.19, 0.5], [0.0, 0.2, -0.19, 0.12], [0.11, 0.17, -0.19, -0.45]].forEach(([x, y, z, rz]) => {
      const tuft = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), hairM);
      tuft.scale.set(1.15, 0.55, 0.7); tuft.position.set(x, y, z); tuft.rotation.z = rz; hG.add(tuft);
    });
    for (const x of [-0.242, 0.242]) { const ear = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), skinM); ear.position.set(x, -0.015, 0); ear.scale.z = 0.7; hG.add(ear); }
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), skinM); nose.position.set(0, -0.035, -0.238); hG.add(nose);
    const browM = new THREE.MeshBasicMaterial({ color: 0x3b2316 }), whiteM = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
    for (const x of [-0.08, 0.08]) hG.add(box(0.07, 0.014, 0.012, browM, x, 0.062, -0.232), box(0.066, 0.052, 0.012, whiteM, x, 0.008, -0.226));
    const eyeM = new THREE.MeshBasicMaterial({ color: 0x2b1a10 });
    const eyeL = box(0.032, 0.044, 0.02, eyeM, -0.08, 0.008, -0.236);
    const eyeR = box(0.032, 0.044, 0.02, eyeM, 0.08, 0.008, -0.236);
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
      hand.position.set(0, -0.25, 0); hand.castShadow = true; el.add(hand);
      sh.add(el); uG.add(sh);
      return [sh, el];
    };
    const [aL, eL] = mkArm(-0.34), [aR, eR] = mkArm(0.34);

    const mkLeg = x => {
      const hip = new THREE.Group(); hip.position.set(x, 0.72, 0);
      hip.add(box(0.19, 0.36, 0.19, pantsM, 0, -0.17, 0));
      const kn = new THREE.Group(); kn.position.y = -0.35;
      kn.add(box(0.16, 0.34, 0.16, pantsM, 0, -0.16, 0), box(0.18, 0.09, 0.28, shoeM, 0, -0.33, -0.05));
      hip.add(kn); hpsG.add(hip);
      return [hip, kn];
    };
    const [lL, kL] = mkLeg(-0.14), [lR, kR] = mkLeg(0.14);

    const isFemale = opts.gender === 'f' || opts.gender === 'female' || opts.gender === 'perempuan';
    const SpringCtor = typeof Gfx3D !== 'undefined' ? Gfx3D.Spring : null;
    const rig = {
      root, hipsG: hpsG, upperG: uG, headG: hG, hairPivot, contactShadow: cShadow,
      torsoM: torsoMat, sleeveM: sleeveMat,
      hairM, pantsM, shoeM, accentM, hoodiePocketM, cyberNeonM, cyberAccentM,
      outfitGroups, hairGroups,
      eyeL, eyeR, mouth,
      armL: aL, elbL: eL, armR: aR, elbR: eR,
      legL: lL, kneeL: kL, legR: lR, kneeR: kR,
      defaultPants: opts.pants || 0x1e293b,
      blinkAt: 2.5 + Math.random() * 2.5,
      // State fisika gerak halus & anti-sliding
      stride: 0, prevSin: 0, speed: 0, prevX: 0, prevZ: 0, prevYaw: 0, turnVel: 0,
      hairSpringX: SpringCtor ? new SpringCtor(0) : null,
      hairSpringZ: SpringCtor ? new SpringCtor(0) : null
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
    const baseCol = (_tmpCol || (_tmpCol = new THREE.Color())).setHex(0x0284c7);
    const auxCol = _tmpCol2 || (_tmpCol2 = new THREE.Color());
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
      rig.cyberNeonM.emissive.setHex(0x22d3ee);
      auxCol.copy(baseCol).lerp(new THREE.Color(0xe879f9), 0.45);
      rig.cyberAccentM.color.copy(auxCol);
      rig.cyberAccentM.emissive.copy(auxCol);
      rig.pantsM.color.setHex(0x111827);
      rig.shoeM.color.setHex(0x06b6d4);
    } else if (outfit === 'pajama') {
      auxCol.copy(baseCol).lerp(new THREE.Color(0xdbeafe), 0.52);
      rig.torsoM.color.copy(auxCol);
      rig.sleeveM.color.copy(auxCol);
      rig.pantsM.color.copy(auxCol).multiplyScalar(0.88);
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
    g.lineWidth = 5; g.strokeStyle = 'rgba(2,6,23,0.85)'; g.lineJoin = 'round';
    g.fillStyle = '#f8fafc'; g.font = 'bold 21px Inter,system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.strokeText(String(name || 'Teman').slice(0, 18), 128, 33); g.fillText(String(name || 'Teman').slice(0, 18), 128, 33);
    const tex = new THREE.CanvasTexture(c);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
    sp.scale.set(1.0, 0.25, 1);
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
    g.fillText('DBA', 128, 180);
    g.fillStyle = '#0f172a'; g.font = 'bold 24px Inter,system-ui,sans-serif'; g.textBaseline = 'middle';
    for (let n = 1; n <= 12; n++) { const a = n / 12 * Math.PI * 2; g.fillText(String(n), 128 + Math.sin(a) * 76, 129 - Math.cos(a) * 76); }
    return new THREE.CanvasTexture(c);
  }

  function drawTvScreen(t) {
    if (!tvCtx || !tvTex) return;
    const g = tvCtx, w = tvCanvas.width, h = tvCanvas.height;
    const judul = window.Tivi?.judul();
    const video = judul ? [judul, 220] : [['Belajar SQL JOIN dalam 10 menit', 200], ['Lo-Fi untuk ngoding', 270], ['Cara backup database', 150], ['Masak mie ayam di rumah', 30]][Math.floor(t / 14) % 4];
    g.fillStyle = '#0f0f0f'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#ff0000'; g.beginPath(); g.roundRect(8, 7, 20, 14, 4); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(15, 10); g.lineTo(23, 14); g.lineTo(15, 18); g.fill();
    g.font = 'bold 13px Inter,system-ui,sans-serif'; g.textAlign = 'left'; g.fillText('YouTube', 32, 19);
    const sky = g.createLinearGradient(0, 28, 0, 114); sky.addColorStop(0, `hsl(${video[1]},60%,45%)`); sky.addColorStop(1, `hsl(${video[1] + 40},60%,20%)`); g.fillStyle = sky; g.fillRect(8, 28, w - 16, 84);
    for (let i = 0; i < 6; i++) { const x = ((i * 52 + t * 26) % (w + 40)) - 20; g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.arc(x, 56 + Math.sin(t * 2 + i) * 14, 9 + i % 3 * 4, 0, 7); g.fill(); }
    g.fillStyle = '#f1c29a'; g.beginPath(); g.arc(w / 2, 68 + Math.sin(t * 3) * 2, 15, 0, 7); g.fill(); g.fillStyle = '#1f2937'; g.beginPath(); g.roundRect(w / 2 - 26, 86, 52, 26, 10); g.fill();
    g.fillStyle = '#444'; g.fillRect(8, 112, w - 16, 3); g.fillStyle = '#ff0000'; g.fillRect(8, 112, (w - 16) * ((t % 14) / 14), 3);
    g.fillStyle = '#fff'; g.font = 'bold 12px Inter,system-ui,sans-serif'; g.fillText(video[0], 8, 132);
    tvTex.needsUpdate = true;
  }

  // jam dinding menunjukkan waktu asli di perangkatmu
  let jamDigital = null, jamTerakhir = '';
  function updateClockHands() {
    if (!clockHour || !clockMin) return;
    const n = new Date(), sc = n.getSeconds() + n.getMilliseconds() / 1000, mn = n.getMinutes() + sc / 60, hr = (n.getHours() % 12) + mn / 60;
    clockHour.rotation.z = -(hr / 12) * Math.PI * 2;
    clockMin.rotation.z = -(mn / 60) * Math.PI * 2;
    if (clockSec) clockSec.rotation.z = -(Math.floor(sc) / 60) * Math.PI * 2;
    const teks = `${String(n.getHours()).padStart(2, '0')}:${String(n.getMinutes()).padStart(2, '0')}:${String(n.getSeconds()).padStart(2, '0')}`;
    if (jamDigital && teks !== jamTerakhir) { jamTerakhir = teks; const g = jamDigital.image.getContext('2d'); g.fillStyle = '#020617'; g.fillRect(0, 0, 256, 64); g.fillStyle = '#4ade80'; g.font = 'bold 40px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(teks, 128, 34); jamDigital.needsUpdate = true; }
  }

  function buildScene() {
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b1120);
    scene.fog = new THREE.FogExp2(0x0b1120, 0.015);
    cam = new THREE.PerspectiveCamera(42, 1, 0.1, 80);
    ray = new THREE.Raycaster();
    mouse = new THREE.Vector2();
    // Pre-alokasi scratch vector (zero GC di render loop)
    _camPos = new THREE.Vector3();
    _camLook = new THREE.Vector3();
    _curCam = new THREE.Vector3();
    _curLook = new THREE.Vector3();
    _camInit = false;

    const addCS = (parent, w, d, x = 0, z = 0, op = 0.56) => {
      if (typeof Gfx3D === 'undefined') return;
      const cs = Gfx3D.contactShadow(w, d, op);
      cs.position.set(x, 0.008, z);
      parent.add(cs);
    };

    // Pencahayaan alami PBR (HemisphereLight + DirectionalLight PCFSoftShadowMap rapat + PointLight r160)
    hemiLight = new THREE.HemisphereLight(0xbad9ff, 0x334155, 0.78);
    scene.add(hemiLight);

    sunLight = new THREE.DirectionalLight(0xfff4e0, 1.85);
    sunLight.position.set(6.5, 11.5, 7.2);
    sunLight.target.position.set(ROOM.cx, 0, ROOM.cz);
    scene.add(sunLight.target);
    sunLight.castShadow = true;
    const smSz = (typeof Gfx3D !== 'undefined' && Gfx3D.quality() === 'high') ? 2048 : 1024;
    sunLight.shadow.mapSize.set(smSz, smSz);
    sunLight.shadow.camera.near = 1.5; sunLight.shadow.camera.far = 26;
    sunLight.shadow.camera.left = -7.2; sunLight.shadow.camera.right = 7.2;
    sunLight.shadow.camera.top = 6.2; sunLight.shadow.camera.bottom = -6.2;
    sunLight.shadow.bias = -0.0004;
    sunLight.shadow.normalBias = 0.028;
    scene.add(sunLight);

    fillLight = new THREE.PointLight(0x38bdf8, 1.4, 16, 1.5);
    fillLight.position.set(-2.5, 3.3, 2.5);
    scene.add(fillLight);

    // Sistem partikel terpadu (InstancedMesh + Object Pool) untuk debu langkah, uap kopi/masak, angin AC & siraman tanaman
    if (typeof Gfx3D !== 'undefined') {
      particlePool = Gfx3D.createParticlePool(scene, 110, { opacity: 0.52 });
    }

    // Lantai & dinding studio WFH (11m x 8m) dengan tekstur PBR prosedural
    const f0 = FLOORS.oak;
    floorM = pbrMat(f0.preset, f0.c, { repeatX: f0.rx, repeatY: f0.ry, roughness: f0.rough, metalness: f0.metal, envMapIntensity: f0.env, bumpScale: f0.bump });
    lastFloorKey = 'oak';
    const floor = box(11.0, 0.2, 8.0, floorM, ROOM.cx, -0.1, ROOM.cz);
    floor.castShadow = false;
    floor.userData.floor = true;
    scene.add(floor);

    // Karpet zona kerja & karpet zona ruang santai (tekstur anyaman karpet PBR)
    const rugWork = box(3.4, 0.026, 2.5, pbrMat('rug', 0x223047, { repeatX: 2, repeatY: 2, roughness: 0.96, metalness: 0.02 }), -0.3, 0.013, 0.75);
    rugWork.castShadow = false; rugWork.userData.floor = true;
    scene.add(rugWork);

    const rugLounge = box(3.3, 0.028, 3.2, pbrMat('rug', 0x312e81, { repeatX: 2, repeatY: 2, roughness: 0.96, metalness: 0.02 }), 4.25, 0.014, 0.25);
    rugLounge.castShadow = false; rugLounge.userData.floor = true;
    scene.add(rugLounge);
    const rugBorder = box(3.0, 0.030, 2.9, pbrMat('fabric', 0x3c369e, { repeatX: 3, repeatY: 3, roughness: 0.95, metalness: 0.02 }), 4.25, 0.015, 0.25);
    rugBorder.castShadow = false; rugBorder.userData.floor = true;
    scene.add(rugBorder);

    const w0 = WALLS.navy;
    wallBackM = pbrMat(w0.preset, w0.c[0], { repeatX: 4, repeatY: 2, roughness: 0.92, metalness: 0.03, bumpScale: 0.09 });
    wallLeftM = pbrMat(w0.preset, w0.c[1], { repeatX: 3, repeatY: 2, roughness: 0.92, metalness: 0.03, bumpScale: 0.09 });
    lastWallKey = 'navy';
    scene.add(box(11.18, 4.0, 0.18, wallBackM, ROOM.cx, 1.9, -3.59));
    scene.add(box(0.18, 4.0, 8.0, wallLeftM, -4.59, 1.9, ROOM.cz));
    // List bawah dinding (baseboard kayu gelap)
    const trimM = pbrMat('wood', 0x1a2234, { repeatX: 4, repeatY: 1, roughness: 0.78, metalness: 0.06 });
    scene.add(box(11.0, 0.12, 0.04, trimM, ROOM.cx, 0.06, -3.48));
    scene.add(box(0.04, 0.12, 8.0, trimM, -4.48, 0.06, ROOM.cz));

    // Dinding depan & kanan + plafon (tanpa bayangan agar cahaya matahari tetap masuk)
    shellG = new THREE.Group();
    const frontW = box(11.18, 4.0, 0.18, wallBackM, ROOM.cx, 1.9, 4.59), rightW = box(0.18, 4.0, 8.0, wallLeftM, 6.59, 1.9, ROOM.cz);
    const ceil = box(11.18, 0.12, 8.36, pbrMat('plaster', 0xcfd6e4, { repeatX: 4, repeatY: 3, roughness: 0.95 }), ROOM.cx, 3.96, ROOM.cz);
    shellG.add(frontW, rightW, ceil);
    const gypM = mat(0xf1f5f9, { rough: 0.8 });
    for (const z of [-3.44, 4.44]) shellG.add(box(11.0, 0.1, 0.12, gypM, ROOM.cx, 3.85, z));
    for (const x of [-4.44, 6.44]) shellG.add(box(0.12, 0.1, 8.0, gypM, x, 3.85, ROOM.cz));
    shellG.add(box(0.07, 1.5, 0.08, gypM, -1.2, 2.2, 4.44), box(2.5, 0.09, 0.18, gypM, -1.2, 1.42, 4.42), box(2.5, 0.07, 0.08, gypM, -1.2, 2.98, 4.44), box(0.07, 1.62, 0.08, gypM, -2.43, 2.2, 4.44), box(0.07, 1.62, 0.08, gypM, 0.03, 2.2, 4.44));
    const kaca = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.5), window.Jendela ? Jendela.material(THREE) : hdrGlow(0x93c5fd, 0.55)); kaca.position.set(-1.2, 2.2, 4.47); kaca.rotation.y = Math.PI; kaca.userData.act = 'gorden'; shellG.add(kaca); clickables.push(kaca);
    shellG.traverse(o => { if (o.isMesh) { o.castShadow = false; o.userData.shell = true; } });
    scene.add(shellG);
    // Nat ubin keramik
    groutG = new THREE.Group();
    const groutM = mat(0x8b8578, { rough: 0.9 });
    for (let x = ROOM.minX + 1; x < ROOM.maxX; x += 1) groutG.add(box(0.018, 0.004, 8.0, groutM, x, 0.002, ROOM.cz));
    for (let z = ROOM.minZ + 1; z < ROOM.maxZ; z += 1) groutG.add(box(11.0, 0.004, 0.018, groutM, ROOM.cx, 0.002, z));
    groutG.traverse(o => { if (o.isMesh) { o.castShadow = false; o.userData.floor = true; } });
    scene.add(groutG);

    // Lampu langit-langit (selalu ada) + saklar dinding
    ceilFixture = new THREE.Group();
    const metalDark = pbrMat('metal', 0x334155, { roughness: 0.35, metalness: 0.82 });
    const metalMid = pbrMat('metal', 0x64748b, { roughness: 0.3, metalness: 0.88 });
    ceilFixture.add(cyl(0.18, 0.18, 0.05, metalDark, 0, 0.28, 0));
    ceilFixture.add(cyl(0.025, 0.025, 0.28, metalMid, 0, 0.14, 0));
    ceilFixture.add(cyl(0.16, 0.44, 0.14, pbrMat('metal', 0x1e293b, { roughness: 0.38, metalness: 0.72 }), 0, 0, 0, 18));
    ceilBulbMat = hdrGlow(0xfffbeb, 2.2, { emissive: 0xfde68a, roughness: 0.2 });
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.20, 16, 12), ceilBulbMat);
    bulb.position.set(0, -0.06, 0);
    ceilFixture.add(bulb);
    ceilFixture.position.set(1.0, 3.62, 0.0);
    scene.add(ceilFixture);

    ceilLight = new THREE.PointLight(0xfff4d6, 3.8, 18, 1.45);
    ceilLight.position.set(1.0, 3.42, 0.0);
    scene.add(ceilLight);

    // Pintu keluar berengsel ke Perumahan di dinding kiri (kayu PBR + gagang kuningan)
    const doorG = new THREE.Group();
    const frameM = pbrMat('wood', 0x4a2c16, { repeatY: 2, roughness: 0.78 });
    doorG.add(box(0.14, 2.36, 0.09, frameM, -4.46, 1.18, -2.67));
    doorG.add(box(0.14, 2.36, 0.09, frameM, -4.46, 1.18, -1.53));
    doorG.add(box(0.14, 0.10, 1.24, frameM, -4.46, 2.33, -2.10));
    const luar = document.createElement('canvas'); luar.width = 128; luar.height = 256; { const g = luar.getContext('2d'), isi = (c, ...r) => { g.fillStyle = c; g.fillRect(...r); }; isi('#8fd0ff', 0, 0, 128, 112); isi('#fff', 18, 26, 44, 12); isi('#fff', 30, 18, 24, 12); isi('#2f7d3a', 0, 88, 128, 30); isi('#d6c3a5', 0, 112, 128, 26); isi('#b9b6ae', 0, 138, 128, 118); isi('#f1f5f9', 62, 152, 66, 56); isi('#38bdf8', 68, 158, 60, 44); isi('#64748b', 0, 206, 128, 2); isi('#64748b', 40, 138, 2, 118); }
    doorBackMat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(luar) }); doorBackMat.map.colorSpace = THREE.SRGBColorSpace;
    const portal = box(0.04, 2.25, 1.06, doorBackMat, -4.51, 1.125, -2.10);
    portal.castShadow = false;
    doorG.add(portal);

    doorPivot = new THREE.Group();
    doorPivot.position.set(-4.45, 0, -2.625);
    const doorM = pbrMat('wood', 0x7c4a26, { repeatY: 2, roughness: 0.72, bumpScale: 0.032 });
    const trimDoorM = pbrMat('wood', 0x633a1d, { roughness: 0.76 });
    doorPivot.add(box(0.09, 2.24, 1.05, doorM, 0, 1.12, 0.525));
    doorPivot.add(box(0.11, 0.78, 0.66, trimDoorM, 0, 1.62, 0.525));
    doorPivot.add(box(0.11, 0.72, 0.66, trimDoorM, 0, 0.62, 0.525));
    const knobM = pbrMat('metal', 0xfbbf24, { roughness: 0.22, metalness: 0.92, envMapIntensity: 1.3 });
    const k1 = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 12), knobM);
    k1.position.set(0.08, 1.05, 0.88);
    const k2 = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 12), knobM);
    k2.position.set(-0.08, 1.05, 0.88);
    doorPivot.add(k1, k2);
    doorG.add(doorPivot);
    doorG.traverse(o => { if (o.isMesh) o.userData.act = 'outside'; });
    scene.add(doorG); clickables.push(doorG);

    // Jendela (HDR daylight glow) + Gorden PBR dengan Subsurface Translucency & Wind Sway halus
    winMat = window.Jendela ? Jendela.material(THREE, true) : new THREE.MeshBasicMaterial({ color: 0x7dd3fc });
    // Panel neon heksagon di dinding belakang
    [[3.45, 3.05], [3.84, 2.83], [3.84, 3.27], [4.23, 3.05], [4.62, 2.83], [4.62, 3.27], [5.01, 3.05]].forEach(([x, y], i) => {
      const color = [0x38bdf8, 0x818cf8, 0x22d3ee][i % 3];
      const edge = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.018, 6, 6), hdrGlow(color, 1.5));
      const face = new THREE.Mesh(new THREE.CircleGeometry(0.205, 6), new THREE.MeshStandardMaterial({ color: 0x0b1530, emissive: color, emissiveIntensity: 0.28, roughness: 0.4 }));
      edge.position.set(x, y, -3.37); face.position.set(x, y, -3.39); scene.add(edge, face);
    });
    // Paket kurir di depan pintu
    const parcel = new THREE.Group(), kraft = mat(0xb9854f, { rough: 0.9 }), tape = mat(0xe8d9a8, { rough: 0.5 });
    parcel.add(box(0.46, 0.34, 0.46, kraft, 0, 0.17, 0), box(0.47, 0.006, 0.09, tape, 0, 0.343, 0), box(0.09, 0.18, 0.006, tape, 0, 0.25, 0.232), box(0.16, 0.1, 0.004, mat(0xf8fafc), 0.12, 0.16, 0.234));
    parcel.position.set(-3.9, 0, -2.5); parcel.rotation.y = 0.35; parcel.visible = false;
    parcel.traverse(o => { if (o.isMesh) o.userData.act = 'paket'; });
    scene.add(parcel); props.paket = parcel;
    const winFrameM = pbrMat('wood', 0xe2e8f0, { roughness: 0.55 });
    scene.add(box(2.74, 1.86, 0.08, winFrameM, -2.4, 2.27, -3.47));
    const winPane = new THREE.Mesh(new THREE.PlaneGeometry(2.56, 1.68), winMat);
    winPane.position.set(-2.4, 2.27, -3.42); winPane.userData.act = 'waktu'; scene.add(winPane); clickables.push(winPane);
    // Tetesan hujan 3D di luar kaca jendela (aktif saat cuaca 'hujan')
    winRainGroup = new THREE.Group();
    winRainGroup.position.set(-2.4, 2.25, -3.40);
    for (let i = 0; i < 30; i++) {
      const len = 0.11 + (i % 4) * 0.035;
      const dropM = new THREE.MeshBasicMaterial({ color: 0xdbeafe, transparent: true, opacity: 0.62 });
      const drop = new THREE.Mesh(new THREE.BoxGeometry(0.012, len, 0.008), dropM);
      drop.rotation.z = -0.14;
      drop.castShadow = false;
      drop.userData = {
        x0: -1.15 + ((i * 0.6180339) % 1) * 2.3,
        seed: (i * 0.37) % 1,
        spd: 1.15 + (i % 5) * 0.24
      };
      winRainGroup.add(drop);
    }
    winRainGroup.visible = false;
    scene.add(winRainGroup);
    scene.add(box(0.05, 1.7, 0.07, winFrameM, -2.4, 2.27, -3.40));
    scene.add(box(2.9, 0.07, 0.22, winFrameM, -2.4, 1.33, -3.38));
    // Batang gorden metal & tirai kain berembus halus + translucency
    const rod = cyl(0.026, 0.026, 3.5, pbrMat('metal', 0x94a3b8, { roughness: 0.25, metalness: 0.9 }), -2.4, 3.12, -3.35, 10);
    rod.rotation.z = Math.PI / 2; scene.add(rod);
    const curtM = pbrMat('fabric', 0x3b4c63, {
      repeatY: 3, roughness: 0.94, metalness: 0.02,
      sss: { color: 0x93c5fd, scale: 0.24 },
      wind: { amp: 0.024, speed: 1.45 }
    });
    const curtTieM = pbrMat('fabric', 0xfbbf24, { roughness: 0.65 });
    Alam.gorden(THREE, scene, clickables, curtM, curtTieM);
    Alam.gorden(THREE, shellG, clickables, curtM, curtTieM, { x: -1.2, z: 4.3, y: 2.2, lebar: 1.6 });

    // Poster dinding "KEEP CALM & BACKUP"
    scene.add(box(1.26, 0.90, 0.05, pbrMat('wood', 0x0f172a, { roughness: 0.5 }), -0.15, 2.40, -3.47));
    const posterTex = makePosterTexture();
    if (THREE.SRGBColorSpace) posterTex.colorSpace = THREE.SRGBColorSpace;
    const posterArt = box(1.14, 0.78, 0.06, new THREE.MeshStandardMaterial({ map: posterTex, roughness: 0.42, metalness: 0.05 }), -0.15, 2.40, -3.46);
    posterArt.castShadow = false;
    scene.add(posterArt);

    // Rak buku dinding (kayu PBR)
    scene.add(box(0.86, 0.08, 0.32, pbrMat('wood', 0x8b5e3c, { repeatX: 2 }), 0.98, 2.32, -3.33));
    [[0xf87171, 0.12, 0.38, 0.67], [0x38bdf8, 0.11, 0.44, 0.82], [0xfbbf24, 0.13, 0.34, 0.97], [0x34d399, 0.11, 0.41, 1.12], [0xa78bfa, 0.12, 0.36, 1.27]]
      .forEach(([c, w, h, x]) => scene.add(box(w, h, 0.24, pbrMat('fabric', c, { roughness: 0.8 }), x, 2.36 + h / 2, -3.33)));

    // Jam dinding analog live (jarum mengikuti P.minutes)
    const clockG = new THREE.Group();
    const bezel = cyl(0.36, 0.36, 0.07, pbrMat('metal', 0x1e293b, { roughness: 0.3, metalness: 0.78 }), 0, 0, 0, 24);
    bezel.rotation.x = Math.PI / 2; clockG.add(bezel);
    const dialTex = makeClockFaceTexture();
    if (THREE.SRGBColorSpace) dialTex.colorSpace = THREE.SRGBColorSpace;
    const dial = new THREE.Mesh(new THREE.CircleGeometry(0.32, 24), new THREE.MeshStandardMaterial({ map: dialTex, roughness: 0.35, metalness: 0.05 }));
    dial.position.z = 0.038; clockG.add(dial);
    clockHour = new THREE.Group(); clockHour.position.z = 0.046;
    clockHour.add(box(0.032, 0.17, 0.012, mat(0x0f172a), 0, 0.075, 0));
    clockMin = new THREE.Group(); clockMin.position.z = 0.054;
    clockMin.add(box(0.022, 0.24, 0.012, mat(0x1e293b), 0, 0.105, 0));
    clockSec = new THREE.Group(); clockSec.position.z = 0.062;
    clockSec.add(box(0.012, 0.26, 0.008, hdrGlow(0xef4444, 1.2), 0, 0.11, 0));
    const pin = cyl(0.026, 0.026, 0.03, knobM, 0, 0, 0.06, 10);
    pin.rotation.x = Math.PI / 2;
    clockG.add(clockHour, clockMin, clockSec, pin);
    const kd = document.createElement('canvas'); kd.width = 256; kd.height = 64; jamDigital = new THREE.CanvasTexture(kd); jamDigital.colorSpace = THREE.SRGBColorSpace; jamTerakhir = '';
    const digital = new THREE.Mesh(new THREE.PlaneGeometry(.6, .15), new THREE.MeshBasicMaterial({ map: jamDigital, toneMapped: false })); digital.position.set(0, -.5, .03); clockG.add(digital);
    clockG.position.set(6.46, 2.55, -.75); clockG.rotation.y = -Math.PI / 2; clockG.scale.setScalar(1.15);
    clockG.traverse(o => { if (o.isMesh) { o.userData.act = 'jamDinding'; o.userData.shell = true; } }); clickables.push(clockG);
    scene.add(clockG);
    updateClockHands(0);

    // Panel aksen dinding & kabinet media TV di zona ruang santai (kanan)
    const tvWallG = new THREE.Group();
    const slatWoodM = pbrMat('wood', 0x523624, { repeatY: 3, roughness: 0.78 });
    for (let i = 0; i < 11; i++) {
      tvWallG.add(box(0.09, 2.5, 0.05, slatWoodM, -1.1 + i * 0.22, 1.55, -0.37));
    }
    tvWallG.add(box(2.38, 0.44, 0.60, pbrMat('wood', 0x1e293b, { repeatX: 2, roughness: 0.62 }), 0, 0.32, 0));
    tvWallG.add(box(2.42, 0.05, 0.64, pbrMat('wood', 0x8b5e3c, { repeatX: 3, roughness: 0.64 }), 0, 0.56, 0));
    const cabDoorM = pbrMat('wood', 0x334155, { roughness: 0.66 });
    tvWallG.add(box(0.95, 0.28, 0.03, cabDoorM, -0.56, 0.32, 0.30));
    tvWallG.add(box(0.95, 0.28, 0.03, cabDoorM, 0.56, 0.32, 0.30));
    [[-1.05, -0.22], [1.05, -0.22], [-1.05, 0.22], [1.05, 0.22]].forEach(([x, z]) => tvWallG.add(cyl(0.03, 0.02, 0.12, metalMid, x, 0.06, z, 8)));
    addCS(tvWallG, 2.68, 0.88, 0, 0, 0.6);
    tvWallG.position.set(4.25, 0, -3.08);
    scene.add(tvWallG);

    // Kasur di sisi kiri (kayu + kain kasur/selimut PBR + contact shadow)
    const bedG = new THREE.Group();
    Perabot.bed(THREE, bedG);
    addCS(bedG, 2.15, 3.05, 0, 0, 0.64);
    bedG.position.set(-3.45, 0, 1.65); props.bed = bedG;
    bedG.traverse(o => { if (o.isMesh && !o.userData.isCS) o.userData.act = 'sleep'; });
    scene.add(bedG); clickables.push(bedG);

    // Lemari pakaian 3D di dinding kiri sebelah kasur + Cermin Planar Reflector (High) / EnvMap (Low)
    const wardrobeG = new THREE.Group();
    const wdBodyM = pbrMat('wood', 0x5c3d28, { repeatY: 2, roughness: 0.76 });
    const wdDoorM = pbrMat('wood', 0x734d33, { repeatY: 2, roughness: 0.68 });
    const wdTrimM = pbrMat('wood', 0x462c1b, { roughness: 0.8 });
    wardrobeG.add(box(0.64, 0.08, 1.00, wdTrimM, 0, 0.04, 0));
    wardrobeG.add(box(0.66, 2.02, 1.02, wdBodyM, 0, 1.09, 0));
    wardrobeG.add(box(0.72, 0.08, 1.08, wdTrimM, 0, 2.13, 0));
    wardrobeG.add(box(0.035, 1.58, 0.47, wdDoorM, 0.335, 1.27, -0.25));
    wardrobeG.add(box(0.035, 1.58, 0.47, wdDoorM, 0.335, 1.27, 0.25));
    wardrobeG.add(box(0.035, 0.32, 0.96, wdDoorM, 0.335, 0.28, 0));
    wardrobeG.add(box(0.02, 1.38, 0.34, pbrMat('metal', 0xcbd5e1, { roughness: 0.22, metalness: 0.85 }), 0.352, 1.28, 0.25));
    if (typeof Gfx3D !== 'undefined') {
      mirrorGroup = Gfx3D.createReflectiveSurface(0.28, 1.30, {
        color: 0xdbeafe, roughness: 0.04, metalness: 0.92, transparent: false, reflectColor: 0x99b3cc
      });
      mirrorGroup.position.set(0.365, 1.28, 0.25);
      mirrorGroup.rotation.y = Math.PI / 2;
      wardrobeG.add(mirrorGroup);
    } else {
      const wdMirror = box(0.015, 1.30, 0.28, mat(0xbae6fd, { metal: 0.88, rough: 0.1 }), 0.36, 1.28, 0.25);
      wdMirror.castShadow = false; wardrobeG.add(wdMirror);
    }
    wardrobeG.add(box(0.03, 0.24, 0.025, knobM, 0.368, 1.20, -0.055));
    wardrobeG.add(box(0.03, 0.24, 0.025, knobM, 0.368, 1.20, 0.055));
    wardrobeG.add(box(0.03, 0.03, 0.22, knobM, 0.368, 0.30, 0));
    addCS(wardrobeG, 0.98, 1.32, 0, 0, 0.6);
    wardrobeG.position.set(-4.08, 0, -0.22);
    wardrobeG.traverse(o => { if (o.isMesh) o.userData.act = 'wardrobe'; });
    scene.add(wardrobeG); clickables.push(wardrobeG);

    // Meja kerja di zona kerja kiri-tengah (kayu solid PBR + kaki metal)
    const deskG = new THREE.Group();
    deskG.add(box(2.9, 0.1, 1.22, pbrMat('wood', 0xb7793f, { repeatX: 3, repeatY: 1, roughness: 0.64, bumpScale: 0.028 }), 0, 0.95, 0));
    [[-1.3, -0.48], [1.3, -0.48], [-1.3, 0.48], [1.3, 0.48]].forEach(([x, z]) => deskG.add(box(0.1, 0.95, 0.1, metalDark, x, 0.475, z)));
    addCS(deskG, 3.2, 1.48, 0, 0, 0.56);
    deskG.position.set(0.25, 0, -2.45);
    scene.add(deskG);

    // Kursi kerja standar (otomatis disembunyikan saat kursi gaming aktif)
    chairG = new THREE.Group();
    Kamar2.kursi(THREE, chairG);
    addCS(chairG, 1.0, 1.0, 0, 0, 0.5);
    chairG.position.set(CHAIR.x, 0, CHAIR.z);
    scene.add(chairG);

    // Laptop aluminium PBR + layar emissive HDR (klik untuk buka OS)
    lapG = new THREE.Group();
    lapG.add(box(0.88, 0.04, 0.58, pbrMat('metal', 0xcbd5e1, { roughness: 0.26, metalness: 0.88, envMapIntensity: 1.2 }), 0, 0.02, 0));
    const lid = new THREE.Group();
    lid.position.set(0, 0.04, -0.28); lid.rotation.x = -0.22;
    lid.add(box(0.88, 0.56, 0.03, pbrMat('metal', 0x94a3b8, { roughness: 0.28, metalness: 0.85 }), 0, 0.28, 0));
    screenMat = Kamar2.layar(THREE);
    const lapScr = new THREE.Mesh(new THREE.PlaneGeometry(0.82, 0.5), screenMat); lapScr.position.set(0, 0.28, 0.017);
    lid.add(lapScr);
    lapG.add(lid);
    lapG.position.set(0.25, 1.0, -2.42);
    lapG.traverse(o => { if (o.isMesh) o.userData.act = 'laptop'; });
    scene.add(lapG); clickables.push(lapG);

    // Cangkir kopi keramik Physical clearcoat di meja (klik untuk minum)
    const mugMat = new THREE.MeshPhysicalMaterial({ color: 0xf8fafc, roughness: 0.18, metalness: 0.04, clearcoat: 0.9, clearcoatRoughness: 0.12 });
    const coffeeLiqMat = new THREE.MeshPhysicalMaterial({ color: 0x3b1f0e, roughness: 0.08, clearcoat: 1.0 });
    deskCup = new THREE.Group();
    deskCup.add(cyl(0.085, 0.075, 0.18, mugMat, 0, 0.09, 0));
    deskCup.add(cyl(0.07, 0.07, 0.02, coffeeLiqMat, 0, 0.175, 0));
    deskCup.position.set(1.02, 1.0, -2.18);
    deskCup.traverse(o => { if (o.isMesh) o.userData.act = 'coffee'; });
    scene.add(deskCup); clickables.push(deskCup);

    // Karakter pemain 3D (rig artikulasi PBR + Fresnel + secondary motion)
    playerRig = makeRig(AVATARS[P.avatar] || AVATARS.sky, P.hairColor || '#231712', {
      outfit: P.outfit || 'casual',
      hairStyle: P.hairStyle || 'short'
    });
    charG = playerRig.root; hipsG = playerRig.hipsG; upperG = playerRig.upperG; headG = playerRig.headG; torsoM = playerRig.torsoM;
    armL = playerRig.armL; elbL = playerRig.elbL; armR = playerRig.armR; elbR = playerRig.elbR;
    legL = playerRig.legL; kneeL = playerRig.kneeL; legR = playerRig.legR; kneeR = playerRig.kneeR;

    handCup = new THREE.Group();
    handCup.add(cyl(0.075, 0.065, 0.16, mugMat, 0, 0, 0));
    handCup.add(cyl(0.06, 0.06, 0.02, coffeeLiqMat, 0, 0.075, 0));
    handCup.position.set(0, -0.27, -0.09); handCup.visible = false; elbR.add(handCup);
    handPhone = new THREE.Group();
    handPhone.add(box(0.11, 0.2, 0.02, pbrMat('metal', 0x0f172a, { roughness: 0.24, metalness: 0.85 }), 0, 0, 0));
    handPhone.add(box(0.09, 0.17, 0.024, hdrGlow(0x38bdf8, 1.45), 0, 0, 0));
    handPhone.position.set(-0.03, -0.3, -0.08); handPhone.visible = false; elbR.add(handPhone);
    const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x7dd3fc, roughness: 0.06, metalness: 0.05, clearcoat: 1.0, transparent: true, opacity: 0.72, envMapIntensity: 1.4 });
    const bread = () => rotiTawar();
    const glass = () => cyl(0.065, 0.055, 0.18, glassMat);
    const book = () => { const g = new THREE.Group(); g.add(box(0.3, 0.04, 0.22, pbrMat('fabric', 0xdc2626, { roughness: 0.82 })), box(0.27, 0.02, 0.2, mat(0xf8fafc), 0, 0.03, 0)); return g; };
    const can = () => { const g = new THREE.Group(); const cm = pbrMat('metal', 0x22c55e, { roughness: 0.4, metalness: 0.45 }); g.add(cyl(0.09, 0.09, 0.16, cm), box(0.03, 0.03, 0.2, cm, 0, 0.02, -0.14)); return g; };
    const spatula = () => {
      const g = new THREE.Group();
      const handle = cyl(0.014, 0.014, 0.34, pbrMat('wood', 0x92400e), 0, 0, -0.13, 8);
      handle.rotation.x = Math.PI / 2;
      g.add(handle, box(0.085, 0.018, 0.105, pbrMat('metal', 0xcbd5e1, { roughness: 0.22, metalness: 0.92 }), 0, -0.01, -0.33));
      return g;
    };
    const catFoodPouch = () => {
      const g = new THREE.Group();
      g.add(box(0.14, 0.19, 0.07, pbrMat('fabric', 0xf59e0b, { roughness: 0.65 })), box(0.146, 0.055, 0.074, mat(0xfef08a, { rough: 0.5 }), 0, 0.025, 0));
      return g;
    };
    const noodleBowl = () => {
      const g = new THREE.Group();
      g.add(cyl(0.14, 0.08, 0.1, mat(0xdc2626, { rough: 0.35 }), 0, 0, 0, 18), cyl(0.125, 0.125, 0.02, mat(0xfacc15, { rough: 0.6 }), 0, 0.05, 0, 18));
      g.add(box(0.012, 0.22, 0.012, mat(0xa16207), 0.05, 0.14, 0), box(0.012, 0.22, 0.012, mat(0xa16207), 0.085, 0.13, 0), box(0.06, 0.02, 0.05, mat(0x22c55e), -0.04, 0.065, 0.02));
      return g;
    };
    handItem = { eat: bread(), water: glass(), read: book(), plant: can(), cook: spatula(), feedCat: catFoodPouch() };   // mie ayam dimakan di meja (rumah.js)
    for (const m of Object.values(handItem)) { m.position.set(0, -0.28, -0.09); m.visible = false; elbR.add(m); }

    charG.position.set(CHAIR.x, -0.02, CHAIR.z);
    playerRig.prevX = CHAIR.x; playerRig.prevZ = CHAIR.z;
    scene.add(charG);

    // Meja camilan (kopi, roti, air) di sisi kanan ruang santai & meja buku di dekat jendela
    const snack = new THREE.Group();
    snack.add(box(0.7, 0.08, 0.95, pbrMat('wood', 0x8b5e3c), 0, 0.82, 0), box(0.1, 0.8, 0.1, metalDark, 0, 0.4, 0), box(0.5, 0.05, 0.6, metalDark, 0, 0.03, 0));
    tableItems.water = glass(); tableItems.water.position.set(0, 0.95, -0.28);
    tableItems.eat = bread(); tableItems.eat.position.set(0, 0.9, 0.2);
    snack.add(box(0.34, 0.02, 0.3, mugMat, 0, 0.87, 0.2), tableItems.water, tableItems.eat, cyl(0.08, 0.07, 0.17, new THREE.MeshPhysicalMaterial({ color: 0xf87171, roughness: 0.2, clearcoat: 0.85 }), 0, 0.95, 0));
    addCS(snack, 0.95, 1.15, 0, 0, 0.52);
    snack.position.set(5.85, 0, -0.65); scene.add(snack); props.snack = snack;

    // Dapur Mini dengan kompor induksi Physical glass + panci stainless + ketel di sebelah meja camilan
    const kitchenG = new THREE.Group();
    kitchenG.add(box(0.66, 0.84, 0.84, pbrMat('wood', 0x334155, { roughness: 0.72 }), 0, 0.42, 0));
    kitchenG.add(box(0.70, 0.06, 0.88, pbrMat('marble', 0xe2e8f0, { roughness: 0.32, metalness: 0.08, envMapIntensity: 1.15 }), 0, 0.87, 0));
    const kCabM = pbrMat('wood', 0x475569, { roughness: 0.65 });
    kitchenG.add(box(0.03, 0.52, 0.36, kCabM, -0.335, 0.32, -0.20));
    kitchenG.add(box(0.03, 0.52, 0.36, kCabM, -0.335, 0.32, 0.20));
    kitchenG.add(box(0.03, 0.16, 0.76, kCabM, -0.335, 0.70, 0));
    const kHandleM = pbrMat('metal', 0xcbd5e1, { roughness: 0.2, metalness: 0.92 });
    kitchenG.add(box(0.025, 0.14, 0.022, kHandleM, -0.36, 0.40, -0.05), box(0.025, 0.14, 0.022, kHandleM, -0.36, 0.40, 0.05));
    kitchenG.add(box(0.025, 0.022, 0.18, kHandleM, -0.36, 0.70, 0));
    // Kompor induksi hitam mengilap Physical clearcoat + ring pemanas HDR menyala saat memasak
    kitchenG.add(box(0.42, 0.02, 0.44, new THREE.MeshPhysicalMaterial({ color: 0x0f172a, roughness: 0.12, metalness: 0.25, clearcoat: 1.0 }), -0.02, 0.91, -0.12));
    cookBurnerMat = hdrGlow(0x9a3412, 0.5);
    const burnerRing = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.011, 8, 20), cookBurnerMat);
    burnerRing.rotation.x = Math.PI / 2; burnerRing.position.set(-0.02, 0.923, -0.12);
    kitchenG.add(burnerRing);
    [[-0.20, -0.22, 0xef4444], [-0.20, -0.16, 0x38bdf8], [-0.20, -0.10, 0x34d399]].forEach(([x, z, c]) => {
      const dot = box(0.02, 0.008, 0.02, hdrGlow(c, 1.5), x, 0.922, z);
      dot.castShadow = false; kitchenG.add(dot);
    });
    // Panci stainless + kuah hangat + pegangan
    const potM = pbrMat('metal', 0xb8c4d4, { roughness: 0.2, metalness: 0.94, envMapIntensity: 1.35 });
    kitchenG.add(cyl(0.125, 0.11, 0.15, potM, -0.02, 0.995, -0.12, 16));
    kitchenG.add(cyl(0.112, 0.112, 0.016, new THREE.MeshPhysicalMaterial({ color: 0xd97706, roughness: 0.14, clearcoat: 0.9 }), -0.02, 1.058, -0.12, 14));
    kitchenG.add(box(0.03, 0.025, 0.05, mat(0x1e293b), -0.02, 1.03, -0.26), box(0.03, 0.025, 0.05, mat(0x1e293b), -0.02, 1.03, 0.02));
    // Ketel air merah enamel
    const ketM = new THREE.MeshPhysicalMaterial({ color: 0xdc2626, roughness: 0.22, metalness: 0.35, clearcoat: 0.85 });
    kitchenG.add(cyl(0.075, 0.10, 0.16, ketM, 0.04, 0.98, 0.24, 14));
    kitchenG.add(cyl(0.055, 0.068, 0.025, mat(0x1e293b), 0.04, 1.07, 0.24, 12));
    kitchenG.add(box(0.022, 0.12, 0.03, mat(0x1e293b), 0.13, 1.02, 0.24));
    const spout = cyl(0.015, 0.022, 0.09, ketM, -0.05, 1.01, 0.24, 8); spout.rotation.z = 0.7; kitchenG.add(spout);
    addCS(kitchenG, 0.96, 1.12, 0, 0, 0.56);
    Perabot.kitchen(THREE, kitchenG);
    Kamar2.build(THREE, scene, clickables);
    window.Kamar3?.build(THREE, scene, clickables, props.bed);
    window.Rumahku?.build(THREE, { scene, clickables, shell: shellG, teras: window.Kamar3?.teras() });
    kitchenG.position.set(5.96, 0, 0.40);
    kitchenG.traverse(o => { if (o.isMesh) o.userData.act = 'cook'; });
    scene.add(kitchenG); clickables.push(kitchenG); props.kitchen = kitchenG;
    Rumah.build(THREE, scene, clickables, props);
    window.Raipee?.build(THREE, scene, clickables);
    // bidikan kamera HP: depan = swafoto, belakang = sudut pandang karakter
    window.Room3D_foto = depan => {
      if (!active || !renderer || !charG) return null;
      const c = new THREE.PerspectiveCamera(depan ? 50 : 62, 3 / 4, .05, 120), p = charG.getWorldPosition(new THREE.Vector3()), r = charG.rotation.y;
      const f = new THREE.Vector3(-Math.sin(r), 0, -Math.cos(r)), duduk = seated || resting();
      const mata = p.clone().add(new THREE.Vector3(0, duduk ? 1.2 : 1.52, 0));
      if (depan) { c.position.copy(mata).addScaledVector(f, .95).add(new THREE.Vector3(0, .08, 0)); c.lookAt(mata.clone().add(new THREE.Vector3(0, -.12, 0))); }
      else { c.position.copy(mata).addScaledVector(f, .3); c.lookAt(mata.clone().addScaledVector(f, 3).add(new THREE.Vector3(0, -.45, 0))); }
      const hpAda = hp?.visible; if (hp) hp.visible = false;
      renderer.render(scene, c);
      const k = document.createElement('canvas'); k.width = 270; k.height = 360; const g = k.getContext('2d'), s = renderer.domElement;
      // proyeksi 3:4 mengisi seluruh kanvas, lalu dikembalikan ke bidang foto 3:4
      g.drawImage(s, 0, 0, s.width, s.height, 0, 0, 270, 360); if (hp) hp.visible = hpAda;
      return k.toDataURL('image/jpeg', .72);
    };

    const stand = new THREE.Group();
    stand.add(box(0.75, 0.08, 0.5, pbrMat('wood', 0x8b5e3c), 0, 0.75, 0), box(0.1, 0.72, 0.1, metalDark, 0, 0.37, 0));
    tableItems.read = book(); tableItems.read.position.set(0, 0.82, 0); stand.add(tableItems.read);
    addCS(stand, 0.95, 0.72, 0, 0, 0.5);
    stand.position.set(-2.35, 0, -2.85); scene.add(stand);
    for (const [g, k] of [[snack, 'eat'], [stand, 'read']]) { g.traverse(o => { if (o.isMesh) o.userData.spot = k; }); clickables.push(g); }
    tableItems.water.userData.spot = 'water';

    // Zzz saat tidur (HDR glow biru lembut)
    zzzGroup = new THREE.Group();
    const zzzMat = hdrGlow(0x93c5fd, 1.5);
    for (let i = 0; i < 3; i++) {
      const s = new THREE.Mesh(new THREE.OctahedronGeometry(0.09 + i * 0.025), zzzMat);
      s.position.set(i * 0.2, i * 0.3, 0);
      zzzGroup.add(s);
    }
    zzzGroup.position.set(-3.3, 1.25, 1.0);
    zzzGroup.visible = false;
    scene.add(zzzGroup);

    /* ---------- Item Toko & Perlengkapan Kamar (syncProps) ---------- */
    // Tanaman hias: pot terakota PBR + daun foliage dengan Subsurface Translucency & Wind Sway
    const plant = new THREE.Group();
    plant.add(cyl(0.24, 0.18, 0.38, pbrMat('brick', 0xc2410c, { roughness: 0.86 }), 0, 0.19, 0));
    const leafMat = pbrMat('foliage', 0x22c55e, {
      roughness: 0.74, metalness: 0.02,
      sss: { color: 0x86efac, scale: 0.36 },
      wind: { amp: 0.042, speed: 1.85 }
    });
    for (let i = 0; i < 5; i++) {
      const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.55, 7), leafMat);
      leaf.position.set(Math.cos(i * 1.25) * 0.14, 0.52, Math.sin(i * 1.25) * 0.14);
      leaf.rotation.z = (i % 2 ? 0.35 : -0.35);
      leaf.castShadow = true; leaf.receiveShadow = true;
      plant.add(leaf);
    }
    addCS(plant, 0.65, 0.65, 0, 0, 0.55);
    plant.position.set(-1.62, 0, -2.95);
    scene.add(plant); props.plant = plant;

    // Lampu meja dengan kap HDR emissive
    const lamp = new THREE.Group();
    lamp.add(cyl(0.12, 0.14, 0.05, metalMid, 0, 0.025, 0));
    lamp.add(cyl(0.025, 0.025, 0.5, metalMid, 0, 0.27, 0));
    lampShadeMat = hdrGlow(0xfbbf24, 1.7, { emissive: 0xf59e0b, roughness: 0.35 });
    const lampShade = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.2, 14), lampShadeMat);
    lampShade.position.set(0.08, 0.54, 0); lamp.add(lampShade);
    lampLight = new THREE.PointLight(0xfde68a, 2.8, 6.5, 1.5);
    lampLight.position.set(0.1, 0.45, 0.1);
    lamp.add(lampLight);
    lamp.position.set(-0.62, 1.0, -2.84);
    scene.add(lamp); props.lamp = lamp;

    // Monitor kedua dengan layar HDR
    const mon = new THREE.Group();
    mon.add(box(0.08, 0.24, 0.08, metalMid, 0, 0.12, 0));
    mon.add(box(0.32, 0.03, 0.2, metalMid, 0, 0.015, 0));
    mon.add(box(0.95, 0.56, 0.05, metalDark, 0, 0.48, 0));
    const monScr = box(0.87, 0.48, 0.06, hdrGlow(0x10b981, 1.35), 0, 0.48, 0.01); monScr.castShadow = false;
    mon.add(monScr);
    mon.position.set(1.25, 1.0, -2.74); mon.rotation.y = -0.38;
    scene.add(mon); props.monitor = mon;

    // Kucing peliharaan PBR dengan bulu fabric + Fresnel rim
    catG = new THREE.Group();
    const catM = pbrMat('fabric', 0xf59e0b, { repeat: 2, roughness: 0.88, rim: { color: 0xfde68a, power: 3.0, intensity: 0.28 } });
    catG.add(box(0.46, 0.28, 0.3, catM, 0, 0.14, 0));
    const catHead = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 14), catM); catHead.position.set(0.24, 0.3, 0); catHead.castShadow = true; catG.add(catHead);
    const ear1 = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.12, 4), catM); ear1.position.set(0.2, 0.47, -0.07); catG.add(ear1);
    const ear2 = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.12, 4), catM); ear2.position.set(0.2, 0.47, 0.07); catG.add(ear2);
    addCS(catG, 0.68, 0.52, 0.04, 0, 0.5);
    catG.position.set(0.45, 0.03, 1.55);
    catG.traverse(o => { if (o.isMesh) o.userData.act = 'petCat'; });
    scene.add(catG); props.cat = catG;

    // Mangkuk makanan & air kucing di sebelah kucing
    catBowlG = new THREE.Group();
    catBowlG.add(cyl(0.26, 0.26, 0.012, pbrMat('rug', 0x38bdf8, { roughness: 0.9 }), 0.06, 0.006, 0, 18));
    catBowlG.add(cyl(0.15, 0.18, 0.085, new THREE.MeshPhysicalMaterial({ color: 0xf43f5e, roughness: 0.2, clearcoat: 0.85 }), -0.03, 0.048, 0, 16));
    catKibbleM = cyl(0.12, 0.12, 0.032, pbrMat('bark', 0x78350f, { roughness: 0.92 }), -0.03, 0.082, 0, 14);
    catBowlG.add(catKibbleM);
    const kbM = pbrMat('bark', 0x92400e, { roughness: 0.9 });
    for (let i = 0; i < 5; i++) {
      const kb = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 6), kbM);
      kb.position.set(-0.03 + Math.cos(i * 1.25) * 0.055, 0.098, Math.sin(i * 1.25) * 0.055);
      catBowlG.add(kb);
    }
    catBowlG.add(cyl(0.095, 0.115, 0.068, mugMat, 0.22, 0.04, 0.03, 14));
    catBowlG.add(cyl(0.08, 0.08, 0.012, glassMat, 0.22, 0.068, 0.03, 12));
    catBowlG.position.set(1.15, 0, 1.55);
    catBowlG.visible = false;
    catBowlG.traverse(o => { if (o.isMesh) o.userData.act = 'feedCat'; });
    scene.add(catBowlG); clickables.push(catBowlG);

    // Mesin Espresso
    const esp = new THREE.Group();
    esp.add(box(0.36, 0.42, 0.3, new THREE.MeshPhysicalMaterial({ color: 0xef4444, roughness: 0.22, metalness: 0.35, clearcoat: 0.9 }), 0, 0.21, 0));
    esp.add(box(0.28, 0.06, 0.24, metalDark, 0, 0.03, 0.08));
    esp.position.set(1.42, 1.0, -2.14);
    esp.traverse(o => { if (o.isMesh) o.userData.act = 'coffee'; });
    scene.add(esp); props.espresso = esp;

    // Rak Server mini dengan LED HDR berkedip
    const srv = new THREE.Group();
    srv.add(box(0.75, 1.55, 0.65, pbrMat('metal', 0x0f172a, { roughness: 0.38, metalness: 0.78 }), 0, 0.775, 0));
    serverLeds = [];
    for (let i = 0; i < 4; i++) {
      const led = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.04, 0.02), hdrGlow(i % 2 ? 0x38bdf8 : 0x34d399, 2.0));
      led.position.set(-0.2 + i * 0.12, 1.3 - i * 0.26, 0.33);
      srv.add(led); serverLeds.push(led);
    }
    addCS(srv, 1.02, 0.92, 0, 0, 0.6);
    srv.position.set(2.22, 0, -2.95);
    scene.add(srv); props.server = srv;

    // Strip LED RGB meja (HDR Bloom!)
    const rgb = box(2.9, 0.05, 0.05, hdrGlow(0xa855f7, 2.1), 0.25, 1.02, -3.08);
    rgb.castShadow = false;
    scene.add(rgb); props.rgb = rgb;

    // Gitar Akustik kayu PBR
    const gui = new THREE.Group();
    gui.add(cyl(0.22, 0.24, 0.1, pbrMat('wood', 0xd97706, { roughness: 0.45 }), 0, 0.35, 0));
    gui.add(box(0.07, 0.65, 0.05, pbrMat('wood', 0x451a03, { roughness: 0.55 }), 0, 0.85, 0));
    gui.position.set(5.85, 0.05, 2.35); gui.rotation.z = 0.16; gui.rotation.y = -0.65;
    gui.traverse(o => { if (o.isMesh) o.userData.act = 'playGuitar'; });
    scene.add(gui); props.guitar = gui;

    // 1. AC Split di dinding belakang bagian atas (klik -> act 'ac')
    const acG = new THREE.Group();
    acG.add(box(1.56, 0.42, 0.32, new THREE.MeshPhysicalMaterial({ color: 0xf8fafc, roughness: 0.24, clearcoat: 0.65 }), 0, 0, 0));
    acG.add(box(1.42, 0.03, 0.02, metalMid, 0, 0.02, 0.165));
    acG.add(box(1.38, 0.09, 0.14, mat(0x0f172a), 0, -0.15, 0.10));
    acLedMat = hdrGlow(0x334155, 0);
    const acLed = box(0.04, 0.04, 0.02, acLedMat, 0.62, 0.08, 0.165); acLed.castShadow = false; acG.add(acLed);
    acDispMat = hdrGlow(0x38bdf8, 0.2, { transparent: true, opacity: 0.15 });
    const acDisp = box(0.18, 0.07, 0.02, acDispMat, 0.44, 0.08, 0.165); acDisp.castShadow = false; acG.add(acDisp);
    acLouver = new THREE.Group();
    acLouver.position.set(0, -0.17, 0.16);
    acLouver.add(box(1.36, 0.06, 0.02, mat(0xe2e8f0), 0, -0.02, 0));
    acG.add(acLouver);
    acG.position.set(4.25, 3.28, -3.32);
    acG.traverse(o => { if (o.isMesh) o.userData.act = 'ac'; });
    scene.add(acG); props.ac = acG; clickables.push(acG);

    // 2. Smart TV Modern di atas kabinet media (HDR emissive saat menyala)
    const tvG = new THREE.Group();
    tvG.add(box(2.08, 1.18, 0.06, pbrMat('metal', 0x0f172a, { roughness: 0.28, metalness: 0.72 }), 0, 0.72, 0));
    tvG.add(box(0.08, 0.18, 0.24, metalDark, -0.58, 0.09, 0.02));
    tvG.add(box(0.08, 0.18, 0.24, metalDark, 0.58, 0.09, 0.02));
    tvCanvas = document.createElement('canvas'); tvCanvas.width = 256; tvCanvas.height = 144;
    tvCtx = tvCanvas.getContext('2d');
    tvTex = new THREE.CanvasTexture(tvCanvas);
    if (THREE.SRGBColorSpace) tvTex.colorSpace = THREE.SRGBColorSpace;
    drawTvScreen(0);
    tvScreenMat = new THREE.MeshStandardMaterial({ color: 0x0b0f17, map: tvTex, emissive: 0xffffff, emissiveMap: tvTex, emissiveIntensity: 0, roughness: 0.18, metalness: 0.12, toneMapped: false });
    const tvPanel = box(1.96, 1.06, 0.02, tvScreenMat, 0, 0.72, 0.032); tvPanel.castShadow = false;
    tvG.add(tvPanel);
    tvLedMat = hdrGlow(0xef4444, 1.5);
    const tvLed = box(0.05, 0.02, 0.02, tvLedMat, 0.88, 0.15, 0.035); tvLed.castShadow = false;
    tvG.add(tvLed);
    tvLight = new THREE.PointLight(0x60a5fa, 0, 7.0, 1.5);
    tvLight.position.set(0, 0.75, 0.65);
    tvG.add(tvLight);
    tvG.position.set(4.25, 0.58, -3.14);
    tvG.traverse(o => { if (o.isMesh) o.userData.act = 'watchTv'; });
    scene.add(tvG); props.tv = tvG; clickables.push(tvG);

    // 3. Gaming PC (Tempered Glass Physical Tower + Dual Monitor + HDR RGB Fans/Keyboard)
    const pcG = new THREE.Group();
    pcScreenMats = []; pcRgbMats = []; pcFanMeshes = [];
    const tower = new THREE.Group();
    tower.add(box(0.28, 0.56, 0.50, pbrMat('metal', 0x0f172a, { roughness: 0.34, metalness: 0.78 }), 0, 0.28, 0));
    const glassSide = box(0.015, 0.48, 0.44, new THREE.MeshPhysicalMaterial({ color: 0x1e293b, transparent: true, opacity: 0.34, roughness: 0.08, metalness: 0.12, clearcoat: 1.0, envMapIntensity: 1.5 }), 0.142, 0.28, 0);
    glassSide.castShadow = false; tower.add(glassSide);
    const gpuRgb = hdrGlow(0xa855f7, 2.0); pcRgbMats.push(gpuRgb);
    tower.add(box(0.14, 0.05, 0.30, gpuRgb, 0.02, 0.24, -0.02));
    const frontStripM = hdrGlow(0x38bdf8, 2.0); pcRgbMats.push(frontStripM);
    tower.add(box(0.025, 0.50, 0.02, frontStripM, 0.12, 0.28, 0.252));
    for (let i = 0; i < 3; i++) {
      const fMat = hdrGlow(0x38bdf8, 2.0); pcRgbMats.push(fMat);
      const fan = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.014, 8, 16), fMat);
      fan.position.set(0, 0.14 + i * 0.14, 0.254);
      tower.add(fan); pcFanMeshes.push(fan);
    }
    tower.position.set(-0.98, 1.0, -2.50);
    pcG.add(tower);

    // Dual Gaming Monitor dengan strip RGB HDR
    const dualG = new THREE.Group();
    dualG.add(box(0.08, 0.34, 0.08, metalDark, 0, 0.17, -0.06));
    dualG.add(box(0.42, 0.03, 0.22, metalDark, 0, 0.015, -0.02));
    for (const side of [-1, 1]) {
      const mg = new THREE.Group();
      mg.position.set(side * 0.44, 0.44, 0);
      mg.rotation.y = -side * 0.16;
      mg.add(box(0.84, 0.50, 0.04, pbrMat('metal', 0x090d16, { roughness: 0.36, metalness: 0.65 }), 0, 0, 0));
      const sm = new THREE.MeshStandardMaterial({ color: 0x0b0f17, emissive: 0x38bdf8, emissiveIntensity: 0, roughness: 0.2, toneMapped: false });
      pcScreenMats.push(sm);
      const scr = box(0.78, 0.44, 0.015, sm, 0, 0, 0.022); scr.castShadow = false;
      mg.add(scr);
      const backRgb = hdrGlow(0xec4899, 2.0); pcRgbMats.push(backRgb);
      mg.add(box(0.74, 0.025, 0.02, backRgb, 0, 0.22, -0.025));
      dualG.add(mg);
    }
    dualG.position.set(0.36, 1.0, -2.84);
    pcG.add(dualG);

    // Keyboard mekanikal RGB + mousepad + mouse
    const kbG = new THREE.Group();
    kbG.add(box(0.92, 0.012, 0.34, pbrMat('fabric', 0x0f172a, { roughness: 0.94 }), 0, 0.006, 0));
    kbG.add(box(0.46, 0.028, 0.16, metalDark, -0.14, 0.024, 0));
    const kbRgbM = hdrGlow(0x22d3ee, 1.9); pcRgbMats.push(kbRgbM);
    kbG.add(box(0.47, 0.014, 0.17, kbRgbM, -0.14, 0.014, 0));
    kbG.add(box(0.08, 0.032, 0.12, metalDark, 0.26, 0.022, 0.01));
    kbG.add(box(0.02, 0.012, 0.03, kbRgbM, 0.26, 0.038, -0.02));
    kbG.position.set(0.36, 1.0, -2.06);
    pcG.add(kbG);

    pcLight = new THREE.PointLight(0xa855f7, 0, 5.5, 1.5);
    pcLight.position.set(0.1, 1.55, -2.35);
    pcG.add(pcLight);
    pcG.traverse(o => { if (o.isMesh) o.userData.act = 'gamingpc'; });
    scene.add(pcG); props.gamingpc = pcG; clickables.push(pcG);

    // 4. Kursi Gaming gaya racing PBR (menggantikan chairG saat aktif)
    const gChair = new THREE.Group();
    const gcDark = pbrMat('fabric', 0x111827, { roughness: 0.62, metalness: 0.08 });
    const gcRed = pbrMat('fabric', 0xe11d48, { roughness: 0.56, metalness: 0.06 });
    gChair.add(cyl(0.42, 0.42, 0.05, metalDark, 0, 0.04, 0, 5));
    gChair.add(cyl(0.055, 0.055, 0.48, metalMid, 0, 0.28, 0));
    gChair.add(box(0.76, 0.12, 0.72, gcDark, 0, 0.55, 0));
    gChair.add(box(0.10, 0.15, 0.72, gcRed, -0.35, 0.58, 0));
    gChair.add(box(0.10, 0.15, 0.72, gcRed, 0.35, 0.58, 0));
    gChair.add(box(0.62, 1.08, 0.11, gcDark, 0, 1.12, 0.34));
    gChair.add(box(0.11, 1.04, 0.14, gcRed, -0.33, 1.12, 0.31));
    gChair.add(box(0.11, 1.04, 0.14, gcRed, 0.33, 1.12, 0.31));
    gChair.add(box(0.40, 0.14, 0.09, gcRed, 0, 1.48, 0.27));
    gChair.add(box(0.46, 0.16, 0.08, gcRed, 0, 0.76, 0.27));
    for (const s of [-1, 1]) {
      gChair.add(box(0.06, 0.28, 0.06, metalMid, s * 0.40, 0.69, 0.05));
      gChair.add(box(0.09, 0.05, 0.36, gcDark, s * 0.40, 0.84, 0.02));
    }
    addCS(gChair, 1.05, 1.05, 0, 0, 0.54);
    gChair.position.set(CHAIR.x, 0, CHAIR.z);
    scene.add(gChair); props.gamingchair = gChair;

    // 5. Sofa 2-Seater Modern PBR di area ruang santai menghadap TV
    const sofaG = new THREE.Group();
    const sfBody = pbrMat('fabric', 0x2a3b56, { repeat: 2, roughness: 0.92, metalness: 0.02 });
    const sfCush = pbrMat('fabric', 0x384d6e, { repeat: 2, roughness: 0.94, metalness: 0.02 });
    const sfLeg = pbrMat('wood', 0x8b5e3c, { roughness: 0.68 });
    [[-1.02, -0.38], [1.02, -0.38], [-1.02, 0.38], [1.02, 0.38]].forEach(([x, z]) => sofaG.add(cyl(0.04, 0.025, 0.18, sfLeg, x, 0.09, z, 8)));
    sofaG.add(box(2.36, 0.22, 1.02, sfBody, 0, 0.28, 0));
    sofaG.add(box(0.98, 0.16, 0.82, sfCush, -0.51, 0.46, -0.05));
    sofaG.add(box(0.98, 0.16, 0.82, sfCush, 0.51, 0.46, -0.05));
    sofaG.add(box(2.36, 0.66, 0.22, sfBody, 0, 0.68, 0.40));
    sofaG.add(box(0.96, 0.44, 0.16, sfCush, -0.51, 0.74, 0.28));
    sofaG.add(box(0.96, 0.44, 0.16, sfCush, 0.51, 0.74, 0.28));
    sofaG.add(box(0.22, 0.46, 1.02, sfBody, -1.07, 0.56, 0));
    sofaG.add(box(0.22, 0.46, 1.02, sfBody, 1.07, 0.56, 0));
    const pil1 = box(0.32, 0.30, 0.12, pbrMat('fabric', 0xf59e0b, { roughness: 0.9 }), -0.78, 0.68, 0.14); pil1.rotation.z = 0.22; pil1.rotation.y = 0.25; sofaG.add(pil1);
    const pil2 = box(0.32, 0.30, 0.12, pbrMat('fabric', 0x38bdf8, { roughness: 0.9 }), 0.78, 0.68, 0.14); pil2.rotation.z = -0.22; pil2.rotation.y = -0.25; sofaG.add(pil2);
    addCS(sofaG, 2.65, 1.32, 0, 0, 0.6);
    sofaG.position.set(4.25, 0, 1.35);
    sofaG.traverse(o => { if (o.isMesh) o.userData.act = 'sofa'; });
    scene.add(sofaG); props.sofa = sofaG; clickables.push(sofaG);

    // 6. Kulkas Mini Enamel Physical + Chrome di ujung kanan belakang (SPOT 'fridge' -> act 'eat')
    const frG = new THREE.Group();
    const frM = new THREE.MeshPhysicalMaterial({ color: 0xe2e8f0, roughness: 0.22, metalness: 0.18, clearcoat: 0.85, clearcoatRoughness: 0.14, envMapIntensity: 1.2 });
    const frChrome = pbrMat('metal', 0xcbd5e1, { roughness: 0.16, metalness: 0.95, envMapIntensity: 1.4 });
    frG.add(box(0.78, 1.30, 0.72, frM, 0, 0.65, 0));
    frG.add(box(0.79, 0.025, 0.02, mat(0x475569), 0, 0.90, 0.355));
    frG.add(box(0.035, 0.22, 0.05, frChrome, -0.28, 1.08, 0.38));
    frG.add(box(0.035, 0.44, 0.05, frChrome, -0.28, 0.62, 0.38));
    frG.add(box(0.07, 0.07, 0.02, mat(0x38bdf8, { rough: 0.4 }), 0.16, 1.06, 0.365));
    frG.add(box(0.08, 0.06, 0.02, mat(0xf59e0b, { rough: 0.4 }), 0.06, 0.74, 0.365));
    frG.add(box(0.06, 0.08, 0.02, mat(0x34d399, { rough: 0.4 }), 0.20, 0.68, 0.365));
    addCS(frG, 1.05, 0.98, 0, 0, 0.58);
    frG.position.set(5.95, 0, -2.95);
    frG.traverse(o => { if (o.isMesh) o.userData.spot = 'fridge'; });
    scene.add(frG); props.fridge = frG; clickables.push(frG);

    // 7. Kak Dini — Tutor 3D Interaktif langsung di dalam kamar (klik / dekati untuk panduan & quest)
    tutorRig = makeRig(0x0284c7, 0x3b2316, { outfit: 'blazer', hairStyle: 'long', gender: 'female', pants: 0x0f172a });
    const glassRimM = mat(0x1e293b, { rough: 0.25, metal: 0.7 });
    const glL = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.008, 6, 14), glassRimM);
    glL.position.set(-0.075, 0.23, -0.225); tutorRig.headG.add(glL);
    const glR = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.008, 6, 14), glassRimM);
    glR.position.set(0.075, 0.23, -0.225); tutorRig.headG.add(glR);
    tutorRig.headG.add(box(0.04, 0.01, 0.01, glassRimM, 0, 0.23, -0.225));
    const tBadge = makeNameBadge(window.Kakak?.pilih().nama || 'Kak Dini');
    tutorRig.badge = tBadge.sprite;
    tBadge.sprite.position.set(0, 2.08, 0);
    tBadge.sprite.scale.set(0.8, 0.2, 1);
    tutorRig.root.add(tBadge.sprite);
    tutorRig.root.position.set(TUTOR_POS.x, 0, TUTOR_POS.z);
    tutorRig.root.rotation.y = heading(-1, -0.4);
    tutorRig.root.traverse(o => { if (o.isMesh || o.isSprite) o.userData.act = 'tutor'; });
    scene.add(tutorRig.root); clickables.push(tutorRig.root);

    // 8. 3D Floating Golden Waypoint Beacon untuk Misi Eksplorasi (QuestSys)
    beaconG = new THREE.Group();
    const bMat = hdrGlow(0xfbbf24, 2.1, { transparent: true, opacity: 0.92 });
    const bRing = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.035, 10, 28), bMat);
    bRing.rotation.x = Math.PI / 2; bRing.position.y = 0.05;
    const bDiamond = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), hdrGlow(0xfde047, 2.3));
    bDiamond.position.y = 1.65;
    const bBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.22, 1.4, 12, 1, true), new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false }));
    bBeam.position.y = 0.72;
    beaconG.add(bRing, bDiamond, bBeam);
    beaconG.userData = { ring: bRing, diamond: bDiamond };
    beaconG.traverse(o => { o.raycast = () => {}; });
    beaconG.visible = false;
    scene.add(beaconG);

    syncProps();
    updateDayNight();
  }

  function markItems() {
    for (const k of ['plant', 'lamp', 'monitor', 'espresso', 'server', 'rgb', 'guitar', 'gamingchair']) props[k]?.traverse(o => { if (o.isMesh) { o.userData.act = 'item_' + k; delete o.userData.spot; } });
  }
  function syncDevices() {
    if (!scene) return;
    const dev = ensureDev();
    const m = ((typeof P !== 'undefined' && P && typeof P.minutes === 'number') ? P.minutes : 480) % 1440;
    const night = m >= 1140 || m < 360;

    // AC
    const acOn = !!(props.ac?.visible && dev.ac);
    if (acLedMat) {
      acLedMat.color.setHex(acOn ? 0x38bdf8 : 0x334155);
      acLedMat.emissive.setHex(acOn ? 0x38bdf8 : 0x000000);
      acLedMat.emissiveIntensity = acOn ? 2.0 : 0;
    }
    if (acDispMat) {
      acDispMat.opacity = acOn ? 0.95 : 0.12;
      acDispMat.emissiveIntensity = acOn ? 1.6 : 0;
    }

    // Smart TV
    const tvOn = !!(props.tv?.visible && dev.tv);
    if (tvScreenMat) {
      tvScreenMat.color.setHex(tvOn ? 0xffffff : 0x0b0f17);
      tvScreenMat.emissive.setHex(tvOn ? 0xffffff : 0x000000);
      tvScreenMat.emissiveIntensity = tvOn ? 1.28 : 0;
    }
    if (tvLedMat) {
      tvLedMat.color.setHex(tvOn ? 0x34d399 : 0xef4444);
      tvLedMat.emissive.setHex(tvOn ? 0x34d399 : 0xef4444);
      tvLedMat.emissiveIntensity = tvOn ? 1.8 : 1.2;
    }
    if (tvLight) tvLight.intensity = tvOn ? (night ? 4.2 : 2.1) : 0;

    // Gaming PC
    const pcOn = !!(props.gamingpc?.visible && dev.pc);
    pcScreenMats.forEach(sm => {
      sm.color.setHex(pcOn ? 0x1e293b : 0x090d16);
      sm.emissiveIntensity = pcOn ? 1.45 : 0;
    });
    if (pcLight) pcLight.intensity = pcOn ? (night ? 3.5 : 1.7) : 0;
    pcRgbMats.forEach(rm => {
      if (!pcOn) { rm.color.setHex(0x1f2937); rm.emissive.setHex(0x000000); rm.emissiveIntensity = 0; }
      else { rm.emissiveIntensity = 2.0; }
    });
  }

  function syncProps() {
    if (playerRig && window.Human) skinPlayer();
    if (!scene) return;
    const eq = P.equipped || {};
    P.items ||= {}; for (const k of ['sofa', 'tv', 'ac', 'bed', 'kitchen', 'snack', 'makan', 'sampah']) P.items[k] = true;
    Object.entries(props).forEach(([k, g]) => { g.visible = !!(P.items && P.items[k]) && eq[k] !== false; });
    if (props.paket) props.paket.visible = !!window.Kirim?.ada();
    MOVABLE.forEach(k => {
      const g = props[k]; if (!g) return;
      const home = g.userData.home ||= { x: g.position.x, z: g.position.z, r: g.rotation.y };
      const at = P.pos?.[k] || { x: 0, z: 0, r: 0 }, lega = LEGA[k] || {};
      const x = Math.max(-4.1, Math.min(6.1, home.x + (lega.x || 0) + at.x)), z = Math.max(-2.95, Math.min(3.9, home.z + (lega.z || 0) + at.z)), mx = x - home.x, mz = z - home.z;
      g.position.x = x; g.position.z = z; g.rotation.y = home.r + at.r * Math.PI / 4;
      // tabrakan dan titik berdiri ikut pindah
      BLOCKS.forEach((bl, i) => {
        if (bl[4] !== k) return; const o = BLOCK_HOME[i];
        let w = (o[1] - o[0]) / 2, d = (o[3] - o[2]) / 2; if (at.r % 4) [w, d] = [d, w];
        const cx = (o[0] + o[1]) / 2 + mx, cz = (o[2] + o[3]) / 2 + mz; bl[0] = cx - w; bl[1] = cx + w; bl[2] = cz - d; bl[3] = cz + d;
      });
      Object.entries(SPOTS).forEach(([n, sp]) => { if (sp.need !== k) return; const o = SPOT_HOME[n]; sp.stand = [o.stand[0] + mx, o.stand[1] + mz]; sp.look = [o.look[0] + mx, o.look[1] + mz]; });
    });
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
    const wKey = WALLS[cfg.wall] ? cfg.wall : 'navy';
    if (wKey !== lastWallKey && wallBackM && wallLeftM) {
      const wCfg = WALLS[wKey];
      applyPackToMat(wallBackM, wCfg.preset, { c: wCfg.c[0], rx: 4, ry: 2, bump: wCfg.preset === 'brick' ? 0.036 : 0.02 });
      applyPackToMat(wallLeftM, wCfg.preset, { c: wCfg.c[1], rx: 3, ry: 2, bump: wCfg.preset === 'brick' ? 0.036 : 0.02 });
      lastWallKey = wKey;
    }
    const fKey = FLOORS[cfg.floor] ? cfg.floor : 'keramik';
    if (groutG) groutG.visible = fKey === 'keramik';
    if (fKey !== lastFloorKey && floorM) {
      const fCfg = FLOORS[fKey];
      applyPackToMat(floorM, fCfg.preset, fCfg);
      lastFloorKey = fKey;
    }
    applyHouse(P.house || 'kost');
    syncDevices();
    updateDayNight();
    window.Kirim && setTimeout(() => window.Raipee?.tick(), 0);
  }

  function updateDayNight() {
    if (!scene) return;
    const dev = ensureDev();
    const lightOn = !!dev.light;
    const m = ((typeof P !== 'undefined' && P && typeof P.minutes === 'number') ? P.minutes : 480) % 1440;
    const night = m >= 1140 || m < 360, dusk = (m >= 1020 && m < 1140) || (m >= 360 && m < 450);
    const w = getWeather();

    // Sinkronkan PMREM Sky Dome IBL agar pantulan kaca, logam & cermin sesuai suasana langit
    const envMood = w === 'hujan' ? 'rain' : w === 'mendung' ? 'overcast' : night ? 'night' : dusk ? 'dusk' : 'day';
    if (renderer && typeof Gfx3D !== 'undefined' && envMood !== lastEnvMood) {
      const env = Gfx3D.buildEnv(renderer, envMood, 'room');
      if (env && env.envMap) scene.environment = env.envMap;
      lastEnvMood = envMood;
    }

    if (winRainGroup) winRainGroup.visible = w === 'hujan' && window.Musim?.kini() !== 'salju';
    if (doorBackMat) doorBackMat.color.setHex(night ? 0x2a3560 : dusk ? 0xffbe90 : w === 'hujan' || w === 'mendung' ? 0x9aa8bd : 0xffffff);
    const bgHex = night ? (lightOn ? 0x0b1120 : 0x04070f) : dusk ? (lightOn ? 0x151324 : 0x090814) : (lightOn ? 0x0e172a : 0x080e1a);
    if (scene.background) scene.background.setHex(bgHex);
    if (scene.fog) {
      scene.fog.color.setHex(bgHex);
      scene.fog.density = w === 'hujan' ? 0.018 : 0.014;
    }

    const ambWeather = w === 'hujan' ? 0.82 : w === 'mendung' ? 0.90 : 1.0;
    if (hemiLight) {
      hemiLight.color.setHex(night ? 0x4768a8 : dusk ? 0xfdba74 : w === 'hujan' ? 0x7c93b0 : 0xbad9ff);
      hemiLight.groundColor.setHex(lightOn ? 0x3a322c : 0x171c26);
      hemiLight.intensity = (night ? (lightOn ? 0.68 : 0.24) : dusk ? (lightOn ? 0.78 : 0.42) : (lightOn ? 0.92 : 0.56)) * ambWeather;
    }
    if (sunLight) {
      const baseSun = night ? (lightOn ? 0.52 : 0.24) : dusk ? (lightOn ? 1.35 : 0.85) : (lightOn ? 2.05 : 1.45);
      const sunMul = w === 'hujan' ? (night ? 0.65 : 0.45) : w === 'mendung' ? (night ? 0.78 : 0.65) : 1.0;
      sunLight.intensity = baseSun * sunMul;
      const sunHex = w === 'hujan'
        ? (night ? 0x475569 : dusk ? 0x64748b : 0x93c5fd)
        : w === 'mendung'
          ? (night ? 0x64748b : dusk ? 0x94a3b8 : 0xcbd5e1)
          : (night ? 0x93c5fd : dusk ? 0xfdba74 : 0xfff5e4);
      sunLight.color.setHex(sunHex);
    }
    if (fillLight) fillLight.intensity = lightOn ? (night ? 1.3 : 1.5) : (night ? 0.25 : 0.42);
    if (ceilLight) ceilLight.intensity = lightOn ? (night ? 6.8 : dusk ? 5.2 : 3.6) : 0;
    if (ceilBulbMat) {
      ceilBulbMat.emissiveIntensity = lightOn ? 2.2 : 0.0;
      ceilBulbMat.color.setHex(lightOn ? 0xfffbeb : 0x475569);
    }
    if (switchRocker) switchRocker.rotation.z = lightOn ? 0.26 : -0.26;
    if (switchLedMat) {
      switchLedMat.color.setHex(lightOn ? 0x34d399 : 0xef4444);
      switchLedMat.emissive.setHex(lightOn ? 0x34d399 : 0xef4444);
    }
    const lampOn = !!props.lamp?.visible;
    if (lampLight) lampLight.intensity = lampOn && !(typeof P !== 'undefined' && P.lampOff) ? (night ? 5.4 : lightOn ? 2.2 : 3.8) : 0;
    if (lampShadeMat) lampShadeMat.emissiveIntensity = lampOn ? (night ? 1.95 : 1.45) : 0;

    updateClockHands();
    syncDevices();
  }

  const CHAR_R = 0.24;
  function free(x, z, r = CHAR_R) {
    if (x <= ROOM.minX + r + 0.14 || x >= ROOM.maxX - r - 0.14 || z <= ROOM.minZ + r + 0.14 || z >= ROOM.maxZ - r - 0.14) return false;
    for (let i = 0; i < BLOCKS.length; i++) {
      const [a, b, c, d, need] = BLOCKS[i];
      if (need && !props[need]?.visible) continue;
      if (x > a - r && x < b + r && z > c - r && z < d + r) return false;
    }
    if (tutorRig) {
      const dx = x - TUTOR_POS.x, dz = z - TUTOR_POS.z;
      if (dx * dx + dz * dz < (r + TUTOR_POS.r) * (r + TUTOR_POS.r)) return false;
    }
    return true;
  }
  function resolveRoomPos(pos, r = CHAR_R) {
    pos.x = Math.max(ROOM.minX + r + 0.15, Math.min(ROOM.maxX - r - 0.15, pos.x));
    pos.z = Math.max(ROOM.minZ + r + 0.15, Math.min(ROOM.maxZ - r - 0.15, pos.z));
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i < BLOCKS.length; i++) {
        const [a, b, c, d, need] = BLOCKS[i];
        if (need && !props[need]?.visible) continue;
        const cx = Math.max(a, Math.min(b, pos.x));
        const cz = Math.max(c, Math.min(d, pos.z));
        const dx = pos.x - cx, dz = pos.z - cz;
        const distSq = dx * dx + dz * dz;
        if (distSq < r * r) {
          if (distSq > 1e-6) {
            const dist = Math.sqrt(distSq);
            pos.x = cx + (dx / dist) * r;
            pos.z = cz + (dz / dist) * r;
          } else {
            const penL = pos.x - a, penR = b - pos.x, penT = pos.z - c, penB = d - pos.z;
            const m = Math.min(penL, penR, penT, penB);
            if (m === penL) pos.x = a - r;
            else if (m === penR) pos.x = b + r;
            else if (m === penT) pos.z = c - r;
            else pos.z = d + r;
          }
        }
      }
      if (tutorRig) {
        const dx = pos.x - TUTOR_POS.x, dz = pos.z - TUTOR_POS.z;
        const minD = r + TUTOR_POS.r, dSq = dx * dx + dz * dz;
        if (dSq < minD * minD) {
          const d = Math.sqrt(dSq) || 0.001;
          pos.x = TUTOR_POS.x + (dx / d) * minD;
          pos.z = TUTOR_POS.z + (dz / d) * minD;
        }
      }
    }
  }
  function setBeacon(target, zArg) {
    if (!beaconG) return;
    if (target == null) { beaconG.visible = false; return; }
    let bx, bz;
    if (typeof target === 'string' && SPOTS[target]) {
      [bx, bz] = SPOTS[target].stand;
    } else if (typeof target === 'number' && typeof zArg === 'number') {
      bx = target; bz = zArg;
    } else if (typeof target === 'object' && typeof target.x === 'number') {
      bx = target.x; bz = target.z;
    } else {
      beaconG.visible = false; return;
    }
    beaconG.position.set(bx, 0, bz);
    beaconG.visible = true;
  }
  const heading = (dx, dz) => Math.atan2(-dx, -dz);
  // telentang: kepala ke arah (hx, hz), wajah ke atas
  function rebah(hx, hz, obj = charG, naik = .12) { const y = new THREE.Vector3(hx, naik, hz).normalize(), z = new THREE.Vector3(0, -1, 0); z.addScaledVector(y, -z.dot(y)).normalize(); const x = new THREE.Vector3().crossVectors(y, z); obj.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); }
  const resting = () => state === 'lie' || state === 'watch' || state === 'bangku' || state === 'meja';
  let bangkuAt = null, gayaAktif = null, gayaPose = null;
  function getUp() {
    if (resting()) {
      if (state === 'meja') { charG.position.set(mejaPos().x - 1.5, 0, mejaPos().z); state = 'stand'; seated = false; return; }
      if (state === 'bangku') { charG.position.set(bangkuAt.x, 0, bangkuAt.z + .65); charG.rotation.set(0, Math.PI, 0); state = 'stand'; seated = false; return; }
      if (charG.position.x > 2 && charG.position.y < 1) charG.position.set(SPOTS.sofa.stand[0], 0, SPOTS.sofa.stand[1]); else if (charG.position.x < -2) charG.position.set(SPOTS.sleep.stand[0], 0, SPOTS.sleep.stand[1]); else charG.position.set(CHAIR.x - 0.85, 0, -0.85);
      charG.rotation.set(0, 0, 0); state = 'stand'; seated = false; return;
    }
    if (!seated) return; seated = false; charG.position.set(CHAIR.x - 0.85, 0, -0.85);
  }
  // Spasi / tombol lompat: bangun dari duduk atau rebahan lebih dulu
  function berdiri() {
    if (!charG) return false;
    if (state === 'sleep') { wake(); return true; }
    if (resting() || seated) { getUp(); return true; }
    return false;
  }
  // duduk di meja makan, kamera menyorot meja
  const mejaPos = () => props.makan?.position || { x: 1, z: 2.95 };
  let sorotCam = null, condongMeja = 0;
  const condong = v => { condongMeja = v; };
  // kamera adegan: fokus ke satu titik, tetapi masih bisa diputar dan diperbesar pemain
  const posSorot = () => { const s = sorotCam, c = Math.cos(s.pitch); s.p.set(s.l.x + Math.sin(s.yaw) * c * s.r, s.l.y + Math.sin(s.pitch) * s.r, s.l.z + Math.cos(s.yaw) * c * s.r); };
  const sorot = (p, l) => {
    if (!p) { sorotCam = null; return; }
    const lihat = new THREE.Vector3(...l), o = new THREE.Vector3(...p).sub(lihat), r = o.length();
    sorotCam = { p: new THREE.Vector3(...p), l: lihat, r, yaw: Math.atan2(o.x, o.z), pitch: Math.asin(o.y / r) };
  };
  const putarSorot = (dy, dp, skala = 1) => { const s = sorotCam; s.yaw += dy; s.pitch = Math.max(.08, Math.min(1.35, s.pitch + dp)); s.r = Math.max(.9, Math.min(6, s.r * skala)); posSorot(); };
  function meja(on) { if (!charG) return; if (on) { getUp(); job = null; walkTarget = null; seated = false; state = 'meja'; } else if (state === 'meja') getUp(); }
  function kakakMeja(on) { if (!tutorRig) return; if (on) { if (bareng?.act === 'meja') return; selesaiBareng(); dini = null; antar = null; bareng = { act: 'meja', t: 0 }; } else if (bareng?.act === 'meja') { selesaiBareng(); tutorRig.duduk = false; tutorRig.root.position.set(mejaPos().x + 1.5, 0, mejaPos().z); } }
  function kakakPaket(done) { if (!tutorRig) return done?.(); selesaiBareng(); dini = null; antar = null; bareng = { act: 'paket', t: 0, tahap: 0, done }; }
  function kakakKerja(done) { if (!tutorRig) return done?.(); selesaiBareng(); dini = null; antar = null; bareng = { act: 'kerja', t: 0, done }; }
  // rebahan (kasur/sofa) dan duduk nonton TV
  let restSpot = 'bed';
  function rest(kind, where) {
    if (!charG) return;
    getUp(); job = null; doorJob = null; walkTarget = null; stateT = 0; seated = false;
    state = kind; restSpot = where;
  }

  // Berjalan ke benda lalu memainkan animasinya
  function perform(kind) {
    if (!charG) return;
    if (kind === 'eat' && props.fridge?.visible) {
      const dF = Math.hypot(SPOTS.fridge.stand[0] - charG.position.x, SPOTS.fridge.stand[1] - charG.position.z);
      const dS = Math.hypot(SPOTS.eat.stand[0] - charG.position.x, SPOTS.eat.stand[1] - charG.position.z);
      if (Date.now() < preferFridgeUntil || dF < dS) kind = 'fridge';
    }
    const sp = SPOTS[kind]; if (!sp) return;
    doorJob = null; walkStuckT = 0;
    getUp();
    job = { kind, sp, phase: 'go', t: 0 }; state = 'walk'; walkTarget = { x: sp.stand[0], z: sp.stand[1] };
  }
  // memakai benda dari tas di tempat berdiri sekarang
  function pakai(kind) {
    if (!charG) return;
    if (resting() || seated) getUp();
    const x = charG.position.x, z = charG.position.z, f = charG.rotation.y;
    job = { kind, sp: { stand: [x, z], look: [x - Math.sin(f), z - Math.cos(f)], dur: 4.2 }, phase: 'use', t: 0 }; walkTarget = null; state = 'use';
  }
  // pemain berjalan ke perabot, lalu menjalankan sesuatu
  function jalanKe(nama, done) { const sp = SPOTS[nama === 'snack' ? 'water' : nama]; if (!sp) return done?.(); setState('walk', { x: sp.stand[0], z: sp.stand[1] }); const mulai = Date.now(), cek = setInterval(() => { if (Math.hypot(charG.position.x - sp.stand[0], charG.position.z - sp.stand[1]) < .5 || Date.now() - mulai > 8000) { clearInterval(cek); done?.(); } }, 200); }
  function setState(next, target) {
    if (!charG) return;
    if (next === 'coffee') return perform('coffee');
    if (resting()) getUp();
    doorJob = null;
    job = null; state = next; stateT = 0;
    if (target) { getUp(); walkTarget = target; }
    if (next === 'sit' || next === 'type') { seated = true; }
    if (next === 'sleep') seated = false;
  }

  function openDoor(cb) {
    if (typeof P !== 'undefined') P.roomLocked = false;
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

  let flyCam = null, liftDir = 0;
  const flying = () => !!flyCam;
  const lift = v => { liftDir = v; };
  function fly(on) {
    if (!on || !cam) { flyCam = null; liftDir = 0; return; }
    const d = new THREE.Vector3(); cam.getWorldDirection(d);
    flyCam = { p: cam.position.clone(), yaw: Math.atan2(-d.x, -d.z), pitch: Math.asin(d.y) };
  }
  function flyStep(dt) {
    const x = input.x + (keys.has('d') ? 1 : 0) - (keys.has('a') ? 1 : 0), y = input.y + (keys.has('w') ? 1 : 0) - (keys.has('s') ? 1 : 0);
    const up = liftDir + (keys.has('r') ? 1 : 0) - (keys.has('f') ? 1 : 0), v = (keys.has('shift') ? 5 : 2.6) * dt, c = Math.cos(flyCam.pitch);
    flyCam.p.x += (-Math.sin(flyCam.yaw) * c * y + Math.cos(flyCam.yaw) * x) * v;
    flyCam.p.z += (-Math.cos(flyCam.yaw) * c * y - Math.sin(flyCam.yaw) * x) * v;
    flyCam.p.y += (Math.sin(flyCam.pitch) * y + up) * v;
    flyCam.p.set(Math.max(-4.1, Math.min(8, flyCam.p.x)), Math.max(0.25, Math.min(6, flyCam.p.y)), Math.max(-3.1, Math.min(10, flyCam.p.z)));
  }
  const turnFly = (dy, dp) => { flyCam.yaw += dy; flyCam.pitch = Math.max(-1.35, Math.min(1.35, flyCam.pitch + dp)); };
  // kamera sinematik: setelah tidak disentuh, perlahan kembali ke belakang karakter
  let camSentuh = 0, majuKamera = false;
  function kameraOtomatis(dt) {
    if (P.camAuto === false || camMode !== 'bebas' || flyCam || dragging || sensorOn || ROOM.minX < -20 || performance.now() - camSentuh < 4500) return;
    if (!(state === 'stand' || (state === 'move' && majuKamera))) return;
    const k = 1 - Math.exp(-dt * (state === 'move' ? 1.1 : .7)), beda = Math.atan2(Math.sin(charG.rotation.y - yaw), Math.cos(charG.rotation.y - yaw));
    yaw += beda * k; pitch += (.38 - pitch) * k; dist += (8.8 - dist) * k;
  }
  function orbit(dYaw = 0, dPitch = 0) {
    if (!scene) return;
    camSentuh = performance.now();
    if (flyCam) return turnFly(-dYaw, -dPitch);
    const dy = (Number(dYaw) || 0) * camK(), dp = (Number(dPitch) || 0) * camK() * (P.camInv ? -1 : 1);
    if (camMode === 'bebas') {
      yaw += dy;
      pitch = Math.max(-0.12, Math.min(1.35, pitch + dp));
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
      // tubuh realistis menggantikan boneka kotak
      if (opts.look) window.Human?.attach(rig.root, rig, opts.look, { turn: Math.PI, style: () => opts.style || {}, userData: { act: 'visitor' } });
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

  const dVal = (cur, tgt, lam, dt) => (typeof Gfx3D !== 'undefined' ? Gfx3D.damp(cur, tgt, lam, dt) : cur + (tgt - cur) * Math.min(1, lam * dt));
  const dAng = (cur, tgt, lam, dt) => (typeof Gfx3D !== 'undefined' ? Gfx3D.dampAngle(cur, tgt, lam, dt) : cur + Math.atan2(Math.sin(tgt - cur), Math.cos(tgt - cur)) * Math.min(1, lam * dt));
  const ease = (o, k, v, lam = 10, dt = 0.016) => { o[k] = dVal(o[k], v, lam, dt); };
  const turnObj = (obj, to, lam = 12, dt = 0.016) => { obj.rotation.y = dAng(obj.rotation.y, to, lam, dt); };
  const turn = (to, lam = 12, dt = 0.016) => turnObj(charG, to, lam, dt);

  function emitFootDust(x, z, sprint) {
    if (!particlePool) return;
    const n = sprint ? 3 : 2;
    for (let i = 0; i < n; i++) {
      particlePool.emit(
        x + (Math.random() - 0.5) * 0.16, 0.04, z + (Math.random() - 0.5) * 0.16,
        (Math.random() - 0.5) * 0.35, 0.25 + Math.random() * 0.25, (Math.random() - 0.5) * 0.35,
        0.38 + Math.random() * 0.2, sprint ? 0.55 : 0.42, 0.05, 0xdbeafe, -0.4
      );
    }
  }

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

  function updateHairSpring(rig, dt, vertAccel, turnRate) {
    if (!rig || !rig.hairPivot) return;
    const tgtX = Math.max(-0.28, Math.min(0.28, vertAccel));
    const tgtZ = Math.max(-0.26, Math.min(0.26, -turnRate * 0.07));
    if (rig.hairSpringX && rig.hairSpringZ) {
      rig.hairPivot.rotation.x = rig.hairSpringX.step(tgtX, dt, 130, 13);
      rig.hairPivot.rotation.z = rig.hairSpringZ.step(tgtZ, dt, 125, 13);
    } else {
      rig.hairPivot.rotation.x = dVal(rig.hairPivot.rotation.x, tgtX, 10, dt);
      rig.hairPivot.rotation.z = dVal(rig.hairPivot.rotation.z, tgtZ, 10, dt);
    }
  }

  // Animasi gerak anti-sliding: kecepatan ayunan kaki disinkronkan dengan kecepatan gerak aktual (m/s)
  function animateRigMove(rig, dt, speed, turnRate, isPlayer) {
    const normSpd = Math.min(1.5, speed / 2.25);
    const sprinting = speed > 2.75;
    // Frekuensi langkah sebanding langsung dengan kecepatan horizontal -> kaki tidak pernah meluncur
    rig.stride += speed * 3.75 * dt;
    const sVal = Math.sin(rig.stride);
    const sw = sVal * (0.56 * Math.min(1.32, normSpd));

    // Deteksi jejak langkah saat kaki menapak (zero-crossing sinus) -> bunyi & debu lantai
    if ((rig.prevSin <= 0 && sVal > 0) || (rig.prevSin >= 0 && sVal < 0)) {
      if (speed > 0.45) {
        emitFootDust(rig.root.position.x, rig.root.position.z, sprinting);
      }
    }
    rig.prevSin = sVal;

    const kL = -Math.max(0, -sw) * 1.18 - 0.06 * normSpd;
    const kR = -Math.max(0, sw) * 1.18 - 0.06 * normSpd;
    rig.legL.rotation.x = dVal(rig.legL.rotation.x, sw, 18, dt);
    rig.legR.rotation.x = dVal(rig.legR.rotation.x, -sw, 18, dt);
    rig.kneeL.rotation.x = dVal(rig.kneeL.rotation.x, kL, 18, dt);
    rig.kneeR.rotation.x = dVal(rig.kneeR.rotation.x, kR, 18, dt);

    const elbBend = 0.22 + 0.36 * Math.min(1.2, normSpd);
    rig.armL.rotation.x = dVal(rig.armL.rotation.x, -sw * 0.78, 16, dt);
    rig.armR.rotation.x = dVal(rig.armR.rotation.x, sw * 0.78, 16, dt);
    rig.armL.rotation.z = dVal(rig.armL.rotation.z, -0.07, 14, dt);
    rig.armR.rotation.z = dVal(rig.armR.rotation.z, 0.07, 14, dt);
    rig.elbL.rotation.x = dVal(rig.elbL.rotation.x, elbBend, 16, dt);
    rig.elbR.rotation.x = dVal(rig.elbR.rotation.x, elbBend, 16, dt);

    // Bobot gerak: condong ke depan saat akselerasi/sprint, miring (banking) saat belok & counter-rotation pinggul/bahu
    const bounce = Math.abs(sVal) * (0.048 * Math.min(1.25, normSpd));
    const bank = Math.max(-0.18, Math.min(0.18, turnRate * 0.06));
    const leanFwd = -0.065 * Math.min(1.5, normSpd) - (sprinting ? 0.08 : 0);
    rig.hipsG.position.y = dVal(rig.hipsG.position.y, bounce, 18, dt);
    rig.hipsG.rotation.y = dVal(rig.hipsG.rotation.y, -sw * 0.14, 14, dt);
    rig.hipsG.rotation.z = dVal(rig.hipsG.rotation.z, bank, 12, dt);
    rig.upperG.rotation.y = dVal(rig.upperG.rotation.y, sw * 0.18, 14, dt);
    rig.upperG.rotation.x = dVal(rig.upperG.rotation.x, leanFwd, 12, dt);
    rig.headG.rotation.x = dVal(rig.headG.rotation.x, -leanFwd * 0.55 + Math.cos(rig.stride * 2) * 0.03 * normSpd, 12, dt);
    rig.root.position.y = dVal(rig.root.position.y, 0, 16, dt);

    updateHairSpring(rig, dt, -Math.cos(rig.stride * 2) * 0.14 * normSpd - leanFwd * 0.5, turnRate);
  }

  function updateVisitor(dt, t) {
    if (!vis) return;
    const r = vis.rig, root = r.root;
    const px0 = root.position.x, pz0 = root.position.z, py0 = root.rotation.y;
    r.actor?.play(vis.phase === 'entering' || vis.phase === 'leaving' ? 'walk' : vis.phase === 'seated' ? 'sit' : vis.talking ? 'talk' : 'idle', 1.4);
    r.upperG.position.y = 0.72 + Math.sin(t * 2.1 + 1.1) * 0.011;
    r.upperG.scale.y = 1 + Math.sin(t * 2.1 + 1.1) * 0.008;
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
        turnObj(root, heading(dx, dz), 13, dt);
      }
      const actSpd = Math.hypot(root.position.x - px0, root.position.z - pz0) / Math.max(0.001, dt);
      const dYaw = Math.atan2(Math.sin(root.rotation.y - py0), Math.cos(root.rotation.y - py0)) / Math.max(0.001, dt);
      animateRigMove(r, dt, actSpd, dYaw, false);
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

    r.hipsG.position.y = dVal(r.hipsG.position.y, 0, 12, dt);
    r.hipsG.rotation.y = dVal(r.hipsG.rotation.y, 0, 10, dt);
    r.hipsG.rotation.z = dVal(r.hipsG.rotation.z, 0, 10, dt);
    r.upperG.rotation.x = dVal(r.upperG.rotation.x, 0, 10, dt);
    r.upperG.rotation.y = dVal(r.upperG.rotation.y, 0, 10, dt);

    const toPlayer = heading(charG.position.x - root.position.x, charG.position.z - root.position.z);
    if (vis.phase === 'seated') {
      ease(root.position, 'x', 3.72, 8, dt);
      ease(root.position, 'z', 1.18, 8, dt);
      ease(root.position, 'y', -0.06, 9, dt);
      turnObj(root, 0.28, 8, dt);
      r.legL.rotation.x = dVal(r.legL.rotation.x, 1.48, 12, dt);
      r.legR.rotation.x = dVal(r.legR.rotation.x, 1.48, 12, dt);
      r.kneeL.rotation.x = dVal(r.kneeL.rotation.x, -1.48, 12, dt);
      r.kneeR.rotation.x = dVal(r.kneeR.rotation.x, -1.48, 12, dt);
      let rel = toPlayer - root.rotation.y; rel = Math.atan2(Math.sin(rel), Math.cos(rel));
      r.headG.rotation.y = dVal(r.headG.rotation.y, Math.max(-0.65, Math.min(0.65, rel)), 8, dt);
    } else {
      ease(root.position, 'y', 0, 10, dt);
      for (const l of [r.legL, r.legR, r.kneeL, r.kneeR]) ease(l.rotation, 'x', 0, 12, dt);
      turnObj(root, toPlayer, 9, dt);
      r.headG.rotation.y = dVal(r.headG.rotation.y, 0, 8, dt);
    }

    if (vis.talking) {
      r.mouth.scale.set(1.1, 1 + Math.abs(Math.sin(t * 13)) * 2.3 + Math.abs(Math.sin(t * 7.2)) * 0.7, 1);
      r.headG.rotation.x = dVal(r.headG.rotation.x, Math.sin(t * 4.5) * 0.12, 12, dt);
      r.headG.rotation.z = dVal(r.headG.rotation.z, Math.sin(t * 2.7) * 0.08, 12, dt);
      r.armR.rotation.x = dVal(r.armR.rotation.x, 0.65 + Math.sin(t * 5.2) * 0.28, 12, dt);
      r.armR.rotation.z = dVal(r.armR.rotation.z, 0.14 + Math.sin(t * 3.1) * 0.16, 12, dt);
      r.elbR.rotation.x = dVal(r.elbR.rotation.x, 1.05 + Math.sin(t * 6.4) * 0.30, 12, dt);
      r.armL.rotation.x = dVal(r.armL.rotation.x, 0.45 + Math.cos(t * 4.1) * 0.22, 12, dt);
      r.armL.rotation.z = dVal(r.armL.rotation.z, -0.14 - Math.cos(t * 2.9) * 0.14, 12, dt);
      r.elbL.rotation.x = dVal(r.elbL.rotation.x, 0.85 + Math.cos(t * 5.3) * 0.25, 12, dt);
    } else {
      r.headG.rotation.x = dVal(r.headG.rotation.x, 0, 10, dt);
      r.headG.rotation.z = dVal(r.headG.rotation.z, 0, 10, dt);
      r.armL.rotation.x = dVal(r.armL.rotation.x, Math.sin(t * 1.4) * 0.03, 10, dt);
      r.armL.rotation.z = dVal(r.armL.rotation.z, -0.08, 10, dt);
      r.armR.rotation.x = dVal(r.armR.rotation.x, Math.sin(t * 1.4 + 0.5) * 0.03, 10, dt);
      r.armR.rotation.z = dVal(r.armR.rotation.z, 0.08, 10, dt);
      r.elbL.rotation.x = dVal(r.elbL.rotation.x, 0.12, 10, dt);
      r.elbR.rotation.x = dVal(r.elbR.rotation.x, 0.12, 10, dt);
    }
    updateHairSpring(r, dt, vis.talking ? Math.sin(t * 4.5) * 0.06 : 0, 0);
  }

  function updateTutor(dt, t) {
    if (!tutorRig || !charG) return;
    const r = tutorRig, root = r.root;
    r.upperG.position.y = 0.72 + Math.sin(t * 2.0 + 0.5) * 0.011;
    r.upperG.scale.y = 1 + Math.sin(t * 2.0 + 0.5) * 0.008;
    updateBlink(r, t, false, 1);
    const dx = charG.position.x - root.position.x, dz = charG.position.z - root.position.z;
    const distP = Math.hypot(dx, dz);
    const toP = heading(dx, dz);
    turnObj(root, toP, 5, dt);
    const wave = distP < 2.35 && !seated;
    if (wave) {
      r.armR.rotation.x = dVal(r.armR.rotation.x, 0.3, 10, dt);
      r.armR.rotation.z = dVal(r.armR.rotation.z, 2.35 + Math.sin(t * 8) * 0.25, 12, dt);
      r.elbR.rotation.x = dVal(r.elbR.rotation.x, 0.55, 10, dt);
      r.headG.rotation.x = dVal(r.headG.rotation.x, 0.04 * Math.sin(t * 3), 10, dt);
    } else {
      r.armR.rotation.x = dVal(r.armR.rotation.x, Math.sin(t * 1.4) * 0.03, 10, dt);
      r.armR.rotation.z = dVal(r.armR.rotation.z, 0.08, 10, dt);
      r.elbR.rotation.x = dVal(r.elbR.rotation.x, 0.14, 10, dt);
      r.headG.rotation.x = dVal(r.headG.rotation.x, 0, 10, dt);
    }
    r.armL.rotation.x = dVal(r.armL.rotation.x, Math.sin(t * 1.4 + 0.6) * 0.03, 10, dt);
    r.armL.rotation.z = dVal(r.armL.rotation.z, -0.08, 10, dt);
    r.elbL.rotation.x = dVal(r.elbL.rotation.x, 0.14, 10, dt);
    updateHairSpring(r, dt, Math.sin(t * 2.0) * 0.015, 0);
  }

  function move(dt, t) {
    const rx = (keys.has('arrowright') ? 1 : 0) - (keys.has('arrowleft') ? 1 : 0), ry = (keys.has('arrowdown') ? 1 : 0) - (keys.has('arrowup') ? 1 : 0);
    if (rx || ry) orbit(rx * 2.2 * dt, ry * 1.3 * dt);
    let x = input.x + (keys.has('d') ? 1 : 0) - (keys.has('a') ? 1 : 0);
    let y = input.y + (keys.has('w') ? 1 : 0) - (keys.has('s') ? 1 : 0);
    const len = Math.hypot(x, y);
    if (flyCam) { flyStep(dt); pSprinting = false; return false; }
    if (len < 0.15 || state === 'sleep') { pSprinting = false; return false; }
    pSprinting = (keys.has('shift') || len > 0.88) && !mood.tired;
    x /= Math.max(1, len); y /= Math.max(1, len);
    getUp(); job = null; doorJob = null;
    let dx, dz;
    if (camMode === 'belakang' || camMode === 'mata') {
      charG.rotation.y -= x * 2.5 * dt;
      dx = -Math.sin(charG.rotation.y) * y; dz = -Math.cos(charG.rotation.y) * y;
    } else {
      const a = camMode === 'depan' ? 0 : camMode === 'atas' ? sway.yaw : yaw + sway.yaw; majuKamera = y > .5 && Math.abs(x) < .45;
      dx = Math.cos(a) * x - Math.sin(a) * y; dz = -Math.sin(a) * x - Math.cos(a) * y;
      if (Math.hypot(dx, dz) > 0.05) turn(heading(dx, dz), 14, dt);
    }
    const spd = mood.tired ? 1.75 : (pSprinting ? 3.45 : 2.25);
    const sp = spd * dt;
    charG.position.x += dx * sp;
    charG.position.z += dz * sp;
    resolveRoomPos(charG.position);
    state = 'move';
    return true;
  }

  const relax = dt => {
    for (const l of [legL, legR, kneeL, kneeR]) l.rotation.x = dVal(l.rotation.x, 0, 12, dt);
    hipsG.position.y = dVal(hipsG.position.y, 0, 12, dt);
    hipsG.rotation.y = dVal(hipsG.rotation.y, 0, 10, dt);
    hipsG.rotation.z = dVal(hipsG.rotation.z, 0, 10, dt);
    upperG.rotation.y = dVal(upperG.rotation.y, 0, 10, dt);
  };

  function applyIdleGlance(t, dt) {
    if (!cam || camMode === 'mata') return;
    const toCam = heading(cam.position.x - charG.position.x, cam.position.z - charG.position.z);
    let rel = toCam - charG.rotation.y;
    rel = Math.atan2(Math.sin(rel), Math.cos(rel));
    const wave = 0.5 + 0.5 * Math.sin(t * 0.55);
    const targetYaw = Math.abs(rel) < 1.8 ? Math.max(-0.42, Math.min(0.42, rel * 0.45)) * wave : Math.sin(t * 0.5) * 0.14;
    headGlanceYaw = dVal(headGlanceYaw, targetYaw, 4.5, dt);
    headG.rotation.y = dVal(headG.rotation.y, headGlanceYaw, 8, dt);
  }

  function applyMoodIdle(t, dt) {
    let eyeOpen = mood.tired ? 0.76 : 1;
    let doingGesture = false;
    if (mood.hungry) {
      const cy = t % 7.4;
      if (cy < 2.4) {
        doingGesture = true;
        const env = Math.sin((cy / 2.4) * Math.PI);
        armR.rotation.x = dVal(armR.rotation.x, 0.55 * env + Math.sin(t * 7) * 0.06 * env, 14, dt);
        armR.rotation.z = dVal(armR.rotation.z, -0.44 * env, 14, dt);
        elbR.rotation.x = dVal(elbR.rotation.x, 1.05 * env, 14, dt);
        elbR.rotation.z = dVal(elbR.rotation.z, -0.42 * env, 14, dt);
        upperG.rotation.x = dVal(upperG.rotation.x, -0.22 * env, 10, dt);
        headG.rotation.x = dVal(headG.rotation.x, -0.18 * env, 10, dt);
      }
    }
    if (mood.tired) {
      if (!doingGesture) {
        upperG.rotation.x = dVal(upperG.rotation.x, -0.11, 8, dt);
        headG.rotation.x = dVal(headG.rotation.x, -0.12, 8, dt);
      }
      const ycy = (t + 3.4) % 8.4;
      if (!doingGesture && ycy < 2.5) {
        const env = Math.sin((ycy / 2.5) * Math.PI);
        armR.rotation.x = dVal(armR.rotation.x, 1.02 * env, 12, dt);
        armR.rotation.z = dVal(armR.rotation.z, -0.26 * env, 12, dt);
        elbR.rotation.x = dVal(elbR.rotation.x, 1.52 * env, 12, dt);
        elbR.rotation.z = dVal(elbR.rotation.z, -0.24 * env, 12, dt);
        headG.rotation.x = dVal(headG.rotation.x, -0.12 + 0.28 * env, 12, dt);
        headG.rotation.z = dVal(headG.rotation.z, 0.14 * env, 12, dt);
        playerRig.mouth.scale.set(1 + 0.3 * env, 1 + 2.8 * env, 1);
        eyeOpen = Math.min(eyeOpen, Math.max(0.18, 1 - 0.78 * env));
      }
    }
    return eyeOpen;
  }

  function idle(t, dt) {
    relax(dt);
    charG.position.y = dVal(charG.position.y, 0, 12, dt);
    const spd = mood.tired ? 0.9 : 1.5;
    armL.rotation.x = dVal(armL.rotation.x, Math.sin(t * spd) * 0.03, 10, dt);
    armL.rotation.y = dVal(armL.rotation.y, 0, 10, dt);
    armL.rotation.z = dVal(armL.rotation.z, -0.08, 10, dt);
    armR.rotation.x = dVal(armR.rotation.x, Math.sin(t * spd) * 0.03, 10, dt);
    armR.rotation.y = dVal(armR.rotation.y, 0, 10, dt);
    armR.rotation.z = dVal(armR.rotation.z, 0.08, 10, dt);
    elbL.rotation.x = dVal(elbL.rotation.x, 0.12, 10, dt);
    elbL.rotation.z = dVal(elbL.rotation.z, 0, 10, dt);
    elbR.rotation.x = dVal(elbR.rotation.x, 0.12, 10, dt);
    elbR.rotation.z = dVal(elbR.rotation.z, 0, 10, dt);
    upperG.rotation.x = dVal(upperG.rotation.x, 0, 10, dt);
    upperG.rotation.z = dVal(upperG.rotation.z, 0, 10, dt);
    headG.rotation.x = dVal(headG.rotation.x, 0, 10, dt);
    headG.rotation.z = dVal(headG.rotation.z, 0, 10, dt);
  }

  function sitPose(dt) {
    charG.position.x = dVal(charG.position.x, CHAIR.x, 9, dt);
    charG.position.z = dVal(charG.position.z, CHAIR.z, 9, dt);
    charG.position.y = dVal(charG.position.y, -0.02, 12, dt);
    hipsG.position.y = dVal(hipsG.position.y, 0, 12, dt);
    hipsG.rotation.y = dVal(hipsG.rotation.y, 0, 10, dt);
    hipsG.rotation.z = dVal(hipsG.rotation.z, 0, 10, dt);
    upperG.rotation.x = dVal(upperG.rotation.x, 0, 10, dt);
    upperG.rotation.y = dVal(upperG.rotation.y, 0, 10, dt);
    upperG.rotation.z = dVal(upperG.rotation.z, 0, 10, dt);
    turn(0, 11, dt);
    legL.rotation.x = dVal(legL.rotation.x, 1.5, 14, dt);
    legR.rotation.x = dVal(legR.rotation.x, 1.5, 14, dt);
    kneeL.rotation.x = dVal(kneeL.rotation.x, -1.5, 14, dt);
    kneeR.rotation.x = dVal(kneeR.rotation.x, -1.5, 14, dt);
  }

  // Animasi memakai benda: 0-0.9 dtk ambil, tengah gunakan, akhir kembalikan
  // roti tawar: irisan berkubah dengan pinggiran cokelat dan remah
  function rotiTawar() {
    const bentuk = new THREE.Shape(); bentuk.moveTo(-.065, -.06); bentuk.lineTo(.065, -.06); bentuk.lineTo(.065, .025); bentuk.bezierCurveTo(.1, .085, .03, .09, 0, .075); bentuk.bezierCurveTo(-.03, .09, -.1, .085, -.065, .025); bentuk.closePath();
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#f6dca6'; g.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 420; i++) { g.fillStyle = i % 3 ? 'rgba(190,140,70,.35)' : 'rgba(255,248,225,.7)'; g.beginPath(); g.arc((i * 53.7) % 128, (i * 91.3) % 128, .8 + (i % 4) * .6, 0, 7); g.fill(); }
    const remah = new THREE.CanvasTexture(c); remah.colorSpace = THREE.SRGBColorSpace; remah.repeat.set(7, 7); remah.wrapS = remah.wrapT = THREE.RepeatWrapping;
    const o = new THREE.Mesh(new THREE.ExtrudeGeometry(bentuk, { depth: .028, bevelEnabled: true, bevelSize: .004, bevelThickness: .004, bevelSegments: 2 }), [new THREE.MeshStandardMaterial({ map: remah, roughness: .95 }), new THREE.MeshStandardMaterial({ color: 0xa9641f, roughness: .8 })]);
    o.geometry.center(); o.castShadow = true; return o;
  }
  function useItem(t, dt) {
    const { kind, sp } = job, u = job.t, end = sp.dur, holding = u > 0.55 && u < end - 0.4;
    const itemKey = kind === 'fridge' ? 'eat' : kind;
    turn(heading(sp.look[0] - sp.stand[0], sp.look[1] - sp.stand[1]), 13, dt);
    idle(t, dt);
    const reach = Math.max(0, Math.sin(Math.min(1, u / 1.1) * Math.PI), Math.sin(Math.max(0, Math.min(1, (u - end + 0.9) / 0.9)) * Math.PI));
    let bend = reach * (kind === 'petCat' ? 1.1 : kind === 'feedCat' ? 0.92 : 0.35), rx = 0.1 + reach * 1.2, ry = 0, rz = 0.06, ex = 0.15, head = -reach * 0.25;
    if (holding && u > 1.1 && u < end - 0.9) {
      const sip = (Math.sin((u - 1.1) * 3.4 - Math.PI / 2) + 1) / 2;
      if (itemKey === 'coffee' || itemKey === 'water') { rx = 0.55 + sip * 0.55; ex = 1.0 + sip * 0.85; head = sip * 0.28; }
      if (itemKey === 'eat' || itemKey === 'mie') { rx = 0.5 + sip * 0.5; ex = 1.1 + sip * 0.9; head = Math.sin(u * 14) * 0.05; }
      if (itemKey === 'read') { rx = 0.55; ex = 1.15; head = -0.38; armL.rotation.set(0.55, 0, 0.3); elbL.rotation.x = 1.15; }
      if (itemKey === 'plant') {
        rx = 0.95 + Math.sin(u * 5) * 0.1; ex = 0.3; bend = 0.3; head = -0.3;
        plantEmitT += dt;
        if (particlePool && plantEmitT > 0.08) {
          plantEmitT = 0;
          particlePool.emit(-1.62 + (Math.random() - 0.5) * 0.18, 0.85, -2.95 + (Math.random() - 0.5) * 0.18,
            (Math.random() - 0.5) * 0.25, -0.5, (Math.random() - 0.5) * 0.25, 0.45, 0.35, 0.15, 0x38bdf8, -3.2);
        }
      }
      if (itemKey === 'petCat') { rx = 1.2 + Math.sin(u * 9) * 0.25; bend = 1.1; head = -0.3; }
    }
    if (holding && itemKey === 'cook' && u > 0.7 && u < end - 0.55) {
      bend = 0.22; head = -0.32;
      rx = 0.85 + Math.sin(u * 5.6) * 0.16;
      ry = Math.cos(u * 5.6) * 0.24;
      ex = 0.68 + Math.sin(u * 5.6) * 0.12;
      armL.rotation.x = dVal(armL.rotation.x, 0.42, 14, dt);
      armL.rotation.z = dVal(armL.rotation.z, -0.14, 14, dt);
      elbL.rotation.x = dVal(elbL.rotation.x, 0.72, 14, dt);
    }
    if (holding && itemKey === 'feedCat' && u > 0.65 && u < end - 0.45) {
      bend = 0.95; head = -0.34;
      rx = 1.05 + Math.sin(u * 8) * 0.16;
      rz = -0.32 - Math.sin(u * 6) * 0.18;
      ex = 0.45;
    }
    armR.rotation.x = dVal(armR.rotation.x, rx, 16, dt);
    armR.rotation.y = dVal(armR.rotation.y, ry, 16, dt);
    armR.rotation.z = dVal(armR.rotation.z, rz, 16, dt);
    elbR.rotation.x = dVal(elbR.rotation.x, ex, 16, dt);
    upperG.rotation.x = dVal(upperG.rotation.x, -bend, 14, dt);
    headG.rotation.x = dVal(headG.rotation.x, head, 14, dt);
    if (itemKey === 'petCat' || itemKey === 'feedCat') {
      legL.rotation.x = legR.rotation.x = dVal(legL.rotation.x, bend * 0.9, 14, dt);
      kneeL.rotation.x = kneeR.rotation.x = dVal(kneeL.rotation.x, -bend * 1.6, 14, dt);
      charG.position.y = dVal(charG.position.y, -bend * 0.22, 14, dt);
    }
    if (holding) {
      if (itemKey === 'coffee') { handCup.visible = true; deskCup.visible = false; }
      else if (handItem[itemKey]) { handItem[itemKey].visible = true; if (kind !== 'fridge' && tableItems[itemKey]) tableItems[itemKey].visible = false; }
    }
    if (u >= end) { job = null; state = 'stand'; stateT = 0; }
  }

  function updateFov(targetFov, dt) {
    const next = dVal(cam.fov, targetFov, 7, dt);
    if (Math.abs(next - cam.fov) > 0.02) { cam.fov = next; cam.updateProjectionMatrix(); }
  }

  // Camera Juice: spring-damping zero-GC + dynamic sprint FOV + micro screen shake
  function placeCamera(dt, t) {
    if (sorotCam && !flyCam) {
      if (!_camInit) { _curCam.copy(sorotCam.p); _curLook.copy(sorotCam.l); _camInit = true; }
      _curCam.lerp(sorotCam.p, 1 - Math.exp(-dt * 4)); _curLook.lerp(sorotCam.l, 1 - Math.exp(-dt * 5)); cam.position.copy(_curCam); cam.lookAt(_curLook); updateFov(innerWidth < innerHeight ? 62 : 44, dt); if (shellG) shellG.visible = true; headG.visible = true; return;
    }
    const aspect = cam.aspect || 1, zoomRatio = dist / 10.6;
    const ry = charG.rotation.y, fx = -Math.sin(ry), fz = -Math.cos(ry), c = charG.position;
    const fast = pSprinting && playerRig.speed > 2.6;
    if (ceilFixture) ceilFixture.visible = camMode !== 'atas';
    if (flyCam) {
      const c2 = Math.cos(flyCam.pitch);
      cam.position.copy(flyCam.p);
      _curLook.set(flyCam.p.x - Math.sin(flyCam.yaw) * c2, flyCam.p.y + Math.sin(flyCam.pitch), flyCam.p.z - Math.cos(flyCam.yaw) * c2);
      _curCam.copy(flyCam.p); cam.lookAt(_curLook); return;
    }

    if (camMode === 'belakang' || camMode === 'depan') {
      const sign = camMode === 'depan' ? 1 : -1, d = (2.9 + (fast ? 0.35 : 0)) * zoomRatio;
      const a = ry + sway.yaw, fx2 = -Math.sin(a), fz2 = -Math.cos(a);
      const h = Math.max(1.3, Math.min(4.2, 2.35 + sway.pitch * 2.2));
      _camPos.set(Math.max(-4.2, Math.min(6.2, c.x + sign * fx2 * d)), h, Math.max(-3.2, Math.min(4.2, c.z + sign * fz2 * d)));
      _camLook.set(c.x - sign * fx2 * 0.4, 1.15 - sway.pitch * 0.5, c.z - sign * fz2 * 0.4);
    } else if (camMode === 'mata') {
      const bob = playerRig.speed > 0.3 ? Math.abs(Math.sin(playerRig.stride)) * 0.035 : 0;
      const h = (seated ? 1.42 : 1.6) + bob, a = ry + sway.yaw;
      const sp = Math.max(-0.65, Math.min(0.65, sway.pitch));
      _camPos.set(c.x + fx * 0.1, h, c.z + fz * 0.1);
      _camLook.set(_camPos.x - Math.sin(a), h - 0.38 - sp * 1.4, _camPos.z - Math.cos(a));
      updateFov(fast ? 75 : 70, dt);
      cam.position.copy(_camPos);
      if (shakeAmt > 0.001) { cam.position.x += Math.sin(t * 48) * shakeAmt; cam.position.y += Math.cos(t * 53) * shakeAmt * 0.7; }
      cam.lookAt(_camLook);
      headG.visible = false;
      _curCam.copy(_camPos); _curLook.copy(_camLook); _camInit = true;
      return;
    } else if (camMode === 'atas') {
      const d = Math.max(9.2, dist * 1.16 * Math.max(1, 0.95 / aspect));
      const a = sway.yaw, tilt = Math.max(0.06, Math.min(0.55, 0.18 + sway.pitch * 0.45));
      _camPos.set(ROOM.cx + Math.sin(a) * Math.sin(tilt) * d, Math.cos(tilt) * d + 1.0, 0.35 + Math.cos(a) * Math.sin(tilt) * d);
      _camLook.set(ROOM.cx, 0.2, 0.35);
    } else {
      // Orbit 360 derajat: karakter selalu di tengah layar, kamera tetap di dalam ruangan
      const d = dist * 0.56, a = yaw + sway.yaw, p = Math.max(-0.12, Math.min(1.35, pitch + sway.pitch));
      const ty = seated ? 1.15 : 1.0 + Math.min(0.2, c.y * 0.3);
      const hx = Math.sin(a) * Math.cos(p) * d, hz = Math.cos(a) * Math.cos(p) * d;
      const px2 = Math.max(ROOM.minX + 0.25, Math.min(ROOM.maxX - 0.25, c.x + hx));
      const luar = ROOM.minX < -20;   // di teras kamera tidak boleh masuk ke bawah atap rumah
      const pz2 = Math.max(luar ? ROOM.minZ + 1.6 : ROOM.minZ + 0.25, Math.min(luar ? ROOM.maxZ + 4 : ROOM.maxZ - 0.25, c.z + hz));
      const lost = Math.max(0, Math.hypot(hx, hz) - Math.hypot(px2 - c.x, pz2 - c.z));
      _camPos.set(px2, Math.max(0.35, Math.min(3.7, ty + Math.sin(p) * d + 0.35 + lost * 0.5)), pz2);
      _camLook.set(c.x, ty, c.z);
    }
    if (shellG) shellG.visible = camMode !== 'atas';

    headG.visible = true;
    updateFov((fast ? 5 : 0) + (camMode !== 'atas' && aspect < 0.85 ? 58 : 44), dt);
    if (!_camInit) { _curCam.copy(_camPos); _curLook.copy(_camLook); _camInit = true; }
    else {
      _curCam.x = dVal(_curCam.x, _camPos.x, 9.5, dt);
      _curCam.y = dVal(_curCam.y, _camPos.y, 9.5, dt);
      _curCam.z = dVal(_curCam.z, _camPos.z, 9.5, dt);
      _curLook.x = dVal(_curLook.x, _camLook.x, 11.5, dt);
      _curLook.y = dVal(_curLook.y, _camLook.y, 11.5, dt);
      _curLook.z = dVal(_curLook.z, _camLook.z, 11.5, dt);
    }
    cam.position.copy(_curCam);
    if (shakeAmt > 0.001) {
      cam.position.x += Math.sin(t * 46) * shakeAmt;
      cam.position.y += Math.cos(t * 54) * shakeAmt * 0.7;
    }
    cam.lookAt(_curLook);
  }

  function animate(now) {
    raf = requestAnimationFrame(animate);
    if (!active || !renderer || !container?.isConnected || document.hidden || document.body.classList.contains('cine-on') || window.Studio?.isOpen()) { last = now; return; }   // tidak dirender saat film
    const t = now * 0.001, dt = Math.min(0.05, Math.max(0.001, (now - (last || now)) / 1000)); last = now; stateT += dt;
    const dev = ensureDev();
    if (typeof P !== 'undefined' && P && WEATHERS.includes(P.weather) && P.weather !== curWeather) setWeather(P.weather);

    // Update shader uTime (goyangan angin tirai & daun tanaman)
    if (typeof Gfx3D !== 'undefined') Gfx3D.tickShaders(t);
    shakeAmt = dVal(shakeAmt, 0, 12, dt);

    // Animasi properti & perangkat kamar (HDR selective bloom)
    window.Kamar2?.tick(t); window.Raipee?.tick();
    serverLeds.forEach((l, i) => { l.visible = Math.sin(t * (4 + i * 2.3)) > -0.2; });
    if (props.rgb?.visible) {
      const md = P.rgbMode || 0;
      props.rgb.material.color.setHSL(md === 1 ? 0 : md === 2 ? 0.6 : (t * 0.12) % 1, 0.88, md === 3 ? 0.04 : 0.60);
      props.rgb.material.emissive.copy(props.rgb.material.color);
    }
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

    // Partikel pooled: uap kopi meja
    if (particlePool && deskCup?.visible) {
      steamEmitT += dt;
      if (steamEmitT > 0.26) {
        steamEmitT = 0;
        particlePool.emit(
          deskCup.position.x + (Math.random() - 0.5) * 0.06, deskCup.position.y + 0.21, deskCup.position.z + (Math.random() - 0.5) * 0.06,
          (Math.random() - 0.5) * 0.06, 0.28 + Math.random() * 0.12, (Math.random() - 0.5) * 0.06,
          1.25, 0.32, 0.72, 0xf1f5f9, 0.04
        );
      }
    }

    // Animasi kompor induksi HDR & uap panci dapur mini (pooled particles)
    const cooking = state === 'use' && job?.kind === 'cook';
    if (cookBurnerMat) {
      cookBurnerMat.color.setHex(cooking ? 0xff4500 : 0x7c2d12);
      cookBurnerMat.emissive.setHex(cooking ? 0xff4500 : 0x7c2d12);
      cookBurnerMat.emissiveIntensity = cooking ? 2.3 : 0.45;
    }
    if (particlePool) {
      cookEmitT += dt;
      const cookInterval = cooking ? 0.11 : 0.42;
      if (cookEmitT > cookInterval) {
        cookEmitT = 0;
        particlePool.emit(
          5.94 + (Math.random() - 0.5) * 0.1, 1.11, 0.28 + (Math.random() - 0.5) * 0.1,
          (Math.random() - 0.5) * 0.08, cooking ? 0.48 : 0.24, (Math.random() - 0.5) * 0.08,
          cooking ? 1.15 : 0.9, cooking ? 0.45 : 0.28, cooking ? 0.95 : 0.5, 0xe2e8f0, 0.06
        );
      }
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
    window.Jendela?.draw(t, P.minutes, getWeather());
    window.Alam?.tick(dt);
    window.Musim?.tick(t, dt);
    window.Rumahku?.tick(t, dt);
    window.Kamar3?.tick(t, dt, { state, restSpot, charG, lelap: lelap?.tahap === 1, bed: props.bed, temani: !!bareng && state === 'lie' && restSpot === 'bed' && bareng.act !== 'pijat' && bareng.act !== 'gaya' });
    if (charG) charG.visible = !window.Kamar3?.sembunyi();

    // Animasi pintu berengsel
    if (doorPivot) doorPivot.rotation.y = dVal(doorPivot.rotation.y, doorTarget, 9, dt);

    // Animasi AC (louver & partikel angin sejuk pooled)
    if (props.ac?.visible) {
      const acOn = !!dev.ac;
      const targetLouver = acOn ? (0.52 + Math.sin(t * 1.5) * 0.24) : 0;
      if (acLouver) acLouver.rotation.x = dVal(acLouver.rotation.x, targetLouver, 7, dt);
      if (acOn && particlePool) {
        acEmitT += dt;
        if (acEmitT > 0.13) {
          acEmitT = 0;
          particlePool.emit(
            4.25 + (Math.random() - 0.5) * 1.15, 3.06, -3.10,
            (Math.random() - 0.5) * 0.14, -0.75 - Math.random() * 0.25, 0.95 + Math.random() * 0.25,
            1.2, 0.36, 0.78, 0xbae6fd, -0.05
          );
        }
      }
    }

    // Animasi Smart TV (layar berwarna saat menyala)
    if (props.tv?.visible && dev.tv) {
      if (t - tvDrawT > 0.11) { tvDrawT = t; drawTvScreen(t); }
      if (tvLight) tvLight.color.setHSL((t * 0.08) % 1, 0.72, 0.62);
    }

    // Animasi Gaming PC RGB HDR
    if (props.gamingpc?.visible && dev.pc) {
      pcRgbMats.forEach((rm, i) => {
        rm.color.setHSL((t * 0.16 + i * 0.14) % 1, 0.9, 0.58);
        rm.emissive.copy(rm.color);
      });
      pcScreenMats.forEach((sm, i) => sm.emissive.setHSL((0.56 + i * 0.18 + Math.sin(t * 1.1) * 0.05) % 1, 0.85, 0.52));
      pcFanMeshes.forEach((f, i) => { f.rotation.z = t * (5 + i); });
      if (pcLight) pcLight.color.setHSL((t * 0.16) % 1, 0.85, 0.6);
    }

    // Simpan posisi & hadap awal frame untuk hitung velocity & turnRate aktual (anti-sliding)
    const pPrevX = charG.position.x, pPrevZ = charG.position.z, pPrevYRot = charG.rotation.y;

    // Reset properti visibilitas frame karakter pemain
    handCup.visible = false; handPhone.visible = false; deskCup.visible = true; zzzGroup.visible = false;
    Object.values(handItem).forEach(m => m.visible = false);
    Object.values(tableItems).forEach(m => m.visible = true);
    if (playerRig.contactShadow) playerRig.contactShadow.visible = state !== 'sleep';
    if (state !== 'sleep') { charG.rotation.x = dVal(charG.rotation.x, 0, 14, dt); charG.rotation.z = dVal(charG.rotation.z, 0, 14, dt); }
    playerRig.mouth.scale.set(1, 1, 1);

    // Napas halus tubuh bagian atas
    const brRate = mood.tired ? 1.5 : 2.2;
    upperG.position.y = 0.72 + Math.sin(t * brRate) * 0.012;
    upperG.scale.y = 1 + Math.sin(t * brRate) * 0.01;
    let eyeOpen = 1;
    let movingNow = false;

    if (move(dt, t)) {
      movingNow = true;
    } else if (state === 'move') {
      state = 'stand'; stateT = 0; pSprinting = false;
    } else if (doorJob && doorJob.phase === 'open') {
      idle(t, dt);
      turn(heading(SPOTS.outside.look[0] - SPOTS.outside.stand[0], SPOTS.outside.look[1] - SPOTS.outside.stand[1]), 14, dt);
      if (doorJob.t < 0.25) {
        armR.rotation.x = dVal(armR.rotation.x, 0.75, 18, dt);
        elbR.rotation.x = dVal(elbR.rotation.x, 0.35, 18, dt);
      }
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
      if (d < 0.16 || walkStuckT > 0.75 || (doorJob && doorJob.t > 3.5)) {
        walkStuckT = 0;
        stateT = 0;
        if (doorJob && doorJob.phase === 'walk') {
          doorTarget = 1.28;
          shakeAmt = Math.max(shakeAmt, 0.045);
          if (typeof beep === 'function') beep('door');
          doorJob.phase = 'open'; doorJob.t = 0;
          walkTarget = null; state = 'stand';
        } else if (!job) {
          walkTarget = null; state = 'stand';
        } else if (job.kind === 'laptop') {
          job = null; walkTarget = null; seated = true; state = 'sit';
        } else if (job.kind === 'tutor') {
          if (job.sp?.look) charG.rotation.y = heading(job.sp.look[0] - charG.position.x, job.sp.look[1] - charG.position.z);
          job = null; walkTarget = null; state = 'stand';
          if (typeof window.openMapTutor === 'function') window.openMapTutor();
        } else if (job.sp.dur) {
          job.phase = 'use'; state = 'use';
        } else {
          if (job.sp?.look) charG.rotation.y = heading(job.sp.look[0] - job.sp.stand[0], job.sp.look[1] - job.sp.stand[1]);
          job = null; walkTarget = null; state = 'stand';
        }
      } else {
        const step = Math.min(d, 2.55 * dt);
        const ux = dx / d, uz = dz / d;
        const bx = charG.position.x, bz = charG.position.z;
        charG.position.x += ux * step;
        charG.position.z += uz * step;
        resolveRoomPos(charG.position);
        const moved = Math.hypot(charG.position.x - bx, charG.position.z - bz);
        // Jika terhalang furnitur, coba geser menyamping mengitari rintangan
        if (moved < step * 0.25) {
          const sx1 = bx - uz * step, sz1 = bz + ux * step;
          const sx2 = bx + uz * step, sz2 = bz - ux * step;
          if (free(sx1, sz1)) { charG.position.x = sx1; charG.position.z = sz1; }
          else if (free(sx2, sz2)) { charG.position.x = sx2; charG.position.z = sz2; }
          walkStuckT += dt;
        } else {
          walkStuckT = Math.max(0, walkStuckT - dt * 2);
        }
        const mdx = charG.position.x - bx, mdz = charG.position.z - bz;
        if (Math.hypot(mdx, mdz) > 0.001) turn(heading(mdx, mdz), 14, dt);
        movingNow = true;
      }
    } else if (state === 'use' && job) {
      job.t += dt; useItem(t, dt);
    } else if (state === 'sit' || state === 'type') {
      sitPose(dt);
      const spd = state === 'type' ? 16 : 3.5, amp = state === 'type' ? 0.16 : 0.03;
      armL.rotation.x = dVal(armL.rotation.x, 0.55 + Math.sin(t * spd) * amp * 0.4, 16, dt);
      armL.rotation.z = dVal(armL.rotation.z, 0.05, 14, dt);
      armR.rotation.x = dVal(armR.rotation.x, 0.55 - Math.sin(t * spd) * amp * 0.4, 16, dt);
      armR.rotation.z = dVal(armR.rotation.z, -0.05, 14, dt);
      elbL.rotation.x = dVal(elbL.rotation.x, 1.0 + Math.sin(t * spd) * amp, 16, dt);
      elbR.rotation.x = dVal(elbR.rotation.x, 1.0 - Math.sin(t * spd) * amp, 16, dt);
      headG.rotation.x = dVal(headG.rotation.x, -0.12 + Math.sin(t * 1.6) * 0.04, 12, dt);
      if (state === 'sit') {
        applyIdleGlance(t, dt);
        if (mood.tired) eyeOpen = 0.78;
      }
      if (state === 'type' && stateT > 2) state = 'sit';
    } else if (state === 'phone') {
      if (seated) sitPose(dt); else idle(t, dt);
      handPhone.visible = true;
      armR.rotation.x = dVal(armR.rotation.x, 0.5, 14, dt);
      armR.rotation.z = dVal(armR.rotation.z, -0.1, 14, dt);
      elbR.rotation.x = dVal(elbR.rotation.x, 1.6 + Math.sin(t * 2.5) * 0.04, 14, dt);
      headG.rotation.x = dVal(headG.rotation.x, -0.3, 12, dt);
    } else if (state === 'stretch') {
      getUp(); relax(dt); charG.position.y = dVal(charG.position.y, 0, 12, dt);
      const s = Math.sin(t * 4) * 0.18;
      armL.rotation.set(0, 0, dVal(armL.rotation.z, -2.85 + s, 12, dt));
      armR.rotation.set(0, 0, dVal(armR.rotation.z, 2.85 + s, 12, dt));
      elbL.rotation.x = dVal(elbL.rotation.x, 0, 12, dt); elbR.rotation.x = dVal(elbR.rotation.x, 0, 12, dt);
      upperG.rotation.z = dVal(upperG.rotation.z, s * 0.6, 12, dt);
      if (stateT > 2.8) { state = 'stand'; stateT = 0; }
    } else if (state === 'guitar') {
      relax(dt); upperG.rotation.set(0, 0, 0); headG.rotation.set(0.12, Math.sin(t * 3) * 0.12, 0);
      armL.rotation.set(0.95, 0, -0.55); elbL.rotation.x = 0.9; armR.rotation.set(0.55 + Math.sin(t * 13) * 0.14, 0, 0.1); elbR.rotation.x = 1.15 + Math.sin(t * 13) * 0.22;
      const f = charG.rotation.y, g = props.guitar;
      if (g) { g.position.set(charG.position.x - Math.sin(f) * 0.3, 0.55, charG.position.z - Math.cos(f) * 0.3); g.rotation.set(0, f, 1.15); }
      if (stateT > 5.5) { state = 'stand'; stateT = 0; }
    } else if (state === 'spin') {
      sitPose(dt); const a = stateT * 4.2; charG.rotation.y = a; if (props.gamingchair) props.gamingchair.rotation.y = a;
      armL.rotation.set(0, 0, -1.6); armR.rotation.set(0, 0, 1.6);
      if (stateT > 3) { state = 'sit'; charG.rotation.y = 0; if (props.gamingchair) props.gamingchair.rotation.y = 0; }
    } else if (state === 'meja') {
      const m = mejaPos(); relax(dt); charG.position.set(m.x - .8 + .2 * condongMeja, -.09, m.z); charG.rotation.set(0, -Math.PI / 2, 0);
    } else if (state === 'renang' && renangAt) {
      charG.rotation.order = 'YXZ'; charG.position.set(renangAt.x, renangAt.y, renangAt.z); charG.rotation.set(renangAt.tilt, renangAt.yaw, 0);
    } else if (state === 'bangku') {
      charG.position.set(bangkuAt.x, bangkuAt.y, bangkuAt.z); charG.rotation.set(0, bangkuAt.yaw, 0);
    } else if (state === 'lie' || state === 'watch') {
      relax(dt); upperG.rotation.set(0, 0, 0); headG.rotation.set(0, 0, 0); upperG.rotation.x = 0;
      if (state === 'lie') {
        if (restSpot === 'sofa') { const sx = props.sofa?.position.x ?? 4.25; charG.position.set(sx + .88, .74, (props.sofa?.position.z ?? 1.35) - .06); rebah(-1, 0, charG, .1); }
        else { charG.position.set((props.bed?.position.x ?? -3.45) - .28, 0.745, (props.bed?.position.z ?? 1.65) + .6); rebah(0, -1); }
        armL.rotation.set(-0.5, 0, -0.25); armR.rotation.set(-0.5, 0, 0.25); elbL.rotation.x = elbR.rotation.x = 1.5;
        for (const l of [legL, legR, kneeL, kneeR]) l.rotation.x = 0;
        kneeL.rotation.x = -0.6; legL.rotation.x = 0.35;
      } else {
        const onSofa = !!props.sofa?.visible;
        charG.position.set(onSofa ? props.sofa.position.x - .48 : 4.25, onSofa ? -0.12 : -0.56, onSofa ? props.sofa.position.z - .12 : 0.2); charG.rotation.set(0, 0, 0);
        legL.rotation.x = legR.rotation.x = 1.5; kneeL.rotation.x = kneeR.rotation.x = onSofa ? -1.5 : -0.05;
        armL.rotation.set(0.5, 0, -0.12); armR.rotation.set(0.5, 0, 0.12); elbL.rotation.x = elbR.rotation.x = 0.7;
        headG.rotation.y = Math.sin(t * 0.5) * 0.12;
      }
    } else if (state === 'sleep') {
      charG.position.set((props.bed?.position.x ?? -3.45) - .28, 0.745, (props.bed?.position.z ?? 1.65) + .6); rebah(0, -1);
      hipsG.position.y = 0; hipsG.rotation.set(0, 0, 0); upperG.rotation.set(0, 0, 0); headG.rotation.set(0, 0, 0);
      armL.rotation.set(0, 0, -0.15); armR.rotation.set(0, 0, 0.15); elbL.rotation.x = elbR.rotation.x = 0;
      for (const l of [legL, legR, kneeL, kneeR]) l.rotation.x = 0;
      zzzGroup.visible = true;
      zzzGroup.children.forEach((z, i) => { const p = (t * 0.55 + i * 0.33) % 1; z.position.y = p * 1.1; z.rotation.y = t * 2; });
    } else if (state === 'wave' || state === 'dance') {
      getUp(); idle(t, dt);
      if (state === 'wave') {
        turn(heading(cam.position.x - charG.position.x, cam.position.z - charG.position.z), 12, dt);
        armR.rotation.z = dVal(armR.rotation.z, 2.5 + Math.sin(t * 12) * 0.35, 18, dt);
      } else {
        charG.rotation.y += dt * 4;
        hipsG.position.y = Math.abs(Math.sin(t * 7)) * 0.14;
        armL.rotation.z = dVal(armL.rotation.z, -1.8 - Math.sin(t * 7), 16, dt);
        armR.rotation.z = dVal(armR.rotation.z, 1.8 - Math.sin(t * 7), 16, dt);
        upperG.rotation.z = dVal(upperG.rotation.z, Math.sin(t * 7) * 0.18, 16, dt);
        updateHairSpring(playerRig, dt, -Math.cos(t * 14) * 0.22, 4);
      }
      if (stateT > 3) { state = 'stand'; stateT = 0; }
    } else {
      if (state !== 'stand') state = 'stand';
      idle(t, dt);
      eyeOpen = applyMoodIdle(t, dt);
      applyIdleGlance(t, dt);
    }

    // Hitung kecepatan horizontal & turnRate aktual pemain -> animasi kaki anti-sliding & spring rambut
    const actSpd = Math.hypot(charG.position.x - pPrevX, charG.position.z - pPrevZ) / dt;
    const actTurn = Math.atan2(Math.sin(charG.rotation.y - pPrevYRot), Math.cos(charG.rotation.y - pPrevYRot)) / dt;
    playerRig.speed = dVal(playerRig.speed, movingNow ? actSpd : 0, 14, dt);
    if (movingNow) {
      animateRigMove(playerRig, dt, actSpd, actTurn, true);
    } else if (state !== 'dance') {
      updateHairSpring(playerRig, dt, Math.sin(t * brRate) * 0.015, actTurn);
    }

    // Kedipan mata karakter pemain (tertutup saat tidur)
    updateBlink(playerRig, t, state === 'sleep', eyeOpen);

    // Bangun dari kasur: berdiri di samping tempat tidur
    if (state !== 'sleep' && state !== 'lie' && !seated && charG.position.y > 0.5) charG.position.set(-1.96, 0, 2.0);
    if (!seated && !resting() && state !== 'sleep' && state !== 'renang' && !job && charG.position.y < -0.05) charG.position.y = 0;

    // Update Kak Dini Tutor 3D, Quest Beacon, Pengunjung & Partikel
    updateTutor(dt, t);
    updateVisitor(dt, t);
    if (beaconG && beaconG.visible) {
      const { ring, diamond } = beaconG.userData;
      const pulse = 1 + Math.sin(t * 4) * 0.14;
      ring.scale.set(pulse, pulse, 1);
      diamond.position.y = 1.62 + Math.sin(t * 3.4) * 0.16;
      diamond.rotation.y = t * 2.2;
    }
    if (particlePool) particlePool.update(dt);

    itemFx(dt, t);
    driveHumans(dt, t);
    kameraOtomatis(dt);
    placeCamera(dt, t);
    focusCamera(dt, t);
    window.Incident3D?.tick(THREE, scene, 'r', charG.position, t);
    if (false) window.Explore?.tick(THREE, scene, 'r', charG.position, t, [ROOM.minX + .6, ROOM.maxX - .6, ROOM.minZ + .6, ROOM.maxZ - .6], p => { const q = p.clone(); resolveRoomPos(q); return q.distanceTo(p) > .01; });
    window.Tivi?.tick(THREE, cam, props.tv, renderer.domElement, [charG, tutorRig?.root]);
    if (pipeline) pipeline.render();
  }

  // Benda terdekat yang bisa dipakai
  const centerOf = k => new THREE.Box3().setFromObject(props[k]).getCenter(new THREE.Vector3());
  // Kamera menyorot benda (atau karakter) sambil benda muncul dengan animasi
  function focus(key, sec = 3.6) {
    if (!scene || !charG) return false;
    if (focusJob?.g) { focusJob.g.scale.copy(focusJob.s); focusJob.g.position.copy(focusJob.p); }
    const g = key === 'me' ? null : props[key];
    focusJob = { key, t: 0, dur: key === 'me' ? 1e9 : sec };
    if (g) { g.visible = true; Object.assign(focusJob, { g, s: g.scale.clone(), p: g.position.clone(), c: centerOf(key) }); }
    return true;
  }
  function unfocus() { if (focusJob?.g) { focusJob.g.scale.copy(focusJob.s); focusJob.g.position.copy(focusJob.p); } focusJob = null; }
  function stage() { if (!charG) return; getUp(); job = null; doorJob = null; walkTarget = null; state = 'stand'; seated = false; charG.position.set(1.0, 0, 1.1); charG.rotation.set(0, 0, 0); }
  function playItem(kind) {
    if (!charG) return;
    getUp(); job = null; doorJob = null; walkTarget = null; stateT = 0;
    if (kind === 'guitar') { state = 'guitar'; seated = false; charG.position.set(3.0, 0, 2.6); charG.rotation.set(0, Math.PI * 0.85, 0); guitarHome ||= { p: props.guitar.position.clone(), r: props.guitar.rotation.clone() }; }
    if (kind === 'spin') { state = 'spin'; seated = true; }
    if (kind === 'server') serverBoost = 5;
  }
  function focusCamera(dt, t) {
    if (!focusJob) return;
    const f = focusJob; f.t += dt;
    if (f.t > f.dur) return unfocus();
    let c, from;
    if (f.key === 'screen') {
      const pc = !!props.gamingpc?.visible;
      c = new THREE.Vector3(0.25, pc ? 1.45 : 1.3, -2.55); from = new THREE.Vector3(0.25, pc ? 1.55 : 1.45, -1.72);
      cam.position.lerp(from, Math.min(1, f.t * f.t * 1.4)); cam.lookAt(c); _curCam.copy(cam.position); _curLook.copy(c); return;
    }
    if (f.key === 'me') {
      const r = charG.rotation.y, tall = cam.aspect < 0.85;
      c = new THREE.Vector3(charG.position.x, tall ? 0.05 : 1.05, charG.position.z);
      from = new THREE.Vector3(c.x - Math.sin(r) * (tall ? 3.6 : 3.2), tall ? 1.7 : c.y + 0.45, c.z - Math.cos(r) * (tall ? 3.6 : 3.2));
      if (!tall) c.x += 0.7;
    } else {
      c = f.c;
      const dir = new THREE.Vector3(ROOM.cx - c.x, 0, ROOM.cz - c.z).normalize();
      from = c.clone().addScaledVector(dir, 2.7); from.y = Math.max(1.3, Math.min(3.4, c.y + 0.55));
      if (f.g) {
        const u = Math.min(1, f.t / 0.9), k = Math.max(0.02, 1 + 2.70158 * Math.pow(u - 1, 3) + 1.70158 * Math.pow(u - 1, 2));
        f.g.scale.copy(f.s).multiplyScalar(k);
        f.g.position.copy(f.p).multiplyScalar(k).addScaledVector(c, 1 - k);
        if (particlePool && f.t < 1.4 && Math.random() < 0.5) particlePool.emit(c.x, c.y, c.z, (Math.random() - 0.5) * 2, Math.random() * 1.6, (Math.random() - 0.5) * 2, 0.8, 0.25, 0.05, [0xfacc15, 0x38bdf8, 0xf472b6][Math.floor(Math.random() * 3)], -2);
      }
    }
    cam.position.lerp(from, Math.min(1, f.t * 1.6)); cam.lookAt(c); _curCam.copy(cam.position); _curLook.copy(c);
  }
  // Animasi perangkat: hembusan AC, pintu kulkas, uap espresso, nada gitar
  function itemFx(dt, t) {
    const dev = ensureDev(), acOn = !!(props.ac?.visible && dev.ac);
    if (!acStreaks) {
      acStreaks = new THREE.Group();
      for (let i = 0; i < 18; i++) acStreaks.add(new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.02, 0.34), new THREE.MeshBasicMaterial({ color: 0xbfe9ff, transparent: true, depthWrite: false })));
      scene.add(acStreaks);
      const cv = document.createElement('canvas'); cv.width = 128; cv.height = 64;
      const tex = new THREE.CanvasTexture(cv);
      acSign = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true })); acSign.scale.set(0.7, 0.35, 1); acSign.position.set(5.25, 3.3, -3.1); acSign.userData.cv = cv; scene.add(acSign);
    }
    acStreaks.visible = acSign.visible = acOn;
    if (acOn) {
      const temp = P.acTemp || 24, speed = temp <= 18 ? 1.0 : 0.6;
      acStreaks.children.forEach((m, i) => {
        const u = (t * speed + i * 0.137) % 1;
        m.position.set(3.55 + (i % 6) * 0.28 + Math.sin(t * 3 + i) * 0.04, 3.08 - u * 1.3, -3.12 + u * 2.2);
        m.rotation.x = 0.55; m.material.opacity = 0.75 * (1 - u);
      });
      if (temp !== acSignTemp) {
        acSignTemp = temp; const g = acSign.userData.cv.getContext('2d');
        g.clearRect(0, 0, 128, 64); g.fillStyle = '#082f49'; rrect(g, 4, 6, 120, 52, 14); g.fill(); g.fillStyle = '#e0f2fe'; g.font = 'bold 32px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(temp + '°C', 64, 34);
        acSign.material.map.needsUpdate = true;
      }
    }
    // Pintu kulkas terbuka saat mengambil makanan
    const open = job?.kind === 'fridge' && job.phase !== 'go' ? Math.max(0, Math.min(1, job.t / 0.6, (job.sp.dur - job.t) / 0.6)) : 0;
    if (props.fridge && (open > 0 || fridgeFx)) {
      if (!fridgeFx) {
        const inside = new THREE.Group();
        inside.add(box(0.72, 1.22, 0.02, new THREE.MeshBasicMaterial({ color: 0xe0f2fe }), 0, 0.66, 0.375));
        for (const y of [0.35, 0.68, 0.98]) { inside.add(box(0.7, 0.025, 0.1, mat(0x94a3b8), 0, y, 0.42)); [0xef4444, 0xfacc15, 0x22c55e].forEach((col, i) => inside.add(box(0.13, 0.15, 0.08, mat(col), -0.2 + i * 0.2, y + 0.09, 0.42))); }
        const door = new THREE.Group(); door.position.set(0.39, 0, 0.48);
        door.add(box(0.78, 1.28, 0.06, mat(0xcbd5e1, { rough: 0.35 }), -0.39, 0.66, 0), box(0.04, 0.4, 0.05, mat(0x475569), -0.7, 0.75, 0.05));
        props.fridge.add(inside, door); fridgeFx = { inside, door };
      }
      fridgeFx.inside.visible = fridgeFx.door.visible = open > 0; fridgeFx.door.rotation.y = open * 1.9;
    }
    if (job?.kind === 'coffee' && props.espresso?.visible && particlePool && Math.random() < 0.3) { const c = centerOf('espresso'); particlePool.emit(c.x, c.y + 0.3, c.z, 0, 0.45, 0, 1, 0.3, 0.2, 0xffffff, 0); }
    if (serverBoost > 0) { serverBoost -= dt; serverLeds.forEach((l, i) => { l.visible = Math.sin(t * (22 + i * 5)) > 0; }); if (particlePool && props.server && Math.random() < 0.4) { const c = centerOf('server'); particlePool.emit(c.x, c.y + 0.5, c.z, (Math.random() - 0.5) * 0.5, 0.8, 0.2, 0.8, 0.2, 0.05, 0x34d399, 0); } }
    if (state === 'guitar' && Math.random() < 0.06) {
      const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d');
      g.fillStyle = ['#facc15', '#38bdf8', '#f472b6'][notes.length % 3]; g.font = 'bold 52px system-ui'; g.textAlign = 'center'; g.fillText(Math.random() < 0.5 ? '♪' : '♫', 32, 50);
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), transparent: true })); s.scale.set(0.3, 0.3, 1);
      s.position.set(charG.position.x + (Math.random() - 0.5) * 0.8, 1.5, charG.position.z); s.userData.age = 0; scene.add(s); notes.push(s);
    }
    notes = notes.filter(s => { s.userData.age += dt; s.position.y += dt * 0.7; s.material.opacity = 1 - s.userData.age / 1.6; if (s.userData.age < 1.6) return true; scene.remove(s); s.material.map.dispose(); s.material.dispose(); return false; });
    if (state !== 'guitar' && guitarHome && props.guitar) { props.guitar.position.copy(guitarHome.p); props.guitar.rotation.copy(guitarHome.r); guitarHome = null; }
  }

  /* Tubuh realistis untuk pemain dan Kak Dini */
  const lastAt = { x: 0, z: 0, tx: 0, tz: 0 };
  let dini = null, speedNow = 0, diniGreeted = false;
  function skinPlayer() {
    if (!playerRig || !charG) return;
    const items = [...Object.values(handItem || {}), handCup, handPhone].filter(Boolean);
    Human.attach(charG, playerRig, Human.myLook(), { turn: Math.PI, style: () => Warga.myStyle(), userData: { player: true }, onReady: actor => {
      // Benda yang dipegang pindah ke tangan model
      const hand = actor.hand; if (!hand) return;
      items.forEach(m => hand.add(m));
      items.forEach(m => { m.position.set(0.08, -0.02, 0.02); });
      actor.onRemove = () => items.forEach(m => { elbR.add(m); m.position.set(0, -0.28, -0.09); });
    } });
  }
  // HP sungguhan: badan membulat, layar berisi aplikasi, kamera belakang
  let hp = null;
  function buatHp() {
    hp = new THREE.Group();
    const bentuk = (w, h, r) => { const s = new THREE.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; };
    const badan = new THREE.Mesh(new THREE.ExtrudeGeometry(bentuk(.082, .165, .014), { depth: .009, bevelEnabled: true, bevelSize: .002, bevelThickness: .002 }), new THREE.MeshStandardMaterial({ color: 0x1f2937, metalness: .8, roughness: .28 }));
    const c = document.createElement('canvas'); c.width = 180; c.height = 370; const g = c.getContext('2d');
    const l = g.createLinearGradient(0, 0, 180, 370); l.addColorStop(0, '#1e3a8a'); l.addColorStop(1, '#831843'); g.fillStyle = l; g.fillRect(0, 0, 180, 370);
    g.fillStyle = '#fff'; g.font = '700 34px system-ui'; g.textAlign = 'center'; g.fillText('09:41', 90, 66); g.fillRect(65, 8, 50, 9);
    ['#22c55e', '#ef4444', '#f59e0b', '#38bdf8', '#a855f7', '#10b981', '#f472b6', '#64748b', '#3b82f6'].forEach((w, i) => { g.fillStyle = w; g.beginPath(); g.roundRect(20 + (i % 3) * 52, 100 + Math.floor(i / 3) * 58, 36, 36, 9); g.fill(); });
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
    const layar = new THREE.Mesh(new THREE.PlaneGeometry(.074, .153), new THREE.MeshBasicMaterial({ map: tx })); layar.position.z = .0118;
    const lensa = new THREE.Mesh(new THREE.CylinderGeometry(.008, .008, .005, 16), new THREE.MeshStandardMaterial({ color: 0x020617, metalness: .9, roughness: .1 })); lensa.rotation.x = Math.PI / 2; lensa.position.set(.022, .06, -.004);
    hp.add(badan, layar, lensa); charG.add(hp);
  }
  function poseHp(a) {
    return () => {
      if (!hp || hp.parent !== charG) buatHp();
      const f = charG.rotation.y, maju = new THREE.Vector3(-Math.sin(f), 0, -Math.cos(f)), kanan = new THREE.Vector3(Math.cos(f), 0, -Math.sin(f));
      a.group.updateMatrixWorld(true);
      const bahu = a.group.getObjectByName('Bip01_R_UpperArm'); if (!bahu) return;
      const o = bahu.getWorldPosition(new THREE.Vector3());
      Human.aim(a, 'R_UpperArm', 'R_Forearm', o.clone().addScaledVector(maju, .1).add(new THREE.Vector3(0, -.3, 0)));
      a.group.updateMatrixWorld(true);
      const siku = a.group.getObjectByName('Bip01_R_Forearm').getWorldPosition(new THREE.Vector3());
      Human.aim(a, 'R_Forearm', 'R_Hand', siku.clone().addScaledVector(maju, .22).addScaledVector(kanan, -.12).add(new THREE.Vector3(0, .16, 0)));
      Human.aim(a, 'Neck', 'Head', a.group.getObjectByName('Bip01_Neck').getWorldPosition(new THREE.Vector3()).addScaledVector(maju, .07).add(new THREE.Vector3(0, .1, 0)));
      a.group.updateMatrixWorld(true);
      const tangan = a.hand.getWorldPosition(new THREE.Vector3()).addScaledVector(maju, .05).add(new THREE.Vector3(0, .07, 0));
      hp.visible = true; hp.position.copy(charG.worldToLocal(tangan));
      hp.lookAt(a.group.getObjectByName('Bip01_Head').getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, .05, 0)));
    };
  }
  let hpPose = null, masakPose = null;
  // benda dipegang tegak di genggaman, bukan mengikuti putaran tulang tangan
  function genggam(a) {
    const benda = [...Object.values(handItem || {}), handCup].filter(m => m?.visible);
    const masak = state === 'use' && job?.kind === 'cook';
    if (masak) {
      if (!masakPose || a.pose !== masakPose) a.pose = masakPose = () => {
        if (!props.kitchen) return;
        const panci = props.kitchen.localToWorld(new THREE.Vector3(-.02, 1.2, -.12)), p = performance.now() / 260;
        panci.x += Math.cos(p) * .04; panci.z += Math.sin(p) * .04;
        Human.aim(a, 'R_UpperArm', 'R_Forearm', a.group.getObjectByName('Bip01_R_UpperArm').getWorldPosition(new THREE.Vector3()).lerp(panci, .5).add(new THREE.Vector3(0, -.14, 0)));
        a.group.updateMatrixWorld(true); Human.aim(a, 'R_Forearm', 'R_Hand', panci);
      };
    } else if (masakPose && a.pose === masakPose) a.pose = null;
    if (!benda.length) return;
    a.group.updateMatrixWorld(true);
    const tangan = a.hand.getWorldPosition(new THREE.Vector3()); let n = 0; const rata = new THREE.Vector3();
    for (const f of ['R_Finger01', 'R_Finger11', 'R_Finger2', 'R_Finger21']) { const o = a.group.getObjectByName('Bip01_' + f); if (o) { rata.add(o.getWorldPosition(new THREE.Vector3())); n++; } }
    if (n) tangan.copy(rata.divideScalar(n));
    const kepalaO = a.group.getObjectByName('Bip01_Head'), dekat = kepalaO ? Math.max(0, 1 - tangan.distanceTo(kepalaO.getWorldPosition(new THREE.Vector3())) / .4) : 0;
    for (const m of benda) {
      if (m.parent !== charG) charG.add(m);
      if (masak && m === handItem.cook && props.kitchen) { const p = performance.now() / 260; m.position.copy(charG.worldToLocal(props.kitchen.localToWorld(new THREE.Vector3(-.02 + Math.cos(p) * .04, 1.13, -.12 + Math.sin(p) * .04)))); m.rotation.set(0, 0, .35); }
      else { m.position.copy(charG.worldToLocal(tangan.clone())); m.rotation.set(dekat * .9, 0, 0); }
    }
  }
  // gerakan tubuh (emote): lengan diarahkan relatif terhadap arah hadap
  function poseGaya(a, nama, badan) {
    return () => {
      const f = badan.rotation.y, maju = new THREE.Vector3(-Math.sin(f), 0, -Math.cos(f)), kanan = new THREE.Vector3(Math.cos(f), 0, -Math.sin(f)), w = Math.sin(performance.now() / 130);
      a.group.updateMatrixWorld(true);
      const titik = n => a.group.getObjectByName('Bip01_' + n)?.getWorldPosition(new THREE.Vector3());
      const lengan = (s, siku, tangan) => {   // siku & tangan = [samping, maju, naik] dari bahu
        const k = s === 'R_' ? 1 : -1, b = titik(s + 'UpperArm'); if (!b) return;
        const ke = (o, [x, z, y]) => o.clone().addScaledVector(kanan, x * k).addScaledVector(maju, z).add(new THREE.Vector3(0, y, 0));
        Human.aim(a, s + 'UpperArm', s + 'Forearm', ke(b, siku)); a.group.updateMatrixWorld(true);
        Human.aim(a, s + 'Forearm', s + 'Hand', ke(b, tangan));
      };
      if (nama === 'hormat') lengan('R_', [.3, .1, 0], [.02, .14, .24]);
      else if (nama === 'hore') { lengan('R_', [.18, 0, .25], [.24, .03, .55 + w * .05]); lengan('L_', [.18, 0, .25], [.24, .03, .55 + w * .05]); }
      else if (nama === 'hati') { lengan('R_', [.3, .03, .12], [-.12, .08, .42]); lengan('L_', [.3, .03, .12], [-.12, .08, .42]); }
      else if (nama === 'tepuk') { const g = Math.abs(w) * .09; lengan('R_', [.08, .12, -.24], [-.15 + g, .34, -.08]); lengan('L_', [.08, .12, -.24], [-.15 + g, .34, -.08]); }
      else if (nama === 'peace') lengan('R_', [.2, .14, -.14], [.14, .16, .2]);
      else if (nama === 'pikir') { lengan('R_', [.06, .14, -.22], [-.14, .17, .06]); lengan('L_', [.06, .12, -.24], [-.2, .22, -.2]); }
      else if (nama === 'silang') { lengan('R_', [.08, .08, -.24], [-.3, .2, -.14]); lengan('L_', [.08, .08, -.24], [-.3, .24, -.18]); }
      else if (nama === 'pinggang') { lengan('R_', [.24, -.08, -.18], [-.02, .02, -.34]); lengan('L_', [.24, -.08, -.18], [-.02, .02, -.34]); }
      else if (nama === 'mohon') { lengan('R_', [.04, .12, -.24], [-.16, .3, -.04]); lengan('L_', [.04, .12, -.24], [-.16, .3, -.04]); }
      else if (nama === 'angkat') { lengan('R_', [.14, .06, -.22], [.34, .16, -.1]); lengan('L_', [.14, .06, -.22], [.34, .16, -.1]); }
      else if (nama === 'kuat') { lengan('R_', [.3, 0, 0], [.2, .02, .24 + w * .02]); lengan('L_', [.3, 0, 0], [.2, .02, .24 + w * .02]); }
      else if (nama === 'tepokjidat') lengan('R_', [.14, .2, -.04], [-.14, .16, .2]);
      else if (nama === 'dada') lengan('R_', [.1, .08, -.22], [-.16, .18, -.08]);
      else if (nama === 'terbang') { lengan('R_', [.3, 0, -.02], [.55, 0, -.02 + w * .08]); lengan('L_', [.3, 0, -.02], [.55, 0, -.02 - w * .08]); }
      else if (nama === 'dab') { lengan('R_', [.24, .12, .1], [.44, .14, .28]); lengan('L_', [.06, .24, .02], [-.34, .26, .14]); }
      else if (nama === 'jempol' || nama === 'tunjuk') lengan('R_', [.05, .22, -.16], [.02, .5, nama === 'jempol' ? -.02 : -.1]);
      else if (nama === 'cuci') { lengan('R_', [.02, .14, -.26], [-.14 + w * .04, .36, -.3]); lengan('L_', [.02, .14, -.26], [-.14 - w * .04, .36, -.3]); }
      else if (nama === 'sikat') lengan('R_', [.12, .14, -.2], [-.12 + w * .03, .16, .07]);
      else if (nama === 'elusKucing') lengan('R_', [.02, .25, -.3], [0, .5, -.55 + w * .03]);
    };
  }
  function gaya(nama, detik = 4) { if (!charG) return; if (nama !== 'cuci' && nama !== 'sikat' && resting()) getUp(); const pa = playerRig?.actor; if (pa && pa.pose === gayaPose) pa.pose = null;   // gerakan baru mengganti yang lama
    gayaAktif = { nama, sampai: performance.now() + detik * 1000 }; }
  // Kakak meniru gerakanmu
  function gayaKakak(nama, detik = 4) { if (!tutorRig?.actor) return; const a = tutorRig.actor; job = null; selesaiBareng(); bareng = { act: 'gaya', t: 0, detik, nama }; }
  function hadap(x, z) { if (charG) charG.rotation.y = heading(x - charG.position.x, z - charG.position.z); }
  function bangku(x, y, z, yaw) { if (!charG) return; getUp(); job = null; walkTarget = null; seated = false; bangkuAt = { x, y, z, yaw }; state = 'bangku'; }
  // berenang: posisi dan kemiringan badan diatur halaman.js lewat objek yang sama
  let renangAt = null;
  function renang(o) { if (!charG) return; getUp(); job = null; walkTarget = null; seated = false; renangAt = o; state = 'renang'; }
  function selesaiRenang(pos) { renangAt = null; if (!charG) return; charG.rotation.set(0, 0, 0); charG.rotation.order = 'XYZ'; if (pos) charG.position.set(pos.x, 0, pos.z); else charG.position.y = 0; if (playerRig?.actor) playerRig.actor.pose = null; if (state === 'renang') state = 'stand'; }
  // kolam bukan tempat jalan kaki: kamu dan Kakak didorong ke tepinya
  function jauhi(x1, x2, z1, z2) {
    for (const o of [state === 'renang' ? null : charG, bareng?.act === 'di' && bareng.o && !bareng.o.ikut ? null : tutorRig?.root]) {
      if (!o) continue; const p = o.position; if (p.x <= x1 || p.x >= x2 || p.z <= z1 || p.z >= z2) continue;
      const d = [p.x - x1, x2 - p.x, p.z - z1, z2 - p.z], m = Math.min(...d), i = d.indexOf(m);
      if (i === 0) p.x = x1; else if (i === 1) p.x = x2; else if (i === 2) p.z = z1; else p.z = z2;
    }
  }
  function sembunyiPemain(v) { if (charG) charG.visible = !v; }
  function geserBangku(x, y, z, yaw) { if (state === 'bangku') bangkuAt = { x, y, z, yaw }; }
  // Kakak di luar rumah: ikut di samping, duduk di titik tertentu, disembunyikan, atau dilepas (null)
  function kakakDi(o) {
    if (!tutorRig) return;
    if (!o) { if (bareng?.act === 'di') { bareng = null; tutorRig.duduk = false; tutorRig.root.position.y = 0; } tutorRig.root.visible = true; return; }
    selesaiBareng(); dini = null; antar = null; bareng = { act: 'di', t: 0, o };
  }
  // pindah ke area lain (teras) beserta batas jalannya; mengembalikan batas lama
  function pindah(batas, pos, arahBadan) {
    const lama = { minX: ROOM.minX, maxX: ROOM.maxX, minZ: ROOM.minZ, maxZ: ROOM.maxZ };
    getUp(); job = null; walkTarget = null; doorJob = null; bareng = null; dini = null; antar = null; state = 'stand';
    Object.assign(ROOM, batas); charG.position.set(pos.x, 0, pos.z); charG.rotation.set(0, arahBadan, 0); if (batas.minX < -20) { yaw = 0; pitch = .3; dist = 9; sway.yaw = sway.pitch = 0; } lastAt.x = pos.x; lastAt.z = pos.z; _curCam.set(pos.x + 2, 3, pos.z + 5); _curLook.set(pos.x, 1, pos.z);
    if (tutorRig) { tutorRig.root.position.set(pos.x + .9, 0, pos.z + .4); tutorRig.root.rotation.set(0, 0, 0); tutorRig.duduk = false; if (tutorRig.remote) tutorRig.remote.visible = false; }
    return lama;
  }
  function driveHumans(dt, t) {
    const a = playerRig?.actor;
    if (a) {
      if (state === 'phone') { if (handPhone) handPhone.visible = false; if (!hpPose || a.pose !== hpPose) a.pose = hpPose = poseHp(a); }
      else { if (hp) hp.visible = false; if (hpPose && a.pose === hpPose) a.pose = null; }
      if (a.hand) genggam(a);
      if (gayaAktif) { if (performance.now() > gayaAktif.sampai || state === 'walk' || state === 'move') { if (a.pose === gayaPose) a.pose = null; gayaAktif = null; } else if (a.pose !== gayaPose) a.pose = gayaPose = poseGaya(a, gayaAktif.nama, charG); }
    }
    if (a && dt > 0) {
      const v = Math.hypot(charG.position.x - lastAt.x, charG.position.z - lastAt.z) / dt;
      speedNow += ((v > 12 ? 0 : v) - speedNow) * Math.min(1, dt * 12);
      lastAt.x = charG.position.x; lastAt.z = charG.position.z;
      let anim = 'idle', rate = 1;
      if (state === 'renang') { anim = renangAt?.anim || (renangAt?.tilt < -.5 ? 'walk' : 'idle'); rate = renangAt?.rate || (anim === 'walk' ? 1.6 : 1); } else
      if ((state === 'walk' || state === 'move') && speedNow > 0.15) { anim = speedNow > 2.8 ? 'run' : 'walk'; rate = speedNow; }
      else if (state === 'use' && job) anim = ['coffee', 'eat', 'water', 'fridge', 'mie'].includes(job.kind) ? 'drink' : job.kind === 'stretch' ? 'stretch' : job.kind === 'sleep' ? 'yawn' : 'talk';
      else if (state === 'watch' || state === 'bangku' || state === 'meja' || state === 'spin' || (seated && state !== 'stretch' && state !== 'wave' && state !== 'dance')) anim = 'sit';
      else if (state === 'stretch') anim = 'stretch';
      else if (state === 'wave') anim = 'wave';
      else if (state === 'dance' || state === 'guitar') anim = 'talk';
      else if (state === 'sleep' || state === 'lie') rate = 0.25;
      else if (mood.tired && Math.floor(t / 9) % 3 === 2) anim = 'yawn';
      a.play(anim, rate);
      if (a.group.parent !== charG) charG.add(a.group);
      // Di sofa badan tidak perlu diturunkan seperti rig lama
      a.group.position.x = 0; a.group.position.z = 0;
    }
    driveDini(dt); driveGuest(dt); feet(dt);
    window.Rumah?.tick(dt, t, { charG, state, kind: job?.kind, jobT: job?.t || 0, actor: a, props });
  }
  // Kak Dini berjalan dari pintu, mendatangi pemain, lalu bicara
  function diniVisit(done, { stay = false } = {}) {
    if (!tutorRig || !charG || tamu || P.roomLocked) { done?.(); return; }
    const root = tutorRig.root;
    root.visible = true;
    const side = charG.position.x > 0 ? -1 : 1, goal = { x: Math.max(-3.6, Math.min(5.6, charG.position.x + side * 1.15)), z: Math.max(-1.2, Math.min(3.8, charG.position.z + 0.75)) };
    dini = { phase: 'go', goal, t: 0, done, stay };
  }
  function openDoorTemp() { doorTarget = 1.28; setTimeout(() => { doorTarget = 0; }, 1800); if (typeof beep === 'function') beep('door'); }
  function diniLeave() { if (dini) dini = props.sofa?.visible ? null : { phase: 'back', goal: { x: TUTOR_POS.x, z: TUTOR_POS.z }, t: 0 }; }
  // tidak dipanggil: Kakak duduk di sofa menonton TV sambil memegang remote
  function santai(dt, actor, sofa) {
    const root = tutorRig.root;
    if (window.Rumah?.sedangMakan() && props.makan) {
      const ry = props.makan.rotation.y, gx = props.makan.position.x + .8 * Math.cos(ry), gz = props.makan.position.z - .8 * Math.sin(ry), dx = gx - root.position.x, dz = gz - root.position.z, d = Math.hypot(dx, dz);
      tutorRig.duduk = false; if (tutorRig.remote) tutorRig.remote.visible = false;
      if (d > .75) { root.position.y = 0; dekati(root, actor, gx, gz, dt, 2.4); return; }
      if (d > .1) { const step = Math.min(d, 2.4 * dt); root.position.set(root.position.x + dx / d * step, 0, root.position.z + dz / d * step); turnObj(root, heading(dx, dz), 12, dt); actor?.play('walk', 2.4); return; }
      root.position.set(gx, -.09, gz); turnObj(root, Math.PI / 2 + ry, 10, dt); actor?.play('sit'); tutorRig.duduk = true; return;
    }
    if (!sofa) { tutorRig.duduk = false; actor?.play('idle'); return; }
    const gx = sofa.x + .48, gz = sofa.z - .2, dx = gx - root.position.x, dz = gz - root.position.z, d = Math.hypot(dx, dz);
    if (d > .75) { tutorRig.duduk = false; root.position.y = 0; dekati(root, actor, gx, gz, dt, 1.3); return; }
    if (d > .1) { tutorRig.duduk = false; root.position.y = 0; const step = Math.min(d, 1.3 * dt); root.position.x += dx / d * step; root.position.z += dz / d * step; turnObj(root, heading(dx, dz), 12, dt); actor?.play('walk', 1.3); return; }
    if (!tutorRig.duduk) {
      tutorRig.duduk = true; ensureDev().tv = true; syncDevices();
      if (actor?.hand && !tutorRig.remote) { const r = new THREE.Mesh(new THREE.BoxGeometry(.045, .17, .025), new THREE.MeshStandardMaterial({ color: 0x111827, roughness: .4 })); root.add(r); tutorRig.remote = r; }
    }
    root.position.set(gx, -.02, gz); turnObj(root, 0, 10, dt); actor?.play('sit');
    if (tutorRig.remote && actor?.hand) { actor.group.updateMatrixWorld(true); const h = actor.hand.getWorldPosition(new THREE.Vector3()); h.y += .035; tutorRig.remote.position.copy(root.worldToLocal(h)); tutorRig.remote.rotation.set(-Math.PI / 2, 0, 0); tutorRig.remote.visible = true; }
  }
  let bareng = null, antar = null;
  // saat kamu tidur di kasur, Kakak tidur di sofa dengan selimutnya sendiri
  let selimutSofa = null;
  function tidurDiSofa(dt, actor, sofa) {
    const root = tutorRig.root, jam = (P.minutes || 0) % 1440;
    const mau = !!sofa && !dini && !(state === 'lie' && restSpot === 'sofa') && (state === 'sleep' || state === 'lie' && restSpot === 'bed' && (jam >= 1260 || jam < 300));
    if (!mau) {
      if (tutorRig.lelapSofa) { tutorRig.lelapSofa = false; root.quaternion.identity(); root.position.set(sofa ? sofa.x + .48 : 4, 0, sofa ? sofa.z - .9 : .4); }
      if (selimutSofa) selimutSofa.visible = false;
      return false;
    }
    if (tutorRig.remote) tutorRig.remote.visible = false; tutorRig.duduk = false;
    if (!tutorRig.lelapSofa) { root.position.y = 0; if (!dekati(root, actor, sofa.x, sofa.z - .85, dt, 1.6)) return true; tutorRig.lelapSofa = true; }
    root.position.set(sofa.x + .88, .74, sofa.z - .06); rebah(-1, 0, root, .1); actor?.play('idle', .2); actor?.emote?.('cium', .5);
    if (!selimutSofa) { selimutSofa = new THREE.Mesh(new THREE.BoxGeometry(1.15, .08, .62), new THREE.MeshStandardMaterial({ color: 0x7c3aed, roughness: .95 })); selimutSofa.raycast = () => {}; scene.add(selimutSofa); }
    selimutSofa.visible = true; selimutSofa.position.set(sofa.x - .18, .93, sofa.z - .08);
    if (tutorRig.badge) tutorRig.badge.position.y = 0;
    return true;
  }
  function adeganKakak(act, detik = 5) {
    if (!tutorRig || !charG) return;
    if (seated) getUp();
    job = null; walkTarget = null; antar = null; if (!resting()) state = 'stand';
    selesaiBareng(); tutorRig.duduk = false; dini = null; bareng = { act, t: 0, detik };
  }
  function kakakKe(x, z, done) { selesaiBareng(); dini = null; antar = { x, z, done }; }
  function antarKakak(nama, done) { const p = props[nama]?.position; if (!p) return done?.(); bareng = null; dini = null; antar = { x: p.x - .75, z: p.z, done, balik: false }; }
  let lelap = null;
  // tidur berdampingan: berpakaian lengkap, lampu mati, bangun pagi
  function tidurBareng(pagi) {
    if (!tutorRig || !charG || !props.bed) return;
    if (resting() || seated) getUp();
    job = null; walkTarget = null; dini = null; antar = null; bareng = null; state = 'stand';
    charG.position.set(SPOTS.sleep.stand[0], 0, SPOTS.sleep.stand[1]);
    lelap = { t: 0, tahap: 0, pagi };
  }
  function mainkanLelap(dt, actor) {
    const root = tutorRig.root, bx = props.bed.position.x, bz = props.bed.position.z;
    lelap.t += dt; tutorRig.duduk = false; if (tutorRig.remote) tutorRig.remote.visible = false;
    if (lelap.tahap === 0) {   // Kakak datang, peluk dan cium selamat malam
      if (!dekati(root, actor, charG.position.x + .34, charG.position.z, dt, 2)) { lelap.t = 0; return; }
      turnObj(root, heading(-1, 0), 14, dt); turnObj(charG, heading(1, 0), 14, dt); actor?.play('idle');
      const a = lelap.t < 2.6 ? 'peluk' : 'kecup'; actor?.emote?.(a === 'kecup' ? 'cium' : 'senyum', .4); playerRig.actor?.emote?.(a === 'kecup' ? 'cium' : 'senyum', .4);
      gesture(actor, charG.position, a); gesture(playerRig.actor, root.position, a);
      if (lelap.t > 4.2) { lelap.tahap = 1; lelap.t = 0; if (actor) actor.pose = null; if (playerRig.actor) playerRig.actor.pose = null; P.roomDev.light = false; syncDevices(); updateDayNight(); say(`${Kakak.pilih().nama}: Selamat tidur. Mimpi yang indah, ya.`); }
    } else {
      restSpot = 'bed'; state = 'lie'; charG.position.set(bx - .36, .745, bz + .62); rebah(0, -1);
      root.position.set(bx + .36, .745, bz + .62); rebah(0, -1, root); actor?.play('idle', .2);
      actor?.emote?.('cium', .4); playerRig.actor?.emote?.('cium', .4);   // mata terpejam
      if (Math.floor(lelap.t / 3) !== Math.floor((lelap.t - dt) / 3)) window.Suara?.napas(.6);
      if (lelap.t > 11) { const done = lelap.pagi; lelap = null; root.quaternion.identity(); root.position.set(bx + 1.9, 0, bz); P.roomDev.light = true; syncDevices(); getUp(); updateDayNight(); done?.(); }
    }
  }
  function selesaiBareng() { if (bareng?.dus) bareng.dus.parent?.remove(bareng.dus); if (tutorRig && bareng?.act === 'paket') tutorRig.root.visible = true; bareng = null; if (playerRig?.actor) playerRig.actor.pose = null; const a = tutorRig?.actor; if (a) { a.pose = null; a.crouch = false; } }
  function bangun(done) {
    if (!charG) return;
    getUp(); job = null; walkTarget = null; dini = null; diniGreeted = true;
    restSpot = 'bed'; state = 'lie'; seated = false; stateT = 0;
    const lanjut = () => { getUp(); state = 'stretch'; stateT = 0; window.Suara?.lega(); setTimeout(() => { state = 'stand'; tutorRig?.root.position.set(SPOTS.sleep.stand[0] + 2.2, 0, SPOTS.sleep.stand[1]); diniVisit(done, { stay: true }); setTimeout(diniLeave, 30000); }, 1600); };
    setTimeout(() => (window.Mulai ? window.Mulai.urutanBangun() : Promise.resolve()).then(lanjut, lanjut), 900);
  }
  const kasurTepi = () => ({ x: (props.bed?.position.x ?? -3.45) + .74, y: .17, z: (props.bed?.position.z ?? 2) , yaw: -Math.PI / 2 });
  const blokAktif = () => BLOCKS.filter(b => !b[4] || props[b[4]]?.visible);
  const lewat = (root, x, z) => window.Jalur && root.position.x > -10 ? Jalur.titik(root, x, z, blokAktif()) : { x, z };
  // langkah Kakak menuju titik; true bila sudah sampai
  function dekati(root, actor, x, z, dt, v = 1.6) {
    const dx = x - root.position.x, dz = z - root.position.z, d = Math.hypot(dx, dz);
    if (d < .06) return true;
    const w = lewat(root, x, z), ax = w.x - root.position.x, az = w.z - root.position.z, ad = Math.hypot(ax, az) || 1, s = Math.min(d > .7 ? ad : d, v * dt);
    root.position.x += ax / ad * s; root.position.z += az / ad * s; turnObj(root, heading(ax, az), 12, dt); actor?.play('walk', v); return false;
  }
  // kepala saling menyesuaikan: yang tinggi menunduk, yang pendek mendongak
  function selaraskan(a, b) {
    for (const [ini, itu] of [[a, b], [b, a]]) {
      const h = ini?.group.getObjectByName('Bip01_Head'), o = itu?.group.getObjectByName('Bip01_Head'), n = ini?.group.getObjectByName('Bip01_Neck'); if (!h || !o || !n) continue;
      ini.group.updateMatrixWorld(true);
      const leher = n.getWorldPosition(new THREE.Vector3()), tuju = o.getWorldPosition(new THREE.Vector3()), datar = tuju.clone().sub(leher).setY(0).normalize();
      const beda = Math.max(-.22, Math.min(.22, tuju.y - h.getWorldPosition(new THREE.Vector3()).y));
      Human.aim(ini, 'Neck', 'Head', leher.add(new THREE.Vector3(datar.x * (.05 - beda * .12), .11 + beda * .2, datar.z * (.05 - beda * .12))), .7);
    }
  }
  const denganKepala = (a, b) => { if (!a) return; const asal = a.pose; a.pose = dt => { asal?.(dt); selaraskan(a, b); }; };
  const JARAK = { balasElus: .55, peluk: .34, kecup: .3, elus: .55, pukul: .5, suapi: .62, ngobrol: .95, pijat: .72 };
  // kalau kamu sedang duduk atau rebahan, Kakak ikut duduk/rebah di sampingmu
  function diTempat(dt, actor) {
    const root = tutorRig.root, a = bareng.act, mesra = a === 'peluk' || a === 'kecup';
    const kepala = o => o.getWorldPosition ? o : o;
    const kasur = state === 'lie' && restSpot === 'bed', sofaRebah = state === 'lie' && restSpot === 'sofa';
    let tx, tz;
    if (kasur) { tx = charG.position.x + 1.55; tz = charG.position.z - .7; }
    else if (sofaRebah) { tx = charG.position.x - 1.25; tz = charG.position.z - .7; }
    else { tx = charG.position.x + (state === 'bangku' ? -.7 : .62); tz = charG.position.z - .55; }
    if (!bareng.sampai) { if (!dekati(root, actor, tx, tz, dt, 2.2)) return; bareng.sampai = true; }
    bareng.t += dt;
    const mood = a === 'kecup' ? 'cium' : 'senyum'; actor?.emote?.(a === 'pukul' ? 'kaget' : mood, .4); if (a === 'kecup') playerRig.actor?.emote?.('cium', .4);
    const lengan = (who, sisi, ke) => { if (!who) return; who.pose = () => { who.group.updateMatrixWorld(true); const b = who.group.getObjectByName('Bip01_' + sisi + 'UpperArm'); if (!b) return; const o = b.getWorldPosition(new THREE.Vector3()), t = typeof ke === 'function' ? ke() : ke; Human.aim(who, sisi + 'UpperArm', sisi + 'Forearm', o.clone().lerp(t, .55).add(new THREE.Vector3(0, .1, 0))); who.group.updateMatrixWorld(true); Human.aim(who, sisi + 'Forearm', sisi + 'Hand', t); }; };
    const tulang = (who, n) => () => who.group.getObjectByName('Bip01_' + n).getWorldPosition(new THREE.Vector3());
    if (kasur) {
      root.position.set(charG.position.x + .64, charG.position.y, charG.position.z); rebah(0, -1, root); actor?.play('idle', .2);
      if (a === 'balasElus') lengan(playerRig.actor, 'L_', tulang(actor, 'Head'));
      else if (a !== 'ngobrol' && a !== 'pukul') { lengan(actor, 'R_', a === 'elus' || a === 'suapi' ? tulang(playerRig.actor, 'Head') : tulang(playerRig.actor, 'Spine1')); if (mesra) lengan(playerRig.actor, 'L_', tulang(actor, 'Spine1')); }
      if (a === 'kecup') root.position.x -= .22;
    } else if (sofaRebah) {
      root.position.set(tx + .35, 0, tz + .2); turnObj(root, heading(charG.position.x - 1.2 - root.position.x, charG.position.z - root.position.z), 14, dt); actor?.play('idle'); if (actor) actor.crouch = true;
      if (a === 'balasElus') lengan(playerRig.actor, 'R_', tulang(actor, 'Head')); else if (a !== 'ngobrol') lengan(actor, 'R_', tulang(playerRig.actor, 'Head'));
    } else {
      const sisi = charG.position.x + (state === 'bangku' ? -.66 : mesra || a === 'elus' || a === 'balasElus' ? .5 : .7);
      root.position.set(sisi, state === 'bangku' ? charG.position.y : -.02, charG.position.z + (state === 'bangku' ? 0 : -.08)); actor?.play('sit'); tutorRig.duduk = true;
      const ke = Math.sign(charG.position.x - sisi) || -1;   // arah dari Kakak ke pemain
      const putar = mesra ? .85 : .4;
      root.rotation.set(0, state === 'bangku' ? charG.rotation.y - ke * putar : -ke * putar, 0);
      charG.rotation.y = state === 'bangku' ? charG.rotation.y + ke * putar : ke * putar;
      if (a === 'balasElus') lengan(playerRig.actor, ke < 0 ? 'R_' : 'L_', tulang(actor, 'Head'));
      else if (a === 'elus' || a === 'suapi') lengan(actor, ke < 0 ? 'R_' : 'L_', tulang(playerRig.actor, 'Head'));
      else if (mesra) { lengan(actor, ke < 0 ? 'R_' : 'L_', tulang(playerRig.actor, 'Spine1')); lengan(playerRig.actor, ke < 0 ? 'L_' : 'R_', tulang(actor, 'Spine1')); }
      else if (a === 'ngobrol') actor?.play('sit');
    }
    if (mesra && !kasur) { if (!actor.pose?.kepala) { denganKepala(actor, playerRig.actor); if (actor.pose) actor.pose.kepala = true; } }
    if (bareng.t > bareng.detik) { if (kasur) root.position.set(charG.position.x + 1.55, 0, charG.position.z - .7); else if (!sofaRebah) root.position.set(tx, 0, tz - .3); else root.position.x -= .3; root.rotation.set(0, 0, 0); root.position.y = 0; tutorRig.duduk = false; selesaiBareng(); }
  }
  function mainkanBareng(dt, actor) {
    if (bareng.act === 'di') {
      const root = tutorRig.root, o = bareng.o; root.visible = !o.sembunyi; if (tutorRig.remote) tutorRig.remote.visible = false;
      if (o.sembunyi) return;
      if (o.ikut) { tutorRig.duduk = false; root.position.y = 0; const x = Math.min(ROOM.maxX, charG.position.x + .9), z = charG.position.z + .25; if (Math.hypot(x - root.position.x, z - root.position.z) > .55) dekati(root, actor, x, z, dt, 2.2); else actor?.play('idle'); return; }
      root.position.set(o.x, o.y, o.z); root.rotation.set(0, o.yaw + Math.PI, 0); tutorRig.duduk = o.anim === 'sit'; actor?.play(o.anim || 'idle'); return;
    }
    if (bareng.act === 'meja') {
      const root = tutorRig.root, m = mejaPos(), gx = m.x + .8, d = Math.hypot(gx - root.position.x, m.z - root.position.z); if (tutorRig.remote) tutorRig.remote.visible = false;
      if (d > .75) { root.position.y = 0; dekati(root, actor, gx, m.z, dt, 2.4); return; }
      root.position.set(gx - .2 * condongMeja, -.09, m.z); turnObj(root, Math.PI / 2, 14, dt); actor?.play('sit'); tutorRig.duduk = true; return;
    }
    if (bareng.act === 'paket') {
      const root = tutorRig.root; tutorRig.duduk = false; root.position.y = 0;
      if (bareng.tahap === 0) { if (dekati(root, actor, -3.3, -2.1, dt, 1.9)) { openDoorTemp(); bareng.tahap = 1; bareng.t = 0; } return; }
      if (bareng.tahap === 1) {   // keluar sebentar lewat pintu depan
        bareng.t += dt; root.visible = bareng.t < .6;
        if (bareng.t > 3) {
          openDoorTemp(); root.visible = true; bareng.tahap = 2;
          const dus = new THREE.Group(); dus.add(box(.34, .24, .28, mat(0xb9854f, { rough: .9 }), 0, 0, 0), box(.35, .012, .07, mat(0xe8d9a8), 0, .122, 0)); scene.add(dus); bareng.dus = dus;
          if (actor) actor.pose = () => { actor.group.updateMatrixWorld(true); const f = new THREE.Vector3(-Math.sin(root.rotation.y), 0, -Math.cos(root.rotation.y)), k = new THREE.Vector3(-f.z, 0, f.x), o = root.position; for (const [sisi, sg] of [['R_', 1], ['L_', -1]]) { Human.aim(actor, sisi + 'UpperArm', sisi + 'Forearm', o.clone().addScaledVector(k, .24 * sg).addScaledVector(f, .08).setY(.98)); Human.aim(actor, sisi + 'Forearm', sisi + 'Hand', o.clone().addScaledVector(k, .17 * sg).addScaledVector(f, .42).setY(1.06)); } };
        }
        return;
      }
      const tx = charG.position.x + .75, tz = charG.position.z + .2, sampai = dekati(root, actor, tx, tz, dt, 1.7);
      bareng.dus.position.set(root.position.x - Math.sin(root.rotation.y) * .4, 1.08, root.position.z - Math.cos(root.rotation.y) * .4); bareng.dus.rotation.y = root.rotation.y;
      if (sampai) { turnObj(root, heading(charG.position.x - root.position.x, charG.position.z - root.position.z), 10, dt); actor?.play('idle'); if ((bareng.t += dt) > 4) { const done = bareng.done; selesaiBareng(); done?.(); } }
      return;
    }
    if (bareng.act === 'kerja') {
      const root = tutorRig.root, gx = CHAIR.x, gz = CHAIR.z + .02; tutorRig.duduk = false;
      if (Math.hypot(gx - root.position.x, gz - root.position.z) > .7 && !bareng.duduk) { root.position.y = 0; dekati(root, actor, gx, -.7, dt, 1.8); if (Math.hypot(gx - root.position.x, -.7 - root.position.z) < .12) bareng.duduk = true; return; }
      bareng.duduk = true; root.position.set(gx, -.02, gz); turnObj(root, 0, 14, dt); actor?.play('sit'); tutorRig.duduk = true; bareng.t += dt;
      if (actor && !actor.pose) actor.pose = () => { actor.group.updateMatrixWorld(true); const w = performance.now() / 90; for (const [sisi, sg] of [['R_', 1], ['L_', -1]]) { Human.aim(actor, sisi + 'UpperArm', sisi + 'Forearm', new THREE.Vector3(gx + .22 * sg, .98, gz - .12)); Human.aim(actor, sisi + 'Forearm', sisi + 'Hand', new THREE.Vector3(gx + .1 * sg, 1.04 + Math.sin(w + sg * 2) * .025, gz - .5)); } };
      if (Math.floor(bareng.t * 4) !== Math.floor((bareng.t - dt) * 4) && Math.random() < .6) window.Suara?.klik();
      if (bareng.t > 18) { const done = bareng.done; selesaiBareng(); tutorRig.duduk = false; root.position.set(gx, 0, -.7); done?.(); }
      return;
    }
    if (bareng.act === 'gaya') {
      const root = tutorRig.root; tutorRig.duduk = false; root.position.y = 0; turnObj(root, heading(charG.position.x - root.position.x, charG.position.z - root.position.z), 10, dt); actor?.play('idle'); actor?.emote?.('senyum', .4);
      if (actor) { if (!bareng.pose) bareng.pose = poseGaya(actor, bareng.nama, root); actor.pose = bareng.pose; }
      if ((bareng.t += dt) > bareng.detik) selesaiBareng(); return;
    }
    if (resting() && state !== 'meja' && bareng.act !== 'pijat') return diTempat(dt, tutorRig.actor);
    const root = tutorRig.root, f = charG.rotation.y, gap = JARAK[bareng.act] || .8;
    root.position.y = 0; tutorRig.duduk = false; if (tutorRig.remote) tutorRig.remote.visible = false;
    let tx = charG.position.x - Math.sin(f) * gap, tz = charG.position.z - Math.cos(f) * gap, kaki = null;
    if (bareng.act === 'pijat') {
      if (state === 'lie' && restSpot === 'bed') { kaki = new THREE.Vector3(charG.position.x, .66, charG.position.z - .1); tx = kaki.x; tz = kaki.z + .62; }
      else if (state === 'lie') { kaki = new THREE.Vector3(charG.position.x - .15, .66, charG.position.z); tx = kaki.x; tz = kaki.z - .78; }
      else if (state === 'watch') { tx = charG.position.x; tz = charG.position.z - .85; kaki = new THREE.Vector3(charG.position.x, .16, charG.position.z - .42); }
    }
    if (!dekati(root, actor, tx, tz, dt, 2.2)) return;
    bareng.t += dt;
    const dx = (kaki || charG.position).x - root.position.x, dz = (kaki || charG.position).z - root.position.z, a = bareng.act;
    turnObj(root, heading(dx, dz), 14, dt);
    if (state === 'stand' && !seated) turnObj(charG, heading(-dx, -dz), 10, dt);
    actor?.play(a === 'ngobrol' ? 'talk' : 'idle');
    if (a === 'pijat') {
      if (actor) { actor.crouch = !kaki || kaki.y < .4; actor.pose = () => { const fw = new THREE.Vector3(dx, 0, dz).normalize(), s = new THREE.Vector3(fw.z, 0, -fw.x), o = actor.group.getWorldPosition(new THREE.Vector3()), w = Math.sin(performance.now() / 180) * .05;
        const y = kaki?.y ?? .22; for (const [sisi, k] of [['L_', 1], ['R_', -1]]) { Human.aim(actor, sisi + 'UpperArm', sisi + 'Forearm', o.clone().addScaledVector(fw, .25).addScaledVector(s, .16 * k).setY(y + .33)); Human.aim(actor, sisi + 'Forearm', sisi + 'Hand', o.clone().addScaledVector(fw, .5 + w * k).addScaledVector(s, .12 * k).setY(y + w * k)); } }; }
    } else if (a === 'balasElus') { actor?.emote?.('senyum', .4); gesture(playerRig.actor, root.position, 'elus');
    } else if (a === 'pukul') {
      if (bareng.t < .7) gesture(playerRig.actor, root.position, 'suapi'); else { gesture(playerRig.actor, root.position, null); actor?.emote?.('kaget', .5); }
    } else if (a !== 'ngobrol') {
      const duaArah = a === 'peluk' || a === 'kecup', mood = a === 'kecup' ? 'cium' : 'senyum';
      actor?.emote?.(mood, .4); if (a === 'kecup') playerRig.actor?.emote?.(mood, .4);
      gesture(actor, charG.position, duaArah || a === 'suapi' || a === 'elus' ? a : null);
      if (duaArah) { gesture(playerRig.actor, root.position, a); denganKepala(actor, playerRig.actor); denganKepala(playerRig.actor, actor); }
    } else actor?.emote?.('senyum', .4);
    if (bareng.t > bareng.detik) { root.position.addScaledVector(new THREE.Vector3(-dx, 0, -dz).normalize(), .4); selesaiBareng(); }
  }
  function driveDini(dt) {
    const actor = tutorRig?.actor;
    if (!tutorRig) return;
    tutorRig.root.visible = !(tamu || P.roomLocked);   // memberi ruang saat berdua
    if (!diniGreeted && actor && active && !window.tunggu?.()) {
      diniGreeted = true;
      if (P.named && !$('#creator') && !$('#tutCard') && !$('#storyOverlay')) diniVisit(() => say(`${Kakak.pilih().nama}: ${Kakak.sapa(P.name)}`));
    }
    if (window.Usil?.frame(dt, { tutor: tutorRig.root, tutorActor: actor, player: charG })) return;
    if (lelap) { mainkanLelap(dt, actor); window.Balon?.tick(tutorRig); return; }
    if (bareng) { mainkanBareng(dt, actor); window.Balon?.tick(tutorRig); return; }
    if (window.Kamar3?.diTeras()) { const root = tutorRig.root; tutorRig.duduk = false; root.position.y = 0; const x = charG.position.x + .95, z = charG.position.z + .35; if (dekati(root, actor, x, z, dt, 1.6)) { turnObj(root, heading(charG.position.x - x, charG.position.z - z), 6, dt); actor?.play('idle'); } window.Balon?.tick(tutorRig); return; }
    if (antar) {
      tutorRig.duduk = false; tutorRig.root.position.y = 0; if (tutorRig.remote) tutorRig.remote.visible = false;
      if (dekati(tutorRig.root, actor, antar.x, antar.z, dt, 1.8)) { actor?.play('talk'); if ((antar.t = (antar.t || 0) + dt) > 1.4) { const d = antar.done; antar = null; d?.(); } }
      window.Balon?.tick(tutorRig); return;
    }
    const sofa = props.sofa?.visible ? props.sofa.position : null;
    if (tidurDiSofa(dt, actor, sofa)) { window.Balon?.tick(tutorRig); return; }
    if (tutorRig.badge) tutorRig.badge.position.y = !dini && tutorRig.duduk ? 1.72 : 2.08;
    SPOTS.tutor.stand = [tutorRig.root.position.x - .75, tutorRig.root.position.z]; SPOTS.tutor.look = [tutorRig.root.position.x, tutorRig.root.position.z];
    if (!dini) santai(dt, actor, sofa); else { tutorRig.duduk = false; if (tutorRig.remote) tutorRig.remote.visible = false; }
    window.Balon?.tick(tutorRig);
    if (!dini) return;
    const root = tutorRig.root; dini.t += dt; root.position.y = 0;
    if (dini.phase === 'go' || dini.phase === 'back') {
      const dx = dini.goal.x - root.position.x, dz = dini.goal.z - root.position.z, d = Math.hypot(dx, dz);
      if (d > 0.12 && dini.t < 9) {
        dekati(root, actor, dini.goal.x, dini.goal.z, dt, 1.5);
      } else {
        root.position.set(dini.goal.x, 0, dini.goal.z);
        if (dini.phase === 'back') { dini = null; return; }
        dini.phase = 'talk'; dini.t = 0; dini.done?.();
      }
    } else {
      turnObj(root, heading(charG.position.x - root.position.x, charG.position.z - root.position.z), 8, dt);
      if (state === 'stand' && !seated) turnObj(charG, heading(root.position.x - charG.position.x, root.position.z - charG.position.z), 6, dt);
      const speaking = window.speechSynthesis?.speaking;
      actor?.play(dini.t < 1.6 ? 'wave' : speaking || dini.t < 6 ? 'talk' : 'idle');
      if (!dini.stay && dini.t > 9 && !speaking) diniLeave();
    }
  }
  /* Duduk di kursi, kamera masuk ke layar, lalu komputer terbuka */
  function toLaptop(cb) {
    if (!charG || !active) return cb();
    if (!seated) perform('laptop');
    let waited = 0;
    const wait = setInterval(() => {
      waited += 100;
      if (!seated && waited < 6000 && active) return;
      clearInterval(wait);
      if (!seated) { getUp(); job = null; walkTarget = null; seated = true; state = 'sit'; }
      state = 'type'; stateT = 0;
      focusJob = { key: 'screen', t: 0, dur: 1.5 };
      setTimeout(cb, 1100);
    }, 100);
  }

  /* Tamu yang berjalan masuk (pacar), pelukan dan ciuman */
  let tamu = null, doorWant = false, stepAcc = 0, hurtAt = 0, guideG = null;
  function door(force) { doorWant = force ?? !doorWant; doorTarget = doorWant ? 1.28 : 0; return doorWant; }
  const doorOpen = () => doorWant;
  function guide(spot) {
    if (!scene || !charG) return false;
    if (!guideG) {
      guideG = new THREE.Group();
      const geo = new THREE.ConeGeometry(0.11, 0.24, 3), mat = new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.85, depthWrite: false });
      for (let i = 0; i < 16; i++) { const a = new THREE.Mesh(geo, mat); a.rotation.order = 'YXZ'; a.scale.z = 0.15; a.raycast = () => {}; guideG.add(a); }
      scene.add(guideG);
    }
    const to = spot && SPOTS[spot]?.stand;
    const dx = to ? to[0] - charG.position.x : 0, dz = to ? to[1] - charG.position.z : 0, d = Math.hypot(dx, dz);
    guideG.visible = !!to && d > 1.1 && !seated && state !== 'sleep';
    const t = performance.now() / 700;
    guideG.children.forEach((a, i) => {
      const at = 0.6 + i * 0.42 + (t % 1) * 0.42;
      a.visible = at < d - 0.3;
      a.position.set(charG.position.x + dx / (d || 1) * at, 0.03, charG.position.z + dz / (d || 1) * at);
      a.rotation.set(Math.PI / 2, Math.atan2(dx, dz), 0);
    });
    return guideG.visible;
  }
  let guestBusy = false;
  const guestId = () => tamu?.id || null;
  function guestLeave() { if (tamu) { Object.assign(tamu, { phase: 'back', t: 0 }); clearPose(); } }
  const clearPose = () => { if (tamu?.rig.actor) tamu.rig.actor.pose = null; if (playerRig?.actor) playerRig.actor.pose = null; if (spoon) spoon.visible = false; };
  function lock(on) { P.roomLocked = !!on; if (on) { door(false); diniLeave(); if (vis) disposeVisitor(); } if (typeof save === 'function') save(); }
  function wake() {
    state = 'stand'; seated = false; charG.position.set(-1.9, 0, 1.6); charG.rotation.set(0, 0, 0);
    if (!tamu) return;
    tamu.root.position.set(-1.2, 0, 2.1); tamu.root.rotation.set(0, 0, 0);
    Object.assign(tamu, { phase: 'act', action: 'ikut', t: 0 });
  }
  let spoon = null;
  async function guest(w, action, done) {
    if (!scene || !charG) return;
    if (guestBusy) return;
    if (action !== 'ikut') { getUp(); job = null; walkTarget = null; state = 'stand'; }
    diniGreeted = true; diniLeave(); clearPose();
    if (tamu?.id !== w.id) {
      guestBusy = true;
      if (tamu) scene.remove(tamu.root);
      const root = new THREE.Group(), rig = {};
      const badge = makeNameBadge(w.name); badge.sprite.position.set(0, 2.05, 0); root.add(badge.sprite);
      root.position.set(-3.9, 0, -1.85); scene.add(root);
      tamu = { id: w.id, root, rig, phase: 'go', t: 0 };
      await Human.attach(root, rig, w.look, { turn: Math.PI, style: () => w.style });
      tamu.fresh = true; guestBusy = false;
      door(true); window.Sfx?.door(true); setTimeout(() => door(false), 2200);
    }
    Object.assign(tamu, { phase: 'go', t: 0, action, done });
    tamu.root.rotation.order = 'YXZ';
    if (action !== 'ikut' && charG.position.distanceTo(new THREE.Vector3(0.6, 0, 0.9)) > 2.5) charG.position.set(0.6, 0, 0.9);
    focusJob = null;
  }
  const GAP = { kecup: 0.3, peluk: 0.34, elus: 0.55, suapi: 0.62, disuapi: 0.62, tidur: 0.8 };
  // gerakan lengan mengarah ke tubuh pasangan
  function gesture(who, other, kind) {
    if (!who) return;
    if (!kind) { who.pose = null; return; }
    who.pose = () => {
      const o = other.clone(), mine = who.group.getWorldPosition(new THREE.Vector3()), f = o.clone().sub(mine).setY(0).normalize(), s = new THREE.Vector3(f.z, 0, -f.x);
      if (kind === 'peluk' || kind === 'kecup') {
        for (const [side, k] of [['L_', 1], ['R_', -1]]) {
          Human.aim(who, side + 'UpperArm', side + 'Forearm', o.clone().addScaledVector(s, 0.34 * k).setY(1.22));
          Human.aim(who, side + 'Forearm', side + 'Hand', o.clone().addScaledVector(f, 0.12).setY(kind === 'kecup' ? 1.05 : 1.2));
        }
        if (kind === 'kecup') Human.aim(who, 'Spine1', 'Neck', o.clone().setY(1.75), 0.35);
      } else {
        const wave = Math.sin(performance.now() / 260) * (kind === 'elus' ? 0.07 : 0.03);
        const target = kind === 'elus' ? o.clone().addScaledVector(s, wave).setY(1.82) : o.clone().addScaledVector(f, -0.14).setY(1.5 + wave);
        Human.aim(who, 'R_UpperArm', 'R_Forearm', mine.clone().addScaledVector(f, 0.3).addScaledVector(s, -0.2).setY(kind === 'elus' ? 1.45 : 1.15));
        Human.aim(who, 'R_Forearm', 'R_Hand', target);
      }
    };
  }
  function food(actor) {
    if (!actor?.hand) return;
    if (!spoon) {
      spoon = new THREE.Group();
      spoon.add(new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.16, 8), new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.8, roughness: 0.3 })));
      const bite = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 8), new THREE.MeshStandardMaterial({ color: 0xf5b942 })); bite.position.y = 0.09; spoon.add(bite);
    }
    actor.hand.add(spoon); spoon.position.set(0.09, -0.02, 0.02); spoon.rotation.z = -1.4; spoon.visible = true;
  }
  function driveGuest(dt) {
    if (!tamu) return;
    const { root, rig } = tamu, actor = rig.actor; tamu.t += dt;
    const dx = charG.position.x - root.position.x, dz = charG.position.z - root.position.z, d = Math.hypot(dx, dz) || 0.001;
    const walkTo = (gap, speed = 1.5) => { const step = Math.min(Math.max(0, d - gap), speed * dt); root.position.x += dx / d * step; root.position.z += dz / d * step; resolveRoomPos(root.position, 0.28); actor?.play('walk', speed); };
    if (tamu.phase === 'go') {
      const gap = GAP[tamu.action] || 1.0;
      turnObj(root, heading(dx, dz), 10, dt);
      if (d > gap + 0.06 && tamu.t < 9) return walkTo(gap, 1.4);
      if (tamu.action !== 'ikut') { root.position.set(charG.position.x - dx / d * gap, 0, charG.position.z - dz / d * gap); }
      tamu.phase = 'act'; tamu.t = 0;
      if (tamu.action === 'tidur') { setState('sleep'); }
      tamu.done?.(); tamu.done = null;
      tamu.fresh = false;
      return;
    }
    if (tamu.phase === 'back') {
      const bx = -3.9 - root.position.x, bz = -1.85 - root.position.z, b = Math.hypot(bx, bz);
      if (b < 0.15 || tamu.t > 10) { door(false); scene.remove(root); tamu = null; return; }
      if (b < 1.4) door(true);
      root.position.x += bx / b * 1.4 * dt; root.position.z += bz / b * 1.4 * dt; turnObj(root, heading(bx, bz), 12, dt); actor?.play('walk', 1.4);
      return;
    }
    const act = tamu.action;
    if (act === 'tidur') {
      // berbaring berdampingan, berpakaian lengkap, hanya tidur
      charG.position.set(-3.86, 0.82, 2.25);
      root.position.set(-2.98, 0.82, 2.25); root.rotation.set(Math.PI / 2, Math.PI, 0);
      actor?.play('idle', 0.2);
      return;
    }
    if (act === 'ikut') {
      const sofa = (state === 'watch' || (seated && charG.position.x > 3));
      if (sofa) { root.position.set(charG.position.x - 0.62, charG.position.y, charG.position.z); root.rotation.y = charG.rotation.y; actor?.play('sit'); return; }
      root.position.y = 0;
      turnObj(root, heading(dx, dz), 8, dt);
      if (d > 1.3 || (tamu.walking && d > 0.95)) { tamu.walking = true; walkTo(0.95, d > 2.6 ? 2.8 : 1.5); }
      else { tamu.walking = false; actor?.play(window.speechSynthesis?.speaking ? 'talk' : 'idle'); }
      return;
    }
    // adegan berhadapan
    charG.rotation.y = heading(-dx, -dz);
    turnObj(root, heading(dx, dz), 10, dt);
    const both = act === 'peluk' || act === 'kecup';
    const mood = act === 'kecup' ? 'cium' : both || act === 'elus' || act === 'suapi' || act === 'disuapi' ? 'senyum' : null;
    if (mood) { actor?.emote?.(mood, .5); if (act === 'kecup') playerRig.actor?.emote?.(mood, .5); }
    if (act === 'ngobrol') actor?.play(tamu.t < 1.5 ? 'wave' : 'talk');
    else {
      actor?.play('idle');
      gesture(playerRig.actor, root.position, both || act === 'elus' || act === 'suapi' ? act : null);
      gesture(actor, charG.position, both || act === 'disuapi' ? act : null);
      if (act === 'suapi') food(playerRig.actor); if (act === 'disuapi') food(actor);
    }
    if (tamu.t > (act === 'ngobrol' ? 6 : 4.8)) {
      clearPose();
      root.position.addScaledVector(new THREE.Vector3(-dx / d, 0, -dz / d), Math.max(0, 0.95 - d));
      tamu.action = 'ikut'; tamu.t = 0;
    }
  }
  /* Dinding dan lantai khas Indonesia */
  let houseKey = 'kost', houseG = null;
  const painted = (w, h, draw, rx, ry) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'));
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.colorSpace = THREE.SRGBColorSpace; return t;
  };
  const skin = (m, map, rough = 0.85) => { if (!m) return; m.map = map; m.normalMap = m.bumpMap = m.roughnessMap = null; m.color.set(0xffffff); m.roughness = rough; m.metalness = 0.02; m.needsUpdate = true; };
  function applyHouse(kind) {
    if (kind === houseKey || !wallBackM || !floorM) return;
    if (houseG) { scene.remove(houseG); houseG = null; }
    houseKey = kind;
    if (kind === 'kost') { lastWallKey = lastFloorKey = null; return; }
    const wall = g => {
      if (kind === 'desa') { g.fillStyle = '#b08a55'; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 256; y += 16) for (let x = 0; x < 256; x += 16) { const h = (x + y) / 16 % 2; g.fillStyle = h ? '#c8a46c' : '#97713f'; g.fillRect(x + 1, y + 1, h ? 30 : 14, h ? 14 : 30); } }
      else if (kind === 'joglo') { g.fillStyle = '#5a3216'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#2c160a'; g.lineWidth = 10; g.strokeRect(5, 5, 246, 246); g.strokeRect(34, 34, 188, 188); g.strokeStyle = '#a86a2e'; g.lineWidth = 4; for (let k = 0; k < 8; k++) { g.save(); g.translate(128, 128); g.rotate(k * Math.PI / 4); g.beginPath(); g.ellipse(46, 0, 34, 13, 0, 0, 7); g.stroke(); g.restore(); } }
      else { g.fillStyle = '#f3ead7'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#c9a24b'; g.lineWidth = 5; g.strokeRect(30, 20, 196, 150); g.lineWidth = 2; g.strokeRect(42, 32, 172, 126); g.fillStyle = '#dcc9a1'; g.fillRect(0, 190, 256, 66); g.fillStyle = '#c9a24b'; g.fillRect(0, 186, 256, 6); }
    };
    const floor = g => {
      if (kind === 'desa') { for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = (x + y) % 2 ? '#9a5a3c' : '#d8c6a1'; g.fillRect(x * 64, y * 64, 62, 62); g.strokeStyle = (x + y) % 2 ? '#d8c6a1' : '#2f6b60'; g.lineWidth = 3; g.beginPath(); g.arc(x * 64 + 32, y * 64 + 32, 18, 0, 7); g.stroke(); } }
      else if (kind === 'joglo') { for (let y = 0; y < 256; y += 32) { g.fillStyle = y % 64 ? '#6b3f1f' : '#7a4a26'; g.fillRect(0, y, 256, 31); g.fillStyle = '#3f230f'; g.fillRect((y * 5) % 256, y, 3, 31); } }
      else { g.fillStyle = '#eceae4'; g.fillRect(0, 0, 256, 256); g.strokeStyle = 'rgba(120,120,130,.28)'; for (let i = 0; i < 14; i++) { g.lineWidth = 1 + i % 3; g.beginPath(); g.moveTo((i * 61) % 256, 0); g.bezierCurveTo((i * 97) % 256, 90, (i * 31) % 256, 170, (i * 143) % 256, 256); g.stroke(); } g.strokeStyle = '#c9a24b'; g.lineWidth = 3; g.strokeRect(0, 0, 256, 256); }
    };
    skin(wallBackM, painted(256, 256, wall, 7, 2)); skin(wallLeftM, painted(256, 256, wall, 5, 2));
    skin(floorM, painted(256, 256, floor, 5, 4), kind === 'gedongan' ? 0.18 : 0.8);
    if (groutG) groutG.visible = false;
    houseG = new THREE.Group();
    const m = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, ...o });
    const add = (geo, mat, x, y, z) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); o.castShadow = true; o.raycast = () => {}; houseG.add(o); return o; };
    if (kind === 'joglo') {
      for (const x of [-4.1, 6.0]) add(new THREE.BoxGeometry(0.24, 3.3, 0.24), m(0x4a2812), x, 1.65, 3.6);
      const gn = new THREE.Shape(); gn.moveTo(0, 1); gn.bezierCurveTo(0.2, 0.55, 0.55, 0.3, 0.42, -0.1); gn.lineTo(0.1, -0.35); gn.lineTo(-0.1, -0.35); gn.lineTo(-0.42, -0.1); gn.bezierCurveTo(-0.55, 0.3, -0.2, 0.55, 0, 1);
      const g2 = add(new THREE.ExtrudeGeometry(gn, { depth: 0.04, bevelEnabled: false }), m(0xc58a2c, { metalness: 0.5 }), -4.42, 1.8, 0.6); g2.rotation.y = Math.PI / 2;
    }
    if (kind === 'gedongan') {
      const gold = m(0xe3b84f, { metalness: 0.9, roughness: 0.25 });
      add(new THREE.CylinderGeometry(0.02, 0.02, 0.6, 8), gold, 0.8, 3.1, 0.6);
      add(new THREE.TorusGeometry(0.42, 0.03, 8, 32), gold, 0.8, 2.8, 0.6).rotation.x = Math.PI / 2;
      for (let i = 0; i < 10; i++) add(new THREE.OctahedronGeometry(0.07), m(0xffffff, { emissive: 0xfff3c4, emissiveIntensity: 0.9 }), 0.8 + Math.cos(i * 0.628) * 0.42, 2.66, 0.6 + Math.sin(i * 0.628) * 0.42);
    }
    if (kind === 'desa') {
      add(new THREE.BoxGeometry(2.4, 0.03, 1.6), m(0xb7a05e), 1.4, 0.02, 2.4);
      add(new THREE.CylinderGeometry(0.13, 0.16, 0.28, 12), m(0x1f7a4d, { metalness: 0.6 }), 0.8, 2.55, 0.6);
      add(new THREE.SphereGeometry(0.12, 12, 8), m(0xfff1b8, { emissive: 0xffb238, emissiveIntensity: 1.1 }), 0.8, 2.78, 0.6);
      add(new THREE.CylinderGeometry(0.01, 0.01, 0.55, 6), m(0x111111), 0.8, 3.15, 0.6);
    }
    scene.add(houseG);
  }
  function feet(dt) {
    if (state === 'move' || state === 'walk') {
      stepAcc += dt; const fast = speedNow > 2.8;
      if (speedNow > 0.3 && stepAcc > (fast ? 0.3 : 0.48)) { stepAcc = 0; window.Sfx?.step(fast); }
      // menabrak dinding atau perabot saat digerakkan sendiri
      const pushing = state === 'move' && (input.x || input.y || ['w', 'a', 's', 'd'].some(k => keys.has(k)));
      if (pushing && speedNow < 0.25 && pSprinting && Date.now() - hurtAt > 2500) { hurtAt = Date.now(); shakeAmt = 0.05; window.Sfx?.hurt(); say('Aduh! Kejedot.'); }
    }
  }

  function nearby() {
    if (!active || !charG || state === 'sleep' || state === 'use' || state === 'walk') return null;
    if (window.Pergi?.aktif() || window.Pergi?.sibuk() || window.Komplek?.aktif()) return null;
    if (resting()) return { key: 'up', label: 'Bangun / berdiri', act: 'standUp' };
    if (seated) return null;
    const lain = window.Kamar3?.dekat(charG.position); if (lain || window.Kamar3?.diTeras()) return lain;
    let best = null, bd = 1.15;
    for (const [k, label] of Object.entries(ITEMS)) {
      if (!props[k]?.visible) continue;
      const c = centerOf(k), d = Math.hypot(c.x - charG.position.x, c.z - charG.position.z) - 0.35;
      if (d < bd) { bd = d; best = { key: k, label: k === 'gamingchair' ? 'Putar kursi gaming' : 'Pakai ' + label, act: k === 'ac' ? 'ac' : 'item_' + k }; }
    }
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
    cam.aspect = w / h; cam.updateProjectionMatrix();
    if (pipeline) pipeline.resize(w, h);
    else renderer.setSize(w, h, false);
  }

  function bindInput(dom) {
    const pts = new Map(); let gap = 0;
    dom.onpointerdown = e => { pts.set(e.pointerId, [e.clientX, e.clientY]); dragging = true; dragMoved = false; gap = 0; px = e.clientX; py = e.clientY; dom.setPointerCapture(e.pointerId); };
    dom.onpointermove = e => {
      if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, [e.clientX, e.clientY]);
      if (pts.size === 2) {
        const [a, b] = [...pts.values()], g = Math.hypot(a[0] - b[0], a[1] - b[1]);
        if (gap) { if (sorotCam) putarSorot(0, 0, gap / g); else zoom(dist * gap / g); } gap = g; dragMoved = true; return;
      }
      const dx = e.clientX - px, dy = e.clientY - py;
      if (Math.hypot(dx, dy) > 4) dragMoved = true;
      camSentuh = performance.now();
      const sx = dx * camK(), sy = dy * camK() * (P.camInv ? -1 : 1);
      if (sorotCam) putarSorot(-sx * 0.007, sy * 0.006);
      else if (flyCam) turnFly(sx * 0.005, -sy * 0.004);
      else if (camMode === 'bebas') { yaw -= sx * 0.007; pitch = Math.max(-0.12, Math.min(1.35, pitch + sy * 0.006)); }
      else if (camMode === 'atas') { sway.yaw -= sx * 0.007; sway.pitch = Math.max(-0.25, Math.min(0.85, sway.pitch + sy * 0.005)); }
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
      if (window.Rumah?.atur()) {   // mode atur kamar: pilih barang lalu lantai tujuan
        let key = null;
        for (const h of ray.intersectObjects(MOVABLE.map(k => props[k]).filter(g => g?.visible), true)) { let o = h.object; while (o && !key) { key = MOVABLE.find(k => props[k] === o) || null; o = o.parent; } if (key) break; }
        const lantai = ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), new THREE.Vector3());
        Rumah.ketuk({ key, lantai, props }); return;
      }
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
          if (d.act === 'foto') { if (typeof say === 'function') say('Foto Raihan Evermore, pembuat DBA Life.'); return; }
          if (d.act === 'gorden') { if (window.ACT?.gorden || (typeof ACT !== 'undefined' && ACT.gorden)) ACT.gorden(); else Alam.tarik(); return; }
          if (d.act === 'perabot') { window.Raipee.klik(d.i); return; }
          if (d.act === 'sampah') { Rumah.buang(); return; }
          if (d.act === 'makan') { say('Pesan mie ayam lewat HP, nanti dimakan di sini.'); return; }
          if (d.act === 'waktu') { if (typeof ACT !== 'undefined' && ACT.jendela) ACT.jendela(); else window.Jendela?.next(); return; }
          if (d.act === 'tutor') { Bareng.buka(); return; }
          if (d.act === 'tutorLama') {
            if (typeof ACT !== 'undefined' && typeof ACT.tutor === 'function') ACT.tutor();
            else if (typeof window.openMapTutor === 'function') window.openMapTutor();
            return;
          }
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
          const tgt = { x: h.point.x, z: h.point.z };
          resolveRoomPos(tgt);
          walkStuckT = 0;
          setState('walk', tgt);
          return;
        }
      }
    };
    dom.addEventListener('wheel', e => { e.preventDefault(); if (sorotCam) return putarSorot(0, 0, 1 + e.deltaY * 0.0008); zoom(dist + e.deltaY * 0.005); }, { passive: false });
  }
  const zoom = v => { camSentuh = performance.now(); dist = Math.max(2.4, Math.min(18, v)); };

  async function mount(el) {
    container = el;
    if (P.lite || failed || !canWebGL()) { active = false; return false; }
    if (!window.THREE || !window.THREE.SRGBColorSpace) {
      if (loading) return false;
      loading = true;
      try {
        if (typeof Gfx3D !== 'undefined') await Gfx3D.load();
        else await loadScript('https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js');
      } catch { failed = true; loading = false; return false; }
      loading = false;
    }
    if (!renderer) {
      try {
        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
        const q = typeof Gfx3D !== 'undefined' ? Gfx3D.quality() : 'low';
        const maxDpr = (typeof Gfx3D !== 'undefined' && Gfx3D.isMobile()) ? 1.5 : (q === 'high' ? 2 : 1.5);
        renderer.setPixelRatio(Math.min(devicePixelRatio || 1, maxDpr));
        renderer.shadowMap.enabled = true;
        buildScene();
        markItems();
        skinPlayer();
        Human.attach(tutorRig.root, tutorRig, window.Kakak?.pilih().look || 'dini', { style: window.Kakak?.pilih().style, turn: Math.PI, userData: { act: 'tutor' } });
        if (typeof Gfx3D !== 'undefined') {
          pipeline = Gfx3D.createPipeline(renderer, scene, cam, {
            exposure: 1.06, bloomStrength: 0.14, bloomRadius: 0.25, bloomThreshold: 1.15, ssaoRadius: 0.55
          });
        }
        bindInput(renderer.domElement);
        addEventListener('resize', resize);
      } catch { failed = true; return false; }
    }
    if (!el.contains(renderer.domElement)) el.append(renderer.domElement);
    renderer.domElement.className = 'c3d';
    if (!visBusyDoor()) doorTarget = 0;
    active = true; resize(); applyQuality(); syncProps(); updateDayNight();
    if (typeof QuestSys !== 'undefined' && QuestSys.syncBeacon) QuestSys.syncBeacon();
    if (!raf) raf = requestAnimationFrame(animate);
    return true;
  }

  function unmount() { active = false; if (renderer?.domElement?.parentNode) renderer.domElement.remove(); }

  function bicara(detik = 3) { tutorRig?.actor?.bicara?.(detik); }
  return {
    kakakPaket, kakakKerja, bicara, meja, kakakMeja, mejaPos, sorot, condong, benda3d: () => ({ kursi: chairG, cangkir: deskCup }), kasurTepi, geserBangku, kakakDi,
    duo: () => ({ scene, player: charG, actor: playerRig?.actor, tutor: tutorRig?.root, tutorActor: tutorRig?.actor }),
    scene: () => scene, actor: () => playerRig?.actor, stand: () => { if (seated || state === 'sit') { getUp(); state = 'stand'; job = null; walkTarget = null; } },
    mount, unmount, berdiri, rest, fly, flying, lift, guestId, guestLeave, lock, wake, door, doorOpen, guide, guest, diniVisit, diniLeave, adeganKakak, antarKakak, kakakKe, bangun, tidurBareng, pakai, jalanKe, gaya, gayaKakak, hadap, bangku, renang, selesaiRenang, jauhi, sembunyiPemain, pindah, toLaptop, skinPlayer, focus, unfocus, stage, playItem, syncProps, updateDayNight, setState, perform, nearby, sensor, applyQuality, setBeacon,
    isActive: () => active, state: () => job?.kind || state,
    stick(x, y) { input.x = x; input.y = y; },
    key(k, down) { down ? keys.add(k) : keys.delete(k); },
    release() { keys.clear(); input.x = input.y = 0; pSprinting = false; },
    zoomBy: f => { if (!flyCam) return zoom(dist * f); const d = f < 1 ? 0.6 : -0.6; flyCam.p.x -= Math.sin(flyCam.yaw) * d; flyCam.p.z -= Math.cos(flyCam.yaw) * d; },
    cycleCamera() {
      const m = ['bebas', 'belakang', 'depan', 'mata', 'atas'];
      camMode = m[(m.indexOf(camMode) + 1) % m.length];
      if (!sensorOn) { sway.yaw = 0; sway.pitch = 0; }
      return camMode;
    },
    position: () => charG && { x: charG.position.x, z: charG.position.z, rot: charG.rotation.y, seated },
    orbit, toggle, setMood, openDoor, visitor, setWeather, getWeather
  };
})();
