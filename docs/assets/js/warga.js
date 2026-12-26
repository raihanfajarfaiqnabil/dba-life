/* ---------- Umur, lemari karakter, warga bersifat, dan pacar (khusus dewasa) ---------- */
window.Warga = (() => {
  const age = () => P.age || (typeof P.birthYear === 'number' ? new Date().getFullYear() - P.birthYear : 0);
  const adult = () => age() >= 18;   // umur belum diisi dianggap belum dewasa
  const seragam = (outfit, extra) => ({ outfit, ...extra });
  // umur setiap warga tetap; hanya yang dewasa bisa didekati
  const R = [
    { id: 'w_putri', name: 'Putri', age: 16, who: 'Siswi SMA', g: 'f', look: 'f1', style: seragam('sma', { body: { h: .93 } }), sifat: 'ceria', x: -9, z: 2.2 },
    { id: 'w_bagas', name: 'Bagas', age: 17, who: 'Siswa SMK', g: 'm', look: 'm2', style: seragam('smk', { body: { h: .95 } }), sifat: 'jahil', x: -7.4, z: 3.4 },
    { id: 'w_aulia', name: 'Aulia', age: 20, who: 'Mahasiswi Informatika', g: 'f', look: 'f4', style: { outfit: 'almabiru', hijab: 'segiempat', hijabColor: '#f4f1ea' }, sifat: 'baik', x: -3.6, z: 4.6 },
    { id: 'w_fajar', name: 'Fajar', age: 21, who: 'Mahasiswa Sistem Informasi', g: 'm', look: 'm1', style: { outfit: 'almakun', acc: ['kacamata'] }, sifat: 'cuek', x: 3.4, z: 4.8 },
    { id: 'w_dinda', name: 'Dinda', age: 23, who: 'Barista', g: 'f', look: 'f5', style: { outfit: 'kue', skirt: 'panjang' }, sifat: 'ceria', x: -12, z: 1.4 },
    { id: 'w_yoga', name: 'Yoga', age: 24, who: 'Desainer (anak skena)', g: 'm', look: 'm2', style: { outfit: 'skena', acc: ['kalung', 'topi'] }, sifat: 'jahil', x: -2.2, z: 5.6 },
    { id: 'w_fafa', name: 'Fafa', age: 22, who: 'Mahasiswi Sistem Informasi', g: 'f', look: 'fafa', style: Wardrobe.PRESETS.fafa, sifat: 'baik', x: -1.6, z: 4.4 },
    { id: 'w_fuli', name: 'Fuli', age: 23, who: 'UI designer', g: 'f', look: 'fuli', style: Wardrobe.PRESETS.fuli, sifat: 'ceria', x: 1.8, z: 4.5 },
    { id: 'w_feye', name: 'Feye', age: 22, who: 'Mahasiswi Sastra, suka membaca', g: 'f', look: 'feye', style: Wardrobe.PRESETS.feye, sifat: 'pemalu', x: 3.0, z: 2.6 }
  ];
  const SIFAT = {
    ceria:   { sapa: ['Haii! Hari ini seru banget, ya!', 'Eh ada kamu! Udah jajan belum?'], obrol: ['Tadi aku lihat kucing tidur di atas motor, gemes!', 'Nanti sore ada pasar malam, ramai pasti.'], jahil: 'Ih, iseng! Hahaha, awas aku balas.' },
    jahil:   { sapa: ['Sst... sandalmu ketinggalan. Bercanda!', 'Yo! Muka serius amat, lagi debugging?'], obrol: ['Aku pernah ganti wallpaper lab jadi foto Pak Guru. Jangan bilang-bilang.', 'DELETE tanpa WHERE itu jahil level dewa.'], jahil: 'Wah ngajak adu jahil? Boleh!' },
    pemalu:  { sapa: ['Eh... halo.', 'M-maaf, aku lagi baca.'], obrol: ['Aku suka pelajaran basis data... sedikit.', 'Kalau boleh, ajari aku JOIN, ya...'], jahil: 'Jangan gitu... aku malu.' },
    penurut: { sapa: ['Siap! Ada yang bisa dibantu?', 'Halo! Mau aku temani?'], obrol: ['Kata Ibu, tugas dikerjakan dulu baru main.', 'Kalau kamu minta tolong, aku ikut saja.'], jahil: 'Iya deh, terserah kamu... hehe.' },
    baik:    { sapa: ['Halo, semoga harimu lancar.', 'Sudah makan? Jangan telat, ya.'], obrol: ['Kalau capek ngoding, istirahat sebentar tidak apa-apa.', 'Aku bisa bantu cek query kamu.'], jahil: 'Hehe, kamu ada-ada saja.' },
    cuek:    { sapa: ['Hm. Halo.', 'Ya?'], obrol: ['Biasa aja sih.', 'Indeks dulu sebelum mengeluh lambat.'], jahil: 'Serius nih?' },
    pemarah: { sapa: ['Ada perlu apa?', 'Jangan lama-lama, ya.'], obrol: ['Parkir sembarangan itu bikin kesal!', 'Orang yang tidak backup itu... hih.'], jahil: 'HEI! Tidak sopan! Aku ngambek.' }
  };
  const get = id => R.find(w => w.id === id || w.name === id);
  const mem = id => (P.warga ||= {})[id] ||= { aff: 0, marah: 0 };
  const myStyle = () => adult() || !P.age ? P.style || {} : { ...P.style, atas: P.style?.atas === 'crop' ? '' : P.style?.atas, body: { h: P.style?.body?.h || 1 } };
  const dateable = w => adult() && w.age >= 18 && w.age < 40 && w.g !== (P.gender || 'm');
  const lookOf = name => { const w = get(name); return w && { id: w.look, style: () => w.style }; };
  const hearts = (n = 7, icon = 'fa-heart', color = '#fb7185') => {
    for (let i = 0; i < n; i++) {
      const h = document.createElement('i'); h.className = `fa-solid ${icon} floaty`;
      h.style.cssText = `left:${42 + Math.random() * 16}%;color:${color};animation-delay:${i * .12}s`;
      document.body.append(h); setTimeout(() => h.remove(), 2600);
    }
  };

  /* Kartu warga: pilihan sikap, suasana hati, dan ingatan */
  let card = null;
  const close = () => { card?.remove(); card = null; };
  const speak = t => { if (!P.mute && 'speechSynthesis' in window) { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'id-ID'; u.volume = P.vol?.voice ?? .9; speechSynthesis.speak(u); } };
  function talk(id, first) {
    const w = get(id); if (!w) return;
    close();
    const m = mem(w.id), s = SIFAT[w.sifat], pacar = P.pacar === w.id && dateable(w);
    const pick = a => a[Math.floor(Math.random() * a.length)];
    const acts = [['sapa', 'fa-hand', 'Sapa'], ['obrol', 'fa-comments', 'Ngobrol'], ['puji', 'fa-thumbs-up', 'Puji'], ['jahil', 'fa-face-grin-tongue', 'Jahili']];
    if (w.age < 18) acts.push(['belajar', 'fa-book', 'Ajak belajar']);
    if (dateable(w) && !pacar) acts.push(['tembak', 'fa-heart', 'Ajak pacaran']);
    if (pacar) acts.push(['datang', 'fa-door-open', 'Ajak ke rumah'], ['peluk', 'fa-people-pulling', 'Peluk'], ['kecup', 'fa-kiss-wink-heart', 'Cium'], ['putus', 'fa-heart-crack', 'Putus']);
    card = document.createElement('div'); card.id = 'wargaCard';
    if (window.Studio?.isOpen()) card.className = 'studio';
    card.innerHTML = `<div class="row"><b style="flex:1">${esc(w.name)}${pacar ? ' <i class="fa-solid fa-heart" style="color:#fb7185"></i>' : ''}</b><button data-x aria-label="Tutup"><i class="fa-solid fa-xmark"></i></button></div>
      <small>${esc(w.who)} · ${w.age} th · ${w.sifat} · akrab ${m.aff}</small><p aria-live="polite"></p>
      <div class="wacts">${Date.now() < m.marah ? '<button data-a="maaf"><i class="fa-solid fa-hands-praying"></i> Minta maaf</button>' : acts.map(a => `<button data-a="${a[0]}"><i class="fa-solid ${a[1]}"></i> ${a[2]}</button>`).join('')}</div>`;
    document.body.append(card);
    const out = card.querySelector('p'), say2 = t => { out.textContent = t; speak(t); };
    card.querySelector('[data-x]').onclick = close;
    say2(first || (Date.now() < m.marah ? 'Hmph. Aku lagi ngambek.' : pick(s.sapa)));
    card.querySelectorAll('[data-a]').forEach(b => b.onclick = () => {
      const a = b.dataset.a; beep('click');
      if (a === 'sapa' || a === 'obrol') { m.aff = Math.min(100, m.aff + (a === 'obrol' ? 2 : 1)); talk(w.id, pick(s[a])); }
      else if (a === 'puji') { m.aff = Math.min(100, m.aff + 3); talk(w.id, w.sifat === 'cuek' ? 'Oh. Makasih.' : w.sifat === 'pemalu' ? 'Ah... m-makasih.' : 'Wah, makasih! Kamu juga keren.'); }
      else if (a === 'belajar') { m.aff = Math.min(100, m.aff + 2); P.xp += 5; talk(w.id, 'Ayo! SELECT itu untuk mengambil data, WHERE untuk menyaring. Gitu kan?'); }
      else if (a === 'jahil') {
        const angry = w.sifat === 'pemarah' || (w.sifat === 'cuek' && Math.random() < .5);
        if (angry) { m.marah = Date.now() + 90000; m.aff = Math.max(0, m.aff - 5); beep('err'); } else m.aff = Math.min(100, m.aff + (w.sifat === 'jahil' ? 2 : 0));
        talk(w.id, s.jahil);
      }
      else if (a === 'maaf') { if (Math.random() < (w.sifat === 'pemarah' ? .55 : .85)) { m.marah = 0; talk(w.id, 'Ya sudah, aku maafkan. Jangan diulangi.'); } else say2('Belum mau. Coba lagi nanti.'); }
      else if (a === 'tembak') {
        if (!dateable(w)) return;
        if (P.pacar) say2('Kamu kan sudah punya pacar. Setia, dong.');
        else if (m.aff < 8) say2('Kita kenalan dulu, ya. Sering-sering ngobrol.');
        else { P.pacar = w.id; hearts(14); beep('ok'); talk(w.id, 'Iya... aku mau jadi pacar kamu.'); }
      }
      else if (a === 'putus') { P.pacar = null; m.aff = 3; talk(w.id, 'Baiklah. Semoga kamu bahagia.'); }
      else if (dateable(w) && pacar) romance(w, a);
      save();
    });
  }
  function romance(w, a) {
    if (!dateable(w) || P.pacar !== w.id) return;
    close();
    if (typeof World3D !== 'undefined' && World3D.isActive()) World3D.exit();
    if ($('#os').style.display === 'block') showOS(false);
    if (a !== 'datang') return setTimeout(() => Kasih.aksi(a), 500);
    P.ajak = true; save();
    setTimeout(() => Room3D.guest(w, 'ngobrol', () => Kasih.ucap(w, 'datang')), 500);
  }

  /* Daftar kenalan */
  function openPeople() {
    if (!P.age && window.Creator) { $('#modal').hidden = true; return Creator.open(openPeople); }
    const m = $('#modal'), list = R.filter(w => adult() ? true : w.age < 25);
    let filter = 'semua';
    const draw = () => {
      const shown = list.filter(w => filter === 'semua' || (filter === 'hijab' ? w.style.hijab || w.look === 'f3' : filter === 'kuliah' ? /Mahasisw/.test(w.who) : filter === 'sekolah' ? w.age < 18 : filter === 'jodoh' ? dateable(w) : true));
      m.innerHTML = `<div class="mbox" style="max-width:560px"><div class="row"><b style="flex:1"><i class="fa-solid fa-users"></i> Warga & teman${adult() ? ' · cari pacar (18+)' : ''}</b><button data-x aria-label="Tutup"><i class="fa-solid fa-xmark"></i></button></div>
        <div class="row">${[['semua', 'Semua'], ['kuliah', 'Mahasiswa/i'], ['sekolah', 'SMA/SMK'], ['hijab', 'Berhijab'], ...(adult() ? [['jodoh', 'Bisa dipacari']] : [])].map(([k, n]) => `<button data-f="${k}" class="${filter === k ? 'pri' : ''}">${n}</button>`).join('')}</div>
        ${P.pacar && get(P.pacar) && dateable(get(P.pacar)) ? `<div class="row"><span style="flex:1"><i class="fa-solid fa-heart" style="color:#fb7185"></i> Pacarmu: <b>${esc(get(P.pacar).name)}</b></span><button data-putus><i class="fa-solid fa-heart-crack"></i> Putuskan</button></div>` : ''}
        <div class="npc-grid">${shown.map(w => `<button class="card npc-card" data-w="${w.id}"><img src="assets/chars/thumb_${w.look}.jpg" alt="" style="width:54px;height:72px;object-fit:cover;border-radius:8px"><b>${w.name}${P.pacar === w.id && dateable(w) ? ' <i class="fa-solid fa-heart" style="color:#fb7185"></i>' : ''}</b><div class="mut" style="font-size:11px">${w.who} · ${w.sifat}</div></button>`).join('')}</div></div>`;
      m.hidden = false;
      m.querySelector('[data-x]').onclick = () => m.hidden = true;
      m.querySelector('[data-putus]')?.addEventListener('click', () => { const w = get(P.pacar); if (w) mem(w.id).aff = 3; P.pacar = null; save(); toast('Kalian sudah putus.'); draw(); });
      m.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { filter = b.dataset.f; draw(); });
      m.querySelectorAll('[data-w]').forEach(b => b.onclick = () => {
        m.hidden = true; talk(b.dataset.w);
        const w = get(b.dataset.w), c = document.getElementById('wargaCard');
        if (w && c && window.Studio) { c.classList.add('studio'); Studio.set(w.look, () => w.style); }
      });
    };
    draw();
  }

  /* Panel baju & badan */
  // untukKakak: panel yang sama dipakai mengatur baju Kakak
  function openStyle(onClose, untukKakak) {
    if ($('#stylePanel')) return;
    if (!untukKakak && window.Anime?.has(P.look)) { toast('Karakter anime punya busana sendiri. Pilih wajah realistis untuk ganti baju.'); onClose?.(); return; }
    const W = Wardrobe, d = document.createElement('div'); d.id = 'stylePanel';
    const lookKk = untukKakak && window.Kakak.pilih().look, st = untukKakak ? (P.gayaKakakSet ||= {}) : (P.style ||= {});
    const kini = () => untukKakak ? { ...W.PRESETS[lookKk], ...st } : st;
    const lk = untukKakak ? lookKk : (P.look || (P.gender === 'm' ? 'm1' : 'f4')), isF = !/^m\d|^marka$/.test(lk) || lk === 'mei';
    const bolehCrop = adult() && isF;
    const pilihan = (key, list) => `<div class="chips">${list.map(([k, n]) => `<button data-k="${key}" data-v="${k}">${n}</button>`).join('')}</div>`;
    const bebas = key => `<label class="bebas">Warna bebas <input type="color" data-warna="${key}" value="${st[key] || '#7786b8'}"></label>`;
    const swatch = (key, list) => `<div class="swatches"><button data-k="${key}" data-v="" title="Sesuai outfit"><i class="fa-solid fa-rotate-left"></i></button>${list.map(c => `<button data-k="${key}" data-v="${c}" style="background:${c}" aria-label="${c}"></button>`).join('')}</div>`;
    const groups = {}; for (const [k, o] of Object.entries(W.OUTFITS)) (groups[o[1]] ||= []).push([k, o[0]]);
    d.innerHTML = `<div class="row"><b style="flex:1"><i class="fa-solid fa-shirt"></i> ${untukKakak ? 'Baju ' + window.Kakak.pilih().nama : 'Baju & badan'}</b><button data-reset>Bawaan</button><button class="pri" data-x>Selesai</button></div>
      ${Object.entries(groups).map(([g, l], i) => `<details ${i < 2 ? 'open' : ''}><summary>${g}</summary><div class="chips">${l.map(([k, n]) => `<button data-k="outfit" data-v="${k}">${n}</button>`).join('')}</div></details>`).join('')}
      <details open><summary>Atasan</summary><small>Model</small>${pilihan('atas', [['', 'Lengan panjang'], ['pendek', 'Lengan pendek'], ...(bolehCrop ? [['crop', 'Crop top']] : [])])}<small>Warna</small>${swatch('top', W.PALET)}${bebas('top')}<small>Motif</small>${pilihan('motifTop', W.MOTIF)}</details>
      <details open><summary>Bawahan</summary><small>Panjang celana</small>${pilihan('bawah', W.BAWAH)}${isF ? `<small>Rok</small>${pilihan('skirt', W.ROK)}<small>Potongan celana</small>${pilihan('pants', [['', 'Pas badan'], ['lebar', 'Kulot lebar']])}` : ''}<small>Warna</small>${swatch('bottom', W.PALET)}${bebas('bottom')}<small>Motif</small>${pilihan('motifBottom', W.MOTIF)}</details>
      <details><summary>Sepatu & kaos kaki</summary><small>Sepatu</small>${swatch('shoes', W.SHOES)}<small>Kaos kaki</small>${swatch('sock', W.SOCKS)}</details>
      ${isF ? `<details><summary>Hijab / jilbab</summary><div class="chips">${W.HIJAB.map(([k, n]) => `<button data-k="hijab" data-v="${k}">${n}</button>`).join('')}</div>${swatch('hijabColor', W.HIJAB_COLORS)}${[['maju', 'Hijab mundur ↔ maju'], ['atas', 'Garis dahi turun ↔ naik'], ['lebar', 'Bukaan wajah sempit ↔ lebar'], ['panjang', 'Kain pendek ↔ panjang']].map(([k, n]) => `<label>${n}<input type="range" data-hj="${k}" min="-1" max="1" step="0.1" value="${st.hj?.[k] || 0}"></label>`).join('')}</details>` : ''}
      <details><summary>Posisi kacamata</summary><label>Turun ↔ naik<input type="range" data-km min="-1" max="1" step="0.1" value="${st.kmY || 0}"></label></details>
      <details><summary>Wajah</summary>${Rias.FACE.map(([k, n]) => `<label>${n}<input type="range" data-face="${k}" min="-1" max="1" step="0.1" value="${st.face?.[k] || 0}"></label>`).join('')}</details>
      <details><summary>Make up, jenggot & tato</summary><small>Lipstik</small>${swatch('lip', Rias.LIPS.slice(1))}${Object.entries(Rias.PICK).map(([key, l]) => `<div class="chips">${l.map(([k, n]) => `<button data-k="${key}" data-v="${k}">${n}</button>`).join('')}</div>`).join('')}</details>
      <details><summary>Warna rambut</summary>${swatch('rambut', Rias.HAIR.slice(1))}</details>
      ${isF ? `<details><summary>Model baju</summary><div class="chips"><button data-k="lengan" data-v="">Lengan biasa</button><button data-k="lengan" data-v="lonceng">Lengan lonceng</button></div><div class="chips"><button data-k="tunik" data-v="">Atasan biasa</button><button data-k="tunik" data-v="1">Tunik panjang</button></div></details>` : ''}
      <details><summary>Aksesori</summary><div class="chips">${W.ACC.map(([k, n]) => `<button data-acc="${k}">${n}</button>`).join('')}</div></details>
      <details><summary>Warna kulit</summary><div class="chips">${W.SKINS.map(([k, n]) => `<button data-k="skin" data-v="${k}">${n}</button>`).join('')}</div></details>
      <details><summary>Bentuk badan</summary>${W.BODY.filter(b => b[0] === 'h' || adult() && !untukKakak).map(([k, n, lo, hi]) => `<label>${n}<input type="range" data-body="${k}" min="${lo}" max="${hi}" step="0.02" value="${st.body?.[k] || 1}"></label>`).join('')}</details>`;
    document.body.append(d);
    const mark = () => {
      const s = kini();
      d.querySelectorAll('[data-k]').forEach(b => b.classList.toggle('on', (String(s[b.dataset.k] || '') || (b.dataset.k === 'outfit' ? 'asli' : b.dataset.k === 'hijab' ? 'none' : '')) === b.dataset.v));
      d.querySelectorAll('[data-acc]').forEach(b => b.classList.toggle('on', !!s.acc?.includes(b.dataset.acc)));
    };
    const show = changed => untukKakak ? window.Studio?.set(lookKk, () => window.Kakak.pilih().style() || {}, changed) : window.Studio?.set(Human.myLook(), () => myStyle(), changed);
    const apply = changed => { if (untukKakak) { const a = Room3D.duo().tutorActor; if (a) W.apply(a, window.Kakak.pilih().style() || {}); } else Room3D.skinPlayer(); save(); mark(); show(changed); };
    d.querySelectorAll('[data-warna]').forEach(i => i.onchange = () => { st[i.dataset.warna] = i.value; apply(i.dataset.warna); });
    d.querySelector('[data-reset]').onclick = () => { for (const k of Object.keys(st)) if (untukKakak || k !== 'body') delete st[k]; if (untukKakak) P.bajuKakak = ''; apply('outfit'); };
    d.querySelectorAll('[data-k]').forEach(b => b.onclick = () => {
      st[b.dataset.k] = b.dataset.v;
      if (b.dataset.k === 'outfit') { st.top = st.bottom = st.shoes = st.sock = st.atas = st.bawah = st.skirt = st.motifTop = st.motifBottom = ''; st.soft = st.tunik = st.sport = 0; if (untukKakak) { P.bajuKakak = ''; st.pants = ''; st.lengan = ''; } }
      if (b.dataset.k === 'atas') { st.tunik = 0; st.lengan = ''; st.sport = 0; }
      if (b.dataset.k === 'bawah') { st.skirt = ''; st.pants = ''; st.sport = 0; }
      if (b.dataset.k === 'skirt') { st.pants = ''; st.bawah = ''; st.sport = 0; }
      if (b.dataset.k === 'pants' && b.dataset.v) { st.skirt = ''; st.bawah = ''; }
      apply(b.dataset.k); typeof QuestSys !== 'undefined' && QuestSys.complete('q8_style');
    });
    d.querySelectorAll('[data-acc]').forEach(b => b.onclick = () => { const a = st.acc ||= [...(kini().acc || [])], i = a.indexOf(b.dataset.acc); i < 0 ? a.push(b.dataset.acc) : a.splice(i, 1); apply('acc'); });
    d.querySelectorAll('[data-hj]').forEach(r => r.onchange = () => { (st.hj ||= {})[r.dataset.hj] = +r.value; apply('acc hijab'); });
    d.querySelector('[data-km]').onchange = e => { st.kmY = +e.target.value; apply('acc'); };
    d.querySelectorAll('[data-face]').forEach(r => r.onchange = () => { (st.face ||= {})[r.dataset.face] = +r.value; apply('acc'); });
    d.querySelectorAll('[data-body]').forEach(r => r.oninput = () => { (st.body ||= {})[r.dataset.body] = +r.value; apply('body'); });
    d.querySelector('[data-x]').onclick = () => { d.remove(); if (onClose) onClose(); else Room3D.unfocus(); };
    if (untukKakak) Room3D.kakakKe?.(.6, .4);
    mark();
    Room3D.stage?.(); if (!untukKakak) Room3D.focus('me', 9999);
    show();
  }

  return { R, age, adult, get, talk, openPeople, openStyle, myStyle, lookOf, dateable, hearts, has: id => !!R.find(w => w.id === id) };
})();
