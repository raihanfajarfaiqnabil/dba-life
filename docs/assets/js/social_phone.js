/* ---------- Ekosistem Smartphone Real-Time: Notifikasi Live, App Store, Instagram, WhatsApp & Threads ---------- */

const PHONE_CATALOG = [
  { id: 'whatsapp',  name: 'WhatsApp',  cat: 'Pesan',     size: 48, core: false, icon: 'fa-brands fa-whatsapp',  bg: 'linear-gradient(135deg,#16a34a,#22c55e)', desc: 'Chat real-time dengan rekan DBA, NPC AI, teman online & telepon suara.' },
  { id: 'instagram', name: 'Instagram', cat: 'Sosial',    size: 64, core: false, icon: 'fa-brands fa-instagram', bg: 'linear-gradient(135deg,#f59e0b,#ec4899,#8b5cf6)', desc: 'Bagikan foto, lihat Stories, dan follow @raihanevermore untuk bonus Rp1.000.000 RAIE!' },
  { id: 'threads',   name: 'Threads',   cat: 'Sosial',    size: 36, core: false, icon: 'fa-brands fa-threads',   bg: 'linear-gradient(135deg,#0f172a,#334155)', desc: 'Diskusi singkat & curhatan harian komunitas DBA dan programmer.' },
  { id: 'raie',      name: 'RAIE Pay',  cat: 'Keuangan',  size: 42, core: false, icon: 'fa-solid fa-wallet',     bg: 'linear-gradient(135deg,#0284c7,#06b6d4)', desc: 'Dompet digital RAIE untuk saldo, top-up, transfer, QRIS & promo IG.' },
  { id: 'call',      name: 'Telepon',   cat: 'Utama',     size: 18, core: true,  icon: 'fa-solid fa-phone',      bg: 'linear-gradient(135deg,#059669,#10b981)', desc: 'Telepon suara TTS interaktif ke Senior DBA & teman.' },
  { id: 'store',     name: 'App Store', cat: 'Utama',     size: 24, core: true,  icon: 'fa-solid fa-bag-shopping', bg: 'linear-gradient(135deg,#2563eb,#38bdf8)', desc: 'Pasang atau hapus aplikasi smartphone pilihanmu.' },
  { id: 'music',     name: 'Lo-Fi',     cat: 'Hiburan',   size: 28, core: false, icon: 'fa-solid fa-headphones', bg: 'linear-gradient(135deg,#7c3aed,#a855f7)', desc: 'Radio Lo-Fi ambient & pengaturan volume audio.' },
  { id: 'notes',     name: 'Catatan',   cat: 'Produktivitas', size: 14, core: false, icon: 'fa-solid fa-note-sticky', bg: 'linear-gradient(135deg,#d97706,#fbbf24)', desc: 'Catat snippet SQL, to-do harian, dan ide proyek cepat.' },
  { id: 'youtube',   name: 'YouTube',   cat: 'Hiburan',   size: 58, core: false, icon: 'fa-brands fa-youtube',   bg: 'linear-gradient(135deg,#dc2626,#ef4444)', desc: 'Tonton tutorial database, Laravel & musik kerja.' },
  { id: 'browser',   name: 'Chrome',    cat: 'Internet',  size: 52, core: false, icon: 'fa-brands fa-chrome',    bg: 'linear-gradient(135deg,#0ea5e9,#22c55e)', desc: 'Buka browser internet & localhost:3000.' },
  { id: 'calc',      name: 'Kalkulator', cat: 'Alat',     size: 10, core: false, icon: 'fa-solid fa-calculator', bg: 'linear-gradient(135deg,#334155,#64748b)', desc: 'Kalkulator cepat untuk hitung gaji proyek & query.' },
  { id: 'sync',      name: 'Sync PC',   cat: 'Utama',     size: 12, core: true,  icon: 'fa-solid fa-link',       bg: 'linear-gradient(135deg,#0f766e,#14b8a6)', desc: 'Hubungkan HP dengan Laptop OS & Wi-Fi Hotspot.' }
];

const DEFAULT_PHONE_APPS = ['whatsapp', 'instagram', 'threads', 'raie', 'call', 'store', 'music', 'sync'];

function getPhoneApps() {
  if (!Array.isArray(P.phoneApps) || !P.phoneApps.length) P.phoneApps = [...DEFAULT_PHONE_APPS];
  for (const req of ['store', 'call', 'sync']) if (!P.phoneApps.includes(req)) P.phoneApps.push(req);
  return P.phoneApps;
}

