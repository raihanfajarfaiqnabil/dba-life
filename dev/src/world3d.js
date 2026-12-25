/* ---------- Perumahan 3D Multiplayer (Keluar Rumah & Bertemu Pemain Lain) ---------- */
const World3D = (() => {
  let active = false, renderer, scene, cam, raf, container;
  let meG, meLegL, meLegR, meArmL, meArmR, myPos = { x: 0, z: 3.5, rot: 0 }, target = null;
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

  function makeLabel(text, sub = '') {
    const c = document.createElement('canvas'); c.width = 256; c.height = 72;
    const g = c.getContext('2d');
    g.fillStyle = 'rgba(7,12,24,0.82)'; g.beginPath(); g.roundRect(8, 8, 240, 56, 14); g.fill();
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
    return { g, aL, aR, lL, lR, lb };
  }

  function makeHouse(x, z, wallColor, roofColor, title, tag) {
    const h = new THREE.Group();
    h.add(box(4.8, 3.0, 4.2, mat(wallColor, 0.85), 0, 1.5, 0));
    const roof = new THREE.Mesh(new THREE.ConeGeometry(3.7, 1.8, 4), mat(roofColor, 0.8));
    roof.position.y = 3.9; roof.rotation.y = Math.PI / 4; roof.castShadow = true; h.add(roof);
    h.add(box(0.95, 1.9, 0.12, mat(0x7c4a26), 0, 0.95, 2.12));
    h.add(box(1.1, 0.9, 0.12, new THREE.MeshBasicMaterial({ color: 0xbae6fd }), -1.4, 1.65, 2.12));
    h.add(box(1.1, 0.9, 0.12, new THREE.MeshBasicMaterial({ color: 0xbae6fd }), 1.4, 1.65, 2.12));
    if (title) { const lb = makeLabel(title); lb.sprite.position.set(0, 5.2, 0); h.add(lb.sprite); }
    if (tag) h.traverse(o => { if (o.isMesh) o.userData.place = tag; });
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

  function buildWorld() {
    scene = new THREE.Scene();
    const night = P.minutes % 1440 >= 1140 || P.minutes % 1440 < 360;
    scene.background = new THREE.Color(night ? 0x070d1e : 0x38bdf8);
    scene.fog = new THREE.Fog(night ? 0x070d1e : 0x7dd3fc, 18, 46);
    cam = new THREE.PerspectiveCamera(45, 1, 0.1, 80);
    ray = new THREE.Raycaster(); mouse = new THREE.Vector2();

    scene.add(new THREE.AmbientLight(0xdbeafe, night ? 0.45 : 0.72));
    const sun = new THREE.DirectionalLight(night ? 0x93c5fd : 0xfffbeb, night ? 0.5 : 1.0);
    sun.position.set(10, 18, 12); sun.castShadow = true; scene.add(sun);

    const grass = box(44, 0.2, 34, mat(0x15803d, 0.95), 0, -0.1, 0); grass.userData.ground = true; scene.add(grass);
    const road = box(44, 0.04, 5.2, mat(0x1e293b, 0.9), 0, 0.02, 5.5); road.userData.ground = true; scene.add(road);
    for (let x = -18; x <= 18; x += 3.5) scene.add(box(1.8, 0.05, 0.16, mat(0xfbbf24), x, 0.03, 5.5));
    scene.add(box(44, 0.06, 1.5, mat(0x94a3b8, 0.85), 0, 0.03, 2.2));

    // Bangunan interaktif Perumahan DBA
    scene.add(makeHouse(0, -3.2, 0xe2e8f0, 0x0284c7, '🏠 Rumahmu', 'home'));
    scene.add(makeHouse(-8.5, -3.2, 0xfef3c7, 0xe11d48, 'Rumah Sari', 'sari'));
    scene.add(makeHouse(8.5, -3.2, 0x0f172a, 0x0ea5e9, '🏢 Kantor & Server', 'office'));
    scene.add(makeHouse(-8.5, 11.5, 0x451a03, 0xd97706, '☕ Kafe DBA', 'cafe'));
    scene.add(makeHouse(8.5, 11.5, 0xf1f5f9, 0xa855f7, 'Rumah Nadia', 'nadia'));

    [[-14, 1], [-4.2, -1], [4.2, -1], [14, 1], [-13, 9], [0, 10.5], [13, 9]].forEach(([x, z]) => scene.add(makeTree(x, z)));
    [-10, 0, 10].forEach(x => {
      scene.add(box(0.14, 3.6, 0.14, mat(0x334155), x, 1.8, 2.6));
      scene.add(new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), new THREE.MeshBasicMaterial({ color: 0xfef08a }))).position.set(x, 3.7, 2.6);
      if (night) { const pl = new THREE.PointLight(0xfde68a, 1.1, 10); pl.position.set(x, 3.5, 2.6); scene.add(pl); }
    });

    const av = makeAvatar(AVATARS[P.avatar] || AVATARS.sky, P.name, rank());
    meG = av.g; meLegL = av.lL; meLegR = av.lR; meArmL = av.aL; meArmR = av.aR;
    meG.position.set(myPos.x, 0, myPos.z);
    scene.add(meG);

    NPCS_OUT.forEach(n => {
      const a = makeAvatar(n.color, n.name, n.msg);
      a.g.position.set(n.x, 0, n.z);
      a.g.traverse(o => { o.userData.npcId = n.npcId; o.userData.npcName = n.name; });
      scene.add(a.g);
      others[n.id] = { ...a, x: n.x, z: n.z, isNpc: true, baseX: n.x };
    });
  }

  function openCafe() {
    const m = $('#modal');
    const menu = [
      ['Kopi Susu Gula Aren', 18000, 35, 20, '☕'],
      ['Matcha Latte', 22000, 25, 35, '🍵'],
      ['Croissant Hangat', 15000, 40, 10, '🥐']
    ];
    m.innerHTML = `<div class="mbox">
      <div class="row" style="margin-bottom:8px"><h3 style="flex:1;margin:0">☕ Kafe DBA</h3><span class="tag ok">Rp${P.money.toLocaleString('id')}</span><button data-close>✕</button></div>
      <div class="card"><b>Menu Kafe</b>
        ${menu.map(([n, pr, en, fo, em], i) => `<div class="row" style="margin-top:8px"><span style="font-size:20px">${em}</span><div style="flex:1"><b>${n}</b><div class="mut" style="font-size:11.5px">+${en} Energi, +${fo} Fokus</div></div><button class="pri" data-cf="${i}">Rp${pr.toLocaleString('id')}</button></div>`).join('')}
      </div>
      <div class="card"><b>💼 Proyek Kilat Klien Kafe</b>
        <p class="mut" style="font-size:12px;margin:4px 0 8px">Bantu klien di kafe menyelesaikan Tantangan Cepat SQL berbatas waktu (90 detik) untuk bonus gaji +Rp100.000 & +100 XP!</p>
        <button class="pri" id="cfChallenge" style="width:100%">⚡ Mulai Tantangan Cepat SQL</button>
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
      <div class="row" style="margin-bottom:8px"><h3 style="flex:1;margin:0">🏢 Kantor & Gedung Server DBA</h3><button data-close>✕</button></div>
      <div class="card"><b>📋 Absen Shift Harian (Hari ${P.day})</b>
        <p class="mut" style="font-size:12px;margin:4px 0 8px">Cek server harian dan klaim tunjangan kehadiran +Rp75.000 setiap hari!</p>
        <button class="pri" id="offShift" ${claimed ? 'disabled' : ''} style="width:100%">${claimed ? '✔ Sudah Absen Hari Ini' : '✔ Absen Shift (+Rp75.000)'}</button>
      </div>
      <div class="card"><b>⚡ Tantangan Cepat SQL (90 Detik)</b>
        <p class="mut" style="font-size:12px;margin:4px 0 8px">Uji kecepatan query SQL-mu di ruang server kantor. Hadiah: +Rp100.000 & +100 XP!</p>
        <button class="pri" id="offChallenge" style="width:100%">⚡ Mulai Tantangan Cepat</button>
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
    const el = $('#worldOnline'); if (el) el.textContent = `👥 ${cnt + 1} pemain`;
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
    if (!window.THREE) {
      try { await loadScript('https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js'); }
      catch { toast('Perumahan 3D membutuhkan koneksi internet (Three.js)', true); return; }
    }
    Room3D.unmount();
    $('#os').style.display = 'none';
    $('#room').style.display = 'none';
    let wrap = $('#world');
    if (!wrap) {
      wrap = document.createElement('section'); wrap.id = 'world';
      wrap.innerHTML = `<div id="worldCanvas"></div>
        <div class="world-top">
          <button class="pri" id="wHome">🏠 Masuk Rumah</button>
          <button id="wCafe">☕ Kafe DBA</button>
          <button id="wOffice">🏢 Kantor</button>
          <span class="stat" id="worldOnline">👥 1 pemain</span>
          <button id="wPhone">📱 HP</button>
        </div>
        <div class="dpad" aria-label="Kontrol jalan">
          <button data-k="KeyW" style="grid-column:2">▲</button>
          <button data-k="KeyA" style="grid-row:2;grid-column:1">◀</button>
          <button data-k="KeyS" style="grid-row:2;grid-column:2">▼</button>
          <button data-k="KeyD" style="grid-row:2;grid-column:3">▶</button>
        </div>
        <form id="wChat" class="world-chat">
          <input name="m" maxlength="100" placeholder="Chat ke pemain sekitar... (WASD / D-Pad / klik tanah)" autocomplete="off">
          <button class="pri">Kirim</button>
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
      renderer.domElement.onclick = e => {
        const r = renderer.domElement.getBoundingClientRect();
        mouse.x = ((e.clientX - r.left) / r.width) * 2 - 1;
        mouse.y = -((e.clientY - r.top) / r.height) * 2 + 1;
        ray.setFromCamera(mouse, cam);
        for (const h of ray.intersectObjects(scene.children, true)) {
          if (h.object.userData.place === 'home') { exit(); return; }
          if (h.object.userData.place === 'cafe') { openCafe(); return; }
          if (h.object.userData.place === 'office') { openOffice(); return; }
          if (h.object.userData.npcId) { activeChat = h.object.userData.npcId; socialTab = 'ai'; PhoneUI.show('chat'); return; }
          if (h.object.userData.playerId) { toast(`Kamu menyapa ${h.object.userData.playerName}! Buka HP → Chat untuk tambah teman.`); return; }
          if (h.object.userData.ground) { target = { x: h.point.x, z: h.point.z }; return; }
        }
      };
      addEventListener('resize', resize);
      addEventListener('keydown', e => { if (active && !e.target.closest('input,textarea')) keys[e.code] = true; });
      addEventListener('keyup', e => { keys[e.code] = false; });
    }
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
    beep('door');
    toast('Selamat datang di Perumahan DBA! Mampir ke Kafe DBA atau Kantor untuk bonus.');
  }

  function exit() {
    active = false; keys = {}; target = null;
    const wrap = $('#world'); if (wrap) wrap.style.display = 'none';
    if (Cloud.online && uid) Cloud.db.ref('dbsim/world/' + uid).remove().catch(() => {});
    $('#room').style.display = 'flex';
    room(); beep('door');
  }

  return { enter, exit, openCafe, openOffice, isActive: () => active };
})();
