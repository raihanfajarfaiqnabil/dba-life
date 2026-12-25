/* ---------- Perumahan 3D Multiplayer (Keluar Rumah & Bertemu Pemain Lain) ---------- */
const World3D = (() => {
  let active = false, transitioning = false, renderer, scene, cam, raf, container;
  let meG, meTorsoM, meLegL, meLegR, meArmL, meArmR, myPos = { x: 0, z: 2.4, rot: 0 }, target = null;
  let worldAmb, worldSun, streetLights = [];
  let keys = {}, others = {}, remoteData = {}, worldRef = null, syncT = 0, stepT = 0, myMsg = '', myMsgUntil = 0;
  let ray, mouse, yaw = 0, pitch = 0.48, dist = 11;

  const NPCS_OUT = [
    { id: 'npc_sari', npcId: 'sari', name: 'Sari (Tetangga)', color: '#e11d48', x: -5, z: 1.5, msg: 'Pagi! Lagi istirahat ngoding ya?' },
    { id: 'npc_dimas', npcId: 'dimas', name: 'Pak Dimas (IT Lead)', color: '#059669', x: 5.5, z: -0.2, msg: 'Jangan lupa absen di Kantor & backup DB!' },
    { id: 'npc_nadia', npcId: 'nadia', name: 'Nadia', color: '#a855f7', x: 7.5, z: 8.5, msg: 'Yuk mampir ngopi bareng di Kafe DBA!' }
  ];

  function mat(c, r = 0.75) { return new THREE.MeshStandardMaterial({ color: c, roughness: r }); }
  function box(w, h, d, m, x = 0, y = 0, z = 0) {
    const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; return o;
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
    g.fillStyle = 'rgba(7,12,24,0.84)'; rrect(g, 8, 8, 240, 56, 14); g.fill();
    g.strokeStyle = '#38bdf8'; g.lineWidth = 2; g.stroke();
    g.fillStyle = '#fff'; g.font = 'bold 20px system-ui'; g.textAlign = 'center';
    g.fillText(String(text).slice(0, 18), 128, sub ? 34 : 44);
    if (sub) { g.fillStyle = '#93c5fd'; g.font = '15px system-ui'; g.fillText(String(sub).slice(0, 26), 128, 54); }
    const tex = new THREE.CanvasTexture(c);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
    sp.scale.set(2.4, 0.68, 1); sp.position.set(0, 2.35, 0);
    return { sprite: sp, canvas: c, tex };
  }

  function makeAvatar(color, name, sub = '') {
    const g = new THREE.Group();
    const tm = mat(color || '#0284c7', 0.7), sm = mat(0xf2c29b, 0.75), pm = mat(0x1e293b, 0.85);
    g.add(box(0.52, 0.68, 0.28, tm, 0, 1.05, 0));
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.23, 14, 14), sm); head.position.y = 1.58; g.add(head);
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.245, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.56), mat(0x1e1410, 0.9)); hair.position.y = 1.61; g.add(hair);
    const aL = new THREE.Group(); aL.position.set(-0.34, 1.32, 0); aL.add(box(0.14, 0.5, 0.14, tm, 0, -0.22, 0)); g.add(aL);
    const aR = new THREE.Group(); aR.position.set(0.34, 1.32, 0); aR.add(box(0.14, 0.5, 0.14, tm, 0, -0.22, 0)); g.add(aR);
    const lL = new THREE.Group(); lL.position.set(-0.14, 0.72, 0); lL.add(box(0.17, 0.68, 0.17, pm, 0, -0.34, 0)); g.add(lL);
    const lR = new THREE.Group(); lR.position.set(0.14, 0.72, 0); lR.add(box(0.17, 0.68, 0.17, pm, 0, -0.34, 0)); g.add(lR);
    const lb = makeLabel(name, sub); g.add(lb.sprite);
    return { g, tm, aL, aR, lL, lR, lb };
  }

  function makeHouse(x, z, wallColor, roofColor, title, tag) {
    const h = new THREE.Group();
    h.add(box(4.8, 3.0, 4.2, mat(wallColor, 0.85), 0, 1.5, 0));
    const roof = new THREE.Mesh(new THREE.ConeGeometry(3.7, 1.8, 4), mat(roofColor, 0.8));
    roof.position.y = 3.9; roof.rotation.y = Math.PI / 4; roof.castShadow = true; h.add(roof);
    // Pintu depan + gagang + teras kecil
    h.add(box(1.12, 2.02, 0.10, mat(0x4a2c16), 0, 1.01, 2.11));
    h.add(box(0.95, 1.9, 0.14, mat(0x7c4a26), 0, 0.95, 2.14));
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), mat(0xfbbf24, 0.3));
    knob.position.set(0.32, 0.96, 2.23); h.add(knob);
    h.add(box(1.5, 0.12, 0.65, mat(0x64748b, 0.85), 0, 0.06, 2.42));
    h.add(box(1.1, 0.9, 0.12, new THREE.MeshBasicMaterial({ color: 0xbae6fd }), -1.4, 1.65, 2.12));
    h.add(box(1.1, 0.9, 0.12, new THREE.MeshBasicMaterial({ color: 0xbae6fd }), 1.4, 1.65, 2.12));
    if (title) {
      const lb = makeLabel(title);
      lb.sprite.position.set(0, 5.2, 0);
      if (tag) lb.sprite.userData.place = tag;
      h.add(lb.sprite);
    }
    if (tag) h.traverse(o => { if (o.isMesh || o.isSprite) o.userData.place = tag; });
    h.position.set(x, 0, z);
    return h;
  }

  function makeTree(x, z) {
    const t = new THREE.Group();
    t.add(box(0.32, 1.4, 0.32, mat(0x78350f), 0, 0.7, 0));
    const crown = new THREE.Mesh(new THREE.ConeGeometry(1.1, 2.2, 7), mat(0x16a34a, 0.85));
    crown.position.y = 2.3; crown.castShadow = true; t.add(crown);
    t.position.set(x, 0, z);
    return t;
  }

  function updateWorldDayNight() {
    if (!scene) return;
    const m = P.minutes % 1440;
    const night = m >= 1140 || m < 360, dusk = (m >= 1020 && m < 1140) || (m >= 360 && m < 450);
    const skyHex = night ? 0x070d1e : dusk ? 0xfb923c : 0x38bdf8;
    const fogHex = night ? 0x070d1e : dusk ? 0xfdba74 : 0x7dd3fc;
    scene.background.setHex(skyHex);
    scene.fog.color.setHex(fogHex);
    if (worldAmb) worldAmb.intensity = night ? 0.45 : dusk ? 0.58 : 0.72;
    if (worldSun) {
      worldSun.intensity = night ? 0.5 : dusk ? 0.75 : 1.0;
      worldSun.color.setHex(night ? 0x93c5fd : dusk ? 0xfdba74 : 0xfffbeb);
    }
    streetLights.forEach(pl => { pl.intensity = night ? 1.15 : dusk ? 0.5 : 0; });
  }

  function buildWorld() {
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x38bdf8);
    scene.fog = new THREE.Fog(0x7dd3fc, 18, 46);
    cam = new THREE.PerspectiveCamera(45, 1, 0.1, 80);
    ray = new THREE.Raycaster(); mouse = new THREE.Vector2();

    worldAmb = new THREE.AmbientLight(0xdbeafe, 0.72);
    scene.add(worldAmb);
    worldSun = new THREE.DirectionalLight(0xfffbeb, 1.0);
    worldSun.position.set(10, 18, 12); worldSun.castShadow = true; scene.add(worldSun);

    const grass = box(44, 0.2, 34, mat(0x15803d, 0.95), 0, -0.1, 0); grass.userData.ground = true; scene.add(grass);
    const road = box(44, 0.04, 5.2, mat(0x1e293b, 0.9), 0, 0.02, 5.5); road.userData.ground = true; scene.add(road);
    for (let x = -18; x <= 18; x += 3.5) scene.add(box(1.8, 0.05, 0.16, mat(0xfbbf24), x, 0.03, 5.5));
    const walkPath = box(44, 0.06, 1.5, mat(0x94a3b8, 0.85), 0, 0.03, 2.2); walkPath.userData.ground = true; scene.add(walkPath);

    // Bangunan interaktif Perumahan DBA
    scene.add(makeHouse(0, -3.2, 0xe2e8f0, 0x0284c7, 'Rumahmu', 'home'));
    scene.add(makeHouse(-8.5, -3.2, 0xfef3c7, 0xe11d48, 'Rumah Sari', 'sari'));
    scene.add(makeHouse(8.5, -3.2, 0x0f172a, 0x0ea5e9, 'Kantor & Server', 'office'));
    scene.add(makeHouse(-8.5, 11.5, 0x451a03, 0xd97706, 'Kafe DBA', 'cafe'));
    scene.add(makeHouse(8.5, 11.5, 0xf1f5f9, 0xa855f7, 'Rumah Nadia', 'nadia'));

    [[-14, 1], [-4.2, -1], [4.2, -1], [14, 1], [-13, 9], [0, 10.5], [13, 9]].forEach(([x, z]) => scene.add(makeTree(x, z)));
    streetLights = [];
    [-10, 0, 10].forEach(x => {
      scene.add(box(0.14, 3.6, 0.14, mat(0x334155), x, 1.8, 2.6));
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
      bulb.position.set(x, 3.7, 2.6); scene.add(bulb);
      const pl = new THREE.PointLight(0xfde68a, 0, 10); pl.position.set(x, 3.5, 2.6); scene.add(pl);
      streetLights.push(pl);
    });

    const av = makeAvatar(AVATARS[P.avatar] || AVATARS.sky, P.name, rank());
    meG = av.g; meTorsoM = av.tm; meLegL = av.lL; meLegR = av.lR; meArmL = av.aL; meArmR = av.aR;
    meG.position.set(myPos.x, 0, myPos.z);
    scene.add(meG);

    NPCS_OUT.forEach(n => {
      const a = makeAvatar(n.color, n.name, n.msg);
      a.g.position.set(n.x, 0, n.z);
      a.g.traverse(o => { o.userData.npcId = n.npcId; o.userData.npcName = n.name; });
      scene.add(a.g);
      others[n.id] = { ...a, x: n.x, z: n.z, isNpc: true, baseX: n.x };
    });

    updateWorldDayNight();
  }

  function openCafe() {
    const m = $('#modal');
    const menu = [
      ['Kopi Susu Gula Aren', 18000, 35, 20, '<i class="fa-solid fa-mug-hot"></i>'],
      ['Matcha Latte', 22000, 25, 35, '<i class="fa-solid fa-mug-saucer"></i>'],
      ['Croissant Hangat', 15000, 40, 10, '<i class="fa-solid fa-bread-slice"></i>']
    ];
    m.innerHTML = `<div class="mbox">
      <div class="row" style="margin-bottom:8px"><h3 style="flex:1;margin:0"><i class="fa-solid fa-mug-hot"></i> Kafe DBA</h3><span class="tag ok">Rp${P.money.toLocaleString('id')}</span><button data-close aria-label="Tutup"><i class="fa-solid fa-xmark"></i></button></div>
      <div class="card"><b>Menu Kafe</b>
        ${menu.map(([n, pr, en, fo, icHtml], i) => `<div class="row" style="margin-top:8px"><span style="font-size:18px;width:26px;text-align:center;color:var(--acc)">${icHtml}</span><div style="flex:1"><b>${n}</b><div class="mut" style="font-size:11.5px">+${en} Energi, +${fo} Fokus</div></div><button class="pri" data-cf="${i}">Rp${pr.toLocaleString('id')}</button></div>`).join('')}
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
      if (P.money < pr) return toast('Uang belum cukup!', true);
      P.money -= pr; tick(10, en, fo); beep('ok'); save(); toast(`Menikmati ${n}! Energi & fokus naik.`); openCafe();
    });
    $('#cfChallenge', m).onclick = () => { close(); exit(); startSpeedChallenge(); };
  }

  function openOffice() {
    const m = $('#modal'), claimed = P.lastShiftDay === P.day;
    m.innerHTML = `<div class="mbox">
      <div class="row" style="margin-bottom:8px"><h3 style="flex:1;margin:0"><i class="fa-solid fa-building"></i> Kantor & Gedung Server DBA</h3><button data-close aria-label="Tutup"><i class="fa-solid fa-xmark"></i></button></div>
      <div class="card"><b><i class="fa-solid fa-clipboard-check"></i> Absen Shift Harian (Hari ${P.day})</b>
        <p class="mut" style="font-size:12px;margin:4px 0 8px">Cek server harian dan klaim tunjangan kehadiran +Rp75.000 setiap hari!</p>
        <button class="pri" id="offShift" ${claimed ? 'disabled' : ''} style="width:100%">${claimed ? '<i class="fa-solid fa-circle-check"></i> Sudah Absen Hari Ini' : '<i class="fa-solid fa-check"></i> Absen Shift (+Rp75.000)'}</button>
      </div>
      <div class="card"><b><i class="fa-solid fa-bolt"></i> Tantangan Cepat SQL (90 Detik)</b>
        <p class="mut" style="font-size:12px;margin:4px 0 8px">Uji kecepatan query SQL-mu di ruang server kantor. Hadiah: +Rp100.000 & +100 XP!</p>
        <button class="pri" id="offChallenge" style="width:100%"><i class="fa-solid fa-bolt"></i> Mulai Tantangan Cepat</button>
      </div>
    </div>`;
    m.hidden = false;
    const close = () => { m.hidden = true; };
    $('[data-close]', m).onclick = close;
    m.onclick = e => { if (e.target === m) close(); };
    $('#offShift', m).onclick = () => {
      P.lastShiftDay = P.day; P.money += 75000; P.xp += 25; beep('ok'); save(); publishScore();
      toast('Absen shift berhasil! +Rp75.000 & +25 XP'); openOffice();
    };
    $('#offChallenge', m).onclick = () => { close(); exit(); startSpeedChallenge(); };
  }

  function syncRemoteAvatars() {
    if (!scene) return;
    const now = Date.now();
    Object.keys(others).forEach(id => {
      if (others[id].isNpc) return;
      const d = remoteData[id];
      if (!d || id === uid || now - (d.ts || 0) > 120000) {
        scene.remove(others[id].g); delete others[id];
      }
    });
    Object.entries(remoteData).forEach(([id, d]) => {
      if (!d || id === uid || now - (d.ts || 0) > 120000) return;
      if (!others[id]) {
        const av = makeAvatar(AVATARS[d.avatar] || '#38bdf8', d.name || 'DBA', d.msg || d.rank || '');
        av.g.position.set(d.x || 0, 0, d.z || 4);
        av.g.traverse(o => { o.userData.playerId = id; o.userData.playerName = d.name || 'DBA'; });
        scene.add(av.g);
        others[id] = { ...av, tx: d.x || 0, tz: d.z || 4, msg: d.msg || '' };
      } else {
        others[id].tx = d.x || 0; others[id].tz = d.z || 4;
        if (others[id].msg !== (d.msg || '')) {
          others[id].msg = d.msg || '';
          others[id].g.remove(others[id].lb.sprite);
          others[id].lb = makeLabel(d.name || 'DBA', d.msg || d.rank || '');
          others[id].g.add(others[id].lb.sprite);
        }
      }
    });
    const cnt = Object.values(others).filter(o => !o.isNpc).length;
    const el = $('#worldOnline'); if (el) el.innerHTML = `<i class="fa-solid fa-users"></i> ${cnt + 1} pemain`;
  }

  function pushPresence(force) {
    if (!Cloud.online || !uid || !active) return;
    const msg = Date.now() < myMsgUntil ? myMsg : '';
    if (!force && syncT < 0.4) return;
    syncT = 0;
    Cloud.db.ref('dbsim/world/' + uid).set({
      name: P.name.slice(0, 24), x: Math.round(myPos.x * 10) / 10, z: Math.round(myPos.z * 10) / 10,
      rot: Math.round(myPos.rot * 10) / 10, avatar: P.avatar || 'sky', rank: rank(), msg, ts: Date.now()
    }).catch(() => {});
  }

  function animate(now) {
    raf = requestAnimationFrame(animate);
    if (!active || !renderer) return;
    const t = now * 0.001; syncT += 0.016;

    let vx = (keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA ? 1 : 0);
    let vz = (keys.ArrowDown || keys.KeyS ? 1 : 0) - (keys.ArrowUp || keys.KeyW ? 1 : 0);
    if (vx || vz) { target = null; const len = Math.hypot(vx, vz); vx /= len; vz /= len; }
    else if (target) {
      const dx = target.x - myPos.x, dz = target.z - myPos.z, d = Math.hypot(dx, dz);
      if (d < 0.2) target = null; else { vx = dx / d; vz = dz / d; }
    }

    if (vx || vz) {
      myPos.x = Math.max(-18, Math.min(18, myPos.x + vx * 0.09));
      myPos.z = Math.max(-0.2, Math.min(14, myPos.z + vz * 0.09));
      myPos.rot = Math.atan2(vx, vz);
      meG.position.set(myPos.x, Math.abs(Math.sin(t * 10)) * 0.05, myPos.z);
      meG.rotation.y = myPos.rot;
      const sw = Math.sin(t * 10) * 0.6;
      meLegL.rotation.x = sw; meLegR.rotation.x = -sw; meArmL.rotation.x = -sw * 0.7; meArmR.rotation.x = sw * 0.7;
      stepT += 0.016; if (stepT > 0.34) { stepT = 0; if (typeof beep === 'function') beep('step'); }
      pushPresence(false);
    } else {
      meLegL.rotation.x = meLegR.rotation.x = meArmL.rotation.x = meArmR.rotation.x = 0;
      meG.position.y = 0;
    }

    Object.values(others).forEach(o => {
      if (o.isNpc) {
        const nx = o.baseX + Math.sin(t * 0.6 + o.baseX) * 2.2;
        o.g.rotation.y = nx > o.g.position.x ? Math.PI / 2 : -Math.PI / 2;
        o.g.position.x = nx;
        const sw = Math.sin(t * 6) * 0.4; o.lL.rotation.x = sw; o.lR.rotation.x = -sw;
      } else if (o.tx !== undefined) {
        const dx = o.tx - o.g.position.x, dz = o.tz - o.g.position.z;
        if (Math.hypot(dx, dz) > 0.08) {
          o.g.position.x += dx * 0.12; o.g.position.z += dz * 0.12;
          o.g.rotation.y = Math.atan2(dx, dz);
          const sw = Math.sin(t * 9) * 0.5; o.lL.rotation.x = sw; o.lR.rotation.x = -sw;
        } else { o.lL.rotation.x = o.lR.rotation.x = 0; }
      }
    });

    cam.position.set(myPos.x + Math.sin(yaw) * dist, Math.sin(pitch) * dist + 1.5, myPos.z + Math.cos(yaw) * dist);
    cam.lookAt(myPos.x, 1.1, myPos.z);
    renderer.render(scene, cam);
  }

  function resize() {
    if (!renderer || !container) return;
    const w = container.clientWidth || 600, h = container.clientHeight || 400;
    renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
  }

  async function enter() {
    if (active || transitioning) return;
    transitioning = true;
    if (!window.THREE) {
      try { await loadScript('https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js'); }
      catch { transitioning = false; toast('Perumahan 3D membutuhkan koneksi internet (Three.js)', true); return; }
    }
    showFade('fa-door-open', 'Keluar ke Perumahan DBA...');
    beep('door');
    await new Promise(r => setTimeout(r, 170));

    Room3D.unmount();
    $('#os').style.display = 'none';
    $('#room').style.display = 'none';
    let wrap = $('#world');
    if (!wrap) {
      wrap = document.createElement('section'); wrap.id = 'world';
      wrap.innerHTML = `<div id="worldCanvas"></div>
        <div class="world-top">
          <button class="pri" id="wHome"><i class="fa-solid fa-house"></i> Masuk Rumah</button>
          <button id="wCafe"><i class="fa-solid fa-mug-hot"></i> Kafe DBA</button>
          <button id="wOffice"><i class="fa-solid fa-building"></i> Kantor</button>
          <span class="stat" id="worldOnline"><i class="fa-solid fa-users"></i> 1 pemain</span>
          <button id="wPhone"><i class="fa-solid fa-mobile-screen-button"></i> HP</button>
        </div>
        <div class="dpad" aria-label="Kontrol jalan">
          <button data-k="KeyW" style="grid-column:2" aria-label="Maju"><i class="fa-solid fa-chevron-up"></i></button>
          <button data-k="KeyA" style="grid-row:2;grid-column:1" aria-label="Kiri"><i class="fa-solid fa-chevron-left"></i></button>
          <button data-k="KeyS" style="grid-row:2;grid-column:2" aria-label="Mundur"><i class="fa-solid fa-chevron-down"></i></button>
          <button data-k="KeyD" style="grid-row:2;grid-column:3" aria-label="Kanan"><i class="fa-solid fa-chevron-right"></i></button>
        </div>
        <form id="wChat" class="world-chat">
          <input name="m" maxlength="100" placeholder="Chat ke pemain sekitar... (WASD / D-Pad / klik tanah)" autocomplete="off">
          <button class="pri"><i class="fa-solid fa-paper-plane"></i> Kirim</button>
        </form>`;
      document.body.append(wrap);
      $('#wHome', wrap).onclick = exit;
      $('#wCafe', wrap).onclick = openCafe;
      $('#wOffice', wrap).onclick = openOffice;
      $('#wPhone', wrap).onclick = () => PhoneUI.toggle();
      $$('.dpad [data-k]', wrap).forEach(b => {
        const k = b.dataset.k;
        b.onpointerdown = e => { e.preventDefault(); keys[k] = true; };
        b.onpointerup = b.onpointerleave = b.onpointercancel = () => { keys[k] = false; };
      });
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
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'low-power' });
      renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
      renderer.shadowMap.enabled = true;
      buildWorld();
      container.append(renderer.domElement);
      renderer.domElement.className = 'c3d';
      let wDrag = false, wMoved = false, wx = 0, wy = 0;
      renderer.domElement.onpointerdown = e => { wDrag = true; wMoved = false; wx = e.clientX; wy = e.clientY; };
      renderer.domElement.onpointermove = e => {
        if (!wDrag) return;
        const dx = e.clientX - wx, dy = e.clientY - wy;
        if (Math.hypot(dx, dy) > 5) wMoved = true;
        if (wMoved) { yaw -= dx * 0.006; pitch = Math.max(0.22, Math.min(1.05, pitch + dy * 0.005)); }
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
          if (h.object.userData.place === 'home') { exit(); return; }
          if (h.object.userData.place === 'cafe') { openCafe(); return; }
          if (h.object.userData.place === 'office') { openOffice(); return; }
          if (h.object.userData.npcId) { activeChat = h.object.userData.npcId; socialTab = 'ai'; PhoneUI.show('chat'); return; }
          if (h.object.userData.playerId) { toast(`Kamu menyapa ${h.object.userData.playerName}! Buka HP -> Chat untuk tambah teman.`); return; }
          if (h.object.userData.ground) { target = { x: h.point.x, z: h.point.z }; return; }
        }
      };
      addEventListener('resize', resize);
      addEventListener('keydown', e => { if (active && !e.target.closest('input,textarea')) keys[e.code] = true; });
      addEventListener('keyup', e => { keys[e.code] = false; });
    } else {
      updateWorldDayNight();
      if (meTorsoM) meTorsoM.color.set(AVATARS[P.avatar] || AVATARS.sky);
    }
    myPos = { x: 0, z: 2.4, rot: 0 };
    if (meG) { meG.position.set(myPos.x, 0, myPos.z); meG.rotation.y = 0; }
    target = null;
    active = true; resize();
    if (Cloud.online && uid) {
      Cloud.db.ref('dbsim/world/' + uid).onDisconnect().remove().catch(() => {});
      pushPresence(true);
      if (!worldRef) {
        worldRef = Cloud.db.ref('dbsim/world');
        worldRef.on('value', s => { remoteData = s.val() || {}; syncRemoteAvatars(); });
      }
    }
    if (!raf) raf = requestAnimationFrame(animate);
    setTimeout(() => { hideFade(); transitioning = false; }, 40);
    toast('Selamat datang di Perumahan DBA! Klik Rumahmu untuk masuk kembali ke kamar.');
  }

  function exit() {
    if (transitioning) return;
    transitioning = true;
    active = false; keys = {}; target = null;
    if (Cloud.online && uid) Cloud.db.ref('dbsim/world/' + uid).remove().catch(() => {});
    beep('door');
    showFade('fa-house-chimney', 'Masuk ke Kamar...');
    setTimeout(() => {
      const wrap = $('#world'); if (wrap) wrap.style.display = 'none';
      if ($('#os')?.style.display !== 'block') {
        $('#room').style.display = 'flex';
        room();
      }
      setTimeout(() => { hideFade(); transitioning = false; }, 40);
    }, 220);
  }

  return { enter, exit, openCafe, openOffice, isActive: () => active };
})();
