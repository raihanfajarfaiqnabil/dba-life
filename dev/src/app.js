Object.assign(ICONS.ui, {
  folder: '<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>',
  phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>'
});
const ic = n => `<svg class="ic" viewBox="0 0 24 24">${ICONS.ui[n] || ''}</svg>`;
const logo = n => (typeof n === 'string' && n.startsWith('fa-')) ? `<i class="${n}"></i>` : ICONS.logo[n] ? `<img src="${ICONS.logo[n]}" alt="">` : ic(n);
const emitEvent = (key, text) => { try { dispatchEvent(new CustomEvent('dbalife-event', { detail: { key, text } })); } catch {} };
const fmtPlay = s => {
  s = Math.max(0, Math.floor(s || 0));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sc = s % 60;
  return (h ? String(h).padStart(2, '0') + ':' : '') + String(m).padStart(2, '0') + ':' + String(sc).padStart(2, '0');
};

/* ---------- Status pemain ---------- */
const AVATARS = { sky: '#0284c7', emerald: '#059669', violet: '#7c3aed', rose: '#e11d48', amber: '#d97706' };
const P = Object.assign({
  name: 'DBA Junior', energy: 100, focus: 100, hunger: 85, xp: 0, money: 50000, done: {}, items: {},
  mute: false, wp: 0, customWp: '', photo: '', files: [], mode18: false, day: 1, minutes: 480, cur: null,
  birthYear: null, avatar: 'sky', playSec: 0, autoVoice: true, ambient: true,
  weather: 'cerah', outfit: 'casual', hairStyle: 'short', hairColor: '#231712', fridgeStock: 4, catFood: 2,
  igFollowClaimed: false, quests: {}, phoneApps: null, phoneNotifs: [],
  vol: { bgm: 0.65, voice: 0.95, sfx: 0.8 },
  roomDev: { light: true, ac: false, tv: false, pc: false }
}, store.get('dbsim_save', {}));
P.vol = Object.assign({ bgm: 0.65, voice: 0.95, sfx: 0.8 }, P.vol || {});
P.roomDev = Object.assign({ light: true, ac: false, tv: false, pc: false }, P.roomDev || {});
if (typeof P.hunger !== 'number') P.hunger = 85;
if (typeof P.playSec !== 'number') P.playSec = 0;
if (typeof P.fridgeStock !== 'number') P.fridgeStock = 4;
if (typeof P.catFood !== 'number') P.catFood = 2;
if (!Array.isArray(P.raieLog)) {
  P.raieLog = Array.isArray(P.daneLog) && P.daneLog.length ? P.daneLog : [{ label: 'Saldo Awal RAIE', amt: 50000, ts: Date.now() }];
}
P.daneLog = P.raieLog;
function logRaie(amt, label) {
  P.raieLog.unshift({ label: String(label || 'Transaksi RAIE').slice(0, 80), amt: Number(amt) || 0, ts: Date.now() });
  if (P.raieLog.length > 40) P.raieLog.length = 40;
  P.daneLog = P.raieLog;
}
window.logRaie = logRaie;

const work = store.get('dbsim_work', {});   // { idMisi: {db, backups, sql, code} }
const RANKS = [[0,'Magang'],[300,'DBA Junior'],[900,'DBA'],[1800,'DBA Senior'],[3000,'Database Architect']];
const rank = () => RANKS.filter(r => P.xp >= r[0]).pop()[1];
const isAdult = () => P.age ? P.age >= 18 : !!P.mode18 || (typeof P.birthYear === 'number' && new Date().getFullYear() - P.birthYear >= 18);
const isMinor = () => !!P.age && P.age < 18;
setInterval(() => document.body.classList.toggle('minor', isMinor()), 1500);
function applyWallpaper() {
  const os = $('#os'); if (!os) return;
  os.className = 'wp' + (+P.wp || 0) + ' os-' + (P.laptopOs || 'linux') + (P.customWp ? ' has-wp' : '');
  os.style.backgroundImage = P.customWp ? `url("${P.customWp.replace(/"/g, '%22')}")` : '';
}
function applyOrientation(mode) {
  if (mode !== undefined) P.orient = mode;
  document.body.classList.remove('orient-portrait', 'orient-landscape');
  if (P.orient === 'portrait' || P.orient === 'landscape') document.body.classList.add('orient-' + P.orient);
  try {
    if (screen.orientation?.lock && (P.orient === 'portrait' || P.orient === 'landscape')) screen.orientation.lock(P.orient).catch(() => {});
    else if (screen.orientation?.unlock && (!P.orient || P.orient === 'auto')) screen.orientation.unlock();
  } catch {}
}
function toggleFullscreen(preferLandscape) {
  try {
    if (!document.fullscreenElement) {
      const req = document.documentElement.requestFullscreen?.();
      if (req && req.then) {
        req.then(() => {
          if (preferLandscape && innerWidth < 900) {
            try { screen.orientation?.lock?.('landscape').catch(() => {}); } catch {}
          }
        }).catch(() => toast('Browser tidak mengizinkan fullscreen otomatis', true));
      }
    } else {
      document.exitFullscreen?.();
      try { if (!P.orient || P.orient === 'auto') screen.orientation?.unlock?.(); } catch {}
    }
  } catch {}
}

/* ---------- Smartlink Sponsor Anti-Spam & Top-Up Berjenjang RAIE ---------- */
const SMARTLINK_URL = 'https://araplhn.org/4/d699b77f61d6472bb66eb5e47ac6acbd';
const IG_OFFICIAL_URL = 'https://www.instagram.com/raihanevermore/';
// Webview sponsor di dalam game. Sandbox tanpa allow-top-navigation: iklan tidak bisa mengganti halaman game.
function openWebview(url, seconds, onDone) {
  if (isMinor()) return toast('Halaman sponsor hanya untuk usia 18 tahun ke atas.', true);
  $('#adView')?.remove();
  const d = document.createElement('div'); d.id = 'adView'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Halaman sponsor');
  d.innerHTML = `<div class="av-bar"><i class="fa-solid fa-lock"></i><span>Sponsor · ${esc(new URL(url).hostname)}</span><button data-tab title="Buka di tab baru"><i class="fa-solid fa-arrow-up-right-from-square"></i></button><button data-x aria-label="Tutup"><i class="fa-solid fa-xmark"></i></button></div>
    <iframe src="${esc(url)}" title="Sponsor" sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox" referrerpolicy="strict-origin-when-cross-origin"></iframe>
    <div class="av-foot"><span data-s></span><button class="pri" data-claim disabled>Klaim</button></div>`;
  document.body.append(d);
  let left = seconds;
  const status = $('[data-s]', d), claim = $('[data-claim]', d);
  const draw = () => status.textContent = left > 0 ? `Tunggu ${left} detik. Halaman kosong? Tekan ikon tab baru di atas.` : 'Selesai! Tekan Klaim.';
  draw();
  const timer = setInterval(() => { if (!d.isConnected) return clearInterval(timer); if (document.hidden) return; left--; draw(); if (left <= 0) { claim.disabled = false; clearInterval(timer); } }, 1000);
  const close = () => { clearInterval(timer); d.remove(); };
  $('[data-x]', d).onclick = close;
  $('[data-tab]', d).onclick = () => window.open(url, '_blank', 'noopener');
  claim.onclick = () => { close(); onDone(); };
}
const SmartAd = (() => {
  const PASS_MS = 15 * 60 * 1000;
  let lastClick = 0;
  const hasPass = () => Date.now() < (P.adPassUntil || 0);
  const minsLeft = () => Math.max(1, Math.ceil(((P.adPassUntil || 0) - Date.now()) / 60000));
  const grant = (ms = PASS_MS) => { P.adPassUntil = Math.max(P.adPassUntil || 0, Date.now() + ms); save(); };
  function require(feature, onUnlock, opts = {}) {
    if (isMinor()) return onUnlock?.();   // tanpa iklan untuk anak: fiturnya tetap terbuka
    if (hasPass() && !opts.force) { onUnlock?.(); return; }
    const m = $('#modal');
    let timer = null, openedAt = 0, unlocked = false;
    const cleanup = () => {
      if (timer) { clearInterval(timer); timer = null; }
      document.removeEventListener('visibilitychange', onBack);
      window.removeEventListener('focus', onBack);
    };
    const finish = () => {
      if (unlocked) return;
      unlocked = true; cleanup(); m.hidden = true;
      grant(); beep('ok');
      toast(`Terima kasih! Boost XP +50% aktif 15 menit.`);
      onUnlock?.();
    };
    const onBack = () => {
      if (!openedAt || document.hidden) return;
      if (Date.now() - openedAt >= 3500) finish();
    };
    m.innerHTML = `<div class="mbox" style="max-width:440px">
      <div class="row" style="margin-bottom:8px"><h3 style="flex:1;margin:0"><i class="fa-solid fa-star" style="color:#fbbf24"></i> Dukung DBA Simulator</h3><button data-close aria-label="Tutup"><i class="fa-solid fa-xmark"></i></button></div>
      <div class="ad-modal-hero">
        <div class="ad-badge">SPONSOR OPSIONAL · BEBAS SPAM</div>
        <div style="font-size:16px;font-weight:700;margin-top:6px">${esc(feature)}</div>
        <div style="font-size:12.5px;opacity:.92;margin-top:4px">Kunjungi sponsor sebentar (±4 detik) lalu <b>kembali ke tab ini</b> untuk hadiah <b>Rp25.000 RAIE</b> + <b>Boost XP +50% selama 15 menit</b>.</div>
      </div>
      <div id="adStatus" class="mut" style="font-size:12px;margin-bottom:10px">Hadiah bisa diklaim 1x tiap 15 menit agar tetap adil &amp; bebas spam.</div>
      <div class="row">
        <button class="pri" id="adIn" style="flex:1"><i class="fa-solid fa-window-maximize"></i> Lihat di dalam game</button>
        <button id="adGo" style="flex:1"><i class="fa-solid fa-arrow-up-right-from-square"></i> Buka di tab baru</button>
        <button data-close>Nanti</button>
      </div>
    </div>`;
    m.hidden = false;
    const close = () => { cleanup(); m.hidden = true; };
    $$('[data-close]', m).forEach(b => b.onclick = close);
    m.onclick = e => { if (e.target === m) close(); };
    $('#adIn', m).onclick = () => { cleanup(); openWebview(SMARTLINK_URL, 5, finish); };
    $('#adGo', m).onclick = () => {
      const now = Date.now();
      if (now - lastClick < 4000) return toast('Tunggu sebentar sebelum membuka tab sponsor lagi...', true);
      lastClick = now; openedAt = now;
      if (!isMinor()) window.open(SMARTLINK_URL, '_blank', 'noopener');
      const btn = $('#adGo', m), st = $('#adStatus', m);
      btn.disabled = true;
      let left = 5;
      st.innerHTML = `<b style="color:var(--ok)">Halaman sponsor dibuka!</b> Kembali ke tab ini setelah <b>${left} detik</b>...`;
      document.addEventListener('visibilitychange', onBack);
      window.addEventListener('focus', onBack);
      timer = setInterval(() => {
        left--;
        if (left > 0) st.innerHTML = `<b style="color:var(--ok)">Memverifikasi kunjungan... (${left}d)</b> Silakan kembali ke tab ini.`;
        else if (!document.hidden) finish();
        else { st.innerHTML = `<b style="color:var(--ok)">Siap dibuka!</b> Kembali ke tab DBA Simulator sekarang.`; clearInterval(timer); timer = null; }
      }, 1000);
    };
  }

  /* Verifikasi kunjungan iklan berjenjang (1..8x sesuai nominal Top-Up RAIE) */
  function verifyChain(title, adsNeeded, onComplete) {
    const total = Math.max(1, Math.min(8, parseInt(adsNeeded) || 1));
    let done = 0, timer = null, openedAt = 0, stepBusy = false;
    const m = $('#modal');
    const cleanup = () => {
      if (timer) { clearInterval(timer); timer = null; }
      document.removeEventListener('visibilitychange', onBack);
      window.removeEventListener('focus', onBack);
    };
    const stepComplete = () => {
      if (!stepBusy) return;
      stepBusy = false; cleanup(); done++; beep('ok');
      if (done >= total) {
        m.hidden = true;
        onComplete?.();
      } else {
        draw();
      }
    };
    const onBack = () => {
      if (!stepBusy || !openedAt || document.hidden) return;
      if (Date.now() - openedAt >= 3500) stepComplete();
    };
    const draw = () => {
      const pct = Math.round((done / total) * 100);
      m.innerHTML = `<div class="mbox" style="max-width:440px">
        <div class="row" style="margin-bottom:8px"><h3 style="flex:1;margin:0"><i class="fa-solid fa-wallet" style="color:var(--acc)"></i> Verifikasi Top Up RAIE</h3><button data-close aria-label="Tutup"><i class="fa-solid fa-xmark"></i></button></div>
        <div class="ad-modal-hero">
          <div class="ad-badge">IKLAN ${done} / ${total} SELESAI</div>
          <div style="font-size:16px;font-weight:700;margin-top:6px">${esc(title)}</div>
          <div style="font-size:12.5px;opacity:.92;margin-top:4px">Untuk menjaga ekonomi game tetap seimbang, Top Up nominal ini membutuhkan <b>${total}× kunjungan iklan sponsor</b> (±4 detik tiap kunjungan).</div>
          <div style="height:8px;background:rgba(0,0,0,.35);border-radius:99px;overflow:hidden;margin-top:10px"><div style="height:100%;width:${pct}%;background:linear-gradient(90deg,#fbbf24,#22c55e);transition:width .3s"></div></div>
        </div>
        <div id="chStat" class="mut" style="font-size:12px;margin-bottom:10px">Klik tombol di bawah untuk kunjungan iklan ke-${done + 1} dari ${total}, tunggu ±4 detik, lalu kembali ke tab ini.</div>
        <div class="row">
          <button class="${done % 2 ? '' : 'pri'}" id="chIn" style="flex:1"><i class="fa-solid fa-window-maximize"></i> Di dalam game (${done + 1}/${total})</button>
          <button class="${done % 2 ? 'pri' : ''}" id="chGo" style="flex:1"><i class="fa-solid fa-arrow-up-right-from-square"></i> Tab baru (${done + 1}/${total})</button>
          <button data-close>Batal</button>
        </div>
      </div>`;
      m.hidden = false;
      const close = () => { cleanup(); m.hidden = true; };
      $$('[data-close]', m).forEach(b => b.onclick = close);
      m.onclick = e => { if (e.target === m) close(); };
      $('#chIn', m).onclick = () => { if (!stepBusy) openWebview(SMARTLINK_URL, 4, () => { stepBusy = true; stepComplete(); }); };
      $('#chGo', m).onclick = () => {
        if (stepBusy) return;
        stepBusy = true; openedAt = Date.now();
        if (!isMinor()) window.open(SMARTLINK_URL, '_blank', 'noopener');
        const btn = $('#chGo', m), st = $('#chStat', m);
        btn.disabled = true;
        let left = 4;
        st.innerHTML = `<b style="color:var(--ok)">Tab iklan dibuka!</b> Verifikasi kunjungan ke-${done + 1}/${total} (${left}d)...`;
        document.addEventListener('visibilitychange', onBack);
        window.addEventListener('focus', onBack);
        timer = setInterval(() => {
          left--;
          if (left > 0) st.innerHTML = `<b style="color:var(--ok)">Memverifikasi iklan ke-${done + 1}/${total}... (${left}d)</b>`;
          else if (!document.hidden) stepComplete();
          else { st.innerHTML = `<b style="color:var(--ok)">Iklan ke-${done + 1} terverifikasi!</b> Kembali ke tab DBA Simulator.`; clearInterval(timer); timer = null; }
        }, 1000);
      };
    };
    draw();
  }

  function claimBonus(onDone) {
    if (Date.now() < (P.adBonusUntil || 0)) {
      const rem = Math.ceil((P.adBonusUntil - Date.now()) / 60000);
      return toast(`Bonus Sponsor sudah diklaim! Coba lagi dalam ${rem} menit (anti-spam).`, true);
    }
    require('Bonus Sponsor RAIE +Rp25.000', () => {
      P.adBonusUntil = Date.now() + PASS_MS;
      P.money += 25000;
      logRaie(25000, 'Bonus Sponsor DBA Simulator');
      save(); PhoneUI.render(); refresh('raie', 'shop');
      if (typeof PhoneNotif !== 'undefined') PhoneNotif.push({ app: 'raie', icon: 'fa-solid fa-wallet', color: '#0284c7', title: 'RAIE Pay · Bonus Masuk', body: '+Rp25.000 RAIE dari Sponsor & Boost XP +50% aktif!' });
      toast('Bonus Sponsor +Rp25.000 masuk ke RAIE & Boost XP +50% aktif 15 menit!');
      onDone?.();
    }, { force: true });
  }
  return { url: SMARTLINK_URL, hasPass, minsLeft, grant, require, verifyChain, claimBonus };
})();

/* ---------- Promo Resmi Follow Instagram @raihanevermore -> GRATIS Rp1.000.000 RAIE ---------- */
window.claimInstagramPromo = function claimInstagramPromo(onDone) {
  if (P.igFollowClaimed) {
    toast('Promo Follow Instagram @raihanevermore (Rp1.000.000 RAIE) sudah pernah diklaim!', true);
    return;
  }
  const m = $('#modal');
  let timer = null, openedAt = 0, finished = false;
  const cleanup = () => {
    if (timer) { clearInterval(timer); timer = null; }
    document.removeEventListener('visibilitychange', onBack);
    window.removeEventListener('focus', onBack);
  };
  const award = () => {
    if (finished || P.igFollowClaimed) return;
    finished = true; cleanup(); m.hidden = true;
    P.igFollowClaimed = true;
    P.money += 1000000;
    logRaie(1000000, 'Promo Follow IG @raihanevermore');
    beep('ok'); save();
    if (typeof QuestSys !== 'undefined') QuestSys.complete('q9_ig');
    refresh('raie', 'shop'); PhoneUI.render();
    if (typeof PhoneNotif !== 'undefined') {
      PhoneNotif.push({ app: 'raie', icon: 'fa-brands fa-instagram', color: '#ec4899', title: 'RAIE Pay · Hadiah Instagram!', body: 'Selamat! +Rp1.000.000 RAIE masuk karena follow @raihanevermore!' });
    }
    toast('SELAMAT! +Rp1.000.000 Saldo RAIE berhasil diklaim dari Follow @raihanevermore!');
    onDone?.();
  };
  const onBack = () => {
    if (!openedAt || document.hidden) return;
    if (Date.now() - openedAt >= 3500) award();
  };
  m.innerHTML = `<div class="mbox" style="max-width:450px">
    <div class="row" style="margin-bottom:8px"><h3 style="flex:1;margin:0"><i class="fa-brands fa-instagram" style="color:#ec4899"></i> Bonus Follow Instagram</h3><button data-close aria-label="Tutup"><i class="fa-solid fa-xmark"></i></button></div>
    <div class="promo-ig" style="margin-bottom:10px">
      <div class="row" style="gap:10px;align-items:center">
        <div style="width:48px;height:48px;border-radius:50%;background:linear-gradient(135deg,#0284c7,#a855f7);display:grid;place-items:center;font-weight:800;font-size:18px;color:#fff;border:2px solid #fff">RE</div>
        <div>
          <b style="font-size:15px">@raihanevermore <i class="fa-solid fa-circle-check" style="color:#38bdf8"></i></b>
          <div style="font-size:12px;color:#fde68a;font-weight:700">GRATIS Rp1.000.000 SALDO RAIE!</div>
        </div>
      </div>
      <p style="font-size:12.5px;margin:8px 0 0;color:#f8fafc">Buka Instagram resmi <b>@raihanevermore</b>, tekan tombol <b>Ikuti / Follow</b>, lalu kembali ke tab DBA Simulator ini untuk langsung menerima <b>+Rp1.000.000 Saldo RAIE</b> (1× per akun).</p>
    </div>
    <div id="igPStat" class="mut" style="font-size:12px;margin-bottom:10px">Saldo RAIE bisa langsung dipakai beli PC Gaming, AC, TV, iPhone, Windows 11, dan dekorasi kamar 3D!</div>
    <div class="row">
      <button class="pri" id="igPGo" style="flex:1;background:linear-gradient(90deg,#f59e0b,#ec4899);border:0;font-weight:800"><i class="fa-brands fa-instagram"></i> Follow @raihanevermore &amp; Klaim</button>
      <button data-close>Nanti</button>
    </div>
  </div>`;
  m.hidden = false;
  const close = () => { cleanup(); m.hidden = true; };
  $$('[data-close]', m).forEach(b => b.onclick = close);
  m.onclick = e => { if (e.target === m) close(); };
  $('#igPGo', m).onclick = () => {
    openedAt = Date.now();
    window.open(IG_OFFICIAL_URL, '_blank', 'noopener');
    const btn = $('#igPGo', m), st = $('#igPStat', m);
    btn.disabled = true;
    let left = 4;
    st.innerHTML = `<b style="color:var(--ok)">Instagram @raihanevermore dibuka!</b> Klik Follow lalu kembali ke tab ini (${left}d)...`;
    document.addEventListener('visibilitychange', onBack);
    window.addEventListener('focus', onBack);
    timer = setInterval(() => {
      left--;
      if (left > 0) st.innerHTML = `<b style="color:var(--ok)">Memverifikasi follow @raihanevermore... (${left}d)</b>`;
      else if (!document.hidden) award();
      else { st.innerHTML = `<b style="color:var(--ok)">Terverifikasi!</b> Kembali ke tab DBA Simulator untuk klaim Rp1.000.000 RAIE.`; clearInterval(timer); timer = null; }
    }, 1000);
  };
};


let cloudContent = { missions: {}, materi: {} };
// Tugas hasil AI (gen) dibagi per pemain: tiap UID mendapat kombinasi berbeda (sekitar 60% dari bank soal).
const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
const GEN_SHARE = 60;
const assigned = m => !m.gen || P.done[m.id] || P.cur === m.id || hash((uid || 'tamu') + ':' + m.id) % 100 < GEN_SHARE;
const missions = () => MISSIONS.concat(AutoMateri.list(), Object.entries(cloudContent.missions).map(([id, m]) => ({ app: 'sql', from: 'Pengajar', story: '', materi: '', solution: '', level: 'Pemula', ...m, id })).filter(m => m.check && m.title && assigned(m)));
const mission = () => missions().find(m => m.id === P.cur);
const xpOf = m => +m.xp || 50 + LEVELS.indexOf(m.level) * 40;

/* ---------- Review berkala (spaced repetition) untuk kuis materi/praktik ---------- */
const DAY = 864e5, BOXES = [1, 3, 7, 14, 30];
P.rev ||= {};
const materiList = () => Object.entries(cloudContent.materi).filter(([, x]) => x?.title).map(([id, x]) => ({ ...x, id, extra: 1 })).concat(AutoMateri.materi());
// Pengali kecepatan putar kamera pilihan pemain
const camK = () => (P.camSens || 1) * 1.9;
const quizItems = () => [...materiList(), ...missions()].filter(x => x.quiz?.length);
const dueReviews = () => quizItems().filter(x => P.rev[x.id] && P.rev[x.id].due <= Date.now());
function schedule(id, passed) {
  const r = P.rev[id] || { box: -1 };
  const box = passed ? Math.min(BOXES.length - 1, r.box + 1) : 0;
  P.rev[id] = { box, due: Date.now() + BOXES[box] * DAY };
}

let engine, engineKey;
function loadEngine(force) {
  const m = mission(), key = m ? m.id : 'bebas';
  if (!force && engine && engineKey === key) return;
  const w = work[key] || {};
  engineKey = key;
  if (w.db && !force) engine = new Engine('', fromB64(w.db), w.backups);
  else {
    engine = new Engine(m ? m.setup : MISSIONS[0].setup, null, {});
    if (m?.incident) { engine.run(m.incident); engine.q("DELETE FROM _log"); }
  }
}
function save() {
  if (engine) {
    const w = work[engineKey] ||= {};
    w.db = toB64(engine.snapshot()); w.backups = engine.backups;
  }
  const ok = store.set('dbsim_save', P) && store.set('dbsim_work', work);
  if (!ok) toast('Penyimpanan browser penuh, progres tidak tersimpan', true);
  hud();
  queueCloudSave();
}

/* ---------- Suara (WebAudio dengan Volume SFX, BGM & Ambient Dinamis) ---------- */
let ac, lastToastSfx = 0, lastKeySfx = 0;
function beep(kind = 'click') {
  const sfxVol = P.vol?.sfx ?? 0.8;
  if (P.mute || sfxVol <= 0.01 || window.tunggu?.()) return;
  try {
    ac ||= new AudioContext(); ac.resume();
    if (kind === 'key') {
      const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
      o.type = 'triangle'; o.frequency.value = 1150 + Math.random() * 350;
      g.gain.setValueAtTime(Math.max(0.002, 0.028 * sfxVol), t);
      g.gain.exponentialRampToValueAtTime(0.0005, t + 0.022);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + 0.024);
      return;
    }
    const notes = {
      click: [[620, .028]], ok: [[523, .09], [659, .09], [784, .18]], err: [[175, .17]],
      mail: [[880, .08], [1175, .13]], notif: [[880, .07], [1318, .12]],
      alarm: [[920, .14], [620, .14], [920, .14], [620, .18]],
      cook: [[440, .08], [554, .08], [659, .14]],
      ring: [[659, .11], [784, .11], [988, .11], [784, .15]],
      visit: [[659, .18], [523, .28]],
      switch: [[940, .03], [1240, .03]],
      stomach: [[95, .16], [72, .22], [86, .14]],
      step: [[130, .035]], phone: [[740, .06], [988, .09]], door: [[210, .09], [150, .14]],
      guitar: [[330, .12], [440, .12], [554, .14], [659, .22]], purr: [[110, .14], [125, .14]]
    }[kind] || [[620, .028]];
    let t = ac.currentTime;
    for (const [f, d] of notes) {
      const o = ac.createOscillator(), g = ac.createGain();
      o.frequency.value = f;
      o.type = (kind === 'err' || kind === 'stomach' || kind === 'alarm') ? 'sawtooth' : (kind === 'guitar' || kind === 'visit') ? 'triangle' : 'sine';
      const baseGain = kind === 'step' ? .035 : kind === 'stomach' ? .04 : kind === 'alarm' ? .085 : .075;
      g.gain.setValueAtTime(Math.max(0.002, baseGain * sfxVol), t);
      g.gain.exponentialRampToValueAtTime(.0008, t + d);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d); t += d * .82;
    }
  } catch {}
}
/* ---------- Suara Ambient Kamar Dinamis (Hujan, AC, TV) ---------- */
const AmbientAudio = (() => {
  let noiseBuf = null, rainNode = null, rainGain = null, acNode = null, acGain = null, tvNode = null, tvGain = null, unlocked = false;
  function makeNoise(ctx) {
    if (noiseBuf && noiseBuf.sampleRate === ctx.sampleRate) return noiseBuf;
    const len = ctx.sampleRate * 2, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + w * 0.029; b1 = 0.985 * b1 + w * 0.032; b2 = 0.950 * b2 + w * 0.048;
      d[i] = (b0 + b1 + b2 + w * 0.02) * 0.45;
    }
    noiseBuf = buf; return buf;
  }
  function stopLayer(node, gain) { try { node?.stop(); node?.disconnect(); gain?.disconnect(); } catch {} }
  function sync() {
    if (!unlocked) return;
    const vol = Math.max(0, Math.min(1, P.vol?.bgm ?? 0.65));
    const allow = !window.tunggu?.() && !P.mute && P.ambient !== false && vol > 0.01 && !document.hidden;
    const needRain = allow && P.weather === 'hujan';
    const needAc = allow && !!P.items.ac && !!P.roomDev?.ac;
    const needTv = allow && !!P.items.tv && !!P.roomDev?.tv;
    try {
      if (!needRain && rainNode) { stopLayer(rainNode, rainGain); rainNode = rainGain = null; }
      if (!needAc && acNode) { stopLayer(acNode, acGain); acNode = acGain = null; }
      if (!needTv && tvNode) { stopLayer(tvNode, tvGain); tvNode = tvGain = null; }
      if (!needRain && !needAc && !needTv) return;
      ac ||= new AudioContext(); if (ac.state === 'suspended') ac.resume();
      const buf = makeNoise(ac);
      if (needRain && !rainNode) {
        const s = ac.createBufferSource(); s.buffer = buf; s.loop = true;
        const flt = ac.createBiquadFilter(); flt.type = 'bandpass'; flt.frequency.value = 1100; flt.Q.value = 0.6;
        const g = ac.createGain(); g.gain.value = 0.055 * vol;
        s.connect(flt).connect(g).connect(ac.destination); s.start();
        rainNode = s; rainGain = g;
      } else if (rainGain) rainGain.gain.setValueAtTime(0.055 * vol, ac.currentTime);
      if (needAc && !acNode) {
        const s = ac.createBufferSource(); s.buffer = buf; s.loop = true;
        const flt = ac.createBiquadFilter(); flt.type = 'lowpass'; flt.frequency.value = 260;
        const g = ac.createGain(); g.gain.value = 0.032 * vol;
        s.connect(flt).connect(g).connect(ac.destination); s.start();
        acNode = s; acGain = g;
      } else if (acGain) acGain.gain.setValueAtTime(0.032 * vol, ac.currentTime);
      if (needTv && !tvNode) {
        const s = ac.createBufferSource(); s.buffer = buf; s.loop = true;
        const flt = ac.createBiquadFilter(); flt.type = 'bandpass'; flt.frequency.value = 520; flt.Q.value = 2.2;
        const g = ac.createGain(); g.gain.value = 0.018 * vol;
        s.connect(flt).connect(g).connect(ac.destination); s.start();
        tvNode = s; tvGain = g;
      } else if (tvGain) tvGain.gain.setValueAtTime(0.018 * vol, ac.currentTime);
    } catch {}
  }
  return { unlock() { unlocked = true; sync(); }, sync };
})();
/* ---------- Musik Latar Lo-Fi Ambient (WebAudio dengan pengatur volume) ---------- */
const BGM = (() => {
  let on = false, timer = null, step = 0, masterGain = null;
  const chords = [[261.63, 329.63, 392.00, 493.88], [220.00, 261.63, 329.63, 392.00], [174.61, 220.00, 261.63, 329.63], [196.00, 246.94, 293.66, 329.63]];
  const curVol = () => Math.max(0, Math.min(1, P.vol?.bgm ?? 0.65));
  function playChord() {
    if (!on || P.mute || curVol() <= 0.01 || window.tunggu?.()) return;
    try {
      ac ||= new AudioContext(); if (ac.state === 'suspended') ac.resume();
      const t = ac.currentTime, flt = ac.createBiquadFilter();
      if (!masterGain || masterGain.context !== ac) {
        masterGain = ac.createGain();
        masterGain.gain.value = curVol();
        masterGain.connect(ac.destination);
      }
      masterGain.gain.setValueAtTime(curVol(), t);
      flt.type = 'lowpass'; flt.frequency.value = 780; flt.connect(masterGain);
      for (const f of chords[step % chords.length]) {
        const o = ac.createOscillator(), g = ac.createGain();
        o.type = 'triangle'; o.frequency.value = f * 0.5;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.025, t + 0.45);
        g.gain.exponentialRampToValueAtTime(0.0008, t + 3.2);
        o.connect(g).connect(flt); o.start(t); o.stop(t + 3.3);
      }
      step++;
    } catch {}
  }
  return {
    isOn: () => on,
    setVolume(v) {
      P.vol ||= {}; P.vol.bgm = Math.max(0, Math.min(1, +v || 0));
      if (masterGain && ac) masterGain.gain.setValueAtTime(P.vol.bgm, ac.currentTime);
      AmbientAudio.sync();
    },
    start() { if (on || P.mute) return; on = true; playChord(); timer = setInterval(playChord, 3200); },
    stop() { on = false; clearInterval(timer); timer = null; },
    toggle() { if (on) this.stop(); else { P.mute = false; this.start(); } return on; }
  };
})();
function toast(text, bad) {
  const d = document.createElement('div'); d.textContent = text; if (bad) d.style.borderColor = 'var(--bad)';
  $('#toast').append(d); setTimeout(() => d.remove(), 3800);
  const now = Date.now();
  if (now - lastToastSfx > 1400) { lastToastSfx = now; beep(bad ? 'err' : 'notif'); }
}

