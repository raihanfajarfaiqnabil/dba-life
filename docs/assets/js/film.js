/* Proyektor: cerita animasi bersambung "Desa Data", dengan pilihan penonton yang tersimpan. */
window.Film = (() => {
  const W = 640, H = 360; let cv, g, jalan = false, ep = 0, adegan = 0, mulai = 0, panel = null, tunggu = false, token = 0;
  const kanvas = () => { if (!cv) { cv = document.createElement('canvas'); cv.width = W; cv.height = H; g = cv.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, W, H); } return cv; };
  const simpan = () => P.film ||= { ep: 0, pilih: [] };
  // tiap adegan: latar, tokoh [x, warna, nama, gerak], benda, narasi
  const R = ['#ef4444', 'Raka'], S = ['#8b5cf6', 'Sari'], PB = ['#f59e0b', 'Pak Bram'], SP = ['#64748b', 'Si Pemalsu'];
  const EPISODE = [
    { judul: 'Buku Catatan yang Basah', adegan: [
      ['desa', [[220, ...PB, 'jalan']], 'sapi', 'Di Desa Sukamaju, Pak Bram mencatat semua sapinya di satu buku tulis.'],
      ['hujan', [[300, ...PB, 'sedih']], 'buku', 'Suatu sore hujan deras turun. Bukunya basah, tintanya luntur.'],
      ['desa', [[160, ...R, 'jalan'], [420, ...PB, 'sedih']], '', 'Raka, anak muda yang baru belajar database, lewat dan mendengar keluhannya.'],
      ['malam', [[260, ...R, 'kerja'], [400, ...S, 'bicara']], 'laptop', 'Sari menyarankan: buat tabel sapi. Satu baris satu sapi, dengan nomor yang tidak boleh kembar.'],
      ['desa', [[200, ...R, 'senang'], [420, ...PB, 'senang']], 'database', 'Pagi harinya, data sapi Pak Bram tersimpan rapi. Itulah primary key pertamanya.']],
      tanya: ['Apa yang sebaiknya Raka lakukan sekarang?', [['Buat cadangan datanya', 'Raka menyalin database ke tempat kedua, untuk jaga-jaga.'], ['Langsung pulang tidur', 'Raka pulang tanpa membuat cadangan. Semoga tidak terjadi apa-apa.']]] },
    { judul: 'Malam Petir', adegan: [
      ['hujan', [], 'petir', 'Seminggu kemudian, petir menyambar balai desa tempat komputer disimpan.'],
      ['malam', [[240, ...R, 'kaget']], 'asap', 'Komputernya mati total. Asap tipis keluar dari belakangnya.'],
      ['malam', [[220, ...R, 'sedih'], [430, ...S, 'bicara']], 'laptop', '@pilih0'],
      ['desa', [[200, ...R, 'senang'], [340, ...S, 'senang'], [480, ...PB, 'senang']], 'database', 'Malam itu mereka sepakat: cadangan dibuat tiap hari, dan sesekali dicoba dipulihkan.']],
      tanya: ['Siapa yang boleh membuka data desa?', [['Semua warga, tanpa sandi', 'Semua orang bisa membuka dan mengubah data.'], ['Tiap orang punya hak sendiri', 'Raka membuat akun terpisah dengan hak akses terbatas.']]] },
    { judul: 'Sapi Hantu', adegan: [
      ['desa', [[220, ...PB, 'kaget']], 'sapi', 'Jumlah sapi di data tiba-tiba lima puluh, padahal di kandang hanya dua belas.'],
      ['malam', [[260, ...SP, 'jalan']], 'laptop', 'Ternyata seseorang menambahkan baris palsu pada malam hari untuk mengambil pakan gratis.'],
      ['kantor', [[200, ...R, 'kerja'], [420, ...S, 'bicara']], 'laptop', '@pilih1'],
      ['desa', [[180, ...R, 'senang'], [420, ...PB, 'senang']], 'sapi', 'Baris palsu dihapus dengan WHERE yang teliti. Dua belas sapi, tidak kurang tidak lebih.']],
      tanya: ['Laporan bulanan makin lambat. Apa rencananya?', [['Tambahkan index', 'Raka menambahkan index pada kolom yang sering dicari.'], ['Beli komputer baru dulu', 'Komputer baru dibeli, tetapi querynya tetap lambat.']]] },
    { judul: 'Festival Panen', adegan: [
      ['kantor', [[260, ...R, 'kerja']], 'database', '@pilih2'],
      ['kantor', [[200, ...R, 'kaget'], [430, ...S, 'bicara']], 'laptop', 'Sari mengajarinya membaca EXPLAIN. Ketemu: pencarian membaca seluruh tabel satu per satu.'],
      ['desa', [[140, ...R, 'senang'], [300, ...S, 'senang'], [460, ...PB, 'senang']], 'lampion', 'Di festival panen, laporan tampil dalam satu detik. Seluruh desa bertepuk tangan.'],
      ['malam', [[260, ...R, 'senang'], [380, ...S, 'senang']], 'lampion', 'Raka tersenyum. Menjaga data berarti menjaga kepercayaan orang. Bersambung ke musim berikutnya.']],
      tanya: ['Musim berikutnya Raka ingin apa?', [['Mengajari anak-anak desa SQL', 'Kelas SQL kecil pun dibuka di balai desa.'], ['Membantu desa tetangga', 'Raka berangkat membantu desa sebelah.']]] }
  ];
  const teksAdegan = () => { const s = EPISODE[ep].adegan[adegan][3]; if (!s.startsWith('@pilih')) return s; const n = +s.slice(6), c = simpan().pilih[n] ?? 0; return EPISODE[n].tanya[1][c][1] + (n === 0 ? (c ? ' Untungnya Sari sempat menyalinnya diam-diam.' : ' Berkat cadangan itu, datanya kembali utuh.') : ''); };
  function orang(x, warna, nama, gerak, t) {
    const y = 290, j = gerak === 'senang' ? -Math.abs(Math.sin(t * 6 + x)) * 14 : 0, dx = gerak === 'jalan' ? Math.sin(t * .8) * 40 : 0;
    g.save(); g.translate(x + dx, y + j); g.lineCap = 'round';
    const kaki = gerak === 'jalan' ? Math.sin(t * 7) * 12 : 5;
    g.strokeStyle = '#1f2937'; g.lineWidth = 11; g.beginPath(); g.moveTo(-6, -30); g.lineTo(-kaki, 4); g.moveTo(6, -30); g.lineTo(kaki, 4); g.stroke();
    g.fillStyle = warna; g.beginPath(); g.roundRect(-19, -82, 38, 56, 14); g.fill();
    g.strokeStyle = warna; g.lineWidth = 9; const a = gerak === 'senang' ? -34 : gerak === 'kaget' ? -20 : gerak === 'kerja' ? 6 + Math.sin(t * 14) * 4 : gerak === 'bicara' ? Math.sin(t * 4) * 10 : 18;
    g.beginPath(); g.moveTo(-16, -68); g.lineTo(-30, -50 + a); g.moveTo(16, -68); g.lineTo(30, -50 + (gerak === 'bicara' ? -12 - a : a)); g.stroke();
    g.fillStyle = '#e8b48c'; g.beginPath(); g.arc(0, -101, 19, 0, 7); g.fill(); g.fillStyle = '#2b1a12'; g.beginPath(); g.arc(0, -108, 19, Math.PI, 0); g.fill();
    const kedip = (t + x) % 3.4 < .12; g.fillStyle = '#111'; if (kedip) { g.fillRect(-10, -101, 6, 2); g.fillRect(4, -101, 6, 2); } else { g.beginPath(); g.arc(-7, -101, 2.6, 0, 7); g.arc(7, -101, 2.6, 0, 7); g.fill(); }
    g.strokeStyle = '#7c2d12'; g.lineWidth = 2.5; g.beginPath();
    if (gerak === 'sedih') g.arc(0, -87, 6, Math.PI * 1.2, Math.PI * 1.8); else if (gerak === 'kaget') g.arc(0, -91, 4, 0, 7); else if (gerak === 'bicara') g.ellipse(0, -91, 5, 1 + Math.abs(Math.sin(t * 10)) * 4, 0, 0, 7); else g.arc(0, -95, 7, .25, Math.PI - .25); g.stroke();
    g.fillStyle = '#fff'; g.font = '700 14px system-ui'; g.textAlign = 'center'; g.fillText(nama, 0, 24); g.restore();
  }
  const lingkar = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  function latar(jenis, t) {
    const warna = { desa: ['#60a5fa', '#dbeafe', '#65a30d'], hujan: ['#334155', '#64748b', '#3f6212'], malam: ['#020617', '#1e1b4b', '#14231a'], kantor: ['#7c5a3a', '#c9a77c', '#5b3a22'] }[jenis];
    const s = g.createLinearGradient(0, 0, 0, 260); s.addColorStop(0, warna[0]); s.addColorStop(1, warna[1]); g.fillStyle = s; g.fillRect(0, 0, W, H);
    if (jenis === 'kantor') { g.fillStyle = '#93c5fd'; g.fillRect(440, 40, 140, 90); g.strokeStyle = '#5b3a22'; g.lineWidth = 6; g.strokeRect(440, 40, 140, 90); g.fillStyle = '#3f2a18'; g.fillRect(40, 60, 120, 12); g.fillRect(40, 120, 120, 12); for (let i = 0; i < 9; i++) { g.fillStyle = `hsl(${i * 40},60%,55%)`; g.fillRect(48 + (i % 5) * 22, i < 5 ? 30 : 92, 16, 30); } }
    else {
      if (jenis === 'malam') { for (let i = 0; i < 60; i++) lingkar((i * 137) % W, (i * 71) % 180, 1 + Math.sin(t * 2 + i) * .6, '#fff'); lingkar(550, 60, 24, '#fef9c3'); }
      else if (jenis === 'desa') { lingkar(550, 62, 30, '#fde047'); for (let i = 0; i < 3; i++) { const x = (t * 14 + i * 250) % (W + 160) - 80; for (const [a, b, r] of [[0, 0, 20], [24, -8, 26], [50, 0, 18]]) lingkar(x + a, 50 + i * 26 + b, r, 'rgba(255,255,255,.85)'); } }
      g.fillStyle = jenis === 'malam' ? '#111c2e' : '#4d7c5f'; g.beginPath(); g.moveTo(0, 250); g.lineTo(190, 120); g.lineTo(330, 230); g.lineTo(460, 140); g.lineTo(W, 250); g.fill();
      for (const x of [40, 500]) { g.fillStyle = '#f5f0e6'; g.fillRect(x, 214, 90, 56); g.fillStyle = '#b91c1c'; g.beginPath(); g.moveTo(x - 10, 218); g.lineTo(x + 45, 176); g.lineTo(x + 100, 218); g.fill(); g.fillStyle = jenis === 'malam' ? '#fde047' : '#475569'; g.fillRect(x + 16, 230, 20, 20); g.fillRect(x + 54, 230, 20, 20); }
    }
    g.fillStyle = warna[2]; g.fillRect(0, 262, W, H - 262);
    if (jenis === 'hujan') { g.strokeStyle = 'rgba(186,230,253,.7)'; g.lineWidth = 2; for (let i = 0; i < 90; i++) { const x = (i * 97) % W, y = (i * 53 + t * 420) % H; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 5, y + 14); g.stroke(); } }
  }
  function benda(jenis, t) {
    if (jenis === 'sapi') for (const [x, s] of [[560, 1], [90, .8]]) { g.save(); g.translate(x, 300); g.scale(s, s); g.fillStyle = '#111827'; for (const k of [-26, -12, 12, 24]) g.fillRect(k, -12, 7, 20); g.fillStyle = '#f8fafc'; g.beginPath(); g.roundRect(-32, -42, 64, 32, 12); g.fill(); g.fillStyle = '#111827'; g.beginPath(); g.ellipse(-10, -32, 13, 9, .3, 0, 7); g.fill(); g.fillStyle = '#f8fafc'; g.fillRect(-52, -46 + Math.sin(t * 2) * 5, 24, 22); g.fillStyle = '#f9a8b4'; g.fillRect(-54, -34 + Math.sin(t * 2) * 5, 12, 10); g.restore(); }
    else if (jenis === 'database') { const x = 320, y = 170 + Math.sin(t * 2) * 6; for (let i = 2; i >= 0; i--) { g.fillStyle = i % 2 ? '#0ea5e9' : '#38bdf8'; g.fillRect(x - 36, y + i * 22 - 8, 72, 20); g.beginPath(); g.ellipse(x, y + i * 22 + 12, 36, 10, 0, 0, 7); g.fill(); } g.fillStyle = '#e0f2fe'; g.beginPath(); g.ellipse(x, y - 8, 36, 10, 0, 0, 7); g.fill(); }
    else if (jenis === 'laptop') { g.fillStyle = '#111827'; g.fillRect(292, 222, 66, 44); g.fillStyle = '#0ea5e9'; g.fillRect(296, 226, 58, 36); g.fillStyle = '#e0f2fe'; for (let i = 0; i < 4; i++) g.fillRect(300, 231 + i * 8, 14 + ((i * 17 + Math.floor(t * 6) * 11) % 34), 3); g.fillStyle = '#9ca3af'; g.fillRect(282, 266, 86, 6); }
    else if (jenis === 'buku') { g.fillStyle = '#fef3c7'; g.save(); g.translate(400, 280); g.rotate(.2); g.fillRect(-30, -20, 60, 40); g.fillStyle = 'rgba(59,130,246,.6)'; for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(-18 + i * 12, -6 + (i % 2) * 12, 9, 4 + Math.sin(t + i) * 2, 0, 0, 7); g.fill(); } g.restore(); }
    else if (jenis === 'petir') { if ((t * 1.3) % 2 < .35) { g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(0, 0, W, H); g.strokeStyle = '#fef08a'; g.lineWidth = 7; g.beginPath(); g.moveTo(340, 0); g.lineTo(300, 90); g.lineTo(350, 110); g.lineTo(310, 210); g.stroke(); } }
    else if (jenis === 'asap') { g.fillStyle = '#374151'; g.fillRect(360, 220, 60, 46); for (let i = 0; i < 7; i++) { const p = (t * .4 + i / 7) % 1; lingkar(390 + Math.sin(i + t) * 12, 215 - p * 130, 8 + p * 20, `rgba(160,160,170,${.55 * (1 - p)})`); } }
    else if (jenis === 'lampion') for (let i = 0; i < 9; i++) { const x = 30 + i * 72, y = 50 + Math.sin(t * 2 + i) * 9 + (i % 2) * 18; lingkar(x, y, 34, 'rgba(251,191,36,.18)'); lingkar(x, y, 15, ['#ef4444', '#f59e0b', '#ec4899'][i % 3]); g.strokeStyle = '#e5e7eb'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, y - 15); g.stroke(); }
  }
  function gambar(t) {
    if (!cv || !jalan) return;
    const e = EPISODE[ep], a = e.adegan[adegan], u = (performance.now() - mulai) / 1000;
    latar(a[0], t); benda(a[2], t); for (const o of a[1]) orang(...o, t);
    // narasi di dalam gambar
    g.font = '600 17px system-ui'; g.textAlign = 'center'; const kata = teksAdegan().split(' '), baris = ['']; for (const k of kata) { if (g.measureText(baris.at(-1) + k).width > W - 60) baris.push(''); baris[baris.length - 1] += k + ' '; }
    g.fillStyle = 'rgba(0,0,0,.62)'; g.fillRect(0, H - 14 - baris.length * 22, W, 14 + baris.length * 22); g.fillStyle = '#fff'; baris.forEach((b, i) => g.fillText(b.trim(), W / 2, H - baris.length * 22 + 6 + i * 22));
    if (u < 2.5 && adegan === 0) { g.fillStyle = `rgba(0,0,0,${Math.min(.8, 2.5 - u)})`; g.fillRect(0, 0, W, H); g.fillStyle = '#fde68a'; g.font = '800 30px system-ui'; g.fillText(`Episode ${ep + 1}`, W / 2, 160); g.fillStyle = '#fff'; g.font = '700 24px system-ui'; g.fillText(e.judul, W / 2, 200); }
  }
  async function bacakan(teks) {
    const lama = 2200 + teks.length * 55;
    if (P.mute || !window.speechSynthesis) return new Promise(r => setTimeout(r, lama));
    speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(teks); u.lang = 'id-ID'; u.volume = Math.min(1, P.vol?.voice ?? 1); const v = window.pickVoice?.(); if (v) u.voice = v;
    const selesai = new Promise(r => { u.onend = u.onerror = r; }); speechSynthesis.speak(u);
    await Promise.race([selesai.then(() => new Promise(r => setTimeout(r, 900))), new Promise(r => setTimeout(r, lama + 4000))]);
  }
  async function putar(n) {
    const my = ++token; ep = n % EPISODE.length; adegan = 0; jalan = true; tunggu = false; kanvas(); kendali();
    for (let i = 0; i < EPISODE[ep].adegan.length; i++) {
      adegan = i; mulai = performance.now() - (i ? 3000 : 0); kendali();
      if (!i) { await new Promise(r => setTimeout(r, 2500)); if (my !== token) return; }
      await bacakan(teksAdegan()); if (my !== token) return;
    }
    tunggu = true; kendali();
  }
  function pilih(i) {
    const s = simpan(), balasan = EPISODE[ep].tanya[1][i][1]; s.pilih[ep] = i; s.ep = (ep + 1) % EPISODE.length; P.xp = (P.xp || 0) + 10; save(); window.hud?.();
    tunggu = false; window.say?.(balasan); window.toast?.('Pilihanmu tersimpan. Cerita berlanjut di episode berikutnya.'); kendali(true);
  }
  function kendali(habis) {
    if (!panel) return;
    const e = EPISODE[ep];
    panel.innerHTML = `<div class="kepala"><b><i class="fa-solid fa-film"></i> Ep ${ep + 1}: ${esc(e.judul)}</b><button data-penuh aria-label="Layar penuh"><i class="fa-solid fa-expand"></i></button><button data-x aria-label="Sembunyikan"><i class="fa-solid fa-chevron-down"></i></button></div>
      ${tunggu ? `<p>${esc(e.tanya[0])}</p><div class="deret">${e.tanya[1].map(([l], i) => `<button data-p="${i}">${esc(l)}</button>`).join('')}</div>` : habis ? `<div class="deret"><button data-lanjut>Lanjut episode berikutnya</button></div>` : `<p>Adegan ${adegan + 1} dari ${e.adegan.length}</p>`}
      <div class="deret"><button data-ulang><i class="fa-solid fa-rotate-left"></i> Ulang</button><button data-mati><i class="fa-solid fa-power-off"></i> Matikan</button></div>`;
    const q = s => panel.querySelector(s);
    q('[data-x]').onclick = () => { panel.remove(); panel = null; };
    q('[data-penuh]').onclick = penuh;
    q('[data-ulang]').onclick = () => putar(ep);
    q('[data-mati]').onclick = mati;
    q('[data-lanjut]')?.addEventListener('click', () => putar(simpan().ep));
    panel.querySelectorAll('[data-p]').forEach(b => b.onclick = () => pilih(+b.dataset.p));
  }
  function penuh() {
    const d = document.createElement('div'); d.id = 'filmPenuh'; d.innerHTML = '<button aria-label="Tutup"><i class="fa-solid fa-xmark"></i></button>'; const c = document.createElement('canvas'); c.width = W; c.height = H; d.prepend(c); document.body.append(d);
    let hidup = true; const x = c.getContext('2d'); (function salin() { if (!hidup) return; gambar(performance.now() / 1000); x.drawImage(cv, 0, 0); requestAnimationFrame(salin); })();
    d.querySelector('button').onclick = () => { hidup = false; d.remove(); };
  }
  function mati() { token++; jalan = false; window.speechSynthesis?.cancel(); panel?.remove(); panel = null; window.Suara?.klik(); }
  function buka() {
    window.Bareng?.tutup(); window.Tivi?.tutup();
    if (!panel) { panel = document.createElement('div'); panel.id = 'filmPanel'; document.body.append(panel); }
    if (!jalan) putar(simpan().ep); else kendali();
  }
  return { kanvas, gambar, buka, mati, aktif: () => jalan };
})();