/* ---------- Real-Time Phone Notification Engine ---------- */
const PhoneNotif = (() => {
  let banner = null, hideTimer = null, started = false;
  const ensureList = () => (Array.isArray(P.phoneNotifs) ? P.phoneNotifs : (P.phoneNotifs = []));

  function unreadCount() {
    return ensureList().filter(n => !n.read).length;
  }

  function syncBadges() {
    const u = unreadCount();
    const txt = u > 0 ? (u > 9 ? '9+' : String(u)) : '';
    for (const id of ['#hudPhBadge', '#roomPhBadge', '#wPhBadge', '#phShadeBadge']) {
      const el = $(id);
      if (el) el.textContent = txt;
    }
  }

  function dismissBanner() {
    clearTimeout(hideTimer);
    if (banner) banner.hidden = true;
  }

  function push({ app = 'whatsapp', icon = 'fa-solid fa-bell', color = '#38bdf8', title = 'Notifikasi HP', body = '', silent = false } = {}) {
    const list = ensureList();
    const item = { id: 'pn' + Date.now() + Math.random().toString(36).slice(2, 5), app, icon, color, title: String(title).slice(0, 50), body: String(body).slice(0, 140), ts: Date.now(), read: false };
    list.unshift(item);
    if (list.length > 35) list.length = 35;
    syncBadges();
    if (typeof save === 'function') save();

    if (!silent && typeof beep === 'function') beep('mail');

    // Jangan ganggu saat Story Intro atau Modal penting sedang menutupi layar
    if ($('#storyOverlay')) return item;
    if (!banner) {
      banner = document.createElement('div');
      banner.id = 'phoneBanner';
      banner.hidden = true;
      document.body.append(banner);
    }
    banner.innerHTML = `<div class="pb-ic" style="background:${color}"><i class="${icon}"></i></div>
      <div class="pb-txt">
        <b style="font-size:12.5px;display:block;color:#f8fafc">${esc(item.title)}</b>
        <span style="font-size:11.5px;color:#cbd5e1;display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(item.body)}</span>
      </div>
      <button class="pb-x" aria-label="Tutup notifikasi"><i class="fa-solid fa-xmark"></i></button>`;
    banner.hidden = false;
    banner.onclick = e => {
      if (e.target.closest('.pb-x')) { dismissBanner(); return; }
      item.read = true; syncBadges(); dismissBanner();
      if (typeof PhoneUI !== 'undefined') PhoneUI.show(item.app);
    };
    clearTimeout(hideTimer);
    hideTimer = setTimeout(dismissBanner, 5200);
    return item;
  }

  function markAllRead() {
    ensureList().forEach(n => { n.read = true; });
    syncBadges();
    if (typeof save === 'function') save();
  }

  function clearAll() {
    P.phoneNotifs = [];
    syncBadges();
    if (typeof save === 'function') save();
  }

  const AUTO_POOL = [
    { app: 'whatsapp', icon: 'fa-brands fa-whatsapp', color: '#16a34a', title: 'WhatsApp · Nadia', body: 'Hei! Lagi sibuk ngoding SQL? Kapan-kapan nongkrong di Kafe DBA yuk!' },
    { app: 'instagram', icon: 'fa-brands fa-instagram', color: '#ec4899', title: 'Instagram · @raihanevermore', body: 'Jangan lupa follow @raihanevermore untuk klaim GRATIS Rp1.000.000 RAIE!' },
    { app: 'threads', icon: 'fa-brands fa-threads', color: '#334155', title: 'Threads · @bu_rina', body: 'Tips DBA hari ini: selalu cek WHERE sebelum UPDATE atau DELETE di produksi!' },
    { app: 'whatsapp', icon: 'fa-brands fa-whatsapp', color: '#16a34a', title: 'WhatsApp · Pak Dimas', body: 'Cek Kantor & Server di Perumahan hari ini ya, ada tunjangan shift +Rp75.000 RAIE.' },
    { app: 'instagram', icon: 'fa-brands fa-instagram', color: '#ec4899', title: 'Instagram · sari_dba', body: 'Menyukai postinganmu dan mengomentari: "Setup kamarnya makin keren!"' },
    { app: 'threads', icon: 'fa-brands fa-threads', color: '#334155', title: 'Threads · @raka.sql', body: 'Baru nyobain VS Code Terminal di DBA Simulator, bisa jalanin mysql -e langsung!' },
    { app: 'whatsapp', icon: 'fa-brands fa-whatsapp', color: '#16a34a', title: 'WhatsApp · Kak Dini', body: 'Kalau bingung lanjut ke mana, cek kartu Misi Eksplorasi di kiri atas atau temui aku di map!' }
  ];

  function startTicker() {
    if (started) return;
    started = true;
    // Seed 2 notifikasi awal jika masih kosong agar inbox HP terasa hidup
    if (!ensureList().length) {
      P.phoneNotifs.push(
        { id: 'pn_init1', app: 'instagram', icon: 'fa-brands fa-instagram', color: '#ec4899', title: 'Instagram · @raihanevermore', body: 'Follow @raihanevermore di Instagram untuk bonus GRATIS Rp1.000.000 Saldo RAIE!', ts: Date.now() - 120000, read: false },
        { id: 'pn_init2', app: 'whatsapp', icon: 'fa-brands fa-whatsapp', color: '#16a34a', title: 'WhatsApp · Kak Dini', body: 'Selamat datang di DBA Simulator! Dekati aku di kamar 3D untuk misi pertamamu.', ts: Date.now() - 60000, read: false }
      );
      syncBadges();
    }
    let idx = 0;
    setInterval(() => {
      if (document.hidden || !$('#modal')?.hidden || $('#storyOverlay')) return;
      if (typeof callState !== 'undefined' && callState) return;
      const item = AUTO_POOL[idx % AUTO_POOL.length];
      idx++;
      if (item.app === 'instagram' && P.igFollowClaimed && item.body.includes('1.000.000')) {
        push({ app: 'instagram', icon: 'fa-brands fa-instagram', color: '#ec4899', title: 'Instagram · @raihanevermore', body: 'Story baru dari @raihanevermore: "Terima kasih sudah follow & main DBA Simulator!"' });
      } else {
        push(item);
      }
    }, 78000);
  }

  return { push, unreadCount, markAllRead, clearAll, syncBadges, dismissBanner, startTicker, list: ensureList };
})();

/* ---------- Seed & Data Media Sosial (Instagram + Threads) ---------- */
const SEED_IG_POSTS = [
  {
    id: 'ig_raihan_1', user: 'raihanevermore', verified: true, av: '#0284c7',
    grad: 'linear-gradient(135deg,#0f172a,#0369a1 55%,#7c3aed)',
    badge: 'OFFICIAL · DBA SIMULATOR',
    title: 'Selamat Datang di DBA Simulator!',
    caption: 'Follow Instagram @raihanevermore sekarang juga dan klaim bonus GRATIS Rp1.000.000 saldo RAIE buat upgrade kamar gaming & beli laptop baru! #dbasimulator #raihanevermore #sql',
    likes: 12480, liked: false,
    comments: [{ u: 'nadia.dev', t: 'Keren banget update 3D & VS Code-nya!' }, { u: 'raka.sql', t: 'Langsung dapet 1 juta RAIE mantap!' }],
    ts: Date.now() - 3600000 * 3
  },
  {
    id: 'ig_nadia_2', user: 'nadia.dev', verified: false, av: '#a855f7',
    grad: 'linear-gradient(135deg,#3b0764,#ec4899 60%,#f59e0b)',
    badge: 'KAFE DBA · WFC',
    title: 'Ngopi sambil optimasi INDEX SQL',
    caption: 'Query laporan yang tadinya 4 detik sekarang cuma 12ms setelah pasang B-Tree Index! Ada yang mau WFC bareng di Kafe DBA?',
    likes: 342, liked: false,
    comments: [{ u: 'sari_dba', t: 'Otw Kafe DBA habis shift ya!' }],
    ts: Date.now() - 3600000 * 7
  },
  {
    id: 'ig_dimas_3', user: 'pak_dimas.it', verified: true, av: '#059669',
    grad: 'linear-gradient(135deg,#022c22,#059669 55%,#0ea5e9)',
    badge: 'DATA CENTER · SERVER',
    title: 'Checklist Backup 3-2-1 Selesai',
    caption: 'Jangan lupa absen shift di Kantor & Server Perumahan DBA hari ini. Tunjangan Rp75.000 RAIE langsung masuk dompet!',
    likes: 519, liked: false,
    comments: [{ u: 'bu_rina', t: 'Keren Pak Dimas, backup wajib dites restore juga!' }],
    ts: Date.now() - 3600000 * 14
  }
];

