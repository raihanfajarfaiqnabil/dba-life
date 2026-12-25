/* ---------- Alarm server di dunia 3D: lari ke server yang menyala merah, lalu perbaiki dengan SQL ---------- */
const Incident3D = (() => {
  const T_ = `CREATE TABLE pesanan(id INTEGER PRIMARY KEY, pelanggan TEXT, total INTEGER, status TEXT);`;
  const rows = `INSERT INTO pesanan(id,pelanggan,total,status) VALUES(1,'Andi',50000,'lunas'),(2,'Bela',75000,'lunas'),(3,'Candra',20000,'baru'),(4,'Dewi',90000,'lunas');`;
  const S = sql => ({ type: 'state', sql });
  const CASES = [
    { title: 'Data ganda membanjiri kasir', story: 'Pesanan Andi masuk berkali-kali (id 5, 6, 7). Hapus duplikatnya, sisakan id 1.', hint: "DELETE FROM pesanan WHERE pelanggan='Andi' AND id>1",
      setup: T_ + rows + `INSERT INTO pesanan VALUES(5,'Andi',50000,'lunas'),(6,'Andi',50000,'lunas'),(7,'Andi',50000,'lunas');`, solution: `DELETE FROM pesanan WHERE pelanggan='Andi' AND id>1`,
      check: S(`SELECT COUNT(*)=4 AND SUM(id)=10 FROM pesanan`) },
    { title: 'Pesanan terhapus!', story: 'Pesanan hilang dari tabel. Salinannya ada di tabel pesanan_backup. Kembalikan semua baris yang hilang.', hint: 'INSERT INTO pesanan SELECT * FROM pesanan_backup WHERE id NOT IN (SELECT id FROM pesanan)',
      setup: T_ + rows + `CREATE TABLE pesanan_backup AS SELECT * FROM pesanan; DELETE FROM pesanan WHERE id IN (2,4);`, solution: `INSERT INTO pesanan SELECT * FROM pesanan_backup WHERE id NOT IN (SELECT id FROM pesanan)`,
      check: S(`SELECT COUNT(*)=4 AND SUM(total)=235000 FROM pesanan`) },
    { title: 'Harga salah update', story: 'Seseorang mengalikan semua total dengan 10. Kembalikan ke nilai semula.', hint: 'UPDATE pesanan SET total = total / 10',
      setup: T_ + rows + `UPDATE pesanan SET total=total*10;`, solution: `UPDATE pesanan SET total=total/10`, check: S(`SELECT SUM(total)=235000 AND MAX(total)=90000 FROM pesanan`) },
    { title: 'Laporan sangat lambat', story: 'Pencarian berdasarkan pelanggan lambat. Buat index bernama idx_pelanggan pada kolom pelanggan.', hint: 'CREATE INDEX idx_pelanggan ON pesanan(pelanggan)',
      setup: T_ + rows, solution: `CREATE INDEX idx_pelanggan ON pesanan(pelanggan)`, check: S(`SELECT COUNT(*)=1 FROM sqlite_master WHERE type='index' AND name='idx_pelanggan' AND tbl_name='pesanan'`) },
    { title: 'Akses intern terlalu besar', story: "User 'intern' bisa menghapus pesanan. Cabut hak DELETE-nya, hak SELECT tetap.", hint: 'REVOKE DELETE ON pesanan FROM intern',
      setup: T_ + rows + `CREATE USER intern IDENTIFIED BY 'rahasia1'; GRANT SELECT ON pesanan TO intern; GRANT DELETE ON pesanan TO intern;`, solution: `REVOKE DELETE ON pesanan FROM intern`,
      check: S(`SELECT (SELECT COUNT(*) FROM _grants WHERE grantee='intern' AND priv='DELETE')=0 AND (SELECT COUNT(*) FROM _grants WHERE grantee='intern' AND priv='SELECT')=1`) },
    { title: 'Serangan bot spam', story: "Ribuan pesanan berstatus 'spam' masuk. Hapus hanya yang spam.", hint: "DELETE FROM pesanan WHERE status='spam'",
      setup: T_ + rows + `INSERT INTO pesanan(pelanggan,total,status) VALUES('bot1',1,'spam'),('bot2',1,'spam'),('bot3',1,'spam');`, solution: `DELETE FROM pesanan WHERE status='spam'`,
      check: S(`SELECT COUNT(*)=4 AND SUM(total)=235000 FROM pesanan`) }
  ];
  let active = null, nextAt = Date.now() + 90000, inside = false;
  const current = () => CASES[(P.alarms || 0) % CASES.length];
  const banner = document.createElement('div'); banner.id = 'alarmBanner'; banner.hidden = true; document.body.append(banner);
  const quiet = () => !$('#storyOverlay') && !$('#tutCard') && $('#modal').hidden && $('#os').style.display !== 'block';

  function raise() {
    active = current(); inside = false;
    beep('err'); navigator.vibrate?.([200, 100, 200]);
    toast('ALARM SERVER! Datangi server yang menyala merah (di kamar atau di Kantor Server).', true);
  }
  function done() { active = null; $('#modal').hidden = true; nextAt = Date.now() + 300000; }

  function openPanel() {
    const c = active, m = $('#modal'), engine3 = new Engine(c.setup);
    let left = 150;
    m.hidden = false;
    m.innerHTML = `<div class="mbox alarm-box"><div class="row"><h3 style="flex:1;margin:0"><i class="fa-solid fa-triangle-exclamation"></i> ${esc(c.title)}</h3><button data-close aria-label="Tutup"><i class="fa-solid fa-xmark"></i></button></div>
      <p>${esc(c.story)}</p><div class="mut">Tabel: pesanan(id, pelanggan, total, status) · Waktu: <b data-t>${left}</b> dtk</div>
      <textarea class="code" rows="4" spellcheck="false" autocapitalize="off" aria-label="Perintah SQL" placeholder="Tulis SQL perbaikannya di sini"></textarea>
      <div class="row"><button class="pri" data-run><i class="fa-solid fa-play"></i> Jalankan</button><button data-hint>Petunjuk</button></div><div class="out" data-out></div></div>`;
    const out = $('[data-out]', m), ta = $('textarea', m);
    let hinted = false;
    const tick = setInterval(() => {
      if (m.hidden || !ta.isConnected) return clearInterval(tick);
      $('[data-t]', m).textContent = --left;
      if (left <= 0) { clearInterval(tick); toast('Waktu habis. Server masih bermasalah, menjauh lalu dekati lagi untuk mencoba ulang.', true); m.hidden = true; }
    }, 1000);
    $('[data-close]', m).onclick = () => { m.hidden = true; };
    $('[data-hint]', m).onclick = () => { hinted = true; out.textContent = c.hint; };
    $('[data-run]', m).onclick = () => {
      try {
        engine3.run(ta.value);
        if (checkMission({ setup: c.setup, check: c.check }, engine3, null)) {
          const pay = hinted ? 40000 : 75000, xp = hinted ? 40 : 90;
          P.money += pay; P.xp += xp; P.alarms = (P.alarms || 0) + 1; save(); hud(); beep('ok'); done();
          toast(`Server pulih! +Rp${pay.toLocaleString('id')} dan +${xp} XP.`);
        } else out.textContent = 'Perintah jalan, tapi masalahnya belum beres. Coba lagi.';
      } catch (e) { out.textContent = e.message; beep('err'); }
    };
  }

  // Dipanggil setiap frame oleh Room3D / World3D
  const marks = new WeakMap();
  function tick(T, scene, where, pos, t) {
    let mk = marks.get(scene);
    if (!mk) {
      mk = new T.Group();
      const red = new T.MeshBasicMaterial({ color: 0xef4444 });
      const lamp = new T.Mesh(new T.SphereGeometry(.16, 14, 14), red); lamp.position.y = 1.95;
      const beam = new T.Mesh(new T.CylinderGeometry(.12, .45, 1.9, 18, 1, true), new T.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: .22, side: T.DoubleSide, depthWrite: false }));
      beam.position.y = .95;
      const ring = new T.Mesh(new T.TorusGeometry(.6, .04, 8, 32), red); ring.rotation.x = Math.PI / 2; ring.position.y = .05;
      mk.add(lamp, beam, ring);
      mk.position.set(...(where === 'r' ? [2.22, 0, -2.2] : [8.5, 0, 0.3]));
      mk.userData = { lamp, ring }; scene.add(mk); marks.set(scene, mk);
    }
    mk.visible = !!active;
    if (!active) return;
    const p = 1 + Math.sin(t * 8) * .25;
    mk.userData.lamp.scale.setScalar(p); mk.userData.ring.scale.setScalar(p);
    const near = Math.hypot(pos.x - mk.position.x, pos.z - mk.position.z) < 1.0;
    if (near && !inside && quiet()) openPanel();
    inside = near;
  }

  setInterval(() => {
    if (!active && typeof engine !== 'undefined' && engine && Date.now() >= nextAt && quiet()) raise();
    banner.hidden = !active || !quiet();
    document.body.classList.toggle('alarm', !banner.hidden);   // sembunyikan balon sapaan supaya tidak bertumpuk
    if (active) banner.innerHTML = `<i class="fa-solid fa-bell"></i> Alarm: ${esc(active.title)}. Datangi tanda merah.`;
  }, 1000);

  return { tick, raise, cases: CASES, state: () => active };
})();
window.Incident3D = Incident3D;
