/* ---------- Sistem Roleplay Smartphone (Ambil HP, terhubung & bisa dibuka bersamaan dengan Laptop) ---------- */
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

  function show(nextScreen) {
    if (nextScreen) screen = nextScreen;
    open = true;
    const el = ensureDom();
    el.hidden = false;
    if (typeof Room3D !== 'undefined' && Room3D.isActive()) Room3D.setState('phone');
    if (typeof beep === 'function') beep('phone');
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

  function render() {
    const el = ensureDom();
    if (!open) return;
    const h = Math.floor(P.minutes / 60) % 24, mm = String(P.minutes % 60).padStart(2, '0');
    const reqs = Object.keys(friendReqs || {}).length;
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
        ${screen !== 'home' ? '<button class="pbtn" data-ph="home"><i class="fa-solid fa-arrow-left"></i></button>' : `<span style="font-size:12px;font-weight:700">${phLabel}</span>`}
        <span style="flex:1;text-align:center;font-size:12px;color:var(--mut)">${{ home: 'Terhubung ke Laptop', call: 'Telepon Suara', chat: 'Pesan & Teman', dane: 'DANE E-Wallet', sync: 'Koneksi Laptop', music: 'Musik & Audio' }[screen] || ''}</span>
        <button class="pbtn" data-pclose aria-label="Simpan HP"><i class="fa-solid fa-xmark"></i></button>
      </div>
      <div class="phone-body" id="phoneBody"></div>
      <div class="phone-nav">
        <button data-ph="home" class="${screen === 'home' ? 'on' : ''}" title="Beranda"><i class="fa-solid fa-house"></i></button>
        <button data-ph="call" class="${screen === 'call' ? 'on' : ''}" title="Telepon"><i class="fa-solid fa-phone"></i></button>
        <button data-ph="chat" class="${screen === 'chat' ? 'on' : ''}" title="Chat"><i class="fa-solid fa-comments"></i>${reqs ? `<i class="pdot">${reqs}</i>` : ''}</button>
        <button data-ph="dane" class="${screen === 'dane' ? 'on' : ''}" title="DANE"><i class="fa-solid fa-wallet"></i></button>
        <button data-ph="sync" class="${screen === 'sync' ? 'on' : ''}" title="Koneksi"><i class="fa-solid fa-signal"></i></button>
      </div>
    </div>`;
    $('[data-pclose]', el).onclick = hide;
    $$('[data-ph]', el).forEach(b => b.onclick = () => { screen = b.dataset.ph; render(); });
    const body = $('#phoneBody', el);

    if (screen === 'home') {
      const m = mission();
      body.innerHTML = `<div class="card" style="padding:10px;margin-bottom:8px">
        <div style="font-size:11.5px;color:var(--acc)"><i class="fa-solid fa-link"></i> ${syncOn ? 'Tersinkron dengan Laptop' : 'Offline dari Laptop'}</div>
        <b style="font-size:13px">${m ? esc(m.title) : 'Tidak ada misi aktif'}</b>
        <div class="row" style="margin-top:6px">
          ${m ? `<button class="pri" id="pQuickCall" style="flex:1;font-size:12px"><i class="fa-solid fa-phone-volume"></i> Tanya Senior</button>` : ''}
          <button id="pInvite" style="flex:1;font-size:12px"><i class="fa-solid fa-user-plus"></i> Undang ke Kamar</button>
        </div>
      </div>
      <div class="pgrid">
        <button class="papp" data-go="call"><span><i class="fa-solid fa-phone"></i></span><b>Telepon</b></button>
        <button class="papp" data-go="chat"><span><i class="fa-solid fa-comments"></i></span><b>Chat</b></button>
        <button class="papp" data-go="dane"><span><i class="fa-solid fa-wallet"></i></span><b>DANE</b></button>
        <button class="papp" data-go="music"><span><i class="fa-solid fa-headphones"></i></span><b>Lo-Fi</b></button>
        <button class="papp" id="pYt"><span><i class="fa-brands fa-youtube" style="color:#ef4444"></i></span><b>YouTube</b></button>
        <button class="papp" id="pLap"><span><i class="fa-solid fa-laptop-code"></i></span><b>Laptop</b></button>
      </div>`;
      $$('[data-go]', body).forEach(b => b.onclick = () => { screen = b.dataset.go; render(); });
      $('#pQuickCall', body)?.addEventListener('click', () => { startCall('rina'); screen = 'call'; render(); });
      $('#pInvite', body)?.addEventListener('click', () => { hide(); if (typeof openVisitorPicker === 'function') openVisitorPicker(); });
      $('#pYt', body).onclick = () => launch('youtube');
      $('#pLap', body).onclick = () => showOS(true);
    } else if (screen === 'call') {
      RENDER.phone(body);
    } else if (screen === 'chat') {
      RENDER.social(body);
    } else if (screen === 'dane') {
      RENDER.dane(body);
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

  return { show, hide, toggle, render, isOpen: () => open };
})();
