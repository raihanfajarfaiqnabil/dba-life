/* Tas: benda yang kamu bawa, dipakai di mana saja dengan animasi memegangnya. */
window.Tas = (() => {
  const ISI = { eat: ['Roti', 'fa-bread-slice', () => { P.hunger = Math.min(100, P.hunger + 20); }], water: ['Air minum', 'fa-glass-water', () => { P.energy = Math.min(100, P.energy + 5); P.focus = Math.min(100, P.focus + 5); }], coffee: ['Kopi', 'fa-mug-hot', () => { P.energy = Math.min(100, P.energy + 15); }] };
  let btn, panel = null;
  const tas = () => P.tas ||= { eat: 2, water: 3, coffee: 2 };
  const tutup = () => { panel?.remove(); panel = null; };
  function buka() {
    if (panel) return tutup();
    window.Bareng?.tutup(); window.Tivi?.tutup();
    panel = document.createElement('div'); panel.id = 'barengPanel';
    panel.innerHTML = `<div class="kepala"><b><i class="fa-solid fa-bag-shopping"></i> Tasmu</b><button data-x aria-label="Tutup"><i class="fa-solid fa-xmark"></i></button></div>
      <div class="pilihan">${Object.entries(ISI).map(([k, [n, i]]) => `<button data-k="${k}" ${tas()[k] ? '' : 'disabled'}><i class="fa-solid ${i}"></i> ${n} × ${tas()[k]}</button>`).join('')}<button data-isi><i class="fa-solid fa-rotate"></i> Ambil dari meja camilan</button></div>`;
    document.body.append(panel);
    panel.querySelector('[data-x]').onclick = tutup;
    panel.querySelector('[data-isi]').onclick = () => { tutup(); Room3D.jalanKe('snack', () => { for (const k in ISI) tas()[k] = Math.min(5, tas()[k] + 1); save(); window.Suara?.baik(); window.toast?.('Masuk tas: roti, air, dan kopi.'); }); };
    panel.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { const k = b.dataset.k; if (!tas()[k]) return; tas()[k]--; ISI[k][2](); save(); hud(); tutup(); Room3D.pakai(k); window.Suara?.seruput(); });
  }
  addEventListener('DOMContentLoaded', () => {
    btn = Object.assign(document.createElement('button'), { id: 'tasBtn', innerHTML: '<i class="fa-solid fa-bag-shopping"></i>', hidden: true }); btn.setAttribute('aria-label', 'Tas'); btn.onclick = buka; document.body.append(btn);
    setInterval(() => { btn.hidden = !Room3D.isActive() || !!document.querySelector('#storyOverlay,#creator,#lobby,#tutCard,#remot') || document.querySelector('#os').style.display === 'block'; }, 400);
  });
  return { buka };
})();