function setWeather(w) {
  const valid = ['cerah', 'mendung', 'hujan'];
  P.weather = valid.includes(w) ? w : 'cerah';
  Room3D.setWeather?.(P.weather);
  World3D.setWeather?.(P.weather);
  AmbientAudio.sync();
  hud();
}
function onDayAdvance() {
  const r = Math.random();
  if (!P.cuacaPilih || P.cuacaPilih === 'auto') setWeather(r < 0.55 ? 'cerah' : r < 0.8 ? 'mendung' : 'hujan');
  if (typeof CareerSys !== 'undefined') CareerSys.onDayChange?.();
}

/* ---------- Sistem Misi Eksplorasi & Alur Cerita Berkelanjutan (QuestSys + 3D Waypoint Beacon) ---------- */
const QuestSys = (() => {
  const QUESTS = [
    { id: 'q1_tutor',   title: 'Temui Kak Dini di Kamar',      hint: `Jalan pakai ${matchMedia('(pointer: coarse)').matches ? 'analog' : 'tombol WASD'} ke Kak Dini di kamar, atau langsung ketuk dia, untuk panduan awal.`, reward: 25000, xp: 40, roomSpot: 'tutor',    worldSpot: 'tutor',  go: () => window.openMapTutor?.() },
    { id: 'q2_need',    title: 'Ambil Kopi atau Makanan',      hint: 'Dekati meja camilan / dapur mini di sisi kanan kamar lalu ambil kopi, makan roti, atau masak mi.', reward: 25000, xp: 40, roomSpot: 'coffee',   worldSpot: null,     go: () => ACT.coffee() },
    { id: 'q3_sql',     title: 'Selesaikan 1 Misi di Laptop',  hint: 'Buka Laptop -> Email Tugas, lalu selesaikan 1 misi SQL atau VS Code Web untuk gaji pertamamu!', reward: 50000, xp: 80, roomSpot: 'laptop',   worldSpot: null,     go: () => { showOS(true); launch('mail'); } },
    { id: 'q4_social',  title: 'Cek Pesan Rekan di HP',     hint: 'Tekan tombol HP lalu buka WhatsApp untuk terhubung dengan rekan DBA.', reward: 30000, xp: 50, roomSpot: null,       worldSpot: null,     go: () => PhoneUI.show('instagram') },
    { id: 'q8_style',   title: 'Ganti Outfit / Dekor Kamar',   hint: 'Buka Lemari Pakaian 3D untuk ganti gaya karakter atau buka Kamar Gaming untuk pasang furnitur.', reward: 40000, xp: 60, roomSpot: 'wardrobe', worldSpot: 'home',   go: () => openWardrobe() },
    { id: 'q10_room',  title: 'Santai di teras depan', hint: 'Buka pintu depan lalu pilih Keluar ke teras.', reward: 30000, xp: 60, roomSpot: null, worldSpot: null, go: () => window.Kamar3?.keTeras() },
    { id: 'q9_ig',      title: 'Klaim Bonus IG @raihanevermore', hint: 'Follow Instagram @raihanevermore untuk hadiah GRATIS Rp1.000.000 Saldo RAIE!', reward: 0, xp: 100, roomSpot: null, worldSpot: null, go: () => window.claimInstagramPromo?.() }
  ];
  let box = null, openPanel = innerWidth > 760;

  const doneMap = () => (P.quests ||= {});
  function current() {
    const d = doneMap();
    return QUESTS.find(q => !d[q.id]) || null;
  }
  function syncBeacon() {
    const q = current();
    if (typeof Room3D !== 'undefined' && Room3D.setBeacon) {
      Room3D.setBeacon(q?.roomSpot || null);
    }
    if (typeof World3D !== 'undefined' && World3D.setBeacon) {
      World3D.setBeacon(q?.worldSpot || null);
    }
  }
  function render() {
    if (!box) {
      box = document.createElement('div');
      box.id = 'questHud';
      document.body.append(box);
    }
    const osOpen = $('#os')?.style.display === 'block';
    const q = current();
    const total = QUESTS.length;
    const cnt = QUESTS.filter(x => doneMap()[x.id]).length;
    if (osOpen || !q || P.qhClosed === q.id) { box.hidden = true; return; }
    box.hidden = false;
    box.innerHTML = `<div class="qh-head" id="qhTog">
      <i class="fa-solid fa-compass" style="color:#fbbf24"></i>
      <span style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">Misi ${cnt + 1}/${total}: ${esc(q.title)}</span>
      <i class="fa-solid fa-chevron-${openPanel ? 'up' : 'down'}" style="font-size:10px;opacity:.7"></i>
      <button id="qhX" aria-label="Tutup misi" title="Tutup" style="min-height:22px;width:22px;padding:0;margin-left:4px"><i class="fa-solid fa-xmark"></i></button>
    </div>
    ${openPanel ? `<div class="qh-body">
      <div style="color:#cbd5e1;margin-bottom:6px">${esc(q.hint)}</div>
      <div class="row" style="justify-content:space-between;gap:6px">
        <span class="tag ok" style="font-size:10px">${q.reward ? `+Rp${q.reward.toLocaleString('id')} · ` : ''}+${q.xp} XP</span>
        <button class="pri" id="qhGo" style="min-height:24px;padding:2px 9px;font-size:11px"><i class="fa-solid fa-location-arrow"></i> Arahkan</button>
      </div>
    </div>` : ''}`;
    $('#qhTog', box).onclick = () => { openPanel = !openPanel; render(); };
    $('#qhX', box).onclick = e => { e.stopPropagation(); P.qhClosed = q.id; save(); box.hidden = true; };
    if (openPanel) { clearTimeout(render.auto); render.auto = setTimeout(() => { openPanel = false; render(); }, 9000); }
    $('#qhGo', box)?.addEventListener('click', e => { e.stopPropagation(); q.go?.(); });
  }
  function complete(id) {
    const d = doneMap();
    if (d[id]) return false;
    const q = QUESTS.find(x => x.id === id);
    if (!q) return false;
    d[id] = Date.now();
    if (q.reward) { P.money += q.reward; logRaie(q.reward, `Misi Eksplorasi · ${q.title}`); }
    if (q.xp) P.xp += q.xp;
    save(); beep('ok');
    if (typeof PhoneNotif !== 'undefined') {
      PhoneNotif.push({ app: 'raie', icon: 'fa-solid fa-compass', color: '#f59e0b', title: `Misi Selesai · ${q.title}`, body: `${q.reward ? `+Rp${q.reward.toLocaleString('id')} RAIE & ` : ''}+${q.xp} XP! Cek misi berikutnya di kiri atas.` });
    }
    toast(`Misi Eksplorasi selesai: ${q.title}! ${q.reward ? `+Rp${q.reward.toLocaleString('id')} RAIE & ` : ''}+${q.xp} XP`);
    render(); syncBeacon();
    return true;
  }
  function init() { render(); syncBeacon(); }
  return { init, render, complete, current, syncBeacon, list: () => QUESTS };
})();
window.QuestSys = QuestSys;

/* ---------- HUD dan ruangan ---------- */
function hud() {
  const bar = (v, c) => `<div class="bar"><i style="width:${Math.max(0, Math.min(100, v))}%;background:${c}"></i></div>`;
  const logged = authUser && !authUser.isAnonymous;
  const av = P.photo ? `<img class="avimg" src="${esc(P.photo)}" alt="">` : `<span class="dot" style="background:${AVATARS[P.avatar] || AVATARS.sky}"></span>`;
  const wifiOn = P.sys?.wifiOn !== false;
  const hung = Math.round(P.hunger ?? 85);
  const wIco = { cerah: 'fa-sun', mendung: 'fa-cloud', hujan: 'fa-cloud-rain' }[P.weather || 'cerah'] || 'fa-sun';
  const wCol = { cerah: '#fbbf24', mendung: '#94a3b8', hujan: '#38bdf8' }[P.weather || 'cerah'] || '#fbbf24';
  const billDue = typeof CareerSys !== 'undefined' ? (CareerSys.getBillTotal?.() || 0) : 0;
  const gfxQ = typeof Gfx3D !== 'undefined' ? Gfx3D.quality() : 'low';
  const phUnread = typeof PhoneNotif !== 'undefined' ? PhoneNotif.unreadCount() : 0;
  $('#hud').innerHTML = `<button id="menuBtn" title="Menu Utama"><i class="fa-solid fa-bars"></i></button>
  <button id="toggle" class="pri">${$('#os').style.display === 'block' ? '<i class="fa-solid fa-house"></i> Kamar' : '<i class="fa-solid fa-laptop-code"></i> Laptop'}</button>
  <button id="hpBtn" title="Ambil / Simpan HP (bisa sambil buka Laptop)" style="position:relative"><i class="fa-solid fa-mobile-screen-button"></i> HP<i class="hbadge" id="hudPhBadge">${phUnread > 0 ? (phUnread > 9 ? '9+' : phUnread) : ''}</i></button>
  <button id="fsBtn" title="Layar Penuh &amp; Mode Horizontal"><i class="fa-solid fa-expand"></i></button>
  <button id="acctBtn" class="pill" title="Profil & Akun">${av}<b>${esc(P.name)}</b>${logged ? '<i class="fa-solid fa-circle-check" style="color:var(--ok)" title="Akun terdaftar"></i>' : ''} <span class="tag">${rank()}</span></button>
  <span class="stat" title="Energi (${Math.round(P.energy)}%)"><i class="fa-solid fa-bolt" style="color:var(--ok)"></i>${bar(P.energy, P.energy < 25 ? 'var(--bad)' : 'var(--ok)')}</span>
  <span class="stat" title="Kenyang / Lapar (${hung}%)"><i class="fa-solid fa-utensils" style="color:${hung < 30 ? 'var(--bad)' : 'var(--warn)'}"></i>${bar(hung, hung < 30 ? 'var(--bad)' : 'var(--warn)')}</span>
  <span class="stat" title="Fokus (${Math.round(P.focus)}%)"><i class="fa-solid fa-brain" style="color:var(--acc)"></i>${bar(P.focus, 'var(--acc)')}</span>
  <span class="stat" title="Pengalaman"><i class="fa-solid fa-star" style="color:#fbbf24"></i>${P.xp} XP</span>
  <span class="stat" title="Saldo RAIE"><i class="fa-solid fa-wallet" style="color:var(--acc2)"></i>RAIE Rp${P.money.toLocaleString('id')}</span>
  ${billDue > 0 ? `<button id="hudBill" class="tray-btn" style="border-color:var(--warn);color:var(--warn)" title="Ada tagihan belum dibayar"><i class="fa-solid fa-file-invoice-dollar"></i> Tagihan</button>` : ''}
  <button id="hudGfx" class="tray-btn" title="Kualitas Grafis 3D (${gfxQ.toUpperCase()} · klik untuk ganti Low/High)"><i class="fa-solid fa-wand-magic-sparkles" style="color:${gfxQ === 'high' ? 'var(--acc)' : 'var(--ok)'}"></i> ${gfxQ === 'high' ? 'HD' : '60fps'}</button>
  <button id="hudWifi" class="tray-btn" title="Pengaturan Wi-Fi & IP"><i class="fa-solid fa-wifi" style="color:${wifiOn ? 'var(--ok)' : 'var(--bad)'}"></i> ${wifiOn ? 'Wi-Fi' : 'Offline'}</button>
  <span class="stat" title="Waktu WFH"><i class="fa-regular fa-clock"></i>H${P.day} ${fmtClock(P.minutes)}</span>
  <span class="stat" title="Waktu Bermain"><i class="fa-solid fa-stopwatch"></i><span id="playClock">${fmtPlay(P.playSec)}</span></span>`;
  $('#menuBtn').onclick = () => openMenu();
  $('#toggle').onclick = () => { if ($('#os').style.display === 'block') showOS(false); else openLaptop(); };
  $('#hpBtn').onclick = () => PhoneUI.toggle();
  $('#fsBtn').onclick = () => toggleFullscreen(true);
  $('#acctBtn').onclick = () => openAccount();
  $('#hudBill')?.addEventListener('click', () => launch('bills'));
  $('#hudGfx').onclick = () => {
    if (typeof Gfx3D === 'undefined') return;
    const m = Gfx3D.toggleQuality();
    save(); hud();
    toast(m === 'high' ? 'Grafis 3D: HIGH (Shadow 2048, SSAO, Bloom HDR & Refleksi)' : 'Grafis 3D: LOW (Prioritas 60 FPS)');
  };
  $('#hudWifi').onclick = () => launch('netcfg');
  const c = $('#clock'); if (c) c.textContent = fmtClock(P.minutes);
  QuestSys.render();
}
function tick(min, energy = 0, focus = 0, hungerDelta = null) {
  const prevDay = P.day;
  P.minutes += min; while (P.minutes >= 1440) { P.minutes -= 1440; P.day++; }
  P.energy = Math.max(0, Math.min(100, P.energy + energy));
  P.focus = Math.max(0, Math.min(100, P.focus + focus));
  const hd = hungerDelta !== null ? hungerDelta : (min > 0 ? -Math.min(8, min * 0.14) : 0);
  P.hunger = Math.max(0, Math.min(100, (P.hunger ?? 85) + hd));
  if (P.day > prevDay) onDayAdvance();
  hud();
  Room3D.updateDayNight?.();
  Room3D.setMood?.({ hungry: P.hunger < 30, tired: P.energy < 25 });
  if (P.hunger < 25 && hd < 0) {
    beep('stomach');
    emitEvent('need:hungry');
  } else if (P.energy < 25 && energy < 0) {
    emitEvent('need:tired');
  }
}
function tired() {
  if (P.energy > 0) return false;
  toast('Kamu terlalu lelah. Kembali ke kamar lalu tidur atau minum kopi.', true); beep('err'); return true;
}
function say(t) { $('#say').textContent = t; const n = window.Kakak?.pilih().nama; if (n && typeof Room3D !== 'undefined' && String(t).startsWith(n + ':')) Room3D.bicara?.(Math.min(8, 1 + String(t).length / 16)); }
function typing() {
  const r = $('#scene'); r.classList.add('typing');
  clearTimeout(typing.t); typing.t = setTimeout(() => r.classList.remove('typing'), 1500);
  Room3D.setState('type');
  const now = Date.now();
  if (now - lastKeySfx > 85) { lastKeySfx = now; beep('key'); }
}

const SHOP_ICONS = {
  plant: 'fa-solid fa-seedling', lamp: 'fa-solid fa-lightbulb', monitor: 'fa-solid fa-desktop',
  cat: 'fa-solid fa-cat', espresso: 'fa-solid fa-mug-hot', server: 'fa-solid fa-server',
  rgb: 'fa-solid fa-wand-magic-sparkles', guitar: 'fa-solid fa-guitar',
  gamingpc: 'fa-solid fa-computer', gamingchair: 'fa-solid fa-chair',
  ac: 'fa-solid fa-wind', tv: 'fa-solid fa-tv', sofa: 'fa-solid fa-couch', fridge: 'fa-solid fa-snowflake'
};
const SHOP = [
  ['plant','Tanaman hias',80000,'+5 fokus saat peregangan'],
  ['lamp','Lampu meja',120000,'Lampu hangat & -20% lelah'],
  ['monitor','Monitor kedua',400000,'+15% gaji misi'],
  ['cat','Kucing kantor',600000,'+10 fokus tiap tidur (klik untuk elus)'],
  ['espresso','Mesin Espresso',500000,'Kopi gratis & +35 energi'],
  ['server','Mini Server Rack',950000,'+20% XP semua misi'],
  ['rgb','LED Strip RGB',250000,'Estetika kamar gaming 3D'],
  ['guitar','Gitar Akustik',300000,'Klik gitar untuk main musik (+8 fokus)'],
  ['gamingpc','PC Gaming Dual Monitor RGB',850000,'Setup kamar gaming nyata & +25% XP misi'],
  ['gamingchair','Kursi Gaming Ergonomis',450000,'Nyaman WFH berjam-jam (-25% lelah)'],
  ['ac','AC Split Inverter',650000,'Kamar sejuk (klik di kamar 3D untuk On/Off)'],
  ['tv','Smart TV 55" Ruang Santai',700000,'Hiburan ruang santai +5 fokus (klik On/Off)'],
  ['sofa','Sofa Ruang Tamu',500000,'Tempat duduk nyaman saat teman berkunjung'],
  ['fridge','Mini Kulkas Camilan',400000,'Ambil makanan gratis kapan saja saat perut lapar']
];
function room() {
  const it = P.items, eq = P.equipped || {}, sc = $('#scene');
  const has = k => !!it[k] && eq[k] !== false;
  let wrap = $('.svgwrap', sc);
  if (!wrap) { wrap = document.createElement('div'); wrap.className = 'svgwrap'; wrap.style.cssText = 'display:contents'; sc.prepend(wrap); }
  wrap.innerHTML = `<svg viewBox="0 0 600 420" role="img" aria-label="Ruang kerja DBA">
  <rect x="40" y="35" width="130" height="110" rx="6" fill="${P.minutes % 1440 > 1080 || P.minutes < 360 ? '#0b1023' : '#7dd3fc'}" stroke="#cbd5e1" stroke-width="7"/><path d="M105 35v110M40 90h130" stroke="#cbd5e1" stroke-width="4"/>
  <rect x="440" y="50" width="120" height="8" fill="#8b5e3c"/><rect x="452" y="20" width="14" height="30" fill="#f87171"/><rect x="468" y="14" width="12" height="36" fill="#38bdf8"/><rect x="482" y="24" width="16" height="26" fill="#fbbf24"/>
  <g fill="#e8eefc" font-size="12" text-anchor="middle"><rect x="240" y="30" width="120" height="62" rx="4" fill="#0f172a"/><text x="300" y="56">KEEP CALM</text><text x="300" y="76">&amp; BACKUP</text></g>
  <rect x="245" y="170" width="110" height="170" rx="30" fill="#334155"/>
  <path d="M250 320q0-110 50-110t50 110z" fill="${AVATARS[P.avatar] || AVATARS.sky}"/>
  <g class="head"><circle cx="300" cy="172" r="42" fill="#f2c29b"/><path d="M257 170q-3-52 45-50t41 50q-18-30-48-28t-38 28" fill="#2b1d16"/><circle cx="286" cy="176" r="4" fill="#222"/><circle cx="314" cy="176" r="4" fill="#222"/><path d="M289 195q11 ${P.energy > 30 ? 9 : -5} 22 0" stroke="#222" stroke-width="3" fill="none"/></g>
  <text id="zzz" x="350" y="140" fill="#fff" font-size="28">Zzz</text>
  <rect x="60" y="315" width="480" height="18" rx="5" fill="#b7793f"/><rect x="85" y="333" width="16" height="87" fill="#8b5e3c"/><rect x="499" y="333" width="16" height="87" fill="#8b5e3c"/>
  <g class="hot" data-act="laptop" tabindex="0" role="button" aria-label="Buka laptop"><path d="M232 232h136l10 76H222z" fill="#cbd5e1"/><circle cx="300" cy="268" r="12" fill="#38bdf8"/><rect x="212" y="308" width="176" height="9" rx="3" fill="#94a3b8"/><text x="300" y="360" text-anchor="middle" fill="#fff" font-size="14">Ketuk laptop untuk bekerja</text></g>
  <circle class="hand l" cx="214" cy="306" r="13" fill="#f2c29b"/><circle class="hand r" cx="386" cy="306" r="13" fill="#f2c29b"/>
  <g class="hot mug2d" data-act="coffee" tabindex="0" role="button" aria-label="Minum kopi"><rect x="440" y="284" width="30" height="31" rx="5" fill="#fff"/><path d="M470 290q17 8 0 17" stroke="#fff" stroke-width="5" fill="none"/><path class="steam" d="M450 278q-7-9 0-18m12 18q-7-9 0-18" stroke="#fff" opacity=".6" stroke-width="3" fill="none"/></g>
  ${has('plant') ? '<g><path d="M100 280q-35-20-20-55 22 12 22 45 2-48 28-52 12 32-22 62" fill="#22c55e"/><path d="M85 280h38l-6 35H91z" fill="#c2410c"/></g>' : ''}
  ${has('lamp') ? '<g><path d="M152 315V250l25-22" stroke="#e2e8f0" stroke-width="6" fill="none"/><path d="M165 215l35 14-18 22z" fill="#fbbf24"/></g>' : ''}
  ${has('monitor') || has('gamingpc') ? '<g><rect x="480" y="225" width="80" height="60" rx="4" fill="#0f172a" stroke="#cbd5e1" stroke-width="4"/><path d="M490 240h40M490 253h55M490 266h30" stroke="#34d399" stroke-width="3"/><path d="M520 285v30" stroke="#cbd5e1" stroke-width="8"/></g>' : ''}
  ${has('cat') ? '<g class="hot" data-act="petCat" fill="#f59e0b"><ellipse cx="80" cy="390" rx="38" ry="22"/><circle cx="112" cy="370" r="18"/><path d="M97 362l3-22 14 12M112 352l14-12 3 23"/><circle cx="107" cy="369" r="2.5" fill="#111"/><circle cx="119" cy="369" r="2.5" fill="#111"/></g>' : ''}
  ${has('espresso') ? '<g class="hot" data-act="coffee"><rect x="500" y="280" width="32" height="35" rx="4" fill="#ef4444"/><rect x="505" y="286" width="22" height="10" fill="#1e293b"/></g>' : ''}
  ${has('server') ? '<g><rect x="18" y="220" width="44" height="95" rx="4" fill="#0f172a" stroke="#475569" stroke-width="2"/><circle cx="30" cy="240" r="3" fill="#34d399"/><circle cx="42" cy="240" r="3" fill="#38bdf8"/><circle cx="30" cy="262" r="3" fill="#34d399"/></g>' : ''}
  </svg>`;
  $$('#scene [data-act]').forEach(e => { e.onclick = () => ACT[e.dataset.act](); e.onkeydown = k => { if (k.key === 'Enter' || k.key === ' ') { k.preventDefault(); e.onclick(); } }; });
  if (!P.lite && $('#os').style.display !== 'block' && !(typeof World3D !== 'undefined' && World3D.isActive())) {
    Room3D.mount(sc).then(ok => {
      sc.classList.toggle('is3d', ok);
      Room3D.setMood?.({ hungry: (P.hunger ?? 85) < 30, tired: P.energy < 25 });
    });
  } else {
    Room3D.unmount(); sc.classList.remove('is3d');
  }
  const cBtn = $('[data-room=coffee]');
  if (cBtn) cBtn.innerHTML = `<i class="fa-solid fa-mug-hot"></i> ${it.espresso ? 'Espresso' : 'Kopi'}`;
}
// Cegah tombol aksi ditekan beruntun saat animasinya masih berjalan
let busyUntil = 0;
function busy() { if (Date.now() < busyUntil) return true; busyUntil = Date.now() + 3500; return false; }
const ACT = {
  laptop: () => openLaptop(),
  takePhone: () => PhoneUI.toggle(),
  tutor: () => window.openMapTutor?.(),
  bareng: () => window.Bareng?.buka(),
  menu: () => openMenu(),
  decor: () => openDecor(),
  wardrobe: () => openWardrobe(),
  visitor: () => openVisitorPicker(),
  outside() { window.Akhir.pintu(); },
  light() {
    const on = Room3D.toggle ? Room3D.toggle('light') : !(P.roomDev.light !== false);
    P.roomDev.light = on; beep('switch'); save();
    say(on ? 'Lampu kamar dinyalakan.' : 'Lampu kamar dimatikan.');
  },
  ac() {
    if (!P.items.ac) return openDecor();
    const on = Room3D.toggle ? Room3D.toggle('ac') : !P.roomDev.ac;
    P.roomDev.ac = on; beep('switch'); AmbientAudio.sync(); if (on) tick(2, 0, 5, 0); save();
    say(on ? 'AC kamar menyala sejuk! (+5 fokus)' : 'AC kamar dimatikan.');
  },
  tv() {
    if (!P.items.tv) return openDecor();
    const on = Room3D.toggle ? Room3D.toggle('tv') : !P.roomDev.tv;
    P.roomDev.tv = on; beep('switch'); AmbientAudio.sync(); if (on) tick(5, 0, 6, 0); save();
    say(on ? 'Smart TV menyala di ruang santai! (+6 fokus)' : 'Smart TV dimatikan.');
  },
  gamingpc() {
    if (!P.items.gamingpc) return openDecor();
    const on = Room3D.toggle ? Room3D.toggle('pc') : !P.roomDev.pc;
    P.roomDev.pc = on; beep('switch'); save();
    say(on ? 'PC Gaming RGB menyala! Siap ngoding ngebut.' : 'PC Gaming masuk mode sleep.');
    if (on) showOS(true);
  },
  coffee() {
    if (busy()) return;
    const free = !!P.items.espresso;
    if (!free && P.money < 10000) return toast('Saldo RAIE tidak cukup untuk kopi (Rp10.000)', true);
    if (!free) { P.money -= 10000; logRaie(-10000, 'Kopi Hangat Kamar'); }
    const s = $('#scene'); s.classList.remove('drinking'); void s.offsetWidth; s.classList.add('drinking');
    setTimeout(() => s.classList.remove('drinking'), 2300);
    Room3D.setState('coffee');
    tick(10, free ? 35 : 25, free ? 20 : 15, 6);
    say(free ? 'Espresso buatan sendiri! Semangat penuh!' : 'Kopi hangat nikmat. Semangat lagi!');
    beep('ok'); save(); QuestSys.complete('q2_need');
  },
  cook() {
    if (busy()) return;
    const useStock = (P.fridgeStock || 0) > 0;
    if (!useStock && P.money < 12000) return toast('Stok kulkas habis & saldo RAIE kurang (Rp12.000). Belanja di Tagihan & Dapur!', true);
    if (useStock) P.fridgeStock--;
    else { P.money -= 12000; logRaie(-12000, 'Bahan Masak Dapur Mini'); }
    Room3D.perform('cook');
    tick(15, 18, 8, 55);
    say(useStock ? `Masak mi hangat dari stok kulkas (sisa ${P.fridgeStock}). Kenyang banget!` : 'Masak mi instan & telur di dapur mini! Perut kenyang.');
    beep('cook'); save(); QuestSys.complete('q2_need');
  },
  sleep() {
    const s = $('#scene'); if (s.classList.contains('sleeping')) return;
    s.classList.add('sleeping'); Room3D.setState('sleep'); say('Tidur nyenyak dulu...');
    setTimeout(() => {
      s.classList.remove('sleeping'); Room3D.setState('sit');
      P.energy = 100; P.focus = Math.min(100, 90 + (P.items.cat ? 10 : 0));
      P.hunger = Math.max(20, (P.hunger ?? 80) - 18);
      P.day++; P.minutes = 480;
      onDayAdvance();
      room(); say('Selamat pagi! Cek Email Tugas, Freelance Hub, atau sarapan dulu sebelum WFH.'); save();
    }, 3000);
  },
  stretch() {
    const s = $('#scene'); s.classList.remove('stretching'); void s.offsetWidth; s.classList.add('stretching');
    setTimeout(() => s.classList.remove('stretching'), 2300);
    Room3D.setState('stretch');
    tick(15, 5, 20 + (P.items.plant ? 5 : 0), -4);
    say('Peregangan bikin badan segar dan fokus kembali!'); save();
  },
  walk() {
    const x = -0.8 + Math.random() * 4.5, z = -0.4 + Math.random() * 3.0;
    Room3D.setState('walk', { x, z });
    say(Room3D.isActive() ? 'Jalan-jalan di kamar (klik lantai juga bisa!)' : 'Berjalan sebentar merilekskan pikiran...');
  },
  eat() {
    if (busy()) return;
    const useStock = !!P.items.fridge && (P.fridgeStock || 0) > 0;
    if (!useStock && P.money < 8000) return toast('Saldo RAIE tidak cukup untuk makanan (Rp8.000)', true);
    if (useStock) P.fridgeStock--;
    else { P.money -= 8000; logRaie(-8000, 'Roti Isi Kamar'); }
    Room3D.perform('eat');
    tick(10, 20, 6, 38);
    say(useStock ? `Ambil makanan dari mini kulkas (sisa stok: ${P.fridgeStock}).` : 'Nyam... roti isi hangat, perut kenyang & energi naik!');
    beep('ok'); save(); QuestSys.complete('q2_need');
  },
  water() { if (busy()) return; Room3D.perform('water'); tick(3, 5, 5, 8); say('Segar! Tetap terhidrasi saat WFH.'); save(); },
  read() { if (busy()) return; Room3D.perform('read'); tick(20, -3, 12, -3); say('Baca buku database sebentar. (+12 fokus)'); save(); },
  plant() { if (busy()) return; Room3D.perform('plant'); tick(5, 0, 6, -1); say('Tanamannya segar lagi. (+6 fokus)'); save(); },
  dance() { Room3D.setState('dance'); say('Joget sebentar biar tidak kaku!'); },
  petCat() { if (busy()) return; Room3D.perform('petCat'); tick(5, 0, 5, 0); beep('purr'); say('Meong~ Kucingnya senang dielus! (+5 fokus)'); save(); },
  feedCat() {
    if (!P.items.cat) return openDecor();
    if (busy()) return;
    const useStock = (P.catFood || 0) > 0;
    if (!useStock && P.money < 10000) return toast('Makanan kucing habis & saldo RAIE kurang (Rp10.000). Belanja di Tagihan & Dapur!', true);
    if (useStock) P.catFood--;
    else { P.money -= 10000; logRaie(-10000, 'Pakan Kucing'); }
    Room3D.perform('feedCat');
    tick(5, 2, 12, 0); P.xp += 5; beep('purr');
    say(useStock ? `Kucing makan dengan lahap! (+12 fokus, sisa pakan: ${P.catFood})` : 'Kucing makan lahap banget! (+12 fokus, +5 XP)');
    save();
  },
  playGuitar() { tick(10, -2, 8, -2); beep('guitar'); Room3D.setState('wave'); say('Genjreng gitar sebentar... pikiran langsung segar! (+8 fokus)'); save(); },
  social: () => PhoneUI.show('whatsapp'),
  phone: () => PhoneUI.show('call'),
  shop: () => openDecor()
};

