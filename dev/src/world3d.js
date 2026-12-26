/* ---------- Perumahan 3D Multiplayer (AAA WebGL PBR, Instanced Batching, Caustics Pond & Smooth Locomotion) ---------- */
const World3D = (() => {
  let active = false, transitioning = false, renderer, scene, cam, pipeline, raf, container;
  let meAv = null, meG = null, meTorsoM = null, meHairM = null;
  let myPos = { x: 0, z: 2.4, rot: 0 }, target = null;
  let playerVelX = 0, playerVelZ = 0, playerPrevSpeed = 0;

  let worldHemi = null, worldSun = null, skyDome = null, skyTex = null, lastSkyMood = '';
  let pondWater = null, particlePool = null;
  let streetLights = [], windowGlowMats = [], rainLines = null, rainData = [];
  let companionCfg = null, companion = null, compIdx = 0;
  let curWeather = 'cerah', lastAnim = 0, lastEnvState = '';
  const WEATHERS = ['cerah', 'mendung', 'hujan'];

  let keys = {}, others = {}, remoteData = {}, worldRef = null;
  let wInput = { x: 0, y: 0 }, wSprint = false, wPov = 'third', beaconG = null, nearAct = null;
  let syncT = 0, stepSoundCd = 0, leafEmitT = 0, fountainEmitT = 0, rainSplashT = 0;
  let myMsg = '', myMsgUntil = 0;
  let ray = null, mouse = null, yaw = 0, pitch = 0.42, dist = 10.2;

  // Pre-allocated scratch vectors for zero-GC animate() loop
  let camPosCur = null, camPosTgt = null, camLookCur = null, camLookTgt = null;
  let sunOffX = 12, sunOffY = 20, sunOffZ = 11;

  // Pond bounds (center 0, 12.2; outer rim ~[-2.95, 2.95] x [10.25, 14.15])
  const POND = { cx: 0, cz: 12.2, halfW: 2.95, halfD: 1.95 };

  // Static AABB colliders [minX, maxX, minZ, maxZ] untuk semua bangunan, kolam, bangku & pagar
  const WORLD_AABBS = [
    [-2.55, 2.55, -5.45, -0.95],     // Rumahmu
    [-11.05, -5.95, -5.45, -0.95],   // Rumah Sari
    [5.95, 11.05, -5.45, -0.95],     // Kantor & Server
    [-11.05, -5.95, 9.20, 13.75],    // Kafe DBA
    [5.95, 11.05, 9.25, 13.75],      // Rumah Nadia
    [-2.95, 2.95, 10.25, 14.15],     // Kolam Taman
    [-4.55, -3.95, 11.42, 12.98],    // Bangku kiri kolam
    [3.95, 4.55, 11.42, 12.98]       // Bangku kanan kolam
  ];
  // Dynamic circle colliders [cx, cz, radius] diisi otomatis dari pohon, lampu jalan & batu
  const WORLD_CIRCLES = [];

  const WORLD_SPOTS = {
    home:   { x: 0, z: -0.3, label: 'Masuk Rumah', act: () => exit() },
    tutor:  { x: -2.0, z: 2.3, label: 'Tanya Kak Dini (Tutor)', act: () => window.openMapTutor?.() },
    cafe:   { x: -8.5, z: 8.2, label: 'Masuk Kafe DBA', act: () => window.Town.go('cafe') },
    office: { x: 8.5, z: -0.3, label: 'Masuk Kantor Server', act: () => window.Town.go('office') },
    mall:   { x: 20, z: 0.6, label: 'Masuk DBA Town Square (mall)', act: () => window.Town.go('mall') },
    wisata: { x: -20, z: 0.6, label: 'Naik bianglala (Rp25.000)', act: () => window.Town.ride() },
    pond:   { x: 0, z: 9.6, label: 'Santai di Kolam Taman', act: () => { if (typeof tick === 'function') tick(5, 8, 12, 0); if (typeof save === 'function') save(); toast('Menikmati angin segar di Kolam Taman! +8 Energi, +12 Fokus'); } }
  };

  const NPCS_OUT = [
    { id: 'npc_tutor', npcId: 'tutor', name: `${window.Kakak?.pilih().nama || 'Kak Dini'} (Tutor)`, color: '#0284c7', hair: 0x3b2316, gender: 'female', x: -2.0, z: 2.3, msg: 'Klik aku untuk panduan & misi eksplorasi!', stationary: true },
    { id: 'npc_sari', npcId: 'sari', name: 'Sari (Tetangga)', color: '#e11d48', hair: 0x3b2316, gender: 'female', x: -5, z: 1.5, msg: 'Pagi! Lagi istirahat ngoding ya?' },
    { id: 'npc_dimas', npcId: 'dimas', name: 'Pak Dimas (IT Lead)', color: '#059669', hair: 0x1e1b18, gender: 'male', x: 5.5, z: 0.4, msg: 'Jangan lupa absen di Kantor & backup DB!' },
    { id: 'npc_nadia', npcId: 'nadia', name: 'Nadia', color: '#a855f7', hair: 0x231712, gender: 'female', x: 7.5, z: 8.5, msg: 'Yuk mampir ngopi bareng di Kafe DBA!' },
    ...(window.Warga?.R || []).map(w => ({ id: w.id, npcId: w.id, name: w.name, color: '#64748b', hair: 0x1e1410, gender: w.g === 'f' ? 'female' : 'male', x: w.x, z: w.z, msg: `${w.who} · ${w.sifat}` }))
  ];

  const DEFAULT_FRIENDS = [
    { id: 'nadia', name: 'Nadia', role: 'Teman Dekat', gender: 'female', color: 0xe11d48, hair: 0x231712 },
    { id: 'sari', name: 'Sari', role: 'Rekan Klien', gender: 'female', color: 0x059669, hair: 0x3b2316 },
    { id: 'raka', name: 'Raka', role: 'Sahabat Developer', gender: 'male', color: 0xd97706, hair: 0x1f1916 },
    { id: 'rina', name: 'Bu Rina', role: 'Senior Mentor DBA', gender: 'female', color: 0x0284c7, hair: 0x2b1d16 },
    { id: 'dimas', name: 'Pak Dimas', role: 'IT Lead & Server', gender: 'male', color: 0x334155, hair: 0x1e1b18 }
  ];

  // Tree coordinates framing the neighborhood and park plaza (clear of buildings, road, spawn & pond)
  const TREE_SPOTS = [
    [-14.8, 0.8, 1.05], [-13.2, -5.2, 1.18], [-4.3, -1.2, 0.96], [4.3, -1.2, 1.02],
    [13.4, -5.0, 1.15], [14.8, 0.8, 1.08], [-15.2, 9.6, 1.12], [-13.4, 14.4, 1.22],
    [-4.6, 14.6, 1.04], [4.6, 14.6, 1.08], [13.5, 14.2, 1.16], [15.2, 9.6, 1.05],
    [-19.5, -2.5, 1.24], [-20.5, 9.2, 1.18], [19.8, -2.2, 1.22], [20.4, 9.5, 1.14],
    [-8.5, -8.8, 1.25], [0.2, -9.2, 1.28], [8.8, -8.6, 1.20], [-11.5, 17.6, 1.3],
    [0.0, 18.2, 1.26], [11.6, 17.5, 1.24]
  ];

  function safeEsc(s) {
    if (typeof esc === 'function') return esc(s);
    return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  function resolveCol(c, fb) {
    if (typeof c === 'string' && typeof AVATARS !== 'undefined' && AVATARS[c]) return AVATARS[c];
    return c != null ? c : fb;
  }
  function normWeather(w) { return WEATHERS.includes(w) ? w : 'cerah'; }
  function getWeather() {
    if (typeof P !== 'undefined' && P && WEATHERS.includes(P.weather)) curWeather = P.weather;
    return curWeather;
  }
  function setWeather(w) {
    const next = normWeather(w);
    curWeather = next;
    if (typeof P !== 'undefined' && P) P.weather = next;
    if (scene && window.THREE) updateWorldDayNight(true);
    return next;
  }

  function syncGfxBtn(mode) {
    const el = typeof document !== 'undefined' ? document.querySelector('#wGfx span') : null;
    if (el) el.textContent = mode === 'high' ? 'High' : 'Low';
  }

  function applyQuality(mode) {
    const m = (mode === 'high' || mode === 'low') ? mode : (typeof Gfx3D !== 'undefined' ? Gfx3D.quality() : 'low');
    const high = m === 'high';
    syncGfxBtn(m);
    if (!renderer || !scene) return m;
    if (worldSun && worldSun.shadow) {
      const sz = high ? 2048 : 1024;
      if (worldSun.shadow.mapSize.x !== sz || worldSun.shadow.mapSize.y !== sz) {
        worldSun.shadow.mapSize.set(sz, sz);
        if (worldSun.shadow.map) {
          worldSun.shadow.map.dispose();
          worldSun.shadow.map = null;
        }
      }
      worldSun.shadow.needsUpdate = true;
    }
    if (pondWater && pondWater.userData && pondWater.userData.applyQuality) {
      pondWater.userData.applyQuality(m);
    }
    if (pipeline) {
      pipeline.applyQuality(m);
    } else {
      const maxDpr = (typeof Gfx3D !== 'undefined' && Gfx3D.isMobile()) ? 1.5 : (high ? 2 : 1.5);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
    }
    return m;
  }

  if (typeof addEventListener === 'function') {
    addEventListener('gfx-quality-change', e => applyQuality(e && e.detail));
  }

  function mat(c, r = 0.75, m = 0.08) {
    return new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
  }
  function box(w, h, d, m, x = 0, y = 0, z = 0, cast = true, recv = true) {
    const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    o.position.set(x, y, z);
    o.castShadow = cast;
    o.receiveShadow = recv;
    return o;
  }
  function hexCss(n) {
    return '#' + (n >>> 0).toString(16).padStart(6, '0');
  }
  function rrect(g, x, y, w, h, r) {
    g.beginPath();
    g.moveTo(x + r, y);
    g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r);
    g.lineTo(x + w, y + h - r); g.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    g.lineTo(x + r, y + h); g.quadraticCurveTo(x, y + h, x, y + h - r);
    g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y);
    g.closePath();
  }
  let place = null;   // interior yang sedang dimasuki (mall, kafe, kantor)
  function resolveWorldCollision(pos, r = 0.42) {
    if (place) {
      const [x0, x1, z0, z1] = place.bounds;
      pos.x = Math.max(x0 + r, Math.min(x1 - r, pos.x)); pos.z = Math.max(z0 + r, Math.min(z1 - r, pos.z));
      for (const [a, b, c, d] of place.blocks) {
        if (pos.x > a - r && pos.x < b + r && pos.z > c - r && pos.z < d + r) {
          const pen = [pos.x - (a - r), b + r - pos.x, pos.z - (c - r), d + r - pos.z], m = Math.min(...pen);
          if (m === pen[0]) pos.x = a - r; else if (m === pen[1]) pos.x = b + r; else if (m === pen[2]) pos.z = c - r; else pos.z = d + r;
        }
      }
      return;
    }
    pos.x = Math.max(-27, Math.min(27, pos.x));
    pos.z = Math.max(-0.72, Math.min(14.75, pos.z));
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i < WORLD_AABBS.length; i++) {
        const [a, b, c, d] = WORLD_AABBS[i];
        const cx = Math.max(a, Math.min(b, pos.x));
        const cz = Math.max(c, Math.min(d, pos.z));
        const dx = pos.x - cx, dz = pos.z - cz;
        const dSq = dx * dx + dz * dz;
        if (dSq < r * r) {
          if (dSq > 1e-6) {
            const dist = Math.sqrt(dSq);
            pos.x = cx + (dx / dist) * r;
            pos.z = cz + (dz / dist) * r;
          } else {
            const pL = pos.x - a, pR = b - pos.x, pT = pos.z - c, pB = d - pos.z;
            const m = Math.min(pL, pR, pT, pB);
            if (m === pL) pos.x = a - r;
            else if (m === pR) pos.x = b + r;
            else if (m === pT) pos.z = c - r;
            else pos.z = d + r;
          }
        }
      }
      for (let i = 0; i < WORLD_CIRCLES.length; i++) {
        const [cx, cz, cr] = WORLD_CIRCLES[i];
        const dx = pos.x - cx, dz = pos.z - cz;
        const minD = r + cr, dSq = dx * dx + dz * dz;
        if (dSq < minD * minD) {
          const dist = Math.sqrt(dSq) || 0.001;
          pos.x = cx + (dx / dist) * minD;
          pos.z = cz + (dz / dist) * minD;
        }
      }
    }
  }
  function clampOutOfPond(pos) { resolveWorldCollision(pos, 0.42); }
  function setBeacon(t, zArg) {
    if (!beaconG) return;
    if (t == null) { beaconG.visible = false; return; }
    let bx, bz;
    if (typeof t === 'string' && WORLD_SPOTS[t]) { bx = WORLD_SPOTS[t].x; bz = WORLD_SPOTS[t].z; }
    else if (typeof t === 'number' && typeof zArg === 'number') { bx = t; bz = zArg; }
    else if (typeof t === 'object' && typeof t.x === 'number') { bx = t.x; bz = t.z; }
    else { beaconG.visible = false; return; }
    beaconG.position.set(bx, 0, bz);
    beaconG.visible = true;
  }

  /* ---------- Overlay Transisi Pintu / Fade Halus ---------- */
  function getFade() {
    let f = $('#worldFade');
    if (!f) {
      f = document.createElement('div');
      f.id = 'worldFade';
      f.style.cssText = 'position:fixed;inset:0;z-index:120;background:rgba(5,9,20,.96);opacity:0;pointer-events:none;transition:opacity .24s ease;display:grid;place-items:center;color:#f1f5f9;font:600 14px/1.4 Inter,system-ui,sans-serif';
      document.body.append(f);
    }
    return f;
  }
  function showFade(iconCls, text) {
    const f = getFade();
    clearTimeout(f._safe); f._safe = setTimeout(hideFade, 9000);   // layar transisi tidak boleh nyangkut
    f.innerHTML = `<div style="display:inline-flex;align-items:center;gap:10px;padding:10px 18px;border-radius:99px;background:rgba(15,23,42,.92);border:1px solid rgba(56,189,248,.4);box-shadow:0 12px 32px rgba(0,0,0,.55)"><i class="fa-solid ${iconCls}" style="color:#38bdf8;font-size:15px"></i><span>${text}</span></div>`;
    f.style.pointerEvents = 'auto';
    void f.offsetWidth;
    f.style.opacity = '1';
  }
  function hideFade() {
    const f = $('#worldFade');
    if (!f) return;
    f.style.opacity = '0';
    f.style.pointerEvents = 'none';
  }

  function makeLabel(text, sub = '') {
    const c = document.createElement('canvas'); c.width = 256; c.height = 72;
    const g = c.getContext('2d');
    g.lineWidth = 4; g.strokeStyle = 'rgba(2,6,23,0.85)'; g.lineJoin = 'round';
    g.fillStyle = '#fff'; g.font = 'bold 20px system-ui'; g.textAlign = 'center';
    g.strokeText(String(text).slice(0, 18), 128, sub ? 34 : 44); g.fillText(String(text).slice(0, 18), 128, sub ? 34 : 44);
    if (sub) { g.fillStyle = '#93c5fd'; g.font = '15px system-ui'; g.strokeText(String(sub).slice(0, 26), 128, 54); g.fillText(String(sub).slice(0, 26), 128, 54); }
    const tex = new THREE.CanvasTexture(c);
    if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
    sp.scale.set(1.25, 0.35, 1); sp.position.set(0, 2.1, 0);
    return { sprite: sp, canvas: c, tex };
  }

  function disposeLabel(lb) {
    if (!lb) return;
    try { lb.tex?.dispose?.(); } catch {}
    try { lb.sprite?.material?.dispose?.(); } catch {}
  }

  /* ---------- Articulated Avatar Builder (Hips / Upper / Head+HairSpring / Limbs + Fresnel Rim + Contact Shadow) ---------- */
  function makeAvatar(color, name, sub = '', hairColor = 0x1e1410, gender = '') {
    const g = new THREE.Group();

    // Neutral light procedural textures tinted by material.color so outfit/hair changes stay crisp
    const rimOpts = { color: 0x93c5fd, power: 3.1, intensity: 0.34 };
    const tm = Gfx3D.makePBRMaterial('fabric', { color: 0xf4f6f9, tint: resolveCol(color, '#0284c7'), roughness: 0.86, metalness: 0.05, rim: rimOpts });
    tm.name = 'av_fabric_rim';
    const sm = Gfx3D.makePBRMaterial('skin', { color: 0xf5c8a2, roughness: 0.78, metalness: 0.02, rim: { color: 0xffe4c4, power: 3.4, intensity: 0.24 } });
    sm.name = 'av_skin_rim';
    const pm = Gfx3D.makePBRMaterial('fabric', { color: 0xf4f6f9, tint: 0x1e293b, roughness: 0.9, metalness: 0.05, rim: rimOpts });
    pm.name = 'av_pants_rim';
    const hm = Gfx3D.makePBRMaterial('fabric', { color: 0xf0f0f2, tint: hairColor != null ? hairColor : 0x1e1410, roughness: 0.88, metalness: 0.06, rim: { color: 0xcbd5e1, power: 3.6, intensity: 0.26 } });
    hm.name = 'av_hair_rim';
    const shoeM = mat(0x0f172a, 0.65, 0.12);
    const soleM = mat(0xe2e8f0, 0.75, 0.05);
    const eyeM = mat(0x0f172a, 0.25, 0.1);

    // Grounded contact shadow stays pinned at y = 0.012
    const cShadow = Gfx3D.contactShadow(0.95, 0.95, 0.54);
    cShadow.position.y = 0.012;
    cShadow.raycast = () => {};
    g.add(cShadow);

    // Hips root (base y = 0.78 -> bottom of shoes lands cleanly at y = 0.00)
    const hipsG = new THREE.Group();
    hipsG.position.y = 0.78;
    g.add(hipsG);

    hipsG.add(box(0.44, 0.16, 0.24, pm, 0, 0.02, 0));

    // Upper body pivot
    const upperG = new THREE.Group();
    upperG.position.y = 0.08;
    hipsG.add(upperG);

    // Torso + subtle jacket/shirt collar
    upperG.add(box(0.50, 0.58, 0.27, tm, 0, 0.29, 0));
    upperG.add(box(0.24, 0.08, 0.28, soleM, 0, 0.56, 0.01));

    // Head pivot + eyes + spring-bouncing hair
    const headG = new THREE.Group();
    headG.position.y = 0.64;
    upperG.add(headG);

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.12, 8), sm);
    neck.position.y = 0.02; neck.castShadow = true; headG.add(neck);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.225, 16, 14), sm);
    head.position.y = 0.21; head.castShadow = true; head.receiveShadow = true; headG.add(head);

    const eyeGeo = new THREE.SphereGeometry(0.024, 8, 8);
    const eyeL = new THREE.Mesh(eyeGeo, eyeM); eyeL.position.set(-0.075, 0.22, 0.198); headG.add(eyeL);
    const eyeR = new THREE.Mesh(eyeGeo, eyeM); eyeR.position.set(0.075, 0.22, 0.198); headG.add(eyeR);

    const hairSpringG = new THREE.Group();
    hairSpringG.position.y = 0.21;
    headG.add(hairSpringG);

    const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.242, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.57), hm);
    hairCap.position.y = 0.02; hairCap.castShadow = true; hairSpringG.add(hairCap);
    const backHair = new THREE.Mesh(new THREE.SphereGeometry(0.245, 16, 12, Math.PI, Math.PI, Math.PI * 0.2, Math.PI * 0.56), hm);
    backHair.castShadow = true; hairSpringG.add(backHair);   // sisi -z = belakang kepala
    const isFemale = gender === 'f' || gender === 'female' || gender === 'perempuan';
    if (isFemale) {
      hairSpringG.add(box(0.42, 0.38, 0.15, hm, 0, -0.09, -0.14));
      hairSpringG.add(box(0.085, 0.28, 0.13, hm, -0.20, -0.07, -0.02));
      hairSpringG.add(box(0.085, 0.28, 0.13, hm, 0.20, -0.07, -0.02));
    } else {
      hairSpringG.add(box(0.32, 0.08, 0.12, hm, 0, 0.14, 0.15));
    }

    // Articulated Arms (Shoulder -> Upper Arm -> Elbow -> Forearm + Hand)
    function makeArm(side) {
      const arm = new THREE.Group();
      arm.position.set(side * 0.33, 0.54, 0);
      arm.add(box(0.13, 0.27, 0.13, tm, 0, -0.13, 0));
      const elb = new THREE.Group();
      elb.position.set(0, -0.26, 0);
      elb.add(box(0.115, 0.24, 0.115, sm, 0, -0.11, 0));
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.062, 8, 8), sm);
      hand.position.y = -0.23; hand.castShadow = true; elb.add(hand);
      arm.add(elb);
      upperG.add(arm);
      return { arm, elb };
    }
    const leftArm = makeArm(-1);
    const rightArm = makeArm(1);

    // Articulated Legs (Hip -> Thigh -> Knee -> Shin + Sneaker)
    function makeLeg(side) {
      const leg = new THREE.Group();
      leg.position.set(side * 0.13, -0.02, 0);
      leg.add(box(0.165, 0.38, 0.17, pm, 0, -0.19, 0));
      const knee = new THREE.Group();
      knee.position.set(0, -0.38, 0);
      knee.add(box(0.145, 0.33, 0.15, pm, 0, -0.165, 0));
      knee.add(box(0.155, 0.09, 0.24, shoeM, 0, -0.325, 0.035));
      knee.add(box(0.16, 0.028, 0.25, soleM, 0, -0.366, 0.035));
      leg.add(knee);
      hipsG.add(leg);
      return { leg, knee };
    }
    const leftLeg = makeLeg(-1);
    const rightLeg = makeLeg(1);

    const lb = makeLabel(name, sub);
    g.add(lb.sprite);

    const av = {
      g, tm, hm, lb,
      hipsG, upperG, headG, hairSpringG,
      aL: leftArm.arm, aR: rightArm.arm, elbL: leftArm.elb, elbR: rightArm.elb,
      lL: leftLeg.leg, lR: rightLeg.leg, kneeL: leftLeg.knee, kneeR: rightLeg.knee,
      phase: Math.random() * Math.PI * 2,
      seed: Math.random() * 10,
      hairSpringY: new Gfx3D.Spring(0),
      hairSpringTilt: new Gfx3D.Spring(0)
    };
    if (window.Human) {
      const mine = typeof P !== 'undefined' && name === P.name, w = !mine && window.Warga?.lookOf(name);
      Human.attach(g, av, mine ? Human.myLook() : w ? w.id : Human.lookFor(name, gender), { userData: g.userData, style: mine ? () => Warga.myStyle() : w?.style || (/\(Tutor\)/.test(name) ? window.Kakak?.pilih().style : undefined) });
    }
    return av;
  }

  /* ---------- Anti-Sliding Articulated Locomotion Solver ---------- */
  function updateAvatarLocomotion(av, dt, t, speed, turnVel, accel, isSprinting, onFootstep) {
    if (!av || !av.hipsG) return;
    if (av.actor) {
      av.g.position.y = 0;
      av.actor.play(av.pose || (speed > 0.15 ? (speed > 5 ? 'run' : 'walk') : 'idle'), av.pose ? 1 : speed || 1);
      if (speed > 0.15 && onFootstep) { av.stepT = (av.stepT || 0) + dt; if (av.stepT > (speed > 5 ? 0.3 : 0.45)) { av.stepT = 0; onFootstep(av.stepSide = !av.stepSide ? 1 : 0); } }
      return;
    }
    const h = Math.min(0.05, Math.max(0.001, dt));
    const walkRef = 4.4;
    const moveRatio = Math.min(1.55, speed / walkRef);
    const moving = speed > 0.08;

    // Ground height lock on root
    av.g.position.y = 0;

    if (moving) {
      const swingAmp = Math.min(0.84, 0.22 + moveRatio * (isSprinting ? 0.44 : 0.36));
      // Lock angular stride progression to actual horizontal distance so feet never skate
      const strideLen = Math.max(0.45, 2 * 0.76 * Math.sin(Math.min(1.1, swingAmp)));
      const prevStep = Math.floor(av.phase / Math.PI);
      av.phase += (speed * h * Math.PI) / strideLen;
      const curStep = Math.floor(av.phase / Math.PI);
      if (curStep !== prevStep && speed > 0.35 && onFootstep) {
        onFootstep(curStep & 1 ? 1 : -1);
      }

      const sinL = Math.sin(av.phase);
      const sinR = -sinL;
      const cosL = Math.cos(av.phase);
      const liftL = Math.max(0, cosL);
      const liftR = Math.max(0, -cosL);
      const kneeMax = isSprinting ? 1.12 : 0.66;

      // Legs (negative X = forward swing, positive knee X = anatomical rear bend)
      av.lL.rotation.x = Gfx3D.damp(av.lL.rotation.x, -sinL * swingAmp, 22, h);
      av.lR.rotation.x = Gfx3D.damp(av.lR.rotation.x, -sinR * swingAmp, 22, h);
      av.kneeL.rotation.x = Gfx3D.damp(av.kneeL.rotation.x, (liftL * kneeMax + Math.max(0, -sinL) * 0.16) * Math.min(1.15, moveRatio), 22, h);
      av.kneeR.rotation.x = Gfx3D.damp(av.kneeR.rotation.x, (liftR * kneeMax + Math.max(0, -sinR) * 0.16) * Math.min(1.15, moveRatio), 22, h);

      // Counter-swinging arms & elbow flexion (negative elbow X = anatomical forward bend)
      const armAmp = swingAmp * (isSprinting ? 0.92 : 0.74);
      av.aL.rotation.x = Gfx3D.damp(av.aL.rotation.x, sinL * armAmp, 20, h);
      av.aR.rotation.x = Gfx3D.damp(av.aR.rotation.x, sinR * armAmp, 20, h);
      av.aL.rotation.z = Gfx3D.damp(av.aL.rotation.z, 0.06 + moveRatio * 0.05, 14, h);
      av.aR.rotation.z = Gfx3D.damp(av.aR.rotation.z, -(0.06 + moveRatio * 0.05), 14, h);
      const baseElb = isSprinting ? 0.55 : 0.16;
      const elbFlex = isSprinting ? 0.68 : 0.36;
      av.elbL.rotation.x = Gfx3D.damp(av.elbL.rotation.x, -(baseElb + Math.max(0, -sinL) * elbFlex * Math.min(1.2, moveRatio)), 20, h);
      av.elbR.rotation.x = Gfx3D.damp(av.elbR.rotation.x, -(baseElb + Math.max(0, -sinR) * elbFlex * Math.min(1.2, moveRatio)), 20, h);

      // Hip vertical bounce + counter-rotation + turn banking + forward accel lean
      const bounce = Math.abs(sinL) * (isSprinting ? 0.072 : 0.042) * Math.min(1.2, moveRatio);
      const breath = Math.sin(t * 2.5 + av.seed) * 0.007;
      av.hipsG.position.y = Gfx3D.damp(av.hipsG.position.y, 0.78 + bounce + breath, 20, h);
      av.hipsG.rotation.y = Gfx3D.damp(av.hipsG.rotation.y, sinL * 0.11 * Math.min(1.2, moveRatio), 15, h);
      av.upperG.rotation.y = Gfx3D.damp(av.upperG.rotation.y, -sinL * 0.19 * Math.min(1.2, moveRatio), 15, h);

      const bankTgt = Math.max(-0.18, Math.min(0.18, -turnVel * Math.min(1, moveRatio) * 0.055));
      av.hipsG.rotation.z = Gfx3D.damp(av.hipsG.rotation.z, bankTgt, 10, h);

      const pitchTgt = (isSprinting ? 0.16 : 0.055) * Math.min(1.1, moveRatio) + Math.max(-0.05, Math.min(0.11, accel * 0.022));
      av.upperG.rotation.x = Gfx3D.damp(av.upperG.rotation.x, pitchTgt, 10, h);
      av.upperG.scale.y = 1 + Math.sin(t * 2.5 + av.seed) * 0.015;

      av.headG.rotation.y = Gfx3D.damp(av.headG.rotation.y, Math.max(-0.26, Math.min(0.26, turnVel * 0.08)) + sinL * 0.05 * Math.min(1, moveRatio), 10, h);
      av.headG.rotation.x = Gfx3D.damp(av.headG.rotation.x, -pitchTgt * 0.52, 10, h);

      const hy = av.hairSpringY.step(-bounce * 0.85, h, 165, 11);
      const ht = av.hairSpringTilt.step(-moveRatio * (isSprinting ? 0.15 : 0.065), h, 125, 10);
      av.hairSpringG.position.y = 0.21 + Math.max(-0.04, Math.min(0.04, hy));
      av.hairSpringG.rotation.x = Math.max(-0.22, Math.min(0.14, ht));
    } else {
      // Smooth idle settle + gentle breathing
      const breath = Math.sin(t * 2.2 + av.seed);
      av.lL.rotation.x = Gfx3D.damp(av.lL.rotation.x, 0, 12, h);
      av.lR.rotation.x = Gfx3D.damp(av.lR.rotation.x, 0, 12, h);
      av.kneeL.rotation.x = Gfx3D.damp(av.kneeL.rotation.x, 0, 12, h);
      av.kneeR.rotation.x = Gfx3D.damp(av.kneeR.rotation.x, 0, 12, h);
      av.aL.rotation.x = Gfx3D.damp(av.aL.rotation.x, breath * 0.025, 10, h);
      av.aR.rotation.x = Gfx3D.damp(av.aR.rotation.x, -breath * 0.025, 10, h);
      av.aL.rotation.z = Gfx3D.damp(av.aL.rotation.z, 0.05 + breath * 0.012, 10, h);
      av.aR.rotation.z = Gfx3D.damp(av.aR.rotation.z, -(0.05 + breath * 0.012), 10, h);
      av.elbL.rotation.x = Gfx3D.damp(av.elbL.rotation.x, -0.10, 10, h);
      av.elbR.rotation.x = Gfx3D.damp(av.elbR.rotation.x, -0.10, 10, h);

      av.hipsG.position.y = Gfx3D.damp(av.hipsG.position.y, 0.78 + breath * 0.009, 10, h);
      av.hipsG.rotation.y = Gfx3D.damp(av.hipsG.rotation.y, 0, 10, h);
      av.hipsG.rotation.z = Gfx3D.damp(av.hipsG.rotation.z, 0, 10, h);
      av.upperG.rotation.x = Gfx3D.damp(av.upperG.rotation.x, 0, 10, h);
      av.upperG.rotation.y = Gfx3D.damp(av.upperG.rotation.y, 0, 10, h);
      av.upperG.scale.y = 1 + breath * 0.016;
      av.headG.rotation.y = Gfx3D.damp(av.headG.rotation.y, Math.sin(t * 0.7 + av.seed) * 0.05, 6, h);
      av.headG.rotation.x = Gfx3D.damp(av.headG.rotation.x, breath * 0.018, 8, h);

      const hy = av.hairSpringY.step(0, h, 140, 12);
      const ht = av.hairSpringTilt.step(0, h, 120, 12);
      av.hairSpringG.position.y = 0.21 + Math.max(-0.03, Math.min(0.03, hy));
      av.hairSpringG.rotation.x = Math.max(-0.14, Math.min(0.14, ht));
    }
  }

  function removeCompanionMesh() {
    if (!companion) return;
    if (scene && companion.g) scene.remove(companion.g);
    disposeLabel(companion.lb);
    companion = null;
  }

  function spawnCompanion() {
    removeCompanionMesh();
    if (!companionCfg || !scene || !window.THREE) return;
    const av = makeAvatar(companionCfg.color, companionCfg.name, 'Menemani', companionCfg.hair, companionCfg.gender);
    const pos = {
      x: Math.max(-18, Math.min(18, myPos.x - Math.sin(myPos.rot || 0) * 1.45)),
      z: Math.max(-0.2, Math.min(14, myPos.z - Math.cos(myPos.rot || 0) * 1.45))
    };
    clampOutOfPond(pos);
    av.g.position.set(pos.x, 0, pos.z);
    av.g.rotation.y = myPos.rot || 0;
    av.g.traverse(o => { o.userData.companionName = companionCfg.name; });
    scene.add(av.g);
    companion = { ...av, x: pos.x, z: pos.z, rot: myPos.rot || 0, prevSpeed: 0, name: companionCfg.name };
  }

  function setCompanion(opts) {
    if (!opts) {
      companionCfg = null;
      removeCompanionMesh();
      return null;
    }
    const matchV = (!opts.gender && typeof VISITORS !== 'undefined' && Array.isArray(VISITORS))
      ? VISITORS.find(v => v.name === opts.name) : null;
    companionCfg = {
      name: String(opts.name || 'Teman').slice(0, 24),
      color: resolveCol(opts.color, 0xe11d48),
      hair: opts.hair != null ? opts.hair : 0x231712,
      gender: opts.gender || matchV?.gender || ''
    };
    if (scene && window.THREE) spawnCompanion();
    return companionCfg;
  }

  /* ---------- Bangunan PBR + Contact Shadow + Jendela Emissive HDR ---------- */
  function makeHouse(x, z, opts) {
    const {
      wallPreset = 'plaster', wallColor = 0xe2e8f0, roofColor = 0x0284c7,
      title = '', tag = '', rotY = 0, style = 'house'
    } = opts;
    const h = new THREE.Group();

    const wallMat = Gfx3D.makePBRMaterial(wallPreset, { color: wallColor, repeatX: 2, repeatY: 2, roughness: wallPreset === 'metal' ? 0.45 : 0.88 });
    // genteng tanah liat bersusun
    const genteng = () => {
      const c = document.createElement('canvas'); c.width = c.height = 256;
      const q = c.getContext('2d'); q.fillStyle = '#5a5a5a'; q.fillRect(0, 0, 256, 256);
      for (let row = 8; row >= -1; row--) for (let k = -1; k < 8; k++) {
        const x = k * 32 + (row % 2 ? 16 : 0), y = row * 32, gr = q.createLinearGradient(x, 0, x + 32, 0);
        gr.addColorStop(0, '#8d8d8d'); gr.addColorStop(.45, '#ffffff'); gr.addColorStop(1, '#8a8a8a');
        q.fillStyle = gr; q.beginPath(); q.moveTo(x, y); q.lineTo(x + 31, y); q.lineTo(x + 31, y + 30); q.quadraticCurveTo(x + 16, y + 44, x, y + 30); q.closePath(); q.fill();
        q.strokeStyle = 'rgba(0,0,0,.55)'; q.lineWidth = 3; q.stroke();
      }
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 2); t.anisotropy = 8;
      return new THREE.MeshStandardMaterial({ color: roofColor, map: t, bumpMap: t, bumpScale: 1.4, roughness: .72 });
    };
    const roofMat = style === 'office' ? Gfx3D.makePBRMaterial('metal', { color: roofColor, repeatX: 3, repeatY: 2, roughness: 0.42, metalness: 0.78 })
      : genteng();
    const brickPlinth = Gfx3D.makePBRMaterial('brick', { color: style === 'cafe' ? 0x7a3a26 : 0x64748b, repeatX: 3, repeatY: 1, roughness: 0.9 });
    const woodMat = Gfx3D.makePBRMaterial('wood', { color: 0x7c4a26, repeatX: 1, repeatY: 1, roughness: 0.78 });
    const darkWood = Gfx3D.makePBRMaterial('wood', { color: 0x452814, repeatX: 1, repeatY: 1, roughness: 0.84 });
    const porchConcrete = Gfx3D.makePBRMaterial('concrete', { color: 0x94a3b8, repeatX: 2, repeatY: 1, roughness: 0.88 });
    const brassMat = Gfx3D.makePBRMaterial('metal', { color: 0xfbbf24, roughness: 0.28, metalness: 0.9 });

    // Grounded ambient occlusion shadow under building
    const bShadow = Gfx3D.contactShadow(6.5, 5.8, 0.56);
    bShadow.position.y = 0.013;
    bShadow.raycast = () => {};
    h.add(bShadow);

    // Base plinth + main volume
    h.add(box(5.0, 0.42, 4.4, brickPlinth, 0, 0.21, 0));
    h.add(box(4.8, 2.75, 4.2, wallMat, 0, 1.79, 0));

    if (style === 'office') {
      // Modern tech & server headquarters roof + rooftop HVAC & dish
      h.add(box(5.15, 0.32, 4.55, roofMat, 0, 3.30, 0));
      h.add(box(4.9, 0.22, 4.3, Gfx3D.makePBRMaterial('concrete', { color: 0x334155 }), 0, 3.52, 0));
      h.add(box(1.2, 0.55, 0.9, Gfx3D.makePBRMaterial('metal', { color: 0x64748b }), -1.3, 3.9, -0.6));
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 1.1, 8), roofMat);
      mast.position.set(1.4, 4.15, -0.5); mast.castShadow = true; h.add(mast);
      const dish = new THREE.Mesh(new THREE.SphereGeometry(0.36, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.42), porchConcrete);
      dish.position.set(1.4, 4.55, -0.35); dish.rotation.x = Math.PI * 0.65; h.add(dish);
      // Canopy over office entrance
      h.add(box(2.1, 0.12, 0.95, roofMat, 0, 2.38, 2.48));
    } else {
      // Standing-seam pitched roof + chimney
      const roof = new THREE.Mesh(new THREE.ConeGeometry(3.82, 1.85, 4), roofMat);
      roof.position.y = 4.06; roof.rotation.y = Math.PI / 4; roof.castShadow = true; roof.receiveShadow = true; h.add(roof);
      h.add(box(0.55, 1.05, 0.55, brickPlinth, 1.35, 3.85, -0.85));
      if (style === 'cafe') {
        // Cafe DBA front awning & timber beams
        const awningMat = Gfx3D.makePBRMaterial('fabric', { color: 0xd97706, repeatX: 2, repeatY: 1, roughness: 0.85 });
        const awn = box(4.4, 0.12, 1.15, awningMat, 0, 2.42, 2.58);
        awn.rotation.x = 0.22;
        h.add(awn);
        h.add(box(0.11, 2.32, 0.11, darkWood, -2.05, 1.16, 3.05));
        h.add(box(0.11, 2.32, 0.11, darkWood, 2.05, 1.16, 3.05));
      }
    }

    // Front door, frame, handle & concrete porch step
    h.add(box(1.16, 2.06, 0.12, darkWood, 0, 1.05, 2.11));
    h.add(box(0.96, 1.92, 0.15, style === 'office' ? roofMat : woodMat, 0, 0.98, 2.14));
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), brassMat);
    knob.position.set(0.32, 0.98, 2.24); h.add(knob);
    h.add(box(1.75, 0.14, 0.78, porchConcrete, 0, 0.07, 2.46));

    // HDR emissive glowing windows (warm amber for homes/cafe, cool tech cyan for Server Office)
    const isOffice = style === 'office';
    const isCafe = style === 'cafe';
    const glowColor = isOffice ? 0x38bdf8 : (isCafe ? 0xffb84d : 0xffd27d);
    const winMat = new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      roughness: 0.14,
      metalness: 0.45,
      emissive: glowColor,
      emissiveIntensity: 0.12,
      envMapIntensity: 1.35
    });
    windowGlowMats.push({ mat: winMat, glowColor, isOffice, isCafe });

    // Left & right front windows with frames + mullions
    [-1.42, 1.42].forEach(wx => {
      h.add(box(1.26, 1.04, 0.10, darkWood, wx, 1.78, 2.10, false, true));
      h.add(box(1.10, 0.88, 0.12, winMat, wx, 1.78, 2.13, false, false));
      h.add(box(0.05, 0.90, 0.14, darkWood, wx, 1.78, 2.14, false, false));
      h.add(box(1.12, 0.05, 0.14, darkWood, wx, 1.78, 2.14, false, false));
      h.add(box(1.32, 0.08, 0.22, porchConcrete, wx, 1.25, 2.18, true, true));
    });
    // Side accent windows for richer 3D silhouette
    [-2.42, 2.42].forEach(sx => {
      h.add(box(0.10, 0.92, 1.12, darkWood, sx, 1.82, 0, false, true));
      h.add(box(0.13, 0.76, 0.96, winMat, sx, 1.82, 0, false, false));
    });
    // Warm porch sconce globe above front door
    const porchGlobe = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), winMat);
    porchGlobe.position.set(0, 2.24, 2.22);
    h.add(porchGlobe);

    if (title) {
      const lb = makeLabel(title);
      lb.sprite.position.set(0, style === 'office' ? 5.15 : 5.35, 0);
      if (tag) lb.sprite.userData.place = tag;
      h.add(lb.sprite);
    }
    if (tag) {
      h.traverse(o => {
        if ((o.isMesh || o.isSprite) && o !== bShadow) o.userData.place = tag;
      });
    }
    h.position.set(x, 0, z);
    h.rotation.y = rotY;
    return h;
  }

  /* ---------- Instanced Outdoor Props (Trees, Grass Tufts, Boulders, Hedges, Streetlamps, Road Markings) ---------- */
  function buildInstancedProps() {
    const dummy = new THREE.Object3D();
    const col = new THREE.Color();

    // 1. Instanced Trees: Trunks + Dual-Tier Swaying Crowns (SSS + WindSway) + Batched Contact Shadows
    const trees = TREE_SPOTS.filter(([x, z]) => !(Math.abs(x) > 13.5 && z < 13));   // lahan mall & wisata
    const tCount = trees.length;
    const barkMat = Gfx3D.makePBRMaterial('bark', { color: 0x5c3d28, repeatX: 1, repeatY: 2, roughness: 0.94 });
    // Mahkota pohon dari ratusan lembar daun bertekstur (bayangannya ikut berbentuk daun)
    const leafC = document.createElement('canvas'); leafC.width = leafC.height = 128;
    const lg = leafC.getContext('2d');
    for (const [x, y, a, v] of [[64, 34, 0, 0], [34, 70, -1, 14], [94, 70, 1, -12], [52, 100, -.4, 8], [82, 104, .5, -6]]) {
      lg.save(); lg.translate(x, y); lg.rotate(a);
      lg.fillStyle = `hsl(${108 + v} 52% ${38 + v / 2}%)`; lg.beginPath(); lg.moveTo(0, -32); lg.quadraticCurveTo(22, -6, 0, 30); lg.quadraticCurveTo(-22, -6, 0, -32); lg.fill();
      lg.strokeStyle = 'rgba(225,255,205,.55)'; lg.lineWidth = 2; lg.beginPath(); lg.moveTo(0, -28); lg.lineTo(0, 28);
      for (let k = -14; k <= 14; k += 9) { lg.moveTo(0, k); lg.lineTo(12, k - 9); lg.moveTo(0, k); lg.lineTo(-12, k - 9); }
      lg.stroke(); lg.restore();
    }
    const leafTex = new THREE.CanvasTexture(leafC); leafTex.colorSpace = THREE.SRGBColorSpace; leafTex.anisotropy = 4;
    const foliageMat = new THREE.MeshStandardMaterial({ map: leafTex, alphaTest: .5, side: THREE.DoubleSide, roughness: .75, emissive: 0x123a12, emissiveIntensity: .55 });
    const crownGeo = (count, rx, ry) => {
      let seed = count; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
      const pos = [], uv = [], nor = [], idx = [], q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3();
      for (let i = 0; i < count; i++) {
        const a = rnd() * 6.283, b = Math.acos(2 * rnd() - 1), d = .55 + .45 * Math.cbrt(rnd()), size = .24 + rnd() * .16;
        c.set(Math.sin(b) * Math.cos(a) * rx, Math.cos(b) * ry, Math.sin(b) * Math.sin(a) * rx).multiplyScalar(d);
        q.setFromEuler(e.set(rnd() * 3.14, rnd() * 3.14, rnd() * 3.14)); n.copy(c).normalize().add(new THREE.Vector3(0, .6, 0)).normalize();
        for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { p.set(x * size, y * size, 0).applyQuaternion(q).add(c); pos.push(p.x, p.y, p.z); uv.push((x + 1) / 2, (y + 1) / 2); nor.push(n.x, n.y, n.z); }
        idx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
      return g;
    };

    const trunkMesh = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.11, 0.22, 2.1, 9), barkMat, tCount);
    const crownLow = new THREE.InstancedMesh(crownGeo(300, 1.3, .95), foliageMat, tCount);
    const crownTop = new THREE.InstancedMesh(crownGeo(170, .9, .75), foliageMat, tCount);
    const shadowRef = Gfx3D.contactShadow(1, 1, 0.44);
    const treeShadows = new THREE.InstancedMesh(new THREE.PlaneGeometry(2.8, 2.8), shadowRef.material, tCount);

    trunkMesh.castShadow = trunkMesh.receiveShadow = true;
    crownLow.castShadow = crownLow.receiveShadow = true;
    crownTop.castShadow = crownTop.receiveShadow = true;
    treeShadows.renderOrder = 1;
    treeShadows.raycast = () => {};

    const leafPalette = [0xffffff, 0xe8f9e4, 0xd8f3dc, 0xf2fce8, 0xcbecc8];
    for (let i = 0; i < tCount; i++) {
      const [tx, tz, sc] = trees[i];
      const ry = (i * 1.618) % (Math.PI * 2);

      dummy.position.set(tx, 1.03 * sc, tz);
      dummy.rotation.set(0, ry, 0);
      dummy.scale.set(sc, sc, sc);
      dummy.updateMatrix();
      trunkMesh.setMatrixAt(i, dummy.matrix);

      dummy.position.set(tx, 2.3 * sc, tz);
      dummy.rotation.set(0, ry, 0);
      dummy.scale.set(sc, sc, sc);
      dummy.updateMatrix();
      crownLow.setMatrixAt(i, dummy.matrix);
      crownLow.setColorAt(i, col.setHex(leafPalette[i % leafPalette.length]));

      dummy.position.set(tx, 3.08 * sc, tz);
      dummy.rotation.set(0, ry + 0.4, 0);
      dummy.scale.set(sc, sc, sc);
      dummy.updateMatrix();
      crownTop.setMatrixAt(i, dummy.matrix);
      crownTop.setColorAt(i, col.setHex(leafPalette[(i + 2) % leafPalette.length]));

      dummy.position.set(tx, 0.011, tz);
      dummy.rotation.set(-Math.PI / 2, 0, 0);
      dummy.scale.set(sc, sc, 1);
      dummy.updateMatrix();
      treeShadows.setMatrixAt(i, dummy.matrix);
    }
    [trunkMesh, crownLow, crownTop, treeShadows].forEach(im => {
      im.instanceMatrix.needsUpdate = true;
      if (im.instanceColor) im.instanceColor.needsUpdate = true;
      im.frustumCulled = false;
      scene.add(im);
    });

    // 2. Instanced Swaying Grass Tufts along park, road verges & yards
    const tuftSpots = [];
    for (let i = 0; i < 128; i++) {
      // Deterministic scatter around lawns & park borders (avoiding road, sidewalks, houses & pond)
      const s1 = Math.sin(i * 12.9898) * 43758.5453;
      const s2 = Math.sin(i * 78.233 + 1.7) * 43758.5453;
      const u = s1 - Math.floor(s1);
      const v = s2 - Math.floor(s2);
      const gx = -22 + u * 44;
      const gz = -7 + v * 25;
      // Exclude road + sidewalks (z 1.1..9.9)
      if (gz > 1.0 && gz < 9.95) continue;
      // Exclude pond terrace (-3.9..3.9, 9.6..14.8)
      if (Math.abs(gx) < 3.9 && gz > 9.5 && gz < 14.9) continue;
      // Exclude house footprints
      if (gz > -5.8 && gz < -0.5 && (Math.abs(gx) < 3.0 || Math.abs(gx + 8.5) < 3.0 || Math.abs(gx - 8.5) < 3.0)) continue;
      if (gz > 9.0 && gz < 14.2 && (Math.abs(gx + 8.5) < 3.0 || Math.abs(gx - 8.5) < 3.0)) continue;
      tuftSpots.push([gx, gz, 0.75 + (i % 5) * 0.14, u * Math.PI * 2]);
    }
    // Add neat tufts bordering the park pond terrace & road shoulders
    [-4.3, -4.1, 4.1, 4.3, -5.2, 5.2, -12.2, 12.2].forEach((gx, idx) => {
      tuftSpots.push([gx, 10.6 + (idx % 3) * 1.3, 1.05, idx * 0.9]);
      tuftSpots.push([gx, 1.02, 0.88, idx * 1.1]);
    });

    const tuftMat = Gfx3D.makePBRMaterial('grass', {
      color: 0x3e8e44, roughness: 0.88,
      sss: { color: 0xa3e635, scale: 0.25 },
      wind: { amp: 0.085, speed: 2.35 }
    });
    tuftMat.name = 'world_grass_tuft_wind';
    const tuftMesh = new THREE.InstancedMesh(new THREE.ConeGeometry(0.14, 0.38, 4), tuftMat, tuftSpots.length);
    tuftMesh.receiveShadow = true;
    tuftMesh.raycast = () => {};
    for (let i = 0; i < tuftSpots.length; i++) {
      const [gx, gz, sc, ry] = tuftSpots[i];
      dummy.position.set(gx, 0.17 * sc, gz);
      dummy.rotation.set(0.08 * Math.sin(i), ry, 0.08 * Math.cos(i));
      dummy.scale.set(sc, sc, sc);
      dummy.updateMatrix();
      tuftMesh.setMatrixAt(i, dummy.matrix);
      tuftMesh.setColorAt(i, col.setHex(leafPalette[i % leafPalette.length]));
    }
    tuftMesh.instanceMatrix.needsUpdate = true;
    if (tuftMesh.instanceColor) tuftMesh.instanceColor.needsUpdate = true;
    tuftMesh.frustumCulled = false;
    scene.add(tuftMesh);

    // 3. Instanced Park Boulders (around pond rim, garden edges & trees)
    const boulderSpots = [
      [-3.25, 10.45, 0.72, 0.45, 0.62], [3.25, 10.45, 0.68, 0.44, 0.6],
      [-3.3, 13.95, 0.78, 0.52, 0.65], [3.3, 13.95, 0.75, 0.48, 0.64],
      [-3.55, 12.1, 0.52, 0.36, 0.48], [3.55, 12.2, 0.55, 0.38, 0.5],
      [-4.9, 14.3, 0.65, 0.42, 0.58], [4.9, 14.2, 0.6, 0.4, 0.55],
      [-13.8, 1.3, 0.66, 0.44, 0.62], [13.9, 1.2, 0.64, 0.4, 0.58],
      [-4.8, -1.6, 0.48, 0.32, 0.44], [4.8, -1.6, 0.5, 0.34, 0.46],
      [-12.2, 9.6, 0.55, 0.38, 0.5], [12.3, 9.7, 0.58, 0.36, 0.52],
      [-2.8, 14.55, 0.44, 0.28, 0.4], [2.75, 14.55, 0.46, 0.3, 0.42]
    ];
    const boulderMat = Gfx3D.makePBRMaterial('slate', { color: 0x6f7c8e, roughness: 0.9, metalness: 0.06 });
    const boulderMesh = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.55, 1), boulderMat, boulderSpots.length);
    boulderMesh.castShadow = boulderMesh.receiveShadow = true;
    const stonePalette = [0xffffff, 0xe2e8f0, 0xd4dde8, 0xf1f5f9];
    // Register collider pohon & batu & pagar & tiang lampu agar karakter tidak pernah tembus
    WORLD_CIRCLES.length = 0;
    TREE_SPOTS.filter(([x, z]) => !(Math.abs(x) > 13.5 && z < 13)).forEach(([tx, tz, sc]) => WORLD_CIRCLES.push([tx, tz, 0.34 * sc]));
    for (let i = 0; i < boulderSpots.length; i++) {
      const [bx, bz, sx, sy, sz] = boulderSpots[i];
      WORLD_CIRCLES.push([bx, bz, Math.max(sx, sz) * 0.44]);
      dummy.position.set(bx, sy * 0.36, bz);
      dummy.rotation.set(i * 0.4, i * 1.1, i * 0.25);
      dummy.scale.set(sx, sy, sz);
      dummy.updateMatrix();
      boulderMesh.setMatrixAt(i, dummy.matrix);
      boulderMesh.setColorAt(i, col.setHex(stonePalette[i % stonePalette.length]));
    }
    boulderMesh.instanceMatrix.needsUpdate = true;
    if (boulderMesh.instanceColor) boulderMesh.instanceColor.needsUpdate = true;
    boulderMesh.frustumCulled = false;
    scene.add(boulderMesh);

    // 4. Instanced Trimmed Garden Hedges framing yards and park plaza
    const hedgeSpots = [
      // Yard dividers north row
      [-5.6, -2.5, 0, 1.3], [-5.6, -4.1, 0, 1.3], [-2.9, -2.5, 0, 1.3], [-2.9, -4.1, 0, 1.3],
      [2.9, -2.5, 0, 1.3], [2.9, -4.1, 0, 1.3], [5.6, -2.5, 0, 1.3], [5.6, -4.1, 0, 1.3],
      // Front yard hedges
      [-11.8, -0.8, Math.PI / 2, 1.2], [11.8, -0.8, Math.PI / 2, 1.2],
      [-10.4, 0.6, Math.PI / 2, 1.35], [-6.6, 0.6, Math.PI / 2, 1.35],
      [-1.9, 0.6, Math.PI / 2, 1.15], [1.9, 0.6, Math.PI / 2, 1.15],
      // South park framing hedges
      [-5.2, 10.1, Math.PI / 2, 1.4], [5.2, 10.1, Math.PI / 2, 1.4],
      [-5.2, 13.6, 0, 1.4], [5.2, 13.6, 0, 1.4],
      [-1.8, 15.2, Math.PI / 2, 1.5], [0, 15.2, Math.PI / 2, 1.5], [1.8, 15.2, Math.PI / 2, 1.5]
    ];
    const hedgeMat = Gfx3D.makePBRMaterial('foliage', {
      color: 0x246b36, repeatX: 2, repeatY: 1, roughness: 0.9,
      sss: { color: 0x86efac, scale: 0.22 }
    });
    hedgeMat.name = 'world_hedge_sss';
    const hedgeMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(0.54, 0.68, 1.25), hedgeMat, hedgeSpots.length);
    hedgeMesh.castShadow = hedgeMesh.receiveShadow = true;
    for (let i = 0; i < hedgeSpots.length; i++) {
      const [hx, hz, ry, len] = hedgeSpots[i];
      const hw = ry === 0 ? 0.28 : 0.62 * len;
      const hd = ry === 0 ? 0.62 * len : 0.28;
      WORLD_AABBS.push([hx - hw, hx + hw, hz - hd, hz + hd]);
      dummy.position.set(hx, 0.34, hz);
      dummy.rotation.set(0, ry, 0);
      dummy.scale.set(1, 1, len);
      dummy.updateMatrix();
      hedgeMesh.setMatrixAt(i, dummy.matrix);
      hedgeMesh.setColorAt(i, col.setHex(leafPalette[i % leafPalette.length]));
    }
    hedgeMesh.instanceMatrix.needsUpdate = true;
    if (hedgeMesh.instanceColor) hedgeMesh.instanceColor.needsUpdate = true;
    hedgeMesh.frustumCulled = false;
    scene.add(hedgeMesh);

    // 5. Instanced Crisp Road Lane Dashes & Crosswalk Stripes
    const dashXs = [];
    for (let x = -28; x <= 28; x += 3.5) {
      if (Math.abs(x) < 2.2) continue; // Keep center crosswalk clean
      dashXs.push(x);
    }
    const dashMesh = new THREE.InstancedMesh(
      new THREE.BoxGeometry(1.85, 0.02, 0.17),
      mat(0xfacc15, 0.62, 0.04),
      dashXs.length
    );
    dashMesh.receiveShadow = true;
    dashMesh.raycast = () => {};
    dashXs.forEach((x, i) => {
      dummy.position.set(x, 0.042, 5.5);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      dashMesh.setMatrixAt(i, dummy.matrix);
    });
    dashMesh.instanceMatrix.needsUpdate = true;
    dashMesh.frustumCulled = false;
    scene.add(dashMesh);

    // Pedestrian crosswalk connecting Rumahmu sidewalk to Park Pond
    const cwCount = 7;
    const cwMesh = new THREE.InstancedMesh(
      new THREE.BoxGeometry(2.4, 0.02, 0.38),
      mat(0xf1f5f9, 0.72, 0.03),
      cwCount
    );
    cwMesh.receiveShadow = true;
    cwMesh.raycast = () => {};
    for (let i = 0; i < cwCount; i++) {
      dummy.position.set(0, 0.042, 3.4 + i * 0.7);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      cwMesh.setMatrixAt(i, dummy.matrix);
    }
    cwMesh.instanceMatrix.needsUpdate = true;
    cwMesh.frustumCulled = false;
    scene.add(cwMesh);

    // 6. Instanced Streetlamp Poles, Bases, Arms & Caps + Individual HDR Globes & Tuned r160 PointLights
    streetLights = [];
    const lampDefs = [
      [-11.5, 2.75, 1], [-3.5, 2.75, 1], [4.5, 2.75, 1], [12.5, 2.75, 1],
      [-6.0, 8.35, -1], [6.0, 8.35, -1]
    ];
    const poleMat = Gfx3D.makePBRMaterial('metal', { color: 0x334155, roughness: 0.42, metalness: 0.85 });
    const baseMat = Gfx3D.makePBRMaterial('metal', { color: 0x1e293b, roughness: 0.55, metalness: 0.78 });

    const lampBases = new THREE.InstancedMesh(new THREE.BoxGeometry(0.32, 0.26, 0.32), baseMat, lampDefs.length);
    const lampPoles = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.055, 0.075, 3.75, 8), poleMat, lampDefs.length);
    const lampArms = new THREE.InstancedMesh(new THREE.BoxGeometry(0.09, 0.09, 0.72), poleMat, lampDefs.length);
    const lampCaps = new THREE.InstancedMesh(new THREE.ConeGeometry(0.28, 0.16, 8), baseMat, lampDefs.length);
    [lampBases, lampPoles, lampArms, lampCaps].forEach(im => {
      im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false;
    });

    const globeGeo = new THREE.SphereGeometry(0.21, 12, 10);
    lampDefs.forEach(([x, z, dir], i) => {
      WORLD_CIRCLES.push([x, z, 0.26]);
      dummy.position.set(x, 0.13, z); dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
      lampBases.setMatrixAt(i, dummy.matrix);

      dummy.position.set(x, 1.98, z); dummy.updateMatrix();
      lampPoles.setMatrixAt(i, dummy.matrix);

      dummy.position.set(x, 3.78, z + dir * 0.33); dummy.updateMatrix();
      lampArms.setMatrixAt(i, dummy.matrix);

      dummy.position.set(x, 3.86, z + dir * 0.64); dummy.updateMatrix();
      lampCaps.setMatrixAt(i, dummy.matrix);

      const globeMat = new THREE.MeshStandardMaterial({
        color: 0xcbd5e1,
        emissive: 0xffe082,
        emissiveIntensity: 0,
        roughness: 0.2
      });
      const bulb = new THREE.Mesh(globeGeo, globeMat);
      bulb.position.set(x, 3.65, z + dir * 0.64);
      scene.add(bulb);

      // Tuned for Three.js r160 physical decay
      const pl = new THREE.PointLight(0xfde68a, 0, 14, 1.5);
      pl.decay = 1.5;
      pl.position.set(x, 3.35, z + dir * 0.64);
      scene.add(pl);

      streetLights.push({ pl, globeMat });
    });
    [lampBases, lampPoles, lampArms, lampCaps].forEach(im => {
      im.instanceMatrix.needsUpdate = true;
      scene.add(im);
    });
  }

  /* ---------- Kolam Taman Dangkal dengan Water Caustics & Planar Reflection ---------- */
  function buildParkPond() {
    const cx = POND.cx, cz = POND.cz;
    const w = 5.1, d = 3.1;

    // Stone plaza terrace surrounding the pond (walkable)
    const plazaMat = Gfx3D.makePBRMaterial('concrete', { color: 0x9aa6b5, repeatX: 4, repeatY: 3, roughness: 0.86 });
    const plaza = box(7.8, 0.05, 5.2, plazaMat, cx, 0.025, cz, false, true);
    plaza.userData.ground = true;
    scene.add(plaza);

    // Dark recessed basin interior liner
    const linerMat = mat(0x0d2b3b, 0.9, 0.05);
    scene.add(box(w + 0.16, 0.22, 0.12, linerMat, cx, 0.11, cz - d / 2 - 0.04, false, true));
    scene.add(box(w + 0.16, 0.22, 0.12, linerMat, cx, 0.11, cz + d / 2 + 0.04, false, true));
    scene.add(box(0.12, 0.22, d + 0.16, linerMat, cx - w / 2 - 0.04, 0.11, cz, false, true));
    scene.add(box(0.12, 0.22, d + 0.16, linerMat, cx + w / 2 + 0.04, 0.11, cz, false, true));

    // Animated shallow-water caustics pond bed
    const pondBed = new THREE.Mesh(new THREE.PlaneGeometry(w, d), Gfx3D.createCausticsMat());
    pondBed.rotation.x = -Math.PI / 2;
    pondBed.position.set(cx, 0.06, cz);
    pondBed.receiveShadow = true;
    pondBed.raycast = () => {};
    scene.add(pondBed);

    // Reflective water surface (High = live planar Reflector over caustics; Low = glossy envMap IBL)
    pondWater = Gfx3D.createReflectiveSurface(w, d, {
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.62,
      reflectOpacity: 0.56,
      reflectColor: 0x7fb4d8
    });
    pondWater.rotation.x = -Math.PI / 2;
    pondWater.position.set(cx, 0.21, cz);
    pondWater.traverse(o => { o.raycast = () => {}; });
    scene.add(pondWater);

    // Instanced stone rim curbing around the pond perimeter
    const rimStones = [];
    const stepX = 0.72, stepZ = 0.70;
    for (let rx = -w / 2 - 0.15; rx <= w / 2 + 0.16; rx += stepX) {
      rimStones.push([cx + rx, cz - d / 2 - 0.18, 0.68, 0.29, 0.36]);
      rimStones.push([cx + rx, cz + d / 2 + 0.18, 0.68, 0.29, 0.36]);
    }
    for (let rz = -d / 2 + 0.25; rz <= d / 2 - 0.24; rz += stepZ) {
      rimStones.push([cx - w / 2 - 0.18, cz + rz, 0.36, 0.29, 0.66]);
      rimStones.push([cx + w / 2 + 0.18, cz + rz, 0.36, 0.29, 0.66]);
    }
    const rimMat = Gfx3D.makePBRMaterial('concrete', { color: 0x7c8899, roughness: 0.84, metalness: 0.05 });
    const rimMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), rimMat, rimStones.length);
    rimMesh.castShadow = rimMesh.receiveShadow = true;
    const dummy = new THREE.Object3D();
    for (let i = 0; i < rimStones.length; i++) {
      const [rx, rz, sx, sy, sz] = rimStones[i];
      dummy.position.set(rx, sy * 0.5, rz);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(sx, sy, sz);
      dummy.updateMatrix();
      rimMesh.setMatrixAt(i, dummy.matrix);
    }
    rimMesh.instanceMatrix.needsUpdate = true;
    rimMesh.frustumCulled = false;
    scene.add(rimMesh);

    // Center decorative stone fountain pedestal inside the pond
    const stonePedMat = Gfx3D.makePBRMaterial('marble', { color: 0x94a3b8, roughness: 0.42, metalness: 0.1 });
    const pedBase = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.52, 0.32, 12), stonePedMat);
    pedBase.position.set(cx, 0.20, cz); pedBase.castShadow = true; pedBase.receiveShadow = true; scene.add(pedBase);
    const pedCol = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.46, 10), stonePedMat);
    pedCol.position.set(cx, 0.52, cz); pedCol.castShadow = true; scene.add(pedCol);
    const pedBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.18, 0.14, 12), stonePedMat);
    pedBowl.position.set(cx, 0.74, cz); pedBowl.castShadow = true; scene.add(pedBowl);

    // Two cozy park benches flanking the pond
    const benchWood = Gfx3D.makePBRMaterial('wood', { color: 0x8a5a36, roughness: 0.8 });
    const benchIron = Gfx3D.makePBRMaterial('metal', { color: 0x1e293b, roughness: 0.48, metalness: 0.85 });
    [[-4.25, cz, Math.PI / 2], [4.25, cz, -Math.PI / 2]].forEach(([bx, bz, ry]) => {
      const b = new THREE.Group();
      b.add(box(1.45, 0.08, 0.46, benchWood, 0, 0.44, 0));
      const back = box(1.45, 0.38, 0.07, benchWood, 0, 0.72, -0.22);
      back.rotation.x = -0.18; b.add(back);
      b.add(box(0.08, 0.44, 0.42, benchIron, -0.58, 0.22, 0));
      b.add(box(0.08, 0.44, 0.42, benchIron, 0.58, 0.22, 0));
      b.position.set(bx, 0, bz);
      b.rotation.y = ry;
      scene.add(b);
    });
  }

  /* ---------- Sky Dome Horizon Blend & Day/Night/Weather IBL ---------- */
  function syncSkyDome(env, mood) {
    if (!skyDome || lastSkyMood === mood) return;
    lastSkyMood = mood;
    const c = document.createElement('canvas');
    c.width = 64; c.height = 256;
    const g = c.getContext('2d');
    const fogCss = hexCss(env.fog);
    const gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0.0, env.top);
    gr.addColorStop(0.32, env.mid);
    gr.addColorStop(0.47, fogCss);
    gr.addColorStop(0.56, fogCss);
    gr.addColorStop(1.0, env.gnd);
    g.fillStyle = gr;
    g.fillRect(0, 0, 64, 256);

    const nextTex = new THREE.CanvasTexture(c);
    if (THREE.SRGBColorSpace) nextTex.colorSpace = THREE.SRGBColorSpace;
    skyDome.material.map = nextTex;
    skyDome.material.needsUpdate = true;
    if (skyTex) skyTex.dispose();
    skyTex = nextTex;
  }

  function updateWorldDayNight(force = false) {
    if (!scene || !renderer) return;
    const m = ((typeof P !== 'undefined' && P && typeof P.minutes === 'number') ? P.minutes : 480) % 1440;
    const w = getWeather();
    const night = m >= 1140 || m < 360;
    const dusk = (m >= 1020 && m < 1140) || (m >= 360 && m < 450);
    const mood = w === 'hujan'
      ? 'rain'
      : (w === 'mendung'
        ? (night ? 'night' : 'overcast')
        : (night ? 'night' : (dusk ? 'dusk' : 'day')));
    const stateKey = `${mood}|${w}|${night ? 1 : 0}|${dusk ? 1 : 0}`;
    if (!force && stateKey === lastEnvState) return;
    lastEnvState = stateKey;

    const env = Gfx3D.buildEnv(renderer, mood, 'world');
    if (env.envMap) scene.environment = env.envMap;

    // Darken rain slightly at night while preserving rainy IBL mood
    const fogHex = (w === 'hujan' && night) ? 0x0c1424 : env.fog;
    const fogD = env.fogD;
    scene.background = new THREE.Color(fogHex);
    scene.fog = new THREE.FogExp2(fogHex, fogD);
    syncSkyDome({ ...env, fog: fogHex }, stateKey);

    if (worldHemi) {
      worldHemi.color.setHex(env.hSky);
      worldHemi.groundColor.setHex(env.hGnd);
      worldHemi.intensity = (w === 'hujan' && night) ? env.hI * 0.65 : env.hI;
    }
    if (worldSun) {
      worldSun.color.setHex(env.sun);
      worldSun.intensity = (w === 'hujan' && night) ? env.sunI * 0.55 : env.sunI;
      if (dusk) { sunOffX = 16; sunOffY = 12; sunOffZ = 10; }
      else if (night) { sunOffX = -10; sunOffY = 18; sunOffZ = 12; }
      else { sunOffX = 12; sunOffY = 20; sunOffZ = 11; }
    }

    // Streetlamps & glowing windows turn on with HDR emission (> 1.08 bloom threshold) at dusk/night/rain
    const lampsOn = (m >= 1020 || m < 360) || w === 'hujan';
    streetLights.forEach(({ pl, globeMat }) => {
      if (lampsOn) {
        pl.intensity = night ? 6.5 : (w === 'hujan' ? 6.5 : 5.8);
        globeMat.emissiveIntensity = night ? 2.75 : (w === 'hujan' ? 2.35 : 2.15);
        globeMat.color.setHex(0xfffbeb);
        if (globeMat.toneMapped !== false) { globeMat.toneMapped = false; globeMat.needsUpdate = true; }
      } else {
        pl.intensity = 0;
        globeMat.emissiveIntensity = 0;
        globeMat.color.setHex(0xcbd5e1);
        if (globeMat.toneMapped !== true) { globeMat.toneMapped = true; globeMat.needsUpdate = true; }
      }
    });

    windowGlowMats.forEach(({ mat: wm, glowColor, isOffice, isCafe }) => {
      if (lampsOn) {
        wm.color.setHex(glowColor);
        wm.emissive.setHex(glowColor);
        wm.emissiveIntensity = night ? (isOffice ? 2.55 : 2.4) : (isCafe ? 2.2 : 2.05);
        if (wm.toneMapped !== false) { wm.toneMapped = false; wm.needsUpdate = true; }
      } else {
        wm.color.setHex(isOffice ? 0x38bdf8 : 0x7dd3fc);
        wm.emissive.setHex(0x1e3a5f);
        wm.emissiveIntensity = 0.08;
        if (wm.toneMapped !== true) { wm.toneMapped = true; wm.needsUpdate = true; }
      }
    });

    if (rainLines) rainLines.visible = w === 'hujan';
  }

  function buildWorld() {
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0xbfd9f2);
    scene.fog = new THREE.FogExp2(0xbfd9f2, 0.011);

    cam = new THREE.PerspectiveCamera(46, 1, 0.1, 150);
    ray = new THREE.Raycaster();
    mouse = new THREE.Vector2();
    camPosCur = new THREE.Vector3();
    camPosTgt = new THREE.Vector3();
    camLookCur = new THREE.Vector3();
    camLookTgt = new THREE.Vector3();

    // Post-processing pipeline (ACESFilmic + SRGB + SSAOPass + UnrealBloomPass threshold 1.08)
    pipeline = Gfx3D.createPipeline(renderer, scene, cam, {
      exposure: 1.04,
      bloomStrength: 0.16,
      bloomRadius: 0.25,
      bloomThreshold: 1.15,
      ssaoRadius: 0.75
    });

    // Subtle procedural sky dome whose horizon band seamlessly matches scene.fog
    skyDome = new THREE.Mesh(
      new THREE.SphereGeometry(125, 24, 14),
      new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.BackSide, fog: false, depthWrite: false })
    );
    skyDome.raycast = () => {};
    scene.add(skyDome);

    // Hemisphere + tight player-following DirectionalLight shadows
    worldHemi = new THREE.HemisphereLight(0xbad9ff, 0x475569, 0.85);
    scene.add(worldHemi);

    worldSun = new THREE.DirectionalLight(0xfff5e4, 2.35);
    worldSun.position.set(sunOffX, sunOffY, sunOffZ);
    worldSun.castShadow = true;
    const initMapSz = Gfx3D.quality() === 'high' ? 2048 : 1024;
    worldSun.shadow.mapSize.set(initMapSz, initMapSz);
    worldSun.shadow.bias = -0.0005;
    worldSun.shadow.normalBias = 0.03;
    worldSun.shadow.camera.left = -15;
    worldSun.shadow.camera.right = 15;
    worldSun.shadow.camera.top = 15;
    worldSun.shadow.camera.bottom = -15;
    worldSun.shadow.camera.near = 1;
    worldSun.shadow.camera.far = 52;
    worldSun.shadow.camera.updateProjectionMatrix();
    scene.add(worldSun);
    scene.add(worldSun.target);

    // Grass terrain (repeat 16x16, high anisotropy) + distant meadow skirt fading seamlessly into horizon fog
    const grassMat = Gfx3D.makePBRMaterial('grass', { color: 0x3b7b43, repeatX: 16, repeatY: 16, aniso: 8, roughness: 0.94, metalness: 0.04 });
    const grass = box(68, 0.2, 68, grassMat, 0, -0.1, 4, false, true);
    grass.userData.ground = true;
    scene.add(grass);

    const skirtMat = Gfx3D.makePBRMaterial('grass', { color: 0x397540, repeatX: 32, repeatY: 32, aniso: 4, roughness: 0.96, metalness: 0.02 });
    const skirt = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), skirtMat);
    skirt.rotation.x = -Math.PI / 2;
    skirt.position.set(0, -0.02, 4);
    skirt.raycast = () => {};
    scene.add(skirt);

    // Asphalt road (repeat 12x2) + concrete curbs + north & south concrete sidewalks (repeat 10x1)
    const roadMat = Gfx3D.makePBRMaterial('asphalt', { color: 0x262d38, repeatX: 12, repeatY: 2, aniso: 8, roughness: 0.92, metalness: 0.06 });
    const road = box(68, 0.04, 5.2, roadMat, 0, 0.02, 5.5, false, true);
    road.userData.ground = true;
    scene.add(road);

    const sidewalkMat = Gfx3D.makePBRMaterial('concrete', { color: 0x94a3b8, repeatX: 10, repeatY: 1, aniso: 8, roughness: 0.88, metalness: 0.04 });
    { // pola conblock
      const c = document.createElement('canvas'); c.width = 256; c.height = 64;
      const q = c.getContext('2d'); q.fillStyle = '#6b7280'; q.fillRect(0, 0, 256, 64);
      for (let y = 0; y < 4; y++) for (let x = -1; x < 8; x++) {
        const v = 196 + ((x * 37 + y * 53 + 97) % 44);
        q.fillStyle = `rgb(${v},${v - 4},${v - 10})`; q.fillRect(x * 32 + (y % 2 ? 16 : 0) + 1, y * 16 + 1, 30, 14);
      }
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(34, 1); t.anisotropy = 8;
      sidewalkMat.map = t; sidewalkMat.bumpMap = t; sidewalkMat.bumpScale = 0.8; sidewalkMat.roughnessMap = null; sidewalkMat.color.set(0xb9c0cc);
    }
    const walkNorth = box(68, 0.06, 1.6, sidewalkMat, 0, 0.03, 2.05, false, true);
    walkNorth.userData.ground = true;
    scene.add(walkNorth);

    const walkSouth = box(68, 0.06, 1.45, sidewalkMat, 0, 0.03, 8.9, false, true);
    walkSouth.userData.ground = true;
    scene.add(walkSouth);

    // Raised road curbs
    const curbMat = Gfx3D.makePBRMaterial('concrete', { color: 0x7b8798, repeatX: 16, repeatY: 1, roughness: 0.9 });
    scene.add(box(68, 0.09, 0.16, curbMat, 0, 0.045, 2.88, false, true));
    scene.add(box(68, 0.09, 0.16, curbMat, 0, 0.045, 8.12, false, true));

    // Bangunan interaktif Perumahan DBA (PBR plaster, brick, wood, metal roofs + HDR windows)
    windowGlowMats = [];
    scene.add(makeHouse(0, -3.2, { wallPreset: 'plaster', wallColor: 0xe2e8f0, roofColor: 0x0284c7, title: 'Rumahmu', tag: 'home', rotY: 0, style: 'house' }));
    scene.add(makeHouse(-8.5, -3.2, { wallPreset: 'plaster', wallColor: 0xfef3c7, roofColor: 0xbe123c, title: 'Rumah Sari', tag: 'sari', rotY: 0, style: 'house' }));
    scene.add(makeHouse(8.5, -3.2, { wallPreset: 'metal', wallColor: 0x1e293b, roofColor: 0x0ea5e9, title: 'Kantor & Server', tag: 'office', rotY: 0, style: 'office' }));
    scene.add(makeHouse(-8.5, 11.5, { wallPreset: 'wood', wallColor: 0x5c341d, roofColor: 0xd97706, title: 'Kafe DBA', tag: 'cafe', rotY: Math.PI, style: 'cafe' }));
    scene.add(makeHouse(8.5, 11.5, { wallPreset: 'plaster', wallColor: 0xf1f5f9, roofColor: 0x7e22ce, title: 'Rumah Nadia', tag: 'nadia', rotY: Math.PI, style: 'house' }));

    buildTown();
    syncHome();

    // Scenic stone-rimmed Shallow Park Pond with animated caustics & planar reflection
    buildParkPond();

    // Instanced trees, grass tufts, boulders, hedges, road markings & streetlamps
    buildInstancedProps();

    // Pooled particle engine (footstep dust, rain ground splashes, fountain mist, drifting leaves)
    particlePool = Gfx3D.createParticlePool(scene, 140, { opacity: 0.68 });
    if (particlePool?.mesh) particlePool.mesh.raycast = () => {};

    // Partikel hujan 3D seluruh area perumahan (LineSegments 1 draw call)
    const rainCount = 420;
    const rainPos = new Float32Array(rainCount * 6);
    rainData = [];
    for (let i = 0; i < rainCount; i++) {
      const rx = (Math.random() - 0.5) * 44;
      const ry = Math.random() * 16;
      const rz = -8 + Math.random() * 26;
      const spd = 13 + Math.random() * 6;
      rainData.push({ x: rx, y: ry, z: rz, spd });
      const idx = i * 6;
      rainPos[idx] = rx; rainPos[idx + 1] = ry; rainPos[idx + 2] = rz;
      rainPos[idx + 3] = rx - 0.12; rainPos[idx + 4] = ry - 0.62; rainPos[idx + 5] = rz;
    }
    const rainGeo = new THREE.BufferGeometry();
    rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
    rainLines = new THREE.LineSegments(rainGeo, new THREE.LineBasicMaterial({ color: 0xcbe8ff, transparent: true, opacity: 0.58 }));
    rainLines.visible = false;
    rainLines.raycast = () => {};
    scene.add(rainLines);

    // Player articulated avatar
    const pName = (typeof P !== 'undefined' && P?.name) ? P.name : 'DBA';
    const pRank = typeof rank === 'function' ? rank() : '';
    const pCol = (typeof AVATARS !== 'undefined' && typeof P !== 'undefined') ? (AVATARS[P.avatar] || AVATARS.sky) : '#0284c7';
    const pHair = (typeof P !== 'undefined' && P?.hairColor) ? P.hairColor : 0x1e1410;
    const pGender = (typeof P !== 'undefined' && P?.gender) ? P.gender : '';
    meAv = makeAvatar(pCol, pName, pRank, pHair, pGender);
    meG = meAv.g; meTorsoM = meAv.tm; meHairM = meAv.hm;
    meG.position.set(myPos.x, 0, myPos.z);
    scene.add(meG);

    // AI Neighbors & Kak Dini Tutor 3D
    NPCS_OUT.forEach(n => {
      const a = makeAvatar(n.color, n.name, n.msg, n.hair, n.gender);
      a.g.position.set(n.x, 0, n.z);
      a.g.traverse(o => { o.userData.npcId = n.npcId; o.userData.npcName = n.name; });
      scene.add(a.g);
      others[n.id] = { ...a, x: n.x, z: n.z, rot: 0, isNpc: true, baseX: n.x, stationary: !!n.stationary };
      if (n.stationary) WORLD_CIRCLES.push([n.x, n.z, 0.42]);
    });

    // 3D Floating Golden Quest Waypoint Beacon di Perumahan
    beaconG = new THREE.Group();
    const bRingM = new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xfbbf24, emissiveIntensity: 2.0, roughness: 0.25, toneMapped: false });
    const bRing = new THREE.Mesh(new THREE.TorusGeometry(0.65, 0.055, 10, 28), bRingM);
    bRing.rotation.x = Math.PI / 2; bRing.position.y = 0.08;
    const bDia = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xfde047, emissiveIntensity: 2.2, roughness: 0.2, toneMapped: false }));
    bDia.position.y = 2.6;
    const bBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.35, 2.3, 12, 1, true), new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false }));
    bBeam.position.y = 1.2;
    beaconG.add(bRing, bDia, bBeam);
    beaconG.userData = { ring: bRing, diamond: bDia };
    beaconG.traverse(o => { o.raycast = () => {}; });
    beaconG.visible = false;
    scene.add(beaconG);

    if (companionCfg) spawnCompanion();
    updateWorldDayNight(true);
  }

  function getFriendPool() {
    const src = (typeof VISITORS !== 'undefined' && Array.isArray(VISITORS) && VISITORS.length) ? VISITORS : DEFAULT_FRIENDS;
    const nadia = src.find(v => v.id === 'nadia' || /nadia/i.test(v.name || ''));
    return nadia ? [nadia, ...src.filter(v => v !== nadia)] : src;
  }

  function openCafe() {
    if (typeof QuestSys !== 'undefined') QuestSys.complete('q6_cafe');
    const m = $('#modal');
    const menu = [
      ['Kopi Susu Gula Aren', 18000, 35, 20, '<i class="fa-solid fa-mug-hot"></i>'],
      ['Matcha Latte', 22000, 25, 35, '<i class="fa-solid fa-mug-saucer"></i>'],
      ['Croissant Hangat', 15000, 40, 10, '<i class="fa-solid fa-bread-slice"></i>']
    ];
    const friends = getFriendPool();
    const hasComp = !!companionCfg;
    m.innerHTML = `<div class="mbox">
      <div class="row" style="margin-bottom:8px"><h3 style="flex:1;margin:0"><i class="fa-solid fa-mug-hot"></i> Kafe DBA</h3><span class="tag ok">RAIE Rp${P.money.toLocaleString('id')}</span><button data-close aria-label="Tutup"><i class="fa-solid fa-xmark"></i></button></div>
      <div class="card"><b>Menu Kafe</b>
        ${menu.map(([n, pr, en, fo, icHtml], i) => `<div class="row" style="margin-top:8px"><span style="font-size:18px;width:26px;text-align:center;color:var(--acc)">${icHtml}</span><div style="flex:1"><b>${n}</b><div class="mut" style="font-size:11.5px">+${en} Energi, +${fo} Fokus</div></div><button class="pri" data-cf="${i}">Rp${pr.toLocaleString('id')}</button></div>`).join('')}
      </div>
      <div class="card"><b><i class="fa-solid fa-laptop-code"></i> Work From Cafe (WFC)</b>
        <p class="mut" style="font-size:12px;margin:4px 0 8px">Buka laptop langsung dari meja kafe dengan Wi-Fi kencang & aroma kopi untuk bonus +15 Fokus dan mode WFC (+25% Fokus)!</p>
        <button class="pri" id="cfWfc" style="width:100%"><i class="fa-solid fa-laptop"></i> WFC: Buka Laptop di Kafe (+25% Fokus)</button>
      </div>
      <div class="card"><b><i class="fa-solid fa-user-group"></i> Nongkrong Bareng Teman</b>
        <p class="mut" style="font-size:12px;margin:4px 0 8px">${hasComp ? `<i class="fa-solid fa-circle-check" style="color:var(--ok)"></i> Sedang ditemani <b>${safeEsc(companionCfg.name)}</b> keliling perumahan.` : 'Ajak teman ngopi bareng di kafe dan jalan menemanimu di perumahan (+10 Fokus)!'}</p>
        <div class="row" style="gap:6px">
          <button class="pri" id="cfFriend" style="flex:1"><i class="fa-solid fa-user-plus"></i> Ajak Teman Nongkrong di Kafe</button>
          ${hasComp ? '<button id="cfBye"><i class="fa-solid fa-user-xmark"></i> Pamit</button>' : ''}
        </div>
        <div class="row" style="margin-top:8px;gap:6px;flex-wrap:wrap">
          ${friends.map((f, i) => `<button data-pick="${i}" style="font-size:11.5px;padding:4px 9px"><i class="fa-solid fa-user"></i> ${safeEsc(f.name)}</button>`).join('')}
        </div>
      </div>
      <div class="card"><b><i class="fa-solid fa-briefcase"></i> Proyek Kilat Klien Kafe</b>
        <p class="mut" style="font-size:12px;margin:4px 0 8px">Bantu klien di kafe menyelesaikan Tantangan Cepat SQL berbatas waktu (90 detik) untuk bonus gaji +Rp100.000 & +100 XP!</p>
        <button class="pri" id="cfChallenge" style="width:100%"><i class="fa-solid fa-bolt"></i> Mulai Tantangan Cepat SQL</button>
      </div>
    </div>`;
    m.hidden = false;
    const close = () => { m.hidden = true; };
    $('[data-close]', m).onclick = close;
    m.onclick = e => { if (e.target === m) close(); };
    $$('[data-cf]', m).forEach(b => b.onclick = () => {
      const [n, pr, en, fo] = menu[+b.dataset.cf];
      if (P.money < pr) return toast('Saldo RAIE belum cukup!', true);
      P.money -= pr;
      if (typeof logRaie === 'function') logRaie(-pr, `Kafe DBA · ${n}`);
      tick(10, en, fo); beep('ok'); save(); toast(`Menikmati ${n}! Energi & fokus naik.`); openCafe();
    });
    $('#cfWfc', m).onclick = () => {
      P.wfcBonus = true;
      if (typeof tick === 'function') tick(5, 0, 15, 0);
      else P.focus = Math.min(100, (P.focus || 0) + 15);
      if (typeof beep === 'function') beep('ok');
      if (typeof save === 'function') save();
      close();
      active = false; keys = {}; target = null;
      if (typeof Cloud !== 'undefined' && Cloud.online && typeof uid !== 'undefined' && uid) {
        Cloud.db.ref('dbsim/world/' + uid).remove().catch(() => {});
      }
      const wrap = $('#world'); if (wrap) wrap.style.display = 'none';
      if (typeof showOS === 'function') showOS(true);
      toast('Mode WFC aktif di Kafe DBA! +15 Fokus & bonus +25% Fokus.');
    };
    const inviteFriend = f => {
      setCompanion({ name: f.name, color: f.color, hair: f.hair, gender: f.gender });
      if (typeof tick === 'function') tick(5, 0, 10, 0);
      else P.focus = Math.min(100, (P.focus || 0) + 10);
      if (typeof beep === 'function') beep('ok');
      if (typeof save === 'function') save();
      close();
      toast(`${f.name}: "Asyik! Yuk nongkrong & jalan bareng di sekitar Kafe DBA!" (+10 Fokus)`);
    };
    $('#cfFriend', m).onclick = () => {
      const f = !companionCfg ? friends[0] : friends[(++compIdx) % friends.length];
      inviteFriend(f);
    };
    $$('[data-pick]', m).forEach(b => b.onclick = () => {
      const i = +b.dataset.pick;
      compIdx = i;
      inviteFriend(friends[i] || friends[0]);
    });
    const byeBtn = $('#cfBye', m);
    if (byeBtn) byeBtn.onclick = () => {
      const nm = companionCfg?.name || 'Teman';
      setCompanion(null);
      if (typeof beep === 'function') beep('click');
      toast(`${nm} berpamitan pulang duluan.`);
      openCafe();
    };
    $('#cfChallenge', m).onclick = () => { close(); exit(); startSpeedChallenge(); };
  }

  function openOffice() {
    if (typeof QuestSys !== 'undefined') QuestSys.complete('q7_office');
    const m = $('#modal'), claimed = P.lastShiftDay === P.day;
    m.innerHTML = `<div class="mbox">
      <div class="row" style="margin-bottom:8px"><h3 style="flex:1;margin:0"><i class="fa-solid fa-building"></i> Kantor & Gedung Server DBA</h3><button data-close aria-label="Tutup"><i class="fa-solid fa-xmark"></i></button></div>
      <div class="card"><b><i class="fa-solid fa-clipboard-check"></i> Absen Shift Harian (Hari ${P.day})</b>
        <p class="mut" style="font-size:12px;margin:4px 0 8px">Cek server harian dan klaim tunjangan kehadiran +Rp75.000 RAIE setiap hari!</p>
        <button class="pri" id="offShift" ${claimed ? 'disabled' : ''} style="width:100%">${claimed ? '<i class="fa-solid fa-circle-check"></i> Sudah Absen Hari Ini' : '<i class="fa-solid fa-check"></i> Absen Shift (+Rp75.000 RAIE)'}</button>
      </div>
      <div class="card"><b><i class="fa-solid fa-bolt"></i> Tantangan Cepat SQL (90 Detik)</b>
        <p class="mut" style="font-size:12px;margin:4px 0 8px">Uji kecepatan query SQL-mu di ruang server kantor. Hadiah: +Rp100.000 RAIE & +100 XP!</p>
        <button class="pri" id="offChallenge" style="width:100%"><i class="fa-solid fa-bolt"></i> Mulai Tantangan Cepat</button>
      </div>
    </div>`;
    m.hidden = false;
    const close = () => { m.hidden = true; };
    $('[data-close]', m).onclick = close;
    m.onclick = e => { if (e.target === m) close(); };
    $('#offShift', m).onclick = () => {
      P.lastShiftDay = P.day; P.money += 75000; P.xp += 25;
      if (typeof logRaie === 'function') logRaie(75000, 'Tunjangan Shift Kantor DBA');
      beep('ok'); save(); publishScore();
      toast('Absen shift berhasil! +Rp75.000 RAIE & +25 XP'); openOffice();
    };
    $('#offChallenge', m).onclick = () => { close(); exit(); startSpeedChallenge(); };
  }

  /* ---------- Mall, wisata, dan upgrade rumah ---------- */
  let homeG = null, wheelG = null;
  function sign(text, x, y, z, w = 6, bg = '#0f172a') {
    const c = document.createElement('canvas'); c.width = 512; c.height = 96;
    const g = c.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, 512, 96);
    g.fillStyle = '#fff'; g.font = 'bold 44px Inter,system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 256, 50);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 96 / 512), new THREE.MeshBasicMaterial({ map: tex }));
    m.position.set(x, y, z); return m;
  }
  function buildTown() {
    const mall = new THREE.Group();
    const wall = mat(0xe7ddd0, 0.8), glass = new THREE.MeshStandardMaterial({ color: 0x60a5fa, roughness: 0.12, metalness: 0.6, emissive: 0x1d4ed8, emissiveIntensity: 0.25 });
    mall.add(box(9, 5.2, 3.6, wall, 0, 2.6, 0), box(9.3, 0.35, 3.9, mat(0x334155, 0.5), 0, 5.35, 0));
    for (let i = -3; i <= 3; i++) { if (i) mall.add(box(0.95, 1.5, 0.06, glass, i * 1.2, 1.1, 1.82, false)); mall.add(box(0.95, 1.3, 0.06, glass, i * 1.2, 3.2, 1.82, false)); }
    mall.add(box(1.4, 2.0, 0.08, mat(0x0f172a, 0.3, 0.6), 0, 1.0, 1.82), box(2.6, 0.16, 1.0, mat(0xdc2626, 0.6), 0, 2.2, 2.2), sign('DBA TOWN SQUARE', 0, 4.55, 1.86, 6, '#b91c1c'));
    mall.position.set(20, 0, -2.9); scene.add(mall);
    WORLD_AABBS.push([15.5, 24.5, -4.7, -1.05]);
    const park = new THREE.Group();
    wheelG = new THREE.Group(); wheelG.position.set(0, 4.2, 0);
    const steel = mat(0xf8fafc, 0.4, 0.5);
    wheelG.add(new THREE.Mesh(new THREE.TorusGeometry(3.1, 0.09, 8, 48), steel));
    const cabins = [0xef4444, 0xfacc15, 0x22c55e, 0x3b82f6, 0xa855f7, 0xec4899, 0x14b8a6, 0xf97316];
    cabins.forEach((col, i) => {
      const a = i / cabins.length * Math.PI * 2, spoke = box(0.07, 3.1, 0.07, steel, Math.cos(a) * 1.55, Math.sin(a) * 1.55, 0);
      spoke.rotation.z = a - Math.PI / 2; wheelG.add(spoke);
      const cab = box(0.75, 0.65, 0.6, mat(col, 0.5), Math.cos(a) * 3.1, Math.sin(a) * 3.1, 0); cab.userData.cab = true; wheelG.add(cab);
    });
    wheelG.children[0].onBeforeRender = () => { const r = performance.now() * 0.00012; wheelG.rotation.z = r; wheelG.children.forEach(o => { if (o.userData.cab) o.rotation.z = -r; }); };
    for (const s of [-1, 1]) { const leg = box(0.18, 4.6, 0.18, mat(0x64748b, 0.4, 0.7), s * 1.0, 2.1, -0.3); leg.rotation.z = s * 0.44; park.add(leg); }
    park.add(wheelG, sign('WISATA BUKIT DATA', 0, 0.75, 1.5, 4.6, '#047857'));
    park.position.set(-20, 0, -3); scene.add(park);
    WORLD_AABBS.push([-23.4, -16.6, -4.5, -1.3]);
  }
  function syncHome() {
    if (!scene) return;
    if (homeG) scene.remove(homeG);
    homeG = new THREE.Group();
    const own = P.home || {};
    if (own.yard) {
      const wood = mat(0xf1f5f9, 0.8);
      for (const x of [-3.5, 3.5]) { for (let z = -1.4; z <= 0.9; z += 0.45) homeG.add(box(0.09, 0.7, 0.09, wood, x, 0.35, z)); homeG.add(box(0.05, 0.08, 2.4, wood, x, 0.55, -0.27)); }
      for (let i = 0; i < 14; i++) {
        const x = (i < 7 ? -3.1 : 1.3) + (i % 7) * 0.3, f = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), mat([0xf43f5e, 0xfacc15, 0xc084fc][i % 3], 0.7));
        f.position.set(x, 0.25, -1.2); homeG.add(f, box(0.04, 0.22, 0.04, mat(0x15803d), x, 0.11, -1.2));
      }
    }
    if (own.car) {
      const car = new THREE.Group(), paint = mat(0xdc2626, 0.25, 0.6), tyre = mat(0x111827, 0.9);
      car.add(box(1.5, 0.5, 2.6, paint, 0, 0.55, 0), box(1.36, 0.45, 1.35, paint, 0, 1.0, -0.12), box(1.4, 0.3, 1.2, mat(0x93c5fd, 0.1, 0.7), 0, 1.02, -0.12));
      for (const x of [-0.76, 0.76]) for (const z of [-0.85, 0.85]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.18, 16), tyre); w.rotation.z = Math.PI / 2; w.position.set(x, 0.3, z); car.add(w); }
      for (const x of [-0.45, 0.45]) car.add(box(0.28, 0.14, 0.04, new THREE.MeshBasicMaterial({ color: 0xfef9c3 }), x, 0.6, 1.31, false));
      car.position.set(4.6, 0, 0.1); car.name = 'mycar'; homeG.add(car);
    }
    if (own.floor2) {
      homeG.add(box(4.2, 1.9, 2.6, mat(0xe2e8f0, 0.85), 0, 4.55, -3.4), box(4.5, 0.3, 2.9, mat(0x0284c7, 0.5, 0.5), 0, 5.65, -3.4));
      for (const x of [-1.1, 1.1]) homeG.add(box(0.9, 0.8, 0.06, new THREE.MeshBasicMaterial({ color: 0xfde68a }), x, 4.6, -2.07, false));
    }
    scene.add(homeG);
  }

  function syncRemoteAvatars() {
    if (!scene) return;
    const now = Date.now();
    Object.keys(others).forEach(id => {
      if (others[id].isNpc) return;
      const d = remoteData[id];
      if (!d || id === uid || now - (d.ts || 0) > 120000) {
        scene.remove(others[id].g);
        disposeLabel(others[id].lb);
        delete others[id];
      }
    });
    Object.entries(remoteData).forEach(([id, d]) => {
      if (!d || id === uid || now - (d.ts || 0) > 120000) return;
      if (!others[id]) {
        const av = makeAvatar(AVATARS[d.avatar] || '#38bdf8', d.name || 'DBA', d.msg || d.rank || '', d.hair || 0x1e1410, d.gender || '');
        av.g.position.set(d.x || 0, 0, d.z || 4);
        av.g.traverse(o => { o.userData.playerId = id; o.userData.playerName = d.name || 'DBA'; });
        scene.add(av.g);
        others[id] = { ...av, tx: d.x || 0, tz: d.z || 4, rot: d.rot || 0, msg: d.msg || '' };
      } else {
        others[id].tx = d.x || 0; others[id].tz = d.z || 4;
        if (others[id].msg !== (d.msg || '')) {
          others[id].msg = d.msg || '';
          others[id].g.remove(others[id].lb.sprite);
          disposeLabel(others[id].lb);
          others[id].lb = makeLabel(d.name || 'DBA', d.msg || d.rank || '');
          others[id].g.add(others[id].lb.sprite);
        }
      }
    });
    const cnt = Object.values(others).filter(o => !o.isNpc).length;
    const el = $('#worldOnline'); if (el) el.innerHTML = `<i class="fa-solid fa-users"></i> ${cnt + 1} pemain`;
  }

  function pushPresence(force) {
    if (typeof Cloud === 'undefined' || !Cloud.online || typeof uid === 'undefined' || !uid || !active) return;
    const msg = Date.now() < myMsgUntil ? myMsg : '';
    if (!force && syncT < 0.4) return;
    syncT = 0;
    Cloud.db.ref('dbsim/world/' + uid).set({
      name: P.name.slice(0, 24), x: Math.round(myPos.x * 10) / 10, z: Math.round(myPos.z * 10) / 10,
      rot: Math.round(myPos.rot * 10) / 10, avatar: P.avatar || 'sky', rank: rank(), msg, ts: Date.now()
    }).catch(() => {});
  }

  function emitFootDust(x, z, rot, side, sprinting) {
    if (!particlePool) return;
    const fx = x + Math.cos(rot) * side * 0.14;
    const fz = z - Math.sin(rot) * side * 0.14;
    const isRain = curWeather === 'hujan';
    const onPaved = (z > 1.2 && z < 9.65) || (Math.abs(x) < 3.9 && z > 9.6 && z < 14.8);
    const colHex = isRain ? 0xbae6fd : (onPaved ? 0xcbd5e1 : 0xa3be7c);
    const count = sprinting ? 3 : 2;
    for (let i = 0; i < count; i++) {
      particlePool.emit(
        fx + (Math.random() - 0.5) * 0.12,
        0.04,
        fz + (Math.random() - 0.5) * 0.12,
        (Math.random() - 0.5) * (isRain ? 1.1 : 0.65),
        (isRain ? 1.15 : 0.45) + Math.random() * 0.45,
        (Math.random() - 0.5) * (isRain ? 1.1 : 0.65),
        isRain ? 0.34 : 0.48,
        sprinting ? 0.9 : 0.65,
        0.08,
        colHex,
        isRain ? -4.8 : -0.75
      );
    }
  }

  /* ---------- Main 60 FPS Zero-GC Animation Loop ---------- */
  function animate(now) {
    raf = requestAnimationFrame(animate);
    if (!active || !renderer || document.hidden) { lastAnim = now; return; }
    const t = now * 0.001;
    const dt = Math.min(0.05, Math.max(0.001, (now - (lastAnim || now)) / 1000));
    lastAnim = now;
    syncT += dt;
    stepSoundCd = Math.max(0, stepSoundCd - dt);

    // Sync weather & time-of-day live
    if (typeof P !== 'undefined' && P && WEATHERS.includes(P.weather) && P.weather !== curWeather) {
      setWeather(P.weather);
    } else {
      updateWorldDayNight(false);
    }

    // Tick custom shaders (water caustics + wind swaying trees & grass tufts)
    Gfx3D.tickShaders(t);

    // Movement input: Virtual Analog Joystick (#wStick) + WASD / Arrow Keys
    yaw += ((keys.ArrowLeft ? 1 : 0) - (keys.ArrowRight ? 1 : 0)) * 2.2 * dt;
    pitch = Math.max(0.06, Math.min(1.3, pitch + ((keys.ArrowDown ? 1 : 0) - (keys.ArrowUp ? 1 : 0)) * 1.2 * dt));
    const kx = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0);
    const kz = (keys.KeyS ? 1 : 0) - (keys.KeyW ? 1 : 0);
    const ix = Math.max(-1, Math.min(1, kx + wInput.x));
    const iz = Math.max(-1, Math.min(1, kz - wInput.y));
    const stickMag = Math.hypot(ix, iz);
    const shiftHeld = !!(keys.ShiftLeft || keys.ShiftRight || wSprint || stickMag > 0.92);
    let dirX = 0, dirZ = 0;
    const locked = !!window.Town?.locked();
    if (locked) target = null;

    if (stickMag > 0.14 && !locked) {
      target = null;
      const cy = Math.cos(yaw), sy = Math.sin(yaw);
      dirX = ix * cy + iz * sy;
      dirZ = -ix * sy + iz * cy;
      const len = Math.hypot(dirX, dirZ) || 1;
      dirX /= len; dirZ /= len;
    } else if (target) {
      const dx = target.x - myPos.x, dz = target.z - myPos.z, d = Math.hypot(dx, dz);
      if (d < 0.28) target = null;
      else { dirX = dx / d; dirZ = dz / d; }
    }

    const wantMove = !!(dirX || dirZ);
    const targetSpeed = wantMove ? (shiftHeld ? 7.4 : 4.5) : 0;
    playerVelX = Gfx3D.damp(playerVelX, dirX * targetSpeed, wantMove ? 13 : 15, dt);
    playerVelZ = Gfx3D.damp(playerVelZ, dirZ * targetSpeed, wantMove ? 13 : 15, dt);

    const prevX = myPos.x, prevZ = myPos.z, prevRot = myPos.rot;
    myPos.x += playerVelX * dt;
    myPos.z += playerVelZ * dt;
    resolveWorldCollision(myPos, 0.42);

    const actualDx = myPos.x - prevX, actualDz = myPos.z - prevZ;
    const actualSpeed = Math.hypot(actualDx, actualDz) / dt;
    const accel = (actualSpeed - playerPrevSpeed) / dt;
    playerPrevSpeed = actualSpeed;

    let turnVel = 0;
    if (actualSpeed > 0.14) {
      const desiredRot = Math.atan2(actualDx, actualDz);
      myPos.rot = Gfx3D.dampAngle(myPos.rot, desiredRot, 14, dt);
      let dr = myPos.rot - prevRot;
      dr = Math.atan2(Math.sin(dr), Math.cos(dr));
      turnVel = dr / dt;
      pushPresence(false);
    }

    const isSprinting = shiftHeld && actualSpeed > 4.9;
    meG.position.set(myPos.x, 0, myPos.z);
    meG.rotation.y = myPos.rot;
    updateAvatarLocomotion(meAv, dt, t, actualSpeed, turnVel, accel, isSprinting, side => {
      emitFootDust(myPos.x, myPos.z, myPos.rot, side, isSprinting);
      if (stepSoundCd <= 0) {
        stepSoundCd = isSprinting ? 0.24 : 0.34;
        window.Sfx?.step(isSprinting);
      }
    });

    // Tight player-following shadow frustum
    if (worldSun) {
      worldSun.target.position.set(myPos.x, 0, myPos.z);
      worldSun.position.set(myPos.x + sunOffX, sunOffY, myPos.z + sunOffZ);
      worldSun.target.updateMatrixWorld();
    }

    // Companion articulated follow (~1.45m behind player, sprints if player sprints)
    if (companion && companion.g) {
      const tx = Math.max(-18.2, Math.min(18.2, myPos.x - Math.sin(myPos.rot) * 1.45));
      const tz = Math.max(-0.6, Math.min(14.5, myPos.z - Math.cos(myPos.rot) * 1.45));
      const dx = tx - companion.x, dz = tz - companion.z, d = Math.hypot(dx, dz);
      const cPrevX = companion.x, cPrevZ = companion.z, cPrevRot = companion.rot;
      if (d > 0.18) {
        const cSpd = Math.min(7.6, Math.max(2.6, d * 3.4));
        const step = Math.min(d, cSpd * dt);
        companion.x += (dx / d) * step;
        companion.z += (dz / d) * step;
        resolveWorldCollision(companion, 0.38);
        companion.rot = Gfx3D.dampAngle(companion.rot, Math.atan2(dx, dz), 11, dt);
      } else {
        const faceP = Math.atan2(myPos.x - companion.x, myPos.z - companion.z);
        companion.rot = Gfx3D.dampAngle(companion.rot, faceP, 6, dt);
      }
      const cActualSpeed = Math.hypot(companion.x - cPrevX, companion.z - cPrevZ) / dt;
      const cAccel = (cActualSpeed - (companion.prevSpeed || 0)) / dt;
      companion.prevSpeed = cActualSpeed;
      let cdr = companion.rot - cPrevRot;
      cdr = Math.atan2(Math.sin(cdr), Math.cos(cdr));
      companion.g.position.set(companion.x, 0, companion.z);
      companion.g.rotation.y = companion.rot;
      updateAvatarLocomotion(companion, dt, t, cActualSpeed, cdr / dt, cAccel, cActualSpeed > 5.0, side => {
        if (cActualSpeed > 3.2) emitFootDust(companion.x, companion.z, companion.rot, side, cActualSpeed > 5.0);
      });
    }

    // AI Neighbors, Kak Dini Tutor (stationary) & Remote Multiplayer Avatars
    for (const key in others) {
      const o = others[key];
      if (!o || !o.g) continue;
      if (o.isNpc && o.stationary) {
        const faceP = Math.atan2(myPos.x - o.g.position.x, myPos.z - o.g.position.z);
        o.rot = Gfx3D.dampAngle(o.rot || 0, faceP, 6, dt);
        o.g.rotation.y = o.rot;
        updateAvatarLocomotion(o, dt, t, 0, 0, 0, false, null);
      } else if (o.isNpc) {
        const nx = o.baseX + Math.sin(t * 0.55 + o.baseX) * 2.2;
        const dx = nx - o.g.position.x;
        const spd = Math.abs(dx) / dt;
        const prevR = o.rot || 0;
        const desiredR = dx >= 0 ? Math.PI / 2 : -Math.PI / 2;
        o.rot = Gfx3D.dampAngle(prevR, desiredR, 8, dt);
        let dr = o.rot - prevR; dr = Math.atan2(Math.sin(dr), Math.cos(dr));
        o.g.position.x = nx;
        o.g.rotation.y = o.rot;
        updateAvatarLocomotion(o, dt, t, spd, dr / dt, 0, false, null);
      } else if (o.tx !== undefined) {
        const rx = Gfx3D.damp(o.g.position.x, o.tx, 7.5, dt);
        const rz = Gfx3D.damp(o.g.position.z, o.tz, 7.5, dt);
        const dx = rx - o.g.position.x, dz = rz - o.g.position.z;
        const spd = Math.hypot(dx, dz) / dt;
        const prevR = o.rot || o.g.rotation.y || 0;
        if (spd > 0.12) o.rot = Gfx3D.dampAngle(prevR, Math.atan2(dx, dz), 10, dt);
        let dr = (o.rot || 0) - prevR; dr = Math.atan2(Math.sin(dr), Math.cos(dr));
        o.g.position.set(rx, 0, rz);
        o.g.rotation.y = o.rot || 0;
        updateAvatarLocomotion(o, dt, t, spd, dr / dt, 0, spd > 5.2, null);
      }
    }

    // 3D Quest Beacon animation
    if (beaconG && beaconG.visible) {
      const { ring, diamond } = beaconG.userData;
      const pulse = 1 + Math.sin(t * 4) * 0.14;
      ring.scale.set(pulse, pulse, 1);
      diamond.position.y = 2.6 + Math.sin(t * 3.4) * 0.22;
      diamond.rotation.y = t * 2.2;
    }

    // Contextual nearby interaction button + live Phone unread badge
    let bestNear = window.Town?.near(myPos) || null, bestD = 2.65;
    for (const [k, sp] of Object.entries(place || bestNear || locked ? {} : WORLD_SPOTS)) {
      const d = Math.hypot(sp.x - myPos.x, sp.z - myPos.z);
      if (d < bestD) { bestD = d; bestNear = { key: k, label: sp.label, act: sp.act }; }
    }
    if (!bestNear && !place && !locked) {
      for (const n of NPCS_OUT) {
        if (n.npcId === 'tutor') continue;
        const o = others[n.id];
        if (!o) continue;
        const d = Math.hypot(o.g.position.x - myPos.x, o.g.position.z - myPos.z);
        if (d < 2.2) {
          bestNear = { key: n.id, label: `Ngobrol dengan ${n.name.split(' ')[0]}`, act: () => { if (Warga.has(n.npcId)) return Warga.talk(n.npcId); activeChat = n.npcId; socialTab = 'ai'; PhoneUI.show('whatsapp'); } };
          break;
        }
      }
    }
    nearAct = bestNear;
    const actBtn = $('#wActBtn');
    if (actBtn) {
      actBtn.hidden = !bestNear;
      if (bestNear && actBtn.dataset.k !== bestNear.key) {
        actBtn.dataset.k = bestNear.key;
        actBtn.innerHTML = `<i class="fa-solid fa-hand-pointer"></i> ${safeEsc(bestNear.label)}${matchMedia('(pointer: coarse)').matches ? '' : ' (E / T)'}`;
      }
    }
    const wBadge = $('#wPhBadge');
    if (wBadge && typeof PhoneNotif !== 'undefined') {
      const u = PhoneNotif.unreadCount();
      wBadge.textContent = u > 0 ? (u > 9 ? '9+' : String(u)) : '';
    }

    // Ambient Pooled Particles: Pond fountain droplets, rain ground splashes, drifting leaves
    if (particlePool) {
      fountainEmitT += dt;
      if (fountainEmitT >= 0.11) {
        fountainEmitT = 0;
        const ang = Math.random() * Math.PI * 2;
        const spd = 0.45 + Math.random() * 0.45;
        particlePool.emit(
          POND.cx + Math.cos(ang) * 0.08,
          0.82,
          POND.cz + Math.sin(ang) * 0.08,
          Math.cos(ang) * spd,
          1.2 + Math.random() * 0.45,
          Math.sin(ang) * spd,
          0.55,
          0.62,
          0.22,
          0xbae6fd,
          -4.6
        );
      }

      if (curWeather === 'hujan') {
        rainSplashT += dt;
        if (rainSplashT >= 0.032) {
          rainSplashT = 0;
          for (let k = 0; k < 2; k++) {
            const sx = myPos.x + (Math.random() - 0.5) * 20;
            const sz = myPos.z + (Math.random() - 0.5) * 16;
            particlePool.emit(
              sx, 0.05, sz,
              (Math.random() - 0.5) * 0.85,
              0.95 + Math.random() * 0.6,
              (Math.random() - 0.5) * 0.85,
              0.30,
              0.55,
              0.08,
              0xcbe8ff,
              -5.8
            );
          }
        }
      } else {
        leafEmitT += dt;
        if (leafEmitT >= 0.34) {
          leafEmitT = 0;
          const sp = TREE_SPOTS[Math.floor(Math.random() * TREE_SPOTS.length)];
          particlePool.emit(
            sp[0] + (Math.random() - 0.5) * 1.4,
            2.6 + Math.random() * 1.2,
            sp[1] + (Math.random() - 0.5) * 1.4,
            0.35 + Math.random() * 0.45,
            -0.25,
            (Math.random() - 0.5) * 0.4,
            2.8,
            0.78,
            0.42,
            Math.random() > 0.25 ? 0x86efac : 0xfde047,
            -0.18
          );
        }
      }
      particlePool.update(dt);
    }

    // Animasi partikel hujan 3D di seluruh perumahan
    if (rainLines && rainLines.visible && rainData.length) {
      const posAttr = rainLines.geometry.attributes.position;
      const arr = posAttr.array;
      for (let i = 0; i < rainData.length; i++) {
        const d = rainData[i];
        d.y -= d.spd * dt;
        if (d.y < 0.2) d.y = 14 + Math.random() * 2.5;
        const idx = i * 6;
        arr[idx] = d.x; arr[idx + 1] = d.y; arr[idx + 2] = d.z;
        arr[idx + 3] = d.x - 0.12; arr[idx + 4] = d.y - 0.62; arr[idx + 5] = d.z;
      }
      posAttr.needsUpdate = true;
    }

    // Camera Juice: 3rd-Person Spring Follow OR 1st-Person POV Mata
    if (wPov === 'mata') {
      if (meAv?.headG) meAv.headG.visible = false;
      const bob = actualSpeed > 0.3 ? Math.abs(Math.sin(meAv.phase)) * 0.045 : 0;
      const eyeY = 1.58 + bob;
      camPosTgt.set(myPos.x - Math.sin(yaw) * 0.06, eyeY, myPos.z - Math.cos(yaw) * 0.06);
      const lookPitch = (pitch - 0.42) * 1.6;
      camLookTgt.set(myPos.x - Math.sin(yaw) * 4, eyeY - lookPitch, myPos.z - Math.cos(yaw) * 4);
      camPosCur.copy(camPosTgt);
      camLookCur.copy(camLookTgt);
      cam.position.copy(camPosCur);
      cam.lookAt(camLookCur);
      const targetFov = isSprinting ? 74 : 68;
      const nextFov = Gfx3D.damp(cam.fov, targetFov, 7, dt);
      if (Math.abs(nextFov - cam.fov) > 0.01) { cam.fov = nextFov; cam.updateProjectionMatrix(); }
    } else {
      if (meAv?.headG) meAv.headG.visible = true;
      const lookAheadX = playerVelX * 0.13;
      const lookAheadZ = playerVelZ * 0.13;
      const horizDist = Math.cos(pitch) * dist;
      const vertDist = Math.sin(pitch) * dist + 1.55;
      camPosTgt.set(
        myPos.x + lookAheadX * 0.45 + Math.sin(yaw) * horizDist,
        vertDist,
        myPos.z + lookAheadZ * 0.45 + Math.cos(yaw) * horizDist
      );
      camLookTgt.set(myPos.x + lookAheadX, 1.15, myPos.z + lookAheadZ);

      camPosCur.x = Gfx3D.damp(camPosCur.x, camPosTgt.x, 8.5, dt);
      camPosCur.y = Gfx3D.damp(camPosCur.y, camPosTgt.y, 8.5, dt);
      camPosCur.z = Gfx3D.damp(camPosCur.z, camPosTgt.z, 8.5, dt);
      camLookCur.x = Gfx3D.damp(camLookCur.x, camLookTgt.x, 11, dt);
      camLookCur.y = Gfx3D.damp(camLookCur.y, camLookTgt.y, 11, dt);
      camLookCur.z = Gfx3D.damp(camLookCur.z, camLookTgt.z, 11, dt);

      cam.position.copy(camPosCur);
      cam.lookAt(camLookCur);

      const targetFov = isSprinting ? 52 : 46;
      const nextFov = Gfx3D.damp(cam.fov, targetFov, 7, dt);
      if (Math.abs(nextFov - cam.fov) > 0.01) {
        cam.fov = nextFov;
        cam.updateProjectionMatrix();
      }
    }

    window.Incident3D?.tick(THREE, scene, 'w', myPos, t);
    window.Town?.tick(dt, t);
    window.Explore?.tick(THREE, scene, 'w', myPos, t, [-17, 17, 0, 14], p => { const q = { x: p.x, z: p.z }; resolveWorldCollision(q, .6); return Math.hypot(q.x - p.x, q.z - p.z) > .01; });
    if (pipeline) pipeline.render();
    else renderer.render(scene, cam);
  }

  function snapCamera() {
    if (!camPosCur || !camLookCur || !cam) return;
    const horizDist = Math.cos(pitch) * dist;
    const vertDist = Math.sin(pitch) * dist + 1.55;
    camPosCur.set(myPos.x + Math.sin(yaw) * horizDist, vertDist, myPos.z + Math.cos(yaw) * horizDist);
    camLookCur.set(myPos.x, 1.15, myPos.z);
    cam.position.copy(camPosCur);
    cam.lookAt(camLookCur);
  }

  function resize() {
    if (!renderer || !container || !cam) return;
    const w = container.clientWidth || 600, h = container.clientHeight || 400;
    cam.aspect = w / h;
    cam.updateProjectionMatrix();
    if (pipeline) pipeline.resize(w, h);
    else renderer.setSize(w, h, false);
  }

  async function enter() {
    if (active || transitioning) return;
    transitioning = true;
    try {
      if (typeof Gfx3D === 'undefined') throw new Error('Gfx3D missing');
      await Gfx3D.load();
    } catch {
      transitioning = false;
      toast('Perumahan 3D membutuhkan koneksi internet (Three.js)', true);
      return;
    }
    showFade('fa-door-open', 'Keluar ke Perumahan DBA...');
    if (typeof beep === 'function') beep('door');
    await new Promise(r => setTimeout(r, 170));

    if (typeof Room3D !== 'undefined' && Room3D.unmount) Room3D.unmount();
    $('#os').style.display = 'none';
    $('#room').style.display = 'none';
    let wrap = $('#world');
    if (!wrap) {
      wrap = document.createElement('section'); wrap.id = 'world';
      const initQ = Gfx3D.quality() === 'high' ? 'High' : 'Low';
      wrap.innerHTML = `<div id="worldCanvas"></div>
        <div class="world-top">
          <button class="pri" id="wHome"><i class="fa-solid fa-house"></i> Masuk Rumah</button>
          <button id="wCafe"><i class="fa-solid fa-mug-hot"></i> Kafe DBA</button>
          <button id="wOffice"><i class="fa-solid fa-building"></i> Kantor</button>
          <span class="stat" id="worldOnline"><i class="fa-solid fa-users"></i> 1 pemain</span>
          <button id="wGfx" title="Ubah Kualitas Grafis 3D (Low 60fps / High Bloom+AO+Refleksi)"><i class="fa-solid fa-wand-magic-sparkles"></i> <span>${initQ}</span></button>
          <button id="wPhone"><i class="fa-solid fa-mobile-screen-button"></i> HP</button>
        </div>
        <div id="wStick" aria-label="Analog jalan perumahan" role="application"><i></i></div>
        <div id="wActionHud">
          <button id="wActBtn" class="pri" hidden></button>
          <div class="act-pad">
            <button id="wSprintBtn" title="Mode Lari (Shift)" aria-pressed="false"><i class="fa-solid fa-person-running"></i><small>Lari</small></button>
            <button id="wPovBtn" title="Ganti sudut kamera 3rd / 1st Person"><i class="fa-solid fa-eye"></i><small>3rd POV</small></button>
            <button id="wPhoneHud" title="Buka Smartphone"><i class="fa-solid fa-mobile-screen-button"></i><i class="hbadge" id="wPhBadge"></i><small>HP</small></button>
            <button id="wFsBtn" title="Layar Penuh & Mode Horizontal"><i class="fa-solid fa-expand"></i><small>Full</small></button>
          </div>
        </div>
        <form id="wChat" class="world-chat">
          <input name="m" maxlength="100" placeholder="Chat ke pemain sekitar... " autocomplete="off">
          <button class="pri"><i class="fa-solid fa-paper-plane"></i> Kirim</button>
        </form>`;
      document.body.append(wrap);
      $('#wHome', wrap).onclick = exit;
      $('#wCafe', wrap).onclick = () => window.Town.go('cafe');
      $('#wOffice', wrap).onclick = () => window.Town.go('office');
      $('#wPhone', wrap).onclick = () => PhoneUI.toggle();
      $('#wPhoneHud', wrap).onclick = () => PhoneUI.toggle();
      $('#wFsBtn', wrap).onclick = () => { if (typeof toggleFullscreen === 'function') toggleFullscreen(true); };
      $('#wActBtn', wrap).onclick = () => { if (nearAct?.act) { if (typeof beep === 'function') beep(); nearAct.act(); } };
      $('#wSprintBtn', wrap).onclick = e => {
        wSprint = !wSprint;
        e.currentTarget.setAttribute('aria-pressed', wSprint);
      };
      $('#wPovBtn', wrap).onclick = e => {
        wPov = wPov === 'third' ? 'mata' : 'third';
        const sm = $('small', e.currentTarget);
        if (sm) sm.textContent = wPov === 'mata' ? '1st POV' : '3rd POV';
        toast(wPov === 'mata' ? 'Mode POV Orang Pertama (Geser layar untuk menoleh)' : 'Mode Kamera Orang Ketiga');
      };
      $('#wGfx', wrap).onclick = () => {
        const m = Gfx3D.toggleQuality();
        if (typeof save === 'function') save();
        toast(m === 'high'
          ? 'Grafis 3D: HIGH (Shadow 2048, SSAO, Bloom HDR & Refleksi Kolam)'
          : 'Grafis 3D: LOW (Prioritas 60 FPS)');
      };

      // Virtual Analog Joystick untuk Perumahan 3D
      const st = $('#wStick', wrap), kn = $('i', st);
      let wPid = null;
      const moveWStick = e => {
        const r = st.getBoundingClientRect(), max = r.width / 2;
        let x = e.clientX - r.left - max, y = e.clientY - r.top - max;
        const d = Math.hypot(x, y);
        if (d > max) { x *= max / d; y *= max / d; }
        kn.style.transform = `translate(${x * 0.7}px,${y * 0.7}px)`;
        wInput.x = x / max; wInput.y = -y / max;
        st.classList.toggle('sprint', Math.hypot(wInput.x, wInput.y) > 0.86 || wSprint);
      };
      const dropWStick = () => { wPid = null; kn.style.transform = ''; st.classList.remove('sprint'); wInput.x = 0; wInput.y = 0; };
      st.onpointerdown = e => { e.preventDefault(); wPid = e.pointerId; st.setPointerCapture(wPid); moveWStick(e); };
      st.onpointermove = e => { if (e.pointerId === wPid) moveWStick(e); };
      st.onpointerup = st.onpointercancel = dropWStick;

      $('#wChat', wrap).onsubmit = e => {
        e.preventDefault();
        const t = e.target.m.value.trim(); e.target.m.value = ''; if (!t) return;
        myMsg = t; myMsgUntil = Date.now() + 8000;
        pushPresence(true);
        toast(`${P.name}: ${t}`);
      };
    }
    wrap.style.display = 'block';
    container = $('#worldCanvas', wrap);
    if (!renderer) {
      renderer = new THREE.WebGLRenderer({
        antialias: Gfx3D.quality() === 'low',
        alpha: false,
        powerPreference: Gfx3D.isMobile() ? 'low-power' : 'high-performance'
      });
      buildWorld();
      container.append(renderer.domElement);
      renderer.domElement.className = 'c3d';
      let wDrag = false, wMoved = false, wx = 0, wy = 0;
      renderer.domElement.onpointerdown = e => { wDrag = true; wMoved = false; wx = e.clientX; wy = e.clientY; };
      renderer.domElement.onpointermove = e => {
        if (!wDrag) return;
        const dx = e.clientX - wx, dy = e.clientY - wy;
        if (Math.hypot(dx, dy) > 5) wMoved = true;
        if (wMoved) { yaw -= dx * 0.006 * camK(); pitch = Math.max(0.18, Math.min(1.05, pitch + dy * 0.005 * camK() * (P.camInv ? -1 : 1))); }
        wx = e.clientX; wy = e.clientY;
      };
      renderer.domElement.onpointercancel = () => { wDrag = false; };
      renderer.domElement.onpointerup = e => {
        wDrag = false;
        if (wMoved) return;
        const r = renderer.domElement.getBoundingClientRect();
        mouse.x = ((e.clientX - r.left) / r.width) * 2 - 1;
        mouse.y = -((e.clientY - r.top) / r.height) * 2 + 1;
        ray.setFromCamera(mouse, cam);
        for (const h of ray.intersectObjects(scene.children, true)) {
          if (window.Town?.locked()) return;
          if (h.object.userData.station) { window.Town.use(h.object.userData.station); return; }
          if (h.object.userData.place === 'home') { exit(); return; }
          if (h.object.userData.place === 'cafe') { window.Town.go('cafe'); return; }
          if (h.object.userData.place === 'office') { window.Town.go('office'); return; }
          if (h.object.userData.companionName && Warga.has(h.object.userData.companionName)) { Warga.talk(h.object.userData.companionName); return; }
          if (h.object.userData.companionName) { toast(`${h.object.userData.companionName} sedang menemanimu keliling Perumahan DBA!`); return; }
          if (h.object.userData.npcId === 'tutor') { window.openMapTutor?.(); return; }
          if (Warga.has(h.object.userData.npcId)) { Warga.talk(h.object.userData.npcId); return; }
          if (h.object.userData.npcId) { activeChat = h.object.userData.npcId; socialTab = 'ai'; PhoneUI.show('whatsapp'); return; }
          if (h.object.userData.playerId) { toast(`Kamu menyapa ${h.object.userData.playerName}! Buka HP -> WhatsApp untuk ngobrol.`); return; }
          if (h.object.userData.ground) {
            const pt = { x: h.point.x, z: h.point.z };
            resolveWorldCollision(pt, 0.44);
            target = pt;
            return;
          }
        }
      };
      renderer.domElement.addEventListener('wheel', e => {
        e.preventDefault();
        dist = Math.max(6.0, Math.min(18, dist + e.deltaY * 0.008));
      }, { passive: false });
      addEventListener('resize', resize);
      addEventListener('blur', () => { keys = {}; wInput.x = 0; wInput.y = 0; });
      addEventListener('keydown', e => {
        if (!active || e.target.closest('input,textarea')) return;
        keys[e.code] = true;
        if (e.code.startsWith('Arrow')) e.preventDefault();
        if ((e.code === 'KeyE' || e.code === 'KeyT') && nearAct?.act) { e.preventDefault(); nearAct.act(); }
      });
      addEventListener('keyup', e => { keys[e.code] = false; });
    } else {
      updateWorldDayNight(true);
      if (window.Human) Human.attach(meG, meAv, Human.myLook(), { userData: meG.userData, style: () => Warga.myStyle() });
      if (meTorsoM && typeof AVATARS !== 'undefined') meTorsoM.color.set(AVATARS[P.avatar] || AVATARS.sky);
      if (meHairM && P.hairColor) { try { meHairM.color.set(P.hairColor); } catch {} }
      if (companionCfg && !companion) spawnCompanion();
    }
    myPos = { x: 0, z: 2.4, rot: 0 };
    playerVelX = 0; playerVelZ = 0; playerPrevSpeed = 0; wInput.x = 0; wInput.y = 0;
    if (meG) { meG.position.set(myPos.x, 0, myPos.z); meG.rotation.y = 0; }
    if (companion && companion.g) {
      companion.x = -1.1; companion.z = 3.2; companion.rot = 0; companion.prevSpeed = 0;
      companion.g.position.set(companion.x, 0, companion.z); companion.g.rotation.y = 0;
    }
    target = null; lastAnim = 0;
    active = true;
    resize();
    applyQuality(Gfx3D.quality());
    snapCamera();
    if (typeof QuestSys !== 'undefined') { QuestSys.complete('q5_outside'); QuestSys.syncBeacon(); }
    if (typeof Cloud !== 'undefined' && Cloud.online && typeof uid !== 'undefined' && uid) {
      Cloud.db.ref('dbsim/world/' + uid).onDisconnect().remove().catch(() => {});
      pushPresence(true);
      if (!worldRef) {
        worldRef = Cloud.db.ref('dbsim/world');
        worldRef.on('value', s => { remoteData = s.val() || {}; syncRemoteAvatars(); });
      }
    }
    if (!raf) raf = requestAnimationFrame(animate);
    setTimeout(() => { hideFade(); transitioning = false; }, 40);
    toast('Selamat datang di Perumahan DBA! Jalan ke mall, kafe, kantor, atau bianglala lalu masuk.');
  }

  function ctx() {
    return { scene, cam, meG, meAv, keys, wInput, box, mat, sign, makeAvatar, update: updateAvatarLocomotion, pos: myPos, home: () => homeG,
      setPlace(p) { place = p; }, place: () => place, collide: resolveWorldCollision,
      teleport(x, z, rot = 0) { myPos.x = x; myPos.z = z; myPos.rot = rot; target = null; playerVelX = playerVelZ = 0; },
      view(y, p, d) { const old = [yaw, pitch, dist]; yaw = y; pitch = p; dist = d; snapCamera(); return old; } };
  }

  function exit() {
    window.Town?.leave();
    if (transitioning) return;
    transitioning = true;
    active = false; keys = {}; target = null; wInput.x = 0; wInput.y = 0; wSprint = false;
    playerVelX = 0; playerVelZ = 0; playerPrevSpeed = 0;
    if (typeof Cloud !== 'undefined' && Cloud.online && typeof uid !== 'undefined' && uid) {
      Cloud.db.ref('dbsim/world/' + uid).remove().catch(() => {});
    }
    if (typeof beep === 'function') beep('door');
    showFade('fa-house-chimney', 'Masuk ke Kamar...');
    setTimeout(() => {
      const wrap = $('#world'); if (wrap) wrap.style.display = 'none';
      if ($('#os')?.style.display !== 'block') {
        $('#room').style.display = 'flex';
        room();
      }
      if (typeof QuestSys !== 'undefined') QuestSys.syncBeacon();
      setTimeout(() => { hideFade(); transitioning = false; }, 40);
    }, 220);
  }

  return { spots: WORLD_SPOTS, enter, exit, ctx, syncHome, openCafe, openOffice, isActive: () => active, setWeather, getWeather, setCompanion, applyQuality, setBeacon };
})();
