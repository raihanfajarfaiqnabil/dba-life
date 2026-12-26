/* TV kamar: dinyalakan dari mana saja, video YouTube tampil pas di layar TV 3D. */
window.Tivi = (() => {
  const SALURAN = [['Lofi Girl', 'CFGLoQIhmow', 'Lo-Fi'], ['SQL untuk pemula', '7S_tz1z_5bA', 'SQL'], ['MySQL Bahasa Indonesia', 'xYBclb-sYQ4', 'MySQL'], ['Database ACID', 'GAe5oB742dw', 'DBA']];
  let video = null, bungkus = null, panel = null;
  const nyala = () => !!P.roomDev?.tv;
  const setNyala = on => { if (nyala() !== on) Room3D.toggle('tv'); save(); };
  const idDari = s => (String(s).match(/(?:v=|youtu\.be\/|shorts\/|embed\/|live\/)([\w-]{11})/) || String(s).match(/^([\w-]{11})$/) || [])[1];
  function putar(id, judul) { video = { id, judul }; setNyala(true); buang(); window.Suara?.klik(); gambarPanel(); }
  let besar = false, tombolKecil = null;
  function buang() { bungkus?.remove(); bungkus = null; kecilkan(); }
  // layar penuh memakai video yang sama, jadi tidak mengulang dan tetap tersambung dengan TV di kamar
  function kecilkan() { besar = false; bungkus?.classList.remove('penuh'); tombolKecil?.remove(); tombolKecil = null; }
  function perbesar() {
    if (!video) { video = { id: SALURAN[0][1], judul: SALURAN[0][0] }; }
    setNyala(true); tutup(); besar = true;
    tombolKecil ||= Object.assign(document.createElement('button'), { id: 'tvKecil', innerHTML: '<i class="fa-solid fa-compress"></i> Kembali ke kamar' });
    tombolKecil.onclick = kecilkan; document.body.append(tombolKecil);
  }
  function nobar() {
    if (!video) video = { id: SALURAN[0][1], judul: SALURAN[0][0] };
    setNyala(true); tutup(); Room3D.rest('watch', 'sofa');
    window.say?.(`${window.Kakak?.pilih().nama || 'Kak Dini'}: Ayo nonton bareng. Aku duduk di sebelahmu.`);
  }
  const tutup = () => { panel?.remove(); panel = null; };
  function gambarPanel() {
    if (!panel) return;
    panel.innerHTML = `<div class="kepala"><b><i class="fa-solid fa-tv"></i> Remote TV · ${nyala() ? esc(video?.judul || 'menyala') : 'mati'}</b><button data-x aria-label="Tutup"><i class="fa-solid fa-xmark"></i></button></div>
      <div class="deret">${SALURAN.map(([j, , p], i) => `<button data-s="${i}" title="${esc(j)}">${p}</button>`).join('')}</div>
      <form class="deret"><input placeholder="Cari di YouTube atau tempel tautan" aria-label="Cari YouTube"><button><i class="fa-solid fa-magnifying-glass"></i> Cari</button></form>
      <div class="hasil"></div>
      <div class="deret"><button data-daya><i class="fa-solid fa-power-off"></i> ${nyala() ? 'Matikan' : 'Nyalakan'}</button><button data-duduk><i class="fa-solid fa-couch"></i> Duduk</button><button data-nobar><i class="fa-solid fa-user-group"></i> Nobar</button><button data-rebah><i class="fa-solid fa-bed"></i> Rebahan</button><button data-penuh><i class="fa-solid fa-expand"></i> Layar penuh</button></div>`;
    const q = s => panel.querySelector(s);
    q('[data-x]').onclick = tutup;
    panel.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { const [j, id] = SALURAN[+b.dataset.s]; putar(id, j); });
    q('form').onsubmit = e => { e.preventDefault(); const id = idDari(q('input').value.trim()); if (id) putar(id, 'Video pilihanmu'); else cari(q('input').value.trim()); };
    gambarHasil();
    q('[data-daya]').onclick = () => { setNyala(!nyala()); if (!nyala()) buang(); window.Suara?.klik(); gambarPanel(); };
    q('[data-duduk]').onclick = () => { setNyala(true); Room3D.rest('watch', 'sofa'); tutup(); };
    q('[data-nobar]').onclick = nobar;
    q('[data-rebah]').onclick = () => { Room3D.rest('lie', 'sofa'); tutup(); };
    q('[data-penuh]').onclick = perbesar;
  }
  let hasil = [], pesan = '';
  function gambarHasil() {
    const el = panel?.querySelector('.hasil'); if (!el) return;
    el.innerHTML = pesan ? `<p>${esc(pesan)}</p>` : hasil.map((h, i) => `<button data-h="${i}"><img src="${esc(h.thumb)}" alt=""><span>${esc(h.title)}<small>${esc(h.channel)} ${esc(h.length)}</small></span></button>`).join('');
    el.querySelectorAll('[data-h]').forEach(b => b.onclick = () => { const h = hasil[+b.dataset.h]; hasil = []; putar(h.id, h.title); });
  }
  async function cari(teks) {
    if (!teks) return;
    pesan = 'Mencari...'; hasil = []; gambarHasil();
    try { const r = await fetch('/api/yt?q=' + encodeURIComponent(teks.slice(0, 120))).then(x => x.json()); hasil = (r.items || []).slice(0, 8).filter(h => /^[\w-]{11}$/.test(h.id)); pesan = hasil.length ? '' : 'Tidak ketemu. Coba kata lain.'; }
    catch { pesan = 'Pencarian belum bisa dipakai. Tempel tautan YouTube saja.'; }
    gambarHasil();
  }
  function remote() {
    if (panel) return tutup();
    setNyala(true); window.Bareng?.tutup();
    panel = document.createElement('div'); panel.id = 'remot'; document.body.append(panel); gambarPanel();
  }
  // petakan kotak 640x360 ke empat sudut layar TV di layar perangkat
  function matriks(p) {
    const w = 640, h = 360, [a, b, c, d] = p;   // kiri atas, kanan atas, kanan bawah, kiri bawah
    const dx1 = b.x - c.x, dx2 = d.x - c.x, dx3 = a.x - b.x + c.x - d.x, dy1 = b.y - c.y, dy2 = d.y - c.y, dy3 = a.y - b.y + c.y - d.y, det = dx1 * dy2 - dx2 * dy1;
    const g = (dx3 * dy2 - dx2 * dy3) / det, k = (dx1 * dy3 - dx3 * dy1) / det;
    return `matrix3d(${(b.x - a.x + g * b.x) / w},${(b.y - a.y + g * b.y) / w},0,${g / w},${(d.x - a.x + k * d.x) / h},${(d.y - a.y + k * d.y) / h},0,${k / h},0,0,1,0,${a.x},${a.y},0,1)`;
  }
  function tick(T, cam, tv, kanvas, orang) {
    const tampil = video && nyala() && tv?.visible && !document.querySelector('#storyOverlay,#creator,#lobby,#studio,#tvView') && (besar || document.querySelector('#os')?.style.display !== 'block' && document.querySelector('#modal')?.hidden !== false);
    if (!tampil) { if (bungkus && (!video || !nyala() || document.querySelector('#tvView'))) buang(); else if (bungkus) bungkus.style.visibility = 'hidden'; return; }
    tv.updateWorldMatrix(true, false); cam.updateMatrixWorld();
    const r = kanvas.getBoundingClientRect(), sudut = [[-.98, 1.25], [.98, 1.25], [.98, .19], [-.98, .19]].map(([x, y]) => new T.Vector3(x, y, .045).applyMatrix4(tv.matrixWorld));
    const depan = tv.worldToLocal(cam.position.clone()).z > .1, titik = sudut.map(v => v.project(cam));
    if (!bungkus) {
      bungkus = document.createElement('div'); bungkus.id = 'tvLayar';
      bungkus.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(video.id)}?autoplay=1&rel=0&playsinline=1&controls=1" title="TV" allow="autoplay; encrypted-media" referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
      document.body.append(bungkus);
    }
    if (besar) { bungkus.classList.add('penuh'); bungkus.style.visibility = 'visible'; bungkus.style.transform = ''; bungkus.style.opacity = 1; return; }
    if (!depan || titik.some(v => v.z > 1)) { bungkus.style.visibility = 'hidden'; return; }
    const layar = titik.map(v => ({ x: r.left + (v.x + 1) / 2 * r.width, y: r.top + (1 - v.y) / 2 * r.height }));
    bungkus.style.visibility = 'visible'; bungkus.style.transform = matriks(layar);
    // kalau ada orang berdiri di depan TV, layar dibuat tembus supaya tidak menimpa badannya
    const jauh = cam.position.distanceTo(tv.position), x0 = Math.min(...layar.map(v => v.x)), x1 = Math.max(...layar.map(v => v.x)), y0 = Math.min(...layar.map(v => v.y)), y1 = Math.max(...layar.map(v => v.y));
    const halang = orang.some(o => { if (!o?.visible || cam.position.distanceTo(o.position) > jauh) return false; const v = o.position.clone().setY(1.2).project(cam), x = r.left + (v.x + 1) / 2 * r.width, y = r.top + (1 - v.y) / 2 * r.height; return x > x0 - 30 && x < x1 + 30 && y > y0 - 60 && y < y1 + 90; });
    bungkus.style.opacity = halang ? .3 : 1;
  }
  addEventListener('DOMContentLoaded', () => {
    ACT.watchTv = () => { if (!P.items.tv) return openDecor(); remote(); };
    ACT.sofa = ACT.watchTv;
  });
  return { remote, tick, tutup, perbesar, kecilkan, nobar, judul: () => video?.judul };
})();
