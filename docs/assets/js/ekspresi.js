/* Ekspresi, gerakan tangan, emoji, dan lompat: untukmu, untuk Kakak, atau berdua. */
window.Ekspresi = (() => {
  const GERAK = [['lambai', 'Lambaikan tangan', '👋'], ['joget', 'Joget', '💃'], ['regang', 'Peregangan', '🙆'], ['tepuk', 'Tepuk tangan', '👏'], ['hormat', 'Hormat', '🫡'], ['hore', 'Hore!', '🙌'], ['hati', 'Bentuk hati', '🫶'], ['jempol', 'Jempol', '👍'], ['tunjuk', 'Tunjuk', '👉'],
    ['peace', 'Peace', '✌️'], ['pikir', 'Mikir', '🤔'], ['silang', 'Silang tangan', '😤'], ['pinggang', 'Tangan di pinggang', '😎'], ['mohon', 'Mohon', '🙏'], ['angkat', 'Angkat bahu', '🤷'], ['kuat', 'Pamer otot', '💪'], ['tepokjidat', 'Tepok jidat', '🤦'], ['dada', 'Tangan di dada', '🥹'], ['terbang', 'Pesawat terbang', '✈️'], ['dab', 'Dab', '🕺']];
  const WAJAH = [['senyum', 'Senyum', '😊'], ['tawa', 'Ketawa', '😂'], ['kedip', 'Kedip', '😉'], ['malu', 'Malu', '☺️'], ['kaget', 'Kaget', '😮'], ['sedih', 'Sedih', '😢'], ['marah', 'Cemberut', '😠'], ['bingung', 'Bingung', '😕'], ['ngantuk', 'Ngantuk', '😴']];
  const EMOJI = ['❤️', '🔥', '✨', '🎉', '😂', '🥰', '😭', '🤯', '😴', '🍜', '☕', '💻', '🐄', '🌸', '⭐', '💯'];
  const nama = () => window.Kakak?.pilih().nama || 'Kak Dini';
  let panel = null, sasaran = 'aku';
  const aktor = () => { const d = Room3D.duo(); return sasaran === 'aku' ? [d.actor] : sasaran === 'kakak' ? [d.tutorActor] : [d.actor, d.tutorActor]; };

  function gerak(id, ikon) {
    const lama = { lambai: 'wave', joget: 'dance', regang: 'stretch' }[id];
    if (sasaran !== 'kakak') { if (lama) Room3D.setState(lama); else Room3D.gaya(id, 4); }
    if (sasaran !== 'aku') { Room3D.gayaKakak(id === 'lambai' ? 'hore' : id === 'joget' ? 'tepuk' : id === 'regang' ? 'terbang' : id, 5); }
    aktor().forEach(a => a?.emoji?.(ikon));
  }
  function wajah(id, ikon) { aktor().forEach(a => { a?.emote(id, 4); a?.emoji?.(ikon); }); }
  function lompat() {
    if (Room3D.berdiri()) return;
    const d = Room3D.duo(); d.actor?.lompat?.(); window.beep?.('click');
  }
  const tutup = () => { panel?.remove(); panel = null; };
  function gambar() {
    const t = (daftar, attr) => daftar.map(([k, n, i]) => `<button data-${attr}="${k}" data-e="${i}">${i} ${n}</button>`).join('');
    panel.innerHTML = `<div class="kepala"><b><i class="fa-solid fa-face-smile"></i> Ekspresi dan gerakan</b><button data-x aria-label="Tutup"><i class="fa-solid fa-xmark"></i></button></div>
      <div class="pilihan tiga">${[['aku', 'Aku'], ['kakak', nama()], ['duo', 'Berdua']].map(([k, n]) => `<button data-s="${k}" class="${k === sasaran ? 'pri' : ''}">${esc(n)}</button>`).join('')}</div>
      <p>Gerakan</p><div class="pilihan">${t(GERAK, 'g')}</div>
      <p>Wajah</p><div class="pilihan">${t(WAJAH, 'w')}</div>
      <p>Emoji di atas kepala</p><div class="pilihan emoji">${EMOJI.map(e => `<button data-m="${e}">${e}</button>`).join('')}</div>
      <p>Lainnya</p><div class="pilihan"><button data-lompat><i class="fa-solid fa-arrow-up"></i> Lompat / bangun (Spasi)</button><button data-jongkok><i class="fa-solid fa-person-praying"></i> Jongkok (Z)</button></div>`;
    panel.querySelector('[data-x]').onclick = tutup;
    panel.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { sasaran = b.dataset.s; gambar(); });
    // panel ditutup dulu supaya gerakannya kelihatan
    panel.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { tutup(); gerak(b.dataset.g, b.dataset.e); });
    panel.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { tutup(); wajah(b.dataset.w, b.dataset.e); });
    panel.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { tutup(); aktor().forEach(a => a?.emoji?.(b.dataset.m)); });
    panel.querySelector('[data-lompat]').onclick = () => { tutup(); lompat(); };
    panel.querySelector('[data-jongkok]').onclick = () => { tutup(); Room3D.berdiri(); const a = Room3D.duo().actor; if (a) a.crouch = !a.crouch; };
  }
  function buka() {
    if (panel) return tutup();
    window.Bareng?.tutup(); window.Tivi?.tutup(); window.Musim?.tutup();
    panel = document.createElement('div'); panel.id = 'ekspresiPanel'; panel.className = 'lembar'; document.body.append(panel); gambar();
  }
  addEventListener('keydown', e => {
    if (e.code !== 'Space' || e.repeat || e.ctrlKey || e.metaKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    if (typeof Room3D === 'undefined' || !Room3D.isActive() || document.querySelector('#os')?.style.display === 'block' || document.querySelector('#modal')?.hidden === false || document.querySelector('#creator:not([hidden]),#storyOverlay,#lobby:not([hidden]),#stylePanel')) return;
    e.preventDefault(); document.activeElement?.blur?.(); lompat();
  });
  return { buka, tutup, lompat, gerak: (id, siapa = 'aku') => { sasaran = siapa; const g = GERAK.find(x => x[0] === id); if (g) gerak(id, g[2]); }, wajah: (id, siapa = 'aku') => { sasaran = siapa; const w = WAJAH.find(x => x[0] === id); if (w) wajah(id, w[2]); } };
})();