const SEED_THREADS = [
  { id: 'th_1', user: 'raihanevermore', verified: true, av: '#0284c7', text: 'Update terbaru DBA Simulator sudah hadir! Ada mode Fullscreen bersih, VS Code + Terminal, Analog 3D tanpa tembus, RAIE Pay, dan Instagram/WhatsApp/Threads realtime. Jangan lupa klaim bonus Rp1.000.000 RAIE ya!', likes: 984, reposts: 215, liked: false, replies: [{ u: 'bu_rina', t: 'Materi 14 modul + Praktik Langsung-nya sangat membantu mahasiswa!' }], ts: Date.now() - 7200000 },
  { id: 'th_2', user: 'raka.sql', verified: false, av: '#d97706', text: 'Jujur siapa yang pernah lupa nulis WHERE waktu jalanin UPDATE di server staging? Untung kemarin pakai BEGIN TRANSACTION & ROLLBACK 😅', likes: 164, reposts: 38, liked: false, replies: [{ u: 'pak_dimas', t: 'Makanya selalu SELECT dulu sebelum UPDATE!' }], ts: Date.now() - 18000000 },
  { id: 'th_3', user: 'nadia.dev', verified: false, av: '#a855f7', text: 'Baru kelar dekor kamar gaming + pasang AC & Smart TV di DBA Simulator pakai saldo RAIE. Vibes WFH-nya berasa nyata banget!', likes: 229, reposts: 19, liked: false, replies: [], ts: Date.now() - 28000000 }
];

function getIgPosts() {
  if (!Array.isArray(P.igPosts) || !P.igPosts.length) P.igPosts = JSON.parse(JSON.stringify(SEED_IG_POSTS));
  return P.igPosts;
}
function getThreadsPosts() {
  if (!Array.isArray(P.threads) || !P.threads.length) P.threads = JSON.parse(JSON.stringify(SEED_THREADS));
  return P.threads;
}

const SOCIAL_NPCS = [
  { id: 'rina',  name: 'Bu Rina',   role: 'Senior Mentor DBA',   color: '#0284c7', init: 'BR', greet: 'Halo! Ada kendala query SQL atau desain tabel hari ini?' },
  { id: 'dimas', name: 'Pak Dimas', role: 'IT Lead · Server',    color: '#059669', init: 'PD', greet: 'Halo tim! Jangan lupa backup database dan cek absen shift di kantor ya.' },
  { id: 'sari',  name: 'Sari',      role: 'Tetangga & Rekan',    color: '#e11d48', init: 'SR', greet: 'Hai! Lagi istirahat ngoding? Yuk keluar rumah jalan-jalan di taman.' },
  { id: 'nadia', name: 'Nadia',     role: 'Teman Dekat · WFC',   color: '#a855f7', init: 'ND', greet: 'Hai! Aku lagi di dekat Kafe DBA nih, mampir ngopi bareng yuk!' },
  { id: 'raka',  name: 'Raka',      role: 'Sahabat Developer',   color: '#d97706', init: 'RK', greet: 'Bro! Udah nyobain VS Code Terminal dan materi Window Function belum?' }
];

function fallbackWaReply(npc, msg) {
  const m = msg.toLowerCase();
  if (/sql|select|join|query|tabel|database|error/.test(m)) return `${npc.name}: Coba cek lagi nama kolom & tanda titik koma (;), atau buka aplikasi Materi Lengkap lalu klik "Praktik Langsung" biar lebih jelas!`;
  if (/kopi|kafe|makan|lapar/.test(m)) return `${npc.name}: Sama, aku juga pengen kopi nih! Kamu bisa ambil camilan di kamar atau jalan ke Kafe DBA di Perumahan.`;
  if (/halo|hai|pagi|siang|malam|apa kabar/.test(m)) return `${npc.name}: Halo ${P.name}! Kabarku baik banget. Semangat jadi Senior DBA ya!`;
  if (/promo|raie|uang|saldo|ig|instagram/.test(m)) return `${npc.name}: Kamu bisa top-up saldo RAIE atau follow Instagram @raihanevermore untuk bonus GRATIS Rp1.000.000 RAIE lho!`;
  return `${npc.name}: Siap ${P.name}, pesan "${msg.slice(0, 40)}" sudah kubaca! Kalau butuh bantuan langsung, telepon suara aku aja ya.`;
}

