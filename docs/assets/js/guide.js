/* ---------- Kontrol gerak (joystick, keyboard, kamera, sensor) & tutorial terpandu ---------- */
(() => {
  const el = (html, parent = document.body) => { const d = document.createElement('div'); d.innerHTML = html.trim(); parent.append(d.firstChild); return parent.lastChild; };
  const roomEl = $('#room');
  el(`<div id="stick" aria-label="Joystick gerak" role="application"><i></i></div>`, roomEl);
  el(`<div id="camTools">
    <button data-cam="mode" title="Ganti sudut kamera (C)">🎥 <span>Bebas</span></button>
    <button data-cam="in" title="Perbesar" aria-label="Perbesar">＋</button>
    <button data-cam="out" title="Perkecil" aria-label="Perkecil">－</button>
    <button data-cam="sensor" title="Sensor gerak HP" aria-pressed="false">📳 <span>Sensor</span></button>
    <button data-cam="help" title="Tutorial">❓ <span>Bantuan</span></button></div>`, roomEl);
  const actBtn = el(`<button id="useBtn" class="pri" hidden></button>`, roomEl);

  const NAMES = { bebas: 'Bebas', belakang: 'Belakang', depan: 'Depan', mata: 'Mata' };
  let sensorOn = false, near = null;
  const roomVisible = () => Room3D.isActive() && $('#os').style.display !== 'block' && $('#modal').hidden;
  const cycle = () => { const m = Room3D.cycleCamera(); $('[data-cam=mode] span').textContent = NAMES[m]; say(m === 'belakang' || m === 'mata' ? `Kamera ${NAMES[m]}: joystick atas/bawah jalan, kiri/kanan belok.` : `Kamera ${NAMES[m]}`); };
  const use = () => { if (near) { beep(); ACT[near.act]?.(); } };
  actBtn.onclick = use;
  $('[data-cam=mode]').onclick = cycle;
  $('[data-cam=in]').onclick = () => Room3D.zoomBy(0.85);
  $('[data-cam=out]').onclick = () => Room3D.zoomBy(1.18);
  $('[data-cam=help]').onclick = () => Tutorial.start();
  $('[data-cam=sensor]').onclick = async e => {
    const b = e.currentTarget, want = !sensorOn;
    sensorOn = await Room3D.sensor(want);
    b.setAttribute('aria-pressed', sensorOn);
    if (want) toast(sensorOn ? 'Sensor aktif: miringkan HP untuk melihat-lihat, kocok untuk menari.' : 'Sensor tidak tersedia atau izin ditolak.', !sensorOn);
  };

  const stick = $('#stick'), knob = $('i', stick);
  let pid = null;
  const moveStick = e => {
    const r = stick.getBoundingClientRect(), max = r.width / 2;
    let x = e.clientX - r.left - max, y = e.clientY - r.top - max; const d = Math.hypot(x, y);
    if (d > max) { x *= max / d; y *= max / d; }
    knob.style.transform = `translate(${x * 0.7}px,${y * 0.7}px)`; Room3D.stick(x / max, -y / max);
  };
  const drop = () => { pid = null; knob.style.transform = ''; Room3D.stick(0, 0); };
  stick.onpointerdown = e => { pid = e.pointerId; stick.setPointerCapture(pid); moveStick(e); };
  stick.onpointermove = e => { if (e.pointerId === pid) moveStick(e); };
  stick.onpointerup = stick.onpointercancel = drop;

  const MOVE = ['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'];
  addEventListener('keydown', e => {
    const k = e.key.toLowerCase();
    if (!roomVisible() || e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('input,textarea,select,[contenteditable]')) return;
    if (MOVE.includes(k)) { e.preventDefault(); Room3D.key(k, true); }
    if (k === 'e') use();
    if (k === 'c') cycle();
  });
  addEventListener('keyup', e => Room3D.key(e.key.toLowerCase(), false));
  addEventListener('blur', () => { Room3D.release(); drop(); });

  const layout = () => {
    const on = roomVisible();
    for (const n of [stick, $('#camTools')]) n.hidden = !on;
    // selalu di atas deretan tombol bawah, berapa pun tingginya
    const dock = $('.room-dock'), top = dock ? $('#room').getBoundingClientRect().bottom - dock.getBoundingClientRect().top : 80;
    stick.style.bottom = top + 12 + 'px'; actBtn.style.bottom = top + 30 + 'px';
    near = on ? Room3D.nearby() : null;
    actBtn.hidden = !near;
    if (near && actBtn.textContent !== near.label) actBtn.textContent = near.label;
    if (!on) Room3D.release();
  };
  setInterval(layout, 200); layout();

  /* ---------- Tutorial: sorot satu hal, jelaskan, tunggu pemain ---------- */
  const STEPS = [
    { t: 'Selamat datang di DBA Life 👋', d: 'Kamu akan belajar menjadi Database Administrator. Ikuti sorotan kuning, sekitar 2 menit saja.' },
    { s: '#stick', t: 'Gerakkan karaktermu', d: 'Geser joystick ini (laptop: tombol WASD atau panah). Dekati kopi, roti, buku, atau kasur, lalu tekan tombol aksi yang muncul.' },
    { s: '#camTools', t: 'Atur kamera', d: '🎥 mengganti sudut: bebas, belakang, depan, atau mata. ＋/－ untuk zoom. 📳 memakai sensor HP.' },
    { s: '[data-room=laptop]', t: 'Mulai bekerja', d: 'Tekan Laptop untuk membuka komputer.', click: true },
    { s: '.dico[data-app=mail]', t: 'Kotak tugas', d: 'Semua tugas masuk lewat Email Tugas. Buka sekarang.', click: true },
    { s: '.win [data-m]', t: 'Ambil tugas pertama', d: 'Tekan Kerjakan pada tugas paling atas.', click: true },
    { s: '.win textarea[aria-label="Editor SQL"]', t: 'Tulis SQL di sini', d: 'Baca instruksi di atas editor. Contoh: SELECT * FROM produk;' },
    { s: '.win [data-run]', t: 'Jalankan', d: 'Tekan Jalankan untuk melihat hasil query.', click: true },
    { s: '.win [data-mi=send]', t: 'Kirim jawaban', d: 'Kalau hasilnya sudah sesuai, kirim untuk mendapat XP dan gaji.', click: true },
    { t: 'Kamu siap! 🎉', d: 'Bingung lagi? Kembali ke Kamar lalu tekan ❓ Bantuan. Selamat belajar!' }
  ];
  let i = -1, ring, card, timer, advancing = false;
  const target = () => STEPS[i]?.s && [...$$(STEPS[i].s)].find(n => n.getClientRects().length);
  function place() {
    const t = target();
    if (t && i !== place.seen) { place.seen = i; t.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
    const r = t?.getBoundingClientRect();
    ring.classList.toggle('none', !r);
    if (r) Object.assign(ring.style, { left: r.left - 6 + 'px', top: r.top - 6 + 'px', width: r.width + 12 + 'px', height: r.height + 12 + 'px' });
    else Object.assign(ring.style, { left: '50%', top: '50%', width: '0px', height: '0px' });
    card.classList.toggle('top', !!r && r.top + r.height / 2 > innerHeight / 2);
    card.classList.toggle('mid', !STEPS[i].s);
  }
  function show(n) {
    i = n; advancing = false; place.seen = -1;
    if (i >= STEPS.length) return stop();
    const s = STEPS[i];
    card.innerHTML = `<small>Langkah ${i + 1} dari ${STEPS.length}</small><b>${s.t}</b><p>${s.d}</p><div class="row"><button data-skip>Lewati tutorial</button><button class="pri" data-next>${i === STEPS.length - 1 ? 'Selesai' : s.click ? 'Lewati langkah' : 'Lanjut'}</button></div>`;
    $('[data-skip]', card).onclick = stop;
    $('[data-next]', card).onclick = () => show(i + 1);
    place();
  }
  function stop() { clearInterval(timer); ring?.remove(); card?.remove(); ring = card = null; i = -1; P.tut = 1; save(); }
  addEventListener('click', e => {
    const s = STEPS[i];
    if (!s?.click || advancing || !e.target.closest?.(s.s)) return;
    advancing = true; const n = i; setTimeout(() => { if (i === n) show(n + 1); }, 350);
  }, true);
  window.Tutorial = {
    start() {
      if (ring) stop();
      if ($('#os').style.display === 'block') showOS(false);
      ring = el('<div id="tutRing"></div>'); card = el('<div id="tutCard" role="dialog" aria-label="Tutorial"></div>');
      show(0); timer = setInterval(place, 250);
    },
    step: () => i
  };
  // Mulai otomatis untuk pemain baru, setelah mesin siap dan tidak ada dialog lain
  const boot = setInterval(() => {
    if (typeof engine === 'undefined' || !engine || !$('#modal').hidden) return;
    clearInterval(boot);
    if (!P.tut && !Object.keys(P.done).length) Tutorial.start();
  }, 1200);
})();
