/* ---------- Manusia 3D realistis (Microsoft Rocketbox, lisensi MIT: assets/chars/LICENSE.txt) ---------- */
window.Human = (() => {
  const BASE = 'assets/chars/';
  // karakter Raihan memakai tubuh dasar dari library ditambah busana siap pakai
  const MODEL = { fafa: 'f6', fuli: 'f5', feye: 'f7', frea: 'f7', marka: 'm4' };
  const LOOKS = [['fafa', 'Fafa'], ['marka', 'Arka'], ['fuli', 'Fuli'], ['feye', 'Feye'], ['f4', 'Citra · Indonesia'], ['f5', 'Yuki · Jepang'], ['f6', 'Mei Lin · Singapura'], ['f7', 'Hana · Korea'], ['f1', 'Sinta'], ['f2', 'Ayu'], ['f3', 'Nisa'], ['m1', 'Raka'], ['m2', 'Bima'], ['m3', 'Dimas'], ['frea', 'Rea']];
  const MALE = ['m1', 'm2', 'm3'], FEMALE = ['f4', 'f5', 'f6', 'f7', 'f1', 'f2', 'f3'];
  let libs = null;
  const models = {}, clipSets = {};
  const lib = () => libs ||= Promise.all([import('three/addons/loaders/GLTFLoader.js'), import('three/addons/utils/SkeletonUtils.js')])
    .then(([g, s]) => ({ loader: new g.GLTFLoader(), clone: s.clone }));
  const model = key => { const id = MODEL[key] || key; return models[id] ||= lib().then(l => l.loader.loadAsync(BASE + id + '.glb')).catch(e => { delete models[id]; throw e; }); };
  const clips = g => clipSets[g] ||= fetch(BASE + 'clips_' + g + '.json').then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(data => {
    const T = window.THREE, out = {};
    for (const [name, c] of Object.entries(data)) {
      const times = Array.from({ length: c.n }, (_, i) => i / (c.n - 1) * c.dur), tracks = [];
      for (const [bone, v] of Object.entries(c.bones)) tracks.push(new T.QuaternionKeyframeTrack(bone + '.quaternion', v.length === 4 ? [0] : times, v.map(x => x / 10000)));
      tracks.push(new T.VectorKeyframeTrack('Bip01.position', times, c.root.flatMap(y => [0, y, 0])));
      out[name] = new T.AnimationClip(name, c.dur, tracks);
    }
    return out;
  }).catch(e => { delete clipSets[g]; throw e; });

  const hash = s => [...String(s)].reduce((a, c) => a + c.charCodeAt(0), 0);
  function lookFor(name, gender) {
    if (/dini|\(Tutor\)/i.test(name)) return window.Kakak?.pilih().look || 'dini';
    const female = /^(f|female|perempuan)$/.test(gender || '');
    const list = female ? FEMALE : MALE; return list[hash(name) % list.length];
  }
  const myLook = () => (window.Anime?.LIST[P.look]?.dewasa || P.look === 'frea') && !(P.age >= 18) ? 'f4' : P.look === 'klasik' ? null : P.look || (P.gender === 'm' ? 'm1' : 'f4');

  /* Pasang tubuh realistis pada rig lama. Rig lama tetap mengatur posisi, rotasi, dan klik. */
  async function attach(host, rig, id, opts = {}) {
    const want = rig.wantLook = id;
    const style = opts.style;
    if (rig.actor?.key === id) { if (style) Wardrobe.apply(rig.actor, style()); return rig.actor; }
    if (!id) { detach(rig); return null; }
    if (window.Anime?.has(id)) {   // karakter anime dibangun langsung, tanpa berkas model
      detach(rig);
      const actor = Anime.actor(id, opts);
      if (rig.hipsG) rig.hipsG.visible = false;
      host.add(actor.group); rig.actor = actor; opts.onReady?.(actor);
      return actor;
    }
    let lib_, gltf, set;
    try { [lib_, gltf, set] = await Promise.all([lib(), model(id), clips(id[0] === 'm' ? 'm' : 'f')]); }
    catch { return null; }   // tanpa jaringan: karakter lama tetap tampil
    if (rig.wantLook !== want) return null;
    detach(rig);
    const T = window.THREE, group = lib_.clone(gltf.scene), mixer = new T.AnimationMixer(group), actions = {};
    group.rotation.y = opts.turn || 0;
    group.traverse(o => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; if (opts.userData) Object.assign(o.userData, opts.userData); } });
    for (const [k, c] of Object.entries(set)) actions[k] = mixer.clipAction(c);
    const base = { id: MODEL[id] || id, key: id, group, userData: opts.userData || {} };
    Wardrobe.prepare(base);
    let cur = null, last = performance.now(), lift = 0;
    // tulang wajah: posisi asal + arah gerak (atas, keluar, depan) dalam ruang karakter
    group.updateMatrixWorld(true);
    const face = {}, wq = group.getWorldQuaternion(new T.Quaternion());
    for (const n of ['LEyeBlinkTop', 'REyeBlinkTop', 'LEyeBlinkBottom', 'REyeBlinkBottom', 'LMouthCorner', 'RMouthCorner', 'LCheek', 'RCheek', 'LInnerEyebrow', 'RInnerEyebrow', 'LOuterEyebrow', 'ROuterEyebrow', 'MMiddleEyebrow', 'MUpperLip', 'MBottomLip', 'MJaw']) {
      const b = group.getObjectByName('Bip01_' + n); if (!b) continue;
      const at = b.getWorldPosition(new T.Vector3()), zero = b.parent.worldToLocal(at.clone());
      const dir = v => b.parent.worldToLocal(at.clone().add(v.applyQuaternion(wq))).sub(zero);
      face[n] = { b, base: b.position.clone(), x: dir(new T.Vector3(n[0] === 'R' ? -1 : 1, 0, 0)), y: dir(new T.Vector3(0, 1, 0)), z: dir(new T.Vector3(0, 0, 1)) };
    }
    let dasarY = null, lompatMulai = 0, mood = null, until = 0, ngomong = 0, mangap = 0, clock = Math.random() * 4, crouched = 0;
    const move = (n, out, up, fwd) => { const f = face[n]; if (f) f.b.position.addScaledVector(f.x, out).addScaledVector(f.y, up).addScaledVector(f.z, fwd); };
    function express(dt) {
      clock += dt;
      for (const f of Object.values(face)) f.b.position.copy(f.base);
      const m = performance.now() < until ? mood : null;
      let shutL = m !== 'kaget' && clock % 4.2 < .13 ? 1 : 0, shutR = shutL;
      if (m === 'kedip') { shutL = 0; shutR = 1; } if (m === 'cium') shutL = shutR = 1;
      if (m === 'ngantuk') shutL = shutR = .75 + .25 * Math.max(0, Math.sin(clock * 1.6)); if (m === 'tawa') shutL = shutR = .7; if (m === 'malu') shutL = shutR = .45;
      for (const [s, v] of [['L', shutL], ['R', shutR]]) { move(s + 'EyeBlinkTop', 0, -.0088 * v, .0012 * v); move(s + 'EyeBlinkBottom', 0, .0018 * v, 0); }
      for (const s of ['L', 'R']) {
        if (m === 'marah') { move(s + 'InnerEyebrow', 0, -.0055, 0); move(s + 'OuterEyebrow', 0, .002, 0); move(s + 'MouthCorner', -.001, -.0035, 0); }
        if (m === 'bingung') { move(s + 'InnerEyebrow', 0, s === 'L' ? .006 : -.002, 0); move(s + 'MouthCorner', 0, s === 'L' ? -.003 : .002, 0); }
        if (m === 'senyum' || m === 'kedip' || m === 'tawa' || m === 'malu') { move(s + 'MouthCorner', .0045, .0065, -.001); move(s + 'Cheek', .001, .0035, .001); }
        if (m === 'kaget') { move(s + 'InnerEyebrow', 0, .007, 0); move(s + 'OuterEyebrow', 0, .0065, 0); }
        if (m === 'cium') move(s + 'MouthCorner', -.007, 0, .003);
        if (m === 'sedih') { move(s + 'InnerEyebrow', 0, .0055, 0); move(s + 'MouthCorner', 0, -.0045, 0); }
      }
      if (m === 'cium') { move('MUpperLip', 0, 0, .005); move('MBottomLip', 0, .001, .005); }
      const open = m === 'tawa' ? .007 + .006 * Math.abs(Math.sin(clock * 9)) : m === 'ngantuk' && Math.sin(clock * 1.6) > .8 ? .011 : m === 'kaget' || performance.now() < mangap ? .012 : performance.now() < ngomong || actor.anim === 'talk' && window.speechSynthesis?.speaking ? .0065 * Math.abs(Math.sin(clock * 11)) : 0;
      if (open) { move('MJaw', 0, -open * .6, 0); move('MBottomLip', 0, -open, 0); }
    }
    function squat(dt) {
      const want = actor.crouch && actor.anim !== 'sit' ? 1 : 0;
      if (actor.anim === 'walk' || actor.anim === 'run') actor.crouch = false;
      crouched += (want - crouched) * Math.min(1, dt * 8);
      if (crouched < .01) return;
      const fwd = new T.Vector3(0, 0, 1).applyQuaternion(group.getWorldQuaternion(new T.Quaternion())), at = n => group.getObjectByName('Bip01_' + n).getWorldPosition(new T.Vector3());
      group.updateMatrixWorld(true);
      for (const s of ['L_', 'R_']) {
        aim(actor, s + 'Thigh', s + 'Calf', at(s + 'Thigh').addScaledVector(fwd, 1).add(new T.Vector3(0, -.12, 0)), crouched);
        aim(actor, s + 'Calf', s + 'Foot', at(s + 'Calf').addScaledVector(fwd, -.42).add(new T.Vector3(0, -1, 0)), crouched);
        aim(actor, s + 'Foot', s + 'Toe0', at(s + 'Foot').addScaledVector(fwd, 1).add(new T.Vector3(0, -.55, 0)), crouched);
      }
      aim(actor, 'Spine', 'Neck', at('Spine').addScaledVector(fwd, .35).add(new T.Vector3(0, 1, 0)), crouched);
    }
    const actor = Object.assign(base, {
      hand: group.getObjectByName('Bip01_R_Hand'),
      lompat() { if (performance.now() - lompatMulai > 640) lompatMulai = performance.now(); },
      emoji(teks) {   // emoji besar yang naik dari atas kepala lalu memudar
        const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.font = '96px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(teks, 64, 70);
        const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace;
        const s = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthTest: false })); s.scale.setScalar(.34); s.raycast = () => {}; group.add(s);
        const mulai = performance.now();
        (function naik() { const u = (performance.now() - mulai) / 2600; if (u >= 1 || !s.parent) { group.remove(s); tex.dispose(); s.material.dispose(); return; } s.position.set(0, 1.95 + u * .45, 0); s.material.opacity = Math.min(1, (1 - u) * 3); requestAnimationFrame(naik); })();
      },
      mangap(secs = .5) { mangap = performance.now() + secs * 1000; },
      bicara(secs = 3) { ngomong = performance.now() + secs * 1000; },
      emote(name, secs = 2) { mood = name; until = performance.now() + secs * 1000; },
      play(name, speed = 1) {
        const a = actions[name] || actions.idle;
        a.timeScale = name === 'walk' ? Math.max(0.6, Math.min(2.2, speed / 1.4)) : name === 'run' ? Math.max(0.7, Math.min(1.7, speed / 3.6)) : speed || 1;
        if (cur === a) return;
        a.reset().play(); if (cur) cur.crossFadeTo(a, 0.28, false); cur = a; actor.anim = name;
        lift = name === 'sit' || name === 'drink' && opts.seatedDrink ? 0.1 : 0;
      }
    });
    actor.play('idle'); mixer.update(0);
    if (style) Wardrobe.apply(actor, style());
    let first = null; group.traverse(o => { if (!first && o.isSkinnedMesh) first = o; });
    first.onBeforeRender = () => {   // animasi jalan sendiri selama karakter digambar
      const now = performance.now(), dt = Math.min(0.1, (now - last) / 1000);
      if (dt < 0.008) return;
      last = now; mixer.update(dt);
      dasarY ??= group.position.y; dasarY += ((actor.crouch && actor.anim !== 'sit' ? -.43 : lift + (actor.legLift || 0) * group.scale.y) - dasarY) * Math.min(1, dt * 10);
      const u = (now - lompatMulai) / 620;   // parabola lompat di atas tinggi dasar
      group.position.y = dasarY + (u < 1 && actor.anim !== 'sit' ? .42 * 4 * u * (1 - u) : 0);
      squat(dt); express(dt);
      actor.pose?.(dt);
    };
    if (rig.hipsG) rig.hipsG.visible = false;
    host.add(group); rig.actor = actor;
    opts.onReady?.(actor);
    return actor;
  }
  function aim(actor, bone, child, target, w = 1) {
    const T = window.THREE, b = actor.group.getObjectByName('Bip01_' + bone), c = actor.group.getObjectByName('Bip01_' + child);
    if (!b || !c) return;
    b.updateWorldMatrix(true, true);
    const a = b.getWorldPosition(new T.Vector3()), from = c.getWorldPosition(new T.Vector3()).sub(a).normalize(), to = target.clone().sub(a).normalize();
    const q = new T.Quaternion().setFromUnitVectors(from, to), wq = b.getWorldQuaternion(new T.Quaternion()), pq = b.parent.getWorldQuaternion(new T.Quaternion());
    const goal = pq.invert().multiply(q.multiply(wq));
    b.quaternion.slerp(goal, w);
  }
  function detach(rig) {
    if (!rig.actor) return;
    rig.actor.onRemove?.(); rig.actor.group.parent?.remove(rig.actor.group); rig.actor = null;
    if (rig.hipsG) rig.hipsG.visible = true;
  }
  return { LOOKS, aim, attach, detach, lookFor, myLook, preload: () => { const id = myLook(); if (id && !window.Anime?.has(id)) model(id).catch(() => {}); } };
})();
