/* ---------- Sistem Roleplay Smartphone (Ekosistem Aplikasi, Media Sosial, App Store & Notifikasi Real-Time) ---------- */
const PhoneUI = (() => {
  let open = false, screen = 'home', syncOn = true;

  function ensureDom() {
    let el = $('#phoneWrap');
    if (!el) {
      el = document.createElement('aside');
      el.id = 'phoneWrap';
      el.className = 'phone-wrap';
      el.hidden = true;
      document.body.append(el);
    }
    return el;
  }

  function openApp(id) {
    if (id === 'dane') id = 'raie';
    if (id === 'chat') id = 'whatsapp';
    if (['youtube', 'browser', 'instagram', 'threads', 'music'].includes(id)) id = 'home';
    screen = id || 'home';
    if (screen === 'notifs' && typeof PhoneNotif !== 'undefined') PhoneNotif.markAllRead();
    render();
  }

  function show(nextScreen) {
    if (nextScreen) {
      if (nextScreen === 'dane') nextScreen = 'raie';
      if (nextScreen === 'chat') nextScreen = 'whatsapp';
      screen = nextScreen;
    }
    open = true;
    const el = ensureDom();
    el.hidden = false;
    if (typeof Room3D !== 'undefined' && Room3D.isActive()) Room3D.setState('phone');
    if (typeof beep === 'function') beep('phone');
    if (screen === 'notifs' && typeof PhoneNotif !== 'undefined') PhoneNotif.markAllRead();
    render();
  }

  function hide() {
    open = false;
    const el = $('#phoneWrap');
    if (el) el.hidden = true;
    if (typeof Room3D !== 'undefined' && Room3D.isActive()) Room3D.setState('sit');
  }

  function toggle(nextScreen) {
    if (open && (!nextScreen || screen === nextScreen)) hide();
    else show(nextScreen || 'home');
  }

  const TITLES = {
    home: '', camera: 'Kamera', gallery: 'Galeri', settings: 'Setelan', raipee: 'Raipee',
    whatsapp: 'WhatsApp',
    instagram: 'Instagram',
    threads: 'Threads',
    raie: 'RAIE E-Wallet',
    call: 'Telepon Suara',
    store: 'App Store',
    notifs: 'Notifikasi',
    music: 'Lo-Fi Radio',
    notes: 'Catatan',
    calc: 'Kalkulator',
    sync: 'Koneksi Laptop'
  };

  function render() {
    const el = ensureDom();
    if (!open) return;
    const h = Math.floor(P.minutes / 60) % 24, mm = String(P.minutes % 60).padStart(2, '0');
    const unread = typeof PhoneNotif !== 'undefined' ? PhoneNotif.unreadCount() : 0;
    const phOs = P.phoneOs || 'android';
    const phLabel = {
      android: '<i class="fa-brands fa-android"></i> Android 15',
      ios: '<i class="fa-brands fa-apple"></i> iPhone iOS',
      rog: '<i class="fa-solid fa-gamepad"></i> ROG Cyber'
    }[phOs] || '<i class="fa-solid fa-mobile-screen"></i> DBA Phone';

    const lapis = el.querySelector('.hp-boot,.hp-kunci');
    el.innerHTML = `<div class="phone-shell ph-${phOs}">
      <div class="phone-notch">
        <span>${String(h).padStart(2, '0')}:${mm}</span>
        <span class="phone-pill"></span>
        <span>${syncOn ? '<i class="fa-solid fa-link"></i> ' : ''}${P.sys?.wifiOn === false ? '<i class="fa-solid fa-wifi" style="opacity:.3"></i>' : '<i class="fa-solid fa-wifi"></i>'} <i class="fa-solid fa-battery-three-quarters"></i></span>
      </div>
      <div class="phone-head">
        ${screen !== 'home' ? '<button class="pbtn" data-ph="home" aria-label="Kembali"><i class="fa-solid fa-arrow-left"></i></button>' : `<span style="font-size:12px;font-weight:700">${phLabel}</span>`}
        <span style="flex:1;text-align:center;font-size:12px;color:var(--mut)">${TITLES[screen] || 'Smartphone'}</span>
        <button class="pbtn" data-ph="notifs" title="Pusat Notifikasi" style="position:relative"><i class="fa-solid fa-bell"></i>${unread ? `<i class="pdot" id="phShadeBadge">${unread > 9 ? '9+' : unread}</i>` : ''}</button>
        <button class="pbtn" data-pclose aria-label="Simpan HP"><i class="fa-solid fa-xmark"></i></button>
      </div>
      <div class="phone-body" id="phoneBody"></div>
      <div class="phone-nav">
        <button data-ph="home" class="${screen === 'home' ? 'on' : ''}" title="Beranda"><i class="fa-solid fa-house"></i></button>
        <button data-ph="whatsapp" class="${screen === 'whatsapp' ? 'on' : ''}" title="WhatsApp"><i class="fa-brands fa-whatsapp"></i></button>
        <button data-ph="raie" class="${screen === 'raie' ? 'on' : ''}" title="RAIE Wallet"><i class="fa-solid fa-wallet"></i></button>
        <button data-ph="store" class="${screen === 'store' ? 'on' : ''}" title="App Store"><i class="fa-solid fa-bag-shopping"></i></button>
      </div>
    </div>`;

    const cangkang = $('.phone-shell', el);
    if (screen === 'home') { cangkang.classList.add('hp-di-rumah'); cangkang.style.setProperty('--wall', window.HP.latar()); }
    if (lapis) cangkang.append(lapis); else window.HP.nyalakan(cangkang);
    $('[data-pclose]', el).onclick = hide;
    $$('[data-ph]', el).forEach(b => b.onclick = () => openApp(b.dataset.ph));
    const body = $('#phoneBody', el);

    if (screen === 'home') {
      const installed = typeof getPhoneApps === 'function' ? getPhoneApps() : [];
      const apps = typeof PHONE_CATALOG !== 'undefined' ? PHONE_CATALOG.filter(a => installed.includes(a.id)) : [];
      window.HP.beranda(body, apps, openApp);
    } else if (screen === 'camera') { window.HP.kamera(body);
    } else if (screen === 'gallery') { window.HP.galeri(body);
    } else if (screen === 'settings') { window.HP.setelan(body);
    } else if (screen === 'raipee') { window.Raipee.render(body);
    } else if (screen === 'whatsapp') {
      SocialPhone.renderWhatsApp(body);
    } else if (screen === 'store') {
      SocialPhone.renderStore(body, openApp);
    } else if (screen === 'notifs') {
      SocialPhone.renderNotifs(body, openApp);
    } else if (screen === 'notes') {
      SocialPhone.renderNotes(body);
    } else if (screen === 'calc') {
      SocialPhone.renderCalc(body);
    } else if (screen === 'call') {
      RENDER.phone(body);
    } else if (screen === 'raie') {
      (RENDER.raie || RENDER.dane)(body);
    } else if (screen === 'sync') {
      body.innerHTML = `<div class="card">
        <b><i class="fa-solid fa-link"></i> Koneksi HP &harr; Laptop</b>
        <div class="mut" style="font-size:12px;margin:4px 0 8px">Saat aktif, notifikasi tugas, Wi-Fi Hotspot, dan bantuan suara senior langsung terhubung dengan Laptop OS kamu.</div>
        <label class="row" style="cursor:pointer"><input type="checkbox" id="pSyncChk" style="width:auto" ${syncOn ? 'checked' : ''}><span>Hotspot &amp; Sinkronisasi Aktif</span></label>
        <div class="row" style="margin-top:10px">
          <button class="pri" id="pOpenLap" style="flex:1"><i class="fa-solid fa-laptop-code"></i> Laptop</button>
        </div>
      </div>`;
      $('#pSyncChk', body).onchange = e => { syncOn = e.target.checked; render(); toast(syncOn ? 'HP terhubung ke Laptop' : 'Koneksi HP diputus'); };
      $('#pOpenLap', body).onclick = () => showOS(true);
    }
  }

  window.PhoneApp = openApp; window.PhoneHide = hide;
  return { show, hide, toggle, render, openApp, isOpen: () => open };
})();
