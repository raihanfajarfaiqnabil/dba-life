/* ---------- Kehidupan di rumah: sofa, kasur, TV, pesan makanan, mall, upgrade rumah, asisten AI ---------- */
(() => {
  const modal = (title, icon, html) => {
    const m = $('#modal');
    m.innerHTML = `<div class="mbox" style="max-width:440px"><div class="row" style="margin-bottom:10px"><h3 style="flex:1;margin:0"><i class="fa-solid ${icon}"></i> ${title}</h3><button data-close aria-label="Tutup"><i class="fa-solid fa-xmark"></i></button></div>${html}</div>`;
    m.hidden = false;
    const close = () => { m.hidden = true; };
    $('[data-close]', m).onclick = close;
    m.onclick = e => { if (e.target === m) close(); };
    return { m, close };
  };
  const choices = (title, icon, list) => {
    const { m, close } = modal(title, icon, `<div style="display:grid;gap:8px">${list.map((c, i) => `<button data-i="${i}" class="${i ? '' : 'pri'}"><i class="fa-solid ${c[0]}"></i> ${c[1]}</button>`).join('')}</div>`);
    $$('[data-i]', m).forEach(b => b.onclick = () => { close(); list[+b.dataset.i][2](); });
  };
  const pay = (cost, label) => {
    if (P.money < cost) { toast(`Saldo RAIE belum cukup (Rp${cost.toLocaleString('id')})`, true); return false; }
    P.money -= cost; logRaie(-cost, label); save(); return true;
  };

  const sleepNow = ACT.sleep;
  const lie = where => { Room3D.rest('lie', where); tick(8, 0, 6, -1); save(); say('Rebahan dulu... gerakkan karakter untuk bangun.'); };
  ACT.sleep = () => Room3D.isActive() ? choices('Kasur', 'fa-bed', [['fa-moon', 'Tidur sampai pagi', sleepNow], ['fa-bed', 'Rebahan sebentar', () => lie('bed')]]) : sleepNow();
  ACT.sofa = () => choices('Sofa', 'fa-couch', [['fa-tv', 'Duduk nonton TV', () => ACT.watchTv()], ['fa-bed', 'Rebahan di sofa', () => lie('sofa')]]);
  ACT.chairRest = () => { Room3D.setState('sit'); tick(5, 0, 3, -1); save(); say('Duduk santai di kursi.'); };
  ACT.standUp = () => Room3D.setState('stand');

  /* TV ruang santai: YouTube & browser di layar TV sambil duduk */
  const closeTv = () => { $('#tvView')?.remove(); };
  ACT.watchTv = () => {
    if (!P.items.tv) return openDecor();
    if (!P.roomDev.tv) ACT.tv();
    Room3D.rest('watch', 'sofa'); closeTv();
    const d = document.createElement('div'); d.id = 'tvView';
    d.innerHTML = `<div class="tv-bar"><i class="fa-solid fa-tv"></i><button data-app="youtube" class="pri"><i class="fa-brands fa-youtube"></i> YouTube</button><button data-app="browser"><i class="fa-solid fa-globe"></i> Browser</button><span></span><button data-min title="Kecilkan untuk melihat kamar" aria-label="Kecilkan"><i class="fa-solid fa-down-left-and-up-right-to-center"></i></button><button data-x aria-label="Matikan dan berdiri"><i class="fa-solid fa-xmark"></i></button></div><div class="tv-screen"></div>`;
    document.body.append(d);
    const show = id => {
      $$('[data-app]', d).forEach(b => b.classList.toggle('pri', b.dataset.app === id));
      const body = document.createElement('div'); body.className = 'tv-app'; $('.tv-screen', d).replaceChildren(body);
      RENDER[id](body);
    };
    $$('[data-app]', d).forEach(b => b.onclick = () => show(b.dataset.app));
    $('[data-min]', d).onclick = () => d.classList.toggle('min');
    $('[data-x]', d).onclick = () => { closeTv(); Room3D.setState('stand'); };
    show('youtube'); tick(6, 0, 8, -2); save();
  };

  /* Pesan antar mie ayam */
  const MENU = [['Mie ayam biasa', 15000, 40], ['Mie ayam bakso', 20000, 55], ['Mie ayam komplit + es teh', 28000, 70]];
  let order = null;
  const pill = () => $('#orderPill') || document.body.appendChild(Object.assign(document.createElement('button'), { id: 'orderPill' }));
  const receive = () => {
    const o = order; if (!o || !o.arrived) return;
    order = null; $('#orderPill')?.remove();
    if (typeof World3D !== 'undefined' && World3D.isActive()) World3D.exit();
    if ($('#os').style.display === 'block') showOS(false);
    tick(12, 10, 6, o.food); save(); beep('ok');
    setTimeout(() => { say('Mie ayamnya masih hangat. Ketuk untuk menyuap.'); Dapur.mie(); }, 300);
  };
  const startOrder = ([name, cost, food]) => {
    if (order) return toast('Masih ada pesanan di jalan.', true);
    if (!pay(cost, name)) return;
    order = { food, left: 20 };
    const b = pill(); b.onclick = receive;
    const step = () => {
      if (!order) return;
      if (order.left > 0) { b.innerHTML = `<i class="fa-solid fa-motorcycle"></i> Kurir di jalan ${order.left} dtk`; order.left--; setTimeout(step, 1000); }
      else { order.arrived = true; b.classList.add('ready'); b.innerHTML = '<i class="fa-solid fa-bell"></i> Kurir di pintu, ambil'; beep('door'); setTimeout(() => beep('door'), 500); toast('Ting tong! Mie ayam sudah sampai.'); }
    };
    step(); toast(`${name} dipesan.`);
  };
  ACT.food = () => {
    const { m, close } = modal('PesanAja: Mie Ayam Pak Kumis', 'fa-bowl-food', `<div style="display:grid;gap:8px">${MENU.map(([n, c], i) => `<button data-m="${i}" style="justify-content:space-between"><span>${n}</span><b>Rp${c.toLocaleString('id')}</b></button>`).join('')}</div>`);
    $$('[data-m]', m).forEach(b => b.onclick = () => { close(); startOrder(MENU[+b.dataset.m]); });
  };

  /* Asisten AI: membaca situasi permainan lalu menjawab dengan suara */
  const situation = () => {
    const win = $$('.win').filter(w => w.getClientRects().length).pop();
    const place = typeof World3D !== 'undefined' && World3D.isActive() ? 'di luar rumah' : $('#os').style.display === 'block' ? `di laptop${win ? ', jendela ' + (win.querySelector('b,.wt,header')?.textContent || '').trim().slice(0, 40) : ''}` : 'di kamar';
    return { place, energi: Math.round(P.energy), lapar: Math.round(P.hunger), fokus: Math.round(P.focus), misi: mission()?.title || '' };
  };
  const localHint = s => s.lapar < 35 ? 'Kamu lapar. Ambil makanan di dapur atau pesan mie ayam.' : s.energi < 30 ? 'Energimu tipis. Minum kopi atau tidur di kasur.' : s.misi ? `Sekarang kamu ${s.place}. Misimu: ${s.misi}. Ikuti tanda kuning.` : `Sekarang kamu ${s.place}. Buka laptop dan cek Email Tugas.`;
  const voice = text => {
    if (!('speechSynthesis' in window) || P.mute) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text); u.lang = 'id-ID'; u.volume = Math.min(1, P.vol?.voice ?? 0.95);
    const v = window.pickVoice?.(); if (v) u.voice = v;
    speechSynthesis.speak(u);
  };
  const assistant = () => {
    if ($('#aiHelp')) return $('#aiHelp').remove();
    const d = document.createElement('div'); d.id = 'aiHelp';
    d.innerHTML = `<div class="row"><b style="flex:1"><i class="fa-solid fa-robot"></i> Asisten DBA</b><button data-x aria-label="Tutup"><i class="fa-solid fa-xmark"></i></button></div><p aria-live="polite"></p><form class="row"><input placeholder="Tanya apa saja..." aria-label="Pertanyaan" style="flex:1;min-width:0"><button type="button" data-mic aria-label="Bicara"><i class="fa-solid fa-microphone"></i></button><button class="pri" aria-label="Kirim"><i class="fa-solid fa-paper-plane"></i></button></form>`;
    document.body.append(d);
    const out = $('p', d), inp = $('input', d), answer = t => { out.textContent = t; voice(t); };
    const ask = async q => {
      const cmd = window.Rumah?.perintah(q);
      if (cmd) return answer(cmd);
      const s = situation(); out.textContent = 'Sebentar, aku cek situasimu...';
      try {
        const r = await AI.call('chat', { npc: 'tutor', call: true, history: [], message: `Situasi pemain: ${s.place}, energi ${s.energi}, kenyang ${s.lapar}, fokus ${s.fokus}, misi "${s.misi}". Pertanyaan: ${q}`.slice(0, 480), ctx: { name: P.name, rank: rank(), mission: s.misi } }, 20000);
        const t = r?.reply || r?.text; if (!t) throw new Error('kosong');
        answer(t);
      } catch { answer(localHint(s) + ' (Jawaban offline: AI belum terhubung.)'); }
    };
    $('[data-x]', d).onclick = () => { window.speechSynthesis?.cancel(); d.remove(); };
    const cepat = document.createElement('div'); cepat.className = 'row'; cepat.style.flexWrap = 'wrap';
    cepat.innerHTML = ['Matikan lampu', 'Nyalakan lampu', 'Nyalakan AC', 'Matikan AC', 'Matikan TV', 'Tutup gorden', 'Buka gorden'].map(t => `<button type="button">${t}</button>`).join('');
    d.append(cepat); [...cepat.children].forEach(b => b.onclick = () => ask(b.textContent));
    $('form', d).onsubmit = e => { e.preventDefault(); const q = inp.value.trim(); if (q) { inp.value = ''; ask(q); } };
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition, mic = $('[data-mic]', d);
    if (!SR) mic.hidden = true;
    mic.onclick = () => { const r = new SR(); r.lang = 'id-ID'; r.onresult = e => ask(e.results[0][0].transcript); r.onerror = () => toast('Mikrofon tidak tersedia.', true); out.textContent = 'Mendengarkan...'; r.start(); };
    answer(localHint(situation()));
  };
  const fab = Object.assign(document.createElement('button'), { id: 'aiFab', title: 'Asisten AI', innerHTML: '<i class="fa-solid fa-robot"></i>' });
  fab.setAttribute('aria-label', 'Asisten AI'); fab.onclick = assistant; document.body.append(fab);
  setInterval(() => {
    fab.hidden = !!($('#storyOverlay') || $('#tutCard') || $('#creator') || !$('#modal').hidden);
    if ($('#tvView') && (($('#os').style.display === 'block') || (typeof World3D !== 'undefined' && World3D.isActive()) || (Room3D.isActive() && Room3D.state() !== 'watch'))) closeTv();
    if (order && !order.arrived) pill();
  }, 500);
})();

