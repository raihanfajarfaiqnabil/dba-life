/* Panduan singkat semua tombol dan fitur, sama untuk HP dan laptop. */
window.Bantuan = (() => {
  let panel = null;
  const tutup = () => { panel?.remove(); panel = null; };
  const ISI = [
    ['Bergerak', 'HP: analog di layar, geser layar untuk memutar kamera, cubit untuk zoom. Laptop: W A S D atau panah, geser tetikus, roda untuk zoom.'],
    ['Lompat dan bangun', 'Tombol panah ke atas atau Spasi. Saat duduk atau rebahan, tombol ini membuatmu berdiri.'],
    ['Ekspresi dan gerakan', 'Tombol wajah atau X. Pilih untuk Aku, Kakak, atau Berdua. Z untuk jongkok.'],
    ['Cuaca dan musim', 'Tombol awan matahari: cuaca, musim salju, gugur, semi, kemarau, dan mematikan petir.'],
    ['Baju', 'Buka lemari untuk bajumu. Ketuk Kakak, lalu "Ganti baju Kakak".'],
    ['TV', 'Ketuk TV atau sofa. Cari video, Layar penuh, atau Nobar. Video tetap berjalan saat remot ditutup.'],
    ['Akademi', 'Tombol hati: latihan ngobrol dan PDKT bertahap, bahan obrolan, dan gombalan (18+).'],
    ['Kerja database', 'Duduk di meja, buka laptop, lalu baca Email Tugas.']];
  function buka() {
    if (panel) return tutup();
    window.Bareng?.tutup(); window.Tivi?.tutup(); window.Musim?.tutup(); window.Ekspresi?.tutup(); window.Akademi?.tutup();
    panel = document.createElement('div'); panel.id = 'bantuanPanel'; panel.className = 'lembar';
    panel.innerHTML = `<div class="kepala"><b><i class="fa-solid fa-circle-question"></i> Bantuan</b><button data-x aria-label="Tutup"><i class="fa-solid fa-xmark"></i></button></div>
      ${ISI.map(([j, t]) => `<p><b>${j}.</b> ${t}</p>`).join('')}
      <div class="pilihan"><button class="pri" data-ai><i class="fa-solid fa-robot"></i> Tanya Asisten AI</button><button data-ek><i class="fa-solid fa-face-smile"></i> Coba ekspresi</button></div>`;
    document.body.append(panel);
    panel.querySelector('[data-x]').onclick = tutup;
    panel.querySelector('[data-ai]').onclick = () => { tutup(); window.Jendelan?.ai(); };
    panel.querySelector('[data-ek]').onclick = () => { tutup(); window.Ekspresi?.buka(); };
  }
  return { buka, tutup };
})();
