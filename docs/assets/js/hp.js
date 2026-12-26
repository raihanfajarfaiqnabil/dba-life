/* HP seperti ponsel sungguhan: nyala, layar kunci, beranda berwallpaper, kamera depan/belakang, galeri, pengaturan. */
window.HP = (() => {
  let menyala = false, depan = false, buka = -1;
  const WALL = { senja: 'linear-gradient(160deg,#1e1b4b,#7c3aed 45%,#fb923c)', laut: 'linear-gradient(170deg,#0c4a6e,#0ea5e9 55%,#fde68a)', hutan: 'linear-gradient(160deg,#052e16,#15803d 55%,#bef264)', gelap: 'linear-gradient(160deg,#020617,#1e293b)', sakura: 'linear-gradient(160deg,#831843,#f472b6 55%,#fbcfe8)' };
  const ambil = () => { try { return JSON.parse(localStorage.getItem('dbsim_foto')) || []; } catch { return []; } };
  const taruh = a => { try { localStorage.setItem('dbsim_foto', JSON.stringify(a)); return true; } catch { return false; } };
  const latar = () => { const w = P.wallpaper || 'senja'; if (w.startsWith('foto:')) { const f = ambil()[+w.slice(5)]; if (f) return `center/cover url(${f})`; } return WALL[w] || WALL.senja; };
  const jam = () => new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

  // dipanggil sekali saat HP pertama dinyalakan: logo sistem, lalu layar kunci
  function nyalakan(shell) {
    if (menyala) return; menyala = true;
    const d = document.createElement('div'); d.className = 'hp-boot'; d.innerHTML = '<div class="hp-logo"><i class="fa-solid fa-database"></i><b>EvermoreOS</b><span></span></div>'; shell.append(d);
    setTimeout(() => {
      d.className = 'hp-kunci'; d.style.background = latar();
      d.innerHTML = `<div class="hp-jam">${jam()}</div><div>${new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' })}</div><button><i class="fa-solid fa-lock-open"></i> Geser ke atas atau ketuk</button>`;
      let y0 = null; const lepas = () => { d.classList.add('naik'); window.beep?.('click'); setTimeout(() => d.remove(), 350); };
      d.querySelector('button').onclick = lepas; d.onpointerdown = e => { y0 = e.clientY; }; d.onpointerup = e => { if (y0 !== null && y0 - e.clientY > 50) lepas(); };
    }, 2200);
  }
  function beranda(body, apps, openApp) {
    const bawaan = [['call', 'Telepon', 'fa-phone', '#22c55e'], ['whatsapp', 'Pesan', 'fa-comment', '#16a34a'], ['camera', 'Kamera', 'fa-camera', '#475569'], ['gallery', 'Galeri', 'fa-images', '#f59e0b'], ['raipee', 'Raipee', 'fa-bag-shopping', '#ee4d2d'], ['raie', 'RAIE', 'fa-wallet', '#0ea5e9'], ['notes', 'Catatan', 'fa-note-sticky', '#eab308'], ['calc', 'Kalkulator', 'fa-calculator', '#334155'], ['music', 'Musik', 'fa-music', '#a855f7'], ['settings', 'Setelan', 'fa-gear', '#64748b'], ['store', 'Play Toko', 'fa-play', '#0d9488']];
    const ada = new Set(bawaan.map(b => b[0]));
    const ikon = (id, n, i, w) => `<button class="hp-app" data-go="${id}"><span style="background:${w}"><i class="${i}"></i></span><b>${esc(n)}</b></button>`;
    body.innerHTML = `<div class="hp-home"><div class="hp-widget"><div class="hp-jam kecil">${jam()}</div><span>Rp${P.money.toLocaleString('id')} · ${esc(P.name || '')}</span></div>
      <div class="hp-grid">${bawaan.map(([id, n, i, w]) => ikon(id, n, 'fa-solid ' + i, w)).join('')}${apps.filter(a => !ada.has(a.id)).map(a => ikon(a.id, a.name, a.icon, a.bg)).join('')}${ikon('sync', 'Laptop', 'fa-solid fa-laptop', '#1d4ed8')}</div></div>`;
    body.querySelectorAll('[data-go]').forEach(b => b.onclick = () => openApp(b.dataset.go));
  }
  function kamera(body) {
    const gambar = () => window.Room3D_foto?.(depan);
    body.innerHTML = `<div class="hp-kamera"><div class="hp-bidik"><img alt="Pratinjau kamera"></div><div class="hp-alat"><button data-k="galeri" aria-label="Galeri"><i class="fa-solid fa-images"></i></button><button data-k="jepret" class="rana" aria-label="Jepret"></button><button data-k="balik" aria-label="Ganti kamera"><i class="fa-solid fa-camera-rotate"></i></button></div><small>${depan ? 'Kamera depan' : 'Kamera belakang'}</small></div>`;
    const img = body.querySelector('img'), segarkan = () => { if (!img.isConnected) return; const f = gambar(); if (f) img.src = f; setTimeout(segarkan, 900); };
    segarkan();
    body.querySelector('[data-k="balik"]').onclick = () => { depan = !depan; kamera(body); };
    body.querySelector('[data-k="galeri"]').onclick = () => window.PhoneApp('gallery');
    body.querySelector('[data-k="jepret"]').onclick = () => {
      const f = gambar(); if (!f) return window.toast?.('Kamera hanya bisa dipakai saat di dunia 3D.', true);
      const a = [f, ...ambil()].slice(0, 12); if (!taruh(a)) taruh(a.slice(0, 6));
      window.beep?.('click'); body.querySelector('.hp-bidik').classList.add('kilat'); setTimeout(() => body.querySelector('.hp-bidik')?.classList.remove('kilat'), 250); window.toast?.('Foto tersimpan di Galeri.');
      window.Raipee?.susun();
    };
  }
  function galeri(body) {
    const a = ambil();
    if (buka >= 0 && a[buka]) {
      body.innerHTML = `<div class="hp-foto"><img src="${a[buka]}" alt="Foto"><div class="row"><button data-g="kembali">Kembali</button><button data-g="wall">Jadikan wallpaper</button><button data-g="hapus">Hapus</button></div></div>`;
      body.querySelector('[data-g="kembali"]').onclick = () => { buka = -1; galeri(body); };
      body.querySelector('[data-g="wall"]').onclick = () => { P.wallpaper = 'foto:' + buka; save(); window.toast?.('Wallpaper diganti.'); };
      body.querySelector('[data-g="hapus"]').onclick = () => { a.splice(buka, 1); taruh(a); buka = -1; galeri(body); window.Raipee?.susun(); };
      return;
    }
    body.innerHTML = a.length ? `<div class="hp-galeri">${a.map((f, i) => `<button data-i="${i}"><img src="${f}" alt="Foto ${i + 1}"></button>`).join('')}</div>` : '<p class="mut" style="text-align:center;margin-top:40px">Belum ada foto. Buka Kamera dan jepret.</p>';
    body.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { buka = +b.dataset.i; galeri(body); });
  }
  function setelan(body) {
    body.innerHTML = `<div class="card"><b><i class="fa-solid fa-image"></i> Wallpaper</b><div class="hp-wall">${Object.entries(WALL).map(([k, v]) => `<button data-w="${k}" style="background:${v}" aria-label="${k}">${P.wallpaper === k ? '✓' : ''}</button>`).join('')}</div><small class="mut">Foto sendiri: buka Galeri, pilih foto, lalu Jadikan wallpaper.</small></div>
      <div class="card"><b><i class="fa-solid fa-volume-high"></i> Suara</b><label class="row"><input type="checkbox" style="width:auto" data-mute ${P.mute ? '' : 'checked'}> <span>Suara aktif</span></label></div>
      <div class="card"><b>Tentang</b><div class="mut">EvermoreOS · HP ${esc(P.name || 'kamu')}</div><button data-mati><i class="fa-solid fa-power-off"></i> Nyalakan ulang</button></div>`;
    body.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { P.wallpaper = b.dataset.w; save(); setelan(body); });
    body.querySelector('[data-mute]').onchange = e => { P.mute = !e.target.checked; save(); };
    body.querySelector('[data-mati]').onclick = () => { menyala = false; window.PhoneApp('home'); };
  }
  return { nyalakan, beranda, kamera, galeri, setelan, latar, foto: i => ambil()[i], jumlahFoto: () => ambil().length };
})();