/* ---------- Pemakaian barang kamar, buat karakter, menu rapi, petunjuk tombol ---------- */
(() => {
  /* Barang kamar: setiap ketukan menjalankan animasi di 3D */
  const busy3d = () => !Room3D.isActive();
  ACT.ac = () => {
    if (!P.items.ac) return openDecor();
    const seq = !P.roomDev.ac ? 24 : (P.acTemp || 24) > 18 ? 18 : 0;
    if ((seq === 0) === !!P.roomDev.ac) { const on = Room3D.toggle('ac'); P.roomDev.ac = on; }
    if (seq) P.acTemp = seq;
    beep('switch'); AmbientAudio.sync(); if (seq) tick(2, 0, 4, 0); save();
    say(seq ? `AC ${seq}°C, anginnya terasa.` : 'AC dimatikan.');
  };
  Object.assign(ACT, {
    item_plant: () => ACT.plant(),
    item_lamp: () => { P.lampOff = !P.lampOff; Room3D.updateDayNight(); beep('switch'); save(); },
    item_rgb: () => { P.rgbMode = ((P.rgbMode || 0) + 1) % 4; beep('click'); save(); },
    item_monitor: () => { Room3D.setState('sit'); setTimeout(() => showOS(true), busy3d() ? 0 : 900); },
    item_espresso: () => ACT.coffee(),
    item_server: () => { Room3D.playItem('server'); beep('ok'); say('Server diperiksa: semua lampu berkedip normal.'); setTimeout(() => launch('monitor'), 2600); },
    item_guitar: () => { Room3D.playItem('guitar'); beep('guitar'); setTimeout(() => beep('guitar'), 1600); setTimeout(() => beep('guitar'), 3200); tick(10, -2, 8, -2); save(); },
    item_gamingchair: () => { Room3D.playItem('spin'); tick(3, 0, 4, 0); save(); }
  });

  /* Buat karakter: nama dan tampilan, dipratinjau langsung di kamar 3D */
  const HAIR = [['short', 'Pendek'], ['spiky', 'Spiky'], ['bob', 'Bob'], ['long', 'Panjang'], ['ponytail', 'Kuncir']];
  const COLORS = ['#231712', '#4a2c1d', '#c27824', '#1e3a8a', '#e11d48', '#e2e8f0'];
  const open = done => {
    if ($('#creator')) return;
    const d = document.createElement('div'); d.id = 'creator'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Buat karakter');
    const old = P.name === 'DBA Junior' ? '' : P.name;
    d.innerHTML = `<h3><i class="fa-solid fa-user-pen"></i> Buat karaktermu</h3>
      <label>Nama<input maxlength="16" placeholder="Tulis namamu" value="${esc(old)}" autocomplete="off"></label>
      <label>Umur<input data-age type="number" inputmode="numeric" min="7" max="80" placeholder="Berapa umurmu?" value="${P.age || ''}" ${P.age ? 'disabled' : ''}></label>
      <small>Isi umurmu dengan jujur ya.</small>
      <b>Jenis kelamin</b><div class="row jk"><button type="button" data-jk="m"><i class="fa-solid fa-mars"></i> Laki-laki</button><button type="button" data-jk="f"><i class="fa-solid fa-venus"></i> Perempuan</button></div>
      <b>Pilih wajah</b><div class="looks">${Human.LOOKS.map(([k, n]) => `<button data-look="${k}"${k === 'frea' ? ' data-dewasa' + (P.age >= 18 ? '' : ' style="display:none"') : ''}><img src="assets/chars/thumb_${k}.jpg" alt="" loading="lazy"><span>${n}</span></button>`).join('')}</div>
      <b>Karakter anime 3D</b><div class="looks">${Object.entries(Anime.LIST).map(([k, v]) => `<button data-look="${k}"${v.dewasa ? ' data-dewasa' + (P.age >= 18 ? '' : ' style="display:none"') : ''}><img src="assets/chars/thumb_${k}.jpg" alt="" loading="lazy"><span>${v.nama}</span></button>`).join('')}</div>
      <button data-style type="button"><i class="fa-solid fa-shirt"></i> Baju, hijab, aksesori & badan</button>
      <details data-asli><summary>Kakak pembimbing</summary>
      <div class="row">${Object.entries(Kakak.LIST).map(([k, [n]]) => `<button data-kk="${k}">${n}</button>`).join('')}</div>
      <b>Sifatnya</b><div class="row">${Object.entries(Kakak.SIFAT).map(([k, [n]]) => `<button data-ks="${k}">${n}</button>`).join('')}</div></details>
      <details class="classic"><summary>Gaya kartun klasik</summary>
      <button data-look="klasik">Pakai karakter kartun</button>
      <div class="row"><button data-g="m"><i class="fa-solid fa-mars"></i> Cowok</button><button data-g="f"><i class="fa-solid fa-venus"></i> Cewek</button></div>
      <b>Model rambut</b><div class="row">${HAIR.map(([k, n]) => `<button data-hs="${k}">${n}</button>`).join('')}</div>
      <b>Warna rambut</b><div class="swatches">${COLORS.map(c => `<button data-hc="${c}" style="background:${c}" aria-label="Warna rambut ${c}"></button>`).join('')}</div>
      <b>Warna baju</b><div class="swatches">${Object.entries(AVATARS).map(([k, c]) => `<button data-av="${k}" style="background:${c}" aria-label="${k}"></button>`).join('')}</div>
      </details>
      <button class="pri" data-ok>Mulai main</button>`;
    document.body.append(d);
    let tries = 0;
    const look = () => { if (!$('#creator')) return; if (Room3D.isActive() && Room3D.position()) { Room3D.stage(); Room3D.syncProps(); Room3D.focus('me'); } else if (tries++ < 60) setTimeout(look, 500); };
    look();
    const COWOK = ['m1', 'm2', 'm3', 'marka'], jk = () => P.gender === 'm' ? 'm' : 'f';
    const saring = () => { $$('.looks [data-look]', d).forEach(b => { const cocok = (COWOK.includes(b.dataset.look) ? 'm' : 'f') === jk(); b.hidden = !cocok; }); $$('[data-jk]', d).forEach(b => b.classList.toggle('on', b.dataset.jk === jk())); $$('.looks', d).forEach(x => { const judul = x.previousElementSibling, kosong = !x.querySelector('[data-look]:not([hidden])'); x.hidden = kosong; if (judul?.tagName === 'B') judul.hidden = kosong; }); };
    const mark = () => $$('[data-hs],[data-hc],[data-av],[data-g],[data-look]', d).forEach(b => b.classList.toggle('on', !!(b.dataset.look === (P.look || (P.gender === 'm' ? 'm1' : 'f4')) || b.dataset.hs === (P.hairStyle || 'short') || b.dataset.hc === (P.hairColor || '#231712') || b.dataset.av === (P.avatar || 'sky') || (b.dataset.g && b.dataset.g === P.gender))));
    const show = changed => window.Studio?.set(Human.myLook(), () => Warga.myStyle(), changed);
    const apply = () => { Room3D.syncProps(); save(); mark(); show(); };
    $$('[data-look]', d).forEach(b => b.onclick = () => {
      const set = Wardrobe.PRESETS[b.dataset.look];
      if (set) P.style = JSON.parse(JSON.stringify(set)); else if (Wardrobe.PRESETS[P.look]) P.style = {};
      P.look = b.dataset.look; if (P.look !== 'klasik') P.gender = P.look[0]; apply(); });
    const kakakAwal = P.kakak || 'dini';
    const tanda = () => $$('[data-kk],[data-ks]', d).forEach(b => b.classList.toggle('on', b.dataset.kk === (P.kakak || 'dini') || b.dataset.ks === (P.kakakSifat || 'sabar')));
    tanda();
    $$('[data-kk]', d).forEach(b => b.onclick = () => { P.kakak = b.dataset.kk; save(); tanda(); });
    $$('[data-ks]', d).forEach(b => b.onclick = () => { P.kakakSifat = b.dataset.ks; save(); tanda(); });
    $$('[data-g]', d).forEach(b => b.onclick = () => { P.gender = b.dataset.g; P.hairStyle = P.gender === 'f' ? 'ponytail' : 'short'; apply(); });
    $$('[data-hs]', d).forEach(b => b.onclick = () => { P.hairStyle = b.dataset.hs; apply(); });
    $$('[data-hc]', d).forEach(b => b.onclick = () => { P.hairColor = b.dataset.hc; apply(); });
    $$('[data-av]', d).forEach(b => b.onclick = () => { P.avatar = b.dataset.av; apply(); });
    // karakter khusus dewasa baru muncul setelah umur diisi 18 ke atas
    $('[data-age]', d).addEventListener('input', e => $$('[data-dewasa]', d).forEach(b => { b.style.display = (P.age || +e.target.value) >= 18 ? '' : 'none'; }));
    const takeAge = () => {
      const n = Math.floor(+$('[data-age]', d).value);
      if (P.age) return true;
      if (!(n >= 7 && n <= 80)) { $('[data-age]', d).focus(); toast('Isi umurmu dulu ya (7 sampai 80).', true); return false; }
      P.age = n; P.birthYear = new Date().getFullYear() - n; if (n < 18) { P.mode18 = false; P.pacar = null; P.style && (P.style.body = { h: P.style.body?.h || 1 }); }
      if (n < 18 && (Anime.LIST[P.look]?.dewasa || P.look === 'frea')) { P.look = 'f4'; P.gender = 'f'; }
      return true;
    };
    $('[data-style]', d).onclick = () => { if (!takeAge()) return; save(); d.hidden = true; Warga.openStyle(() => { d.hidden = false; show(); Studio.view('body'); }); };
    $('[data-ok]', d).onclick = () => {
      const name = $('input', d).value.replace(/[<>&"']/g, '').trim();
      if (!name) { $('input', d).focus(); return toast('Isi namamu dulu ya.', true); }
      if (!takeAge()) return;
      P.name = name; P.named = 1; save(); d.remove(); Room3D.unfocus(); Room3D.setState('sit'); room(); hud();
      done?.();
      if ((P.kakak || 'dini') !== kakakAwal) setTimeout(() => location.reload(), 300);   // tubuh kakak dibuat saat kamar dimuat
    };
    $$('[data-jk]', d).forEach(b => b.onclick = () => { if (jk() !== b.dataset.jk || !P.gender) { P.gender = b.dataset.jk; const awal = b.dataset.jk === 'm' ? 'm1' : 'f4'; d.querySelector(`.looks [data-look="${awal}"]`).click(); } saring(); });
    mark(); saring(); show();
  };
  window.Creator = { open };

  /* Menu utama dikelompokkan, tidak ditampilkan sekaligus */
  const GROUPS = [
    ['Kerja & belajar', 'fa-briefcase', 'mLap mTutor mMat mVsc mFree mBills mInc mExam mDuel mErd mXampp mPma mHerd'],
    ['Kamar & karakter', 'fa-house', 'mWard mDecor mVis'],
    ['HP, toko & hiburan', 'fa-mobile-screen-button', 'mHp mYt mPriv mStore mRaie mPrem mIgPromo'],
    ['Pengaturan', 'fa-gear', 'mNet mFs mStory mGfx m3d mBgm mProf mSet']
  ];
  new MutationObserver(() => {
    const m = $('#modal'), box = $('#mLap', m)?.closest('.mbox');
    if (!box || box.dataset.grouped) return;
    box.dataset.grouped = 1;
    const resume = $('#mResume', box), weather = $('[data-wea]', box)?.closest('.card');
    const groups = GROUPS.map(([title, icon, ids], i) => {
      const g = document.createElement('details'); g.className = 'mgroup'; g.name = 'menu'; g.open = i === 0;
      g.innerHTML = `<summary><i class="fa-solid ${icon}"></i> ${title}</summary><div></div>`;
      ids.split(' ').forEach(id => { const b = $('#' + id, box); if (b) g.lastElementChild.append(b); });
      return g;
    });
    const cr = document.createElement('button'); cr.innerHTML = '<i class="fa-solid fa-user-pen"></i> Nama & karakter';
    cr.onclick = () => { m.hidden = true; open(); }; groups[3].lastElementChild.prepend(cr);
    if (weather) groups[3].lastElementChild.append(weather);
    const head = box.firstElementChild;
    [...box.children].forEach(c => { if (c !== head && c !== resume && !c.querySelector('#mResume')) c.remove(); });
    box.append(...groups);
    $$('.row', box).forEach(r => { if (!r.children.length) r.remove(); });
  }).observe($('#modal'), { childList: true, subtree: true });

  /* Petunjuk tombol untuk laptop, dan HUD bertahap untuk pemain baru */
  const hint = document.createElement('div'); hint.id = 'keyHint';
  hint.innerHTML = '<kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> jalan <kbd>Shift</kbd> lari <kbd>←</kbd><kbd>→</kbd><kbd>↑</kbd><kbd>↓</kbd> kamera <kbd>E</kbd> pakai <kbd>C</kbd> sudut pandang';
  $('#room').append(hint);
  const stageHud = () => {
    const n = Object.keys(P.done || {}).length;
    document.body.classList.toggle('hud-s0', n === 0);
    document.body.classList.toggle('hud-s1', n > 0 && n < 3);
    hint.hidden = !Room3D.isActive() || $('#os').style.display === 'block';
  };
  setInterval(stageHud, 700); stageHud();
})();