function openWardrobe() {
  const m = $('#modal');
  const outfits = [
    ['casual', 'Kaos Santai', 'Santai untuk WFH harian'],
    ['hoodie', 'Hoodie Developer', 'Gaya programmer favorit'],
    ['blazer', 'Blazer DBA Pro', 'Rapi untuk meeting klien'],
    ['cyber', 'Jaket Cyber', 'Aksen neon gaya gamer'],
    ['pajama', 'Piyama WFH', 'Super nyaman kerja dari kamar']
  ];
  const hairs = [['short', 'Pendek'], ['spiky', 'Spiky'], ['long', 'Panjang'], ['bob', 'Bob'], ['ponytail', 'Kuncir']];
  const hColors = [['#231712', 'Hitam'], ['#4a2c1d', 'Cokelat'], ['#c27824', 'Pirang'], ['#1e3a8a', 'Biru'], ['#e11d48', 'Merah'], ['#e2e8f0', 'Silver']];
  m.innerHTML = `<div class="mbox" style="max-width:480px">
    <div class="row" style="margin-bottom:8px"><h3 style="flex:1;margin:0"><i class="fa-solid fa-shirt"></i> Lemari Pakaian &amp; Gaya Karakter 3D</h3><button data-close><i class="fa-solid fa-xmark"></i></button></div>
    <div class="card"><b><i class="fa-solid fa-vest"></i> Pilih Outfit / Pakaian</b>
      <div style="display:grid;gap:6px;margin-top:6px">${outfits.map(([id, n, d]) => `<button data-out="${id}" class="${(P.outfit || 'casual') === id ? 'pri' : ''}" style="justify-content:space-between"><span><b>${n}</b> · <span style="opacity:.8;font-size:12px">${d}</span></span>${(P.outfit || 'casual') === id ? '<i class="fa-solid fa-check"></i>' : ''}</button>`).join('')}</div>
    </div>
    <div class="card"><b><i class="fa-solid fa-palette"></i> Warna Baju Utama</b>
      <div class="swatches">${Object.entries(AVATARS).map(([k, hex]) => `<button data-avc="${k}" style="background:${hex}" class="${(P.avatar || 'sky') === k ? 'on' : ''}" aria-label="${k}"></button>`).join('')}</div>
    </div>
    <div class="card"><b><i class="fa-solid fa-user"></i> Pilih Tampilan</b><div class="row" style="margin-top:6px"><button data-look="m" style="flex:1"><i class="fa-solid fa-mars"></i> Cowok ganteng</button><button data-look="f" style="flex:1"><i class="fa-solid fa-venus"></i> Cewek cantik</button></div></div>
    <div class="card"><b><i class="fa-solid fa-scissors"></i> Gaya &amp; Warna Rambut</b>
      <div class="row" style="margin:6px 0">${hairs.map(([id, n]) => `<button data-hs="${id}" class="${(P.hairStyle || 'short') === id ? 'pri' : ''}">${n}</button>`).join('')}</div>
      <div class="swatches">${hColors.map(([hex, n]) => `<button data-hc="${hex}" style="background:${hex}" class="${(P.hairColor || '#231712') === hex ? 'on' : ''}" title="${n}"></button>`).join('')}</div>
    </div>
  </div>`;
  m.hidden = false;
  const close = () => { m.hidden = true; };
  $('[data-close]', m).onclick = close;
  m.onclick = e => { if (e.target === m) close(); };
  $$('[data-out]', m).forEach(b => b.onclick = () => { P.outfit = b.dataset.out; Room3D.syncProps(); save(); QuestSys.complete('q8_style'); openWardrobe(); toast('Outfit karakter diperbarui!'); });
  $$('[data-avc]', m).forEach(b => b.onclick = () => { P.avatar = b.dataset.avc; Room3D.syncProps(); room(); save(); QuestSys.complete('q8_style'); openWardrobe(); });
  $$('[data-look]', m).forEach(b => b.onclick = () => { const f = b.dataset.look === 'f'; P.hairStyle = f ? 'ponytail' : 'short'; P.hairColor = f ? '#4a2c1d' : '#231712'; P.avatar = P.avatar || 'sky'; Room3D.syncProps(); save(); QuestSys.complete('q8_style'); openWardrobe(); });
  $$('[data-hs]', m).forEach(b => b.onclick = () => { P.hairStyle = b.dataset.hs; Room3D.syncProps(); save(); openWardrobe(); });
  $$('[data-hc]', m).forEach(b => b.onclick = () => { P.hairColor = b.dataset.hc; Room3D.syncProps(); save(); openWardrobe(); });
}

function openMenu() {
  const m = $('#modal'), ori = P.orient || 'auto', w = P.weather || 'cerah';
  m.innerHTML = `<div class="mbox" style="max-width:500px">
    <div class="row" style="margin-bottom:10px">
      <h3 style="flex:1;margin:0"><i class="fa-solid fa-gamepad"></i> Menu Utama · DBA Simulator</h3>
      <span class="tag"><i class="fa-solid fa-stopwatch"></i> ${fmtPlay(P.playSec)}</span>
      <button data-close><i class="fa-solid fa-xmark"></i></button>
    </div>
    <div style="display:grid;gap:8px">
      <button class="pri" id="mResume"><i class="fa-solid fa-play"></i> Lanjutkan Main</button>
      ${!P.igFollowClaimed ? `<button id="mIgPromo" style="background:linear-gradient(90deg,#f59e0b,#ec4899,#8b5cf6);color:#fff;border:0;font-weight:800"><i class="fa-brands fa-instagram"></i> Follow @raihanevermore · GRATIS Rp1.000.000 RAIE!</button>` : ''}
      <button id="mPrem" class="sponsor-btn"><i class="fa-solid fa-star"></i> ${SmartAd.hasPass() ? `Boost Sponsor aktif (${SmartAd.minsLeft()} mnt) · XP +50%` : 'Dukung Sponsor (opsional) · +Rp25.000 RAIE & XP +50%'}</button>
      <div class="row">
        <button id="mLap" style="flex:1"><i class="fa-solid fa-laptop-code"></i> Laptop OS</button>
        <button id="mTutor" style="flex:1"><i class="fa-solid fa-chalkboard-user"></i> Kak Dini</button>
      </div>
      <div class="row">
        <button id="mMat" style="flex:1"><i class="fa-solid fa-book-open"></i> Materi Lengkap</button>
        <button id="mWard" style="flex:1"><i class="fa-solid fa-shirt"></i> Lemari</button>
      </div>
      <div class="row">
        <button id="mFree" style="flex:1"><i class="fa-solid fa-briefcase"></i> Freelance</button>
        <button id="mBills" style="flex:1"><i class="fa-solid fa-file-invoice-dollar"></i> Tagihan</button>
        <button id="mInc" style="flex:1"><i class="fa-solid fa-triangle-exclamation" style="color:var(--bad)"></i> Insiden</button>
      </div>
      <div class="row">
        <button id="mExam" style="flex:1"><i class="fa-solid fa-graduation-cap"></i> Ujian/Sandbox</button>
        <button id="mDuel" style="flex:1"><i class="fa-solid fa-bolt" style="color:var(--warn)"></i> Duel 60d</button>
      </div>
      <div class="row">
        <button id="mVis" style="flex:1"><i class="fa-solid fa-user-check"></i> Panggil Senior</button>
        <button id="mMabar" style="flex:1"><i class="fa-solid fa-user-group"></i> Mabar</button>
      </div>
      <div class="row">
        <button id="mDecor" style="flex:1"><i class="fa-solid fa-couch"></i> Kamar Gaming</button>
        <button id="mStore" style="flex:1"><i class="fa-solid fa-bag-shopping"></i> Toko OS &amp; HP</button>
        <button id="mRaie" style="flex:1"><i class="fa-solid fa-wallet"></i> RAIE Pay</button>
      </div>
      <div class="row">
        <button id="mPriv" style="flex:1"><i class="fa-solid fa-user-secret"></i> Browser Privat</button>
        <button id="mNet" style="flex:1"><i class="fa-solid fa-wifi"></i> Wi-Fi &amp; Waktu</button>
      </div>
      <div class="card" style="margin:2px 0;padding:10px">
        <b style="font-size:12.5px"><i class="fa-solid fa-expand"></i> Orientasi Layar</b>
        <div class="row" style="margin-top:6px">
          <button id="mFs" class="pri" style="flex:1"><i class="fa-solid fa-expand"></i> ${document.fullscreenElement ? 'Lepas Fullscreen' : 'Fullscreen + Horiz'}</button>
          <button data-ori="auto" class="${ori === 'auto' ? 'pri' : ''}">Auto</button>
          <button data-ori="landscape" class="${ori === 'landscape' ? 'pri' : ''}">Horiz</button>
          <button data-ori="portrait" class="${ori === 'portrait' ? 'pri' : ''}">Vert</button>
        </div>
      </div>
      <div class="row">
        <button id="mStory" style="flex:1"><i class="fa-solid fa-film"></i> Cerita</button>
        <button id="mGfx" style="flex:1"><i class="fa-solid fa-wand-magic-sparkles"></i> ${typeof Gfx3D !== 'undefined' && Gfx3D.quality() === 'high' ? 'Grafis: High' : 'Grafis: Low'}</button>
        <button id="m3d" style="flex:1"><i class="fa-solid fa-cube"></i> ${P.lite ? '2D Ringan' : '3D Aktif'}</button>
        <button id="mBgm" style="flex:1"><i class="fa-solid fa-music"></i> ${BGM.isOn() ? 'Lo-Fi: On' : 'Lo-Fi: Off'}</button>
      </div>
      <div class="row">
        <button id="mProf" style="flex:1"><i class="fa-solid fa-user"></i> Profil &amp; Login</button>
        <button id="mSet" style="flex:1"><i class="fa-solid fa-sliders"></i> Audio &amp; Pengaturan</button>
      </div>
    </div>
  </div>`;
  m.hidden = false;
  const close = () => { m.hidden = true; };
  $('[data-close]', m).onclick = $('#mResume', m).onclick = close;
  m.onclick = e => { if (e.target === m) close(); };
  $('#mIgPromo', m)?.addEventListener('click', () => { close(); window.claimInstagramPromo?.(); });
  $('#mPrem', m).onclick = () => { close(); SmartAd.claimBonus(); };
  $('#mLap', m).onclick = () => { close(); openLaptop(); };
  $('#mTutor', m).onclick = () => { close(); window.openMapTutor?.(); };
  $('#mMat', m).onclick = () => { close(); launch('materi'); };
  $('#mWard', m).onclick = () => { close(); openWardrobe(); };
  $('#mFree', m).onclick = () => { close(); launch('freelance'); };
  $('#mBills', m).onclick = () => { close(); launch('bills'); };
  $('#mInc', m).onclick = () => { close(); launch('incident'); };
  $('#mExam', m).onclick = () => { close(); launch('exam'); };
  $('#mDuel', m).onclick = () => { close(); launch('duel'); };
  $('#mMabar', m).onclick = () => window.Mabar.buka();
  $('#mVis', m).onclick = () => { close(); openVisitorPicker(); };
  $('#mDecor', m).onclick = () => { close(); openDecor(); };
  $('#mStore', m).onclick = () => { close(); launch('shop'); };
  $('#mRaie', m).onclick = () => { close(); launch('raie'); };
  $('#mPriv', m).onclick = () => { close(); P.net ||= {}; P.net.priv = true; save(); launch('browser'); };
  $('#mNet', m).onclick = () => { close(); launch('netcfg'); };
  $('#mFs', m).onclick = () => { toggleFullscreen(true); setTimeout(openMenu, 200); };
  $$('[data-ori]', m).forEach(b => b.onclick = () => { applyOrientation(b.dataset.ori); save(); openMenu(); toast(`Orientasi: ${b.dataset.ori}`); });
  $('#mStory', m).onclick = () => { close(); window.StoryIntro?.start(); };
  $('#mGfx', m).onclick = () => { if (typeof Gfx3D !== 'undefined') { const q = Gfx3D.toggleQuality(); save(); hud(); openMenu(); toast(q === 'high' ? 'Grafis 3D: HIGH (Bloom + SSAO + Shadow 2048)' : 'Grafis 3D: LOW (60 FPS Mobile)'); } };
  $('#m3d', m).onclick = () => { P.lite = !P.lite; save(); room(); openMenu(); };
  $('#mBgm', m).onclick = () => { BGM.toggle(); P.bgm = BGM.isOn(); save(); openMenu(); };
  $('#mProf', m).onclick = () => openAccount();
  $('#mSet', m).onclick = () => { close(); launch('settings'); };
}

function openDecor() {
  const m = $('#modal');
  P.roomCfg ||= { wall: 'navy', floor: 'keramik' };
  P.equipped ||= {};
  const walls = [['navy', 'Navy'], ['cream', 'Krem Hangat'], ['sage', 'Sage'], ['cyber', 'Gaming Cyber'], ['loft', 'Loft Bata'], ['pink', 'Pink Lembut', 150000], ['putih', 'Putih Gading', 150000], ['langit', 'Biru Langit', 150000]];
  const floors = [['keramik', 'Keramik'], ['oak', 'Kayu Oak'], ['walnut', 'Walnut Gelap'], ['slate', 'Batu Slate'], ['marble', 'Marmer']];
  m.innerHTML = `<div class="mbox" style="max-width:520px">
    <div class="row" style="margin-bottom:8px"><h3 style="flex:1;margin:0"><i class="fa-solid fa-couch"></i> Kamar Gaming &amp; Perlengkapan 3D</h3><span class="tag ok">RAIE Rp${P.money.toLocaleString('id')}</span><button data-close><i class="fa-solid fa-xmark"></i></button></div>
    <div class="card"><b><i class="fa-solid fa-toggle-on"></i> Kontrol Perangkat Kamar</b>
      <div class="row" style="margin-top:6px">
        <button id="dvLight" class="${P.roomDev?.light !== false ? 'pri' : ''}"><i class="fa-solid fa-lightbulb"></i> Lampu: ${P.roomDev?.light !== false ? 'ON' : 'OFF'}</button>
        ${P.items.ac ? `<button id="dvAc" class="${P.roomDev?.ac ? 'pri' : ''}"><i class="fa-solid fa-wind"></i> AC: ${P.roomDev?.ac ? 'ON' : 'OFF'}</button>` : ''}
        ${P.items.tv ? `<button id="dvTv" class="${P.roomDev?.tv ? 'pri' : ''}"><i class="fa-solid fa-tv"></i> TV: ${P.roomDev?.tv ? 'ON' : 'OFF'}</button>` : ''}
      </div>
    </div>
    <div class="card"><b><i class="fa-solid fa-bag-shopping"></i> Raipee</b><div class="mut">Perabot, hiasan, cat, dan renovasi. Diantar ke depan rumah.</div><button class="pri" data-raipee>Buka Raipee di HP</button></div>
    <div class="card"><b><i class="fa-solid fa-fill-drip"></i> Cat Dinding 3D</b><div class="row" style="margin-top:6px">${walls.map(([k, n, h]) => `<button data-wall="${k}" data-price="${h || 0}" class="${(P.roomCfg.wall || 'navy') === k ? 'pri' : ''}">${n}${h && !P.wallOwned?.[k] ? ` · Rp${h.toLocaleString('id')}` : ''}</button>`).join('')}</div></div>
    <div class="card"><b><i class="fa-solid fa-border-all"></i> Gaya Lantai 3D</b><div class="row" style="margin-top:6px">${floors.map(([k, n]) => `<button data-fl="${k}" class="${(P.roomCfg.floor || 'keramik') === k ? 'pri' : ''}">${n}</button>`).join('')}</div></div>
    <div class="card"><b><i class="fa-solid fa-box-open"></i> Perlengkapan (Beli, Pasang &amp; Gunakan)</b>
      ${SHOP.map(([id, name, price, desc]) => {
        const owned = !!P.items[id], eq = P.equipped[id] !== false;
        return `<div class="row" style="margin-top:8px;padding-top:8px;border-top:1px solid var(--line)">
          <span style="width:28px;text-align:center;font-size:18px;color:var(--acc)"><i class="${SHOP_ICONS[id] || 'fa-solid fa-cube'}"></i></span>
          <div style="flex:1"><b>${esc(name)}</b><div class="mut" style="font-size:11.5px">${esc(desc)}</div></div>
          ${owned && eq && ['fridge', 'plant', 'server', 'guitar', 'cat'].includes(id) ? `<button data-mv="${id}" aria-label="Geser ${esc(name)}"><i class="fa-solid fa-up-down-left-right"></i> Geser</button>` : ''}
          ${owned ? `<button data-eq="${id}" class="${eq ? 'pri' : ''}">${eq ? '<i class="fa-solid fa-check"></i> Dipasang' : 'Simpan'}</button>` : `<button class="pri" data-dbuy="${id}">Rp${price.toLocaleString('id')}</button>`}
        </div>`;
      }).join('')}
    </div>
  </div>`;
  m.hidden = false;
  const close = () => { m.hidden = true; };
  $('[data-close]', m).onclick = close;
  m.onclick = e => { if (e.target === m) close(); };
  const seeIt = k => { if (Room3D.isActive()) { m.hidden = true; if (k !== 'light') Room3D.focus(k); } else openDecor(); };
  $('#dvLight', m).onclick = () => { ACT.light(); seeIt('light'); };
  $('#dvAc', m)?.addEventListener('click', () => { ACT.ac(); seeIt('ac'); });
  $('#dvTv', m)?.addEventListener('click', () => { ACT.tv(); seeIt('tv'); });
  $('[data-raipee]', m)?.addEventListener('click', () => { m.hidden = true; if (document.querySelector('#os')?.style.display === 'block') showOS(false); PhoneUI.show('raipee'); });
  $$('[data-wall]', m).forEach(b => b.onclick = () => { const h = +b.dataset.price; if (h && !P.wallOwned?.[b.dataset.wall]) { if (P.money < h) return toast('Saldo RAIE belum cukup!', true); P.money -= h; (P.wallOwned ||= {})[b.dataset.wall] = 1; logRaie(-h, 'Cat tembok baru'); beep('ok'); } P.roomCfg.wall = b.dataset.wall; Room3D.syncProps(); save(); QuestSys.complete('q8_style'); openDecor(); });
  $$('[data-fl]', m).forEach(b => b.onclick = () => { P.roomCfg.floor = b.dataset.fl; Room3D.syncProps(); save(); QuestSys.complete('q8_style'); openDecor(); });
  $$('[data-mv]', m).forEach(b => b.onclick = () => openMove(b.dataset.mv));
  $$('[data-eq]', m).forEach(b => b.onclick = () => { const k = b.dataset.eq; P.equipped[k] = P.equipped[k] === false ? true : false; Room3D.syncProps(); room(); save(); openDecor(); });
  $$('[data-dbuy]', m).forEach(b => b.onclick = () => {
    const s = SHOP.find(x => x[0] === b.dataset.dbuy);
    if (P.money < s[2]) return toast('Saldo RAIE belum cukup!', true);
    if (Kirim.dipesan(s[0])) return toast('Sudah dipesan, tunggu kurirnya.');
    P.money -= s[2]; logRaie(-s[2], `Beli online ${s[1]}`); beep('ok'); Kirim.order(s[0], s[1]); openDecor();
  });
}

let speedChallenge = null;
function startSpeedChallenge() {
  const pool = missions().filter(m => m.app === 'sql');
  const pick = pool[Math.floor(Math.random() * pool.length)];
  if (!pick) return;
  clearInterval(speedChallenge?.timer);
  speedChallenge = { id: pick.id, left: 90, timer: null };
  accept(pick.id);
  loadEngine(true);
  toast(`TANTANGAN CEPAT (90 detik): "${pick.title}"! Hadiah: +Rp100.000 RAIE & +100 XP`);
  speedChallenge.timer = setInterval(() => {
    if (!speedChallenge) return;
    speedChallenge.left--;
    if (speedChallenge.left === 30) toast('Sisa 30 detik untuk Tantangan Cepat!');
    if (speedChallenge.left <= 0) {
      clearInterval(speedChallenge.timer); speedChallenge = null;
      toast('Waktu Tantangan Cepat habis! Coba lagi nanti.', true); beep('err');
    }
  }, 1000);
}

/* ---------- Manajer jendela (True Fullscreen bebas header, Belah Layar & System Tray) ---------- */
const APPS = {
  mail: ['Email Tugas', 'mail'], materi: ['Materi Lengkap', 'book-open'], sql: ['SQL Workbench', 'mysql'], code: ['VS Code IDE', 'vscode'],
  browser: ['Browser', 'chrome'], term: ['Terminal', 'linux'], erd: ['ER Diagram', 'postgresql'], monitor: ['Monitor Server', 'activity'],
  users: ['User & Akses', 'shield-check'], backup: ['Backup & File', 'hard-drive'], files: ['File Explorer', 'folder'], review: ['Review & Kuis', 'brain'],
  raie: ['RAIE Wallet', 'wallet'], netcfg: ['Wi-Fi & Waktu', 'globe'], social: ['Teman & Chat', 'users'], phone: ['Telepon', 'phone'],
  shop: ['Toko & Upgrade', 'shopping-cart'], board: ['Peringkat', 'trophy'], settings: ['Pengaturan', 'settings']
};
if (typeof EXTRA_APP_META !== 'undefined') Object.assign(APPS, EXTRA_APP_META);
if (typeof CAREER_APP_META !== 'undefined') Object.assign(APPS, CAREER_APP_META);
if (typeof SOCIAL_DESKTOP_META !== 'undefined') Object.assign(APPS, SOCIAL_DESKTOP_META);
// tidak dipajang di desktop (tautan internal antar aplikasi tetap bisa membukanya)
const HIDDEN_APPS = new Set(['instagram', 'whatsapp', 'threads', 'youtube', 'herd', 'duel', 'phone', 'xampp', 'bills', 'files', 'browser']);

function fmtClock(mins) {
  const h24 = Math.floor(mins / 60) % 24, mm = String(mins % 60).padStart(2, '0');
  if (P.sys?.h12) { const ap = h24 >= 12 ? 'PM' : 'AM', h12 = h24 % 12 || 12; return `${h12}:${mm} ${ap}`; }
  return `${String(h24).padStart(2, '0')}:${mm}`;
}
const open = {}; let z = 1;
function syncWinFull() {
  const osOn = $('#os')?.style.display === 'block';
  const hasMax = osOn && Object.values(open).some(w => w && w.style.display !== 'none' && w.classList.contains('max'));
  document.body.classList.toggle('win-full', !!hasMax);
}
// Buka komputer lewat adegan 3D: karakter duduk dan kamera masuk ke layar
let laptopBusy = false;
function openLaptop() {
  if (typeof World3D !== 'undefined' && World3D.isActive()) return toast('Laptop ada di kamar. Pulang dulu lewat pintu rumah.', true);
  if ($('#os').style.display === 'block') return;
  if (typeof Room3D === 'undefined' || !Room3D.isActive()) return showOS(true);
  if (laptopBusy) return;
  laptopBusy = true;
  Room3D.toLaptop(() => { laptopBusy = false; showOS(true); $('#os').classList.add('from3d'); setTimeout(() => $('#os').classList.remove('from3d'), 700); });
}
function showOS(on) {
  $('#os').style.display = on ? 'block' : 'none';
  $('#room').style.display = on ? 'none' : 'flex';
  if (on) { Room3D.unmount(); desktop(); taskbar(); } else room();
  syncWinFull(); hud(); beep();
}
function desktop() {
  const left = missions().filter(m => !P.done[m.id]).length, due = dueReviews().length, reqs = Object.keys(friendReqs).length;
  const badge = k => (k === 'mail' && left) ? left : (k === 'review' && due) ? due : (k === 'social' && reqs) ? reqs : 0;
  $('#desk').innerHTML = Object.entries(APPS).filter(([k]) => !HIDDEN_APPS.has(k)).map(([k, [n, i]]) => `<button class="dico" data-app="${k}"><span class="aico">${logo(i)}</span>${n}${badge(k) ? `<span class="badge">${badge(k)}</span>` : ''}</button>`).join('');
  $$('#desk [data-app]').forEach(b => b.onclick = () => launch(b.dataset.app));
}
function taskbar() {
  syncWinFull();
  const top = Object.values(open).sort((a, b) => b.style.zIndex - a.style.zIndex)[0];
  const wifiOn = P.sys?.wifiOn !== false;
  const isWinFull = document.body.classList.contains('win-full');
  $('#task').innerHTML = `<button id="home" aria-label="Desktop">${ic('layout-grid')}</button>` +
    (isWinFull ? `<button id="exitWinFull" class="tray-btn" style="border-color:var(--acc);color:var(--acc)" title="Keluar mode layar penuh aplikasi"><i class="fa-solid fa-compress"></i> Keluar Full</button>` : '') +
    Object.entries(open).map(([k, w]) => `<button data-t="${k}" class="${w === top && w.style.display !== 'none' ? 'on' : ''}">${logo(APPS[k][1])}${APPS[k][0]}</button>`).join('') +
    `<button id="trayAi" class="tray-btn" style="margin-left:auto" title="AI Pemantau Layar (Auto-Voice)"><i class="fa-solid fa-headset" style="color:${P.autoVoice !== false ? 'var(--ok)' : 'var(--mut)'}"></i> AI</button>` +
    `<button id="trayWifi" class="tray-btn" title="Atur Wi-Fi & IP"><i class="fa-solid fa-wifi" style="color:${wifiOn ? 'var(--ok)' : 'var(--bad)'}"></i> ${wifiOn ? esc((P.sys?.ssid || 'DBA-Home-5G').slice(0, 12)) : 'Offline'}</button>` +
    `<button id="clock" class="tray-btn" title="Atur Waktu"><i class="fa-regular fa-clock"></i> ${fmtClock(P.minutes)}</button>` +
    `<button id="daya" class="tray-btn" title="Daya" aria-label="Menu daya"><i class="fa-solid fa-power-off"></i></button>`;
  $('#home').onclick = () => { Object.values(open).forEach(w => w.style.display = 'none'); taskbar(); };
  $('#exitWinFull')?.addEventListener('click', () => {
    Object.values(open).forEach(w => {
      w.classList.remove('max');
      const mb = $('[data-w=max]', w);
      if (mb) mb.innerHTML = '<i class="fa-solid fa-expand"></i>';
    });
    taskbar();
  });
  $$('#task [data-t]').forEach(b => b.onclick = () => launch(b.dataset.t));
  $('#trayAi').onclick = () => { P.autoVoice = P.autoVoice === false; save(); taskbar(); toast(P.autoVoice ? 'AI Pemantau Layar aktif' : 'AI Pemantau Layar dimatikan'); };
  $('#trayWifi').onclick = () => launch('netcfg');
  $('#clock').onclick = () => launch('netcfg');
  hud();
}
function launch(k) {
  if (k === 'dane') k = 'raie';
  if (!APPS[k] || !RENDER[k]) return;
  if (typeof World3D !== 'undefined' && World3D.isActive()) return toast('Laptop ada di kamar. Pulang dulu lewat pintu rumah.', true);
  if ($('#os').style.display !== 'block') showOS(true);
  let w = open[k];
  if (!w) {
    const i = Object.keys(open).length;
    w = open[k] = document.createElement('section'); w.className = 'win';
    const W = Math.min(820, innerWidth - 36), H = Math.min(580, innerHeight - 115);
    Object.assign(w.style, { width: W + 'px', height: H + 'px', left: Math.max(8, Math.min(96 + i * 26, innerWidth - W - 8)) + 'px', top: (8 + (i % 5) * 16) + 'px' });
    w.innerHTML = `<header class="tbar">${logo(APPS[k][1])}<b>${APPS[k][0]}</b>
      <button class="wctl" data-w="sl" title="Belah layar kiri"><i class="fa-solid fa-table-columns"></i></button>
      <button class="wctl" data-w="sr" title="Belah layar kanan"><i class="fa-solid fa-columns"></i></button>
      <button class="wctl" data-w="max" title="Layar penuh aplikasi (sembunyikan header)"><i class="fa-solid fa-expand"></i></button>
      <button class="wctl" data-w="min" aria-label="Kecilkan"><i class="fa-solid fa-minus"></i></button>
      <button class="wctl" data-w="x" aria-label="Tutup"><i class="fa-solid fa-xmark"></i></button></header><div class="body"></div>`;
    $('#os').append(w);
    w.addEventListener('pointerdown', () => { w.style.zIndex = ++z; });
    const setMode = mode => {
      const was = w.classList.contains(mode);
      w.classList.remove('max', 'snap-l', 'snap-r');
      if (!was && mode) w.classList.add(mode);
      $('[data-w=max]', w).innerHTML = w.classList.contains('max') ? '<i class="fa-solid fa-compress"></i>' : '<i class="fa-solid fa-expand"></i>';
      taskbar();
    };
    $('[data-w=sl]', w).onclick = () => setMode('snap-l');
    $('[data-w=sr]', w).onclick = () => setMode('snap-r');
    $('[data-w=max]', w).onclick = () => setMode('max');
    $('.tbar', w).ondblclick = e => { if (!e.target.closest('button')) setMode('max'); };
    $('[data-w=x]', w).onclick = () => { w.remove(); delete open[k]; taskbar(); };
    $('[data-w=min]', w).onclick = () => { w.style.display = 'none'; taskbar(); };
    drag(w, $('.tbar', w));
    RENDER[k]($('.body', w));
  } else RENDER[k]($('.body', w));
  w.style.display = 'flex'; w.style.zIndex = ++z; taskbar(); beep();
  emitEvent('app:' + k);
}
function drag(w, h) {
  h.onpointerdown = e => {
    if (e.target.closest('button') || innerWidth <= 760) return;
    if (w.classList.contains('max') || w.classList.contains('snap-l') || w.classList.contains('snap-r')) {
      w.classList.remove('max', 'snap-l', 'snap-r');
      $('[data-w=max]', w).innerHTML = '<i class="fa-solid fa-expand"></i>';
      syncWinFull();
    }
    const x = e.clientX - w.offsetLeft, y = e.clientY - w.offsetTop; h.setPointerCapture(e.pointerId);
    h.onpointermove = m => { w.style.left = Math.max(-200, Math.min(innerWidth - 80, m.clientX - x)) + 'px'; w.style.top = Math.max(0, Math.min(innerHeight - 140, m.clientY - y)) + 'px'; };
    h.onpointerup = h.onpointercancel = () => h.onpointermove = null;
  };
}
const refresh = (...ks) => ks.forEach(raw => { const k = raw === 'dane' ? 'raie' : raw; if (open[k]) RENDER[k]($('.body', open[k])); });

