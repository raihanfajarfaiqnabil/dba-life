/* ---------- Kontrol Analog & Tombol Aksi Game 3D, Kamera Drawer, Story Intro, Kak Dini Tutor & Pemantau Layar ---------- */
(() => {
  const el = (html, parent = document.body) => { const d = document.createElement('div'); d.innerHTML = html.trim(); parent.append(d.firstChild); return parent.lastChild; };
  const roomEl = $('#room');
  el(`<div id="stick" aria-label="Analog gerak" role="application"><i></i></div>`, roomEl);
  const startCollapsed = innerWidth <= 760;
  el(`<div id="camTools" class="${startCollapsed ? 'collapsed' : ''}">
    <button data-cam="mode" title="Ganti sudut POV kamera (C)"><i class="fa-solid fa-video"></i> <span>Bebas</span></button>
    <div id="camPad" aria-label="Atur arah kamera">
      <span class="sp"></span>
      <button data-orbit="0,-0.14" title="Kamera atas" aria-label="Kamera atas"><i class="fa-solid fa-chevron-up"></i></button>
      <span class="sp"></span>
      <button data-orbit="-0.22,0" title="Kamera kiri" aria-label="Kamera kiri"><i class="fa-solid fa-chevron-left"></i></button>
      <button data-cam="in" title="Perbesar" aria-label="Perbesar"><i class="fa-solid fa-magnifying-glass-plus"></i></button>
      <button data-orbit="0.22,0" title="Kamera kanan" aria-label="Kamera kanan"><i class="fa-solid fa-chevron-right"></i></button>
      <span class="sp"></span>
      <button data-orbit="0,0.14" title="Kamera bawah" aria-label="Kamera bawah"><i class="fa-solid fa-chevron-down"></i></button>
      <button data-cam="out" title="Perkecil" aria-label="Perkecil"><i class="fa-solid fa-magnifying-glass-minus"></i></button>
    </div>
    <button data-cam="sensor" title="Sensor gerak HP" aria-pressed="false"><i class="fa-solid fa-compass"></i> <span>Sensor</span></button>
    <button data-cam="gfx" title="Kualitas Grafis 3D (Low 60fps / High Bloom+AO)"><i class="fa-solid fa-wand-magic-sparkles"></i> <span>${typeof Gfx3D !== 'undefined' && Gfx3D.quality() === 'high' ? 'High' : 'Low'}</span></button>
    <button data-cam="autovoice" title="AI Pemantau Layar (Auto-Voice)" aria-pressed="${P.autoVoice !== false}"><i class="fa-solid fa-headset"></i> <span>AI Voice</span></button>
    <button data-cam="help" title="Tutorial"><i class="fa-solid fa-circle-question"></i> <span>Bantuan</span></button>
  </div>`, roomEl);

  const actionHud = el(`<div id="actionHud">
    <button id="useBtn" class="pri" hidden></button>
    <div class="act-pad">
      <button id="hudSprint" title="Tahan untuk Lari (Shift)" aria-pressed="false"><i class="fa-solid fa-person-running"></i><small>Lari</small></button>
      <button id="hudPov" title="Ganti POV Kamera (C)"><i class="fa-solid fa-eye"></i><small>POV</small></button>
      <button id="hudRoomPhone" title="Buka Smartphone"><i class="fa-solid fa-mobile-screen-button"></i><i class="hbadge" id="roomPhBadge"></i><small>HP</small></button>
      <button id="hudCamToggle" title="Kontrol Kamera & Opsi" aria-pressed="${!startCollapsed}"><i class="fa-solid fa-sliders"></i><small>Kamera</small></button>
    </div>
  </div>`, roomEl);
  const actBtn = $('#useBtn', actionHud);

  const NAMES = { bebas: 'Bebas', belakang: 'Belakang', depan: 'Depan', mata: 'POV Mata', atas: 'Atas' };
  let sensorOn = false, near = null, sprintToggle = false;
  const roomVisible = () => Room3D.isActive() && $('#os').style.display !== 'block' && $('#modal').hidden && !$('#storyOverlay');
  const cycle = () => {
    const m = Room3D.cycleCamera();
    const label = NAMES[m] || m;
    const sp = $('[data-cam=mode] span'); if (sp) sp.textContent = label;
    const povSm = $('#hudPov small'); if (povSm) povSm.textContent = m === 'mata' ? '1st POV' : m === 'belakang' ? '3rd POV' : label;
    say(m === 'belakang' || m === 'mata' ? `Mode ${label}: analog atas/bawah jalan, kiri/kanan belok.` : `Kamera ${label}`);
  };
  const use = () => {
    if (!near) return;
    beep();
    if (near.act === 'tutor') return window.openMapTutor?.();
    ACT[near.act]?.();
  };
  actBtn.onclick = use;
  $('[data-cam=mode]').onclick = cycle;
  $('#hudPov').onclick = cycle;
  $('#hudRoomPhone').onclick = () => PhoneUI.toggle();
  $('#hudCamToggle').onclick = e => {
    const ct = $('#camTools');
    const col = ct.classList.toggle('collapsed');
    e.currentTarget.setAttribute('aria-pressed', !col);
  };
  const spBtn = $('#hudSprint');
  spBtn.onclick = () => {
    sprintToggle = !sprintToggle;
    spBtn.setAttribute('aria-pressed', sprintToggle);
    Room3D.key('shift', sprintToggle);
  };
  $('[data-cam=in]').onclick = () => Room3D.zoomBy(0.85);
  $('[data-cam=out]').onclick = () => Room3D.zoomBy(1.18);
  $('[data-cam=help]').onclick = () => Tutorial.start();
  const syncGfxBtn = m => {
    const b = $('[data-cam=gfx] span');
    if (b) b.textContent = m === 'high' ? 'High' : 'Low';
  };
  $('[data-cam=gfx]').onclick = () => {
    if (typeof Gfx3D === 'undefined') return;
    const m = Gfx3D.toggleQuality();
    save(); syncGfxBtn(m);
    toast(m === 'high' ? 'Grafis 3D: HIGH (Shadow 2048, SSAO, Bloom HDR & Refleksi)' : 'Grafis 3D: LOW (Prioritas 60 FPS)');
  };
  addEventListener('gfx-quality-change', e => syncGfxBtn(e.detail));
  $('[data-cam=autovoice]').onclick = e => {
    P.autoVoice = P.autoVoice === false;
    e.currentTarget.setAttribute('aria-pressed', P.autoVoice);
    if (!P.autoVoice && monitorPill) { hush(); monitorPill.hidden = true; }
    save();
    toast(P.autoVoice ? 'AI Pemantau Layar (Auto-Voice) aktif' : 'AI Pemantau Layar dimatikan');
  };
  $('[data-cam=sensor]').onclick = async e => {
    const b = e.currentTarget, want = !sensorOn;
    sensorOn = await Room3D.sensor(want);
    b.setAttribute('aria-pressed', sensorOn);
    if (want) toast(sensorOn ? 'Sensor aktif: miringkan HP untuk melihat-lihat, kocok untuk menari.' : 'Sensor tidak tersedia atau izin ditolak.', !sensorOn);
  };

  // Tombol putar kamera kiri/kanan/atas/bawah (mendukung tekan tahan)
  $$('#camPad [data-orbit]').forEach(btn => {
    const [dy, dp] = btn.dataset.orbit.split(',').map(Number);
    let hold = null;
    const step = () => Room3D.orbit?.(dy, dp);
    const stopHold = () => { clearInterval(hold); hold = null; };
    btn.onpointerdown = e => { e.preventDefault(); step(); hold = setInterval(step, 55); };
    btn.onpointerup = btn.onpointerleave = btn.onpointercancel = stopHold;
  });

  const stick = $('#stick'), knob = $('i', stick);
  let pid = null;
  const moveStick = e => {
    const r = stick.getBoundingClientRect(), max = r.width / 2;
    let x = e.clientX - r.left - max, y = e.clientY - r.top - max; const d = Math.hypot(x, y);
    if (d > max) { x *= max / d; y *= max / d; }
    knob.style.transform = `translate(${x * 0.7}px,${y * 0.7}px)`;
    const nx = x / max, ny = -y / max;
    stick.classList.toggle('sprint', Math.hypot(nx, ny) > 0.85 || sprintToggle);
    Room3D.stick(nx, ny);
  };
  const drop = () => { pid = null; knob.style.transform = ''; stick.classList.remove('sprint'); Room3D.stick(0, 0); };
  stick.onpointerdown = e => { pid = e.pointerId; stick.setPointerCapture(pid); moveStick(e); };
  stick.onpointermove = e => { if (e.pointerId === pid) moveStick(e); };
  stick.onpointerup = stick.onpointercancel = drop;

  const MOVE = ['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'shift'];
  addEventListener('keydown', e => {
    const k = e.key.toLowerCase();
    if (!roomVisible() || e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('input,textarea,select,[contenteditable]')) return;
    if (MOVE.includes(k)) { if (k !== 'shift') e.preventDefault(); Room3D.key(k, true); }
    if (k === 'e') use();
    if (k === 'c') cycle();
  });
  addEventListener('keyup', e => {
    const k = e.key.toLowerCase();
    if (k === 'shift' && sprintToggle) return;
    Room3D.key(k, false);
  });
  addEventListener('blur', () => { sprintToggle = false; spBtn.setAttribute('aria-pressed', 'false'); Room3D.release(); drop(); });

  const layout = () => {
    const on = roomVisible();
    for (const n of [stick, actionHud, $('#camTools')]) n.hidden = !on;
    const dock = $('.room-dock'), top = dock ? $('#room').getBoundingClientRect().bottom - dock.getBoundingClientRect().top : 64;
    stick.style.bottom = (top + 22) + 'px';
    actionHud.style.bottom = (top + 22) + 'px';
    near = on ? Room3D.nearby() : null;
    actBtn.hidden = !near;
    if (near) {
      const txt = `<i class="fa-solid fa-hand-pointer"></i> ${esc(near.label)} (E)`;
      if (actBtn.dataset.k !== near.key) { actBtn.dataset.k = near.key; actBtn.innerHTML = txt; }
    }
    const nb = $('#roomPhBadge');
    if (nb && typeof PhoneNotif !== 'undefined') {
      const u = PhoneNotif.unreadCount();
      nb.textContent = u > 0 ? (u > 9 ? '9+' : String(u)) : '';
    }
    if (!on) Room3D.release();
  };
  setInterval(layout, 200); layout();

  /* ---------- Kak Dini: pemandu yang bicara (Text-to-Speech + sinkron volume) ---------- */
  const FACE = `<svg class="dini" viewBox="0 0 100 100" aria-hidden="true">
    <circle cx="50" cy="50" r="49" fill="#bae6fd"/><path d="M20 100q2-28 30-28t30 28z" fill="#0284c7"/>
    <g class="d-head"><path d="M20 50q0-36 30-36t30 36q0 18-6 24H26q-6-6-6-24z" fill="#3b2316"/><ellipse cx="50" cy="48" rx="23" ry="26" fill="#f2c29b"/>
    <path d="M27 42q4-22 27-20t19 20q-20-2-30-14q-4 10-16 14z" fill="#3b2316"/>
    <g class="d-eyes" fill="#1f2937"><circle cx="41" cy="48" r="3.2"/><circle cx="59" cy="48" r="3.2"/></g>
    <g fill="none" stroke="#1e293b" stroke-width="1.6"><circle cx="41" cy="48" r="7.5"/><circle cx="59" cy="48" r="7.5"/><path d="M48.5 48h3"/></g>
    <ellipse class="d-mouth" cx="50" cy="63" rx="7" ry="2" fill="#9f1239"/></g></svg>`;
  const tts = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
  let voiceOn = store.get('dbsim_voice', true), run = 0, waitTimer;
  const talking = on => $$('.dini').forEach(f => f.classList.toggle('talk', on));
  const voiceVol = () => Math.max(0, Math.min(1, P.vol?.voice ?? 0.95));
  function hush() { run++; clearTimeout(waitTimer); if (tts) speechSynthesis.cancel(); talking(false); }
  const sentences = text => String(text || '')
    .replace(/```[\s\S]*?```/g, ' Contoh kodenya ada di layar. ')
    .replace(/(^|\s)\*(?=\s|$)/g, '$1bintang').replace(/(\w)_(?=\w)/g, '$1 ').replace(/[`*#]/g, '').replace(/[\p{Extended_Pictographic}\uFE0F]/gu, '')
    .split(/(?<=[.!?:])\s+|\n+/).map(x => x.trim()).filter(Boolean);
  const spoken = x => x.replace(/\bSQL\b/g, 'es ki el').replace(/\bDBA\b/g, 'de be a').replace(/\bWHERE\b/g, 'wér').replace(/\bWFH\b/g, 'work from home').replace(/\bXAMPP\b/g, 'eks amp').replace(/\bphpMyAdmin\b/gi, 'pe ha pe my admin').replace(/\bRAIE\b/g, 'rai e');
  function speak(box, onDone) {
    hush();
    onDone ||= box._done;
    const parts = $$('[data-say]', box), id = run;
    const next = i => {
      parts.forEach((p, n) => p.classList.toggle('now', n === i));
      if (id !== run || i >= parts.length || !box.isConnected) {
        if (id === run) { talking(false); onDone?.(); }
        return;
      }
      parts[i].scrollIntoView({ block: 'nearest' });
      const text = parts[i].textContent; talking(true);
      let done = false;
      const go = () => { if (done || id !== run) return; done = true; clearTimeout(waitTimer); next(i + 1); };
      if (tts && voiceOn && !P.mute && voiceVol() > 0.01) {
        const u = new SpeechSynthesisUtterance(spoken(text));
        u.lang = 'id-ID'; u.rate = 1; u.pitch = 1.12; u.volume = voiceVol();
        const v = window.pickVoice?.(); if (v) u.voice = v;
        u.onend = u.onerror = go; speechSynthesis.speak(u);
        waitTimer = setTimeout(go, 3000 + text.length * 120);
      } else waitTimer = setTimeout(go, 700 + text.length * 45);
    };
    next(0);
  }
  const lines = text => sentences(text).map(x => `<span data-say>${esc(x)}</span>`).join(' ');
  const voiceBtn = () => `<button data-voice aria-pressed="${voiceOn}"><i class="fa-solid ${voiceOn ? 'fa-volume-high' : 'fa-volume-xmark'}"></i> ${voiceOn ? 'Suara' : 'Hening'}</button>`;
  function bindVoice(box) {
    $('[data-voice]', box).onclick = e => { voiceOn = !voiceOn; store.set('dbsim_voice', voiceOn); e.currentTarget.outerHTML = voiceBtn(); bindVoice(box); speak(box); };
    $('[data-replay]', box).onclick = () => speak(box);
    if (!tts) $('[data-voice]', box).hidden = true;
  }

  /* ---------- Dialog Kak Dini (Tutor 3D di Map) ---------- */
  window.openMapTutor = () => {
    if (typeof QuestSys !== 'undefined') QuestSys.complete('q1_tutor');
    const q = typeof QuestSys !== 'undefined' ? QuestSys.current() : null;
    const m = $('#modal');
    m.innerHTML = `<div class="mbox" style="max-width:460px">
      <div class="who">${FACE}<div><b>Kak Dini · Tutor di Map 3D</b><small>Pemandu Karier &amp; Eksplorasi DBA Simulator</small></div><button data-close aria-label="Tutup"><i class="fa-solid fa-xmark"></i></button></div>
      <div class="card" style="margin:8px 0">
        <div class="talktext">${lines(q ? `Halo ${P.name}! Misi eksplorasimu saat ini adalah: ${q.title}. ${q.hint}` : `Halo ${P.name}! Semua misi pengenalan sudah beres. Kamu bebas eksplorasi Perumahan, Kafe DBA, Freelance Hub, atau latihan di VS Code & SQL Workbench!`)}</div>
      </div>
      <div style="display:grid;gap:7px">
        <button class="pri" id="mtMateri"><i class="fa-solid fa-book-open"></i> Buka Materi Lengkap (Pengertian, Fungsi &amp; Praktik)</button>
        <button id="mtVsc"><i class="fa-solid fa-code"></i> Buka VS Code IDE &amp; Terminal</button>
        <button id="mtPromo" class="sponsor-btn"><i class="fa-brands fa-instagram"></i> Follow @raihanevermore · Gratis Rp1.000.000 RAIE!</button>
        <div class="row">
          <button id="mtTut" style="flex:1"><i class="fa-solid fa-route"></i> Tutorial UI</button>
          <button id="mtOut" style="flex:1"><i class="fa-solid fa-door-open"></i> Jelajahi Perumahan</button>
        </div>
      </div>
    </div>`;
    m.hidden = false;
    const close = () => { hush(); m.hidden = true; };
    $('[data-close]', m).onclick = close;
    m.onclick = e => { if (e.target === m) close(); };
    $('#mtMateri', m).onclick = () => { close(); launch('materi'); };
    $('#mtVsc', m).onclick = () => { close(); launch('code'); };
    $('#mtPromo', m).onclick = () => { close(); window.claimInstagramPromo?.(); };
    $('#mtTut', m).onclick = () => { close(); Tutorial.start(); };
    $('#mtOut', m).onclick = () => { close(); ACT.outside(); };
    speak(m);
  };

  /* ---------- Story Intro Animasi Bersuara (Kisah Freelancer DBA WFH) ---------- */
  const STORY = [
    {
      title: 'Hari Pertama Bekerja dari Rumah (WFH)',
      tag: 'Bab 1 · Awal Karier Freelancer',
      text: 'Selamat datang di DBA Simulator. Hari ini kamu memulai perjalanan sebagai Freelancer Database Administrator yang bekerja langsung dari kamar rumahmu.',
      svg: `<svg viewBox="0 0 640 360"><defs><linearGradient id="st1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#0c192c"/><stop offset="100%" stop-color="#1e293b"/></linearGradient></defs><rect width="640" height="360" fill="url(#st1)"/><rect x="60" y="45" width="160" height="120" rx="8" fill="#38bdf8" stroke="#cbd5e1" stroke-width="6"/><circle cx="170" cy="85" r="22" fill="#fde047"><animate attributeName="cy" values="92;82;92" dur="4s" repeatCount="indefinite"/></circle><rect x="220" y="250" width="320" height="16" rx="4" fill="#92400e"/><rect x="295" y="175" width="145" height="76" rx="6" fill="#0f172a" stroke="#64748b" stroke-width="4"/><rect x="305" y="185" width="125" height="54" fill="#0284c7"><animate attributeName="opacity" values=".75;1;.75" dur="2.2s" repeatCount="indefinite"/></rect><rect x="468" y="218" width="28" height="32" rx="4" fill="#f8fafc"/><path d="M477 210q-6-10 0-20m10 20q-6-10 0-20" stroke="#e2e8f0" stroke-width="2.5" fill="none"><animate attributeName="opacity" values=".2;.9;.2" dur="2s" repeatCount="indefinite"/></path><circle cx="240" cy="180" r="28" fill="#f2c29b"/><path d="M210 260q0-52 30-52t30 52z" fill="#0284c7"/></svg>`
    },
    {
      title: 'Kelola Server & Database Klien Nyata',
      tag: 'Bab 2 · VS Code, XAMPP, phpMyAdmin & Laravel Herd',
      text: 'Klien dari berbagai perusahaan mengirim proyek database ke email laptopmu. Gunakan VS Code dengan Terminal, nyalakan MySQL di XAMPP, kelola tabel di phpMyAdmin, dan buktikan kemampuan SQL kamu.',
      svg: `<svg viewBox="0 0 640 360"><rect width="640" height="360" fill="#0b1120"/><rect x="65" y="48" width="510" height="264" rx="14" fill="#111827" stroke="#334155" stroke-width="2"/><rect x="65" y="48" width="510" height="34" rx="14" fill="#1e293b"/><circle cx="90" cy="65" r="5" fill="#ef4444"/><circle cx="108" cy="65" r="5" fill="#f59e0b"/><circle cx="126" cy="65" r="5" fill="#22c55e"/><rect x="92" y="106" width="145" height="175" rx="10" fill="#0f172a" stroke="#0284c7"/><rect x="110" y="128" width="110" height="12" rx="4" fill="#38bdf8"/><rect x="110" y="152" width="82" height="10" rx="4" fill="#22c55e"><animate attributeName="width" values="55;105;55" dur="2.5s" repeatCount="indefinite"/></rect><rect x="110" y="174" width="95" height="10" rx="4" fill="#f59e0b"/><rect x="260" y="106" width="290" height="175" rx="10" fill="#050911" stroke="#334155"/><text x="280" y="142" fill="#38bdf8" font-family="monospace" font-size="16">SELECT * FROM klien;</text><text x="280" y="174" fill="#22c55e" font-family="monospace" font-size="14">MySQL 3306 · RUNNING</text><text x="280" y="202" fill="#f8fafc" font-family="monospace" font-size="14">VS Code · Terminal Ready</text><rect x="280" y="226" width="180" height="10" rx="5" fill="#0284c7"><animate attributeName="width" values="40;240;40" dur="3s" repeatCount="indefinite"/></rect></svg>`
    },
    {
      title: 'Jelajahi Map 3D, Temui Tutor & Media Sosial HP',
      tag: 'Bab 3 · Simulator 3D Realistis & HP Realtime',
      text: 'Gerakkan karaktermu bebas dengan analog, temui Kak Dini di map untuk panduan, ambil makanan di meja atau dapur, cek notifikasi Instagram, WhatsApp & Threads di HP, lalu keluar rumah menjelajahi perumahan.',
      svg: `<svg viewBox="0 0 640 360"><rect width="640" height="360" fill="#0f172a"/><rect x="0" y="250" width="640" height="110" fill="#1e293b"/><rect x="70" y="100" width="95" height="150" rx="4" fill="#7c4a26" stroke="#b45309" stroke-width="4"/><circle cx="148" cy="176" r="6" fill="#fbbf24"/><g><circle cx="265" cy="148" r="24" fill="#f2c29b"/><path d="M235 250q0-68 30-68t30 68z" fill="#0ea5e9"/></g><g><circle cx="385" cy="152" r="24" fill="#f2c29b"/><path d="M355 250q0-66 30-66t30 66z" fill="#22c55e"/><animateTransform attributeName="transform" type="translate" values="0,0;0,-4;0,0" dur="1.8s" repeatCount="indefinite"/></g><rect x="292" y="74" width="150" height="44" rx="14" fill="#1e293b" stroke="#38bdf8"/><text x="367" y="101" text-anchor="middle" fill="#f8fafc" font-size="14" font-family="system-ui">Yuk eksplorasi map!</text></svg>`
    },
    {
      title: 'Kumpulkan Saldo RAIE & Bangun Kamar Gaming',
      tag: 'Bab 4 · E-Wallet RAIE & Upgrade',
      text: 'Setiap proyek & misi eksplorasi memberimu saldo RAIE dan XP. Beli PC Gaming RGB, AC, Smart TV, sofa, install aplikasi di HP, dan jangan lupa follow Instagram raihanevermore untuk bonus gratis satu juta rupiah!',
      svg: `<svg viewBox="0 0 640 360"><rect width="640" height="360" fill="#0a0f1d"/><rect x="440" y="45" width="150" height="42" rx="8" fill="#e2e8f0"/><rect x="452" y="75" width="126" height="5" fill="#38bdf8"><animate attributeName="opacity" values=".3;1;.3" dur="1.6s" repeatCount="indefinite"/></rect><rect x="70" y="70" width="190" height="112" rx="8" fill="#0f172a" stroke="#475569" stroke-width="5"/><rect x="80" y="80" width="170" height="92" fill="#0284c7"><animate attributeName="fill" values="#0284c7;#0ea5e9;#10b981;#0284c7" dur="4s" repeatCount="indefinite"/></rect><rect x="290" y="190" width="230" height="14" rx="4" fill="#334155"/><rect x="315" y="128" width="84" height="56" rx="4" fill="#0ea5e9" stroke="#1e293b" stroke-width="4"/><rect x="408" y="128" width="84" height="56" rx="4" fill="#22c55e" stroke="#1e293b" stroke-width="4"/><rect x="290" y="186" width="230" height="4" fill="#38bdf8"><animate attributeName="fill" values="#38bdf8;#22c55e;#f59e0b;#38bdf8" dur="3s" repeatCount="indefinite"/></rect><rect x="85" y="232" width="160" height="62" rx="14" fill="#334155"/></svg>`
    }
  ];

  let storyEl = null;
  function startStory(afterCb) {
    if (storyEl) storyEl.remove();
    hush();
    let idx = 0;
    storyEl = el('<div id="storyOverlay" role="dialog" aria-modal="true" aria-label="Cerita Pengantar DBA Simulator"></div>');
    const closeStory = runAfter => {
      hush();
      storyEl?.remove(); storyEl = null;
      P.storySeen = 1; save();
      if (runAfter && typeof afterCb === 'function') afterCb();
    };
    const draw = () => {
      const s = STORY[idx];
      storyEl.innerHTML = `<div class="story-card">
        <div class="row" style="margin-bottom:8px">
          <span class="tag ok"><i class="fa-solid fa-film"></i> ${esc(s.tag)}</span>
          <span style="margin-left:auto;font-size:12px" class="mut">POWERED BY RAIHAN EVERMORE</span>
        </div>
        <div class="story-stage">${s.svg}</div>
        <h3 style="margin:0 0 6px">${esc(s.title)}</h3>
        <p class="talktext" style="margin:0 0 10px;color:#cbd5e1">${lines(s.text)}</p>
        <div class="story-dots">${STORY.map((_, n) => `<i class="${n <= idx ? 'on' : ''}"></i>`).join('')}</div>
        <div class="row" style="justify-content:space-between;margin-top:10px">
          <div class="row">${voiceBtn()}<button data-replay><i class="fa-solid fa-rotate-right"></i></button></div>
          <div class="row">
            <button data-sskip>Lewati</button>
            <button class="pri" data-snext>${idx === STORY.length - 1 ? '<i class="fa-solid fa-play"></i> Mulai Main' : 'Lanjut <i class="fa-solid fa-arrow-right"></i>'}</button>
          </div>
        </div>
      </div>`;
      $('[data-sskip]', storyEl).onclick = () => closeStory(true);
      $('[data-snext]', storyEl).onclick = () => {
        if (idx < STORY.length - 1) { idx++; draw(); }
        else closeStory(true);
      };
      bindVoice(storyEl);
      speak(storyEl);
    };
    draw();
  }
  window.StoryIntro = { start: startStory };

  /* ---------- AI Pemantau Layar (Auto-Voice Kontekstual · Tombol Close 100% Berfungsi) ---------- */
  const TIPS = {
    'app:sql': 'Kamu membuka SQL Workbench. Baca instruksi di atas, tulis query SQL, lalu klik Jalankan.',
    'app:xampp': 'Ini XAMPP Control Panel. Pastikan Apache dan MySQL berjalan sebelum membuka phpMyAdmin.',
    'app:pma': 'Di phpMyAdmin kamu bisa melihat tabel, struktur kolom, menjalankan SQL, dan ekspor file database.',
    'app:herd': 'Laravel Herd siap digunakan. Kelola situs dot test, ganti versi PHP, atau jalankan perintah Artisan.',
    'app:youtube': 'YouTube terbuka. Cari tutorial database, Laravel, atau musik Lo-Fi untuk menemani kerja.',
    'app:browser': 'Browser Chrome siap dipakai untuk mencari referensi atau melihat pratinjau localhost.',
    'app:code': 'Ini VS Code Editor lengkap dengan File Explorer, Terminal bawaan, dan Live Preview.',
    'app:raie': 'Ini dompet RAIE milikmu untuk cek saldo, top up, transfer, QRIS, dan promo Follow IG.',
    'app:dane': 'Ini dompet RAIE milikmu untuk cek saldo, top up, transfer, QRIS, dan promo Follow IG.',
    'sql:err': 'Query barusan masih ada error. Coba cek kembali nama tabel, kolom, atau tanda bacanya.',
    'sql:ok': 'Mantap! Query berhasil dieksekusi. Periksa hasil tabelnya lalu klik Kirim Jawaban jika sesuai.',
    'need:hungry': 'Perutmu mulai lapar. Ambil makanan di meja camilan, dapur, atau kulkas supaya tetap fokus.',
    'need:tired': 'Energimu mulai rendah. Minum kopi hangat atau istirahat di tempat tidur dulu ya.',
    'visitor:in': 'Temanmu baru masuk ke kamar! Kamu bisa mengobrol teks, suara, atau minta diajarkan materi SQL.'
  };
  let lastTipAt = 0, seenTip = {}, monitorPill = null, monitorHide = null;
  function dismissMonitor() {
    clearTimeout(monitorHide);
    hush();
    if (monitorPill) monitorPill.hidden = true;
  }
  function aiObserve(key, customText, force) {
    if (!force && (P.autoVoice === false || P.mute || storyEl || card || teacher)) return;
    if (!force && typeof callState !== 'undefined' && callState) return;
    const msg = customText || TIPS[key];
    if (!msg) return;
    const now = Date.now();
    if (!force && (now - lastTipAt < 18000 || (seenTip[key] && now - seenTip[key] < 90000))) return;
    lastTipAt = now; seenTip[key] = now;
    if (!monitorPill) {
      monitorPill = el('<div id="aiMonitorPill" role="status" hidden></div>');
    }
    monitorPill.innerHTML = `<div style="width:40px;height:40px;flex:none">${FACE.replace('class="dini"', 'class="dini talk" style="width:40px;height:40px"')}</div>
      <div style="flex:1;min-width:0;font-size:12.5px">
        <b style="color:#38bdf8;font-size:11.5px;display:block"><i class="fa-solid fa-headset"></i> Kak Dini · Pemantau Layar</b>
        <div style="color:#e2e8f0;margin-top:2px">${esc(msg)}</div>
        <div class="row" style="margin-top:6px;gap:6px">
          <button data-moff style="min-height:24px;padding:2px 8px;font-size:11px"><i class="fa-solid fa-bell-slash"></i> Matikan</button>
          <button data-mx style="min-height:24px;padding:2px 8px;font-size:11px" class="pri">Tutup</button>
        </div>
      </div>
      <button data-mx aria-label="Tutup notifikasi" title="Tutup" style="min-height:26px;padding:2px 7px;font-size:12px"><i class="fa-solid fa-xmark"></i></button>`;
    monitorPill.hidden = false;
    $$('[data-mx]', monitorPill).forEach(b => b.onclick = dismissMonitor);
    $('[data-moff]', monitorPill).onclick = () => {
      P.autoVoice = false; save(); dismissMonitor();
      const av = $('[data-cam=autovoice]'); if (av) av.setAttribute('aria-pressed', 'false');
      toast('Kak Dini Pemantau Layar dimatikan (bisa dinyalakan lagi di Pengaturan / Taskbar).');
    };
    clearTimeout(monitorHide);
    monitorHide = setTimeout(dismissMonitor, 8500);
    if (tts && voiceOn && !P.mute && voiceVol() > 0.01) {
      try {
        speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(spoken(msg));
        u.lang = 'id-ID'; u.rate = 1.03; u.pitch = 1.12; u.volume = voiceVol();
        const v = window.pickVoice?.(); if (v) u.voice = v;
        speechSynthesis.speak(u);
      } catch {}
    }
  }
  addEventListener('dbalife-event', ev => { if (ev.detail?.key) aiObserve(ev.detail.key, ev.detail.text); });
  window.ScreenGuide = { observe: aiObserve, close: dismissMonitor };

  // Penjelasan untuk tugas yang sedang dikerjakan
  let teacher = null;
  function closeTeacher() { if (!teacher) return; hush(); teacher.remove(); teacher = null; }
  function explain() {
    const m = mission(); if (!m) return toast('Ambil dulu satu tugas di Email Tugas');
    closeTeacher(); if (card) stop();
    teacher = el('<div id="teacher" role="dialog" aria-label="Penjelasan Kak Dini"></div>');
    teacher.innerHTML = `<div class="who">${FACE}<div><b>Kak Dini</b><small>Penjelasan: ${esc(m.title)}</small></div><button data-x aria-label="Tutup"><i class="fa-solid fa-xmark"></i></button></div>
      <div class="talktext">${lines('Halo! Ayo kita pahami tugas ini. ' + (m.story || '') + ' \n Sekarang materinya. ' + (m.materi || 'Tugas ini belum punya materi.') + ' \n Coba kerjakan sendiri dulu ya. Kamu pasti bisa!')}</div>
      ${String(m.materi || '').split('```').filter((_, i) => i % 2).map(c => `<pre>${esc(c.trim())}</pre>`).join('')}
      <div class="row">${voiceBtn()}<button data-replay><i class="fa-solid fa-rotate-right"></i> Ulangi</button></div>`;
    $('[data-x]', teacher).onclick = closeTeacher;
    bindVoice(teacher); speak(teacher);
  }
  const addExplain = () => $$('[data-mi="send"]').forEach(b => {
    if (b.parentNode.querySelector('[data-explain]')) return;
    const x = document.createElement('button'); x.type = 'button'; x.dataset.explain = 1;
    x.innerHTML = '<i class="fa-solid fa-chalkboard-user"></i> Jelaskan';
    x.onclick = explain; b.before(x);
  });
  new MutationObserver(addExplain).observe($('#os'), { childList: true, subtree: true });
  addEventListener('pagehide', hush);
  document.addEventListener('visibilitychange', () => { if (document.hidden) hush(); });

  /* ---------- Tutorial: sorot satu hal, jelaskan, tunggu pemain ---------- */
  const STEPS = [
    { t: 'Selamat datang di DBA Simulator', d: 'Halo, aku Kak Dini! Kamu juga bisa menemuiku langsung di map 3D. Ikuti sorotan kuning ini sekitar 1 menit saja.' },
    { s: '#stick', t: 'Analog gerak & lari', d: 'Geser analog ini atau tekan WASD untuk bergerak bebas. Dorong penuh atau tekan tombol Lari untuk sprint!' },
    { s: '#actionHud', t: 'Tombol Aksi & POV Kamera', d: 'Gunakan tombol POV untuk ganti sudut kamera 3rd/1st Person, buka HP, atau tekan tombol biru saat dekat benda & Kak Dini!' },
    { s: '[data-room=laptop]', t: 'Mulai bekerja di Laptop', d: 'Tekan Laptop untuk membuka komputer kerjamu.', click: true },
    { s: '.dico[data-app=mail]', t: 'Kotak tugas klien', d: 'Semua proyek masuk lewat Email Tugas. Buka sekarang.', click: true },
    { s: '.win [data-m]', t: 'Ambil tugas pertama', d: 'Tekan Kerjakan pada tugas paling atas.', click: true },
    { s: '.win textarea[aria-label="Editor SQL"]', t: 'Tulis SQL di sini', d: 'Baca instruksi di atas editor. Contoh: SELECT * FROM produk;' },
    { s: '.win [data-run]', t: 'Jalankan query', d: 'Tekan Jalankan untuk melihat hasil query.', click: true },
    { s: '.win [data-mi=send]', t: 'Kirim jawaban', d: 'Kalau hasilnya sudah sesuai, kirim untuk mendapat XP dan saldo RAIE.', click: true },
    { t: 'Siap Eksplorasi!', d: 'Ikuti alur Misi Eksplorasi di pojok kiri atas, cek medsos di HP, atau buka VS Code & Materi Lengkap. Selamat bermain!' }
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
    card.innerHTML = `<div class="who">${FACE}<div><small>Kak Dini · Langkah ${i + 1} dari ${STEPS.length}</small><b>${s.t}</b></div></div><p>${lines(s.d)}</p><div class="row">${voiceBtn()}<button data-replay aria-label="Ulangi suara"><i class="fa-solid fa-rotate-right"></i></button></div><div class="row"><button data-skip>Lewati tutorial</button><button class="pri" data-next>${i === STEPS.length - 1 ? 'Selesai' : s.click ? 'Lewati langkah' : 'Lanjut'}</button></div>`;
    $('[data-skip]', card).onclick = stop;
    $('[data-next]', card).onclick = () => show(i + 1);
    card._done = () => window.TutDemo?.run(n, s);
    window.TutDemo?.step(n, s, card);
    bindVoice(card); speak(card);
    place();
  }
  function stop() { window.TutDemo?.stop(); hush(); clearInterval(timer); ring?.remove(); card?.remove(); ring = card = null; i = -1; P.tut = 1; save(); }
  addEventListener('click', e => {
    const s = STEPS[i];
    if (!s?.click || advancing || !e.target.closest?.(s.s)) return;
    advancing = true; const n = i; setTimeout(() => { if (i === n) show(n + 1); }, 350);
  }, true);
  window.Tutorial = {
    start() {
      if (ring) stop();
      closeTeacher();
      if ($('#os').style.display === 'block') showOS(false);
      ring = el('<div id="tutRing"></div>'); card = el('<div id="tutCard" role="dialog" aria-label="Tutorial"></div>');
      show(0); timer = setInterval(place, 250);
    },
    step: () => i
  };

  // Mulai Story Intro -> lalu Tutorial otomatis untuk pemain baru setelah loading screen selesai
  let waited3d = 0;
  function tryStart() {
    if (typeof engine === 'undefined' || !engine || !$('#modal').hidden) return boot2();
    const sp = $('#bootSplash');
    if (sp && !sp.classList.contains('done')) return boot2();
    if ($('#os').style.display === 'block' || Object.keys(P.done).length) return;
    if (!P.storySeen) {
      if (!Room3D.isActive() && waited3d++ < 8) return boot2();       // tunggu kamar 3D siap
      window.StoryIntro.start(() => { if (!P.tut) Tutorial.start(); });
    }
    else if (!P.tut) Tutorial.start();
  }
  const boot2 = () => setTimeout(tryStart, 900);
  boot2();
})();
