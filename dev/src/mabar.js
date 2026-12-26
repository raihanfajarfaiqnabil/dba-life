/* ---------- Dunia luar sudah dihapus: pintu pamungkas dan mabar di kamar ---------- */
const World3D = { isActive: () => false, enter() {}, exit() {}, setWeather() {}, setCompanion() {}, setBeacon() {}, syncHome() {}, ctx: () => ({}), spots: {} };

/* Pintu terkunci permanen; baru terbuka setelah semua misi laptop selesai */
window.Akhir = (() => {
  const sisa = () => MISSIONS.filter(m => assigned(m) && !P.done[m.id]).length;
  function modal(html) {
    const m = $('#modal'); m.innerHTML = `<div class="mbox" style="max-width:420px">${html}</div>`; m.hidden = false; m.onclick = null; return m;
  }
  function pintu() {
    const n = sisa();
    if (n) { beep('err'); return toast(`Pintu terkunci permanen. Terbuka kalau sudah tamat (${n} misi laptop lagi).`, true); }
    const m = modal(`<h3 style="margin:0 0 8px"><i class="fa-solid fa-door-open"></i> Buka pintu terakhir?</h3>
      <p class="mut">Kamu sudah tamat. Di balik pintu ini akhir cerita: karaktermu jatuh ke lautan api. Data game tidak dihapus.</p>
      <div class="row"><button id="akTidak" class="pri" style="flex:1">Tetap di kamar</button><button id="akYa" style="flex:1">Buka pintu</button></div>`);
    $('#akTidak', m).onclick = () => { m.hidden = true; };
    $('#akYa', m).onclick = () => { m.hidden = true; beep('door'); if (Room3D.isActive()) Room3D.openDoor(jatuh); else jatuh(); };
  }
  /* adegan 3D: melangkah maju dari tepi batu lalu jatuh ke api */
  async function jatuh() {
    if ($('#akhirView')) return;
    const view = document.createElement('div'); view.id = 'akhirView';
    view.style.cssText = 'position:fixed;inset:0;z-index:9999;background:#120302';
    document.body.append(view);
    const T = window.THREE, r = new T.WebGLRenderer({ antialias: true });
    r.setSize(innerWidth, innerHeight); r.setPixelRatio(Math.min(devicePixelRatio, 1.5)); view.append(r.domElement);
    const scene = new T.Scene(); scene.fog = new T.Fog(0x2a0502, 6, 24); scene.background = new T.Color(0x1a0302);
    const cam = new T.PerspectiveCamera(55, innerWidth / innerHeight, .1, 60);
    scene.add(new T.HemisphereLight(0xffb27a, 0xff3b00, 2.2));
    const sun = new T.PointLight(0xff5a1a, 60, 30); sun.position.set(0, -4, 3); scene.add(sun);
    const add = (geo, color, pos, basic) => { const o = new T.Mesh(geo, basic ? new T.MeshBasicMaterial({ color }) : new T.MeshStandardMaterial({ color, roughness: 1 })); o.position.set(...pos); scene.add(o); return o; };
    add(new T.BoxGeometry(2.4, 6, 4), 0x2b1a14, [0, -3, -2]);
    add(new T.BoxGeometry(.25, 2.4, .25), 0x4a2c18, [-.65, 1.2, -1.2]); add(new T.BoxGeometry(.25, 2.4, .25), 0x4a2c18, [.65, 1.2, -1.2]); add(new T.BoxGeometry(1.55, .25, .25), 0x4a2c18, [0, 2.45, -1.2]);
    const lava = add(new T.PlaneGeometry(60, 60, 40, 40), 0xff4d00, [0, -6, 0], true); lava.rotation.x = -Math.PI / 2;
    const lp = lava.geometry.attributes.position;
    const flames = [], cone = new T.ConeGeometry(.28, 1.3, 7);
    for (let i = 0; i < 150; i++) {
      const f = add(cone, [0xff7b00, 0xffb000, 0xff3300, 0xffd34d][i % 4], [(Math.random() - .5) * 14, -5.6, (Math.random() - .3) * 12], true);
      f.material.transparent = true; f.material.opacity = .8; f.material.blending = T.AdditiveBlending; f.material.depthWrite = false;
      f.userData = { p: Math.random() * 6, s: .5 + Math.random() * 1.3 }; flames.push(f);
    }
    const man = new T.Group(), rig = {}; man.position.set(0, 0, -1.6); scene.add(man);
    await Human.attach(man, rig, Human.myLook() || (P.gender === 'm' ? 'm1' : 'f4'), { style: () => Warga.myStyle() });
    let t = 0, last = performance.now(), vy = 0, fallen = false, done = false;
    rig.actor?.play('walk', 1.3);
    const end = () => {
      done = true;
      const card = document.createElement('div');
      card.style.cssText = 'position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;background:rgba(12,0,0,.72);color:#fff;text-align:center;padding:20px';
      card.innerHTML = '<h1 style="margin:0;color:#ff7a3d">KAMU MATI</h1><p style="margin:0">TAMAT. Terima kasih sudah bermain DBA Life.</p><button class="pri" id="akHidup">Hidup lagi di kamar</button>';
      view.append(card);
      card.querySelector('#akHidup').onclick = () => { cancelAnimationFrame(raf); rig.actor && Human.detach(rig); r.dispose(); view.remove(); P.tamat = Date.now(); save(); };
    };
    let raf = 0;
    const loop = now => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(.05, (now - last) / 1000); last = now; t += dt;
      if (man.position.z < .35 && !fallen) man.position.z += dt * 1.1;
      else { if (!fallen) { fallen = true; rig.actor?.play('idle'); window.beep?.('err'); } vy -= 7 * dt; man.position.y += vy * dt; man.position.z += dt * .5; man.rotation.x += dt * 1.6; }
      if (man.position.y < -6.5) { man.visible = false; if (!done) end(); }
      for (let i = 0; i < lp.count; i++) lp.setZ(i, Math.sin(lp.getX(i) * 1.3 + t * 2) * Math.cos(lp.getY(i) * 1.1 + t * 1.5) * .25);
      lp.needsUpdate = true;
      for (const f of flames) { const k = .6 + Math.abs(Math.sin(t * 3 * f.userData.s + f.userData.p)); f.scale.set(1, k * f.userData.s * 1.4, 1); f.position.y = -6 + .65 * f.scale.y; }
      const y = Math.min(0, man.position.y);
      cam.position.set(3.2, 2.1 + y * .55, 3.6); cam.lookAt(0, .7 + y * .85, -.2);
      r.render(scene, cam);
    };
    raf = requestAnimationFrame(loop);
  }
  return { pintu, sisa };
})();

