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
    if (id === 'youtube') { launch('youtube'); return; }
    if (id === 'browser') { launch('browser'); return; }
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
    home: 'Smartphone DBA',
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
        <button data-ph="instagram" class="${screen === 'instagram' ? 'on' : ''}" title="Instagram"><i class="fa-brands fa-instagram"></i></button>
        <button data-ph="raie" class="${screen === 'raie' ? 'on' : ''}" title="RAIE Wallet"><i class="fa-solid fa-wallet"></i></button>
        <button data-ph="store" class="${screen === 'store' ? 'on' : ''}" title="App Store"><i class="fa-solid fa-bag-shopping"></i></button>
      </div>
    </div>`;

    $('[data-pclose]', el).onclick = hide;
    $$('[data-ph]', el).forEach(b => b.onclick = () => openApp(b.dataset.ph));
    const body = $('#phoneBody', el);

    if (screen === 'home') {
      const m = mission();
      const installed = typeof getPhoneApps === 'function' ? getPhoneApps() : [];
      const apps = typeof PHONE_CATALOG !== 'undefined' ? PHONE_CATALOG.filter(a => installed.includes(a.id)) : [];
      const latestNotif = typeof PhoneNotif !== 'undefined' ? PhoneNotif.list()[0] : null;
      body.innerHTML = `<div class="card" style="padding:9px 10px;margin-bottom:8px">
        <div class="row" style="justify-content:space-between;font-size:11px;color:var(--acc)">
          <span><i class="fa-solid fa-wallet"></i> RAIE: <b>Rp${P.money.toLocaleString('id')}</b></span>
          <span>${syncOn ? '<i class="fa-solid fa-link"></i> Laptop' : 'Offline'}</span>
        </div>
        <b style="font-size:12.5px;display:block;margin-top:3px">${m ? esc(m.title) : 'Siap Eksplorasi DBA Simulator'}</b>
        <div class="row" style="margin-top:6px;gap:5px">
          ${m ? `<button class="pri" id="pQuickCall" style="flex:1;font-size:11px;min-height:28px;padding:3px 6px"><i class="fa-solid fa-phone-volume"></i> Tanya Senior</button>` : ''}
          <button id="pInvite" style="flex:1;font-size:11px;min-height:28px;padding:3px 6px"><i class="fa-solid fa-user-plus"></i> Undang Teman</button>
          <button id="pLap" style="font-size:11px;min-height:28px;padding:3px 8px" title="Buka Laptop OS"><i class="fa-solid fa-laptop-code"></i></button>
        </div>
      </div>
      ${latestNotif && !latestNotif.read ? `<div class="card" id="pLatestN" style="padding:7px 9px;margin-bottom:8px;cursor:pointer;border-color:var(--acc);background:rgba(56,189,248,.08)">
        <div style="font-size:11px;color:var(--acc);font-weight:700"><i class="${latestNotif.icon}"></i> ${esc(latestNotif.title)}</div>
        <div style="font-size:11px;color:#cbd5e1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(latestNotif.body)}</div>
      </div>` : ''}
      <div class="pgrid">
        ${apps.map(a => `<button class="papp" data-go="${a.id}"><span style="width:36px;height:36px;border-radius:11px;display:grid;place-items:center;color:#fff;font-size:16px;background:${a.bg}"><i class="${a.icon}"></i></span><b>${esc(a.name)}</b></button>`).join('')}
      </div>`;
      $$('[data-go]', body).forEach(b => b.onclick = () => openApp(b.dataset.go));
      $('#pQuickCall', body)?.addEventListener('click', () => { startCall('rina'); openApp('call'); });
      $('#pInvite', body)?.addEventListener('click', () => { hide(); if (typeof openVisitorPicker === 'function') openVisitorPicker(); });
      $('#pLap', body)?.addEventListener('click', () => showOS(true));
      $('#pLatestN', body)?.addEventListener('click', () => { latestNotif.read = true; PhoneNotif.syncBadges(); openApp(latestNotif.app); });
    } else if (screen === 'whatsapp') {
      SocialPhone.renderWhatsApp(body);
    } else if (screen === 'instagram') {
      SocialPhone.renderInstagram(body);
    } else if (screen === 'threads') {
      SocialPhone.renderThreads(body);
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
    } else if (screen === 'music') {
      const vol = P.vol ||= { bgm: 0.65, voice: 0.95, sfx: 0.8 };
      body.innerHTML = `<div class="card" style="text-align:center">
        <div style="font-size:34px;margin-bottom:6px;color:var(--acc)"><i class="fa-solid fa-headphones"></i></div>
        <b>Lo-Fi Coding Radio</b>
        <div class="mut" style="font-size:12px;margin:4px 0 10px">Musik ambient WebAudio untuk menemani kerja WFH &amp; ngoding SQL.</div>
        <button class="pri" id="pBgm" style="width:100%"><i class="fa-solid ${BGM.isOn() ? 'fa-pause' : 'fa-play'}"></i> ${BGM.isOn() ? 'Matikan Musik' : 'Putar Lo-Fi'}</button>
        <label style="display:block;text-align:left;margin-top:10px;font-size:12px">Volume Musik (${Math.round((vol.bgm ?? 0.65) * 100)}%)
          <input type="range" id="pBgmVol" min="0" max="100" value="${Math.round((vol.bgm ?? 0.65) * 100)}">
        </label>
        <label style="display:block;text-align:left;margin-top:6px;font-size:12px">Volume Voice/Suara (${Math.round((vol.voice ?? 0.95) * 100)}%)
          <input type="range" id="pVocVol" min="0" max="100" value="${Math.round((vol.voice ?? 0.95) * 100)}">
        </label>
      </div>`;
      $('#pBgm', body).onclick = () => { BGM.toggle(); P.bgm = BGM.isOn(); save(); render(); };
      $('#pBgmVol', body).oninput = e => { P.vol.bgm = (+e.target.value) / 100; BGM.setVolume?.(P.vol.bgm); save(); };
      $('#pVocVol', body).oninput = e => { P.vol.voice = (+e.target.value) / 100; save(); };
    } else if (screen === 'sync') {
      body.innerHTML = `<div class="card">
        <b><i class="fa-solid fa-link"></i> Koneksi HP &harr; Laptop</b>
        <div class="mut" style="font-size:12px;margin:4px 0 8px">Saat aktif, notifikasi tugas, Wi-Fi Hotspot, dan bantuan suara senior langsung terhubung dengan Laptop OS kamu.</div>
        <label class="row" style="cursor:pointer"><input type="checkbox" id="pSyncChk" style="width:auto" ${syncOn ? 'checked' : ''}><span>Hotspot &amp; Sinkronisasi Aktif</span></label>
        <div class="row" style="margin-top:10px">
          <button class="pri" id="pOpenLap" style="flex:1"><i class="fa-solid fa-laptop-code"></i> Laptop</button>
          <button id="pOpenWeb" style="flex:1"><i class="fa-solid fa-globe"></i> Browser</button>
        </div>
      </div>`;
      $('#pSyncChk', body).onchange = e => { syncOn = e.target.checked; render(); toast(syncOn ? 'HP terhubung ke Laptop' : 'Koneksi HP diputus'); };
      $('#pOpenLap', body).onclick = () => showOS(true);
      $('#pOpenWeb', body).onclick = () => launch('browser');
    }
  }

  return { show, hide, toggle, render, openApp, isOpen: () => open };
})();
