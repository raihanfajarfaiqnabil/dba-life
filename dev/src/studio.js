/* ---------- Studio 3D: karakter berdiri dan berubah langsung saat memilih wajah, baju, hijab, badan ---------- */
window.Studio = (() => {
  const OWNERS = '#creator:not([hidden]), #stylePanel, #wargaCard.studio, #lobby:not([hidden])';
  const FACE_KEYS = /hijab|skin|acc/;
  let scenery = null, hemi, key, el = null, renderer, scene, cam, turn, raf = 0, disc, rig = {}, want = 0, view = 'body', yaw = 0, zoom = 1, drag = null, ro, target;

  const note = html => { const n = el?.querySelector('.st-note'); if (n) { n.innerHTML = html; n.hidden = !html; } };

  async function build() {
    if (!window.THREE?.SRGBColorSpace) await Gfx3D.load();
    if (!el || renderer) return;
    const T = window.THREE, stage = el.querySelector('.st-stage');
    renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
    stage.prepend(renderer.domElement);
    scene = new T.Scene(); cam = new T.PerspectiveCamera(30, 1, .1, 200); turn = new T.Group(); scene.add(turn);
    hemi = new T.HemisphereLight('#eaf2ff', '#4a4038', 1.9); scene.add(hemi);
    key = new T.DirectionalLight('#fff1dd', 2.2); key.position.set(1.6, 3, 2.4); key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024); Object.assign(key.shadow.camera, { left: -1.5, right: 1.5, top: 2.5, bottom: -1, near: .5, far: 8 }); key.shadow.bias = -.0005;
    const rim = new T.DirectionalLight('#cfe4ff', .7); rim.position.set(-2, 2.2, -2);
    const fill = new T.DirectionalLight('#fff6ee', 1.25); fill.position.set(-.4, 1.7, 3.5);
    scene.add(key, rim, fill);
    const floor = new T.Mesh(new T.CylinderGeometry(.75, .8, .08, 64), new T.MeshStandardMaterial({ color: '#1e2c49', roughness: .5, metalness: .2 }));
    floor.position.y = -.04; floor.receiveShadow = true;
    const ring = new T.Mesh(new T.TorusGeometry(.76, .008, 8, 80), new T.MeshBasicMaterial({ color: '#38bdf8' }));
    ring.rotation.x = Math.PI / 2; ring.position.y = .012; floor.position.y = -.038; scene.add(floor, ring);
    disc = floor; backdrop();
    target = new T.Vector3(0, .95, 0);
    const size = () => { const w = stage.clientWidth || 1, h = stage.clientHeight || 1; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
    ro = new ResizeObserver(size); ro.observe(stage); size();
    const cv = renderer.domElement;
    cv.style.touchAction = 'none';
    const fingers = new Map(); let pinch = 0;
    const gap = () => { const [a, b] = [...fingers.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]); };
    cv.onpointerdown = e => { fingers.set(e.pointerId, [e.clientX, e.clientY]); try { cv.setPointerCapture(e.pointerId); } catch {} drag = fingers.size === 1 ? e.clientX : null; pinch = fingers.size === 2 ? gap() : 0; };
    cv.onpointermove = e => {
      if (!fingers.has(e.pointerId)) return;
      fingers.set(e.pointerId, [e.clientX, e.clientY]);
      if (fingers.size === 2) { const d = gap(); if (pinch && d) zoomBy(pinch / d); pinch = d; }
      else if (drag !== null) { yaw += (e.clientX - drag) * .012; drag = e.clientX; }
    };
    cv.onpointerup = cv.onpointercancel = e => { fingers.delete(e.pointerId); pinch = 0; drag = fingers.size === 1 ? [...fingers.values()][0][0] : null; };
    cv.onwheel = e => { e.preventDefault(); zoomBy(1 + e.deltaY * .001); };
    loop();
  }

  const zoomBy = f => { zoom = Math.max(.4, Math.min(1.8, zoom * f)); };
  const headPos = () => rig.actor?.group.getObjectByName('Bip01_Head');
  function loop() {
    raf = requestAnimationFrame(loop);
    if (!document.querySelector(OWNERS)) return close();
    const T = window.THREE, head = headPos();
    turn.rotation.y += (yaw - turn.rotation.y) * .25;
    const hy = head ? head.getWorldPosition(new T.Vector3()).y : 1.55, face = view === 'face';
    const aim = new T.Vector3(0, face ? hy + .02 : hy * .56, 0);
    // jarak dihitung supaya seluruh badan (atau wajah) muat di layar sempit maupun lebar
    const half = Math.tan(cam.fov * Math.PI / 360), tall = face ? .62 : hy + .5, wide = face ? .5 : 1.1;
    const dist = Math.max(tall / 2 / half, wide / 2 / half / cam.aspect) * zoom;
    target.lerp(aim, .12);
    cam.position.lerp(new T.Vector3(0, target.y + (face ? .02 : .2), dist), .12);
    cam.lookAt(target);
    scenery?.tick?.(performance.now() / 1000);
    renderer.render(scene, cam);
  }

  function backdrop() {
    const T = window.THREE;
    Scenery.dispose(scenery); scenery = Scenery.build(T, P.backdrop || 'senja'); scene.add(scenery.group);
    scene.background = scenery.sky; scene.fog = new T.Fog(...scenery.fog);
    const [c, x, y, z] = scenery.sun; key.color.set(c).lerp(new T.Color('#ffffff'), .55); key.position.set(x, y, Math.abs(z)); hemi.color.set(scenery.hemi[0]).lerp(new T.Color('#ffffff'), .5); hemi.groundColor.set(scenery.hemi[1]);
    disc.visible = false;
  }
  function nextBackdrop() {
    const i = Scenery.LIST.findIndex(l => l[0] === (P.backdrop || 'senja'));
    P.backdrop = Scenery.LIST[(i + 1) % Scenery.LIST.length][0]; save(); if (renderer) backdrop();
  }
  function open() {
    if (el) return;
    el = document.createElement('div'); el.id = 'studio';
    el.innerHTML = `<div class="st-stage"><div class="st-note">Menyiapkan karakter 3D...</div>
      <div class="st-tools"><button data-v="body"><i class="fa-solid fa-person"></i> Badan</button><button data-v="face"><i class="fa-solid fa-face-smile"></i> Wajah</button><button data-z="0.8" aria-label="Perbesar"><i class="fa-solid fa-magnifying-glass-plus"></i></button><button data-z="1.25" aria-label="Perkecil"><i class="fa-solid fa-magnifying-glass-minus"></i></button><button data-turn aria-label="Putar karakter"><i class="fa-solid fa-rotate"></i> Putar</button><button data-emo><i class="fa-solid fa-masks-theater"></i> Ekspresi</button><button data-bg aria-label="Ganti latar"><i class="fa-solid fa-mountain-sun"></i> Latar</button></div></div>`;
    document.body.append(el);
    el.querySelectorAll('[data-v]').forEach(b => b.onclick = () => setView(b.dataset.v));
    el.querySelectorAll('[data-z]').forEach(b => b.onclick = () => zoomBy(+b.dataset.z));
    el.querySelector('[data-turn]').onclick = () => { yaw += Math.PI / 4; };
    el.querySelector('[data-bg]').onclick = nextBackdrop;
    let emo = 0;
    el.querySelector('[data-emo]').onclick = () => { setView('face'); rig.actor?.emote(['senyum', 'kedip', 'kaget', 'cium', 'sedih'][emo++ % 5], 4); };
    view = 'body'; yaw = 0; zoom = 1;
    build().then(() => { if (!renderer) return; }).catch(() => fail());
  }
  const fail = () => note('Tampilan 3D tidak bisa dimuat di perangkat ini. Coba aktifkan akselerasi grafis di browser lalu muat ulang.');
  function setView(v) { view = v; zoom = 1; el?.querySelectorAll('[data-v]').forEach(b => b.classList.toggle('on', b.dataset.v === v)); }

  /* id = wajah/model, style = fungsi yang mengembalikan pilihan outfit saat ini */
  async function set(id, style, changed) {
    open();
    if (changed) setView(FACE_KEYS.test(changed) ? 'face' : 'body');
    const n = ++want;
    try {
      await build();
      if (!el || n !== want) return;
      if (!id) { Human.detach(rig); return note('Karakter kartun klasik tidak punya pratinjau 3D. Pilih salah satu wajah untuk karakter realistis.'); }
      if (rig.actor?.key !== id) note('Memuat karakter...');
      const actor = await Human.attach(turn, rig, id, { style, onReady: a => a.play('idle') });
      if (n !== want || !el) return;
      if (!actor) return note('Karakter gagal diunduh. Cek koneksi internet lalu pilih lagi.');
      note('');
    } catch { fail(); }
  }

  function close() {
    if (!el) return;
    cancelAnimationFrame(raf); raf = 0; ro?.disconnect(); Human.detach(rig); rig = {}; want++; Scenery.dispose(scenery); scenery = null;
    renderer?.dispose(); renderer?.forceContextLoss(); renderer = null;
    el.remove(); el = null;
  }

  return { open, set, view: setView, close, nextBackdrop, isOpen: () => !!el };
})();
