/* Mode laptop: hanya tampilan laptop. Tombol tutup muncul saat diketuk dua kali; ada menu daya. */
(() => {
  const os = () => document.querySelector('#os'), buka = () => os()?.style.display === 'block';
  let tombol, timer, dulu = false, ketuk = 0;
  const tampil = () => { tombol.classList.add('muncul'); clearTimeout(timer); timer = setTimeout(() => tombol.classList.remove('muncul'), 4000); };
  const lapis = (kelas, isi) => { document.querySelector('#dayaLapis')?.remove(); const d = document.createElement('div'); d.id = 'dayaLapis'; d.className = kelas; d.innerHTML = isi; document.body.append(d); return d; };
  const bersihkan = () => document.querySelectorAll('#os .win [data-w=x]').forEach(b => b.click());
  const AKSI = {
    kunci() { const j = () => new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }); const d = lapis('kunci', `<b>${j()}</b><span>${esc(P.name)}</span><small>Ketuk untuk membuka</small>`); d.onclick = () => d.remove(); },
    tidurkan() { const d = lapis('mati', '<small>Laptop tidur. Ketuk untuk membangunkan.</small>'); d.onclick = () => d.remove(); },
    ulang() { bersihkan(); lapis('mati', '<i class="fa-solid fa-circle-notch fa-spin"></i><span>Memulai ulang...</span>'); setTimeout(() => { document.querySelector('#dayaLapis')?.remove(); window.beep?.('ok'); }, 2600); },
    matikan() { bersihkan(); lapis('mati', '<i class="fa-solid fa-circle-notch fa-spin"></i><span>Mematikan laptop...</span>'); setTimeout(() => { document.querySelector('#dayaLapis')?.remove(); P.offDuty = true; P.laptopMati = true; save(); showOS(false); window.toast?.('Laptop dimatikan. Selamat beristirahat.'); }, 2200); }
  };
  function menuDaya() {
    const lama = document.querySelector('#menuDaya'); if (lama) return lama.remove();
    const m = document.createElement('div'); m.id = 'menuDaya';
    m.innerHTML = [['kunci', 'fa-lock', 'Kunci layar'], ['tidurkan', 'fa-moon', 'Tidurkan'], ['ulang', 'fa-rotate', 'Mulai ulang'], ['matikan', 'fa-power-off', 'Matikan']].map(([k, i, t]) => `<button data-k="${k}"><i class="fa-solid ${i}"></i> ${t}</button>`).join('');
    document.body.append(m); m.querySelectorAll('button').forEach(b => b.onclick = () => { m.remove(); AKSI[b.dataset.k](); });
  }
  addEventListener('DOMContentLoaded', () => {
    tombol = Object.assign(document.createElement('button'), { id: 'tutupLaptop', innerHTML: '<i class="fa-solid fa-xmark"></i> Tutup laptop' });
    tombol.onclick = () => { tombol.classList.remove('muncul'); showOS(false); }; document.body.append(tombol);
    addEventListener('dblclick', () => { if (buka()) tampil(); }, true);
    addEventListener('pointerup', e => { if (!buka() || e.pointerType === 'mouse') return; const n = Date.now(); if (n - ketuk < 420) tampil(); ketuk = n; }, true);
    document.addEventListener('click', e => { if (e.target.closest('#daya')) menuDaya(); else if (!e.target.closest('#menuDaya')) document.querySelector('#menuDaya')?.remove(); });
    const cek = () => {
      const on = buka(); document.body.classList.toggle('laptop', on);
      if (on && !dulu) { tampil(); window.Film?.mati(); window.Perintah?.tutup(); window.Bareng?.tutup(); window.Tivi?.tutup(); if (P.laptopMati) { P.laptopMati = false; lapis('mati', '<i class="fa-solid fa-circle-notch fa-spin"></i><span>Menyalakan...</span>'); setTimeout(() => document.querySelector('#dayaLapis')?.remove(), 1800); } window.toast?.('Ketuk dua kali untuk memunculkan tombol tutup laptop.'); }
      if (!on) { tombol.classList.remove('muncul'); document.querySelector('#menuDaya')?.remove(); document.querySelector('#dayaLapis')?.remove(); }
      dulu = on;
    };
    new MutationObserver(cek).observe(os(), { attributes: true, attributeFilter: ['style'] }); cek();
  });
})();