/* ---------- Renderer Aplikasi Smartphone & Desktop Social ---------- */
const SocialPhone = {
  /* 1. App Store HP (Install / Uninstall / Storage) */
  renderStore(body, onOpenApp) {
    const installed = getPhoneApps();
    const usedMb = PHONE_CATALOG.filter(a => installed.includes(a.id)).reduce((s, a) => s + a.size, 0);
    body.innerHTML = `<div class="card" style="padding:10px;margin-bottom:8px">
      <div class="row" style="justify-content:space-between">
        <b><i class="fa-solid fa-bag-shopping" style="color:var(--acc)"></i> DBA App Store</b>
        <span class="tag ok">${installed.length}/${PHONE_CATALOG.length} Terpasang</span>
      </div>
      <div class="mut" style="font-size:11px;margin-top:4px">Penyimpanan HP: ${(usedMb / 1024).toFixed(2)} GB / 64 GB terpakai</div>
      <div style="height:6px;background:var(--bg);border-radius:99px;overflow:hidden;margin-top:5px"><div style="height:100%;width:${Math.min(100, Math.max(8, usedMb / 6))}%;background:linear-gradient(90deg,#38bdf8,#22c55e)"></div></div>
    </div>
    <div id="stList">
      ${PHONE_CATALOG.map(a => {
        const has = installed.includes(a.id);
        return `<div class="st-app">
          <div class="st-ic" style="background:${a.bg}"><i class="${a.icon}"></i></div>
          <div style="flex:1;min-width:0">
            <b style="font-size:12.5px">${esc(a.name)}</b> <span class="mut" style="font-size:10.5px">· ${a.size} MB</span>
            <div class="mut" style="font-size:11px;line-height:1.3">${esc(a.desc)}</div>
          </div>
          <div style="display:flex;flex-direction:column;gap:4px">
            ${has
              ? `<button class="pri" data-stopen="${a.id}" style="min-height:26px;padding:2px 9px;font-size:11px">Buka</button>${!a.core ? `<button data-stdel="${a.id}" style="min-height:24px;padding:1px 7px;font-size:10.5px;color:#fda4af">Hapus</button>` : ''}`
              : `<button class="pri" data-stget="${a.id}" style="min-height:28px;padding:3px 10px;font-size:11px"><i class="fa-solid fa-download"></i> Install</button>`}
          </div>
        </div>`;
      }).join('')}
    </div>`;

    $$('[data-stopen]', body).forEach(b => b.onclick = () => onOpenApp(b.dataset.stopen));
    $$('[data-stget]', body).forEach(b => b.onclick = () => {
      const id = b.dataset.stget, app = PHONE_CATALOG.find(x => x.id === id);
      if (!app) return;
      b.disabled = true; b.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> 40%';
      setTimeout(() => { b.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> 85%'; }, 300);
      setTimeout(() => {
        const list = getPhoneApps();
        if (!list.includes(id)) list.push(id);
        save(); beep('ok');
        PhoneNotif.push({ app: id, icon: app.icon, color: '#0284c7', title: `App Store · ${app.name}`, body: `${app.name} berhasil diinstall di Smartphone kamu!` });
        SocialPhone.renderStore(body, onOpenApp);
      }, 650);
    });
    $$('[data-stdel]', body).forEach(b => b.onclick = () => {
      const id = b.dataset.stdel;
      P.phoneApps = getPhoneApps().filter(x => x !== id);
      save(); beep('click');
      toast('Aplikasi dihapus dari HP.');
      SocialPhone.renderStore(body, onOpenApp);
    });
  },

  /* 2. Instagram (Stories, Feed, Like, Comment, Upload Post, & Official @raihanevermore Promo Rp1.000.000) */
  renderInstagram(body) {
    if (typeof QuestSys !== 'undefined') QuestSys.complete('q4_social');
    let view = body._igView || 'feed';
    let storyIdx = -1;
    const STORIES = [
      { u: 'raihanevermore', av: '#0284c7', verified: true, text: 'Halo semuanya! Follow @raihanevermore dan langsung klaim bonus GRATIS Rp1.000.000 saldo RAIE di DBA Simulator!' },
      { u: 'nadia.dev', av: '#a855f7', text: 'Ngopi santai di Kafe DBA sambil refactor JOIN query ☕' },
      { u: 'bu_rina', av: '#0ea5e9', text: 'Tips: Coba 14 Modul Materi Lengkap + Praktik Langsung di Laptop!' },
      { u: 'sari_dba', av: '#e11d48', text: 'Cuaca perumahan hari ini cerah banget ☀️' },
      { u: 'pak_dimas', av: '#059669', text: 'Server produksi uptime 99.99% hari ini 💻' }
    ];

    const draw = () => {
      body._igView = view;
      const posts = getIgPosts();
      const claimed = !!P.igFollowClaimed;
      body.innerHTML = `<div style="display:flex;flex-direction:column;gap:8px">
        <div class="row" style="justify-content:space-between;padding:2px 4px">
          <b style="font-size:15px;background:linear-gradient(90deg,#f59e0b,#ec4899,#a855f7);-webkit-background-clip:text;color:transparent"><i class="fa-brands fa-instagram"></i> Instagram</b>
          <div class="row" style="gap:4px">
            <button data-igv="feed" class="${view === 'feed' ? 'pri' : ''}" style="min-height:26px;padding:2px 8px;font-size:11px">Feed</button>
            <button data-igv="raihan" class="${view === 'raihan' ? 'pri' : ''}" style="min-height:26px;padding:2px 8px;font-size:11px">@raihanevermore</button>
            <button data-igv="new" class="${view === 'new' ? 'pri' : ''}" style="min-height:26px;padding:2px 8px;font-size:11px"><i class="fa-solid fa-plus"></i></button>
          </div>
        </div>

        ${view === 'raihan' ? `
          <div class="promo-ig">
            <div class="row" style="gap:10px;align-items:center">
              <div style="width:52px;height:52px;border-radius:50%;background:linear-gradient(135deg,#0284c7,#a855f7);display:grid;place-items:center;font-weight:800;font-size:20px;color:#fff;border:2px solid #fff">RE</div>
              <div style="flex:1">
                <b style="font-size:14px">@raihanevermore <i class="fa-solid fa-circle-check" style="color:#38bdf8"></i></b>
                <div style="font-size:11.5px;color:#e2e8f0">Raihan Evermore · Creator DBA Simulator</div>
                <div style="font-size:11px;color:#fde68a;margin-top:2px">128K Pengikut · Software &amp; Database Creator</div>
              </div>
            </div>
            <p style="font-size:12px;margin:8px 0;color:#f8fafc">Terima kasih sudah memainkan DBA Simulator! Follow Instagram resmi <b>@raihanevermore</b> untuk mendapatkan hadiah spesial <b>GRATIS Rp1.000.000 Saldo RAIE</b> (1× per akun).</p>
            <button id="igClaimBtn" class="pri" style="width:100%;background:${claimed ? '#16a34a' : 'linear-gradient(90deg,#f59e0b,#ec4899)'};border:0;font-weight:800" ${claimed ? 'disabled' : ''}>
              ${claimed ? '<i class="fa-solid fa-circle-check"></i> Sudah Follow &amp; Klaim Rp1.000.000 RAIE' : '<i class="fa-brands fa-instagram"></i> Follow @raihanevermore &amp; Klaim Rp1.000.000 RAIE!'}
            </button>
          </div>
        ` : ''}

        ${view === 'new' ? `
          <div class="card" style="padding:10px">
            <b style="font-size:13px"><i class="fa-solid fa-camera"></i> Buat Postingan Instagram</b>
            <form id="igNewForm" style="display:flex;flex-direction:column;gap:8px;margin-top:8px">
              <input name="title" placeholder="Judul foto / momen..." maxlength="60" required>
              <textarea name="cap" rows="3" placeholder="Tulis caption kamu di sini..." maxlength="280" required></textarea>
              <label style="font-size:11.5px;color:var(--mut)">Upload foto (opsional, via Cloudinary): <input type="file" id="igFile" accept="image/*"></label>
              <div id="igUpStat" class="mut" style="font-size:11px"></div>
              <button class="pri" type="submit"><i class="fa-solid fa-paper-plane"></i> Bagikan ke Feed</button>
            </form>
          </div>
        ` : ''}

        ${view === 'feed' ? `
          <div class="ig-stories">
            ${STORIES.map((s, i) => `<div class="ig-story" data-st="${i}"><div class="ig-ring"><div class="ig-av" style="background:${s.av}">${s.u.slice(0, 2).toUpperCase()}</div></div><span>${esc(s.u.slice(0, 10))}</span></div>`).join('')}
          </div>
          ${storyIdx >= 0 ? `<div class="card" style="background:linear-gradient(135deg,#1e1b4b,#0f172a);border-color:#ec4899;padding:10px">
            <div class="row" style="justify-content:space-between"><b style="font-size:12px">@${esc(STORIES[storyIdx].u)} ${STORIES[storyIdx].verified ? '<i class="fa-solid fa-circle-check" style="color:#38bdf8"></i>' : ''}</b><button data-stx style="min-height:24px;padding:1px 7px">×</button></div>
            <p style="font-size:12.5px;margin:6px 0">${esc(STORIES[storyIdx].text)}</p>
            ${STORIES[storyIdx].u === 'raihanevermore' && !claimed ? `<button class="pri" id="igStClaim" style="width:100%;font-size:11.5px"><i class="fa-brands fa-instagram"></i> Follow &amp; Klaim Rp1.000.000 RAIE</button>` : ''}
          </div>` : ''}
          ${!claimed ? `<div class="promo-ig" style="padding:9px 10px">
            <div class="row" style="gap:8px;align-items:center">
              <div style="flex:1;font-size:11.5px"><b><i class="fa-brands fa-instagram"></i> Bonus Follow @raihanevermore</b><div style="color:#fde68a">Gratis <b>Rp1.000.000 Saldo RAIE</b>!</div></div>
              <button id="igMiniClaim" class="pri" style="min-height:28px;padding:3px 9px;font-size:11px;background:#f59e0b;color:#0f172a;border:0">Klaim</button>
            </div>
          </div>` : ''}
          ${posts.map((p, idx) => `<article class="ig-post">
            <div class="ig-phd">
              <div class="ig-av" style="width:28px;height:28px;font-size:11px;background:${p.av || '#0284c7'}">${esc(p.user.slice(0, 2).toUpperCase())}</div>
              <b style="font-size:12.5px">${esc(p.user)} ${p.verified ? '<i class="fa-solid fa-circle-check" style="color:#38bdf8;font-size:11px"></i>' : ''}</b>
              <span class="mut" style="margin-left:auto;font-size:10.5px">${p.user === 'raihanevermore' ? 'Resmi' : 'Baru saja'}</span>
            </div>
            ${p.img
              ? `<img class="ig-img" src="${esc(p.img)}" alt="${esc(p.title || 'Post')}" loading="lazy">`
              : `<div class="ig-img" style="background:${p.grad || 'linear-gradient(135deg,#0f172a,#0284c7)'};display:flex;flex-direction:column;justify-content:center;align-items:center;padding:18px;text-align:center">
                  ${p.badge ? `<span class="tag ok" style="margin-bottom:6px;font-size:10px">${esc(p.badge)}</span>` : ''}
                  <b style="font-size:16px;color:#fff">${esc(p.title || '')}</b>
                </div>`}
            <div class="ig-acts">
              <button data-iglike="${idx}" style="color:${p.liked ? '#f43f5e' : '#e2e8f0'}"><i class="${p.liked ? 'fa-solid' : 'fa-regular'} fa-heart"></i> ${p.likes.toLocaleString('id')}</button>
              <button data-igcmt="${idx}"><i class="fa-regular fa-comment"></i> ${(p.comments || []).length}</button>
              ${p.user === 'raihanevermore' && !claimed ? `<button data-igpromo style="margin-left:auto;color:#fde047;font-size:11px;font-weight:700"><i class="fa-solid fa-gift"></i> Klaim 1 Juta</button>` : ''}
            </div>
            <div class="ig-cap"><b>${esc(p.user)}</b> ${esc(p.caption)}</div>
            ${(p.comments || []).slice(-2).map(c => `<div style="padding:0 10px 4px;font-size:11px;color:#cbd5e1"><b>${esc(c.u)}</b> ${esc(c.t)}</div>`).join('')}
            <form class="row" data-igcform="${idx}" style="padding:4px 8px 8px;gap:4px">
              <input name="c" placeholder="Tulis komentar..." maxlength="120" style="padding:5px 8px;font-size:11.5px;min-height:28px">
              <button style="min-height:28px;padding:2px 8px;font-size:11px">Kirim</button>
            </form>
          </article>`).join('')}
        ` : ''}
      </div>`;

      $$('[data-igv]', body).forEach(b => b.onclick = () => { view = b.dataset.igv; draw(); });
      $$('[data-st]', body).forEach(s => s.onclick = () => { storyIdx = +s.dataset.st; draw(); });
      $('[data-stx]', body)?.addEventListener('click', () => { storyIdx = -1; draw(); });
      const doClaim = () => window.claimInstagramPromo?.(() => draw());
      $('#igClaimBtn', body)?.addEventListener('click', doClaim);
      $('#igMiniClaim', body)?.addEventListener('click', doClaim);
      $('#igStClaim', body)?.addEventListener('click', doClaim);
      $$('[data-igpromo]', body).forEach(b => b.onclick = doClaim);

      $$('[data-iglike]', body).forEach(b => b.onclick = () => {
        const p = posts[+b.dataset.iglike];
        p.liked = !p.liked; p.likes += p.liked ? 1 : -1;
        save(); beep('click'); draw();
      });
      $$('[data-igcform]', body).forEach(f => f.onsubmit = e => {
        e.preventDefault();
        const txt = f.c.value.trim(); if (!txt) return;
        const p = posts[+f.dataset.igcform];
        (p.comments ||= []).push({ u: (P.name || 'dba').toLowerCase().replace(/\s+/g, '_'), t: txt });
        save(); beep('ok'); draw();
      });

      const nf = $('#igNewForm', body);
      if (nf) {
        let upUrl = '';
        $('#igFile', body).onchange = async e => {
          const file = e.target.files[0]; if (!file) return;
          const st = $('#igUpStat', body); st.textContent = 'Mengunggah foto ke Cloudinary...';
          try {
            const res = await MEDIA.upload(file, 'dbalife/instagram');
            upUrl = res.url; st.textContent = 'Foto siap diunggah!';
          } catch (er) { st.textContent = 'Upload gagal (akan memakai kartu gradien): ' + er.message; }
        };
        nf.onsubmit = e => {
          e.preventDefault();
          const post = {
            id: 'ig_' + Date.now(),
            user: (P.name || 'dba_user').toLowerCase().replace(/\s+/g, '_').slice(0, 18),
            verified: false, av: (typeof AVATARS !== 'undefined' && AVATARS[P.avatar]) || '#0284c7',
            img: upUrl,
            grad: 'linear-gradient(135deg,#0f172a,#0284c7 55%,#10b981)',
            badge: 'DBA LIFE', title: nf.title.value.trim(), caption: nf.cap.value.trim(),
            likes: 1, liked: true, comments: [], ts: Date.now()
          };
          posts.unshift(post);
          if (posts.length > 25) posts.length = 25;
          save(); beep('ok');
          if (typeof Cloud !== 'undefined' && Cloud.online) {
            Cloud.db.ref('dbsim/ig_posts').push({ user: post.user, title: post.title, caption: post.caption, img: post.img || '', ts: Date.now() }).catch(() => {});
          }
          view = 'feed'; draw();
          toast('Postingan Instagram berhasil dibagikan!');
        };
      }
    };
    draw();
  },

  /* 3. WhatsApp (Daftar Chat Realistis, Centang Biru, AI Chat, Voice Call & Teman Online) */
  renderWhatsApp(body) {
    if (typeof QuestSys !== 'undefined') QuestSys.complete('q4_social');
    let waTab = body._waTab || (socialTab === 'friends' ? 'friends' : 'chats');
    const draw = () => {
      body._waTab = waTab;
      if (waTab === 'friends') {
        body.innerHTML = `<div class="wa-hd"><b style="flex:1"><i class="fa-brands fa-whatsapp"></i> WhatsApp · Teman Online</b><button data-wat="chats" style="min-height:26px;padding:2px 8px;font-size:11px">Chat AI</button></div><div id="waFr" style="padding:6px"></div>`;
        $('[data-wat]', body).onclick = () => { waTab = 'chats'; socialTab = 'ai'; activeChat = null; draw(); };
        socialTab = 'friends';
        RENDER.social($('#waFr', body));
        return;
      }

      if (!activeChat || !SOCIAL_NPCS.some(n => n.id === activeChat)) {
        body.innerHTML = `<div class="wa-hd">
          <b style="flex:1;font-size:14px"><i class="fa-brands fa-whatsapp"></i> WhatsApp</b>
          <button data-wat="friends" style="min-height:26px;padding:2px 8px;font-size:11px;background:rgba(255,255,255,.15);border:0;color:#fff"><i class="fa-solid fa-users"></i> Online</button>
        </div>
        <div style="background:#0b141a;border-radius:0 0 10px 10px;overflow:hidden">
          ${SOCIAL_NPCS.map(n => {
            const hist = (aiChat[n.id] || []);
            const last = hist.length ? hist[hist.length - 1].text : n.greet;
            return `<div class="wa-row" data-wa="${n.id}">
              <div class="ig-av" style="width:38px;height:38px;background:${n.color};font-size:13px">${n.init}</div>
              <div style="flex:1;min-width:0">
                <div class="row" style="justify-content:space-between"><b style="font-size:13px">${esc(n.name)}</b><span class="mut" style="font-size:10px">Online</span></div>
                <div class="mut" style="font-size:11.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(last)}</div>
              </div>
            </div>`;
          }).join('')}
        </div>`;
        $('[data-wat]', body).onclick = () => { waTab = 'friends'; activeChat = null; draw(); };
        $$('[data-wa]', body).forEach(r => r.onclick = () => { activeChat = r.dataset.wa; draw(); });
        return;
      }

      const npc = SOCIAL_NPCS.find(n => n.id === activeChat) || SOCIAL_NPCS[0];
      const msgs = (aiChat[npc.id] ||= [{ role: 'model', text: npc.greet }]);
      body.innerHTML = `<div class="wa-hd">
        <button data-waback style="min-height:26px;padding:2px 8px;background:rgba(255,255,255,.14);border:0;color:#fff"><i class="fa-solid fa-arrow-left"></i></button>
        <div class="ig-av" style="width:30px;height:30px;background:${npc.color};font-size:11px">${npc.init}</div>
        <div style="flex:1;min-width:0"><b style="font-size:12.5px;display:block">${esc(npc.name)}</b><small style="font-size:10px;opacity:.85">online · ${esc(npc.role)}</small></div>
        <button data-wacall title="Telepon Suara" style="min-height:28px;padding:3px 9px;background:rgba(255,255,255,.18);border:0;color:#fff"><i class="fa-solid fa-phone"></i></button>
      </div>
      <div class="wa-chat" id="waLog" style="max-height:280px;overflow:auto">
        ${msgs.map(m => `<div class="wa-b ${m.role === 'user' ? 'me' : 'them'}">${esc(m.text)}<span style="display:block;text-align:right;font-size:9.5px;opacity:.65;margin-top:2px">${m.role === 'user' ? '✓✓' : ''}</span></div>`).join('')}
      </div>
      <form id="waForm" class="row" style="margin-top:6px;gap:5px;flex-wrap:nowrap">
        <input name="m" placeholder="Ketik pesan WhatsApp..." maxlength="400" autocomplete="off" required>
        <button class="pri" style="background:#16a34a;border-color:#22c55e"><i class="fa-solid fa-paper-plane"></i></button>
      </form>`;

      const log = $('#waLog', body); log.scrollTop = 1e9;
      $('[data-waback]', body).onclick = () => { activeChat = null; draw(); };
      $('[data-wacall]', body).onclick = () => { if (typeof startCall === 'function') startCall(npc.id); if (typeof PhoneUI !== 'undefined') PhoneUI.show('call'); };
      $('#waForm', body).onsubmit = async e => {
        e.preventDefault();
        const inp = e.target.m, txt = inp.value.trim(); if (!txt) return;
        inp.value = '';
        const hist = msgs.slice(-10);
        msgs.push({ role: 'user', text: txt });
        log.insertAdjacentHTML('beforeend', `<div class="wa-b me">${esc(txt)}<span style="display:block;text-align:right;font-size:9.5px;opacity:.65">✓✓</span></div><div class="wa-b them mut" id="waTyp">${esc(npc.name)} sedang mengetik...</div>`);
        log.scrollTop = 1e9;
        let reply = '';
        try {
          const r = await AI.call('chat', { npc: npc.id, message: txt, history: hist, ctx: { name: P.name, rank: rank(), mission: mission()?.title || '' } }, 20000);
          reply = r.reply;
        } catch {
          reply = fallbackWaReply(npc, txt);
        }
        $('#waTyp', log)?.remove();
        msgs.push({ role: 'model', text: reply });
        if (msgs.length > 40) aiChat[npc.id] = msgs.slice(-40);
        store.set('dbsim_aichat', aiChat);
        log.insertAdjacentHTML('beforeend', `<div class="wa-b them">${esc(reply)}</div>`);
        log.scrollTop = 1e9;
        P.focus = Math.min(100, P.focus + 2);
        if (typeof beep === 'function') beep('mail');
        save();
      };
    };
    draw();
  },

  /* 4. Threads (Microblogging + Like + Repost + Reply + Compose) */
  renderThreads(body) {
    if (typeof QuestSys !== 'undefined') QuestSys.complete('q4_social');
    const draw = () => {
      const list = getThreadsPosts();
      body.innerHTML = `<div style="display:flex;flex-direction:column;gap:8px">
        <div class="row" style="justify-content:space-between;padding:2px 4px">
          <b style="font-size:15px"><i class="fa-brands fa-threads"></i> Threads</b>
          <span class="mut" style="font-size:11px">Komunitas DBA Indonesia</span>
        </div>
        <form id="thNew" class="card" style="padding:8px;display:flex;flex-direction:column;gap:6px">
          <textarea name="t" rows="2" maxlength="240" placeholder="Apa yang sedang kamu kerjakan hari ini? (SQL, WFH, dekor kamar...)" required style="min-height:48px"></textarea>
          <div class="row" style="justify-content:space-between">
            <span class="mut" style="font-size:11px">@${esc((P.name || 'dba').toLowerCase().replace(/\s+/g, '_'))}</span>
            <button class="pri" style="min-height:28px;padding:3px 12px;font-size:11.5px"><i class="fa-solid fa-paper-plane"></i> Posting</button>
          </div>
        </form>
        ${list.map((t, i) => `<div class="th-post">
          <div class="row" style="gap:8px;margin-bottom:4px">
            <div class="ig-av" style="width:28px;height:28px;font-size:11px;background:${t.av || '#334155'}">${esc(t.user.slice(0, 2).toUpperCase())}</div>
            <b style="font-size:12.5px">@${esc(t.user)} ${t.verified ? '<i class="fa-solid fa-circle-check" style="color:#38bdf8;font-size:11px"></i>' : ''}</b>
            <span class="mut" style="margin-left:auto;font-size:10px">Threads</span>
          </div>
          <div style="font-size:12.5px;line-height:1.45;color:#f1f5f9">${esc(t.text)}</div>
          <div class="row" style="gap:10px;margin-top:6px">
            <button data-thl="${i}" style="min-height:24px;padding:2px 7px;font-size:11px;color:${t.liked ? '#f43f5e' : '#cbd5e1'}"><i class="${t.liked ? 'fa-solid' : 'fa-regular'} fa-heart"></i> ${t.likes}</button>
            <button data-thr="${i}" style="min-height:24px;padding:2px 7px;font-size:11px;color:#cbd5e1"><i class="fa-solid fa-retweet"></i> ${t.reposts || 0}</button>
            <span class="mut" style="font-size:11px"><i class="fa-regular fa-comment"></i> ${(t.replies || []).length}</span>
          </div>
          ${(t.replies || []).slice(-2).map(r => `<div style="margin-top:5px;padding-left:10px;border-left:2px solid var(--bd);font-size:11px;color:#cbd5e1"><b>@${esc(r.u)}</b> ${esc(r.t)}</div>`).join('')}
          <form data-threp="${i}" class="row" style="margin-top:6px;gap:4px">
            <input name="r" placeholder="Balas thread..." maxlength="140" style="padding:4px 8px;font-size:11px;min-height:26px">
            <button style="min-height:26px;padding:2px 8px;font-size:11px">Balas</button>
          </form>
        </div>`).join('')}
      </div>`;

      $('#thNew', body).onsubmit = e => {
        e.preventDefault();
        const txt = e.target.t.value.trim(); if (!txt) return;
        const item = { id: 'th_' + Date.now(), user: (P.name || 'dba').toLowerCase().replace(/\s+/g, '_').slice(0, 18), verified: false, av: (typeof AVATARS !== 'undefined' && AVATARS[P.avatar]) || '#0284c7', text: txt, likes: 1, reposts: 0, liked: true, replies: [], ts: Date.now() };
        list.unshift(item);
        if (list.length > 30) list.length = 30;
        save(); beep('ok');
        if (typeof Cloud !== 'undefined' && Cloud.online) {
          Cloud.db.ref('dbsim/threads').push({ user: item.user, text: item.text, ts: Date.now() }).catch(() => {});
        }
        draw(); toast('Thread dipublikasikan!');
      };
      $$('[data-thl]', body).forEach(b => b.onclick = () => { const t = list[+b.dataset.thl]; t.liked = !t.liked; t.likes += t.liked ? 1 : -1; save(); beep('click'); draw(); });
      $$('[data-thr]', body).forEach(b => b.onclick = () => { const t = list[+b.dataset.thr]; t.reposts = (t.reposts || 0) + 1; save(); beep('ok'); toast('Thread di-repost!'); draw(); });
      $$('[data-threp]', body).forEach(f => f.onsubmit = e => {
        e.preventDefault();
        const txt = f.r.value.trim(); if (!txt) return;
        (list[+f.dataset.threp].replies ||= []).push({ u: (P.name || 'dba').toLowerCase().replace(/\s+/g, '_'), t: txt });
        save(); beep('ok'); draw();
      });
    };
    draw();
  },

  /* 5. Notification Shade (Pusat Notifikasi HP) */
  renderNotifs(body, onOpenApp) {
    const list = PhoneNotif.list();
    body.innerHTML = `<div class="row" style="justify-content:space-between;margin-bottom:8px">
      <b><i class="fa-solid fa-bell" style="color:var(--acc)"></i> Pusat Notifikasi (${list.length})</b>
      <div class="row" style="gap:4px">
        <button id="pnRead" style="min-height:24px;padding:2px 8px;font-size:11px">Tandai Dibaca</button>
        <button id="pnClr" style="min-height:24px;padding:2px 8px;font-size:11px">Hapus</button>
      </div>
    </div>
    ${list.length ? list.map((n, i) => `<div class="card" data-pni="${i}" style="padding:8px 10px;cursor:pointer;border-color:${n.read ? 'var(--bd)' : 'var(--acc)'}">
      <div class="row" style="gap:8px;align-items:flex-start">
        <div class="pb-ic" style="width:30px;height:30px;font-size:13px;background:${n.color || '#0284c7'}"><i class="${n.icon || 'fa-solid fa-bell'}"></i></div>
        <div style="flex:1;min-width:0">
          <b style="font-size:12px">${esc(n.title)} ${!n.read ? '<span class="tag ok" style="font-size:9px">Baru</span>' : ''}</b>
          <div class="mut" style="font-size:11.5px;margin-top:2px">${esc(n.body)}</div>
        </div>
      </div>
    </div>`).join('') : '<div class="card mut" style="text-align:center;padding:20px">Belum ada notifikasi baru.</div>'}`;
    $('#pnRead', body).onclick = () => { PhoneNotif.markAllRead(); SocialPhone.renderNotifs(body, onOpenApp); };
    $('#pnClr', body).onclick = () => { PhoneNotif.clearAll(); SocialPhone.renderNotifs(body, onOpenApp); };
    $$('[data-pni]', body).forEach(c => c.onclick = () => {
      const n = list[+c.dataset.pni];
      if (!n) return;
      n.read = true; PhoneNotif.syncBadges(); save();
      onOpenApp(n.app || 'home');
    });
  },

  /* 6. Mini-App Catatan HP & Kalkulator */
  renderNotes(body) {
    const val = P.phoneNotes || '-- Catatan DBA Cepat\n1. Cek materi SQL di Laptop\n2. Klaim promo Follow @raihanevermore (Rp1.000.000 RAIE)\n3. Jalan ke Kafe DBA & Kantor Server';
    body.innerHTML = `<div class="card" style="padding:10px">
      <b style="font-size:13px"><i class="fa-solid fa-note-sticky" style="color:#fbbf24"></i> Catatan Cepat HP</b>
      <textarea id="phNoteTa" rows="10" style="margin-top:8px;font-size:12.5px">${esc(val)}</textarea>
      <div class="mut" style="font-size:11px;margin-top:4px">Tersimpan otomatis saat mengetik.</div>
    </div>`;
    $('#phNoteTa', body).oninput = e => { P.phoneNotes = e.target.value; save(); };
  },

  renderCalc(body) {
    let expr = '';
    const draw = () => {
      body.innerHTML = `<div class="card" style="padding:10px">
        <div id="cDisp" style="background:#020617;padding:12px;border-radius:10px;text-align:right;font:700 20px/1.2 ui-monospace,monospace;min-height:48px;overflow:auto">${esc(expr || '0')}</div>
        <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:8px">
          ${['C', '⌫', '%', '/', '7', '8', '9', '*', '4', '5', '6', '-', '1', '2', '3', '+', '0', '00', '.', '='].map(k => `<button data-ck="${k}" class="${k === '=' ? 'pri' : ''}" style="min-height:38px;font-weight:700">${k}</button>`).join('')}
        </div>
      </div>`;
      $$('[data-ck]', body).forEach(b => b.onclick = () => {
        const k = b.dataset.ck;
        if (k === 'C') expr = '';
        else if (k === '⌫') expr = expr.slice(0, -1);
        else if (k === '=') {
          try {
            const clean = expr.replace(/[^0-9+\-*/.%() ]/g, '');
            expr = clean ? String(Function('"use strict";return (' + clean + ')')()) : '';
          } catch { expr = 'Error'; }
        } else { expr = (expr === 'Error' ? '' : expr) + k; }
        draw();
      });
    };
    draw();
  }
};

/* ---------- Mirror Desktop Apps (Instagram, WhatsApp, Threads juga bisa dibuka di Laptop) ---------- */
const SOCIAL_DESKTOP_META = {
  instagram: ['Instagram', 'fa-brands fa-instagram'],
  whatsapp:  ['WhatsApp',  'fa-brands fa-whatsapp'],
  threads:   ['Threads',   'fa-brands fa-threads']
};

const SOCIAL_DESKTOP_APPS = {
  instagram(el) { SocialPhone.renderInstagram(el); },
  whatsapp(el)  { SocialPhone.renderWhatsApp(el); },
  threads(el)   { SocialPhone.renderThreads(el); }
};
