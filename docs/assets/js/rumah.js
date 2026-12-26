/* Isi rumah: meja makan, tong sampah, makan beranimasi, suara badan, atur letak barang, perintah asisten. */
window.Rumah = (() => {
  const MEJA = { x: 1.0, z: 2.95 };
  const NAMA = { bed: 'Kasur', sofa: 'Sofa', tv: 'TV', fridge: 'Kulkas', kitchen: 'Dapur', snack: 'Meja camilan', plant: 'Tanaman', server: 'Server', guitar: 'Gitar', cat: 'Kucing', makan: 'Meja makan', sampah: 'Tong sampah' };
  let off, T, bowl, garpu, kotor = false, jarak = 0, lari = 0, napas = 6, lx = 0, lz = 0, makan = false, btn, panel, pilihan = null;

  function build(three, scene, clickables, props) {
    T = three;
    const m = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: .6, ...o });
    const boks = (g, w, h, d, mat, x, y, z) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), mat); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
    const serat = document.createElement('canvas'); serat.width = serat.height = 256; const k = serat.getContext('2d'); k.fillStyle = '#a9713f'; k.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 200; i++) { k.strokeStyle = `rgba(70,35,10,${Math.random() * .22})`; const y = Math.random() * 256; k.beginPath(); k.moveTo(0, y); k.bezierCurveTo(80, y + 7, 170, y - 7, 256, y); k.stroke(); }
    const tx = new T.CanvasTexture(serat); tx.colorSpace = T.SRGBColorSpace; const kayu = m('#ffffff', { map: tx, roughness: .45 }), besi = m('#1f2937', { metalness: .7, roughness: .35 });

    const meja = new T.Group(); meja.position.set(MEJA.x, 0, MEJA.z);
    boks(meja, 1.05, .06, .75, kayu, 0, .72, 0);
    for (const a of [-1, 1]) for (const b of [-1, 1]) boks(meja, .06, .69, .06, besi, a * .45, .345, b * .3);
    for (const s of [-1, 1]) {
      boks(meja, .46, .06, .46, kayu, s * .82, .47, 0); boks(meja, .06, .55, .46, kayu, s * 1.05, .78, 0);
      for (const a of [-1, 1]) for (const b of [-1, 1]) boks(meja, .045, .45, .045, besi, s * .82 + a * .19, .22, b * .19);
    }
    bowl = new T.Group(); bowl.position.set(-.26, .75, 0); meja.add(bowl);
    const bulat = (a, b, h, mat, y) => { const o = new T.Mesh(new T.CylinderGeometry(a, b, h, 28), mat); o.position.y = y; o.castShadow = true; bowl.add(o); return o; };
    bulat(.13, .075, .09, m('#f8fafc', { roughness: .15 }), .045);
    const isi = new T.Group(); isi.name = 'isi'; bowl.add(isi);
    const kuah = new T.Mesh(new T.CylinderGeometry(.115, .115, .012, 28), m('#d97706', { roughness: .1 })); kuah.position.y = .09; isi.add(kuah);
    for (let i = 0; i < 9; i++) { const n = new T.Mesh(new T.TorusGeometry(.035, .007, 6, 14), m('#fde68a')); n.position.set(Math.cos(i * 2.4) * .055, .1, Math.sin(i * 2.4) * .055); n.rotation.x = Math.PI / 2 + .2; isi.add(n); }
    for (let i = 0; i < 3; i++) { const d = new T.Mesh(new T.SphereGeometry(.018, 8, 6), m('#16a34a')); d.position.set(Math.cos(i * 2) * .04, .11, Math.sin(i * 2) * .04); isi.add(d); }
    bowl.visible = false;
    meja.traverse(o => { if (o.isMesh) o.userData.act = 'makan'; });
    // mangkuk buah yang selalu tersedia
    const buah = new T.Group(); buah.position.set(.2, .75, -.2); meja.add(buah);
    const wadah = new T.Mesh(new T.CylinderGeometry(.13, .08, .06, 24, 1, true), m('#a16207', { side: T.DoubleSide })); wadah.position.y = .03; buah.add(wadah);
    [['#dc2626', -.05, .02], ['#f97316', .045, .03], ['#84cc16', 0, -.05]].forEach(([c, x, z]) => { const b = new T.Mesh(new T.SphereGeometry(.045, 16, 12), m(c, { roughness: .35 })); b.position.set(x, .07, z); b.castShadow = true; buah.add(b); });
    for (let i = 0; i < 2; i++) { const p = new T.Mesh(new T.TorusGeometry(.07, .016, 8, 16, 1.9), m('#facc15')); p.rotation.set(Math.PI / 2 - .3, 0, i * .5 + .4); p.position.set(0, .085 + i * .012, -.02); buah.add(p); }
    buah.traverse(o => { if (o.isMesh) o.userData.act = 'buah'; }); ACT.buah = () => window.Dapur.buah(); scene.add(meja); clickables.push(meja); props.makan = meja;

    const tong = new T.Group(); tong.position.set(-3.9, 0, -1.9);
    const badan = new T.Mesh(new T.CylinderGeometry(.21, .17, .52, 24, 1, true), m('#94a3b8', { metalness: .8, roughness: .3, side: T.DoubleSide })); badan.position.y = .28; badan.castShadow = true; tong.add(badan);
    for (const [r, y] of [[.215, .54], [.175, .03]]) { const c = new T.Mesh(new T.TorusGeometry(r, .018, 8, 28), besi); c.rotation.x = Math.PI / 2; c.position.y = y; tong.add(c); }
    for (let i = 0; i < 4; i++) { const s = new T.Mesh(new T.IcosahedronGeometry(.06, 0), m('#f1f5f9', { flatShading: true })); s.position.set(Math.cos(i * 1.7) * .08, .46 + i * .02, Math.sin(i * 1.7) * .08); tong.add(s); }
    tong.traverse(o => { if (o.isMesh) o.userData.act = 'sampah'; }); scene.add(tong); clickables.push(tong); props.sampah = tong;

    garpu = new T.Group(); const gagang = new T.Mesh(new T.CylinderGeometry(.006, .006, .17, 6), besi); gagang.position.y = .06; garpu.add(gagang);
    const mie = new T.Mesh(new T.TorusGeometry(.022, .006, 6, 12), m('#fde68a')); mie.position.y = -.035; garpu.add(mie);
  }

  const posisiMeja = props => props.makan?.position || MEJA;
  // dipanggil tiap frame dari kamar 3D
  function tick(dt, t, s) {
    const c = s.charG, gerak = Math.hypot(c.position.x - lx, c.position.z - lz); lx = c.position.x; lz = c.position.z;
    if ((s.state === 'walk' || s.state === 'move') && gerak < .5) {
      if (gerak / Math.max(dt, .001) > 2.8) lari += dt;
    } else lari = Math.max(0, lari - dt * .2);
    if ((napas -= dt) <= 0) { const capek = lari > 2.5 || P.energy < 25; napas = capek ? 2.6 : 5; if (capek) window.Suara?.napas(1); }

    const lagi = s.kind === 'mie' && s.state === 'use', a = s.actor, meja = s.props.makan;
    if (lagi) {
      const p = posisiMeja(s.props), u = s.jobT, suap = (Math.sin(u * 3.4) + 1) / 2;
      const putar = meja.rotation.y, arah = (x, y, z) => new T.Vector3(x, y, z).applyAxisAngle(new T.Vector3(0, 1, 0), putar), k0 = arah(-.8, 0, 0);
      c.position.set(p.x + k0.x, -.09, p.z + k0.z); c.rotation.y = -Math.PI / 2 + putar;
      if (bowl) { bowl.visible = true; const sisa = Math.max(.35, 1 - u / 10); bowl.getObjectByName('isi').scale.set(sisa, 1, sisa); }
      if (a) {
        a.play('sit');
        a.pose = () => {
          a.group.updateMatrixWorld(true);
          const bahu = a.group.getObjectByName('Bip01_R_UpperArm'); if (!bahu) return;
          const o = bahu.getWorldPosition(new T.Vector3()), maju = arah(1, 0, 0);
          Human.aim(a, 'R_UpperArm', 'R_Forearm', o.clone().addScaledVector(maju, .14).add(new T.Vector3(0, -.24, 0)));
          a.group.updateMatrixWorld(true);
          const siku = a.group.getObjectByName('Bip01_R_Forearm').getWorldPosition(new T.Vector3());
          Human.aim(a, 'R_Forearm', 'R_Hand', siku.clone().add(arah(.22 - suap * .14, -.02 + suap * .22, .06)));
        };
        if (a.hand && garpu.parent !== a.hand) a.hand.add(garpu);
        garpu.visible = true;
        if (Math.floor(u / 1.85) !== Math.floor((u - dt) / 1.85)) { window.Suara?.seruput(); a.emote?.('senyum', 1); }
      }
      makan = true;
    } else if (makan) {
      makan = false; kotor = true; if (a) a.pose = null; garpu.visible = false;
      bowl.getObjectByName('isi').scale.setScalar(.01); c.position.set(meja.position.x - 1.5, 0, meja.position.z);
      window.Suara?.lega(); window.say?.('Kenyang. Mangkuk kosongnya bisa dibuang lewat tong sampah.');
    }
    if (btn) btn.hidden = !(typeof Room3D !== 'undefined' && Room3D.isActive()) || !!document.querySelector('#storyOverlay,#creator,#lobby,#tutCard') || document.querySelector('#os')?.style.display === 'block';
    if (off) off.hidden = btn ? btn.hidden : true;
    // membuka laptop atau HP berarti kembali bekerja
    if (P.offDuty && (document.querySelector('#os')?.style.display === 'block' || document.querySelector('#phoneWrap:not([hidden])'))) santai(false);
    if (btn?.hidden && panel) tutup();
  }
  function buang() {
    window.Suara?.klik();
    if (!kotor) return window.say?.('Tong sampahnya sudah siap dipakai.');
    kotor = false; bowl.visible = false; window.Suara?.baik(); window.say?.('Mangkuk dibuang. Kamar rapi lagi.');
  }

  /* ----- atur letak barang ----- */
  function tutup() { panel?.remove(); panel = null; pilihan = null; document.body.classList.remove('atur'); }
  const tulis = t => { if (panel) panel.querySelector('p').textContent = t; };
  function geser(k, dx, dz, dr = 0, nol = false) {
    const at = (P.pos ||= {})[k] ||= { x: 0, z: 0, r: 0 };
    if (nol) Object.assign(at, { x: 0, z: 0, r: 0 }); else { at.x += dx; at.z += dz; at.r = (at.r + dr) % 8; }
    Room3D.syncProps(); save();
  }
  function buka() {
    if (panel) return tutup();
    panel = document.createElement('div'); panel.id = 'aturPanel';
    panel.innerHTML = '<p></p><div class="row"><button data-r><i class="fa-solid fa-rotate"></i> Putar</button><button data-0><i class="fa-solid fa-rotate-left"></i> Posisi awal</button><button class="pri" data-x>Selesai</button></div>';
    document.body.append(panel); document.body.classList.add('atur'); tulis('Ketuk barang yang mau dipindah, lalu ketuk lantai tujuannya.');
    panel.querySelector('[data-r]').onclick = () => pilihan ? geser(pilihan, 0, 0, 2) : tulis('Pilih barangnya dulu.');
    panel.querySelector('[data-0]').onclick = () => pilihan ? geser(pilihan, 0, 0, 0, true) : tulis('Pilih barangnya dulu.');
    panel.querySelector('[data-x]').onclick = tutup;
  }
  // mengembalikan true bila ketukan dipakai untuk mengatur barang
  function ketuk(hit) {
    if (!panel) return false;
    if (hit.key) { pilihan = hit.key; window.Suara?.klik(); tulis(`${NAMA[hit.key] || hit.key} dipilih. Ketuk lantai tujuan.`); return true; }
    if (pilihan && hit.lantai) { const g = hit.props[pilihan]; geser(pilihan, hit.lantai.x - g.position.x, hit.lantai.z - g.position.z); window.Suara?.langkah(1.4); tulis(`${NAMA[pilihan]} dipindah. Bisa dipindah lagi, diputar, atau pilih barang lain.`); }
    return true;
  }
  // off duty: HP dan laptop mati, tidak ada notifikasi atau insiden
  function santai(mati) {
    const tadi = P.offDuty; P.offDuty = !!mati;
    document.body.classList.toggle('offduty', !!mati);
    if (off) { off.innerHTML = `<i class="fa-solid ${mati ? 'fa-mug-hot' : 'fa-power-off'}"></i>`; off.title = mati ? 'Sedang off duty, ketuk untuk bekerja lagi' : 'Off duty: matikan HP dan laptop'; off.setAttribute('aria-label', off.title); }
    if (!!tadi === !!mati) return;
    if (mati) { window.PhoneUI_tutup?.(); if (typeof PhoneUI !== 'undefined') PhoneUI.hide?.(); if (typeof showOS === 'function') showOS(false); }
    save(); window.Suara?.klik(); window.toast?.(mati ? 'Off duty. HP dan laptop dimatikan, selamat bersantai.' : 'Kembali bekerja. HP dan laptop menyala.');
  }
  addEventListener('DOMContentLoaded', () => {
    btn = Object.assign(document.createElement('button'), { id: 'aturBtn', innerHTML: '<i class="fa-solid fa-up-down-left-right"></i>', title: 'Atur kamar', hidden: true });
    btn.setAttribute('aria-label', 'Atur kamar'); btn.onclick = buka; document.body.append(btn);
    off = Object.assign(document.createElement('button'), { id: 'offBtn', hidden: true }); off.onclick = () => santai(!P.offDuty); document.body.append(off); santai(P.offDuty);
  });

  /* ----- perintah asisten: lampu, AC, TV, gorden ----- */
  function perintah(q) {
    const s = q.toLowerCase(), on = /nyala|hidup|buka/.test(s), off = /mati|padam|tutup/.test(s);
    if (!on && !off) return null;
    const hasil = [], set = (dev, label) => { if (!!P.roomDev?.[dev] !== on) Room3D.toggle(dev); hasil.push(`${label} ${on ? 'dinyalakan' : 'dimatikan'}`); };
    if (/lampu/.test(s)) set('light', 'lampu');
    if (/\bac\b|pendingin/.test(s)) set('ac', 'AC');
    if (/\btv\b|televisi/.test(s)) set('tv', 'TV');
    if (/gorden|korden|tirai/.test(s)) { if (!!P.gorden !== off) window.Alam?.tarik(); hasil.push(`gorden ${off ? 'ditutup' : 'dibuka'}`); }
    if (!hasil.length) return null;
    save(); window.Suara?.klik();
    return 'Siap, ' + hasil.join(' dan ') + '.';
  }
  return { build, tick, buang, ketuk, perintah, atur: () => !!panel, sedangMakan: () => makan, MEJA };
})();
