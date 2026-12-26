/* ---------- Film pembuka layar penuh, suara & efek, dan tutorial yang bisa bermain sendiri ----------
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
    tap: () => tone(660, .08, { to: 990, gain: .05 }),
    crowd: () => { for (let i = 0; i < 26; i++) noise(.22, { at: i * .12 + Math.random() * .1, freq: 300 + Math.random() * 500, gain: .09 }); },
    thunder: () => { noise(.3, { freq: 2400, gain: .3 }); noise(2.6, { at: .15, freq: 110, gain: .9 }); },
    steps: () => { for (let i = 0; i < 10; i++) noise(.08, { at: i * .42, freq: 420, gain: .2 }); },
    coins: () => [988, 1319, 1568, 2093, 2637].forEach((f, i) => tone(f, .25, { at: 1.9 + i * .08, type: 'triangle', gain: .05 }))
  };

  // Pilih suara Indonesia paling alami yang ada di perangkat
  function pickVoice() {
    const list = speechSynthesis.getVoices().filter(v => /^(id|in)([-_]|$)/i.test(v.lang));
    return list.find(v => /natural|neural|online|google|premium|enhanced/i.test(v.name)) || list[0] || null;
  }
  window.pickVoice = pickVoice;
  const hasTts = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
  const spoken = x => x.replace(/\bSQL\b/g, 'es ki el').replace(/\bDBA\b/g, 'de be a').replace(/\bWHERE\b/g, 'wér').replace(/\bWiFi\b/gi, 'wai fai');

  /* ----- Film pembuka: animasi 2D layar penuh di canvas ----- */
  let cv, g, W = 0, H = 0, S = 1, box = null, idx = 0, run = 0, timer = null, typer = null, raf = 0, paused = false, done = null, pad = null;
  let voiceOn = store.get('dbsim_voice', true), sceneStart = 0, talker = '', talking = false, mood = null;
  const clamp = v => Math.max(0, Math.min(1, v)), ease = v => (v = clamp(v), v * v * (3 - 2 * v));

  /* alat gambar */
  const R = (x, y, w, h, c, r = 0) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
  const C = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  const E = (x, y, rx, ry, c, a = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, 7); g.fill(); };
  const L = (pts, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(...pts[0]); pts.slice(1).forEach(p => g.lineTo(...p)); g.stroke(); };
  const T = (s, x, y, size, c, weight = 700) => { g.fillStyle = c; g.font = `${weight} ${size}px Inter,system-ui,sans-serif`; g.textAlign = 'center'; g.fillText(s, x, y); };
  const sky = (a, b) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, a); gr.addColorStop(1, b); g.fillStyle = gr; g.fillRect(0, 0, W, H); };
  const glow = (x, y, r, c) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, c); gr.addColorStop(1, c.slice(0, 7) + '00'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); };
  const rain = (t, n = 90) => { for (let i = 0; i < n; i++) { const x = (i * 137 + t * 90) % W, y = (i * 263 + t * 900) % H; L([[x, y], [x - 5, y + 18]], '#bfdbfe55', 1.6); } };
  // gedung berlapis yang bergeser (parallax); koordinat layar penuh
  function city(t, base, color, lit, speed, h0, seed) {
    const step = 92 * S;
    for (let i = -1; i < W / step + 2; i++) {
      const n = i + Math.floor(t * speed / step), x = i * step - (t * speed % step), h = (h0 + ((n * 53 + seed) % 7 + 7) % 7 * 26) * S;
      R(x, base - h, step - 10 * S, h, color, 6 * S);
      for (let r = 0; r < Math.floor(h / (30 * S)) - 1; r++) for (let k = 0; k < 3; k++)
        if (((n * 7 + r * 3 + k * 5) % 4 + 4) % 4 === 0) R(x + (12 + k * 22) * S, base - h + (14 + r * 30) * S, 9 * S, 13 * S, lit, 2);
    }
  }
  // Karakter halus: y = telapak kaki
  // Sprite karakter realistis (dirender dari model 3D game): baris = orang, kolom = gerakan
  const sprites = new Image(); sprites.src = 'assets/chars/story.webp';
  const CAST = ['hero', 'rina', 'sinta', 'bima', 'pak', 'ayu', 'siswa', 'siswi', 'ojol'];
  // pejalan kaki yang lalu-lalang
  const crowd = (t, y, list, speed = 45, size = .85) => list.forEach((who, i) => {
    const dir = i % 2 ? -1 : 1, x = ((i * 190 + t * speed * (1 + i % 3 * .2)) % 700) - 100;
    person(dir > 0 ? x : 500 - x, y + i % 2 * 14, size, { t, who, walk: true, flip: dir < 0, seed: i });
  });
  function person(x, y, s, o = {}) {
    if (sprites.complete && sprites.naturalWidth) {
      const t = (o.t || 0) + (o.seed || 0), row = CAST.indexOf(o.who || (o.female ? 'sinta' : 'hero'));
      const col = o.walk ? 1 : o.sit ? 2 : o.arms === 'up' || o.arms === 'hang' ? 3 : 0;
      g.save(); g.translate(x, y); g.scale(s * (o.flip ? -1 : 1), s);
      E(0, 2, 44, 8, '#00000044');
      const bob = o.walk ? Math.abs(Math.sin(t * 6)) * 5 : Math.sin(t * 2.2) * 1.4;
      g.rotate(o.talk ? Math.sin(t * 7) * .012 : Math.sin(t * 1.3) * .006);
      g.drawImage(sprites, col * 150, Math.max(0, row) * 210, 150, 210, -99.5, -266 - bob, 199, 279);
      if (o.mood === 'shock') T('!', 34, -250 - bob, 40, '#fde047', 900);
      g.restore(); return;
    }
    const t = o.t || 0, skin = o.skin || '#f1c29a', shirt = o.shirt || '#0ea5e9', hair = o.hair || '#2b1a12', pants = o.pants || '#334155';
    g.save(); g.translate(x, y); g.scale(s * (o.flip ? -1 : 1), s);
    const walk = o.walk ? Math.sin(t * 6) : 0, breathe = Math.sin(t * 2.2) * 1.6, sit = o.sit;
    E(0, 4, 56, 9, '#00000033');
    if (sit) { L([[-16, -74], [34, -70], [36, -6]], pants, 24); L([[10, -74], [54, -68], [58, -6]], pants, 24); E(46, -4, 20, 9, '#e2e8f0'); E(68, -4, 20, 9, '#e2e8f0'); }
    else for (const d of [-1, 1]) { const fx = d * 15 + walk * d * 26; L([[d * 13, -84], [fx, -6]], pants, 24); E(fx + 6, -4, 20, 9, '#e2e8f0'); }
    const top = -172 + breathe;
    g.translate(0, sit ? 8 : 0);
    if (o.female) { g.fillStyle = hair; g.beginPath(); g.ellipse(0, top - 28, 47, 62, 0, 0, 7); g.fill(); }
    g.fillStyle = shirt; g.beginPath(); g.moveTo(-34, -78); g.quadraticCurveTo(-46, top + 20, -18, top + 8); g.quadraticCurveTo(0, top, 18, top + 8); g.quadraticCurveTo(46, top + 20, 34, -78); g.quadraticCurveTo(0, -66, -34, -78); g.fill();
    const hands = { down: [[-42, -92], [42, -92]], type: [[34, -104 + Math.sin(t * 22) * 4], [70, -104 - Math.sin(t * 22) * 4]], up: [[-78, -225 - Math.sin(t * 7) * 6], [78, -225 + Math.sin(t * 7) * 6]],
      cup: [[-40, -90], [30, -168 + Math.max(0, Math.sin(t * 1.6)) * 16]], head: [[-30, -212], [30, -212]], talk: [[-44, -96], [58, -142 + Math.sin(t * 5) * 14]], hang: [[-20, -250], [40, -92]] }[o.arms || 'down'];
    hands.forEach(([hx, hy], i) => { const sx = i ? 30 : -30, ex = (sx + hx) / 2 + (i ? 14 : -14), ey = (top + 24 + hy) / 2 + 14; L([[sx, top + 22], [ex, ey]], shirt, 19); L([[ex, ey], [hx, hy]], skin, 15); C(hx, hy, 10, skin); });
    if (o.arms === 'cup') { const [cx, cy] = hands[1]; R(cx - 11, cy - 16, 22, 25, '#fff', 5); L([[cx - 3, cy - 24], [cx + 3, cy - 36]], '#ffffff88', 3); }
    const hy = top - 30 + (o.mood === 'tired' || o.mood === 'sad' ? 7 : 0);
    R(-9, hy + 24, 18, 16, skin, 6); E(0, hy, 36, 39, skin); E(-36, hy + 4, 6, 9, skin); E(36, hy + 4, 6, 9, skin);
    g.fillStyle = hair; g.beginPath(); g.moveTo(-39, hy + 4); g.bezierCurveTo(-46, hy - 56, 46, hy - 58, 39, hy + 4); g.bezierCurveTo(30, hy - 14, 24, hy - 22, 14, hy - 26); g.bezierCurveTo(-2, hy - 10, -22, hy - 8, -39, hy + 4); g.fill();
    const blink = (t + (o.seed || 0)) % 3.6 < .13;
    for (const ex of [-13, 13]) {
      if (blink) L([[ex - 5, hy + 2], [ex + 5, hy + 2]], '#1f2937', 2.5); else { E(ex, hy + 2, 4.2, o.mood === 'shock' ? 7 : o.mood === 'tired' ? 2.6 : 5.2, '#1f2937'); C(ex + 1.4, hy, 1.3, '#fff'); }
      const b = o.mood === 'sad' || o.mood === 'shock' ? (ex < 0 ? -4 : 4) : 0; L([[ex - 7, hy - 9 + b], [ex + 7, hy - 9 - b]], hair, 3);
    }
    if (o.talk) E(0, hy + 19, 7, 2 + Math.abs(Math.sin(t * 13)) * 6, '#9f1239');
    else if (o.mood === 'shock') E(0, hy + 20, 6, 8, '#9f1239');
    else { g.strokeStyle = '#9f1239'; g.lineWidth = 3; g.beginPath(); if (o.mood === 'happy') g.arc(0, hy + 12, 11, .3, 2.84); else if (o.mood === 'sad' || o.mood === 'tired') g.arc(0, hy + 27, 10, 3.7, 5.7); else { g.moveTo(-7, hy + 20); g.lineTo(7, hy + 20); } g.stroke(); }
    if (o.mood === 'happy') { E(-22, hy + 14, 7, 4, '#fb718555'); E(22, hy + 14, 7, 4, '#fb718555'); }
    g.restore();
  }
  // Panggung: kotak 500x760 di tengah layar, lantai di y=640
  const stage = fn => { g.save(); g.translate(W / 2 - 250 * S, H * .46 - 390 * S); g.scale(S, S); fn(); g.restore(); };
  const floorY = () => H * .46 + 250 * S;
  const laptop = (x, y, screen = '#38bdf8') => { R(x - 52, y - 66, 104, 66, '#64748b', 8); R(x - 45, y - 59, 90, 52, screen, 4); R(x - 64, y, 128, 9, '#cbd5e1', 4); };
  const desk = (x = 300) => { R(x - 150, 540, 300, 16, '#a16207', 6); R(x - 132, 556, 12, 86, '#475569'); R(x + 122, 556, 12, 86, '#475569'); };
  function room(t, dawn) {
    sky(dawn ? '#1e3a5f' : '#0b1224', dawn ? '#334155' : '#111827');
    R(0, floorY(), W, H - floorY(), '#3f2a1d');
    stage(() => {
      R(20, 130, 200, 210, '#e2e8f0', 12);
      const gr = g.createLinearGradient(0, 140, 0, 330); gr.addColorStop(0, dawn ? '#fb923c' : '#0f172a'); gr.addColorStop(1, dawn ? '#fde68a' : '#1e1b4b'); R(30, 140, 180, 190, gr, 6);
      if (dawn) C(120, 320 - ease(t / 8) * 90, 34, '#fef9c3'); else for (let i = 0; i < 12; i++) C(40 + i * 47 % 160, 150 + i * 29 % 90, 1.6, '#fff');
      L([[120, 140], [120, 330]], '#e2e8f0', 6); R(300, 180, 150, 10, '#8b5e3c', 4); [['#f87171', 0], ['#38bdf8', 22], ['#fbbf24', 44], ['#34d399', 66]].forEach(([c, d]) => R(310 + d, 130, 18, 50, c, 3));
    });
    if (dawn) glow(W / 2 - 130 * S, H * .46 - 150 * S, 320 * S, '#fbbf2433');
  }

  /* ----- Alur cerita ----- */
  const RINA = 'Bu Rina', NAR = 'Narator', IBU = 'Ibu';
  // lembar gambar semua karakter pilihan (7 kolom x 3 baris)
  const castImg = new Image(); castImg.src = 'assets/chars/cast.webp';
  const NAMA = ['Fafa', 'Arka', 'Fuli', 'Feye', 'Citra', 'Yuki', 'Mei Lin', 'Hana', 'Sinta', 'Ayu', 'Nisa', 'Raka', 'Bima', 'Dimas', 'Raihan', 'Kairo', 'Arsa', 'Genta', 'Sekar', 'Nara', 'Mika'];
  // pesan masuk ala ponsel
  const bubble = (t, at, y, from, text) => { const k = ease((t - at) * 2.5); if (!k) return; g.globalAlpha = k; R(70, y + (1 - k) * 30, 360, 66, '#f8fafc', 16); g.textAlign = 'left'; g.fillStyle = '#0f766e'; g.font = '800 15px Inter,system-ui'; g.fillText(from, 90, y + 27 + (1 - k) * 30); g.fillStyle = '#0f172a'; g.font = '500 16px Inter,system-ui'; g.fillText(text, 90, y + 50 + (1 - k) * 30); g.textAlign = 'center'; g.globalAlpha = 1; };
  const SCENES = [
    { chap: 'Bab 1 · 04.40', sfx: 'alarm', say: [[NAR, 'Pukul empat lewat empat puluh. Kamu mematikan alarm cepat-cepat supaya Ibu tidak terbangun.'], [IBU, 'Nak, sarapan dulu. Tidak sempat lagi, ya? Ya sudah, hati-hati di jalan.']],
      draw(t) { room(t, false); stage(() => { R(290, 420, 160, 74, '#020617', 14); T(Math.sin(t * 6) > -.6 ? '04:40' : '', 370, 473, 44, '#f87171', 800); desk(300); person(150, 650, 1.15, { t, mood: 'tired' }); bubble(t, 3.2, 150, 'Ibu', 'Sarapan dulu, Nak.'); }); } },
    { chap: 'Bab 2 · Tiga jam di jalan', sfx: 'traffic', say: [[NAR, 'Hujan. Bus penuh. Tiga jam pergi, tiga jam pulang, untuk pekerjaan yang tidak pernah kamu pilih.'], [NAR, 'Di kaca jendela ada wajah lelah yang hampir tidak kamu kenali. Itu wajahmu.']],
      draw(t) { sky('#0f172a', '#475569'); city(t, floorY() - 40 * S, '#1e293b', '#fde68a88', 30, 150, 1); city(t, floorY(), '#111827', '#fbbf24', 80, 90, 4); R(0, floorY(), W, H, '#0b1020');
        stage(() => { const b = Math.sin(t * 9) * 3; g.translate(0, b);
          R(10, 290, 480, 330, '#eab308', 46); R(36, 320, 428, 180, '#1e3a5f', 24);
          [[100, 'pak', 1], [165, 'siswi', 4], [395, 'ayu', 2], [318, 'bima', 3], [448, 'siswa', 5]].forEach(([x, who, seed]) => person(x, 612, .8, { t, who, seed, arms: seed % 2 ? 'hang' : 'down' }));
          g.save(); g.beginPath(); g.rect(36, 250, 428, 250); g.clip(); person(212, 590, .95, { t, arms: 'hang', mood: 'tired' }); g.restore();
          R(10, 500, 480, 120, '#eab308', 30); R(40, 540, 420, 14, '#92400e', 7);
          for (const x of [110, 390]) { C(x, 626, 42, '#020617'); C(x, 626, 17, '#94a3b8'); L([[x, 626], [x + Math.cos(t * 9) * 16, 626 + Math.sin(t * 9) * 16]], '#334155', 5); } });
        stage(() => crowd(t, 724, ['ojol', 'siswi', 'ayu', 'siswa'], 38, .9)); rain(t); } },
    { chap: 'Bab 3 · Sebelas malam', sfx: 'mail', say: [[NAR, 'Pukul sebelas malam kamu masih di kantor. Pesan atasan masuk terus.'], [IBU, 'Sayurnya sudah Ibu hangatkan dua kali. Tidak apa-apa, Ibu tunggu.'], [NAR, 'Kamu membaca pesan itu lama sekali. Besoknya, Ibu tertidur di meja makan, masih menunggu.']],
      draw(t) { sky('#020617', '#172033'); city(t, floorY() - 30 * S, '#0f172a', '#38bdf855', 6, 190, 2); R(0, floorY(), W, H, '#0a0f1c');
        stage(() => { desk(290); person(175, 650, 1.15, { t, sit: true, arms: t > 4 ? 'head' : 'type', mood: t > 4 ? 'sad' : 'tired' }); laptop(330, 532, '#7dd3fc'); glow(300, 480, 160, '#38bdf833');
          ['Revisi lagi ya', 'Sekarang bisa?', 'URGENT!!'].forEach((m, i) => bubble(t, .6 + i * .7, 80 + i * 74, 'Atasan', m)); bubble(t, 4.2, 310, 'Ibu', 'Ibu tunggu, ya.'); }); } },
    { chap: 'Bab 4 · Keputusan', sfx: 'whoosh', say: [[NAR, 'Tiga bulan kemudian, kamu menyerahkan surat pengunduran diri.'], [NAR, 'Pagi ini tidak ada alarm jam lima. Hanya matahari, kopi, dan sebuah laptop.'], [NAR, 'Tapi tabunganmu cuma cukup untuk dua bulan. Kenapa tetap kamu lakukan?']],
      ask: [['Demi keluarga', 'Kamu ingin makan malam bersama mereka lagi. Itu layak diperjuangkan.'], ['Demi penghasilan sendiri', 'Kamu ingin kerja kerasmu kembali kepadamu. Masuk akal.'], ['Demi kebebasan belajar', 'Kamu ingin jadi ahli, bukan sekadar sibuk. Bagus.']], remember: 'motive',
      draw(t) { room(t, true); stage(() => { desk(330); person(150, 645, 1.18, { t, arms: 'down', mood: 'happy' }); laptop(350, 532); }); } },
    { chap: 'Bab 5 · Telepon pertama', sfx: 'alarm', say: [[NAR, 'Dua minggu tanpa klien. Lalu ponselmu berdering.'], [RINA, 'Halo? Tolong saya. Data stok toko saya berantakan, dan besok pagi ada kiriman besar!'], [RINA, 'Keponakan saya salah menekan sesuatu. Ada delapan karyawan yang gajinya bergantung pada data itu. Tolong.']],
      tap: 'Angkat dan bantu Bu Rina',
      draw(t) { sky('#451a03', '#78350f'); R(0, floorY(), W, H, '#1c1009');
        stage(() => { R(20, 150, 460, 70, '#dc2626', 14); T('TOKO BU RINA', 250, 196, 30, '#fff', 800);
          for (let r = 0; r < 3; r++) { R(30, 300 + r * 90, 440, 12, '#a16207', 4); for (let i = 0; i < 9; i++) R(44 + i * 48, 252 + r * 90 + (i + r) % 3 * 8, 32, 48 - (i + r) % 3 * 8, ['#38bdf8', '#f87171', '#fbbf24', '#4ade80'][(i + r) % 4], 6); }
          [['bima', 70], ['siswi', 430]].forEach(([who, x], i) => person(x, 650, 1, { t, who, seed: i * 2, flip: i > 0 }));
          person(250, 690, 1.3, { t, who: 'rina', female: true, hair: '#3b1f14', shirt: '#be185d', arms: 'head', mood: 'shock', talk: talking && talker === RINA });
          for (let i = 0; i < 3; i++) T('!', 120 + i * 130, 120 + Math.sin(t * 6 + i) * 10, 46, '#fde047', 900); }); } },
    { chap: 'Bab 6 · Satu kesempatan', sfx: 'keys', say: [[NAR, 'Kamu terhubung ke databasenya. Jari-jarimu dingin. Separuh tabel produk terlihat kosong.'], [NAR, 'Satu perintah salah, dan semuanya selesai. Apa yang kamu lakukan pertama?']],
      ask: [['Backup dulu', 'Kamu menyalin seluruh database lebih dulu. Sekarang kesalahan apa pun masih bisa diperbaiki.', 'good'], ['Langsung perbaiki', 'Kamu hampir menimpa data asli. Untung kamu berhenti, lalu membuat backup dulu.', 'bad'], ['Hapus dan isi ulang', 'Jangan! Di detik terakhir kamu batalkan, lalu membuat backup dulu.', 'bad']],
      draw(t) { room(t, false); const bad = mood === 'bad', good = mood === 'good';
        stage(() => { desk(300); person(150, 650, 1.15, { t, sit: true, arms: 'type', mood: good ? 'happy' : bad ? 'shock' : 'tired' }); laptop(330, 532, bad ? '#fca5a5' : good ? '#86efac' : '#7dd3fc');
          R(150, 120, 320, 250, bad ? '#450a0aee' : '#0f172aee', 16); T('produk', 310, 150, 18, '#93c5fd');
          for (let i = 0; i < 6; i++) { const ok = good ? t > .5 + i * .3 : i % 2 === 0; const jx = bad ? Math.sin(t * 40 + i) * 5 : 0; R(170 + jx, 168 + i * 32, 280, 24, ok ? '#14532d' : '#7f1d1d', 6); T(ok ? `baris ${i + 1}   ✓ aman` : `baris ${i + 1}   NULL`, 310 + jx, 185 + i * 32, 14, ok ? '#bbf7d0' : '#fecaca', 600); } });
        if (bad) { g.fillStyle = `rgba(239,68,68,${.08 + .08 * Math.sin(t * 8)})`; g.fillRect(0, 0, W, H); } } },
    { chap: 'Bab 7 · Toko buka lagi', sfx: 'good', say: [[NAR, 'Pukul empat pagi, baris terakhir kembali. Kiriman datang, dan toko buka tepat waktu.'], [RINA, 'Kamu menyelamatkan delapan keluarga. Ini bayaranmu, dan teman saya juga butuh orang seperti kamu.'], [IBU, 'Malam ini kita makan sama-sama, ya? Ibu bangga sama kamu.']],
      draw(t) { sky('#7dd3fc', '#fde68a'); C(W * .8, H * .18, 46 * S, '#fef9c3'); city(t, floorY() - 20 * S, '#94a3b8', '#fff', 8, 80, 3); R(0, floorY(), W, H, '#65a30d');
        stage(() => { crowd(t, 600, ['siswa', 'ayu', 'ojol', 'pak', 'siswi'], 30, .62); person(150, 650, 1.2, { t, arms: 'down', mood: 'happy' }); person(350, 650, 1.2, { t, who: 'rina', female: true, hair: '#3b1f14', shirt: '#be185d', arms: 'talk', mood: 'happy', talk: talking && talker === RINA, flip: true, seed: 1.7 });
          const k = ease((t - 2) * 2); if (k > 0) { g.globalAlpha = k; R(90, 180 - k * 30, 320, 80, '#fff', 18); C(135, 220 - k * 30, 22, '#22c55e'); T('✓', 135, 229 - k * 30, 24, '#fff'); T('Pembayaran diterima', 280, 214 - k * 30, 18, '#0f172a'); T('dari Bu Rina', 280, 238 - k * 30, 14, '#475569', 500); g.globalAlpha = 1; }
          for (let i = 0; i < 40; i++) { const y = (i * 97 + t * 90) % 620; R((i * 61) % 500, y, 8, 12, ['#f43f5e', '#0ea5e9', '#a855f7', '#f59e0b'][i % 4], 2); } }); } },
    { chap: 'Giliranmu', sfx: 'whoosh', tap: 'Pilih karakterku', say: [[NAR, 'Itu klien pertamamu. Di luar sana masih banyak database yang menunggu diselamatkan.'], [NAR, 'Setiap orang punya alasan sendiri untuk mulai lagi. Sekarang, kamu mau jadi siapa di cerita ini?']],
      draw(t) { sky('#1e1b4b', '#fb7185'); C(W / 2, H * .46, 90 * S, '#fde68a66'); city(t, floorY(), '#312e81', '#fde047', 12, 120, 5); R(0, floorY() + 40 * S, W, H, '#0f0b2e');
        // semua karakter berbaris masuk, tiga baris
        const wide = W > H, per = wide ? 11 : 7, rows = Math.ceil(21 / per), cw = Math.min(W / (per + .4), H * .56 / rows / 1.16 / 2.1), ch = cw * 2.1;
        for (let i = 0; i < 21; i++) {
          const r = Math.floor(i / per), n = Math.min(per, 21 - r * per), k = ease((t - .15 - i * .09) * 2.2); if (!k || !castImg.naturalWidth) continue;
          const x = W / 2 + (i % per - (n - 1) / 2) * cw, base = H * .19 + ch + r * ch * 1.16, bob = Math.sin(t * 2 + i) * 2;
          g.globalAlpha = k; E(x, base - 4, cw * .34, 5, '#00000055');
          g.drawImage(castImg, (i % 7) * 200, Math.floor(i / 7) * 420, 200, 420, x - cw / 2 + (1 - k) * (i % 2 ? 60 : -60), base - ch + bob, cw, ch);
          T(NAMA[i], x, base + 8, Math.max(9, cw * .15), '#fff', 800); g.globalAlpha = 1;
        }
        T('DBA LIFE', W / 2, Math.max(90, H * .15), Math.min(64, W * .11), '#fff', 900); } }
  ];

  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (!box) return;
    const t = paused ? frame.held : (now - sceneStart) / 1000; frame.held = t;
    g.setTransform(frame.dpr, 0, 0, frame.dpr, 0, 0);
    // gerak kamera perlahan supaya adegan tidak diam
    const z = SCENES[idx].chap === 'Giliranmu' ? 1 : 1.02 + Math.min(.08, t * .006);
    g.translate(W / 2, H / 2); g.scale(z, z); g.translate(-W / 2, -H / 2);
    SCENES[idx].draw(t);
    const fade = 1 - clamp(t * 1.8); if (fade > 0) { g.fillStyle = `rgba(2,6,23,${fade})`; g.fillRect(-W, -H, W * 3, H * 3); }
  }
  function resize() {
    if (!cv) return;
    W = innerWidth; H = innerHeight; S = W > H ? Math.min(W / 560, H / 700) : Math.min(W / 500, H / 860);
    frame.dpr = Math.min(1.5, devicePixelRatio || 1); cv.width = W * frame.dpr; cv.height = H * frame.dpr;
  }

  const stopAll = () => { run++; clearTimeout(timer); clearInterval(typer); talking = false; if (hasTts) speechSynthesis.cancel(); };
  function music(on) {
    pad?.forEach(o => { try { o.stop(); } catch {} }); pad = null;
    const v = P.mute ? 0 : (P.vol?.music ?? 1);
    if (!on || !v) return;
    try {
      const a = ctx(), gn = a.createGain(); gn.gain.value = .011 * v; gn.connect(a.destination);
      pad = [130.8, 196, 261.6, 329.6].map(f => { const o = a.createOscillator(); o.type = 'sine'; o.frequency.value = f + Math.random(); o.connect(gn); o.start(); return o; });
    } catch {}
  }
  function line([who, text], next) {
    const my = run, out = $('.cine-text', box);
    const began = performance.now();
    let typed = false, voiced = false;
    talker = who; talking = true;
    $('.cine-who', box).textContent = who;
    const finish = () => { if (my === run && typed && voiced) { talking = false; clearTimeout(timer); timer = setTimeout(next, 800); } };
    clearInterval(typer);
    typer = setInterval(() => { const n = Math.floor((performance.now() - began) / 34); out.textContent = text.slice(0, n); if (n >= text.length) { clearInterval(typer); typed = true; finish(); } }, 34);
    const end = () => { if (my !== run || voiced) return; voiced = true; finish(); };
    if (hasTts && voiceOn && !P.mute && (P.vol?.voice ?? 1) > .01) {
      const u = new SpeechSynthesisUtterance(spoken(text));
      u.lang = 'id-ID'; u.pitch = who === RINA ? 1.35 : who === IBU ? 1.15 : .95; u.rate = who === RINA ? 1.08 : who === IBU ? .9 : .98; u.volume = Math.min(1, P.vol?.voice ?? 1);
      const v = pickVoice(); if (v) u.voice = v;
      u.onend = u.onerror = end; speechSynthesis.speak(u);
      setTimeout(end, 3000 + text.length * 110);          // cadangan bila browser tidak memberi tanda selesai
    } else setTimeout(end, 1500 + text.length * 45);
  }
  const lines = (list, then, i = 0) => i >= list.length ? then() : line(list[i], () => lines(list, then, i + 1));
  function choices(list) {
    const c = $('.cine-choices', box);
    c.innerHTML = list.map(([t], n) => `<button class="${list.length === 1 ? 'pri pulse' : ''}" data-c="${n}">${esc(t)}</button>`).join('');
    $$('[data-c]', c).forEach(b => b.onclick = () => { c.innerHTML = ''; list[+b.dataset.c][1](); });
  }
  function scene(i) {
    stopAll(); paused = false;
    const s = SCENES[i];
    if (!s) return finish();
    idx = i; mood = null; sceneStart = performance.now();
    $('.cine-tag', box).textContent = s.chap;
    $('.cine-choices', box).innerHTML = '';
    $('[data-pause]', box).innerHTML = '<i class="fa-solid fa-pause"></i>';
    $$('.cine-bar i', box).forEach((d, n) => d.classList.toggle('on', n <= i));
    SFX[s.sfx]?.();
    [[], ['crowd', 'steps', 'thunder'], [], [], [], [], ['crowd', 'coins'], ['crowd', 'good']][i]?.forEach(k => SFX[k]?.());
    lines(s.say, () => {
      if (s.ask) return choices(s.ask.map(([label, reply, m]) => [label, () => {
        if (s.remember) { P[s.remember] = label; save(); }
        mood = m || null; sceneStart = performance.now() - 700; m === 'bad' ? SFX.bad() : SFX.good(); stopAll(); line([NAR, reply], () => scene(i + 1));
      }]));
      if (s.tap) return choices([[s.tap, () => { SFX.tap(); scene(i + 1); }]]);
      scene(i + 1);
    });
  }
  function finish() {
    stopAll(); music(false); cancelAnimationFrame(raf); removeEventListener('resize', resize);
    box?.remove(); box = cv = null;
    document.body.classList.remove('cine-on');
    P.storySeen = 1; save();
    const cb = done; done = null; cb?.();
  }
  function play(cb) {
    if (box) { done = cb; return; }
    done = cb; stopAll();
    box = document.createElement('div'); box.id = 'storyOverlay'; box.className = 'cine';
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Cerita pembuka');
    box.innerHTML = `<canvas aria-hidden="true"></canvas>
      <div class="cine-top"><div class="cine-bar">${SCENES.map(() => '<i></i>').join('')}</div><div class="cine-ctl"><span class="cine-tag"></span>
        <button data-pause aria-label="Jeda"><i class="fa-solid fa-pause"></i></button><button data-mute aria-label="Suara"></button><button data-skip>Lewati</button></div></div>
      <div class="cine-bottom"><b class="cine-who"></b><p class="cine-text" aria-live="polite"></p><div class="cine-choices"></div></div>
      <div class="cine-start"><h2>DBA LIFE</h2><p>Sebuah film pendek interaktif. Nyalakan suara perangkatmu.</p><button class="pri pulse" data-go><i class="fa-solid fa-play"></i> Ketuk untuk mulai</button></div>`;
    document.body.append(box); document.body.classList.add('cine-on');
    cv = $('canvas', box); g = cv.getContext('2d'); resize(); addEventListener('resize', resize);
    idx = 0; sceneStart = performance.now(); paused = false; raf = requestAnimationFrame(frame);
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
  // prolog sekarang dimainkan di cerita3d.js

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
  return { play, SFX, scenes: SCENES, goto: i => box && scene(i) };
})();
window.Cinema = Cinema;
