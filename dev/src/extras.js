/* ---------- Tambahan: pertumbuhan materi, eksplorasi, sensitivitas kamera, tombol Esc, mode imersif ---------- */
(() => {
  /* Materi otomatis */
  const growNow = () => {
    if (typeof engine === 'undefined' || !engine) return;
    const added = AutoMateri.grow();
    if (!added) return;
    save(); refresh('mail', 'materi', 'review');
    if ($('#os').style.display === 'block') desktop();
    if (!$('#storyOverlay') && !$('#tutCard')) toast(`Materi & tugas baru masuk (${added}). Cek Email Tugas.`);
  };
  setInterval(growNow, 4000);

  /* Esc menutup lapisan paling atas */
  addEventListener('keydown', e => {
    if (e.key !== 'Escape' || e.defaultPrevented) return;
    const shown = n => n && !n.hidden && n.getClientRects().length;
    const modalX = shown($('#modal')) && $('#modal [data-close]');
    if (modalX) return modalX.click();
    const gear = $('#teacher [data-x]'); if (shown(gear)) return gear.click();
    if (shown($('#phoneWrap'))) return PhoneUI.hide();
    if ($('#os').style.display === 'block') {
      const top = $$('.win').filter(shown).sort((a, b) => (+b.style.zIndex || 0) - (+a.style.zIndex || 0))[0];
      $('[data-w=x]', top || document.createElement('i'))?.click();
    }
  });

  /* Sensitivitas kamera */
  const panel = $('#camTools');
  if (panel) {
    const box = document.createElement('label'); box.className = 'cam-sens';
    box.innerHTML = `<span>Sensitivitas <b>${(P.camSens || 1).toFixed(1)}x</b></span><input type="range" min="0.3" max="2.5" step="0.1" value="${P.camSens || 1}" aria-label="Sensitivitas kamera">
      <span><input type="checkbox" ${P.camInv ? 'checked' : ''}> Balik atas/bawah</span>`;
    panel.append(box);
    const range = $('input[type=range]', box);
    range.oninput = () => { P.camSens = +range.value; $('b', box).textContent = P.camSens.toFixed(1) + 'x'; };
    range.onchange = () => save();
    $('input[type=checkbox]', box).onchange = e => { P.camInv = e.target.checked; save(); };
  }

  /* Mode imersif: tombol bawah disembunyikan, interaksi dengan berjalan ke benda */
  P.immersive ??= true;
  const acts = $('.room-dock .acts');
  const tog = document.createElement('button'); tog.id = 'dockTog';
  const draw = () => {
    document.body.classList.toggle('immersive', !!P.immersive);
    tog.innerHTML = P.immersive ? '<i class="fa-solid fa-grip"></i> Menu cepat' : '<i class="fa-solid fa-vr-cardboard"></i> Mode imersif';
  };
  tog.onclick = () => { P.immersive = !P.immersive; draw(); save(); };
  acts.prepend(tog); draw();

  /* Eksplorasi: berjalan mendekati benda bercahaya untuk mengumpulkannya */
  const FACTS = ['ACID: Atomicity, Consistency, Isolation, Durability.', 'Aturan 3-2-1: 3 salinan backup, 2 media, 1 di lokasi lain.', 'Primary key otomatis unik dan tidak boleh NULL.', 'Index membantu WHERE dan JOIN, tapi memperlambat tulis.',
    'DELETE tanpa WHERE menghapus semua baris.', 'EXPLAIN QUERY PLAN menunjukkan apakah index dipakai.', 'Foreign key menjaga hubungan antar tabel.', 'Jangan simpan password polos, simpan hash-nya.', 'Least privilege: beri hak sekecil yang dibutuhkan.', '3NF: kolom bukan kunci hanya bergantung pada kunci.'];
  const today = () => new Date().toLocaleDateString('sv');
  const state = () => { if (P.explore?.date !== today()) P.explore = { date: today(), got: {}, total: P.explore?.total || 0 }; return P.explore; };
  function collect(id) {
    const s = state(); if (s.got[id]) return;
    s.got[id] = 1; s.total++; P.xp += 15; P.money += 5000;
    beep('ok'); hud(); save();
    const n = Object.keys(s.got).filter(k => k[0] === id[0]).length;
    toast(`Kristal data ${n}/5 ${id[0] === 'r' ? 'di kamar' : 'di perumahan'} (+15 XP). ${FACTS[s.total % FACTS.length]}`);
    if (n >= 5) QuestSys.complete(id[0] === 'r' ? 'q10_room' : 'q11_world');
  }
  /* Berkas sinar matahari dari jendela + debu melayang (teknik dari skill light-a-threejs-workspace, versi ringan) */
  const air = new WeakMap();
  function sunshaft(T, scene, t) {
    let a = air.get(scene);
    if (!a) {
      const c = document.createElement('canvas'); c.width = 8; c.height = 64;
      const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 64);
      gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 8, 64);
      const mat = new T.MeshBasicMaterial({ color: 0xffe8b8, map: new T.CanvasTexture(c), transparent: true, opacity: .1, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending });
      // jendela: x -3.36..-1.44, y 1.59..2.91, z -3.4; sinar jatuh ke lantai di depan
      const beam = (x1, x2, y) => {
        const geo = new T.BufferGeometry();
        geo.setAttribute('position', new T.Float32BufferAttribute([x1, y, -3.38, x2, y, -3.38, x1 + 1, .03, -1.2 + (y - 1.6), x2 + 1, .03, -1.2 + (y - 1.6)], 3));
        geo.setAttribute('uv', new T.Float32BufferAttribute([0, 1, 1, 1, 0, 0, 1, 0], 2)); geo.setIndex([0, 2, 1, 1, 2, 3]);
        return new T.Mesh(geo, mat);
      };
      const pts = new Float32Array(90 * 3), seeds = Array.from({ length: 90 }, () => [Math.random(), Math.random(), Math.random()]);
      const dg = new T.BufferGeometry(); dg.setAttribute('position', new T.BufferAttribute(pts, 3));
      const dust = new T.Points(dg, new T.PointsMaterial({ color: 0xfff3d6, size: .022, transparent: true, opacity: .7, depthWrite: false }));
      dust.frustumCulled = false;
      const g3 = new T.Group(); g3.add(beam(-3.3, -1.5, 2.85), beam(-3.3, -1.5, 1.75), dust); scene.add(g3);
      air.set(scene, a = { g3, mat, dg, seeds });
    }
    const m = P.minutes % 1440;
    a.g3.visible = m >= 390 && m < 1080 && (P.weather || 'cerah') === 'cerah';
    if (!a.g3.visible) return;
    a.mat.opacity = .085 + Math.sin(t * .6) * .015;
    const pos = a.dg.attributes.position;
    a.seeds.forEach(([u, v, w], i) => {
      const k = (v + t * .012 * (1 + w)) % 1;           // 0 = di jendela, 1 = dekat lantai
      pos.setXYZ(i, -3.3 + u * 1.8 + k + Math.sin(t * .5 + i) * .05, (1.75 + w * 1.1) * (1 - k) + .08, -3.3 + k * 2.6);
    });
    pos.needsUpdate = true;
  }

  // Dipanggil setiap frame oleh Room3D / World3D
  const sets = new WeakMap();
  function tick(T, scene, prefix, pos, t, area, blocked) {
    if (prefix === 'r') sunshaft(T, scene, t);
    let orbs = sets.get(scene);
    if (!orbs || orbs.date !== today()) {
      orbs?.forEach(o => scene.remove(o));
      orbs = []; orbs.date = today(); sets.set(scene, orbs);
      let seed = [...today() + prefix].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
      const r = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
      const geo = new T.OctahedronGeometry(0.17), mat = new T.MeshBasicMaterial({ color: 0x5eead4 }), halo = new T.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: .16, depthWrite: false });
      for (let tries = 0; orbs.length < 5 && tries < 400; tries++) {
        const p = new T.Vector3(area[0] + r() * (area[1] - area[0]), 0, area[2] + r() * (area[3] - area[2]));
        if (blocked(p) || orbs.some(o => o.position.distanceTo(p) < 1.2) || Math.hypot(p.x - pos.x, p.z - pos.z) < 1.5) continue;
        const o = new T.Mesh(geo, mat); o.add(new T.Mesh(new T.SphereGeometry(0.23, 12, 12), halo));
        o.position.copy(p); o.userData.id = prefix + orbs.length; scene.add(o); orbs.push(o);
      }
    }
    const s = state();
    for (const o of orbs) {
      o.visible = !s.got[o.userData.id] && !document.body.classList.contains('cine-on');
      if (!o.visible) continue;
      o.position.y = 0.55 + Math.sin(t * 2.4 + o.position.x) * 0.1; o.rotation.y = t * 1.8;
      if (Math.hypot(o.position.x - pos.x, o.position.z - pos.z) < 0.6) collect(o.userData.id);
    }
  }
  window.Explore = { tick, collect, state };
})();
