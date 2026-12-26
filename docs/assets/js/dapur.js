/* Langkah demi langkah yang nyata: seduh kopi dan makan mie ayam di meja makan.
   Setiap ketukan menjalankan satu gerakan; Kakak bisa diajak duduk dan makan bareng. */
window.Dapur = (() => {
  let T, grup = null, aktif = null, panel = null, raf = 0, jaga = 0, pencuciKakak = null;
  const nama = () => window.Kakak?.pilih().nama || 'Kak Dini';
  const kata = t => window.say?.(t);
  const halus = u => u * u * (3 - 2 * u), lerp = (a, b, u) => a + (b - a) * u, puncak = u => Math.sin(Math.PI * Math.min(1, Math.max(0, u)));

  /* ----- panel langkah (juga dipakai kamar mandi) ----- */
  function panelLangkah(judul, langkah, { auto = false, selesai, batal, tambahan = [] } = {}) {
    tutupPanel(); window.Bareng?.tutup(); window.Tivi?.tutup();
    let i = 0, jalan = false;
    const p = panel = document.createElement('div'); p.id = 'langkahPanel';
    const gambar = () => {
      const l = langkah[i];
      p.innerHTML = `<div class="kepala"><b>${esc(judul)}</b><span>${Math.min(i + 1, langkah.length)}/${langkah.length}</span><button data-kecil aria-label="Perkecil"><i class="fa-solid fa-minus"></i></button><button data-x aria-label="Berhenti"><i class="fa-solid fa-xmark"></i></button></div>
        <div class="bar"><i style="width:${i / langkah.length * 100}%"></i></div>
        <div class="pilihan"><button class="pri" data-maju ${jalan ? 'disabled' : ''}><i class="fa-solid ${l?.ikon || 'fa-check'}"></i> ${esc(l ? l.t : 'Selesai')}</button>${tambahan.filter(t => !t.sembunyi?.()).map((t, n) => `<button data-t="${n}"><i class="fa-solid ${t.ikon}"></i> ${esc(t.t)}</button>`).join('')}</div>`;
      p.querySelector('[data-x]').onclick = () => { tutupPanel(); batal?.(); };
      p.querySelector('[data-kecil]').onclick = () => p.classList.toggle('kecil');
      p.querySelector('[data-maju]').onclick = maju;
      const daftar = tambahan.filter(t => !t.sembunyi?.()); p.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { daftar[+b.dataset.t].jalan(); gambar(); });
    };
    return new Promise(ok => {
      p.selesaikan = ok;
      p.maju = maju; if (batal === beres) p.dataset.meja = '1';
      document.body.append(p); gambar(); if (auto) setTimeout(maju, 500);
    });
    function maju() {
      const l = langkah[i]; if (!l || jalan || panel !== p) return;
      jalan = true; gambar(); window.Suara?.klik();
      const mulai = performance.now(), dur = (l.detik || 1.6) * 1000;
      l.mulai?.();
      (function putar() {
        if (panel !== p) return;
        const u = Math.min(1, (performance.now() - mulai) / dur); l.gerak?.(u);
        if (u < 1) return setTimeout(putar, 30);
        l.akhir?.(); jalan = false; i++;
        if (i >= langkah.length) { const ok = p.selesaikan; tutupPanel(); selesai?.(); ok(true); return; }
        gambar(); if (auto) setTimeout(maju, 350);
      })();
    }
  }
  function tutupPanel() { const ok = panel?.selesaikan; panel?.remove(); panel = null; ok?.(false); }

  /* ----- benda di meja ----- */
  const mat = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: .5, ...o });
  const sil = (r1, r2, h, m, x = 0, y = 0, z = 0, g = grup, buka = false) => { const o = new T.Mesh(new T.CylinderGeometry(r1, r2, h, 28, 1, buka), m); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; };
  const bola = (r, m, g) => { const o = new T.Mesh(new T.SphereGeometry(r, 8, 6), m); g.add(o); return o; };
  const kaca = () => mat(0xe0f2fe, { transparent: true, opacity: .35, roughness: .05, side: T.DoubleSide, depthWrite: false });
  function cangkir(x, z) {
    const g = new T.Group(); g.position.set(x, .75, z); grup.add(g);
    sil(.055, .045, .12, kaca(), 0, .06, 0, g, true); sil(.045, .045, .006, kaca(), 0, .004, 0, g);
    const gagang = new T.Mesh(new T.TorusGeometry(.03, .007, 8, 20, Math.PI), mat(0xe0f2fe, { transparent: true, opacity: .6 })); gagang.rotation.z = -Math.PI / 2; gagang.position.set(.055, .06, 0); g.add(gagang);
    const isi = sil(.046, .042, 1, mat(0x3b1f0e, { roughness: .15 }), 0, .01, 0, g); isi.visible = false;
    g.userData.tinggi = h => { isi.visible = h > .002; isi.scale.y = Math.max(.001, h); isi.position.y = .008 + h / 2; };
    g.userData.warna = c => isi.material.color.set(c);
    return g;
  }
  function toples(x, z, warnaIsi, tutup) { const g = new T.Group(); g.position.set(x, .75, z); grup.add(g); sil(.05, .05, .11, kaca(), 0, .055, 0, g); sil(.044, .044, .07, mat(warnaIsi, { roughness: .9 }), 0, .038, 0, g); sil(.052, .052, .018, mat(tutup), 0, .12, 0, g); return g; }
  function sendok() { const g = new T.Group(), m = mat(0xcbd5e1, { metalness: .85, roughness: .25 }); const gagang = sil(.005, .005, .13, m, 0, .07, 0, g); gagang.rotation.z = 0; const ujung = bola(.017, m, g); ujung.scale.set(1, .5, 1); grup.add(g); g.visible = false; return g; }

  /* ----- duduk di meja ----- */
  const meja = () => Room3D.mejaPos();
  async function duduk(denganKakak) {
    Room3D.meja(true); if (denganKakak) Room3D.kakakMeja(true);
    const m = meja(); Room3D.sorot([m.x, 1.72, m.z - (innerWidth < innerHeight ? 2.5 : 1.55)], [m.x, .9, m.z]);
    const lampu = new T.PointLight(0xfff0d0, 2.2, 3, 1.3); lampu.position.set(0, 1.9, -.3); grup.add(lampu);
    if (denganKakak) await kakakSampai();
  }
  async function kakakSampai() {
    for (let i = 0; i < 60; i++) { const k = Room3D.duo().tutor; if (!k || Math.hypot(k.position.x - meja().x - .8, k.position.z - meja().z) < .12) return; await new Promise(r => setTimeout(r, 200)); }
  }
  function beres() {
    cancelAnimationFrame(raf); raf = 0; clearInterval(jaga); if (aktif && panel?.dataset.meja) { aktif = null; tutupPanel(); } aktif = null;
    grup?.parent?.remove(grup); grup = null;
    const { actor, tutorActor } = Room3D.duo(); if (actor) actor.pose = null; if (tutorActor) tutorActor.pose = null;
    Room3D.condong?.(0);
    Room3D.sorot(null); Room3D.kakakMeja(false); Room3D.meja(false);
  }
  function siapkan() {
    beres(); T = window.THREE; const d = Room3D.duo(), m = meja();
    grup = new T.Group(); grup.position.set(m.x, 0, m.z); d.scene.add(grup); aktif = d;
    jaga = setInterval(() => { if (aktif && Room3D.state() !== 'meja') beres(); }, 500);   // berdiri dari meja = selesai
    return d;
  }
  // tangan kanan diarahkan ke suatu titik dunia; mengembalikan posisi genggaman
  function raih(actor, titik) {
    if (!actor) return null;
    actor.pose = () => {
      actor.group.updateMatrixWorld(true);
      const bahu = actor.group.getObjectByName('Bip01_R_UpperArm'); if (!bahu) return;
      const o = bahu.getWorldPosition(new T.Vector3()), t = titik(); if (!t) return;
      const maju = t.clone().sub(o).setY(0).normalize();
      Human.aim(actor, 'R_UpperArm', 'R_Forearm', o.clone().lerp(t, .35).addScaledVector(maju, .02).setY(Math.min(o.y - .12, (o.y + t.y) / 2 - .1)));
      actor.group.updateMatrixWorld(true);
      Human.aim(actor, 'R_Forearm', 'R_Hand', t);
    };
  }
  function genggam(actor) {
    const g = actor?.group, p = new T.Vector3(); if (!g) return null;
    let n = 0; for (const b of ['R_Finger01', 'R_Finger11', 'R_Finger2', 'R_Finger21']) { const o = g.getObjectByName('Bip01_' + b); if (o) { p.add(o.getWorldPosition(new T.Vector3())); n++; } }
    return n ? p.divideScalar(n) : actor.hand?.getWorldPosition(new T.Vector3()) || null;
  }
  const mulut = actor => { const h = actor?.group.getObjectByName('Bip01_Head'); if (!h) return null; const p = h.getWorldPosition(new T.Vector3()); const f = new T.Vector3(0, 0, 1).applyQuaternion(actor.group.getWorldQuaternion(new T.Quaternion())).setY(0).normalize(); return p.addScaledVector(f, .13).add(new T.Vector3(0, -.01, 0)); };
  const lokal = v => grup ? grup.worldToLocal(v.clone()) : v.clone();

  /* ----- seduh kopi ----- */
  async function kopi({ auto = false } = {}) {
    if (aktif) return;
    const d = siapkan(); await duduk(auto);
    if (!grup || aktif !== d) return;   // sudah berdiri lagi sebelum sempat duduk
    const cup = cangkir(-.3, -.08), jarKopi = toples(-.04, -.24, 0x3b1f0e, 0x7c2d12), jarGula = toples(.14, -.24, 0xf8fafc, 0x2563eb), sdk = sendok();
    const ketel = new T.Group(); ketel.position.set(.34, .75, -.2); grup.add(ketel);
    sil(.07, .085, .15, mat(0xef4444, { metalness: .6, roughness: .25 }), 0, .08, 0, ketel); sil(.03, .03, .02, mat(0x111827), 0, .165, 0, ketel);
    const moncong = sil(.01, .02, .1, mat(0xef4444, { metalness: .6 }), -.1, .12, 0, ketel); moncong.rotation.z = .9;
    const curah = sil(.006, .009, 1, mat(0x7dd3fc, { transparent: true, opacity: .8 }), 0, 0, 0); curah.visible = false;
    const butir = []; for (let i = 0; i < 14; i++) { const b = bola(.006, mat(0x3b1f0e), grup); b.visible = false; butir.push(b); }
    const uap = []; for (let i = 0; i < 10; i++) { const b = bola(.016, new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false }), grup); uap.push(b); }
    let isi = 0, panas = false;
    const loop = () => { raf = requestAnimationFrame(loop); const t = performance.now() / 1000; uap.forEach((u, i) => { const p = (t * .45 + i / 10) % 1; u.visible = panas; u.position.set(cup.position.x + Math.sin(i * 3 + t) * .02, .88 + p * .25, cup.position.z + Math.cos(i * 2) * .02); u.material.opacity = .35 * (1 - p); u.scale.setScalar(.5 + p); }); };
    loop();
    const tanganKe = (x, y, z) => raih(d.actor, () => grup?.localToWorld(new T.Vector3(x(), y(), z())));
    const sendokKe = (jar, warna) => ({ gerak: u => {
      // sendok menyendok dari toples lalu menuang ke cangkir
      const naik = puncak(u), v = halus(Math.min(1, Math.max(0, (u - .25) / .5)));
      const x = lerp(jar.position.x, cup.position.x, v), z = lerp(jar.position.z, cup.position.z, v), y = .9 + naik * .06;
      sdk.visible = true; sdk.position.set(x, y, z); sdk.rotation.z = u > .7 ? (u - .7) * 5 : 0;
      butir.forEach((b, i) => { const p = (u * 3 + i / 14) % 1; b.visible = u > .68; b.material.color.set(warna); b.position.set(cup.position.x + Math.sin(i * 7) * .015, y - p * (y - .79), cup.position.z + Math.cos(i * 5) * .015); });
      tanganKe(() => x + .01, () => y + .13, () => z);
    } });
    const langkah = [
      { t: 'Tuang kopi ke gelas', ikon: 'fa-mug-hot', detik: 2.4, ...sendokKe(jarKopi, '#3b1f0e'), akhir() { butir.forEach(b => b.visible = false); isi = .012; cup.userData.tinggi(isi); cup.userData.warna('#2a1508'); } },
      { t: 'Tambah gula', ikon: 'fa-cubes-stacked', detik: 2.4, ...sendokKe(jarGula, '#f8fafc'), akhir() { butir.forEach(b => b.visible = false); sdk.visible = false; isi = .022; cup.userData.tinggi(isi); cup.userData.warna('#8a6a52'); } },
      { t: 'Seduh air panas', ikon: 'fa-droplet', detik: 3.2, mulai() { window.Kamar3?.bunyiAir(2.6, .12); }, gerak(u) {
        const v = halus(Math.min(1, u / .25)) * (1 - halus(Math.max(0, (u - .8) / .2)));
        ketel.position.set(lerp(.34, cup.position.x + .14, v), lerp(.75, .93, v), lerp(-.2, cup.position.z, v)); ketel.rotation.z = v * .8;
        const tuang = u > .25 && u < .8; curah.visible = tuang; panas = u > .3;
        if (tuang) { curah.scale.y = .13; curah.position.set(cup.position.x + .015, .9, cup.position.z); cup.userData.tinggi(lerp(.022, .09, (u - .25) / .55)); cup.userData.warna('#4a2a16'); }
        tanganKe(() => ketel.position.x + .08, () => ketel.position.y + .14, () => ketel.position.z);
      }, akhir() { curah.visible = false; isi = .09; } },
      { t: 'Aduk pakai sendok', ikon: 'fa-rotate', detik: 2.8, gerak(u) {
        const a = u * Math.PI * 12; sdk.visible = true; sdk.rotation.z = Math.sin(a) * .25; sdk.position.set(cup.position.x + Math.cos(a) * .018, .8, cup.position.z + Math.sin(a) * .018);
        cup.userData.warna(u > .5 ? '#5a3319' : '#4a2a16'); tanganKe(() => sdk.position.x, () => .97, () => sdk.position.z);
        if (Math.floor(u * 12) % 3 === 0) window.beep?.('click');
      }, akhir() { sdk.visible = false; } }];
    for (const [t, sisa, pesan] of [['Seruput', .062, 'Hmm, pas manisnya.'], ['Seruput lagi', .035, 'Hangat di badan.'], ['Habiskan', 0, 'Kopinya habis. Siap kerja lagi.']]) {
      let dari;
      langkah.push({ t, ikon: 'fa-mug-hot', detik: 2.6, mulai() { dari = isi; }, gerak(u) {
        const v = puncak(u), m = mulut(d.actor), asal = new T.Vector3(-.3, .75, -.08);
        const ke = m ? lokal(m).add(new T.Vector3(0, -.09, 0)) : asal; cup.position.lerpVectors(asal, ke, halus(Math.min(1, v * 1.4))); cup.rotation.z = v * .45;
        raih(d.actor, () => grup?.localToWorld(cup.position.clone().add(new T.Vector3(.07, .06, 0))));
        if (u > .45) { isi = lerp(dari, sisa, Math.min(1, (u - .45) * 3)); cup.userData.tinggi(isi); }
      }, mulaiSuara: true, akhir() { window.Suara?.seruput(); P.energy = Math.min(100, P.energy + 5); P.focus = Math.min(100, P.focus + 3); save(); window.hud?.(); kata(pesan); d.actor?.emote?.('senyum', 2); cup.position.set(-.3, .75, -.08); cup.rotation.z = 0; if (!sisa) panas = false; } });
    }
    const ok = await panelLangkah(auto ? `${nama()} menyeduh bareng` : 'Seduh kopi', langkah, { auto, batal: beres });
    if (ok) setTimeout(beres, 900); else beres();
  }

  /* ----- mie ayam: satu suapan tiap ketukan ----- */
  function mangkuk(x, z) {
    const g = new T.Group(); g.position.set(x, .75, z); grup.add(g);
    sil(.12, .07, .085, mat(0xf8fafc, { roughness: .15, side: T.DoubleSide }), 0, .043, 0, g, true); sil(.07, .07, .008, mat(0xf8fafc), 0, .004, 0, g);
    const bibir = new T.Mesh(new T.TorusGeometry(.12, .006, 6, 32), mat(0xdc2626)); bibir.rotation.x = Math.PI / 2; bibir.position.y = .086; g.add(bibir);
    const isi = new T.Group(); g.add(isi); sil(.1, .085, .012, mat(0xb45309, { roughness: .1 }), 0, .05, 0, isi);
    const kuning = mat(0xfde68a, { roughness: .35 });
    for (let i = 0; i < 40; i++) { const n = new T.Mesh(new T.TorusGeometry(.018 + (i % 4) * .006, .0042, 5, 14, 4.6), kuning); n.position.set(Math.cos(i * 2.4) * .06 * ((i % 7) / 7 + .2), .056 + (i % 5) * .005, Math.sin(i * 2.4) * .06 * ((i % 7) / 7 + .2)); n.rotation.set(Math.PI / 2 + Math.sin(i) * .4, 0, i); isi.add(n); }
    for (let i = 0; i < 7; i++) { const a = new T.Mesh(new T.BoxGeometry(.026, .018, .022), mat(0x8b4513, { roughness: .7 })); a.position.set(Math.cos(i * .9) * .04, .083, Math.sin(i * .9) * .035 - .01); a.rotation.y = i; isi.add(a); }
    for (let i = 0; i < 6; i++) { const s = new T.Mesh(new T.SphereGeometry(.014, 8, 5), mat(0x16a34a)); s.scale.set(1.8, .35, 1); s.position.set(Math.cos(i * 2) * .065, .082, Math.sin(i * 2) * .06); s.rotation.y = i * 2; isi.add(s); }
    g.userData.sisa = v => { isi.visible = v > .02; isi.scale.set(.55 + v * .45, Math.max(.15, v), .55 + v * .45); isi.position.y = .03 * (1 - v); };
    return g;
  }
  const ATAS = () => new T.Vector3(0, 1, 0);
  // batang kecil yang direntangkan dari titik a ke b
  function rentang(o, a, b) { const v = b.clone().sub(a), p = v.length(); o.position.copy(a).addScaledVector(v, .5); o.scale.y = Math.max(.001, p); o.quaternion.setFromUnitVectors(ATAS(), v.divideScalar(p || 1)); }
  function sumpit(mieMat) {
    const g = new T.Group(); grup.add(g); const kayu = mat(0x92400e, { roughness: .6 });
    const batang = new T.Group(); g.add(batang); for (const s of [-1, 1]) { const b = sil(.0085, .0045, .235, kayu, s * .011, .11, 0, batang); b.rotation.z = -s * .05; }
    const mie = new T.Group(); g.add(mie);
    for (let i = 0; i < 9; i++) { const c = new T.CatmullRomCurve3([0, 1, 2, 3].map(j => new T.Vector3((i % 3 - 1) * .012 + Math.sin(i * 2 + j * 2.2) * .009, -j * (.026 - (i % 4) * .002), (Math.floor(i / 3) - 1) * .01 + Math.cos(i + j * 1.9) * .008))); const n = new T.Mesh(new T.TubeGeometry(c, 14, .0042, 5), mieMat); mie.add(n); }
    const tali = []; for (let i = 0; i < 6; i++) tali.push(sil(.0038, .0038, 1, mieMat, 0, 0, 0, g));
    g.userData = { batang, mie, tali }; g.visible = false; return g;
  }
  // badan dicondongkan sedikit ke tengah meja supaya tangan sampai
  function condongkan(actor, v) {
    if (!actor || v <= 0) return;
    actor.group.updateMatrixWorld(true);
    const s = actor.group.getObjectByName('Bip01_Spine'); if (!s) return;
    const p = s.getWorldPosition(new T.Vector3()), arah = Math.sign(meja().x - p.x) || 1;
    Human.aim(actor, 'Spine', 'Neck', p.add(new T.Vector3(arah * .5 * v, 1, 0)));
    actor.group.updateMatrixWorld(true);
  }
  // lengan kanan memegang benda di titik dunia; jarak = panjang dari pergelangan ke benda
  function lengan(actor, titik, jarak) {
    const b = actor.group.getObjectByName('Bip01_R_UpperArm'); if (!b) return;
    actor.group.updateMatrixWorld(true);
    const o = b.getWorldPosition(new T.Vector3()), balik = o.clone().sub(titik).setY(0).normalize();
    const w = titik.clone().addScaledVector(balik, jarak).add(new T.Vector3(0, jarak * .25, 0));
    Human.aim(actor, 'R_UpperArm', 'R_Forearm', o.clone().lerp(w, .4).setY(Math.min(o.y - .13, (o.y + w.y) / 2 - .11)));
    actor.group.updateMatrixWorld(true);
    Human.aim(actor, 'R_Forearm', 'R_Hand', w);
    actor.group.updateMatrixWorld(true);
    Human.aim(actor, 'R_Hand', 'R_Finger2', titik);
    for (const f of ['1', '2', '3', '4']) { const a = actor.group.getObjectByName(`Bip01_R_Finger${f}1`); if (a) Human.aim(actor, `R_Finger${f}1`, `R_Finger${f}2`, a.getWorldPosition(new T.Vector3()).lerp(titik, .5).add(new T.Vector3(0, -.03, 0))); }
  }
  function suapan(d, sdp, dari, pemakai, penerima, u, suapi = false) {
    // celup sumpit, angkat mie sampai terulur, bawa ke mulut, lalu seruput
    if (!grup || !mulut(penerima)) return;
    const c = v => suapi ? puncak(u * .9 + .05) * v : halus(Math.min(1, Math.max(0, (u - .3) / .3))) * (1 - halus(Math.max(0, (u - .82) / .18))) * v;
    Room3D.condong?.(suapi ? c(1) : 0);
    const mangkok = dari.position.clone().add(new T.Vector3(0, .085, 0)), angkat = mangkok.clone().add(new T.Vector3(0, .17, 0)), bibir = lokal(mulut(penerima));
    let p;
    if (u < .14) p = angkat.clone().lerp(mangkok.clone().add(new T.Vector3(0, -.015, 0)), halus(u / .14));
    else if (u < .36) p = mangkok.clone().lerp(angkat, halus((u - .14) / .22));
    else if (u < .62) p = angkat.clone().lerp(bibir.clone().add(new T.Vector3(0, .02, 0)), halus((u - .36) / .26));
    else if (u < .82) p = bibir.clone().add(new T.Vector3(0, .02 - .035 * ((u - .62) / .2), 0));
    else p = bibir.clone().lerp(angkat, halus((u - .82) / .18));
    sdp.visible = true;
    const { batang, mie, tali } = sdp.userData;
    mie.visible = u > .14 && u < .8; mie.position.copy(p); mie.scale.y = u > .62 ? Math.max(.05, 1 - (u - .62) / .18) : 1;
    tali.forEach((t, i) => { t.visible = u > .16 && u < .3 + i * .03; if (t.visible) rentang(t, dari.position.clone().add(new T.Vector3(Math.cos(i * 2.1) * .04, .06, Math.sin(i * 2.1) * .04)), p.clone().add(new T.Vector3((i - 2.5) * .004, -.03, 0))); });
    const pasang = () => {
      if (!grup) return;
      const dunia = grup.localToWorld(p.clone());
      if (suapi && penerima !== pemakai) condongkan(penerima, c(1));
      condongkan(pemakai, c(suapi ? 1 : .35));
      lengan(pemakai, dunia, .2);
      const g = genggam(pemakai); if (!g) return;
      const arah = lokal(g).sub(p), panjang = arah.length();
      batang.position.copy(p); batang.quaternion.setFromUnitVectors(ATAS(), arah.divideScalar(panjang || 1)); batang.scale.y = Math.max(.7, Math.min(2.2, (panjang + .035) / .225));
    };
    if (penerima !== pemakai) penerima.pose = () => condongkan(penerima, c(1));
    pemakai.pose = pasang;
    if (u > .58 && u < .84) penerima.mangap?.(.2);
  }
  // benda dipegang lalu didekatkan ke mulut (gelas, potongan buah)
  function santap(d, actor, benda, asal, u, turun) {
    if (!grup || !actor) return;
    const v = halus(Math.min(1, puncak(u) * 1.35)), m = mulut(actor); if (!m) return;
    const ke = lokal(m).add(new T.Vector3((meja().x > actor.group.getWorldPosition(new T.Vector3()).x ? 1 : -1) * .045, -turun, 0));
    benda.position.lerpVectors(asal, ke, v);
    actor.pose = () => { if (!grup) return; condongkan(actor, .3 * v); lengan(actor, grup.localToWorld(benda.position.clone().add(new T.Vector3(0, turun * .55, .02))), .11); };
  }
  function gelas(x, z, warna = '#b45309') {
    const g = cangkir(x, z); g.userData.warna(warna); g.userData.tinggi(.09);
    const es = mat(0xe0f2fe, { transparent: true, opacity: .7, roughness: .05 }); for (let i = 0; i < 3; i++) { const b = new T.Mesh(new T.BoxGeometry(.028, .028, .028), es); b.position.set(Math.cos(i * 2) * .018, .085 + i * .006, Math.sin(i * 2) * .018); b.rotation.set(i, i * 2, 0); g.add(b); }
    const sedotan = sil(.004, .004, .13, mat(0xef4444), .015, .11, -.01, g); sedotan.rotation.z = -.2;
    return g;
  }
  function buahMeja(jenis, x, z) {
    const g = new T.Group(); g.position.set(x, .79, z); grup.add(g);
    if (jenis === 'pisang') { const c = new T.CatmullRomCurve3([[-.06, .02, 0], [-.02, -.005, 0], [.03, -.002, 0], [.07, .028, 0]].map(a => new T.Vector3(...a))); g.add(new T.Mesh(new T.TubeGeometry(c, 16, .017, 8), mat(0xfacc15))); sil(.006, .006, .02, mat(0x5b3a22), .074, .034, 0, g).rotation.z = -.9; }
    else if (jenis === 'semangka') { const s = new T.Mesh(new T.CylinderGeometry(.065, .065, .028, 20, 1, false, -Math.PI / 2, Math.PI), mat(0xef4444)); s.rotation.x = Math.PI / 2; const kulit = new T.Mesh(new T.TorusGeometry(.066, .009, 8, 20, Math.PI), mat(0x15803d)); kulit.rotation.z = Math.PI; g.add(s, kulit); s.rotation.z = Math.PI; for (let i = 0; i < 4; i++) bola(.005, mat(0x111111), g).position.set((i - 1.5) * .022, -.022 - (i % 2) * .012, .016); }
    else { const warna = jenis === 'jeruk' ? 0xf97316 : 0xdc2626; const b = bola(.042, mat(warna, { roughness: .35 }), g); b.scale.y = .92; sil(.004, .004, .022, mat(0x5b3a22), 0, .046, 0, g); const daun = bola(.014, mat(0x15803d), g); daun.scale.set(1.6, .3, 1); daun.position.set(.018, .048, 0); }
    return g;
  }
  const BUAH = [['apel', 'apel'], ['pisang', 'pisang'], ['jeruk', 'jeruk'], ['semangka', 'semangka']];
  const langkahMakanBuah = (d, b, jenis) => { const asal = b.position.clone(); return { t: `Makan ${jenis}`, ikon: 'fa-apple-whole', detik: 3.4,
    gerak(u) { santap(d, d.actor, b, asal, u, .02); if (u > .42 && u < .62) { d.actor?.mangap?.(.25); b.scale.setScalar(1 - (u - .42) * 3.2); } if (u >= .62) b.scale.setScalar(.36 * Math.max(0, 1 - (u - .62) * 3)); },
    akhir() { b.visible = false; if (d.actor) d.actor.pose = null; P.hunger = Math.min(100, P.hunger + 4); P.energy = Math.min(100, P.energy + 2); save(); window.hud?.(); window.Suara?.baik(); d.actor?.emote?.('senyum', 2); } }; };
  const langkahMinum = (d, g, teks, pesan) => { const asal = g.position.clone(); let dari; return { t: teks, ikon: 'fa-glass-water', detik: 3,
    mulai() { dari = g.userData.isi ?? .09; },
    gerak(u) { santap(d, d.actor, g, asal, u, .12); g.rotation.z = (meja().x > (d.actor?.group.getWorldPosition(new T.Vector3()).x ?? 0) ? 1 : -1) * puncak(u) * .45; if (u > .42) { g.userData.isi = lerp(dari, Math.max(.004, dari - .045), Math.min(1, (u - .42) * 3)); g.userData.tinggi(g.userData.isi); } },
    akhir() { g.position.copy(asal); g.rotation.z = 0; if (d.actor) d.actor.pose = null; window.Suara?.seruput(); P.energy = Math.min(100, P.energy + 3); save(); window.hud?.(); if (pesan) kata(pesan); } }; };

  /* ----- buah: bisa diambil kapan saja dari meja makan ----- */
  async function buah() {
    if (aktif) return;
    const d = siapkan(), sesi = grup; await duduk(false);
    if (!grup || grup !== sesi) return;
    const acak = BUAH.slice().sort(() => Math.random() - .5).slice(0, 3);
    const piring = sil(.14, .11, .015, mat(0xf8fafc, { roughness: .2 }), -.3, .755, 0); void piring;
    const langkah = acak.map(([j], i) => langkahMakanBuah(d, buahMeja(j, -.3 + (i - 1) * .02, (i - 1) * .085), j));
    const ok = await panelLangkah('Buah di meja makan', langkah, { batal: beres });
    if (ok) setTimeout(beres, 700); else beres();
  }

  async function mie({ porsiKakak = false, auto = false } = {}) {
    if (aktif) return;
    const d = siapkan(); window.Rumah && (document.body.classList.remove('atur'));
    const sesi = grup; let kakak = porsiKakak; await duduk(kakak || auto);
    if (!grup || grup !== sesi) return;
    const mb = mangkuk(-.3, 0), mk = mangkuk(.3, 0), mieMat = mat(0xfde68a, { roughness: .35 }), sp = sumpit(mieMat), sk = sumpit(mieMat);
    mk.visible = kakak; let sisaK = 6, sisa = 6, giliran = 0;
    const langkah = [];
    for (let n = 1; n <= 6; n++) langkah.push({ t: n === 1 ? 'Ambil suapan pertama' : n === 6 ? 'Suapan terakhir' : `Suap lagi (${n}/6)`, ikon: 'fa-bowl-food', detik: 2.6,
      mulai() { giliran = n; },
      gerak(u) {
        suapan(d, sp, mb, d.actor, d.actor, u);
        if (u > .3) mb.userData.sisa((6 - n) / 6);
        if (kakak && sisaK > 0 && d.tutorActor) { suapan(d, sk, mk, d.tutorActor, d.tutorActor, Math.max(0, (u - .12) / .88)); if (u > .45) mk.userData.sisa((sisaK - 1) / 6); }
      },
      akhir() { sp.visible = sk.visible = false; if (d.actor) d.actor.pose = null; if (d.tutorActor) d.tutorActor.pose = null; sisa--; if (kakak && sisaK > 0) sisaK--; window.Suara?.seruput(); d.actor?.emote?.('senyum', 1.5); P.hunger = Math.min(100, P.hunger + 7); save(); window.hud?.();
        if (kakak && n === 3) kata(`${nama()}: Enak, ya, makan bareng begini.`); }
    });
    const tambahan = [
      { t: `Belikan ${nama()} juga (Rp15.000)`, ikon: 'fa-user-plus', sembunyi: () => kakak, jalan: () => { if ((P.money || 0) < 15000) return window.toast?.('Saldo RAIE belum cukup.', true); P.money -= 15000; save(); window.hud?.(); kakak = true; mk.visible = true; pencuciKakak?.(); Room3D.kakakMeja(true); kata(`${nama()}: Wah, buat aku juga? Makasih.`); } },
      { t: `Suapi ${nama()}`, ikon: 'fa-hand-holding-heart', sembunyi: () => !kakak, jalan: () => { const mulai = performance.now(); (function f() { if (!grup) return; const u = Math.min(1, (performance.now() - mulai) / 2600); suapan(d, sp, mb, d.actor, d.tutorActor, u, true); if (u < 1) return setTimeout(f, 30); sp.visible = false; Room3D.condong?.(0); if (d.actor) d.actor.pose = null; if (d.tutorActor) d.tutorActor.pose = null; d.tutorActor?.emote?.('senyum', 3); P.akrab = Math.min(100, (P.akrab || 0) + 2); save(); kata(`${nama()}: Aaa... hehe, enak. Sekarang giliranmu makan.`); })(); } }];
    // setelah makan: minum es teh, lalu buah penutup
    const teh = gelas(-.33, -.24), tehK = gelas(.33, .24); tehK.visible = kakak;
    const piring = sil(.1, .08, .012, mat(0xf8fafc, { roughness: .2 }), -.08, .756, .22); void piring;
    const pencuci = BUAH[Math.floor(Math.random() * BUAH.length)][0];
    langkah.push(langkahMinum(d, teh, 'Minum es teh', 'Segar.'), langkahMakanBuah(d, buahMeja(pencuci, -.08, .22), pencuci));
    pencuciKakak = () => { tehK.visible = true; };
    const ok = await panelLangkah('Mie ayam di meja makan', langkah, { auto, batal: beres, tambahan });
    if (ok) { window.Suara?.lega(); kata('Kenyang. Terima kasih makanannya.'); setTimeout(beres, 900); } else beres();
    void sisa; void giliran;
  }

  /* ----- Kakak masak, lalu makan bareng ----- */
  async function masakBareng() {
    if (aktif) return;
    kata(`${nama()}: Tunggu di meja, ya. Aku masak dulu.`);
    await new Promise(ok => { let sudah = false; const f = () => { if (!sudah) { sudah = true; ok(); } }; Room3D.kakakKe(4.9, .3, f); setTimeout(f, 10000); });
    window.Kamar3?.bunyiAir(2, .05); Room3D.gayaKakak('cuci', 5); window.beep?.('cook');
    await new Promise(r => setTimeout(r, 5500));
    kata(`${nama()}: Sudah matang. Ayo makan bareng.`);
    return mie({ porsiKakak: true });
  }

  return { panelLangkah, kopi, mie, buah, masakBareng, beres, sibuk: () => !!aktif, maju: () => panel?.maju?.() };
})();