/* Mabar: teman diundang ke kamar, posisinya terlihat langsung. Memakai aturan Firebase yang sudah ada. */
window.Mabar = (() => {
  const TANDA = '🏠 Undangan mabar: ayo masuk ke kamarku!';
  let room = null, ref = null, data = {}, raf = 0, timer = 0, last = performance.now();
  const peers = new Map(), listening = new Map();
  const online = () => typeof Cloud !== 'undefined' && Cloud.online && uid;
  const logged = () => online() && authUser && !authUser.isAnonymous;
  const name = id => scores[id]?.name || String(id).slice(0, 6);
  const chat = id => 'dbsim/chats/' + [uid, id].sort().join('_');

  function watch() {   // dengarkan undangan dari tiap teman
    if (!logged()) return;
    for (const fid of Object.keys(friends).filter(k => friends[k])) {
      if (listening.has(fid)) continue;
      const q = Cloud.db.ref(chat(fid)).limitToLast(1);
      listening.set(fid, q);
      q.on('child_added', s => {
        const msg = s.val();
        if (!msg || msg.from !== fid || msg.text !== TANDA || Math.abs(Date.now() - msg.ts) > 180000 || room === fid) return;
        tawaran(fid);
      }, () => listening.delete(fid));
    }
  }
  function tawaran(fid) {
    $('#mabarAsk')?.remove();
    const box = document.createElement('div'); box.id = 'mabarAsk'; box.className = 'card';
    box.style.cssText = 'position:fixed;left:50%;top:72px;transform:translateX(-50%);z-index:9000;width:min(340px,92vw)';
    box.innerHTML = `<b><i class="fa-solid fa-user-group"></i> ${esc(name(fid))} mengundangmu mabar</b><div class="row" style="margin-top:8px"><button class="pri" data-ok style="flex:1">Terima</button><button data-no style="flex:1">Tolak</button></div>`;
    document.body.append(box); beep('notif');
    box.querySelector('[data-ok]').onclick = () => { box.remove(); masuk(fid); toast(`Masuk ke kamar ${name(fid)}`); };
    box.querySelector('[data-no]').onclick = () => box.remove();
  }
  function masuk(host) {
    if (!online()) return toast('Butuh internet untuk mabar.', true);
    if (room === host) return;
    keluar(); room = host;
    Cloud.db.ref('dbsim/world/' + uid).onDisconnect().remove().catch(() => {});
    ref = Cloud.db.ref('dbsim/world'); ref.on('value', s => { data = s.val() || {}; sync(); });
    timer = setInterval(kirim, 500); kirim(); last = performance.now(); raf = requestAnimationFrame(gerak);
  }
  function keluar() {
    if (!room) return;
    clearInterval(timer); cancelAnimationFrame(raf); ref?.off(); ref = null; room = null; data = {};
    for (const id of [...peers.keys()]) buang(id);
    if (online()) Cloud.db.ref('dbsim/world/' + uid).remove().catch(() => {});
  }
  async function undang(fid) {
    if (!logged()) return toast('Masuk dengan email dulu.', true);
    try {
      await Cloud.db.ref(chat(fid)).push({ from: uid, text: TANDA, ts: Date.now() });
      if (room !== uid) masuk(uid);
      toast(`Undangan terkirim ke ${name(fid)}. Tunggu dia menekan Terima.`);
    } catch (e) { toast('Gagal mengundang: ' + e.message, true); }
  }
  function kirim() {
    const pos = Room3D.position?.();
    if (!room || !pos) return;
    const s = Warga.myStyle() || {};
    let msg = JSON.stringify([pos.seated ? 1 : 0, s.outfit || '', s.hijab || '', s.hijabColor || '', s.pants || '']);
    if (msg.length > 120) msg = '';
    Cloud.db.ref('dbsim/world/' + uid).set({
      name: String(P.name || 'Teman').slice(0, 24), x: Math.round(pos.x * 100) / 100, z: Math.round(pos.z * 100) / 100,
      rot: Math.round((pos.rot || 0) * 100) / 100, avatar: String(Human.myLook() || 'f4').slice(0, 40), rank: room, msg, ts: Date.now()
    }).catch(() => {});
  }
  function papan(text) {
    const T = window.THREE, c = document.createElement('canvas'); c.width = 256; c.height = 64;
    const g = c.getContext('2d'); g.fillStyle = 'rgba(2,8,23,.75)'; g.fillRect(0, 8, 256, 48); g.fillStyle = '#fff'; g.font = 'bold 28px sans-serif'; g.textAlign = 'center'; g.fillText(text.slice(0, 16), 128, 42);
    const s = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(c), depthTest: false })); s.scale.set(.8, .2, 1); s.position.y = 1.95; return s;
  }
  function sync() {
    const scene = Room3D.scene?.(), T = window.THREE;
    if (!scene || !room) return;
    const seen = new Set();
    for (const [id, v] of Object.entries(data)) {
      // hanya tuan rumah dan teman, yang berada di kamar yang sama
      if (id === uid || v.rank !== room || Math.abs(Date.now() - v.ts) > 60000 || !(friends[id] || id === room) || peers.size >= 4 && !peers.has(id)) continue;
      seen.add(id);
      let p = peers.get(id);
      if (!p) {
        p = { g: new T.Group(), rig: {}, v };
        p.g.position.set(v.x, 0, v.z); p.g.add(papan(String(v.name))); scene.add(p.g); peers.set(id, p);
        toast(`${v.name} masuk ke kamar`);
      }
      p.v = v;
      let m = []; try { m = JSON.parse(v.msg || '[]'); } catch {}
      p.seated = !!m[0];
      const style = m.length ? { outfit: m[1] || undefined, hijab: m[2] || undefined, hijabColor: m[3] || undefined, pants: m[4] || undefined, soft: 1 } : {};
      const look = /^[a-z_0-9]{2,12}$/.test(v.avatar) ? v.avatar : 'f4';
      Human.attach(p.g, p.rig, look, { turn: Math.PI, style: () => style });
    }
    for (const id of [...peers.keys()]) if (!seen.has(id)) { toast(`${peers.get(id).v.name} keluar dari kamar`); buang(id); }
  }
  function buang(id) {
    const p = peers.get(id); if (!p) return;
    Human.detach(p.rig); p.g.parent?.remove(p.g); peers.delete(id);
  }
  function gerak(now) {
    raf = requestAnimationFrame(gerak);
    const dt = Math.min(.1, (now - last) / 1000); last = now;
    for (const p of peers.values()) {
      const dx = p.v.x - p.g.position.x, dz = p.v.z - p.g.position.z, k = Math.min(1, dt * 6), moving = Math.hypot(dx, dz) > .06;
      p.g.position.x += dx * k; p.g.position.z += dz * k;
      let dr = (p.v.rot || 0) - p.g.rotation.y; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); p.g.rotation.y += dr * k;
      p.rig.actor?.play(moving ? 'walk' : p.seated ? 'sit' : 'idle', moving ? 1.3 : 1);
    }
  }
  function buka() {
    const m = $('#modal'), list = Object.keys(friends || {}).filter(k => friends[k]);
    m.innerHTML = `<div class="mbox" style="max-width:440px">
      <div class="row"><h3 style="flex:1;margin:0"><i class="fa-solid fa-user-group"></i> Mabar di Kamar</h3><button data-close><i class="fa-solid fa-xmark"></i></button></div>
      ${!logged() ? `<p class="mut">Mabar butuh akun email (gratis), supaya hanya temanmu yang bisa masuk.</p><button class="pri" id="mbAkun" style="width:100%">Daftar / Masuk</button>` : `
      ${room ? `<div class="card row"><span style="flex:1">${room === uid ? 'Kamarmu terbuka untuk teman' : 'Kamu di kamar ' + esc(name(room))} · ${peers.size + 1} orang</span><button id="mbKeluar">${room === uid ? 'Tutup' : 'Keluar'}</button></div>` : ''}
      ${list.length ? list.map(f => `<div class="card row"><span style="flex:1">${esc(name(f))}</span><button class="pri" data-undang="${esc(f)}">Undang</button></div>`).join('') : '<p class="mut">Belum ada teman. Tambahkan lewat menu teman, pakai ID Teman.</p>'}
      <button id="mbTeman" style="width:100%">Tambah / kelola teman</button>`}
    </div>`;
    m.hidden = false; m.onclick = e => { if (e.target === m) m.hidden = true; };
    $('[data-close]', m).onclick = () => { m.hidden = true; };
    $('#mbAkun', m)?.addEventListener('click', () => openAccount('register'));
    $('#mbKeluar', m)?.addEventListener('click', () => { keluar(); buka(); });
    $('#mbTeman', m)?.addEventListener('click', () => { m.hidden = true; launch('social'); });
    $$('[data-undang]', m).forEach(b => b.onclick = () => { m.hidden = true; undang(b.dataset.undang); });
  }
  setInterval(watch, 4000);
  return { buka, masuk, keluar, undang, room: () => room, peers };
})();
