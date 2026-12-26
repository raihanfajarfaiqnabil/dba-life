/* ---------- Pasangan (khusus 18+), adegan hangat, kamera terbang, header ringkas ---------- */
(() => {
  /* Naskah per sifat. {n} diganti nama pemain. Selalu sopan. */
  const SAYA = {
    ceria: {
      datang: ['{n}! Aku datang, hehe. Kangen tahu!', 'Tadaaa! Kejutan. Senang lihat kamu.'],
      peluk: ['Hmm... hangat banget. Jangan dilepas dulu, ya.', 'Peluk dulu, biar capekmu pindah ke aku.'],
      kecup: ['Ih, bikin aku senyum terus!', 'Hehe... aku juga sayang kamu.'],
      elus: ['Enak banget dielus begini. Lagi dong!', 'Kamu manis banget hari ini.'],
      suapi: ['Aaa... nyam! Enak, apalagi disuapin kamu.', 'Lagi, lagi! Aku masih lapar, hehe.'],
      disuapi: ['Ayo buka mulut... aaa! Pintar.', 'Makan yang banyak, biar kuat begadang ngurus database.'],
      tidur: ['Malam, {n}. Mimpiin aku, ya.', 'Ceritain harimu sampai aku ketiduran, dong.'],
      bangun: ['Pagiii! Ayo bangun, kopinya keburu dingin.'],
      ikut: ['Ayo! Ke mana pun aku ikut.'], pulang: ['Yah, sudah harus pulang. Kabari aku nanti, ya!'],
      ngobrol: ['Tadi aku lihat penjual cilok, langsung ingat kamu.', 'Akhir pekan jalan-jalan, yuk?', 'Kalau kamu sukses, aku yang paling heboh tepuk tangan.']
    },
    baik: {
      datang: ['Assalamualaikum, {n}. Aku mampir sebentar, ya.', 'Hai. Kamu kelihatan lelah, makanya aku datang.'],
      peluk: ['Sudah, istirahat dulu. Aku di sini.', 'Terima kasih sudah berjuang hari ini.'],
      kecup: ['Aku bersyukur punya kamu.', 'Kamu selalu bikin hatiku tenang.'],
      elus: ['Nyaman sekali... terima kasih.', 'Tanganmu hangat.'],
      suapi: ['Hmm, enak. Kamu juga harus makan, ya.', 'Terima kasih sudah perhatian.'],
      disuapi: ['Sini aku suapi, dari tadi kamu belum makan.', 'Pelan-pelan saja, nanti tersedak.'],
      tidur: ['Jangan begadang lagi. Selamat tidur, {n}.', 'Besok kita mulai lagi pelan-pelan, ya.'],
      bangun: ['Selamat pagi. Sudah segar? Jangan lupa sarapan.'],
      ikut: ['Boleh. Aku temani.'], pulang: ['Aku pamit, ya. Jaga kesehatanmu.'],
      ngobrol: ['Apa yang paling berat hari ini? Cerita saja.', 'Aku percaya kamu pasti bisa jadi DBA hebat.', 'Ibuku titip salam, katanya jangan lupa makan.']
    },
    pemarah: {
      datang: ['Lama amat bukain pintunya. Hmph. Tapi aku kangen.', 'Aku ke sini bukan karena kangen, ya. Sedikit saja.'],
      peluk: ['Eh! ...ya sudah, sebentar saja. Jangan dilepas.', 'Kamu curang. Aku kan jadi nggak bisa ngambek.'],
      kecup: ['Bilang-bilang dulu dong! Muka aku jadi panas.', 'Hmph... boleh, tapi jangan kebiasaan.'],
      elus: ['Rambutku nanti berantakan! ...teruskan.', 'Iya, iya, aku sudah nggak marah.'],
      suapi: ['Aku bisa makan sendiri... tapi enak juga.', 'Jangan sampai belepotan, awas.'],
      disuapi: ['Buka mulut. Jangan protes, makan!', 'Kalau sakit gara-gara telat makan, aku omelin.'],
      tidur: ['Matikan laptopnya. Tidur. Sekarang.', 'Selamat tidur... aku sayang kamu. Sudah, jangan dibahas.'],
      bangun: ['Bangun! Alarmmu bunyi tiga kali, tahu.'],
      ikut: ['Ya sudah, ayo. Jangan jalan cepat-cepat.'], pulang: ['Sudah mau disuruh pulang? Hmph. Telepon aku nanti.'],
      ngobrol: ['Kamu tadi balas chatku lama banget.', 'Kalau ada masalah, bilang. Jangan dipendam.', 'Aku bangga sama kamu. Jangan minta diulang.']
    },
    cuek: {
      datang: ['Hm. Lewat sini. Sekalian.', 'Nih, aku datang. Jangan geer.'],
      peluk: ['...Sini.', 'Lima menit saja. Oke, sepuluh.'],
      kecup: ['...Makasih.', 'Kamu ini. Ada-ada saja.'],
      elus: ['Lumayan.', 'Terus saja, aku nggak keberatan.'],
      suapi: ['Enak. Lagi.', 'Boleh juga pilihanmu.'],
      disuapi: ['Makan. Kamu kurusan.', 'Nih. Habiskan.'],
      tidur: ['Tidur. Aku tungguin sampai kamu pulas.', 'Malam.'],
      bangun: ['Sudah pagi. Kopinya sudah aku siapkan.'],
      ikut: ['Ayo.'], pulang: ['Oke. Hati-hati sama database-mu.'],
      ngobrol: ['Aku dengerin, kok.', 'Capek? Istirahat saja.', 'Menurutku kamu sudah cukup keren.']
    },
    jahil: {
      datang: ['Paket! Isinya aku. Tanda tangan di sini.', 'Cek cek, ada yang kangen aku nggak?'],
      peluk: ['Awas, aku nggak mau lepas. Selamanya.', 'Ketangkap! Kamu tawananku sekarang.'],
      kecup: ['Wah, aku catat di kalender, ya.', 'Curang, aku belum siap gaya!'],
      elus: ['Meong. Eh, keceplosan.', 'Hati-hati, nanti aku ketagihan.'],
      suapi: ['Aaa... pesawat mau mendarat!', 'Hmm, rasa cinta. Kurang garam sedikit.'],
      disuapi: ['Pesawat datang... eh, belok ke mulutku. Bercanda!', 'Aaa. Nah, gitu dong.'],
      tidur: ['Kalau aku ngorok, itu fitur, bukan bug.', 'Selamat tidur. Jangan rebut selimutku.'],
      bangun: ['Bangun! Server kebakaran! Bercanda, hehe. Pagi.'],
      ikut: ['Siap, pengawal pribadi meluncur.'], pulang: ['Aku pulang. Kangennya ditahan, jangan di-DROP.'],
      ngobrol: ['Kenapa programmer suka gelap? Karena terang banyak bug.', 'Kalau kamu tabel, aku primary key-nya.', 'Traktir bakso dong, biar aku makin sayang.']
    },
    penurut: {
      datang: ['Aku sudah sampai. Ada yang bisa aku bantu?', 'Tadi kamu panggil, jadi aku langsung ke sini.'],
      peluk: ['Iya... aku suka.', 'Peluk sepuasnya, aku nggak ke mana-mana.'],
      kecup: ['Aku jadi malu... tapi senang.', 'Terima kasih, sayang.'],
      elus: ['Hmm... aku jadi ngantuk.', 'Lembut sekali.'],
      suapi: ['Aaa... iya, enak.', 'Kamu baik banget.'],
      disuapi: ['Aku suapi, ya. Buka mulutnya.', 'Sedikit lagi, habiskan.'],
      tidur: ['Kalau kamu sudah tidur, baru aku tidur.', 'Selamat malam, {n}.'],
      bangun: ['Selamat pagi. Mau aku buatkan teh?'],
      ikut: ['Iya, aku ikut.'], pulang: ['Baik, aku pulang dulu. Sampai besok.'],
      ngobrol: ['Hari ini aku belajar masak sayur asem.', 'Apa pun rencanamu, aku dukung.', 'Kamu mau aku ingatkan jam istirahat?']
    }
  };
  SAYA.pemalu = SAYA.penurut;
  const NADA = { ceria: [1.15, 1.08], jahil: [1.08, 1.1], baik: [1, .95], cuek: [.92, .9], pemarah: [1.1, 1.12], penurut: [1.05, .92], pemalu: [1.12, .9] };
  const pick = a => a[Math.floor(Math.random() * a.length)];

  let sub = null, subT = 0;
  function ucap(w, key, text) {
    text ||= pick((SAYA[w.sifat] || SAYA.baik)[key] || SAYA.baik.ngobrol);
    text = text.replace('{n}', P.name);
    sub ||= document.body.appendChild(Object.assign(document.createElement('div'), { id: 'subtitle' }));
    sub.innerHTML = `<b>${esc(w.name)}</b> ${esc(text)}`; sub.hidden = false;
    clearTimeout(subT); subT = setTimeout(() => sub.hidden = true, 3500 + text.length * 60);
    if (!P.mute && 'speechSynthesis' in window) {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text), [pitch, rate] = NADA[w.sifat] || [1, 1];
      u.lang = 'id-ID'; u.volume = P.vol?.voice ?? .95;
      const v = window.pickVoice?.(); if (v) u.voice = v;
      u.pitch = Math.min(2, pitch * (w.g === 'f' ? 1.15 : .72)); u.rate = rate;
      speechSynthesis.speak(u);
    }
  }

  const pacar = () => { const w = P.pacar && Warga.get(P.pacar); return w && Warga.dateable(w) ? w : null; };
  const kamar = () => Room3D.isActive() && $('#os').style.display !== 'block' && !World3D.isActive();

  /* Menu kecil bersama pasangan */
  const AKSI = [['ngobrol', 'fa-comments', 'Ngobrol'], ['peluk', 'fa-people-pulling', 'Peluk'], ['kecup', 'fa-kiss-wink-heart', 'Cium'], ['elus', 'fa-hand-holding-heart', 'Elus kepala'], ['suapi', 'fa-utensils', 'Suapi'], ['disuapi', 'fa-bowl-food', 'Minta disuapi'], ['tidur', 'fa-bed', 'Tidur bareng'], ['ikut', 'fa-person-walking', 'Ikut aku'], ['pulang', 'fa-house-user', 'Antar pulang']];
  const bar = document.createElement('div'); bar.id = 'coupleBar'; bar.hidden = true;
  bar.innerHTML = `<div class="acts2">${AKSI.map(a => `<button data-c="${a[0]}"><i class="fa-solid ${a[1]}"></i> ${a[2]}</button>`).join('')}<button data-c="kunci"></button><button data-c="curhat"><i class="fa-solid fa-message"></i> Curhat</button><button data-c="min" aria-label="Kecilkan"><i class="fa-solid fa-chevron-down"></i></button></div>
    <form hidden><input maxlength="300" placeholder="Tulis pesan untuk pasanganmu..." aria-label="Pesan"><button class="pri" aria-label="Kirim"><i class="fa-solid fa-paper-plane"></i></button></form>`;
  document.body.append(bar);
  const form = bar.querySelector('form'), input = form.querySelector('input');
  const history = [];
  form.onsubmit = async e => {
    e.preventDefault(); const w = pacar(), q = input.value.trim(); if (!w || !q) return; input.value = '';
    ucap(w, 'ngobrol', '...');
    try {
      const r = await AI.call('chat', { npc: w.id, message: q, history: history.slice(-8), ctx: { name: P.name, rank: rank() } }, 20000);
      const t = r?.reply || r?.text; if (!t) throw new Error('kosong');
      history.push({ role: 'user', text: q }, { role: 'model', text: t }); ucap(w, 'ngobrol', t);
    } catch { ucap(w, 'ngobrol', /capek|lelah|sedih|pusing|stres/i.test(q) ? 'Sini, istirahat sebentar. Kamu nggak harus kuat terus, aku temani.' : null); }
  };
  function aksi(key) {
    const w = pacar(); if (!w) return;
    if (key === 'min') return bar.classList.toggle('kecil');
    if (key === 'curhat') { form.hidden = !form.hidden; if (!form.hidden) input.focus(); return; }
    if (key === 'kunci') { Room3D.lock(!P.roomLocked); window.Sfx?.door(false); toast(P.roomLocked ? 'Pintu kamar dikunci. Tidak akan ada yang mengganggu.' : 'Kunci pintu dibuka.'); return paint(); }
    if (key === 'ikut') { P.ajak = true; save(); Room3D.guest(w, 'ikut'); return ucap(w, 'ikut'); }
    if (key === 'pulang') { P.ajak = false; P.roomLocked = false; save(); World3D.setCompanion?.(null); Room3D.guestLeave(); return ucap(w, 'pulang'); }
    if (key === 'tidur') {
      bar.hidden = true;
      return Room3D.guest(w, 'tidur', () => {
        ucap(w, 'tidur');
        const night = document.body.appendChild(Object.assign(document.createElement('div'), { id: 'night' }));
        setTimeout(() => ucap(w, 'ngobrol'), 6000);
        setTimeout(() => { night.remove(); Room3D.wake(); P.energy = 100; P.focus = 100; save(); hud(); ucap(w, 'bangun'); }, 15000);
      });
    }
    Room3D.guest(w, key, () => {
      ucap(w, key);
      if (key === 'peluk' || key === 'kecup' || key === 'elus') Warga.hearts(key === 'kecup' ? 14 : 9);
      if (key === 'suapi' || key === 'disuapi') { window.Sfx?.coin; beep('ok'); Warga.hearts(6, 'fa-utensils', '#fbbf24'); if (key === 'disuapi') { P.hunger = Math.min(100, (P.hunger || 0) + 25); hud(); } }
      const m = (P.warga ||= {})[w.id] ||= { aff: 0, marah: 0 }; m.aff = Math.min(100, m.aff + 1); save();
    });
  }
  bar.querySelectorAll('[data-c]').forEach(b => b.onclick = () => aksi(b.dataset.c));
  const paint = () => bar.querySelector('[data-c=kunci]').innerHTML = `<i class="fa-solid fa-${P.roomLocked ? 'lock' : 'lock-open'}"></i> ${P.roomLocked ? 'Terkunci' : 'Kunci pintu'}`;
  window.Kasih = { ucap, aksi, quiet: () => !!(P.roomLocked && kamar()) || !!(kamar() && Room3D.guestId()) };

  /* pasangan mengikuti ke mana saja */
  let wasOut = false;
  setInterval(() => {
    const w = pacar(), busy = $('#creator') || $('#tutCard') || $('#storyOverlay') || $('#stylePanel') || !$('#modal').hidden;
    const out = World3D.isActive();
    if (w && P.ajak) {
      if (out && !wasOut) { World3D.setCompanion({ name: w.name, gender: w.g === 'f' ? 'female' : 'male' }); ucap(w, 'ikut'); }
      else if (kamar() && !Room3D.guestId() && !busy) Room3D.guest(w, 'ikut');
    }
    wasOut = out;
    if (out && P.roomLocked) P.roomLocked = false;
    const here = !!(w && kamar() && Room3D.guestId() === w.id && !busy && !document.getElementById('night'));
    bar.hidden = !here; if (here) paint(); else form.hidden = true;
    document.body.classList.toggle('berdua', Kasih.quiet());
  }, 500);
  // saat berdua atau pintu terkunci: tidak ada bunyi notifikasi, telepon, atau tamu
  const beep0 = window.beep; window.beep = k => { if (window.Kasih.quiet() && ['notif', 'mail', 'alarm', 'ring', 'visit'].includes(k)) return; beep0(k); };
  const call0 = window.incomingCall; if (call0) window.incomingCall = (...a) => { if (!window.Kasih.quiet()) call0(...a); };

  /* ----- Header ringkas: transparan, sembunyi sendiri, muncul dengan ketuk dua kali ----- */
  let shownAt = Date.now(), lastTap = 0;
  const reveal = () => { shownAt = Date.now(); document.body.classList.remove('hud-hide', 'hint-off'); };
  const handle = document.createElement('button'); handle.id = 'hudHandle'; handle.setAttribute('aria-label', 'Tampilkan menu atas'); handle.innerHTML = '<i class="fa-solid fa-chevron-down"></i>';
  handle.onclick = reveal; document.body.append(handle);
  addEventListener('pointerdown', e => {
    if (e.target.closest('#hud')) { shownAt = Date.now(); return; }
    if (e.target.tagName !== 'CANVAS') return;
    const now = Date.now();
    if (now - lastTap < 350) document.body.classList.contains('hud-hide') ? reveal() : document.body.classList.add('hud-hide');
    lastTap = now;
  }, true);
  addEventListener('mousemove', e => { if (e.clientY < 12) reveal(); });
  setInterval(() => {
    const free = $('#os').style.display !== 'block' && !$('#tutCard') && !$('#creator') && !$('#storyOverlay') && $('#modal').hidden;
    if (!free) return reveal();
    if (Date.now() - shownAt > 7000) document.body.classList.add('hud-hide');
    if (Date.now() - shownAt > 14000) document.body.classList.add('hint-off');
  }, 700);

  /* notifikasi menutup sendiri */
  const seen = new WeakMap();
  setInterval(() => {
    for (const id of ['alarmBanner', 'phoneBanner', 'aiMonitorPill']) {
      const el = document.getElementById(id); if (!el) continue;
      const key = el.textContent + el.hidden, m = seen.get(el);
      if (!m || m.key !== key) { seen.set(el, { key, at: Date.now() }); el.classList.remove('lewat'); }
      else if (Date.now() - m.at > 8000) el.classList.add('lewat');
    }
  }, 1000);

  /* ----- Kamera: zoom dan terbang bebas ----- */
  const cam = document.createElement('div'); cam.id = 'camKit';
  cam.innerHTML = `<button data-z="0.82" aria-label="Dekatkan"><i class="fa-solid fa-magnifying-glass-plus"></i></button><button data-z="1.22" aria-label="Jauhkan"><i class="fa-solid fa-magnifying-glass-minus"></i></button><button data-fly aria-label="Kamera terbang" title="Kamera terbang (G)"><i class="fa-solid fa-dove"></i></button><button data-up="1" hidden aria-label="Naik"><i class="fa-solid fa-arrow-up"></i></button><button data-up="-1" hidden aria-label="Turun"><i class="fa-solid fa-arrow-down"></i></button>`;
  document.body.append(cam);
  const flyBtn = cam.querySelector('[data-fly]');
  const setFly = on => {
    Room3D.fly(on); flyBtn.classList.toggle('pri', on); cam.querySelectorAll('[data-up]').forEach(b => b.hidden = !on);
    if (on) toast(matchMedia('(pointer: coarse)').matches ? 'Kamera terbang: analog untuk maju dan geser, seret layar untuk menoleh, panah untuk naik turun.' : 'Kamera terbang: WASD gerak, seret untuk menoleh, R naik, F turun, G kembali.');
  };
  flyBtn.onclick = () => setFly(!Room3D.flying());
  cam.querySelectorAll('[data-z]').forEach(b => b.onclick = () => Room3D.zoomBy(+b.dataset.z));
  cam.querySelectorAll('[data-up]').forEach(b => { b.onpointerdown = () => Room3D.lift(+b.dataset.up); b.onpointerup = b.onpointerleave = b.onpointercancel = () => Room3D.lift(0); });
  addEventListener('keydown', e => { if (e.key.toLowerCase() === 'g' && !e.target.matches('input,textarea,select') && kamar()) setFly(!Room3D.flying()); });
  setInterval(() => {
    cam.hidden = !kamar() || !!($('#creator') || $('#tutCard') || $('#storyOverlay') || $('#stylePanel')) || !$('#modal').hidden;
    if (!kamar() && Room3D.flying()) setFly(false);
  }, 500);

  /* ----- Geser barang (kulkas, tanaman, rak server, gitar, kucing) ----- */
  window.openMove = key => {
    if ($('#moveBar')) $('#moveBar').remove();
    const d = document.createElement('div'); d.id = 'moveBar';
    d.innerHTML = `<b>Geser barang</b>${[['l', 'arrow-left'], ['u', 'arrow-up'], ['d', 'arrow-down'], ['r', 'arrow-right']].map(([k, i]) => `<button data-m="${k}" aria-label="${k}"><i class="fa-solid fa-${i}"></i></button>`).join('')}<button data-m="t" aria-label="Putar"><i class="fa-solid fa-rotate"></i></button><button data-m="0">Reset</button><button class="pri" data-m="ok">Selesai</button>`;
    document.body.append(d);
    $('#modal').hidden = true;
    d.querySelectorAll('[data-m]').forEach(b => b.onclick = () => {
      const k = b.dataset.m; if (k === 'ok') { save(); return d.remove(); }
      const at = (P.pos ||= {})[key] ||= { x: 0, z: 0, r: 0 };
      if (k === '0') Object.assign(at, { x: 0, z: 0, r: 0 });
      else if (k === 't') at.r = (at.r + 1) % 8;
      else { at.x += k === 'l' ? -.25 : k === 'r' ? .25 : 0; at.z += k === 'u' ? -.25 : k === 'd' ? .25 : 0; }
      Room3D.syncProps(); save();
    });
  };
})();
