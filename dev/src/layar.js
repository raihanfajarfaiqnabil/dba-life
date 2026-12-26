/* Layar penuh ala komputer: bilah atas dan bawah sembunyi, muncul dengan klik dua kali atau sentuh tepi layar.
   Plus pintasan keyboard dan pencarian aplikasi untuk pengguna laptop. */
(() => {
  const desktop = matchMedia('(pointer: fine)').matches;
  const root = document.documentElement, body = document.body;
  const typing = t => t?.closest?.('input,textarea,select,[contenteditable]');
  const full = () => document.fullscreenElement ? document.exitFullscreen?.() : root.requestFullscreen?.({ navigationUI: 'hide' })?.catch(() => {});

  let timer = 0;
  const hideBars = () => body.classList.remove('bar-muncul');
  const showBars = () => { body.classList.add('bar-muncul'); clearTimeout(timer); timer = setTimeout(function cek() {
    if (document.querySelector('#hud:hover,#task:hover,.room-dock:hover')) timer = setTimeout(cek, 1500); else hideBars();
  }, 4500); };
  document.addEventListener('fullscreenchange', () => {
    const on = !!document.fullscreenElement && desktop;
    body.classList.toggle('penuh', on); hideBars();
    if (on) window.toast?.('Layar penuh. Klik dua kali untuk memunculkan bilah atas dan bawah, tekan F untuk keluar.');
    dispatchEvent(new Event('resize'));
  });
  addEventListener('dblclick', e => {
    if (!body.classList.contains('penuh') || typing(e.target) || e.target.closest('button,a,#hud,#task,.room-dock,.win')) return;
    body.classList.contains('bar-muncul') ? hideBars() : showBars();
  });
  addEventListener('mousemove', e => { if (body.classList.contains('penuh') && (e.clientY < 4 || e.clientY > innerHeight - 4)) showBars(); });

  if (desktop && root.requestFullscreen) {
    const b = document.createElement('button'); b.id = 'fsBtn'; b.title = 'Layar penuh (F)';
    b.innerHTML = '<i class="fa-solid fa-expand"></i> <span>Layar penuh</span>';
    b.onclick = () => { full(); b.blur(); }; body.append(b);
  }

  /* Pencarian aplikasi (Ctrl+K atau /) di dalam laptop */
  let cari = null;
  const tutup = () => { cari?.remove(); cari = null; };
  function bukaCari() {
    if (cari) return tutup();
    const list = [...document.querySelectorAll('#desk [data-app]')].map(n => [n.dataset.app, n.textContent.replace(/\d+$/, '').trim()]);
    cari = document.createElement('div'); cari.id = 'cariApp';
    cari.innerHTML = '<div class="kotak"><input placeholder="Cari aplikasi… (Enter untuk membuka)" aria-label="Cari aplikasi"><div class="hasil"></div></div>';
    body.append(cari);
    const inp = cari.querySelector('input'), out = cari.querySelector('.hasil');
    let pilih = 0, cocok = list;
    const gambar = () => {
      out.innerHTML = cocok.map(([, n], i) => `<button data-i="${i}" class="${i === pilih ? 'on' : ''}">${n}</button>`).join('') || '<p>Tidak ada</p>';
      out.querySelectorAll('button').forEach(b => b.onclick = () => buka(+b.dataset.i));
    };
    const buka = i => { const k = cocok[i]?.[0]; tutup(); if (k) launch(k); };
    inp.oninput = () => { cocok = list.filter(([k, n]) => (k + ' ' + n).toLowerCase().includes(inp.value.toLowerCase())); pilih = 0; gambar(); };
    inp.onkeydown = e => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); pilih = (pilih + (e.key === 'ArrowDown' ? 1 : -1) + cocok.length) % (cocok.length || 1); gambar(); }
      else if (e.key === 'Enter') buka(pilih);
      else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); tutup(); }
    };
    cari.onclick = e => { if (e.target === cari) tutup(); };
    gambar(); inp.focus();
  }

  addEventListener('keydown', e => {
    if (window.tunggu?.() || document.querySelector('#storyOverlay')) return;
    const k = e.key.toLowerCase(), laptop = document.querySelector('#os')?.style.display === 'block';
    if (laptop && ((e.ctrlKey || e.metaKey) && k === 'k')) { e.preventDefault(); return bukaCari(); }
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || typing(e.target)) return;
    if (k === 'f') full();
    else if (k === '/' && laptop) { e.preventDefault(); bukaCari(); }
    else if (k === 'l' && !laptop) window.openLaptop?.();
    else if (k === 'h' && typeof PhoneUI !== 'undefined') PhoneUI.toggle();
  });
})();
