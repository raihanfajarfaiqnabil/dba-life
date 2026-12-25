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
    const phLabel = { android: '🤖 Android 15', ios: '🍎 iPhone iOS', rog: '🎮 ROG Cyber' }[phOs] || '📱 DBA Phone';
    el.innerHTML = `<div class="phone-shell ph-${phOs}">
      <div class="phone-notch">
        <span>${String(h).padStart(2, '0')}:${mm}</span>
        <span class="phone-pill"></span>
        <span>${syncOn ? '🔗' : ''} 5G 🔋</span>
      </div>
      <div class="phone-head">
        ${screen !== 'home' ? '<button class="pbtn" data-ph="home">←</button>' : `<span style="font-size:12px;font-weight:700">${phLabel}</span>`}
        <span style="flex:1;text-align:center;font-size:12px;color:var(--mut)">${{ home: 'Terhubung ke Laptop', call: 'Telepon Suara', chat: 'Pesan & Teman', dane: 'DANE E-Wallet', sync: 'Koneksi Laptop', music: 'Musik Lo-Fi' }[screen] || ''}</span>
        <button class="pbtn" data-pclose aria-label="Simpan HP">✕</button>
      </div>
      <div class="phone-body" id="phoneBody"></div>
      <div class="phone-nav">
        <button data-ph="home" class="${screen === 'home' ? 'on' : ''}">🏠</button>
        <button data-ph="call" class="${screen === 'call' ? 'on' : ''}">📞</button>
        <button data-ph="chat" class="${screen === 'chat' ? 'on' : ''}">💬${reqs ? `<i class="pdot">${reqs}</i>` : ''}</button>
        <button data-ph="dane" class="${screen === 'dane' ? 'on' : ''}">💳</button>
        <button data-ph="sync" class="${screen === 'sync' ? 'on' : ''}">🔗</button>
      </div>
    </div>`;
    $('[data-pclose]', el).onclick = hide;
    $$('[data-ph]', el).forEach(b => b.onclick = () => { screen = b.dataset.ph; render(); });
    const body = $('#phoneBody', el);

    if (screen === 'home') {
      const m = mission();
      body.innerHTML = `<div class="card" style="padding:10px;margin-bottom:8px">
        <div style="font-size:11.5px;color:var(--acc)">${syncOn ? '🔗 Tersinkron dengan Laptop' : 'Offline dari Laptop'}</div>
        <b style="font-size:13px">${m ? esc(m.title) : 'Tidak ada misi aktif'}</b>
        ${m ? `<div class="row" style="margin-top:6px"><button class="pri" id="pQuickCall" style="flex:1;font-size:12px">📞 Tanya Senior</button></div>` : ''}
      </div>
      <div class="pgrid">
        <button class="papp" data-go="call"><span>📞</span><b>Telepon</b></button>
        <button class="papp" data-go="chat"><span>💬</span><b>Chat</b></button>
        <button class="papp" data-go="dane"><span>💳</span><b>DANE</b></button>
        <button class="papp" data-go="music"><span>🎵</span><b>Lo-Fi</b></button>
        <button class="papp" data-go="sync"><span>🔗</span><b>Hotspot</b></button>
        <button class="papp" id="pLap"><span>💻</span><b>Laptop</b></button>
      </div>`;
      $$('[data-go]', body).forEach(b => b.onclick = () => { screen = b.dataset.go; render(); });
      $('#pQuickCall', body)?.addEventListener('click', () => { startCall('rina'); screen = 'call'; render(); });
      $('#pLap', body).onclick = () => showOS(true);
    } else if (screen === 'call') {
      RENDER.phone(body);
    } else if (screen === 'chat') {
      RENDER.social(body);
    } else if (screen === 'dane') {
      RENDER.dane(body);
    } else if (screen === 'music') {
      body.innerHTML = `<div class="card" style="text-align:center">
        <div style="font-size:40px;margin-bottom:6px">🎧</div>
        <b>Lo-Fi Coding Radio</b>
        <div class="mut" style="font-size:12px;margin:4px 0 10px">Musik ambient WebAudio untuk menemani ngoding SQL.</div>
        <button class="pri" id="pBgm" style="width:100%">${BGM.isOn() ? '⏸️ Matikan Musik' : '▶️ Putar Lo-Fi'}</button>
      </div>`;
      $('#pBgm', body).onclick = () => { BGM.toggle(); P.bgm = BGM.isOn(); save(); render(); };
    } else if (screen === 'sync') {
      body.innerHTML = `<div class="card">
        <b>🔗 Koneksi HP ↔ Laptop</b>
        <div class="mut" style="font-size:12px;margin:4px 0 8px">Saat aktif, notifikasi tugas, VPN Hotspot, dan bantuan suara senior langsung terhubung dengan Laptop OS kamu.</div>
        <label class="row" style="cursor:pointer"><input type="checkbox" id="pSyncChk" style="width:auto" ${syncOn ? 'checked' : ''}><span>Hotspot & Sinkronisasi Aktif</span></label>
        <div class="row" style="margin-top:10px">
          <button class="pri" id="pOpenLap" style="flex:1">💻 Buka Laptop</button>
          <button id="pOpenWeb" style="flex:1">🌐 Browser</button>
        </div>
      </div>`;
      $('#pSyncChk', body).onchange = e => { syncOn = e.target.checked; render(); toast(syncOn ? 'HP terhubung ke Laptop' : 'Koneksi HP diputus'); };
      $('#pOpenLap', body).onclick = () => showOS(true);
      $('#pOpenWeb', body).onclick = () => launch('browser');
    }
  }

  return { show, hide, toggle, render, isOpen: () => open };
})();
