/* ---------- Manusia 3D realistis (Microsoft Rocketbox, lisensi MIT: assets/chars/LICENSE.txt) ---------- */
window.Human = (() => {
  const BASE = 'assets/chars/';
  const LOOKS = [['m1', 'Raka'], ['m2', 'Bima'], ['m3', 'Dimas'], ['f1', 'Sinta'], ['f2', 'Ayu'], ['f3', 'Nisa']];
  const MALE = ['m1', 'm2', 'm3'], FEMALE = ['f1', 'f2', 'f3'];
  let libs = null;
  const models = {}, clipSets = {};
  const lib = () => libs ||= Promise.all([import('three/addons/loaders/GLTFLoader.js'), import('three/addons/utils/SkeletonUtils.js')])
    .then(([g, s]) => ({ loader: new g.GLTFLoader(), clone: s.clone }));
  const model = id => models[id] ||= lib().then(l => l.loader.loadAsync(BASE + id + '.glb')).catch(e => { delete models[id]; throw e; });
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
    if (/dini/i.test(name)) return 'dini';
    const female = /^(f|female|perempuan)$/.test(gender || '');
    return (female ? FEMALE : MALE)[hash(name) % 3];
  }
  const myLook = () => P.look === 'klasik' ? null : P.look || (P.gender === 'f' ? 'f1' : 'm1');

  /* Pasang tubuh realistis pada rig lama. Rig lama tetap mengatur posisi, rotasi, dan klik. */
  async function attach(host, rig, id, opts = {}) {
    const want = rig.wantLook = id;
    const style = opts.style;
    if (rig.actor?.id === id) { if (style) Wardrobe.apply(rig.actor, style()); return rig.actor; }
    if (!id) { detach(rig); return null; }
    let lib_, gltf, set;
    try { [lib_, gltf, set] = await Promise.all([lib(), model(id), clips(id[0] === 'm' ? 'm' : 'f')]); }
    catch { return null; }   // tanpa jaringan: karakter lama tetap tampil
    if (rig.wantLook !== want) return null;
    detach(rig);
    const T = window.THREE, group = lib_.clone(gltf.scene), mixer = new T.AnimationMixer(group), actions = {};
    group.rotation.y = opts.turn || 0;
    group.traverse(o => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; if (opts.userData) Object.assign(o.userData, opts.userData); } });
    for (const [k, c] of Object.entries(set)) actions[k] = mixer.clipAction(c);
    const base = { id, group, userData: opts.userData || {} };
    Wardrobe.prepare(base);
    let cur = null, last = performance.now(), lift = 0;
    const actor = Object.assign(base, {
      hand: group.getObjectByName('Bip01_R_Hand'),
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
      last = now; mixer.update(dt); group.position.y += (lift - group.position.y) * Math.min(1, dt * 10);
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
  return { LOOKS, aim, attach, detach, lookFor, myLook, preload: () => { const id = myLook(); if (id) model(id).catch(() => {}); } };
})();