/* ---------- Misi ---------- */
function md(t) { return String(t || '').split('```').map((p, i) => i % 2 ? `<pre>${esc(p.trim())}</pre>` : esc(p).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\n/g, '<br>')).join(''); }
function missionCard(m) {
  return m ? `<div class="card"><b>${esc(m.title)}</b> <span class="tag">${esc(m.level)}</span> ${P.done[m.id] ? '<span class="tag ok">Selesai</span>' : ''}<div>${md(m.story)}</div>
  <div class="row" style="margin-top:8px"><button data-mi="materi">${ic('book-open')} Materi</button><button data-mi="call">${ic('phone')} Telepon Senior</button><button data-mi="sol">${ic('key')} Lihat solusi</button><button data-mi="reset">${ic('rotate-ccw')} Ulang data</button><button class="pri" data-mi="send">${ic('send')} Kirim jawaban</button></div></div>`
  : '<div class="card mut">Mode bebas (database toko). Ambil tugas lewat Email Tugas.</div>';
}
function bindMission(el) {
  $$('[data-mi]', el).forEach(b => b.onclick = () => {
    const m = mission(), a = b.dataset.mi;
    if (a === 'materi') launch('materi');
    if (a === 'call') { startCall('rina'); PhoneUI.show('call'); }
    if (a === 'send') submit();
    if (a === 'reset' && confirm('Kembalikan database misi ini ke kondisi awal?')) { loadEngine(true); save(); refresh('sql', 'erd', 'users', 'monitor', 'backup'); toast('Database direset'); }
    if (a === 'sol') {
      if (!m.solution) return toast('Misi ini tidak punya kunci jawaban');
      if (!work[m.id]?.peek && !confirm('Melihat solusi mengurangi XP misi ini menjadi setengah. Lanjut?')) return;
      (work[m.id] ||= {}).peek = true; save();
      if (!$('.sol', el)) b.closest('.card').insertAdjacentHTML('beforeend', `<pre class="sol">${esc(m.solution)}</pre>`);
    }
  });
}
let failStreak = 0;
function accept(id) {
  P.cur = id; failStreak = 0; loadEngine(); save();
  Object.keys(open).forEach(k => { if (['sql', 'code', 'browser', 'erd', 'users', 'monitor', 'backup', 'term'].includes(k)) refresh(k); });
  launch(mission().app === 'web' ? 'code' : 'sql');
}
async function submit() {
  const m = mission(); if (!m || tired()) return;
  let web = null, code = '';
  if (m.check.type === 'web') {
    launch('code'); code = work[m.id]?.code ?? m.starter ?? '';
    web = await grade(code, m.check);
    if (mission() !== m) return;
  }
  if (!checkMission(m, engine, web, code)) {
    tick(10, -6, -8); beep('err'); say('Hmm, belum tepat. Coba lagi.');
    failStreak++;
    if (failStreak === 2 && Cloud.online) incomingCall(m.level === 'Expert' || m.level === 'Mahir' ? 'dimas' : 'rina', `Butuh bantuan untuk "${m.title}"?`);
    return toast(m.check.type === 'result' ? 'Hasil SELECT terakhir belum sesuai. Jalankan query dulu, cek kolom dan urutannya.' : 'Belum sesuai dengan tugas. Baca lagi permintaannya.', true);
  }
  failStreak = 0;
  beep('ok'); say('Mantap! Tugas selesai.');
  if (speedChallenge && speedChallenge.id === m.id) {
    clearInterval(speedChallenge.timer);
    const leftSec = speedChallenge.left; speedChallenge = null;
    P.xp += 100; P.money += 100000; logRaie(100000, 'Bonus Tantangan Cepat SQL');
    toast(`TANTANGAN CEPAT LULUS (sisa ${leftSec}d)! Bonus +100 XP & +Rp100.000 RAIE!`);
  }
  if (!P.done[m.id]) {
    const baseXp = Math.round(xpOf(m) * (work[m.id]?.peek ? .5 : 1));
    const xpMult = (P.items.server ? 1.2 : 1) * (P.items.gamingpc ? 1.25 : 1) * (SmartAd.hasPass() ? 1.5 : 1);
    const xp = Math.round(baseXp * xpMult);
    const pay = Math.round(xpOf(m) * 1000 * (P.items.monitor ? 1.15 : 1));
    const energyCost = Math.round((P.items.lamp ? 8 : 10) * (P.items.gamingchair ? 0.75 : 1));
    P.done[m.id] = Date.now(); P.xp += xp; P.money += pay; logRaie(pay, `Gaji Misi · ${m.title}`); tick(30, -energyCost, -5);
    if (m.quiz?.length && !P.rev[m.id]) P.rev[m.id] = { box: -1, due: Date.now() + DAY };
    toast(`Misi selesai! +${xp} XP, gaji +Rp${pay.toLocaleString('id')} RAIE${m.quiz?.length ? ' · kuis review besok' : ''}`);
  } else toast('Benar! (misi ini sudah pernah diselesaikan)');
  QuestSys.complete('q3_sql');
  save(); refresh('mail', 'sql', 'code', 'board', 'raie'); desktop(); publishScore();
}

/* ---------- Komponen hasil query dan eksekusi ---------- */
function table(r) {
  return r.message ? `<div class="msg"><i class="fa-solid fa-check"></i> ${esc(r.message)}</div>` : `<div class="res"><table class="t"><tr>${r.columns.map(c => `<th>${esc(c)}</th>`).join('')}</tr>${r.values.slice(0, 200).map(v => `<tr>${v.map(x => `<td>${x === null ? '<span class="mut">NULL</span>' : esc(x)}</td>`).join('')}</tr>`).join('')}</table></div><div class="mut">${r.values.length} baris</div>`;
}
function exec(sql) {
  if (tired()) throw new Error('Energi habis');
  typing(); tick(3, -1.5, -1);
  try {
    const out = engine.run(sql);
    emitEvent('sql:ok');
    return out;
  } catch (e) {
    emitEvent('sql:err');
    throw e;
  } finally { save(); refresh('erd', 'users', 'monitor', 'backup'); }
}
function insert(ta, text) { ta.focus(); ta.setRangeText(text, ta.selectionStart, ta.selectionEnd, 'end'); ta.dispatchEvent(new Event('input')); }

/* ---------- Preview web ---------- */
let gradeSeq = 0;
function mount(frame, code) { frame.sandbox = 'allow-scripts'; frame.srcdoc = previewDoc(code); }
addEventListener('message', e => {
  const d = e.data, f = $$('iframe.pv').find(x => x.contentWindow === e.source);
  if (!f || !d?.dbq) return;
  try {
    const sql = String(d.sql).trim().replace(/;\s*$/, '');
    const rows = d.params ? engine.q(sql, d.params) : engine.run(sql).at(-1) || {};
    e.source.postMessage({ dbr: d.dbq, rows: (rows.values || []).map(v => Object.fromEntries(rows.columns.map((c, i) => [c, v[i]]))) }, '*');
  } catch (err) { e.source.postMessage({ dbr: d.dbq, error: err.message }, '*'); }
});
function grade(code, check) {
  return new Promise(done => {
    const f = document.createElement('iframe'); f.className = 'pv';
    f.style.cssText = 'position:fixed;left:-9999px;width:400px;height:300px';
    const id = ++gradeSeq;
    const end = v => { removeEventListener('message', on); clearTimeout(t); f.remove(); done(v); };
    const on = e => { if (e.source === f.contentWindow && e.data?.graded === id) end(e.data.missing ? null : e.data.text); };
    const t = setTimeout(() => end(null), 6000);
    addEventListener('message', on);
    f.onload = () => setTimeout(() => f.contentWindow.postMessage({ grade: { id, input: check.input, click: check.click } }, '*'), 600);
    mount(f, code); document.body.append(f);
  });
}

/* ---------- Kuis ---------- */
let quizTarget = null;
function runQuiz(el, item) {
  if (!item) return RENDER.review(el);
  const qs = item.quiz, isReview = !!P.rev[item.id]; let i = 0, right = 0;
  const step = () => {
    if (i >= qs.length) {
      const passed = right / qs.length >= 2 / 3, xp = right * (isReview ? 10 : 5);
      schedule(item.id, passed); P.xp += xp; save(); publishScore(); desktop();
      beep(passed ? 'ok' : 'err');
      el.innerHTML = `<div class="card"><h3>${passed ? '🎉 Lulus!' : '📚 Belum lulus'}</h3><p>Benar ${right} dari ${qs.length} · +${xp} XP</p>
        <p class="mut">Review berikutnya: ${new Date(P.rev[item.id].due).toLocaleDateString('id', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
        <div class="row"><button class="pri" data-back>Kembali ke daftar</button><button data-mat>Baca materi lagi</button></div></div>`;
      $('[data-back]', el).onclick = () => RENDER.review(el);
      $('[data-mat]', el).onclick = () => launch('materi');
      return;
    }
    const q = qs[i];
    el.innerHTML = `<div class="card"><div class="mut">${esc(item.title)} · Soal ${i + 1}/${qs.length}</div><h3 style="margin:8px 0">${esc(q.q)}</h3>
      <div class="quiz">${q.options.map((o, k) => `<button data-o="${k}">${String.fromCharCode(65 + k)}. ${esc(o)}</button>`).join('')}</div><div class="fb"></div></div>`;
    $$('[data-o]', el).forEach(b => b.onclick = () => {
      const k = +b.dataset.o, ok = k === q.answer; if (ok) right++;
      $$('[data-o]', el).forEach(x => { x.disabled = true; if (+x.dataset.o === q.answer) x.classList.add('right'); });
      if (!ok) b.classList.add('wrong');
      beep(ok ? 'ok' : 'err');
      $('.fb', el).innerHTML = `<p class="${ok ? 'msg' : 'err'}">${ok ? '✔ Benar' : '✖ Kurang tepat'}${q.explain ? ': ' + esc(q.explain) : ''}</p><button class="pri" data-next>${i + 1 < qs.length ? 'Lanjut' : 'Lihat hasil'}</button>`;
      $('[data-next]', el).onclick = () => { i++; step(); };
    });
  };
  step();
}

