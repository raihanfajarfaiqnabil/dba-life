/* Panel mengambang: Kamera dan Asisten AI dibuka dari bilah atas, muncul di tengah, bisa digeser dan ditutup. */
window.Jendelan = (() => {
  function geser(panel, pegangan) {
    pegangan.style.touchAction = 'none'; pegangan.style.cursor = 'move';
    pegangan.onpointerdown = e => {
      if (e.target.closest('button,input')) return;
      const r = panel.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top;
      pegangan.setPointerCapture(e.pointerId);
      pegangan.onpointermove = ev => taruh(panel, ev.clientX - dx, ev.clientY - dy);
      pegangan.onpointerup = pegangan.onpointercancel = () => { pegangan.onpointermove = null; };
    };
  }
  function taruh(panel, x, y) {
    const r = panel.getBoundingClientRect();
    panel.style.left = Math.max(4, Math.min(innerWidth - r.width - 4, x)) + 'px';
    panel.style.top = Math.max(4, Math.min(innerHeight - r.height - 4, y)) + 'px';
    panel.style.right = panel.style.bottom = 'auto'; panel.style.transform = 'none';
  }
  const tengah = panel => { const r = panel.getBoundingClientRect(); taruh(panel, (innerWidth - r.width) / 2, (innerHeight - r.height) / 2); };
  function kamera() {
    const c = document.querySelector('#camTools'); if (!c) return;
    if (c.parentNode !== document.body) document.body.append(c);
    if (!c.querySelector('.kepalaGeser')) {
      const k = document.createElement('div'); k.className = 'kepalaGeser';
      k.innerHTML = '<b><i class="fa-solid fa-grip-lines"></i> Kamera</b><button type="button" aria-label="Tutup"><i class="fa-solid fa-xmark"></i></button>';
      c.prepend(k); k.querySelector('button').onclick = () => c.classList.add('collapsed'); geser(c, k);
    }
    if (!c.classList.toggle('collapsed')) tengah(c);
  }
  function ai() {
    document.querySelector('#aiFab')?.click();
    const p = document.querySelector('#aiHelp'); if (!p) return;
    geser(p, p.firstElementChild); tengah(p);
  }
  return { geser, tengah, kamera, ai };
})();
