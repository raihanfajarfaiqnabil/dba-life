/* ---------- Cerita sinematik di kamar 3D, suara & efek, dan tutorial yang bisa bermain sendiri ----------
   Skill acuan: build-game-audio-feedback (audio dibuka lewat ketukan, hormati volume, selalu ada teks). */
const Cinema = (() => {
  /* ----- Suara ----- */
  const sfxVol = () => P.mute ? 0 : (P.vol?.sfx ?? 1);
  const ctx = () => { ac ||= new AudioContext(); ac.resume(); return ac; };
  function tone(freq, dur, { at = 0, type = 'sine', gain = .07, to } = {}) {
    if (!sfxVol()) return;
    try {
      const a = ctx(), t = a.currentTime + at, o = a.createOscillator(), g = a.createGain();
      o.type = type; o.frequency.setValueAtTime(freq, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(.0002, gain * sfxVol()), t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
      o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + .02);
    } catch {}
  }
  function noise(dur, { at = 0, freq = 900, gain = .08 } = {}) {
    if (!sfxVol()) return;
    try {
      const a = ctx(), buf = a.createBuffer(1, Math.ceil(a.sampleRate * dur), a.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / d.length);
      const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
      s.buffer = buf; f.type = 'bandpass'; f.frequency.value = freq; g.gain.value = gain * sfxVol();
      s.connect(f).connect(g).connect(a.destination); s.start(a.currentTime + at);
    } catch {}
  }
  const SFX = {
    whoosh: () => noise(.7, { freq: 500, gain: .12 }),
    traffic: () => { noise(2.4, { freq: 220, gain: .25 }); tone(392, .25, { at: .5, type: 'square', gain: .025 }); tone(392, .4, { at: .85, type: 'square', gain: .025 }); },
    alarm: () => [0, .22, .44, .9, 1.12, 1.34].forEach(at => tone(1320, .14, { at, type: 'square', gain: .035 })),
    pour: () => { noise(1.2, { freq: 1800, gain: .1 }); tone(300, 1.1, { to: 620, gain: .025 }); },
    mail: () => { tone(880, .18); tone(1318, .35, { at: .13 }); },
    keys: () => { for (let i = 0; i < 14; i++) noise(.035, { at: i * .09 + Math.random() * .04, freq: 2600, gain: .16 }); },
    good: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, .3, { at: i * .09 })),
    bad: () => tone(220, .35, { type: 'sawtooth', gain: .04, to: 140 }),
    tap: () => tone(660, .08, { to: 990, gain: .05 })
  };

  // Pilih suara Indonesia paling alami yang ada di perangkat
  function pickVoice() {
    const list = speechSynthesis.getVoices().filter(v => /^(id|in)([-_]|$)/i.test(v.lang));
    return list.find(v => /natural|neural|online|google|premium|enhanced/i.test(v.name)) || list[0] || null;
  }
  window.pickVoice = pickVoice;
  const hasTts = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
  const spoken = x => x.replace(/\bSQL\b/g, 'es ki el').replace(/\bDBA\b/g, 'de be a').replace(/\bWHERE\b/g, 'wér').replace(/\bWiFi\b/gi, 'wai fai');

  /* ----- Adegan ----- */
  const SCENES = [
    { tag: 'Dulu', cam: [[1.2, 4.2, 4.6], [-.8, 2.6, 3.6], [-3.2, .7, 1.65]], act: () => Room3D.setState('sleep'), sfx: 'traffic',
      say: ['Dulu, setiap pagi kamu berdesakan di jalan demi sampai ke kantor.', 'Berangkat gelap, pulang gelap. Sampai suatu hari kamu bilang: cukup.'] },
    { tag: 'Hari pertama', cam: [[-1.6, 2.2, 1.6], [-.6, 2, .6], [-2.4, 1.9, -3.4]], sfx: 'alarm',
      say: ['Pagi ini berbeda. Tidak ada macet. Kantormu sekarang adalah kamar ini.'], tap: 'Matikan alarm & bangun', after: () => Room3D.setState('walk', { x: -1.9, z: .2 }) },
    { tag: 'Modal pertama', cam: [[2.4, 3, 2.6], [3.3, 2.2, 1.1], [5.2, 1.1, -.65]], act: () => Room3D.perform('coffee'), sfx: 'pour',
      say: ['Modalmu sederhana: satu laptop, WiFi rumah, dan secangkir kopi.'] },
    { tag: 'Alasanmu', cam: [[3.2, 2.8, 2.4], [1.9, 2.1, .9], [.25, 1.3, -1.6]], act: () => Room3D.perform('laptop'), sfx: 'whoosh',
      say: ['Sambil berjalan ke meja, coba jujur. Kenapa kamu memilih jalan ini?'],
      ask: [['Waktu untuk keluarga', 'Alasan yang hangat. Kerja rapi membuat waktumu bersama mereka lebih tenang.', true],
        ['Penghasilan lebih besar', 'Bisa dikejar. Klien membayar mahal untuk orang yang datanya tidak pernah hilang.', true],
        ['Bebas belajar apa saja', 'Cocok. Seorang DBA memang tidak pernah berhenti belajar.', true]], remember: 'motive' },
    { tag: 'Klien pertama', cam: [[2.2, 2.4, .6], [1.35, 2, -.35], [.25, 1.2, -2.5]], act: () => Room3D.setState('type'), sfx: 'mail',
      say: ['Ting! Email pertama masuk. Sebuah toko minta data pelanggannya dirapikan.'], tap: 'Buka email', after: () => SFX.keys() },
    { tag: 'Keputusanmu', cam: [[1.35, 2, -.35], [-.9, 1.9, -.2], [.25, 1.3, -2.3]],
      say: ['Klien menulis: hapus semua data lama, sekarang juga. Apa langkah pertamamu?'],
      ask: [['Backup dulu', 'Tepat! Backup dulu, cek dengan SELECT, baru hapus. Itu kebiasaan DBA sejati.', true],
        ['Langsung DELETE', 'Hati-hati. Kalau salah, data tidak bisa kembali. Selalu backup dulu.', false],
        ['Tebak tabelnya', 'Jangan pernah menebak di database. Backup dulu, lalu periksa isinya.', false]] },
    { tag: 'Perjalananmu', cam: [[4, 4, 4.2], [6.6, 5.6, 6.8], [.6, .8, 0]], act: () => Room3D.setState('dance'), sfx: 'good',
      say: ['Dari magang sampai Database Architect, semuanya dimulai di sini.', 'Aku Kak Dini. Yuk, kutunjukkan caranya.'] }
  ];

  let box = null, idx = 0, run = 0, timer = null, typer = null, paused = false, done = null, voiceOn = store.get('dbsim_voice', true), pad = null;
  const stopAll = () => { run++; clearTimeout(timer); clearInterval(typer); if (hasTts) speechSynthesis.cancel(); };

  function music(on) {
    pad?.forEach(o => { try { o.stop(); } catch {} }); pad = null;
    const v = P.mute ? 0 : (P.vol?.music ?? 1);
    if (!on || !v) return;
    try {
      const a = ctx(), g = a.createGain(); g.gain.value = .012 * v; g.connect(a.destination);
      pad = [130.8, 196, 261.6, 329.6].map(f => { const o = a.createOscillator(); o.type = 'sine'; o.frequency.value = f + Math.random(); o.connect(g); o.start(); return o; });
    } catch {}
  }

  // Bacakan satu kalimat sambil teksnya muncul bertahap, lalu panggil next
  function line(text, next) {
    const my = run, out = $('.cine-text', box);
    let n = 0, typed = false, voiced = false;
    const finish = () => { if (my === run && typed && voiced) { clearTimeout(timer); timer = setTimeout(next, 650); } };
    clearInterval(typer);
    typer = setInterval(() => { n += 2; out.textContent = text.slice(0, n); if (n >= text.length) { clearInterval(typer); typed = true; finish(); } }, 45);
    const end = () => { if (my !== run || voiced) return; voiced = true; finish(); };
    if (hasTts && voiceOn && !P.mute && (P.vol?.voice ?? 1) > .01) {
      const u = new SpeechSynthesisUtterance(spoken(text));
      u.lang = 'id-ID'; u.pitch = 1.08; u.rate = 1; u.volume = Math.min(1, P.vol?.voice ?? 1);
      const v = pickVoice(); if (v) u.voice = v;
      u.onend = u.onerror = end; speechSynthesis.speak(u);
      setTimeout(end, 2500 + text.length * 110);          // cadangan bila browser tidak memberi tanda selesai
    } else setTimeout(end, 900 + text.length * 40);
  }
  const lines = (list, then, i = 0) => i >= list.length ? then() : line(list[i], () => lines(list, then, i + 1));

  function scene(i) {
    stopAll(); idx = i; paused = false;
    const s = SCENES[i];
    if (!s) return finish();
    const [from, to, look] = s.cam;
    $('.cine-tag', box).textContent = s.tag;
    $('.cine-choices', box).innerHTML = '';
    $('[data-pause]', box).innerHTML = '<i class="fa-solid fa-pause"></i>';
    $$('.cine-bar i', box).forEach((d, n) => d.classList.toggle('on', n <= i));
    Room3D.cine({ pos: from, look, cut: true });
    const my = run;
    requestAnimationFrame(() => my === run && Room3D.cine({ pos: to, look }));
    box.classList.remove('flash'); void box.offsetWidth; box.classList.add('flash');
    s.act?.(); if (s.sfx) SFX[s.sfx](); else SFX.whoosh();
    lines(s.say, () => {
      if (s.ask) return choices(s.ask.map(([label, reply, good]) => [label, () => {
        if (s.remember) { P[s.remember] = label; save(); }
        good ? SFX.good() : SFX.bad(); $('.cine-choices', box).innerHTML = ''; stopAll(); line(reply, () => scene(i + 1));
      }]));
      if (s.tap) return choices([[s.tap, () => { SFX.tap(); s.after?.(); $('.cine-choices', box).innerHTML = ''; stopAll(); timer = setTimeout(() => scene(i + 1), 900); }]]);
      scene(i + 1);
    });
  }
  function choices(list) {
    const c = $('.cine-choices', box);
    c.innerHTML = list.map(([t], n) => `<button class="${list.length === 1 ? 'pri pulse' : ''}" data-c="${n}">${esc(t)}</button>`).join('');
    $$('[data-c]', c).forEach(b => b.onclick = () => list[+b.dataset.c][1]());
  }

  function finish() {
    stopAll(); music(false);
    box?.remove(); box = null;
    document.body.classList.remove('cine-on');
    Room3D.cine(null); Room3D.setState('sit');
    P.storySeen = 1; save();
    const cb = done; done = null; cb?.();
  }

  function play(cb) {
    box?.remove(); done = cb; stopAll();
    if (World3D.isActive()) World3D.exit();
    if ($('#os').style.display === 'block') showOS(false);
    $('#modal').hidden = true;
    box = document.createElement('div'); box.id = 'storyOverlay'; box.className = 'cine';
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Cerita pembuka');
    box.innerHTML = `<div class="cine-top"><span class="cine-tag"></span><div class="cine-bar">${SCENES.map(() => '<i></i>').join('')}</div>
        <button data-pause aria-label="Jeda"><i class="fa-solid fa-pause"></i></button><button data-mute aria-label="Suara"></button><button data-skip>Lewati</button></div>
      <div class="cine-bottom"><p class="cine-text" aria-live="polite"></p><div class="cine-choices"></div></div>
      <div class="cine-start"><h2>DBA LIFE</h2><p>Sebuah cerita pendek di kamarmu. Nyalakan suara perangkat.</p><button class="pri pulse" data-go><i class="fa-solid fa-play"></i> Ketuk untuk mulai</button></div>`;
    document.body.append(box); document.body.classList.add('cine-on');
    Room3D.cine({ pos: [4.5, 4.6, 6], look: [0, .9, -.4], cut: true });
    const muteBtn = $('[data-mute]', box);
    const drawMute = () => muteBtn.innerHTML = `<i class="fa-solid ${voiceOn ? 'fa-volume-high' : 'fa-volume-xmark'}"></i>`;
    drawMute();
    muteBtn.onclick = () => { voiceOn = !voiceOn; store.set('dbsim_voice', voiceOn); drawMute(); if (!$('.cine-start', box)) scene(idx); };
    $('[data-skip]', box).onclick = finish;
    $('[data-pause]', box).onclick = e => {
      if ($('.cine-start', box)) return;
      if (paused) return scene(idx);
      stopAll(); paused = true; e.currentTarget.innerHTML = '<i class="fa-solid fa-play"></i>';
    };
    $('[data-go]', box).onclick = () => { $('.cine-start', box).remove(); ctx(); music(true); scene(0); };
  }

  // Ganti cerita lama dengan versi sinematik bila kamar 3D tersedia
  const flat = window.StoryIntro?.start;
  window.StoryIntro = { start: cb => Room3D.isActive() ? play(cb) : flat?.(cb) };

  /* ----- Tutorial yang bermain sendiri ----- */
  const Demo = (() => {
    let auto = false, token = 0, watcher = null, hand = null;
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    const find = sel => sel && [...$$(sel)].find(n => n.getClientRects().length);
    const clear = () => { token++; clearInterval(watcher); hand?.remove(); hand = null; Room3D.stick(0, 0); };
    async function point(el, my) {
      if (!el) return;
      if (!hand) { hand = document.createElement('div'); hand.id = 'demoHand'; hand.innerHTML = '<i class="fa-solid fa-hand-pointer"></i>'; document.body.append(hand); hand.style.cssText = `left:${innerWidth / 2}px;top:${innerHeight / 2}px`; await sleep(50); }
      const r = el.getBoundingClientRect();
      if (my !== token || !hand) return;
      hand.style.left = r.left + r.width / 2 + 'px'; hand.style.top = r.top + Math.min(r.height / 2, 40) + 'px';
      await sleep(850);
    }
    const next = () => $('#tutCard [data-next]')?.click();
    // dipanggil setelah Kak Dini selesai bicara di satu langkah
    async function run(n, step) {
      if (!auto || Tutorial.step() !== n) return;
      const my = token, alive = () => auto && my === token && Tutorial.step() === n;
      const el = find(step.s);
      await point(el, my); if (!alive()) return;
      if (step.s === '#stick') { for (const [x, y] of [[0, -1], [1, 0], [0, 1]]) { Room3D.stick(x, y); await sleep(700); if (!alive()) return Room3D.stick(0, 0); } Room3D.stick(0, 0); return next(); }
      if (step.s?.includes('textarea') && el) {
        const sql = 'SELECT * FROM produk;'; el.value = '';
        for (const ch of sql) { if (!alive()) return; el.value += ch; el.dispatchEvent(new Event('input', { bubbles: true })); SFX.keys && noise(.03, { freq: 2600, gain: .12 }); await sleep(90); }
        await sleep(500); return alive() && next();
      }
      if (step.s?.includes('mi=send')) { auto = false; const p = $('#tutCard p'); if (p) p.textContent = 'Nah, sekarang giliranmu. Tekan Kirim jawaban sendiri untuk gaji pertamamu!'; clear(); return; }
      if (step.click && el) { hand?.classList.add('tap'); SFX.tap(); await sleep(250); hand?.classList.remove('tap'); if (alive()) el.click(); return; }
      await sleep(900); if (alive()) next();
    }
    // dipanggil setiap langkah digambar: tombol putar otomatis dan deteksi aksi pemain
    function step(n, s, card) {
      clear();
      const b = document.createElement('button'); b.type = 'button'; b.dataset.auto = 1;
      const draw = () => b.innerHTML = auto ? '<i class="fa-solid fa-pause"></i> Hentikan otomatis' : '<i class="fa-solid fa-play"></i> Putar otomatis';
      draw(); card.querySelector('.row')?.prepend(b);
      b.onclick = () => { auto = !auto; draw(); clear(); if (auto) run(n, s); };
      const my = token, start = Room3D.position?.();
      const praise = () => { clearInterval(watcher); SFX.good(); toast('Bagus, kamu sudah bisa!'); setTimeout(() => { if (my === token && Tutorial.step() === n) next(); }, 700); };
      watcher = setInterval(() => {
        if (auto || Tutorial.step() !== n) return;
        if (s.s === '#stick') { const p = Room3D.position?.(); if (p && start && Math.hypot(p.x - start.x, p.z - start.z) > .8) praise(); }
        if (s.s?.includes('textarea')) { const t = find(s.s); if (t && /select[\s\S]+from\s+\w+/i.test(t.value)) praise(); }
      }, 300);
      SFX.tap();
    }
    return { run, step, stop: () => { auto = false; clear(); } };
  })();
  window.TutDemo = Demo;
  return { play, SFX, scenes: SCENES, next: () => scene(idx + 1) };
})();
window.Cinema = Cinema;