/* ---------- Aplikasi ---------- */
let mailLevel = 'Pemula';
const RENDER = {
  mail(el) {
    const list = missions().filter(m => m.level === mailLevel);
    el.innerHTML = `<div class="row" style="margin-bottom:10px">${LEVELS.map(l => { const a = missions().filter(m => m.level === l); return `<button data-l="${l}" class="${l === mailLevel ? 'pri' : ''}">${l} ${a.filter(m => P.done[m.id]).length}/${a.length}</button>`; }).join('')}</div>` +
      (list.map(m => `<div class="card"><div class="row"><b style="flex:1">${esc(m.title)}</b>${P.done[m.id] ? '<span class="tag ok">Selesai</span>' : `<span class="tag">+${xpOf(m)} XP</span>`}<button data-m="${esc(m.id)}" class="pri">${P.cur === m.id ? 'Lanjutkan' : 'Kerjakan'}</button></div><div class="mut">Dari: ${esc(m.from)}${m.app === 'web' ? ' · Tugas web' : ''}</div></div>`).join('') || '<p class="mut">Belum ada misi.</p>');
    $$('[data-l]', el).forEach(b => b.onclick = () => { mailLevel = b.dataset.l; RENDER.mail(el); });
    $$('[data-m]', el).forEach(b => b.onclick = () => accept(b.dataset.m));
  },
  materi(el) {
    const cur = mission();
    const all = materiList().concat(missions().filter(m => m.materi));
    el.innerHTML = `<input placeholder="Cari materi..." aria-label="Cari materi"><div></div>`;
    const list = $('div', el), draw = q => {
      list.innerHTML = all.filter(x => (x.title + x.materi + x.body).toLowerCase().includes(q.toLowerCase()))
        .map(x => `<details class="card" ${cur && x.id === cur.id ? 'open' : ''}><summary><b>${esc(x.title)}</b> <span class="tag">${esc(x.level || 'Umum')}</span>${x.extra ? ' <span class="tag ok">Dari pengajar</span>' : ''}${x.quiz?.length ? ' <span class="tag">Kuis</span>' : ''}</summary><div style="margin-top:8px">${md(x.materi || x.body)}</div>${x.quiz?.length ? `<button class="pri" data-quiz="${esc(x.id)}" style="margin-top:8px">${ic('brain')} Kerjakan kuis (${x.quiz.length} soal)</button>` : ''}</details>`).join('') || '<p class="mut">Belum ada materi.</p>';
      $$('[data-quiz]', list).forEach(b => b.onclick = () => { quizTarget = b.dataset.quiz; launch('review'); });
    };
    $('input', el).oninput = e => draw(e.target.value); draw('');
  },
  review(el) {
    const items = quizItems(), due = dueReviews();
    const target = quizTarget && items.find(x => x.id === quizTarget); quizTarget = null;
    if (target) return runQuiz(el, target);
    const next = items.filter(x => P.rev[x.id] && P.rev[x.id].due > Date.now()).sort((a, b) => P.rev[a.id].due - P.rev[b.id].due);
    const fresh = items.filter(x => !P.rev[x.id] && (x.extra || P.done[x.id]));
    const row = (x, label) => `<div class="card row"><span style="flex:1"><b>${esc(x.title)}</b> <span class="tag">${esc(x.level || 'Umum')}</span><div class="mut">${label}</div></span><button class="pri" data-q="${esc(x.id)}">Mulai</button></div>`;
    el.innerHTML = `<div class="card"><b>${ic('brain')} Review berkala</b><div class="mut">Materi yang sudah dipelajari muncul lagi setelah 1, 3, 7, 14, lalu 30 hari supaya tidak lupa. Jawaban benar memberi XP.</div></div>
      <h4>Jatuh tempo hari ini (${due.length})</h4>${due.map(x => row(x, 'Waktunya review')).join('') || '<p class="mut">Tidak ada. Mantap!</p>'}
      ${fresh.length ? `<h4>Belum pernah dikuis (${fresh.length})</h4>${fresh.slice(0, 20).map(x => row(x, 'Kuis pertama')).join('')}` : ''}
      ${next.length ? `<h4>Berikutnya</h4>${next.slice(0, 10).map(x => `<div class="mut">• ${esc(x.title)}: ${new Date(P.rev[x.id].due).toLocaleDateString('id')}</div>`).join('')}` : ''}
      ${!items.length ? '<p class="mut">Belum ada kuis. Pengajar bisa membuatnya dengan AI di panel pengajar.</p>' : ''}`;
    $$('[data-q]', el).forEach(b => b.onclick = () => runQuiz(el, items.find(x => x.id === b.dataset.q)));
  },
  sql(el) {
    loadEngine(); const key = engineKey;
    el.innerHTML = missionCard(mission()) + `<details class="card"><summary>${ic('database')} Skema database</summary><div class="schema"></div></details>
    <div class="chips">${['SELECT ', '* ', 'FROM ', 'WHERE ', "''", '; ', '= ', 'ORDER BY ', 'GROUP BY ', 'JOIN ', ' ON ', 'INSERT INTO ', 'VALUES ', 'UPDATE ', 'SET ', 'DELETE FROM ', 'CREATE TABLE ', '(', ')', ', '].map(c => `<button data-c="${esc(c)}">${esc(c.trim())}</button>`).join('')}</div>
    <textarea class="code" spellcheck="false" autocapitalize="off" aria-label="Editor SQL" placeholder="Tulis SQL di sini... (Ctrl+Enter untuk menjalankan)"></textarea>
    <div class="row"><button class="pri" data-run>${ic('play')} Jalankan</button><button data-clr>Bersihkan</button></div><div class="out"></div>`;
    bindMission(el);
    const ta = $('textarea', el), out = $('.out', el);
    ta.value = work[key]?.sql || '';
    ta.oninput = () => { (work[key] ||= {}).sql = ta.value; typing(); };
    const schema = () => $('.schema', el).innerHTML = engine.tables().map(([n, t]) => `<div><b>${esc(n)}</b> <span class="mut">${t === 'view' ? '(view) ' : ''}${engine.q('SELECT name,type FROM pragma_table_info(?)', [n]).values.map(c => esc(c.join(' '))).join(', ')}</span></div>`).join('');
    const run = () => {
      const s = (ta.value.slice(ta.selectionStart, ta.selectionEnd).trim()) || ta.value;
      if (!s.trim()) return;
      engine.last = null;
      try { out.innerHTML = exec(s).map(table).join(''); beep(); }
      catch (e) { out.innerHTML = `<div class="err">✖ ${esc(e.message)}</div>`; beep('err'); }
      schema();
    };
    $('[data-run]', el).onclick = run;
    $('[data-clr]', el).onclick = () => { ta.value = ''; ta.oninput(); };
    ta.onkeydown = e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); run(); } };
    $$('[data-c]', el).forEach(b => b.onclick = () => insert(ta, b.dataset.c));
    schema();
  },
  code(el) {
    loadEngine(); const m = mission(), key = engineKey;
    const starter = m?.starter || WEB_SHOP;
    el.innerHTML = missionCard(m) + `<div class="chips">${['<', '>', '/', '"', "'", '`', '(', ')', '{', '}', '[', ']', '=', ';', '${', 'await db.query("")'].map(c => `<button data-c="${esc(c)}">${esc(c)}</button>`).join('')}</div>
    <textarea class="code" spellcheck="false" autocapitalize="off" aria-label="Editor kode website" style="min-height:220px"></textarea>
    <div class="row"><button class="pri" data-run>${ic('play')} Jalankan preview</button><button data-full>${ic('globe')} Buka di Browser</button><button data-def>Kode awal</button></div><iframe class="pv" title="Preview website" style="margin-top:8px;height:260px"></iframe>`;
    bindMission(el);
    const ta = $('textarea', el), f = $('iframe', el);
    ta.value = work[key]?.code ?? starter;
    ta.oninput = () => { (work[key] ||= {}).code = ta.value; typing(); };
    ta.onchange = save;
    const run = () => { if (tired()) return; (work[key] ||= {}).code = ta.value; tick(3, -1.5, -1); save(); mount(f, ta.value); };
    $('[data-run]', el).onclick = run;
    $('[data-full]', el).onclick = () => { run(); launch('browser'); };
    $('[data-def]', el).onclick = () => { if (confirm('Ganti dengan kode awal?')) { ta.value = starter; ta.oninput(); } };
    $$('[data-c]', el).forEach(b => b.onclick = () => insert(ta, b.dataset.c));
    mount(f, ta.value);
  },
  browser(el) {
    loadEngine();
    P.net ||= { vpn: 'off', proxy: 'direct', engine: 'google', priv: false, ext: { adblock: false, dark: false, sqlref: false } };
    P.sys ||= { wifiOn: true, ssid: 'DBA-Home-5G', ipMode: 'dhcp', ip: '192.168.1.10', mask: '255.255.255.0', gw: '192.168.1.1', dns: '8.8.8.8', h12: false };
    const ENGINES = {
      google: ['🔍 Google', 'google'],
      ddg: ['🦆 DuckDuckGo', 'ddg'],
      bing: ['🅱️ Bing', 'bing'],
      wiki: ['📚 Wikipedia', 'wiki']
    };
    const VPNS = { off: ['VPN Off', P.sys.ip || '192.168.1.10'], id: ['🇮🇩 Jakarta', '103.47.132.18'], sg: ['🇸🇬 Singapore', '128.199.84.21'], jp: ['🇯🇵 Tokyo', '45.76.199.12'], us: ['🇺🇸 New York', '104.21.44.90'], de: ['🇩🇪 Frankfurt', '138.201.81.5'] };
    const tabs = el._tabs ||= [{ title: 'Localhost:3000', url: 'http://localhost:3000/' }];
    let cur = Math.min(el._cur || 0, tabs.length - 1), panel = el._panel || '';
    const maybeSpawnSponsorTab = () => {
      if (P.net.ext.adblock || Date.now() < (P.adTabUntil || 0)) return;
      if (tabs.some(t => t.url === 'chrome://sponsor')) return;
      P.adTabUntil = Date.now() + 10 * 60 * 1000; save();
      tabs.push({ title: '⭐ Sponsor', url: 'chrome://sponsor' });
    };
    const newTabHtml = (priv, engName) => `<!doctype html><html lang="id"><head><meta charset="utf-8"><style>
      body{font-family:system-ui,sans-serif;margin:0;padding:24px 16px;background:${priv ? '#151026' : '#0f172a'};color:#f8fafc;display:flex;flex-direction:column;align-items:center;gap:14px}
      h2{margin:0;font-size:24px;background:linear-gradient(90deg,#38bdf8,#818cf8);-webkit-background-clip:text;color:transparent}
      form{display:flex;gap:8px;width:min(480px,100%)}
      input{flex:1;padding:10px 14px;border-radius:99px;border:1px solid #334155;background:#1e293b;color:#fff;font-size:14px}
      button{padding:10px 16px;border-radius:99px;border:0;background:#0284c7;color:#fff;font-weight:700;cursor:pointer}
      .tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:8px;width:min(520px,100%)}
      .tile{background:#1e293b;border:1px solid #334155;border-radius:12px;padding:10px;text-align:center;cursor:pointer;font-size:12.5px;color:#e2e8f0}
      .tile:hover{border-color:#38bdf8}
      .ad{width:min(520px,100%);background:linear-gradient(135deg,#1e1b4b,#312e81 55%,#0369a1);border:1px solid #818cf8;border-radius:14px;padding:14px;display:flex;align-items:center;gap:12px;flex-wrap:wrap;box-sizing:border-box}
      .ad b{color:#fde047}
    </style></head><body>
      <h2>${priv ? '🕵️ Tab Privat (Incognito)' : '🌐 Chrome · DBA Life'}</h2>
      <form onsubmit="event.preventDefault();parent.postMessage({search:this.q.value},'*')">
        <input name="q" placeholder="Cari di ${esc(engName)} atau ketik kata kunci..."><button>Cari</button>
      </form>
      <div class="tiles">
        <div class="tile" onclick="parent.postMessage({nav:'http://localhost:3000/'},'*')">💻<br><b>localhost:3000</b></div>
        <div class="tile" onclick="parent.postMessage({search:'belajar SQL database'},'*')">🔍<br><b>Cari SQL</b></div>
        <div class="tile" onclick="parent.postMessage({nav:'https://id.wikipedia.org/wiki/Basis_data'},'*')">📚<br><b>Wikipedia DB</b></div>
        <div class="tile" onclick="parent.postMessage({nav:'https://www.sqlite.org/lang.html'},'*')">🗄️<br><b>SQLite Docs</b></div>
      </div>
      <div class="ad">
        <div style="flex:1;min-width:200px">
          <div style="font-size:11px;font-weight:700;color:#fde047">⭐ SPONSOR RESMI DBA LIFE</div>
          <div style="font-size:13.5px;margin-top:2px">Kunjungi sponsor untuk <b>Akses Premium 15 Menit</b> + <b>Bonus Rp25.000 RAIE</b> (bebas spam)!</div>
        </div>
        <button style="background:#f59e0b;color:#0f172a" onclick="parent.postMessage({sponsor:1},'*')">🎁 Buka Sponsor ↗</button>
      </div>
    </body></html>`;
    const sponsorTabHtml = () => `<!doctype html><html lang="id"><head><meta charset="utf-8"><style>
      body{font-family:system-ui,sans-serif;margin:0;padding:24px;background:radial-gradient(circle at top,#312e81,#0f172a 65%);color:#f8fafc;text-align:center}
      .box{max-width:460px;margin:14px auto;background:#1e293b;border:1px solid #818cf8;border-radius:16px;padding:20px}
      button{margin-top:12px;padding:12px 20px;border-radius:99px;border:0;background:linear-gradient(90deg,#f59e0b,#eab308);color:#0f172a;font-weight:800;font-size:14px;cursor:pointer}
    </style></head><body>
      <div class="box">
        <div style="font-size:32px">⭐🎁</div>
        <h3 style="margin:6px 0">Sponsor Resmi DBA Simulator</h3>
        <p style="font-size:13px;color:#cbd5e1;line-height:1.5">Dukung pengembangan game DBA Simulator! Klik tombol di bawah untuk mengunjungi halaman sponsor selama ±4 detik, lalu kembali otomatis untuk membuka <b>semua fitur Premium selama 15 menit</b> + <b>Bonus Rp25.000 RAIE</b>.</p>
        <button onclick="parent.postMessage({sponsor:1},'*')">🚀 Kunjungi Sponsor & Klaim Hadiah ↗</button>
      </div>
    </body></html>`;
    const render = () => {
      el._cur = cur; el._panel = panel;
      const tab = tabs[cur], vpnInfo = VPNS[P.net.vpn] || VPNS.off, eng = ENGINES[P.net.engine] || ENGINES.google, priv = !!P.net.priv;
      const showBar = !P.net.ext.adblock && !el._adHide;
      el.innerHTML = `<div style="display:flex;flex-direction:column;height:100%;gap:5px">
        <div class="cb-tabs">
          ${tabs.map((t, i) => `<button class="cb-tab ${i === cur ? 'on' : ''} ${priv ? 'cb-priv' : ''}" data-ti="${i}">${priv ? '🕵️ ' : ''}${esc(t.title.slice(0, 16))}${tabs.length > 1 ? `<span data-tx="${i}">✕</span>` : ''}</button>`).join('')}
          <button class="cb-tab" data-tnew title="Tab baru">+</button>
        </div>
        <form class="cb-bar" id="cbForm">
          <button type="button" data-r aria-label="Muat ulang">${ic('rotate-ccw')}</button>
          <select id="cbEng" aria-label="Mesin pencari" style="width:auto;padding:5px 6px;font-size:12px">${Object.entries(ENGINES).map(([k, [n]]) => `<option value="${k}" ${(P.net.engine || 'google') === k ? 'selected' : ''}>${n}</option>`).join('')}</select>
          <input name="u" value="${esc(tab.url)}" placeholder="Cari di ${eng[0]} atau ketik URL..." aria-label="Alamat" class="${priv ? 'cb-priv' : ''}">
          <button class="pri" type="submit">Go</button>
          <button type="button" data-priv class="${priv ? 'cb-priv' : ''}" title="Mode Privat / Incognito (Premium)">🕵️</button>
          <button type="button" data-pan="vpn" class="${P.net.vpn !== 'off' ? 'pri' : ''}" title="VPN & Proxy">🛡️ ${P.net.vpn === 'off' ? 'VPN' : P.net.vpn.toUpperCase()}</button>
          <button type="button" data-pan="ext" title="Ekstensi Chrome">🧩</button>
        </form>
        <div class="cb-chips">
          <button data-bm="http://localhost:3000/">💻 localhost:3000</button>
          <button data-bm="search:belajar SQL database">🔍 Google Search</button>
          <button data-bm="https://id.wikipedia.org/wiki/Basis_data">📚 Wikipedia DB</button>
          <button data-bm="https://www.sqlite.org/lang.html">🗄️ SQLite Docs</button>
          <button data-bm="chrome://sponsor" style="border-color:#f59e0b;color:#fde047">⭐ Sponsor</button>
          ${/^https?:\/\//i.test(tab.url) && !tab.url.startsWith('http://localhost') ? `<a href="${esc(tab.url)}" target="_blank" rel="noopener" style="color:var(--acc);font-size:11.5px;padding:3px 6px;white-space:nowrap">↗ Tab Asli</a>` : ''}
          <button data-netset style="margin-left:auto">${P.sys.wifiOn === false ? '📵 Wi-Fi Mati' : '📶 ' + esc(P.sys.ssid)} · IP ${esc(vpnInfo[1])}</button>
        </div>
        ${showBar ? `<div class="ad-bar"><span>📢 <b>Sponsor:</b> Dukung DBA Simulator &amp; buka <b>Premium 15 mnt + Rp25.000 RAIE</b>!</span><button id="cbAdGo" style="min-height:26px;padding:2px 10px;background:#f59e0b;color:#0f172a;font-weight:700;border-color:#fde047;margin-left:auto">Kunjungi ↗</button><button id="cbAdX" style="min-height:26px;padding:2px 8px" title="Tutup">✕</button></div>` : ''}
        ${panel === 'vpn' ? `<div class="card" style="margin:0;padding:10px">
          <div class="row"><b>🛡️ VPN Lokasi:</b>${Object.entries(VPNS).map(([k, [n]]) => `<button data-vpn="${k}" class="${P.net.vpn === k ? 'pri' : ''}" style="min-height:28px;padding:2px 8px;font-size:12px">${n}</button>`).join('')}</div>
          <div class="row" style="margin-top:6px"><b>🌐 Proxy:</b>${['direct', 'http-proxy', 'socks5'].map(p => `<button data-prx="${p}" class="${P.net.proxy === p ? 'pri' : ''}" style="min-height:28px;padding:2px 8px;font-size:12px">${p.toUpperCase()}</button>`).join('')}</div>
        </div>` : ''}
        ${panel === 'ext' ? `<div class="card" style="margin:0;padding:10px"><b>🧩 Ekstensi Chrome</b>
          <div class="row" style="margin-top:6px">
            <label class="row" style="cursor:pointer"><input type="checkbox" data-ex="adblock" style="width:auto" ${P.net.ext.adblock ? 'checked' : ''}>🛡️ AdBlocker</label>
            <label class="row" style="cursor:pointer"><input type="checkbox" data-ex="dark" style="width:auto" ${P.net.ext.dark ? 'checked' : ''}>🌙 Dark Reader</label>
            <label class="row" style="cursor:pointer"><input type="checkbox" data-ex="sqlref" style="width:auto" ${P.net.ext.sqlref ? 'checked' : ''}>⚡ SQL Quick Ref</label>
          </div>
          ${P.net.ext.sqlref ? '<div class="mut" style="font-size:11.5px;margin-top:6px"><code>SELECT ... FROM ... WHERE ... GROUP BY ... ORDER BY ... LIMIT ...</code></div>' : ''}
        </div>` : ''}
        <iframe class="pv" title="Browser Chrome" style="flex:1" sandbox="allow-scripts allow-forms allow-popups"></iframe>
      </div>`;

      const frame = $('iframe', el);
      const loadUrl = raw => {
        const v = String(raw || '').trim();
        if (!v) return;
        const engKey = (ENGINES[P.net.engine] || ENGINES.google)[1];
        if (v === 'chrome://newtab') {
          tab.url = v; tab.title = 'Tab Baru';
          frame.removeAttribute('src');
          frame.srcdoc = newTabHtml(priv, eng[0]);
        } else if (v === 'chrome://sponsor') {
          tab.url = v; tab.title = '⭐ Sponsor';
          frame.removeAttribute('src');
          frame.srcdoc = sponsorTabHtml();
        } else if (v.startsWith('http://localhost:3000')) {
          tab.url = v; tab.title = 'Localhost:3000';
          frame.removeAttribute('src');
          mount(frame, work[engineKey]?.code ?? mission()?.starter ?? WEB_SHOP);
        } else if (P.sys.wifiOn === false) {
          tab.url = v; tab.title = 'Offline';
          frame.removeAttribute('src');
          frame.srcdoc = `<body style="font-family:system-ui;background:#0f172a;color:#e2e8f0;padding:28px;text-align:center"><h2>🦖 Tidak Ada Koneksi Internet</h2><p style="color:#94a3b8">Wi-Fi sedang dimatikan. Aktifkan Wi-Fi di <b>Wi-Fi & Waktu</b> (pojok kanan taskbar).</p></body>`;
        } else if (v.startsWith('search:') || (!/^https?:\/\//i.test(v) && (!v.includes('.') || v.includes(' ')))) {
          const q = v.replace(/^search:/, '').trim();
          tab.url = 'search:' + q; tab.title = `${engKey}: ${q}`;
          frame.removeAttribute('srcdoc');
          if (location.protocol === 'file:') frame.srcdoc = `<body style="font-family:system-ui;padding:16px"><h3>Pencarian Web butuh Vercel (/api/proxy)</h3><p>${esc(q)}</p></body>`;
          else frame.src = `/api/proxy?search=1&engine=${encodeURIComponent(engKey)}&q=${encodeURIComponent(q)}&dark=${P.net.ext.dark ? 1 : 0}&priv=${priv ? 1 : 0}`;
        } else {
          const u = /^https?:\/\//i.test(v) ? v : 'https://' + v;
          tab.url = u;
          try { tab.title = new URL(u).hostname.replace(/^www\./, ''); } catch { tab.title = 'Web'; }
          frame.removeAttribute('srcdoc');
          if (location.protocol === 'file:') frame.srcdoc = `<body style="font-family:system-ui;padding:16px"><h3>Akses Internet butuh Vercel (/api/proxy)</h3><p>${esc(u)}</p></body>`;
          else frame.src = `/api/proxy?url=${encodeURIComponent(u)}&dark=${P.net.ext.dark ? 1 : 0}&adblock=${P.net.ext.adblock ? 1 : 0}&priv=${priv ? 1 : 0}`;
        }
        const inp = $('#cbForm input', el); if (inp) inp.value = tab.url.startsWith('search:') ? tab.url.slice(7) : tab.url;
      };

      $('#cbAdGo', el)?.addEventListener('click', () => SmartAd.claimBonus(() => render()));
      $('#cbAdX', el)?.addEventListener('click', () => { el._adHide = true; render(); });
      $('#cbEng', el).onchange = e => { P.net.engine = e.target.value; save(); toast(`Mesin pencari: ${ENGINES[P.net.engine][0]}`); render(); };
      $('[data-priv]', el).onclick = () => {
        if (P.net.priv) { P.net.priv = false; save(); toast('Mode Privat dimatikan'); render(); return; }
        P.net.priv = true; save(); toast('🕵️ Mode Privat (Incognito) aktif'); render();
      };
      $('[data-netset]', el).onclick = () => launch('netcfg');
      $$('[data-ti]', el).forEach(b => b.onclick = e => { if (e.target.dataset.tx) return; cur = +b.dataset.ti; render(); });
      $$('[data-tx]', el).forEach(b => b.onclick = e => { e.stopPropagation(); tabs.splice(+b.dataset.tx, 1); cur = Math.max(0, cur - 1); render(); });
      $('[data-tnew]', el).onclick = () => { tabs.push({ title: 'Tab Baru', url: 'chrome://newtab' }); cur = tabs.length - 1; maybeSpawnSponsorTab(); render(); };
      $('[data-r]', el).onclick = () => loadUrl(tab.url);
      $('#cbForm', el).onsubmit = e => { e.preventDefault(); loadUrl(e.target.u.value); maybeSpawnSponsorTab(); render(); };
      $$('[data-bm]', el).forEach(b => b.onclick = () => { tab.url = b.dataset.bm; render(); });
      $$('[data-pan]', el).forEach(b => b.onclick = () => { panel = panel === b.dataset.pan ? '' : b.dataset.pan; render(); });
      $$('[data-vpn]', el).forEach(b => b.onclick = () => {
        const k = b.dataset.vpn;
        P.net.vpn = k; save(); toast(`VPN: ${VPNS[k][0]}`); render();
      });
      $$('[data-prx]', el).forEach(b => b.onclick = () => { P.net.proxy = b.dataset.prx; save(); toast(`Proxy: ${P.net.proxy.toUpperCase()}`); render(); });
      $$('[data-ex]', el).forEach(c => c.onchange = () => { P.net.ext[c.dataset.ex] = c.checked; save(); render(); });
      loadUrl(tab.url);
    };
    if (!el._navBound) {
      el._navBound = true;
      addEventListener('message', e => {
        if (!open.browser || !el.isConnected) return;
        if (e.data?.nav) { tabs[cur].url = e.data.nav; render(); }
        if (e.data?.search) { tabs[cur].url = 'search:' + e.data.search; maybeSpawnSponsorTab(); render(); }
        if (e.data?.sponsor) { SmartAd.claimBonus(() => render()); }
      });
    }
    render();
  },
  term(el) {
    loadEngine();
    el.style.padding = 0;
    el.innerHTML = `<div class="term"><div></div><span>dba@server:~$ </span><input autocapitalize="off" spellcheck="false" aria-label="Perintah terminal"></div>`;
    const out = $('div div', el), inp = $('input', el), hist = []; let hi = 0;
    const print = t => { out.append(t + '\n'); el.scrollTop = 1e9; };
    print('Linux db-server. Ketik "help" untuk daftar perintah.');
    const fmt = r => r.message || [r.columns.join(' | '), ...r.values.map(v => v.join(' | '))].join('\n');
    const CMD = {
      help: () => 'help, ls, whoami, date, neofetch, ping <host>, ps, kill <id>, mysqldump, mysql -e "SQL", systemctl status mysql, tail log, clear' + (P.mode18 ? ', matrix, hack, secret' : ''),
      ls: () => ['backup/', 'dump.sql', ...Object.keys(engine.backups)].join('  '),
      whoami: () => 'dba', date: () => new Date().toString(),
      neofetch: () => `${P.name}@db-server\nOS: Linux (simulasi)\nDB: SQLite ${engine.one('select sqlite_version()')}\nRank: ${rank()}  XP: ${P.xp}${P.mode18 ? '\nMode: 18+ VIP Unlocked' : ''}`,
      ping: a => P.sys?.wifiOn === false ? 'ping: network is unreachable (Wi-Fi mati)' : `PING ${a[0] || 'localhost'}: 56 bytes\n64 bytes time=0.42 ms\n64 bytes time=0.39 ms\n(simulasi)`,
      ipconfig: () => { const s = P.sys || { wifiOn: true, ssid: 'DBA-Home-5G', ipMode: 'dhcp', ip: '192.168.1.10', mask: '255.255.255.0', gw: '192.168.1.1', dns: '8.8.8.8' }; return `Adapter Wi-Fi (${s.wifiOn === false ? 'OFF' : s.ssid}):\n  Mode   : ${(s.ipMode || 'dhcp').toUpperCase()}\n  IPv4   : ${s.ip}\n  Subnet : ${s.mask}\n  Gateway: ${s.gw}\n  DNS    : ${s.dns}`; },
      ifconfig: () => CMD.ipconfig(),
      ps: () => fmt(exec('SHOW PROCESSLIST')[0]), kill: a => fmt(exec('KILL ' + parseInt(a[0]))[0]),
      mysqldump: () => engine.dump(),
      mysql: (a, line) => { const m = line.match(/-e\s+(["'])([\s\S]*)\1/); return m ? exec(m[2]).map(fmt).join('\n') : 'Pakai: mysql -e "SELECT ..."'; },
      systemctl: () => '● mysql.service - active (running)', tail: () => fmt(engine.q('SELECT * FROM _log')),
      sudo: a => a.join(' ').includes('rm -rf') ? '⚠️ Nice try! Untung kamu DBA sejati yang selalu punya BACKUP DATABASE!' : 'Permission granted (simulasi).',
      matrix: () => { toggleMatrix(); return '🟩 Matrix Digital Rain toggled! (Ketik matrix lagi untuk berhenti)'; },
      hack: () => {
        if (!P.mode18) return '🔒 Perintah Easter Egg ini terkunci. Aktifkan centang Mode 18+ di Pengaturan!';
        toggleMatrix(true); beep('ok');
        return '[ACCESS GRANTED] Bypassing mainframe...\n> SELECT * FROM secret_vault;\n> Status: Kamu sekarang resmi jadi Cyber DBA! 🕶️';
      },
      secret: () => {
        if (!P.mode18) return '🔒 Aktifkan centang Mode 18+ di Pengaturan untuk membuka Easter Egg ini!';
        let bonus = '';
        if (!P.eggBonus) { P.eggBonus = 1; P.money += 50000; P.xp += 50; save(); publishScore(); beep('ok'); bonus = '\n🎉 BONUS RAHASIA: +Rp50.000 & +50 XP!'; }
        return '✨ EASTER EGG 18+ TERBUKA:\n1. Wallpaper "Cyberpunk 18+" di Pengaturan\n2. Mode pasangan sopan Nadia & Raka di Chat & Telepon\n3. Perintah Terminal: matrix, hack, sudo rm -rf /' + bonus;
      },
      clear: () => { out.textContent = ''; return ''; }
    };
    inp.onkeydown = e => {
      if (e.key === 'ArrowUp' && hi) inp.value = hist[--hi];
      if (e.key !== 'Enter') return;
      const line = inp.value.trim(); inp.value = ''; if (!line) return;
      hist.push(line); hi = hist.length; print('$ ' + line);
      const [c, ...a] = line.split(/\s+/);
      try { const r = Object.hasOwn(CMD, c) ? CMD[c](a, line) : `${c}: perintah tidak ditemukan`; if (r) print(r); } catch (err) { print('ERROR: ' + err.message); }
    };
    el.onclick = () => { if (!getSelection().toString()) inp.focus(); };
  },
  erd(el) {
    loadEngine();
    const ts = engine.tables().filter(t => t[1] === 'table').map(([name]) => ({ name, cols: engine.q('SELECT name,type,pk FROM pragma_table_info(?)', [name]).values, fks: engine.q('SELECT "from","table" FROM pragma_foreign_key_list(?)', [name]).values }));
    const cols = innerWidth <= 760 ? 1 : 3, ys = Array(cols).fill(10);
    ts.forEach((t, i) => { const c = i % cols; t.x = 10 + c * 220; t.y = ys[c]; ys[c] += 50 + t.cols.length * 20; });
    let lines = '';
    ts.forEach(t => t.fks.forEach(([col, ref]) => {
      const r = ts.find(x => x.name === ref); if (!r) return;
      const y1 = t.y + 40 + t.cols.findIndex(c => c[0] === col) * 20, side = r.x === t.x;
      const x1 = r.x < t.x || side ? t.x : t.x + 180, x2 = r.x < t.x ? r.x + 180 : r.x;
      lines += `<path d="M${x1} ${y1}C${side ? x1 - 30 : (x1 + x2) / 2} ${y1},${side ? x2 - 30 : (x1 + x2) / 2} ${r.y + 15},${x2} ${r.y + 15}" fill="none" stroke="#fbbf24" stroke-width="2"/>`;
    }));
    const W = cols * 220 + 10, H = Math.max(...ys);
    el.innerHTML = `<p class="mut">Garis kuning = foreign key.</p><svg width="100%" style="max-width:${W * 1.2}px" viewBox="-30 0 ${W + 30} ${H}">${lines}${ts.map(t => `<g transform="translate(${t.x},${t.y})"><rect width="180" height="${30 + t.cols.length * 20}" rx="8" fill="#18213a" stroke="#38bdf8"/><text x="10" y="20" fill="#38bdf8" font-weight="700" font-size="13">${esc(t.name)}</text>${t.cols.map((c, i) => `<text x="10" y="${44 + i * 20}" fill="#e8eefc" font-size="12">${c[2] ? '🔑 ' : ''}${esc(c[0])} <tspan fill="#93a3c4">${esc(c[1])}</tspan></text>`).join('')}</g>`).join('')}</svg>`;
  },
  monitor(el) {
    loadEngine(); clearInterval(el._t);
    const hist = [];
    el.innerHTML = `<div class="row graphs"></div><h4>Proses aktif</h4><div class="p"></div><h4>Variabel server</h4><div class="v"></div>`;
    $('.p', el).innerHTML = table(engine.exec('SHOW PROCESSLIST'));
    $('.v', el).innerHTML = table(engine.exec('SHOW VARIABLES'));
    const draw = () => {
      if (!el.isConnected) return clearInterval(el._t);
      const busy = engine.one("SELECT COUNT(*) FROM _process WHERE state<>''");
      hist.push(Math.min(98, 8 + busy * 22 + Math.random() * 10)); if (hist.length > 30) hist.shift();
      $('.graphs', el).innerHTML = `<div class="card" style="flex:1;min-width:220px">CPU <b>${hist.at(-1).toFixed(0)}%</b> <span class="mut">(simulasi)</span><svg viewBox="0 0 290 100" width="100%"><polyline fill="none" stroke="#38bdf8" stroke-width="2" points="${hist.map((v, i) => i * 10 + ',' + (100 - v)).join(' ')}"/></svg></div>
      <div class="card">Baris per tabel${engine.tables().filter(t => t[1] === 'table').map(([n]) => `<div class="row"><span style="width:90px">${esc(n)}</span><b>${engine.one(`SELECT COUNT(*) FROM "${String(n).replace(/"/g, '""')}"`)}</b></div>`).join('')}</div>`;
    };
    draw(); el._t = setInterval(draw, 1500);
  },
  users(el) {
    loadEngine();
    el.innerHTML = `<div class="card"><b>Buat user</b><div class="row" style="flex-wrap:nowrap;margin-top:6px"><input class="n" placeholder="nama" aria-label="Nama user"><input class="pw" type="password" placeholder="password" aria-label="Password"><button class="pri">Buat</button></div></div>` +
      engine.q('SELECT name,is_role FROM _users').values.map(([n, r]) => `<div class="card"><b>${ic(r ? 'users' : 'user')} ${esc(n)}</b> <span class="tag">${r ? 'role' : 'user'}</span><div class="mut">${n === 'root' ? 'Semua hak akses' : esc(engine.q("SELECT priv||' '||obj FROM _grants WHERE grantee=?1 UNION ALL SELECT 'role: '||role FROM _roles WHERE user=?1", [n]).values.join(', ') || 'Belum punya hak')}</div></div>`).join('') +
      `<p class="mut">Atur hak dengan GRANT / REVOKE di SQL Workbench.</p>`;
    $('.pri', el).onclick = () => {
      const n = $('.n', el).value.trim(), p = $('.pw', el).value;
      if (!/^\w+$/.test(n) || p.includes("'")) return toast('Nama hanya huruf/angka/_ dan password tanpa tanda petik', true);
      try { exec(`CREATE USER ${n} IDENTIFIED BY '${p}'`); toast('User dibuat'); } catch (e) { toast(e.message, true); }
    };
  },
  backup(el) {
    loadEngine();
    el.innerHTML = `<div class="row"><button class="pri" data-b>${ic('save')} Backup sekarang</button><button data-sql>${ic('download')} Unduh dump.sql</button><button data-db>${ic('download')} Unduh file .sqlite</button></div>` +
      (Object.keys(engine.backups).map(f => `<div class="card row" style="margin-top:8px"><span style="flex:1">${ic('hard-drive')} ${esc(f)}</span><button data-rs="${esc(f)}">Restore</button></div>`).join('') || '<p class="mut">Belum ada file backup.</p>');
    const dl = (name, data) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data])); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); };
    const go = s => { try { toast(exec(s)[0].message); refresh('sql'); } catch (e) { toast(e.message, true); } };
    $('[data-b]', el).onclick = () => go('BACKUP DATABASE');
    $('[data-sql]', el).onclick = () => dl('dump.sql', engine.dump());
    $('[data-db]', el).onclick = () => dl('database.sqlite', engine.snapshot());
    $$('[data-rs]', el).forEach(b => b.onclick = () => confirm('Data saat ini akan ditimpa. Restore?') && go(`RESTORE DATABASE FROM '${b.dataset.rs}'`));
  },
  files(el) {
    loadEngine();
    P.files ||= [];
    const folder = el._folder || 'Pictures';
    const items = P.files.filter(f => (f.folder || 'Pictures') === folder);
    el.innerHTML = `<div class="row" style="margin-bottom:8px">
      ${[['Pictures', '🖼️ Gambar'], ['Documents', '📄 Dokumen & SQL'], ['Backups', '💾 Backup DB']].map(([k, lb]) => `<button data-fd="${k}" class="${folder === k ? 'pri' : ''}">${lb}</button>`).join('')}
      <label class="pri" style="display:inline-flex;align-items:center;gap:6px;padding:7px 12px;border-radius:10px;cursor:pointer;margin-left:auto;background:linear-gradient(135deg,#0284c7,#2563eb);font-weight:600;min-height:36px">
        ⬆️ Upload <input type="file" id="fup" hidden ${folder === 'Pictures' ? 'accept="image/*"' : ''}>
      </label>
      ${folder === 'Documents' ? '<button data-newnote>+ Catatan/SQL</button>' : ''}
    </div>
    <div id="fstat" class="mut" style="font-size:12px"></div>
    <div id="flist"></div>`;
    $$('[data-fd]', el).forEach(b => b.onclick = () => { el._folder = b.dataset.fd; RENDER.files(el); });

    const list = $('#flist', el);
    if (folder === 'Backups') {
      const bks = Object.keys(engine.backups);
      list.innerHTML = `<div class="card row"><span style="flex:1"><b>dump.sql</b> (SQL saat ini)</span><button data-dl="sql">Unduh</button></div>
      <div class="card row"><span style="flex:1"><b>database.sqlite</b> (Binary DB)</span><button data-dl="db">Unduh</button></div>` +
      bks.map(f => `<div class="card row"><span style="flex:1">💾 ${esc(f)}</span><button data-rst="${esc(f)}">Restore</button></div>`).join('');
      const dl = (n, d) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([d])); a.download = n; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); };
      $('[data-dl=sql]', list).onclick = () => dl('dump.sql', engine.dump());
      $('[data-dl=db]', list).onclick = () => dl('database.sqlite', engine.snapshot());
      $$('[data-rst]', list).forEach(b => b.onclick = () => { if (confirm('Timpa database sekarang?')) { try { toast(exec(`RESTORE DATABASE FROM '${b.dataset.rst}'`)[0].message); refresh('sql'); } catch (e) { toast(e.message, true); } } });
    } else if (folder === 'Pictures') {
      list.innerHTML = items.length ? `<div class="fgrid">${items.map((f, i) => `<div class="fcard">
        <img class="fthumb" src="${esc(f.url)}" alt="${esc(f.name)}" loading="lazy">
        <div style="font-size:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="${esc(f.name)}">${esc(f.name)}</div>
        <div class="row" style="gap:4px">
          <button data-setwp="${i}" style="flex:1;padding:4px 6px;font-size:11px;min-height:28px">Wallpaper</button>
          <button data-setav="${i}" style="flex:1;padding:4px 6px;font-size:11px;min-height:28px">Profil</button>
          <button data-fdel="${i}" style="padding:4px 7px;font-size:11px;min-height:28px" aria-label="Hapus">✕</button>
        </div></div>`).join('')}</div>`
      : '<div class="card mut">Belum ada gambar. Klik <b>⬆️ Upload</b> untuk mengunggah gambar ke Cloudinary dan memasangnya sebagai wallpaper atau foto profil!</div>';
      $$('[data-setwp]', list).forEach(b => b.onclick = () => { P.customWp = items[+b.dataset.setwp].url; applyWallpaper(); save(); toast('Wallpaper desktop dipasang!'); });
      $$('[data-setav]', list).forEach(b => b.onclick = () => { P.photo = items[+b.dataset.setav].url; hud(); save(); syncCloud(); toast('Foto profil dipasang!'); });
      $$('[data-fdel]', list).forEach(b => b.onclick = () => { const f = items[+b.dataset.fdel]; P.files = P.files.filter(x => x !== f); if (P.customWp === f.url) { P.customWp = ''; applyWallpaper(); } save(); RENDER.files(el); });
    } else {
      list.innerHTML = items.length ? items.map((f, i) => `<div class="card row">
        <span style="flex:1"><b>${esc(f.name)}</b> <span class="mut" style="font-size:11.5px">${f.url ? '(Cloudinary)' : '(Lokal)'}</span></span>
        ${f.content != null ? `<button data-open="${i}">Buka di SQL</button>` : `<a href="${esc(f.url)}" target="_blank" rel="noopener" style="color:var(--acc);padding:6px">Buka ↗</a>`}
        <button data-fdel="${i}" aria-label="Hapus">✕</button></div>`).join('')
      : '<div class="card mut">Belum ada dokumen. Upload file atau klik <b>+ Catatan/SQL</b>.</div>';
      $$('[data-open]', list).forEach(b => b.onclick = () => { const f = items[+b.dataset.open]; (work[engineKey] ||= {}).sql = f.content; save(); launch('sql'); toast(`Dibuka: ${f.name}`); });
      $$('[data-fdel]', list).forEach(b => b.onclick = () => { const f = items[+b.dataset.fdel]; P.files = P.files.filter(x => x !== f); save(); RENDER.files(el); });
    }

    $('[data-newnote]', el)?.addEventListener('click', () => {
      const name = prompt('Nama file (mis. catatan.sql):', 'catatan.sql');
      if (!name) return;
      const content = prompt('Isi skrip SQL / catatan:', 'SELECT * FROM produk;');
      if (content === null) return;
      P.files.unshift({ id: 'n' + Date.now(), name: name.slice(0, 60), folder: 'Documents', content: content.slice(0, 8000), ts: Date.now() });
      save(); RENDER.files(el);
    });

    $('#fup', el).onchange = async e => {
      const file = e.target.files[0]; e.target.value = ''; if (!file) return;
      const st = $('#fstat', el); st.textContent = `Mengunggah ${file.name} ke Cloudinary...`;
      try {
        const res = await MEDIA.upload(file, 'dbalife/' + folder.toLowerCase());
        const targetFolder = res.type === 'image' ? 'Pictures' : 'Documents';
        P.files.unshift({ id: 'c' + Date.now(), name: res.name.slice(0, 60), url: res.url, type: res.type, folder: targetFolder, ts: Date.now() });
        if (P.files.length > 60) P.files.length = 60;
        save(); st.textContent = ''; el._folder = targetFolder; RENDER.files(el);
        toast(`Berhasil upload: ${res.name}`); beep('ok');
      } catch (er) { st.textContent = ''; toast('Upload gagal: ' + er.message, true); beep('err'); }
    };
  },
  social(el) {
    const logged = authUser && !authUser.isAnonymous;
    const npcs = [
      { id: 'rina', name: 'Bu Rina', emoji: '👩‍💼', role: 'Mentor DBA · Tips SQL & karier' },
      { id: 'dimas', name: 'Pak Dimas', emoji: '👨‍💻', role: 'IT Lead · Server & keamanan' },
      { id: 'sari', name: 'Sari', emoji: '😊', role: 'Teman kantor · Sales & ngobrol santai' },
      { id: 'nadia', name: 'Nadia', emoji: '🌸', role: isAdult() ? 'Pasangan (18+, sopan)' : 'Sahabat dekat (ramah pelajar)' },
      { id: 'raka', name: 'Raka', emoji: '🎸', role: isAdult() ? 'Pasangan (18+, sopan)' : 'Sahabat dekat (ramah pelajar)' }
    ];
    el.innerHTML = `<div class="row" style="margin-bottom:10px">
      <button data-stab="ai" class="${socialTab === 'ai' ? 'pri' : ''}" style="flex:1">🤖 Karakter AI (Gemini)</button>
      <button data-stab="friends" class="${socialTab === 'friends' ? 'pri' : ''}" style="flex:1">👥 Teman Asli${Object.keys(friendReqs).length ? ` (${Object.keys(friendReqs).length})` : ''}</button>
    </div><div id="socBody"></div>`;
    $$('[data-stab]', el).forEach(b => b.onclick = () => { socialTab = b.dataset.stab; activeChat = null; RENDER.social(el); });
    const body = $('#socBody', el);

    if (socialTab === 'ai') {
      if (!activeChat) {
        body.innerHTML = `<div class="mut" style="font-size:12px;margin-bottom:8px">${isAdult() ? 'Mode 18+ aktif (Nadia/Raka = pasangan sopan).' : 'Mode pelajar (<18) aktif (Nadia/Raka = sahabat). Atur tahun lahir di Profil.'}</div>
        <div class="npc-grid">${npcs.map(n => `<button class="card npc-card" data-npc="${n.id}"><div style="font-size:24px">${n.emoji}</div><b>${n.name}</b><div class="mut" style="font-size:11.5px">${n.role}</div></button>`).join('')}</div>`;
        $$('[data-npc]', body).forEach(b => b.onclick = () => { activeChat = b.dataset.npc; RENDER.social(el); });
      } else {
        const npc = npcs.find(x => x.id === activeChat) || npcs[0];
        const msgs = aiChat[npc.id] || [];
        body.innerHTML = `<div class="row"><button data-back>← Kembali</button><b>${npc.emoji} ${npc.name}</b><span class="mut" style="flex:1;font-size:12px">${npc.role}</span><button data-clrchat title="Hapus riwayat">Bersihkan</button></div>
        <div class="chatlog" id="clog">${msgs.length ? msgs.map(m => `<div class="bubble ${m.role === 'user' ? 'me' : 'them'}">${esc(m.text)}</div>`).join('') : `<div class="mut" style="text-align:center;padding:20px">Mulai obrolan dengan ${npc.name}!</div>`}</div>
        <form id="cform" class="row" style="flex-wrap:nowrap"><input name="msg" maxlength="500" placeholder="Ketik pesan untuk ${npc.name}..." required autocomplete="off"><button class="pri">Kirim</button></form>
        <div id="cquota" class="mut" style="font-size:11.5px;margin-top:4px"></div>`;
        const log = $('#clog', body); log.scrollTop = 1e9;
        $('[data-back]', body).onclick = () => { activeChat = null; RENDER.social(el); };
        $('[data-clrchat]', body).onclick = () => { aiChat[npc.id] = []; store.set('dbsim_aichat', aiChat); if (Cloud.online && uid) Cloud.set('aichat/' + uid, npc.id, null).catch(() => {}); RENDER.social(el); };
        $('#cform', body).onsubmit = async e => {
          e.preventDefault();
          const inp = e.target.msg, btn = $('button', e.target), text = inp.value.trim();
          if (!text) return;
          inp.value = ''; btn.disabled = true;
          const hist = (aiChat[npc.id] ||= []).slice(-10);
          aiChat[npc.id].push({ role: 'user', text });
          log.insertAdjacentHTML('beforeend', `<div class="bubble me">${esc(text)}</div><div class="bubble them mut" id="typingDot">${npc.name} sedang mengetik...</div>`);
          log.scrollTop = 1e9;
          try {
            const r = await AI.call('chat', { npc: npc.id, message: text, history: hist, ctx: { name: P.name, rank: rank(), mission: mission()?.title || '' } }, 35000);
            $('#typingDot', log)?.remove();
            aiChat[npc.id].push({ role: 'model', text: r.reply });
            if (aiChat[npc.id].length > 40) aiChat[npc.id] = aiChat[npc.id].slice(-40);
            store.set('dbsim_aichat', aiChat);
            if (Cloud.online && uid) Cloud.set('aichat/' + uid, npc.id, aiChat[npc.id]).catch(() => {});
            log.insertAdjacentHTML('beforeend', `<div class="bubble them">${esc(r.reply)}</div>`);
            log.scrollTop = 1e9;
            $('#cquota', body).textContent = r.quota ? `Kuota chat AI hari ini: ${r.quota.used}/${r.quota.limit}` : '';
            P.focus = Math.min(100, P.focus + 2); Room3D.setState('wave'); beep('mail'); save();
          } catch (er) {
            $('#typingDot', log)?.remove();
            aiChat[npc.id].pop();
            log.insertAdjacentHTML('beforeend', `<div class="err" style="font-size:12px">✖ ${esc(er.message)}</div>`);
            beep('err');
          } finally { btn.disabled = false; inp.focus(); }
        };
      }
      return;
    }

    // Tab Teman Asli (Firebase)
    if (!Cloud.online || !logged) {
      body.innerHTML = `<div class="card"><b>Fitur Teman & Chat Realtime</b><p class="mut" style="margin:6px 0">Daftar atau masuk dengan Email & Password (gratis) untuk menambah sesama pengguna dan mengobrol secara realtime.</p><button class="pri" id="goAcct">Login / Daftar Sekarang</button></div>`;
      $('#goAcct', body).onclick = () => openAccount('register');
      return;
    }
    if (activeChat) {
      const fid = activeChat, fname = scores[fid]?.name || fid.slice(0, 8), cid = [uid, fid].sort().join('_');
      body.innerHTML = `<div class="row"><button data-back>← Kembali</button><b>👤 ${esc(fname)}</b><span class="tag ok">Realtime</span></div>
      <div class="chatlog" id="flog"><div class="mut" style="text-align:center;padding:20px">Memuat pesan...</div></div>
      <form id="fform" class="row" style="flex-wrap:nowrap"><input name="msg" maxlength="500" placeholder="Kirim pesan ke ${esc(fname)}..." required autocomplete="off"><button class="pri">Kirim</button></form>`;
      $('[data-back]', body).onclick = () => { if (chatRef) chatRef.off(); chatRef = null; activeChat = null; RENDER.social(el); };
      if (chatRef) chatRef.off();
      chatRef = Cloud.db.ref('dbsim/chats/' + cid).limitToLast(60);
      chatRef.on('value', s => {
        const log = $('#flog', body); if (!log) return;
        const list = Object.values(s.val() || {}).sort((a, b) => a.ts - b.ts);
        log.innerHTML = list.length ? list.map(m => `<div class="bubble ${m.from === uid ? 'me' : 'them'}">${esc(m.text)}</div>`).join('') : '<div class="mut" style="text-align:center;padding:20px">Belum ada pesan. Sapa temanmu!</div>';
        log.scrollTop = 1e9;
      });
      $('#fform', body).onsubmit = async e => {
        e.preventDefault();
        const inp = e.target.msg, text = inp.value.trim(); if (!text) return;
        inp.value = '';
        try { await Cloud.db.ref('dbsim/chats/' + cid).push({ from: uid, text, ts: Date.now() }); beep(); }
        catch (er) { toast('Gagal kirim pesan: ' + er.message, true); }
      };
      return;
    }

    const reqList = Object.entries(friendReqs);
    const frList = Object.keys(friends).filter(k => friends[k]);
    const others = Object.entries(scores).filter(([id, s]) => id !== uid && s?.verified && !friends[id]).slice(0, 8);
    body.innerHTML = `<div class="card"><div class="mut" style="font-size:12px">ID Teman kamu (bagikan ke teman):</div>
      <div class="row" style="margin-top:4px"><code style="flex:1;font-size:11.5px;word-break:break-all">${esc(uid)}</code><button id="cpUid">Salin</button></div>
      <form id="addF" class="row" style="margin-top:8px;flex-wrap:nowrap"><input name="fid" placeholder="Tempel ID Teman (UID)" required><button class="pri">Tambah</button></form></div>
      ${reqList.length ? `<div class="card"><b>Permintaan Pertemanan (${reqList.length})</b>${reqList.map(([fid, r]) => `<div class="row" style="margin-top:6px"><span style="flex:1">${esc(r.name || fid.slice(0, 8))}</span><button class="pri" data-acc="${esc(fid)}">Terima</button><button data-rej="${esc(fid)}">Tolak</button></div>`).join('')}</div>` : ''}
      <div class="card"><b>Daftar Teman (${frList.length})</b>${frList.length ? frList.map(fid => `<div class="row" style="margin-top:6px"><span style="flex:1">👤 <b>${esc(scores[fid]?.name || fid.slice(0, 8))}</b> <span class="tag">${esc(scores[fid]?.rank || 'DBA')}</span></span><button class="pri" data-chat="${esc(fid)}">Chat</button></div>`).join('') : '<div class="mut" style="margin-top:6px">Belum ada teman. Tambah lewat ID atau dari daftar pemain di bawah.</div>'}</div>
      ${others.length ? `<div class="card"><b>Pemain Terdaftar Lainnya</b>${others.map(([id, s]) => `<div class="row" style="margin-top:6px"><span style="flex:1">${esc(s.name)} <span class="tag">${esc(s.rank)}</span></span><button data-sendreq="${esc(id)}">+ Tambah</button></div>`).join('')}</div>` : ''}`;
    $('#cpUid', body).onclick = () => navigator.clipboard.writeText(uid).then(() => toast('ID Teman disalin'));
    const sendReq = async target => {
      if (!target || target === uid) return toast('ID tidak valid', true);
      try { await Cloud.db.ref(`dbsim/requests/${target}/${uid}`).set({ name: P.name.slice(0, 24), ts: Date.now() }); toast('Permintaan pertemanan terkirim!'); }
      catch (er) { toast('Gagal: ' + er.message, true); }
    };
    $('#addF', body).onsubmit = e => { e.preventDefault(); sendReq(e.target.fid.value.trim()); e.target.reset(); };
    $$('[data-sendreq]', body).forEach(b => b.onclick = () => sendReq(b.dataset.sendreq));
    $$('[data-acc]', body).forEach(b => b.onclick = async () => {
      const fid = b.dataset.acc;
      try {
        await Cloud.db.ref(`dbsim/friends/${uid}/${fid}`).set(true);
        await Cloud.db.ref(`dbsim/friends/${fid}/${uid}`).set(true);
        await Cloud.db.ref(`dbsim/requests/${uid}/${fid}`).remove();
        toast('Sekarang kalian berteman!');
      } catch (er) { toast('Gagal: ' + er.message, true); }
    });
    $$('[data-rej]', body).forEach(b => b.onclick = () => Cloud.db.ref(`dbsim/requests/${uid}/${b.dataset.rej}`).remove());
    $$('[data-chat]', body).forEach(b => b.onclick = () => { activeChat = b.dataset.chat; RENDER.social(el); });
  },
  phone(el) {
    const CONTACTS = [
      { id: 'rina', name: 'Bu Rina', emoji: '👩‍💼', gender: 'female', role: 'Senior Mentor DBA · Bantuan SQL' },
      { id: 'dimas', name: 'Pak Dimas', emoji: '👨‍💻', gender: 'male', role: 'IT Lead Senior · Server & optimasi' },
      { id: 'sari', name: 'Sari', emoji: '😊', gender: 'female', role: 'Rekan Sales · Diskusi bisnis' },
      { id: 'nadia', name: 'Nadia', emoji: '🌸', gender: 'female', role: isAdult() ? 'Pasangan (18+, sopan)' : 'Sahabat dekat' },
      { id: 'raka', name: 'Raka', emoji: '🎸', gender: 'male', role: isAdult() ? 'Pasangan (18+, sopan)' : 'Sahabat dekat' }
    ];
    if (!callState) {
      el.innerHTML = `<div class="card"><b>📞 Telepon Suara (Text-to-Speech)</b><div class="mut" style="font-size:12px">Telepon senior untuk petunjuk misi lebih mudah, atau ngobrol dengan teman/pasangan. Suara otomatis menyesuaikan gender!</div></div>
      <div class="npc-grid">${CONTACTS.map(c => `<div class="card npc-card"><div class="row"><span style="font-size:26px">${c.emoji}</span><div><b>${c.name}</b><div class="mut" style="font-size:11px">${c.gender === 'female' ? 'Suara Wanita' : 'Suara Pria'}</div></div></div><div class="mut" style="font-size:11.5px;flex:1">${c.role}</div><button class="pri" data-dial="${c.id}" style="margin-top:6px">📞 Telepon</button></div>`).join('')}</div>`;
      $$('[data-dial]', el).forEach(b => b.onclick = () => { startCall(b.dataset.dial); RENDER.phone(el); });
      return;
    }
    const c = CONTACTS.find(x => x.id === callState.npc) || CONTACTS[0];
    const mm = String(Math.floor(callState.sec / 60)).padStart(2, '0'), ss = String(callState.sec % 60).padStart(2, '0');
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    el.innerHTML = `<div class="call-stage">
      <div class="call-av ${callState.ringing ? 'ringing' : ''}">${c.emoji}</div>
      <b>${c.name}</b> <span class="tag">${c.gender === 'female' ? '♀' : '♂'}</span>
      <div class="mut" id="callTime" style="font-size:12.5px;margin:2px 0 8px">${callState.ringing ? 'Berdering...' : `Terhubung · ${mm}:${ss}`}</div>
      <div class="row" style="justify-content:center">
        <button id="cTts">${callTts ? '🔊 Suara Aktif' : '🔇 Suara Bisu'}</button>
        <button id="cEnd" style="background:#dc2626;border-color:#f87171;color:#fff;font-weight:600">📵 Tutup Telepon</button>
      </div>
    </div>
    <div class="row" style="margin-bottom:6px">
      ${mission() ? `<button data-qsay="Tolong kasih petunjuk langkah pertama untuk misi ${esc(mission().title)} dong">💡 Petunjuk misi ini</button>` : ''}
      <button data-qsay="Jelaskan konsep SQL yang penting untuk tugas ini secara singkat">📖 Jelaskan konsep</button>
      <button data-qsay="Halo, lagi santai? Semangatin aku kerja dong!">☕ Ngobrol santai</button>
    </div>
    <div class="chatlog" id="callLog" style="max-height:200px">${callState.log.map(m => `<div class="bubble ${m.role === 'user' ? 'me' : 'them'}">${esc(m.text)}</div>`).join('')}</div>
    <form id="callForm" class="row" style="flex-wrap:nowrap">
      <input name="msg" maxlength="400" placeholder="Ketik atau klik 🎤 untuk bicara..." required autocomplete="off">
      ${SR ? '<button type="button" id="cMic" title="Bicara pakai mikrofon">🎤</button>' : ''}
      <button class="pri">Kirim</button>
    </form>`;
    const log = $('#callLog', el); log.scrollTop = 1e9;
    $('#cTts', el).onclick = () => { callTts = !callTts; if (!callTts) stopSpeak(); RENDER.phone(el); };
    $('#cEnd', el).onclick = () => { endCall(); RENDER.phone(el); };
    const ask = async text => {
      if (!callState || !text.trim()) return;
      callState.log.push({ role: 'user', text });
      log.insertAdjacentHTML('beforeend', `<div class="bubble me">${esc(text)}</div><div class="bubble them mut" id="cWait">${c.name} sedang menjawab...</div>`);
      log.scrollTop = 1e9;
      try {
        const hist = callState.log.slice(-9, -1);
        const r = await AI.call('chat', { npc: c.id, call: true, message: text, history: hist, ctx: { name: P.name, rank: rank(), mission: mission()?.title || '' } }, 35000);
        if (!callState) return;
        $('#cWait', log)?.remove();
        callState.log.push({ role: 'model', text: r.reply });
        log.insertAdjacentHTML('beforeend', `<div class="bubble them">${esc(r.reply)}</div>`);
        log.scrollTop = 1e9;
        speak(r.reply, c.gender);
        P.focus = Math.min(100, P.focus + 3); save();
      } catch (er) {
        $('#cWait', log)?.remove();
        log.insertAdjacentHTML('beforeend', `<div class="err" style="font-size:12px">✖ ${esc(er.message)}</div>`);
      }
    };
    $$('[data-qsay]', el).forEach(b => b.onclick = () => ask(b.dataset.qsay));
    $('#callForm', el).onsubmit = e => { e.preventDefault(); const v = e.target.msg.value.trim(); e.target.msg.value = ''; ask(v); };
    $('#cMic', el)?.addEventListener('click', () => {
      try {
        const rec = new SR(); rec.lang = 'id-ID'; rec.interimResults = false;
        const btn = $('#cMic', el); btn.textContent = '🔴';
        rec.onresult = ev => { btn.textContent = '🎤'; const t = ev.results[0]?.[0]?.transcript; if (t) ask(t); };
        rec.onerror = rec.onend = () => { btn.textContent = '🎤'; };
        rec.start();
      } catch { toast('Mikrofon tidak tersedia di browser ini', true); }
    });
  },
  raie(el) {
    const tab = el._dtab || 'home';
    const TIERS = [
      [50000, 1], [150000, 2], [350000, 3], [600000, 4], [1000000, 5]
    ];
    const adsFor = amt => {
      const hit = TIERS.find(t => t[0] === amt);
      return hit ? hit[1] : Math.max(1, Math.min(8, Math.ceil(amt / 200000)));
    };
    const claimedIg = !!P.igFollowClaimed;
    el.innerHTML = `<div class="raie-hero">
      <div class="row"><b style="font-size:17px;letter-spacing:.5px"><i class="fa-solid fa-wallet"></i> RAIE Pay</b><span class="tag" style="color:#fff;border-color:rgba(255,255,255,.4)">E-Wallet Resmi</span><span style="margin-left:auto;font-size:12px">${esc(P.name)}</span></div>
      <div class="raie-bal">Rp${P.money.toLocaleString('id')}</div>
      <div style="font-size:11.5px;opacity:.92">Terhubung langsung ke Simulator, Toko OS/HP, Kamar Gaming 3D</div>
      <div class="raie-acts">
        <button data-dt="topup"><i class="fa-solid fa-plus"></i> Top Up</button>
        <button data-dt="send"><i class="fa-solid fa-paper-plane"></i> Kirim</button>
        <button data-dt="qris"><i class="fa-solid fa-qrcode"></i> QRIS</button>
        <button id="raieAd" style="background:linear-gradient(90deg,#f59e0b,#eab308);color:#0f172a;font-weight:700"><i class="fa-solid fa-gift"></i> +25rb</button>
      </div>
    </div>
    <div class="promo-ig" style="margin:8px 0;padding:10px 12px">
      <div class="row" style="gap:8px;align-items:center">
        <i class="fa-brands fa-instagram" style="font-size:22px;color:#fde68a"></i>
        <div style="flex:1;min-width:0">
          <b style="font-size:12.5px">Follow @raihanevermore · GRATIS Rp1.000.000 RAIE!</b>
          <div style="font-size:11px;color:#fde68a">${claimedIg ? 'Hadiah Rp1.000.000 sudah masuk ke saldo RAIE kamu!' : 'Buka Instagram resmi @raihanevermore, follow, dan klaim 1 juta gratis!'}</div>
        </div>
        <button id="raieIgBtn" class="pri" style="min-height:30px;padding:4px 10px;font-size:11.5px;background:${claimedIg ? '#16a34a' : '#f59e0b'};color:${claimedIg ? '#fff' : '#0f172a'};border:0;font-weight:800" ${claimedIg ? 'disabled' : ''}>${claimedIg ? 'Diklaim' : 'Klaim 1 Jt'}</button>
      </div>
    </div>
    <div id="raieBody"></div>`;

    $$('[data-dt]', el).forEach(b => b.onclick = () => { el._dtab = el._dtab === b.dataset.dt ? 'home' : b.dataset.dt; RENDER.raie(el); });
    $('#raieAd', el).onclick = () => SmartAd.claimBonus(() => RENDER.raie(el));
    $('#raieIgBtn', el)?.addEventListener('click', () => window.claimInstagramPromo?.(() => RENDER.raie(el)));
    const body = $('#raieBody', el);

    if (tab === 'topup') {
      body.innerHTML = `<div class="card"><b><i class="fa-solid fa-circle-plus" style="color:var(--acc)"></i> Top Up Saldo RAIE (Verifikasi Iklan Sponsor)</b>
        <div class="mut" style="font-size:11.5px;margin:4px 0 8px">Pilih paket atau masukkan nominal. Jumlah kunjungan iklan otomatis menyesuaikan besarnya nominal Top Up!</div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(115px,1fr));gap:6px;margin-bottom:10px">
          ${TIERS.map(([v, n]) => `<button data-tv="${v}" style="flex-direction:column;gap:2px;padding:7px 6px"><b>+Rp${v.toLocaleString('id')}</b><span class="tag ok" style="font-size:10px">${n}× Iklan</span></button>`).join('')}
        </div>
        <form id="tuForm">
          <label>Nominal Top Up (Rp)<input type="number" name="amt" min="10000" max="2000000" step="10000" value="150000" required></label>
          <div id="tuReqInfo" class="tag ok" style="display:inline-block;margin:4px 0 8px">Membutuhkan 2× kunjungan iklan sponsor (±4 detik/iklan)</div>
          <label>Metode<select name="via"><option>Virtual Account Bank (VA)</option><option>Minimarket (Alfamart/Indomaret)</option><option>Kartu Debit / Kredit</option></select></label>
          <button class="pri" style="width:100%;margin-top:6px"><i class="fa-solid fa-shield-halved"></i> Lanjut Verifikasi Iklan &amp; Top Up</button>
        </form></div>`;
      const amtIn = $('#tuForm [name=amt]', body), infoEl = $('#tuReqInfo', body);
      const syncReq = () => {
        const val = Math.max(10000, Math.min(2000000, parseInt(amtIn.value) || 50000));
        const n = adsFor(val);
        infoEl.textContent = `Membutuhkan ${n}× kunjungan iklan sponsor untuk Top Up Rp${val.toLocaleString('id')}`;
      };
      amtIn.oninput = syncReq;
      $$('[data-tv]', body).forEach(b => b.onclick = () => { amtIn.value = b.dataset.tv; syncReq(); });
      syncReq();
      $('#tuForm', body).onsubmit = e => {
        e.preventDefault();
        const amt = Math.max(10000, Math.min(2000000, parseInt(e.target.amt.value) || 0));
        const via = e.target.via.value;
        const need = adsFor(amt);
        SmartAd.verifyChain(`Top Up RAIE +Rp${amt.toLocaleString('id')}`, need, () => {
          P.money += amt; logRaie(amt, `Top Up RAIE via ${via}`);
          beep('ok'); save(); el._dtab = 'home'; RENDER.raie(el); PhoneUI.render(); refresh('shop');
          if (typeof PhoneNotif !== 'undefined') PhoneNotif.push({ app: 'raie', icon: 'fa-solid fa-wallet', color: '#0284c7', title: 'RAIE Pay · Top Up Berhasil', body: `Saldo +Rp${amt.toLocaleString('id')} berhasil ditambahkan via ${via}.` });
          toast(`Top Up RAIE +Rp${amt.toLocaleString('id')} berhasil!`);
        });
      };
    } else if (tab === 'send') {
      body.innerHTML = `<div class="card"><b><i class="fa-solid fa-paper-plane"></i> Kirim Saldo RAIE</b>
        <form id="trForm" style="margin-top:8px">
          <label>Penerima<select name="to"><option>Bu Rina (Mentor)</option><option>Pak Dimas (IT Lead)</option><option>Sari (Sales)</option><option>Nadia</option><option>Raka</option></select></label>
          <label>Nominal (Rp)<input type="number" name="amt" min="5000" max="1000000" step="5000" value="25000" required></label>
          <label>Catatan<input name="note" maxlength="60" placeholder="Traktir kopi!"></label>
          <button class="pri" style="width:100%">Kirim Sekarang</button>
        </form></div>`;
      $('#trForm', body).onsubmit = e => {
        e.preventDefault();
        const amt = parseInt(e.target.amt.value) || 0, to = e.target.to.value;
        if (amt < 5000 || amt > P.money) return toast('Saldo RAIE tidak mencukupi!', true);
        P.money -= amt; P.focus = Math.min(100, P.focus + 5);
        logRaie(-amt, `Kirim RAIE ke ${to}`);
        beep('ok'); save(); el._dtab = 'home'; RENDER.raie(el); PhoneUI.render();
        toast(`Terkirim Rp${amt.toLocaleString('id')} ke ${to}! (+5 fokus)`);
      };
    } else if (tab === 'qris') {
      body.innerHTML = `<div class="card"><b><i class="fa-solid fa-qrcode"></i> Bayar Cepat QRIS RAIE</b>
        <div class="row" style="margin-top:8px">
          <button class="pri" data-qr="coffee" style="flex:1"><i class="fa-solid fa-mug-hot"></i> Kopi (Rp10.000)</button>
          <button data-qr="cashback" style="flex:1"><i class="fa-solid fa-gift"></i> Cashback Harian</button>
        </div></div>`;
      $('[data-qr=coffee]', body).onclick = () => {
        if (P.money < 10000) return toast('Saldo RAIE tidak cukup', true);
        P.money -= 10000; tick(10, 25, 15); logRaie(-10000, 'QRIS Kopi Hangat');
        beep('ok'); save(); el._dtab = 'home'; RENDER.raie(el); toast('Bayar QRIS Kopi berhasil! +25 Energi');
      };
      $('[data-qr=cashback]', body).onclick = () => {
        if (P.daneCbDay === P.day) return toast('Cashback hari ini sudah diklaim!', true);
        P.daneCbDay = P.day; P.money += 15000; logRaie(15000, 'Cashback Promo RAIE');
        beep('ok'); save(); el._dtab = 'home'; RENDER.raie(el); toast('Cashback RAIE +Rp15.000 masuk!');
      };
    } else {
      body.innerHTML = `<div class="card"><b><i class="fa-solid fa-clock-rotate-left"></i> Riwayat Transaksi RAIE</b>
        ${P.raieLog.slice(0, 14).map(tx => `<div class="row" style="margin-top:6px;padding-top:6px;border-top:1px solid var(--line)"><span style="flex:1;font-size:12.5px">${esc(tx.label)}</span><b style="color:${tx.amt >= 0 ? 'var(--ok)' : 'var(--bad)'}">${tx.amt >= 0 ? '+' : ''}Rp${tx.amt.toLocaleString('id')}</b></div>`).join('')}
      </div>`;
    }
  },
  dane(el) { return RENDER.raie(el); },
  netcfg(el) {
    P.sys ||= { wifiOn: true, ssid: 'DBA-Home-5G', ipMode: 'dhcp', ip: '192.168.1.10', mask: '255.255.255.0', gw: '192.168.1.1', dns: '8.8.8.8', h12: false };
    const s = P.sys;
    const WIFIS = [['DBA-Home-5G', '████ 5GHz'], ['Office-Server-LAN', '████ Gigabit'], ['Hotspot-HP', '███░ 5G']];
    const h = Math.floor(P.minutes / 60) % 24, m = P.minutes % 60;
    el.innerHTML = `<div class="card">
      <div class="row"><b style="flex:1">📶 Jaringan Wi-Fi</b><button id="nwToggle" class="${s.wifiOn !== false ? 'pri' : ''}">${s.wifiOn !== false ? 'Wi-Fi: AKTIF' : 'Wi-Fi: MATI'}</button></div>
      <div class="row" style="margin-top:8px">${WIFIS.map(([id, sig]) => `<button data-ssid="${id}" class="${s.wifiOn !== false && s.ssid === id ? 'pri' : ''}" style="flex:1;min-width:140px">${id} <span class="mut" style="font-size:11px">${sig}</span></button>`).join('')}</div>
    </div>
    <form class="card" id="ipForm"><b>🌐 Pengaturan Alamat IP & DNS</b>
      <div class="row" style="margin:6px 0">
        <label class="row" style="cursor:pointer"><input type="radio" name="mode" value="dhcp" style="width:auto" ${s.ipMode !== 'static' ? 'checked' : ''}>DHCP (Otomatis)</label>
        <label class="row" style="cursor:pointer"><input type="radio" name="mode" value="static" style="width:auto" ${s.ipMode === 'static' ? 'checked' : ''}>Static IP (Manual)</label>
      </div>
      <div class="row">
        <label style="flex:1">IPv4<input name="ip" value="${esc(s.ip)}" placeholder="192.168.1.10"></label>
        <label style="flex:1">Subnet Mask<input name="mask" value="${esc(s.mask)}" placeholder="255.255.255.0"></label>
      </div>
      <div class="row" style="margin-top:6px">
        <label style="flex:1">Gateway<input name="gw" value="${esc(s.gw)}" placeholder="192.168.1.1"></label>
        <label style="flex:1">DNS<input name="dns" value="${esc(s.dns)}" placeholder="8.8.8.8"></label>
      </div>
      <button class="pri" style="margin-top:8px">Simpan Konfigurasi IP</button>
    </form>
    <div class="card"><b>🕒 Pengaturan Waktu & Pencahayaan 3D</b>
      <div class="row" style="margin:8px 0">
        <button data-tm="480">🌅 Pagi (08:00)</button><button data-tm="780">☀️ Siang (13:00)</button>
        <button data-tm="1050">🌇 Senja (17:30)</button><button data-tm="1290">🌙 Malam (21:30)</button>
      </div>
      <form id="tmForm" class="row">
        <input type="number" name="hh" min="0" max="23" value="${h}" style="width:74px" aria-label="Jam"> :
        <input type="number" name="mm" min="0" max="59" value="${m}" style="width:74px" aria-label="Menit">
        <button class="pri">Atur Jam</button>
        <button type="button" id="fmt12">${s.h12 ? 'Format: 12 Jam' : 'Format: 24 Jam'}</button>
      </form>
    </div>`;
    $('#nwToggle', el).onclick = () => { s.wifiOn = s.wifiOn === false; save(); taskbar(); refresh('browser'); RENDER.netcfg(el); toast(s.wifiOn ? `Wi-Fi tersambung ke ${s.ssid}` : 'Wi-Fi dimatikan'); };
    $$('[data-ssid]', el).forEach(b => b.onclick = () => { s.wifiOn = true; s.ssid = b.dataset.ssid; save(); taskbar(); refresh('browser'); RENDER.netcfg(el); toast(`Terhubung ke Wi-Fi ${s.ssid}`); });
    $('#ipForm', el).onsubmit = e => {
      e.preventDefault();
      s.ipMode = e.target.mode.value;
      s.ip = s.ipMode === 'dhcp' ? '192.168.1.' + (10 + Math.floor(Math.random() * 200)) : (e.target.ip.value.trim() || '192.168.1.50');
      s.mask = e.target.mask.value.trim() || '255.255.255.0';
      s.gw = e.target.gw.value.trim() || '192.168.1.1';
      s.dns = e.target.dns.value.trim() || '8.8.8.8';
      save(); refresh('browser'); RENDER.netcfg(el); toast(`IP disimpan: ${s.ip} (${s.ipMode.toUpperCase()})`);
    };
    $$('[data-tm]', el).forEach(b => b.onclick = () => { P.jamAsli = false; P.minutes = +b.dataset.tm; Room3D.updateDayNight(); save(); taskbar(); RENDER.netcfg(el); toast(`Waktu diubah ke ${fmtClock(P.minutes)}`); });
    $('#tmForm', el).onsubmit = e => {
      e.preventDefault();
      const hh = Math.max(0, Math.min(23, parseInt(e.target.hh.value) || 0)), mm = Math.max(0, Math.min(59, parseInt(e.target.mm.value) || 0));
      P.jamAsli = false; P.minutes = hh * 60 + mm; Room3D.updateDayNight(); save(); taskbar(); RENDER.netcfg(el); toast(`Waktu diatur: ${fmtClock(P.minutes)}`);
    };
    $('#fmt12', el).onclick = () => { s.h12 = !s.h12; save(); taskbar(); RENDER.netcfg(el); };
  },
  shop(el) {
    const tab = el._stab || 'os';
    const LAP_OS = [
      ['linux', '🐧 DBA Linux OS', 0, 'OS bawaan ringan & cepat untuk DBA'],
      ['win11', '🪟 Windows 11 Pro', 350000, 'Taskbar tengah bergaya Fluent Glass Windows 11'],
      ['macos', '🍎 macOS Sonoma', 500000, 'Floating Dock modern & kaca buram elegan'],
      ['kali', '🐉 Kali Cyber OS', 650000, 'Tema hacker neon hijau + bonus XP misi']
    ];
    const PH_OS = [
      ['android', '🤖 Android 15', 0, 'HP bawaan dengan navigasi Material You'],
      ['ios', '🍎 iPhone 16 Pro (iOS)', 450000, 'Dynamic Island & desain sudut halus khas iPhone'],
      ['rog', '🎮 ROG Cyber Phone', 600000, 'Bezel neon RGB gaming & layar responsif']
    ];
    const emojis = { plant: '🪴', lamp: '💡', monitor: '🖥️', cat: '🐱', espresso: '☕', server: '🗄️', rgb: '🌈', guitar: '🎸' };
    el.innerHTML = `<div class="card row"><b style="flex:1"><i class="fa-solid fa-bag-shopping"></i> Toko OS, Gadget &amp; Kamar 3D</b><span class="tag ok">RAIE: Rp${P.money.toLocaleString('id')}</span></div>
      <div class="row" style="margin-bottom:10px">
        <button data-st="os" class="${tab === 'os' ? 'pri' : ''}" style="flex:1"><i class="fa-solid fa-laptop"></i> OS Laptop &amp; HP</button>
        <button data-st="room" class="${tab === 'room' ? 'pri' : ''}" style="flex:1"><i class="fa-solid fa-couch"></i> Perlengkapan Kamar</button>
      </div><div id="shopBody"></div>`;
    $$('[data-st]', el).forEach(b => b.onclick = () => { el._stab = b.dataset.st; RENDER.shop(el); });
    const body = $('#shopBody', el);
    if (tab === 'os') {
      const ownedLap = P.ownedLap ||= { linux: 1 };
      const ownedPh = P.ownedPh ||= { android: 1 };
      const premBadge = SmartAd.hasPass() ? `<span class="ad-badge">Boost Sponsor ${SmartAd.minsLeft()} mnt</span>` : '';
      body.innerHTML = `<div class="row" style="margin-bottom:6px"><h4 style="margin:0;flex:1"><i class="fa-solid fa-laptop-code"></i> Ganti / Beli OS Laptop</h4>${premBadge}</div>` +
        LAP_OS.map(([id, n, pr, desc]) => {
          const own = !!ownedLap[id], active = (P.laptopOs || 'linux') === id, prem = pr > 0;
          return `<div class="card row"><div style="flex:1"><b>${n}</b>${prem ? ' <span class="tag">Pro</span>' : ''}<div class="mut" style="font-size:12px">${desc}</div></div>${active ? '<span class="tag ok">Dipakai</span>' : own ? `<button class="pri" data-uselap="${id}">Pakai</button>` : `<button class="pri" data-buylap="${id}">Rp${pr.toLocaleString('id')}</button>`}</div>`;
        }).join('') +
        `<h4><i class="fa-solid fa-mobile-screen-button"></i> Ganti / Beli HP &amp; OS Smartphone</h4>` +
        PH_OS.map(([id, n, pr, desc]) => {
          const own = !!ownedPh[id], active = (P.phoneOs || 'android') === id, prem = pr > 0;
          return `<div class="card row"><div style="flex:1"><b>${n}</b>${prem ? ' <span class="tag">Pro</span>' : ''}<div class="mut" style="font-size:12px">${desc}</div></div>${active ? '<span class="tag ok">Dipakai</span>' : own ? `<button class="pri" data-useph="${id}">Pakai</button>` : `<button class="pri" data-buyph="${id}">Rp${pr.toLocaleString('id')}</button>`}</div>`;
        }).join('');
      $$('[data-uselap]', body).forEach(b => b.onclick = () => {
        const id = b.dataset.uselap;
        P.laptopOs = id; applyWallpaper(); save(); RENDER.shop(el); toast(`OS Laptop diganti ke ${id.toUpperCase()}!`);
      });
      $$('[data-buylap]', body).forEach(b => b.onclick = () => {
        const it = LAP_OS.find(x => x[0] === b.dataset.buylap);
        if (P.money < it[2]) return toast('Saldo RAIE belum cukup! Top Up di RAIE atau klaim Bonus Follow IG.', true);
        P.money -= it[2]; ownedLap[it[0]] = 1; P.laptopOs = it[0]; logRaie(-it[2], `Beli OS ${it[1]}`);
        applyWallpaper(); beep('ok'); save(); RENDER.shop(el); refresh('raie'); toast(`Berhasil beli & pasang ${it[1]}!`);
      });
      $$('[data-useph]', body).forEach(b => b.onclick = () => {
        const id = b.dataset.useph;
        P.phoneOs = id; PhoneUI.render(); save(); RENDER.shop(el); toast(`HP diganti ke ${id.toUpperCase()}!`);
      });
      $$('[data-buyph]', body).forEach(b => b.onclick = () => {
        const it = PH_OS.find(x => x[0] === b.dataset.buyph);
        if (P.money < it[2]) return toast('Saldo RAIE belum cukup! Top Up di RAIE atau klaim Bonus Follow IG.', true);
        P.money -= it[2]; ownedPh[it[0]] = 1; P.phoneOs = it[0]; logRaie(-it[2], `Beli HP ${it[1]}`);
        PhoneUI.render(); beep('ok'); save(); RENDER.shop(el); refresh('raie'); toast(`Berhasil beli & pakai ${it[1]}!`);
      });
    } else {
      body.innerHTML = SHOP.map(([id, name, price, desc]) => `<div class="card row"><span style="width:30px;text-align:center;font-size:20px;color:var(--acc)"><i class="${SHOP_ICONS[id] || 'fa-solid fa-cube'}"></i></span><div style="flex:1"><b>${esc(name)}</b><div class="mut" style="font-size:12px">${esc(desc)}</div></div>${P.items[id] ? '<span class="tag ok"><i class="fa-solid fa-check"></i> Dimiliki</span>' : `<button class="pri" data-sbuy="${id}">Rp${price.toLocaleString('id')}</button>`}</div>`).join('');
      $$('[data-sbuy]', body).forEach(b => b.onclick = () => {
        const s = SHOP.find(x => x[0] === b.dataset.sbuy);
        if (P.money < s[2]) return toast('Saldo RAIE belum cukup. Top Up di RAIE atau selesaikan misi.', true);
        if (Kirim.dipesan(s[0])) return toast('Sudah dipesan, tunggu kurirnya.'); P.money -= s[2]; logRaie(-s[2], `Beli online ${s[1]}`); beep('ok'); Kirim.order(s[0], s[1]);
        Room3D.syncProps(); save(); QuestSys.complete('q8_style'); RENDER.shop(el); refresh('raie');
      });
    }
  },
  board(el) {
    const rows = Object.entries(scores).map(([id, s]) => ({ ...s, id })).filter(s => typeof s?.xp === 'number').sort((a, b) => b.xp - a.xp).slice(0, 30);
    const certs = LEVELS.map(lv => {
      const all = missions().filter(m => m.level === lv), done = all.filter(m => P.done[m.id]).length, ok = all.length > 0 && done >= all.length;
      return `<div class="row" style="margin-top:6px"><span style="flex:1"><b>${lv}</b> <span class="mut">(${done}/${all.length} misi)</span></span>${ok ? `<button class="pri" data-cert="${lv}"><i class="fa-solid fa-award"></i> Unduh Sertifikat</button>` : '<span class="tag">Belum selesai</span>'}</div>`;
    }).join('');
    el.innerHTML = `<div class="card"><b>${esc(P.name)}</b> · ${rank()}<div>${Object.keys(P.done).length} dari ${missions().length} misi selesai · ${P.xp} XP · <i class="fa-solid fa-stopwatch"></i> ${fmtPlay(P.playSec)}</div></div>
    <div class="card"><b><i class="fa-solid fa-certificate"></i> Sertifikat Kelulusan per Level</b><div class="mut" style="font-size:12px">Selesaikan semua misi di satu level untuk membuka &amp; mengunduh sertifikat PNG resmi!</div>${certs}</div>
    <p class="mut">${Cloud.online ? 'Peringkat realtime (Firebase)' : 'Mode lokal: hanya perangkat ini. Isi konfigurasi Firebase untuk peringkat online.'}</p>
    <div class="res" style="max-height:none"><table class="t"><tr><th>#</th><th>Nama</th><th>Rank</th><th>Misi</th><th>XP</th></tr>${rows.map((s, i) => `<tr><td>${i + 1}</td><td>${esc(s.name)}${s.verified ? ' <i class="fa-solid fa-circle-check" style="color:var(--ok)" title="Akun terdaftar"></i>' : ''}</td><td>${esc(s.rank)}</td><td>${esc(s.done)}</td><td>${esc(s.xp)}</td></tr>`).join('')}</table></div>`;
    $$('[data-cert]', el).forEach(b => b.onclick = () => downloadCert(b.dataset.cert));
  },
  settings(el) {
    const logged = authUser && !authUser.isAnonymous;
    const wps = P.mode18 ? ['Biru', 'Hijau', 'Ungu', 'Cyberpunk 18+'] : ['Biru', 'Hijau', 'Ungu'];
    const vol = P.vol ||= { bgm: 0.65, voice: 0.95, sfx: 0.8 };
    const pBgm = Math.round((vol.bgm ?? 0.65) * 100);
    const pVoc = Math.round((vol.voice ?? 0.95) * 100);
    const pSfx = Math.round((vol.sfx ?? 0.8) * 100);
    el.innerHTML = `<div class="card row"><div style="flex:1"><b>${esc(P.name)}</b><div class="mut">${logged ? 'Login: ' + esc(authUser.email) : 'Mode tamu (opsional login untuk simpan ke cloud & tambah teman)'}</div></div><button class="pri" data-acct>${logged ? 'Kelola Akun' : 'Login / Daftar'}</button></div>
    <div class="card"><label>Nama karakter<input class="n" maxlength="24" value="${esc(P.name)}"></label></div>
    <div class="card"><b><i class="fa-solid fa-sliders"></i> Mixer Volume Audio, Musik &amp; Voice</b>
      <div class="vol-row"><span><i class="fa-solid fa-music"></i> Musik Latar</span><input type="range" id="vBgm" min="0" max="100" value="${pBgm}"><b id="vBgmT">${pBgm}%</b></div>
      <div class="vol-row"><span><i class="fa-solid fa-microphone-lines"></i> Suara / Voice</span><input type="range" id="vVoc" min="0" max="100" value="${pVoc}"><b id="vVocT">${pVoc}%</b></div>
      <div class="vol-row"><span><i class="fa-solid fa-bell"></i> Efek &amp; Notif</span><input type="range" id="vSfx" min="0" max="100" value="${pSfx}"><b id="vSfxT">${pSfx}%</b></div>
      <div class="row" style="margin-top:8px">
        <button data-mu><i class="fa-solid ${P.mute ? 'fa-volume-xmark' : 'fa-volume-high'}"></i> ${P.mute ? 'Audio: Bisu' : 'Audio: Aktif'}</button>
        <button data-bgm><i class="fa-solid fa-headphones"></i> ${BGM.isOn() ? 'Lo-Fi: Aktif' : 'Lo-Fi: Mati'}</button>
        <button id="vTest"><i class="fa-solid fa-play"></i> Tes Suara</button>
      </div>
      <label class="row" style="margin-top:8px;cursor:pointer"><input type="checkbox" id="chkAutoV" style="width:auto" ${P.autoVoice !== false ? 'checked' : ''}><span><i class="fa-solid fa-headset"></i> AI Pemantau Layar (Auto-Voice memandu saat membuka aplikasi &amp; ngoding)</span></label>
      <label class="row" style="margin-top:6px;cursor:pointer"><input type="checkbox" id="chkAmb" style="width:auto" ${P.ambient !== false ? 'checked' : ''}><span><i class="fa-solid fa-cloud-rain"></i> Suara Ambient Kamar Dinamis (Hujan, AC, TV, &amp; Ketikan Keyboard)</span></label>
    </div>
    <div class="card"><b><i class="fa-solid fa-palette"></i> Wallpaper &amp; Tampilan</b>
      <div class="row" style="margin-top:6px">${wps.map((w, i) => `<button data-wp="${i}" class="${!P.customWp && +P.wp === i ? 'pri' : ''}">${w}</button>`).join('')}
        <label style="display:inline-flex;align-items:center;gap:5px;padding:7px 12px;border:1px solid var(--acc);border-radius:10px;cursor:pointer;min-height:36px"><i class="fa-solid fa-image"></i> Upload Wallpaper <input type="file" id="wpUp" accept="image/*" hidden></label>
        ${P.customWp ? '<button data-clrwp>Reset Wallpaper</button>' : ''}
      </div>
      <div class="row" style="margin-top:8px">
        <button data-gfx="low" class="${typeof Gfx3D !== 'undefined' && Gfx3D.quality() === 'low' ? 'pri' : ''}"><i class="fa-solid fa-gauge-high"></i> 3D Low (60 FPS Mobile)</button>
        <button data-gfx="high" class="${typeof Gfx3D !== 'undefined' && Gfx3D.quality() === 'high' ? 'pri' : ''}"><i class="fa-solid fa-wand-magic-sparkles"></i> 3D High (Bloom + SSAO + Refleksi)</button>
      </div>
      <div class="mut" style="font-size:11.5px;margin-top:4px">Low: shadow 1024, contact shadow, refleksi EnvMap (otomatis di HP). High: shadow 2048, SSAO, UnrealBloom HDR (&gt;1.0) &amp; planar reflection.</div>
      <div class="row" style="margin-top:8px">
        <button data-lite><i class="fa-solid fa-cube"></i> ${P.lite ? 'Grafis: 2D Ringan' : 'Grafis: 3D'}</button>
        <button data-files><i class="fa-solid fa-folder-open"></i> File Explorer</button>
        <button id="setStory"><i class="fa-solid fa-film"></i> Tonton Cerita Intro</button>
      </div>
    </div>
    <div class="card"><b><i class="fa-solid fa-unlock-keyhole"></i> Mode 18+ &amp; Easter Egg Khusus</b>
      <label class="row" style="margin-top:6px;cursor:pointer"><input type="checkbox" id="chk18" style="width:auto" ${P.mode18 ? 'checked' : ''}><span>Aktifkan Mode 18+ (buka mode pasangan sopan Nadia/Raka, tema Cyberpunk, &amp; Easter Egg rahasia di Terminal)</span></label>
      <div class="mut" style="font-size:11.5px;margin-top:4px">${P.mode18 ? 'Aktif! Coba wallpaper Cyberpunk, ngobrol/telepon Nadia & Raka, atau ketik `matrix`, `hack`, `secret` di Terminal!' : 'Centang hanya jika kamu berusia 18+ tahun. Tetap ramah dan sopan.'}</div>
    </div>
    <div class="card"><b><i class="fa-solid fa-bell"></i> Notifikasi Push &amp; Install Aplikasi</b>
      <div class="mut" style="font-size:12px;margin:4px 0 8px">Aktifkan notifikasi agar tetap diingatkan saat ada tugas baru atau misi yang belum selesai (termasuk saat di luar browser via FCM).</div>
      <div class="row">
        <button class="pri" data-notif><i class="fa-solid fa-bell"></i> ${('Notification' in window && Notification.permission === 'granted') ? 'Notifikasi Aktif (Tes)' : 'Aktifkan Notifikasi'}</button>
        <button data-inst><i class="fa-solid fa-download"></i> ${Push.installEvent ? 'Install ke Perangkat' : 'Cara Install App'}</button>
      </div>
    </div>
    <div class="card"><a href="tambah.html" style="color:var(--acc)"><i class="fa-solid fa-chalkboard-user"></i> Panel Pengajar (tambah materi dan praktik)</a></div>
    <div class="card"><button data-rst><i class="fa-solid fa-trash"></i> Hapus semua progres</button></div>`;
    $('[data-acct]', el).onclick = () => openAccount();
    $('.n', el).onchange = e => { P.name = e.target.value.trim() || 'DBA Junior'; save(); publishScore(); room(); };
    $('#vBgm', el).oninput = e => { const v = +e.target.value; $('#vBgmT', el).textContent = v + '%'; BGM.setVolume(v / 100); save(); };
    $('#vVoc', el).oninput = e => { const v = +e.target.value; $('#vVocT', el).textContent = v + '%'; P.vol.voice = v / 100; save(); };
    $('#vSfx', el).oninput = e => { const v = +e.target.value; $('#vSfxT', el).textContent = v + '%'; P.vol.sfx = v / 100; save(); };
    $('#vTest', el).onclick = () => { beep('notif'); speak('Tes suara DBA Simulator. Volume voice dan notifikasi berjalan normal.', 'female'); };
    $('#chkAutoV', el).onchange = e => { P.autoVoice = e.target.checked; save(); taskbar(); toast(P.autoVoice ? 'AI Pemantau Layar aktif' : 'AI Pemantau Layar dimatikan'); };
    $('#chkAmb', el).onchange = e => { P.ambient = e.target.checked; AmbientAudio.sync(); save(); toast(P.ambient ? 'Suara Ambient Kamar aktif' : 'Suara Ambient dimatikan'); };
    $('#setStory', el).onclick = () => window.StoryIntro?.start();
    $$('[data-gfx]', el).forEach(b => b.onclick = () => {
      if (typeof Gfx3D === 'undefined') return;
      const m = Gfx3D.setQuality(b.dataset.gfx);
      save(); hud(); RENDER.settings(el);
      toast(m === 'high' ? 'Grafis 3D: HIGH (Shadow 2048, SSAO, Bloom HDR & Refleksi)' : 'Grafis 3D: LOW (Prioritas 60 FPS)');
    });
    $$('[data-wp]', el).forEach(b => b.onclick = () => { P.wp = +b.dataset.wp; P.customWp = ''; applyWallpaper(); save(); RENDER.settings(el); });
    $('[data-clrwp]', el)?.addEventListener('click', () => { P.customWp = ''; applyWallpaper(); save(); RENDER.settings(el); toast('Wallpaper direset'); });
    $('#wpUp', el).onchange = async e => {
      const f = e.target.files[0]; e.target.value = ''; if (!f) return;
      toast('Mengunggah wallpaper ke Cloudinary...');
      try {
        const res = await MEDIA.upload(f, 'dbalife/wallpapers');
        P.customWp = res.url;
        (P.files ||= []).unshift({ id: 'w' + Date.now(), name: res.name.slice(0, 60), url: res.url, type: 'image', folder: 'Pictures', ts: Date.now() });
        applyWallpaper(); save(); RENDER.settings(el); toast('Wallpaper berhasil dipasang!'); beep('ok');
      } catch (er) { toast('Gagal upload: ' + er.message, true); }
    };
    $('#chk18', el).onchange = async e => {
      const want = e.target.checked;
      if (!want) {
        P.mode18 = false;
        if (P.wp === 3) { P.wp = 0; applyWallpaper(); }
        save(); await syncCloud(); RENDER.settings(el); refresh('social', 'phone');
        return toast('Mode 18+ dimatikan.');
      }
      if (isMinor()) return toast('Mode 18+ tidak tersedia untuk usiamu.', true);
      P.mode18 = true;
      save(); await syncCloud(); RENDER.settings(el); refresh('social', 'phone');
      toast('Mode 18+ & Easter Egg aktif! Cek Terminal & Tema Cyberpunk.');
    };
    $('[data-mu]', el).onclick = () => { P.mute = !P.mute; if (P.mute) BGM.stop(); AmbientAudio.sync(); save(); RENDER.settings(el); };
    $('[data-bgm]', el).onclick = () => { const on = BGM.toggle(); P.bgm = on; save(); RENDER.settings(el); toast(on ? 'Musik latar Lo-Fi aktif' : 'Musik latar dimatikan'); };
    $('[data-lite]', el).onclick = () => { P.lite = !P.lite; save(); RENDER.settings(el); toast(P.lite ? 'Mode 2D Ringan aktif' : 'Mode 3D aktif'); };
    $('[data-files]', el).onclick = () => launch('files');
    $('[data-notif]', el).onclick = async () => {
      try {
        const pending = missions().filter(m => !P.done[m.id]).length + dueReviews().length;
        await Push.enable(uid, { pending, name: P.name });
        P.notif = true; save(); RENDER.settings(el); toast('Notifikasi aktif!');
      } catch (er) { toast(er.message, true); }
    };
    $('[data-inst]', el).onclick = async () => {
      if (await Push.install()) return toast('Aplikasi DBA Simulator terpasang!');
      toast('Di Chrome/Edge: klik ikon Install di address bar. Di HP/iOS: klik Bagikan / menu ⋮ lalu "Tambah ke Layar Utama".');
    };
    $('[data-rst]', el).onclick = () => { if (!confirm('Yakin hapus semua progres?')) return; localStorage.removeItem('dbsim_save'); localStorage.removeItem('dbsim_work'); localStorage.removeItem('dbsim_aichat'); location.reload(); };
  }
};
if (typeof EXTRA_APPS !== 'undefined') Object.assign(RENDER, EXTRA_APPS);
if (typeof CAREER_APPS !== 'undefined') Object.assign(RENDER, CAREER_APPS);
if (typeof IDE_APPS !== 'undefined') Object.assign(RENDER, IDE_APPS);
if (typeof SOCIAL_DESKTOP_APPS !== 'undefined') Object.assign(RENDER, SOCIAL_DESKTOP_APPS);

/* ---------- Akun, Profil, Sosial & Cloud Sync ---------- */
let scores = {}, uid = null, authUser = null, cloudTimer = null;
let socialTab = 'ai', activeChat = null, chatRef = null, friends = {}, friendReqs = {};
const aiChat = store.get('dbsim_aichat', {});

/* ---------- Telepon Suara (TTS gender-matched + volume) & Tamu Berkunjung 3D ---------- */
let callState = null, callTimer = null, callTts = true;
function stopSpeak() { try { window.speechSynthesis?.cancel(); } catch {} }
function speak(text, gender = 'female', onEnd) {
  const vol = Math.max(0, Math.min(1, P.vol?.voice ?? 0.95));
  if (!callTts || P.mute || vol <= 0.01 || !('speechSynthesis' in window)) { onEnd?.(); return; }
  try {
    stopSpeak();
    const u = new SpeechSynthesisUtterance(String(text).replace(/[*_`#]/g, ''));
    u.lang = 'id-ID';
    const vs = speechSynthesis.getVoices();
    const idVs = vs.filter(v => /id[-_]?id|indones/i.test(v.lang + ' ' + v.name));
    const pool = idVs.length ? idVs : vs;
    const match = gender === 'male'
      ? pool.find(v => /ardi|male|pria|man|david|daniel/i.test(v.name))
      : pool.find(v => /gadis|damayanti|female|wanita|woman|samantha|zira|google bahasa/i.test(v.name));
    if (match) u.voice = match;
    else if (idVs[0]) u.voice = idVs[0];
    u.pitch = gender === 'male' ? 0.84 : 1.15;
    u.rate = gender === 'male' ? 0.98 : 1.02;
    u.volume = vol;
    if (onEnd) u.onend = u.onerror = onEnd;
    speechSynthesis.speak(u);
  } catch { onEnd?.(); }
}
function startCall(npcId) {
  endCall();
  const gender = (npcId === 'dimas' || npcId === 'raka') ? 'male' : 'female';
  const greets = {
    rina: `Halo ${P.name}, ini Bu Rina. Ada tugas SQL yang mau kita bahas bareng?`,
    dimas: `Halo ${P.name}, Pak Dimas di sini. Gimana server dan query-nya, aman?`,
    sari: `Hai ${P.name}! Lagi sibuk banget ya? Yuk ngobrol sebentar!`,
    nadia: isAdult() ? `Halo sayang, kangen nih! Semangat ya ngerjain database-nya.` : `Hai ${P.name}! Lagi ngerjain misi apa nih? Semangat ya!`,
    raka: isAdult() ? `Halo sayang, jangan lupa istirahat ya. Aku selalu dukung kamu.` : `Yo ${P.name}! Lagi ngoding SQL? Cerita dong kalau ada yang susah!`
  };
  callState = { npc: npcId, ringing: true, sec: 0, log: [] };
  beep('ring');
  setTimeout(() => {
    if (!callState || callState.npc !== npcId) return;
    callState.ringing = false;
    const g = greets[npcId] || 'Halo!';
    callState.log.push({ role: 'model', text: g });
    speak(g, gender);
    refresh('phone'); PhoneUI.render();
    callTimer = setInterval(() => {
      if (!callState) return clearInterval(callTimer);
      callState.sec++;
      const el = $('#callTime');
      if (el) el.textContent = `Terhubung · ${String(Math.floor(callState.sec / 60)).padStart(2, '0')}:${String(callState.sec % 60).padStart(2, '0')}`;
    }, 1000);
  }, 1100);
}
function endCall() {
  clearInterval(callTimer); callTimer = null;
  callState = null; stopSpeak();
}
function incomingCall(npcId, note) {
  if (callState || $('.incoming') || window.tunggu?.()) return;
  const names = { rina: 'Bu Rina', dimas: 'Pak Dimas', sari: 'Sari', nadia: 'Nadia', raka: 'Raka' };
  const d = document.createElement('div'); d.className = 'incoming';
  d.innerHTML = `<i class="fa-solid fa-phone-volume" style="font-size:20px;color:var(--ok)"></i>
    <div><b>${names[npcId] || 'Senior'} menelepon...</b><div class="mut" style="font-size:12px">${esc(note || 'Ingin bicara denganmu')}</div></div>
    <button class="pri" data-ans style="background:#059669;border-color:#34d399"><i class="fa-solid fa-phone"></i> Angkat</button><button data-dec>Tolak</button>`;
  document.body.append(d); beep('ring');
  const ringLoop = setInterval(() => beep('ring'), 2600);
  const kill = () => { clearInterval(ringLoop); d.remove(); };
  const auto = setTimeout(kill, 14000);
  $('[data-ans]', d).onclick = () => { clearTimeout(auto); kill(); startCall(npcId); PhoneUI.show('call'); };
  $('[data-dec]', d).onclick = () => { clearTimeout(auto); kill(); };
}

/* ---------- Teman Berkunjung ke Kamar 3D (Ngobrol Teks/Voice, Mengajar & Bertanya) ---------- */
const VISITORS = [
  { id: 'rina', name: 'Bu Rina', role: 'Senior Mentor DBA', gender: 'female', color: 0x0284c7, hair: 0x2b1d16, look: 'f2', style: { hijab: 'pashmina', hijabColor: '#e9e1d6', outfit: 'fuli', soft: 1, pants: 'lebar', acc: ['kacamata_bening'] } },
  { id: 'dimas', name: 'Pak Dimas', role: 'IT Lead & Server', gender: 'male', color: 0x334155, hair: 0x1e1b18, look: 'm2' },
  { id: 'sari', name: 'Sari', role: 'Rekan Klien & Sales', gender: 'female', color: 0x059669, hair: 0x3b2316, look: 'f5' },
  { id: 'nadia', name: 'Nadia', role: 'Teman Dekat', gender: 'female', color: 0xe11d48, hair: 0x231712, look: 'f4' },
  { id: 'raka', name: 'Raka', role: 'Sahabat Developer', gender: 'male', color: 0xd97706, hair: 0x1f1916, look: 'm3' }
];
const VIS_LESSONS = [
  'Tips DBA: Selalu buat INDEX pada kolom yang sering dipakai di klausa WHERE atau JOIN agar query tidak melakukan full table scan.',
  'Ingat aturan emas DBA: sebelum menjalankan UPDATE atau DELETE di production, selalu cek dulu datanya memakai SELECT dengan kondisi WHERE yang sama!',
  'Normalisasi 3NF membantu mencegah data ganda dan anomali update, sedangkan denormalisasi dipakai terkendali untuk laporan analitik super cepat.',
  'Di XAMPP & phpMyAdmin, selalu pastikan service MySQL port 3306 aktif dan rutin lakukan Export backup file dot sql sebelum migrasi besar.',
  'Gunakan transaksi BEGIN, COMMIT, dan ROLLBACK saat mengubah saldo atau stok supaya data tetap konsisten kalau terjadi error di tengah jalan.'
];
const VIS_QUIZZES = [
  { q: 'Klausa SQL mana yang dipakai untuk memfilter hasil agregasi GROUP BY?', opts: ['WHERE', 'HAVING', 'ORDER BY'], ans: 1 },
  { q: 'Port default layanan MySQL di XAMPP adalah?', opts: ['80', '3306', '5432'], ans: 1 },
  { q: 'Perintah untuk mengambil data unik tanpa duplikat adalah?', opts: ['SELECT DISTINCT', 'SELECT UNIQUE ALL', 'GROUP ONLY'], ans: 0 },
  { q: 'Di Laravel Herd, perintah untuk menjalankan migrasi tabel adalah?', opts: ['php artisan migrate', 'php artisan serve', 'composer db'], ans: 0 }
];
let curVisitor = null;
function openVisitorPicker() {
  if ($('#os').style.display === 'block') showOS(false);
  const m = $('#modal');
  m.innerHTML = `<div class="mbox" style="max-width:460px">
    <div class="row" style="margin-bottom:8px"><h3 style="flex:1;margin:0"><i class="fa-solid fa-user-group"></i> Panggil Senior ke Kamar</h3><button data-close><i class="fa-solid fa-xmark"></i></button></div>
    <p class="mut" style="font-size:12.5px;margin-bottom:10px">Teman akan datang lewat pintu kamar 3D! Kamu bisa ngobrol teks/suara, minta diajarkan materi SQL, atau ikut kuis dadakan.</p>
    ${VISITORS.map(v => `<div class="card row" style="padding:10px"><span class="dot" style="background:#${v.color.toString(16).padStart(6, '0')}"></span><div style="flex:1"><b>${v.name}</b><div class="mut" style="font-size:11.5px">${v.role} · ${v.gender === 'female' ? 'Suara Wanita' : 'Suara Pria'}</div></div><button class="pri" data-inv="${v.id}"><i class="fa-solid fa-door-open"></i> Undang</button></div>`).join('')}
  </div>`;
  m.hidden = false;
  const close = () => { m.hidden = true; };
  $('[data-close]', m).onclick = close;
  m.onclick = e => { if (e.target === m) close(); };
  $$('[data-inv]', m).forEach(b => b.onclick = () => { close(); inviteVisitor(b.dataset.inv); });
}
function inviteVisitor(id) {
  const v = VISITORS.find(x => x.id === id) || VISITORS[0];
  if ($('#os').style.display === 'block') showOS(false);
  curVisitor = { ...v, log: [{ who: v.name, text: `Halo ${P.name}! Aku mampir ke kamarmu nih. Mau ngobrol, belajar SQL, atau tes kuis singkat?` }] };
  beep('visit');
  Room3D.visitor?.enter({ name: v.name, color: v.color, gender: v.gender, hair: v.hair, look: v.look, style: v.style });
  say(`${v.name} masuk lewat pintu kamar!`);
  renderVisitorBar();
  Room3D.visitor?.talk(true);
  speak(curVisitor.log[0].text, v.gender, () => Room3D.visitor?.talk(false));
  emitEvent('visitor:in');
}
function renderVisitorBar() {
  const bar = $('#visitorBar');
  if (!bar) return;
  if (!curVisitor) { bar.hidden = true; bar.innerHTML = ''; return; }
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  bar.hidden = false;
  bar.innerHTML = `<div class="row" style="margin-bottom:4px">
      <b style="flex:1;font-size:13px"><i class="fa-solid fa-user-check" style="color:var(--ok)"></i> ${esc(curVisitor.name)} <span class="mut" style="font-weight:400">· di kamar</span></b>
      <button id="visBye" style="min-height:26px;padding:2px 8px;font-size:11.5px"><i class="fa-solid fa-door-open"></i> Pamit</button>
    </div>
    <div class="vis-log" id="visLog">${curVisitor.log.slice(-6).map(x => `<div><b>${esc(x.who)}:</b> ${esc(x.text)}</div>`).join('')}</div>
    <div id="visQuiz"></div>
    <div class="row" style="margin-bottom:6px">
      <button id="visTeach" style="flex:1;min-height:28px;font-size:12px"><i class="fa-solid fa-chalkboard-user"></i> Ajarkan SQL</button>
      <button id="visAsk" style="flex:1;min-height:28px;font-size:12px"><i class="fa-solid fa-circle-question"></i> Tanya Kuis</button>
    </div>
    <form id="visForm" class="row" style="flex-wrap:nowrap">
      <input name="m" maxlength="240" placeholder="Ngobrol teks / klik mic..." required autocomplete="off" style="padding:6px 8px;font-size:12.5px">
      ${SR ? '<button type="button" id="visMic" style="min-height:32px;padding:4px 8px" title="Bicara langsung"><i class="fa-solid fa-microphone"></i></button>' : ''}
      <button class="pri" style="min-height:32px;padding:4px 10px"><i class="fa-solid fa-paper-plane"></i></button>
    </form>`;
  const log = $('#visLog', bar); log.scrollTop = 1e9;
  const reply = text => {
    if (!curVisitor) return;
    curVisitor.log.push({ who: curVisitor.name, text });
    renderVisitorBar();
    Room3D.visitor?.talk(true);
    speak(text, curVisitor.gender, () => Room3D.visitor?.talk(false));
  };
  $('#visBye', bar).onclick = () => {
    const nm = curVisitor.name;
    stopSpeak(); Room3D.visitor?.talk(false);
    curVisitor = null; bar.hidden = true;
    beep('door');
    Room3D.visitor?.leave(() => say(`${nm} sudah pulang lewat pintu.`));
    say(`${nm} berpamitan dan berjalan keluar...`);
  };
  $('#visTeach', bar).onclick = () => {
    const tip = VIS_LESSONS[Math.floor(Math.random() * VIS_LESSONS.length)];
    P.focus = Math.min(100, P.focus + 6); P.xp += 10; save();
    reply(tip);
    toast('+10 XP & +6 Fokus dari belajar bareng!');
  };
  $('#visAsk', bar).onclick = () => {
    const qz = VIS_QUIZZES[Math.floor(Math.random() * VIS_QUIZZES.length)];
    reply(`Aku punya pertanyaan buatmu: ${qz.q}`);
    const qBox = $('#visQuiz', bar);
    if (!qBox) return;
    qBox.innerHTML = `<div class="card" style="padding:8px;margin:6px 0"><div style="font-size:12px;margin-bottom:6px"><b>${esc(qz.q)}</b></div><div class="row">${qz.opts.map((o, idx) => `<button data-vq="${idx}" style="flex:1;min-height:28px;font-size:11.5px">${esc(o)}</button>`).join('')}</div></div>`;
    $$('[data-vq]', qBox).forEach(btn => btn.onclick = () => {
      const ok = +btn.dataset.vq === qz.ans;
      qBox.innerHTML = '';
      if (ok) { P.xp += 35; P.focus = Math.min(100, P.focus + 10); save(); beep('ok'); reply(`Tepat sekali! Jawabannya memang ${qz.opts[qz.ans]}. Keren!`); toast('+35 XP & +10 Fokus!'); }
      else { beep('err'); reply(`Hampir! Jawaban yang tepat adalah ${qz.opts[qz.ans]}. Tidak apa-apa, kita belajar bareng!`); }
    });
  };
  const sendChat = async msg => {
    if (!curVisitor || !msg.trim()) return;
    curVisitor.log.push({ who: P.name, text: msg });
    renderVisitorBar();
    try {
      const r = await AI.call('chat', { npc: curVisitor.id, call: true, message: msg, history: [], ctx: { name: P.name, rank: rank(), mission: mission()?.title || '' } }, 25000);
      reply(r.reply);
    } catch {
      const fallback = ['Semangat WFH-nya ya! Kalau butuh tips SQL atau XAMPP tinggal klik Ajarkan SQL.', 'Kamar kerja kamu keren banget! Jangan lupa istirahat dan jaga perut tetap kenyang ya.', 'Coba cek Email Tugas atau latihan query di phpMyAdmin bareng aku!'];
      reply(fallback[Math.floor(Math.random() * fallback.length)]);
    }
  };
  $('#visForm', bar).onsubmit = e => { e.preventDefault(); const v = e.target.m.value.trim(); e.target.m.value = ''; sendChat(v); };
  $('#visMic', bar)?.addEventListener('click', () => {
    try {
      const rec = new SR(); rec.lang = 'id-ID'; rec.interimResults = false;
      const b = $('#visMic', bar); b.innerHTML = '<i class="fa-solid fa-circle" style="color:#ef4444"></i>';
      rec.onresult = ev => { const t = ev.results[0]?.[0]?.transcript; if (t) sendChat(t); };
      rec.onerror = rec.onend = () => { b.innerHTML = '<i class="fa-solid fa-microphone"></i>'; };
      rec.start();
    } catch { toast('Mikrofon tidak tersedia di browser ini', true); }
  });
}
let matrixStop = null;
function toggleMatrix(forceOn) {
  if (matrixStop && !forceOn) { matrixStop(); return; }
  if (matrixStop) return;
  const c = document.createElement('canvas'); c.id = 'matrix';
  c.width = innerWidth; c.height = innerHeight; document.body.append(c);
  const ctx = c.getContext('2d'), cols = Math.floor(c.width / 16), drops = Array(cols).fill(1);
  const id = setInterval(() => {
    ctx.fillStyle = 'rgba(0,0,0,0.08)'; ctx.fillRect(0, 0, c.width, c.height);
    ctx.fillStyle = '#22c55e'; ctx.font = '14px monospace';
    drops.forEach((y, i) => {
      ctx.fillText(String.fromCharCode(0x30A0 + Math.random() * 96), i * 16, y * 16);
      drops[i] = y * 16 > c.height && Math.random() > 0.975 ? 0 : y + 1;
    });
  }, 45);
  matrixStop = () => { clearInterval(id); c.remove(); matrixStop = null; };
  setTimeout(() => { if (matrixStop) matrixStop(); }, 12000);
}
function downloadCert(level) {
  const c = document.createElement('canvas'); c.width = 1200; c.height = 800;
  const g = c.getContext('2d');
  const bg = g.createLinearGradient(0, 0, 1200, 800);
  bg.addColorStop(0, '#091124'); bg.addColorStop(1, '#172554');
  g.fillStyle = bg; g.fillRect(0, 0, 1200, 800);
  g.strokeStyle = '#fbbf24'; g.lineWidth = 10; g.strokeRect(32, 32, 1136, 736);
  g.strokeStyle = 'rgba(56,189,248,0.45)'; g.lineWidth = 2; g.strokeRect(52, 52, 1096, 696);
  g.textAlign = 'center';
  g.fillStyle = '#38bdf8'; g.font = 'bold 26px system-ui, sans-serif';
  g.fillText('DBA LIFE · DATABASE ADMINISTRATOR SIMULATOR', 600, 140);
  g.fillStyle = '#fbbf24'; g.font = 'bold 58px Georgia, serif';
  g.fillText('SERTIFIKAT KELULUSAN', 600, 230);
  g.fillStyle = '#cbd5e1'; g.font = '24px system-ui, sans-serif';
  g.fillText('Diberikan dengan bangga kepada:', 600, 310);
  g.fillStyle = '#ffffff'; g.font = 'bold 62px system-ui, sans-serif';
  g.fillText(P.name, 600, 405);
  g.fillStyle = '#34d399'; g.font = 'bold 34px system-ui, sans-serif';
  g.fillText(`Telah Menyelesaikan Level ${level.toUpperCase()}`, 600, 490);
  g.fillStyle = '#94a3b8'; g.font = '22px system-ui, sans-serif';
  g.fillText(`Pangkat: ${rank()}  ·  Total XP: ${P.xp}  ·  Misi Selesai: ${Object.keys(P.done).length}`, 600, 555);
  const dateStr = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  const serial = 'DBA-' + new Date().getFullYear() + '-' + hash((uid || P.name) + ':' + level).toString(36).toUpperCase().slice(0, 6);
  g.fillStyle = '#64748b'; g.font = '18px monospace';
  g.fillText(`Tanggal: ${dateStr}   |   No. Sertifikat: ${serial}`, 600, 675);
  const a = document.createElement('a'); a.href = c.toDataURL('image/png');
  a.download = `Sertifikat-DBA-Life-${level}.png`; a.click();
  beep('ok'); toast(`Sertifikat Level ${level} diunduh!`);
}
function watchSocial() {
  if (!Cloud.online || !uid) return;
  Cloud.watch('friends/' + uid, v => { friends = v || {}; refresh('social'); });
  Cloud.watch('requests/' + uid, v => { friendReqs = v || {}; refresh('social'); if ($('#os').style.display === 'block') desktop(); });
  Cloud.db.ref('dbsim/aichat/' + uid).once('value').then(s => { if (s.val()) { Object.assign(aiChat, s.val()); store.set('dbsim_aichat', aiChat); } }).catch(() => {});
}
function publishScore() {
  if (!uid) return;
  const verified = !!(authUser && !authUser.isAnonymous);
  Cloud.set('leaderboard', uid, { name: P.name.slice(0, 24), xp: P.xp, done: Object.keys(P.done).length, rank: rank(), avatar: P.avatar || 'sky', verified, ts: Date.now() }).catch(e => console.warn(e.message));
}
function queueCloudSave() {
  if (!Cloud.online || !uid) return;
  clearTimeout(cloudTimer);
  cloudTimer = setTimeout(syncCloud, 2000);
}
async function syncCloud() {
  if (!Cloud.online || !uid) return;
  try {
    const saveStr = JSON.stringify(P);
    let workStr = JSON.stringify(work);
    if (workStr.length > 2900000) workStr = '{}';
    const profile = { name: P.name.slice(0, 24), avatar: P.avatar || 'sky', mode18: !!P.mode18 && !isMinor() };
    if (P.photo) profile.photo = String(P.photo).slice(0, 490);
    if (typeof P.birthYear === 'number' && P.birthYear >= 1900 && P.birthYear <= 2030) profile.birthYear = P.birthYear;
    await Cloud.db.ref('dbsim/users/' + uid).set({ save: saveStr.slice(0, 199000), work: workStr, profile, ts: Date.now() });
    window.simpanOnline = { ok: true, ts: Date.now() };
  } catch (e) { window.simpanOnline = { ok: false, pesan: e.message }; console.warn('Cloud sync gagal:', e.message); }
}
document.addEventListener('visibilitychange', () => { if (document.hidden && uid) { clearTimeout(cloudTimer); syncCloud(); } });
const statusSimpan = () => { const s = window.simpanOnline; return !Cloud.online ? 'Mode lokal: progres hanya tersimpan di perangkat ini.' : !s ? 'Progres tersimpan di perangkat; simpan online berjalan otomatis.' : s.ok ? `Tersimpan online ke Firebase pukul ${new Date(s.ts).toLocaleTimeString('id-ID')}.` : `Simpan online gagal: ${s.pesan}`; };
async function masukGoogle() {
  const provider = new firebase.auth.GoogleAuthProvider(); provider.setCustomParameters({ prompt: 'select_account' });
  try {
    const kini = Cloud.auth.currentUser;
    if (kini?.isAnonymous) { authUser = (await kini.linkWithPopup(provider)).user; uid = authUser.uid; await syncCloud(); toast('Akun Google tersambung. Progres tersimpan online.'); }
    else { authUser = (await Cloud.auth.signInWithPopup(provider)).user; uid = authUser.uid; toast(await loadCloud(uid) ? 'Masuk dengan Google, progres dimuat.' : 'Masuk dengan Google.'); }
  } catch (e) {
    if (e.code === 'auth/credential-already-in-use' && e.credential) { authUser = (await Cloud.auth.signInWithCredential(e.credential)).user; uid = authUser.uid; toast(await loadCloud(uid) ? 'Masuk ke akun Google lama, progres dimuat.' : 'Masuk dengan Google.'); }
    else throw e;
  }
  publishScore(); watchSocial(); hud(); refresh('settings', 'board', 'mail', 'review', 'social');
}
async function loadCloud(targetUid) {
  if (!Cloud.online || !targetUid) return false;
  try {
    const snap = await Cloud.db.ref('dbsim/users/' + targetUid).once('value');
    const data = snap.val();
    if (!data?.save) return false;
    const remoteP = JSON.parse(data.save);
    if ((remoteP.xp || 0) >= P.xp || Object.keys(remoteP.done || {}).length > Object.keys(P.done).length) {
      Object.assign(P, remoteP);
      if (data.work) {
        const rw = JSON.parse(data.work);
        Object.keys(work).forEach(k => delete work[k]);
        Object.assign(work, rw);
      }
      store.set('dbsim_save', P); store.set('dbsim_work', work);
      applyWallpaper();
      loadEngine(true); room(); hud(); refresh('mail', 'materi', 'review', 'board', 'settings', 'files');
      return true;
    }
  } catch (e) { console.warn('Gagal muat cloud save:', e.message); }
  return false;
}

function openAccount(tab = 'register') {
  const m = $('#modal'), logged = authUser && !authUser.isAnonymous;
  const errText = e => ({
    'auth/email-already-in-use': 'Email sudah terdaftar. Pilih tab Masuk.',
    'auth/weak-password': 'Password minimal 6 karakter.',
    'auth/invalid-email': 'Format email tidak valid.',
    'auth/invalid-credential': 'Email atau password salah.',
    'auth/user-not-found': 'Akun tidak ditemukan.',
    'auth/wrong-password': 'Password salah.',
    'auth/operation-not-allowed': 'Email/Password belum diaktifkan di Firebase Console.'
  }[e?.code] || e?.message || 'Gagal');

  m.innerHTML = `<div class="mbox">
    <div class="row" style="margin-bottom:10px"><h3 style="flex:1;margin:0">👤 Profil & Akun</h3><button data-close aria-label="Tutup">✕</button></div>
    <div class="card">
      <label>Nama karakter<input id="pName" maxlength="24" value="${esc(P.name)}"></label>
      <label>Tahun lahir (opsional, untuk filter usia chat AI)<input id="pYear" type="number" min="1950" max="2020" placeholder="contoh: 2008" value="${P.birthYear || ''}"></label>
      <div class="mut" style="font-size:12px;margin-bottom:8px">${P.birthYear ? (isAdult() ? 'Mode 18+: karakter pasangan sopan tersedia.' : 'Mode <18 tahun: karakter AI memakai mode sahabat ramah pelajar.') : 'Tanpa tahun lahir dianggap mode <18 tahun (ramah pelajar).'}</div>
      <div style="font-size:13px">Warna baju / avatar & foto profil</div>
      <div class="row" style="margin:6px 0 10px">
        <div class="swatches" style="margin:0">${Object.entries(AVATARS).map(([k, c]) => `<button type="button" data-av="${k}" class="${P.avatar === k ? 'on' : ''}" style="background:${c}" aria-label="Warna ${k}"></button>`).join('')}</div>
        <label style="display:inline-flex;align-items:center;gap:5px;padding:5px 10px;border:1px solid var(--acc);border-radius:10px;cursor:pointer;font-size:12px">📷 Upload Foto <input type="file" id="avUp" accept="image/*" hidden></label>
        ${P.photo ? '<button type="button" id="clrAv" style="min-height:30px;padding:4px 8px;font-size:12px">Hapus Foto</button>' : ''}
      </div>
      <button class="pri" id="pSave">Simpan profil</button>
    </div>
    <div class="card mut" style="font-size:12px">${esc(statusSimpan())}</div>
    ${!Cloud.online ? '<div class="card mut">Mode offline/lokal. Hubungkan ke internet/Firebase untuk login email & sinkronisasi cloud.</div>' : logged ? `
    <div class="card">
      <div class="msg" style="margin-bottom:6px">✔ Masuk sebagai <b>${esc(authUser.email)}</b></div>
      <div class="mut" style="font-size:12px;word-break:break-all;margin-bottom:8px">ID Teman (UID): <code>${esc(uid)}</code></div>
      <div class="row"><button type="button" id="copyMyUid">Salin ID</button><button type="button" id="syncNow">Sinkronkan Cloud</button><button type="button" id="doLogout">Keluar</button></div>
    </div>` : `
    <div class="card">
      <button type="button" id="google" class="pri" style="width:100%;margin-bottom:6px"><i class="fa-brands fa-google"></i> Masuk / daftar dengan Google</button>
      <div id="googleErr" class="err" style="font-size:12.5px;margin-bottom:6px"></div>
      <div class="row" style="margin-bottom:8px">
        <button type="button" data-tab="register" class="${tab === 'register' ? 'pri' : ''}" style="flex:1">Daftar (Simpan Progres)</button>
        <button type="button" data-tab="login" class="${tab === 'login' ? 'pri' : ''}" style="flex:1">Masuk Akun Lama</button>
      </div>
      <p class="mut" style="font-size:12px;margin-bottom:8px">${tab === 'register' ? 'Opsional: ubah akun tamu ini jadi akun permanen tanpa kehilangan XP & misi.' : 'Masuk ke akun email yang sudah pernah didaftarkan untuk memuat progres.'}</p>
      <form id="authForm">
        <label>Email<input type="email" name="email" required autocomplete="email"></label>
        <label>Password (min. 6 karakter)<input type="password" name="pw" required minlength="6" autocomplete="${tab === 'register' ? 'new-password' : 'current-password'}"></label>
        <div class="row"><button class="pri" style="flex:1">${tab === 'register' ? 'Daftar & Simpan' : 'Masuk'}</button></div>
        <div id="authErr" class="err" style="margin-top:6px;font-size:12.5px"></div>
      </form>
    </div>`}
  </div>`;
  m.hidden = false;
  const close = () => { m.hidden = true; };
  $('[data-close]', m).onclick = close;
  m.onclick = e => { if (e.target === m) close(); };
  $$('[data-av]', m).forEach(b => b.onclick = () => {
    P.avatar = b.dataset.av;
    $$('[data-av]', m).forEach(x => x.classList.toggle('on', x === b));
    hud(); room();
  });
  $('#avUp', m)?.addEventListener('change', async e => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    toast('Mengunggah foto profil...');
    try {
      const res = await MEDIA.upload(f, 'dbalife/avatars');
      P.photo = res.url;
      (P.files ||= []).unshift({ id: 'a' + Date.now(), name: res.name.slice(0, 60), url: res.url, type: 'image', folder: 'Pictures', ts: Date.now() });
      save(); await syncCloud(); hud(); toast('Foto profil dipasang!'); openAccount(tab);
    } catch (er) { toast('Upload gagal: ' + er.message, true); }
  });
  $('#clrAv', m)?.addEventListener('click', async () => { P.photo = ''; save(); await syncCloud(); hud(); openAccount(tab); });
  $('#pSave', m).onclick = async () => {
    P.name = $('#pName', m).value.trim() || 'DBA Junior';
    const y = parseInt($('#pYear', m).value);
    P.birthYear = (y >= 1950 && y <= 2020) ? y : null;
    save(); await syncCloud(); publishScore(); room(); refresh('settings', 'board');
    toast('Profil disimpan'); openAccount(tab);
  };
  $$('[data-tab]', m).forEach(b => b.onclick = () => openAccount(b.dataset.tab));
  $('#google', m)?.addEventListener('click', async () => {
    try { await masukGoogle(); close(); }
    catch (e) { $('#googleErr', m).textContent = e.code === 'auth/operation-not-allowed' ? 'Login Google belum diaktifkan di Firebase Console.' : e.code === 'auth/unauthorized-domain' ? 'Domain ini belum diizinkan di Firebase (Authentication > Settings > Authorized domains).' : e.code === 'auth/popup-blocked' ? 'Jendela Google diblokir browser. Izinkan pop-up lalu coba lagi.' : errText(e); }
  });
  $('#copyMyUid', m)?.addEventListener('click', () => navigator.clipboard.writeText(uid).then(() => toast('ID Teman disalin')));
  $('#syncNow', m)?.addEventListener('click', async () => { await syncCloud(); publishScore(); toast('Progres tersinkron ke cloud'); });
  $('#doLogout', m)?.addEventListener('click', async () => {
    await syncCloud();
    await Cloud.auth.signOut();
    try { authUser = (await Cloud.auth.signInAnonymously()).user; uid = authUser.uid; } catch { authUser = null; }
    hud(); refresh('settings', 'board'); toast('Keluar ke mode tamu'); openAccount('login');
  });
  $('#authForm', m)?.addEventListener('submit', async e => {
    e.preventDefault();
    const email = e.target.email.value.trim(), pw = e.target.pw.value, errEl = $('#authErr', m);
    errEl.textContent = '';
    try {
      if (tab === 'register') {
        const cred = firebase.auth.EmailAuthProvider.credential(email, pw);
        if (Cloud.auth.currentUser?.isAnonymous) authUser = (await Cloud.auth.currentUser.linkWithCredential(cred)).user;
        else authUser = (await Cloud.auth.createUserWithEmailAndPassword(email, pw)).user;
        uid = authUser.uid;
        await syncCloud(); publishScore();
        toast('Akun dibuat! Progresmu sekarang tersimpan di cloud.');
      } else {
        authUser = (await Cloud.auth.signInWithEmailAndPassword(email, pw)).user;
        uid = authUser.uid;
        const loaded = await loadCloud(uid);
        publishScore();
        toast(loaded ? 'Berhasil masuk! Progres cloud dimuat.' : 'Berhasil masuk!');
      }
      watchSocial(); hud(); refresh('settings', 'board', 'mail', 'review', 'social'); close();
    } catch (er) { errEl.textContent = errText(er); }
  });
}

function setSplash(pct, msg) {
  const f = $('#splashFill'), t = $('#splashMsg');
  if (f) f.style.width = pct + '%';
  if (t && msg) t.textContent = msg;
}
// Loading screen minimal terlihat sekitar 3 detik sejak benar-benar tampil di layar
let splashShownAt = 0;
requestAnimationFrame(() => splashShownAt = performance.now());
function hideSplash() {
  const sp = $('#bootSplash');
  if (!sp || sp.classList.contains('done')) return;
  if ($('#gerbangMulai')) return void setTimeout(hideSplash, 300);
  const wait = 3000 - (performance.now() - (splashShownAt || performance.now()));
  if (wait > 0) { setSplash(96, 'Hampir siap...'); return void setTimeout(hideSplash, wait); }
  setSplash(100, 'Workstation WFH siap!');
  sp.classList.add('done');
  setTimeout(() => sp.remove(), 550);
}

async function boot() {
  setSplash(25, 'Memuat mesin database SQLite...');
  Push.initPWA();
  applyWallpaper();
  applyOrientation();
  try { await loadSQL(); loadEngine(); }
  catch (e) { setSplash(100, 'Gagal memuat mesin database.'); hideSplash(); $('#say').textContent = 'Gagal memuat mesin database. Periksa koneksi internet lalu muat ulang.'; console.error(e); return; }
  setSplash(65, 'Menghubungkan layanan cloud & kamar WFH 3D...');
  await Cloud.init();
  setSplash(92, 'Menyiapkan ruang kerja & aplikasi DBA...');
  room(); hud(); setWeather(P.weather || 'cerah');
  QuestSys.init();
  if (typeof PhoneNotif !== 'undefined') PhoneNotif.startTicker();
  if (P.named) say(`Halo ${P.name}! Jalan pakai ${matchMedia('(pointer: coarse)').matches ? 'analog' : 'tombol WASD'}, temui Kak Dini, lalu buka Laptop.`);
  $$('[data-room]').forEach(b => b.onclick = () => ACT[b.dataset.room]?.());
  const unlockAmb = () => { AmbientAudio.unlock(); removeEventListener('pointerdown', unlockAmb); removeEventListener('keydown', unlockAmb); };
  addEventListener('pointerdown', unlockAmb, { passive: true });
  addEventListener('keydown', unlockAmb, { passive: true });
  document.addEventListener('visibilitychange', () => AmbientAudio.sync());
  hideSplash();
  if (Cloud.online) {
    try {
      const existing = await new Promise(ok => { const off = Cloud.auth.onAuthStateChanged(u => { off(); ok(u); }); });
      authUser = existing || (await Cloud.auth.signInAnonymously()).user;
      uid = authUser.uid;
      if (!authUser.isAnonymous) await loadCloud(uid);
      watchSocial();
      if (P.notif && 'Notification' in window && Notification.permission === 'granted') {
        const pending = missions().filter(m => !P.done[m.id]).length + dueReviews().length;
        Push.enable(uid, { pending, name: P.name }).catch(() => {});
      }
    } catch (e) { toast('Login anonim Firebase gagal: aktifkan di Authentication', true); }
  } else {
    uid = store.get('dbsim_uid') || 'lokal-' + Math.random().toString(36).slice(2, 9); store.set('dbsim_uid', uid);
  }
  hud();
  // Waktu bermain realtime + jam WFH, cuaca, tagihan, rasa lapar & insiden server
  let secTick = 0;
  setInterval(() => {
    if (document.hidden || window.tunggu?.()) return;
    P.playSec = (P.playSec || 0) + 1;
    const pc = $('#playClock');
    if (pc) pc.textContent = fmtPlay(P.playSec);
    secTick++;
    if (P.jamAsli !== false) {
      const n = new Date(), m = n.getHours() * 60 + n.getMinutes();
      if (m !== Math.floor(P.minutes)) {
        if (P.minutes - m > 720) { P.day++; onDayAdvance(); }
        P.minutes = m; Room3D.updateDayNight?.(); const c = $('#clock'); if (c) c.innerHTML = `<i class="fa-regular fa-clock"></i> ${fmtClock(P.minutes)}`;
      }
    }
    if (secTick % 15 === 0) {
      if (P.jamAsli === false) { P.minutes = (P.minutes + 1) % 1440; if (P.minutes === 0) { P.day++; onDayAdvance(); } }
      P.hunger = Math.max(0, (P.hunger ?? 85) - 0.35);
      Room3D.updateDayNight?.();
      Room3D.setMood?.({ hungry: P.hunger < 30, tired: P.energy < 25 });
      const c = $('#clock'); if (c) c.textContent = fmtClock(P.minutes);
      if (P.hunger < 22 && secTick % 60 === 0) {
        beep('stomach');
        emitEvent('need:hungry');
      }
    }
    // Cek insiden server darurat otomatis sesekali setelah pemain aktif > 3 menit
    if (secTick >= 180 && secTick % 180 === 0 && typeof CareerSys !== 'undefined' && !CareerSys.hasActiveIncident?.()) {
      // insiden hanya muncul saat kamu sedang di depan laptop dan tidak off duty
      if (!P.offDuty && $('#os').style.display === 'block' && Object.keys(P.done).length >= 1 && Math.random() < 0.35) CareerSys.triggerIncident?.(false);
    }
    if (secTick % 60 === 0 && engine) save();
  }, 1000);
  let known = null;
  const changed = () => {
    const n = missions().length, left = missions().filter(m => !P.done[m.id]).length + dueReviews().length;
    if (known !== null && n > known) {
      toast('Ada tugas baru dari pengajar!'); beep('mail');
      Push.notifyLocal('Tugas Baru di DBA Simulator!', 'Pengajar baru saja menambahkan tugas/materi baru. Yuk kerjakan!');
    }
    known = n; Push.syncPending(uid, left, P.name);
    refresh('mail', 'materi', 'review'); if ($('#os').style.display === 'block') desktop();
  };
  Cloud.watch('content/missions', v => { cloudContent.missions = v; loadEngine(); changed(); });
  Cloud.watch('content/materi', v => { cloudContent.materi = v; refresh('materi', 'review'); if ($('#os').style.display === 'block') desktop(); });
  Cloud.watch('leaderboard', v => { scores = v; refresh('board', 'social'); });
  // Pengingat berkala (tiap 3 jam) jika ada tugas atau review yang belum dikerjakan
  const remind = () => {
    const left = missions().filter(m => !P.done[m.id]).length, due = dueReviews().length;
    const last = store.get('dbsim_last_remind', 0);
    if ((left || due) && Date.now() - last >= 3 * 3600 * 1000) {
      store.set('dbsim_last_remind', Date.now());
      Push.notifyLocal('Pengingat DBA Simulator', `Masih ada ${left} misi & ${due} review kuis yang menunggumu!`);
    }
  };
  setTimeout(remind, 8000);
  setInterval(remind, 30 * 60 * 1000);
  addEventListener('pwa-ready', () => refresh('settings'));
  publishScore();
}
addEventListener('pagehide', () => { if (engine) save(); });
boot();

