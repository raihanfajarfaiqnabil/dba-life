/* Awal permainan seperti cerita: Kakak membawamu ke laptop dan mengerjakan tugas pertama, semuanya otomatis. */
window.Pandu = (() => {
  let jalan = 0, bar = null, cincin = null, ke = -1;
  const nama = () => window.Kakak?.pilih().nama || 'Kak Dini';
  const tunggu = ms => new Promise(r => setTimeout(r, ms));
  const lihat = s => [...document.querySelectorAll(s)].find(n => n.getClientRects().length);
  async function ada(s, batas = 12000) { for (let t = 0; t < batas; t += 200) { const n = lihat(s); if (n) return n; await tunggu(200); } return null; }
  let target = null;
  const ikut = setInterval(() => { if (target && cincin) pasang(target); }, 250);
  function sorot(n) { if (!cincin) return; target = n || null; if (n) n.scrollIntoView({ block: 'nearest' }); pasang(target); }
  function pasang(n) {
    if (!cincin) return;
    const r = n?.getBoundingClientRect(); cincin.classList.toggle('none', !r);
    if (r) { const q = n.getBoundingClientRect(); Object.assign(cincin.style, { left: q.left - 6 + 'px', top: q.top - 6 + 'px', width: q.width + 12 + 'px', height: q.height + 12 + 'px' }); bar.classList.toggle('atas', q.top + q.height / 2 > innerHeight / 2); }
    else bar.classList.remove('atas');
  }
  // ucapan: teks kecil di bawah layar + suara; lanjut setelah selesai dibacakan
  async function ucap(teks, sasaran) {
    if (!bar) return;
    sorot(sasaran); bar.querySelector('b').textContent = nama(); bar.querySelector('p').textContent = teks;
    const lama = 1800 + teks.length * 55;
    if (!P.mute && window.speechSynthesis) {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(teks.replace(/\bSQL\b/g, 'es ki el')); u.lang = 'id-ID'; u.pitch = 1.12; u.volume = Math.min(1, P.vol?.voice ?? 1); const v = window.pickVoice?.(); if (v) u.voice = v;
      const selesai = new Promise(ok => { u.onend = u.onerror = ok; }); speechSynthesis.speak(u);
      await Promise.race([selesai.then(() => tunggu(500)), tunggu(lama + 2500)]);
    } else await tunggu(lama);
  }
  const ARTI = { SELECT: 'SELECT untuk memilih kolom yang mau dilihat.', FROM: 'FROM menyebut tabel asal datanya.', WHERE: 'WHERE menyaring baris sesuai syarat.', ORDER: 'ORDER BY mengurutkan hasilnya.', GROUP: 'GROUP BY mengelompokkan baris.', INSERT: 'INSERT INTO menambahkan baris baru.', UPDATE: 'UPDATE mengubah data, selalu pakai WHERE.', DELETE: 'DELETE menghapus baris, hati-hati dan pakai WHERE.', CREATE: 'CREATE membuat tabel atau objek baru.', LIMIT: 'LIMIT membatasi jumlah baris.', JOIN: 'JOIN menggabungkan dua tabel.' };
  function selesai() {
    jalan++; ke = -1; target = null; window.speechSynthesis?.cancel(); bar?.remove(); cincin?.remove(); bar = cincin = null; P.tut = 1; save(); window.Room3D?.diniLeave?.();
  }
  async function start() {
    if (bar) selesai();
    const my = ++jalan, hidup = () => my === jalan; ke = 0;
    window.Bareng?.tutup(); if (document.querySelector('#os').style.display === 'block') showOS(false);
    cincin = Object.assign(document.createElement('div'), { id: 'tutRing', className: 'none' });
    bar = document.createElement('div'); bar.id = 'tutCard'; bar.className = 'pandu';
    bar.innerHTML = '<b></b><p></p><button data-lewati><i class="fa-solid fa-forward"></i> Lewati</button>';
    document.body.append(cincin, bar); bar.querySelector('button').onclick = selesai;
    for (let i = 0; i < 60 && !(Room3D.isActive() && Room3D.position()); i++) await tunggu(300);
    if (!hidup()) return;
    cincin.hidden = bar.hidden = true;
    await new Promise(ok => { Room3D.bangun(ok); setTimeout(ok, 40000); }); if (!hidup()) return;
    cincin.hidden = bar.hidden = false;
    ke = 1; await ucap(`Selamat pagi, ${P.name}. Hari pertamamu kerja dari rumah. Ayo ikut aku ke meja kerja.`); if (!hidup()) return;
    ke = 2; ucap('Kita nyalakan laptopnya. Semua pekerjaanmu ada di sini.');
    Room3D.diniLeave?.(); ACT.laptop(); if (!await ada('.dico[data-app=mail]', 40000)) { if (hidup()) { showOS(true); } } if (!hidup()) return;
    const mail = await ada('.dico[data-app=mail]'); if (mail) { await ucap('Ini Email Tugas, tempat pesanan klien masuk. Aku bukakan.', mail); if (!hidup()) return; mail.click(); }
    ke = 3; const tugas = await ada('.win [data-m]'); if (tugas) { await ucap('Tugas paling atas ini yang pertama. Kita kerjakan.', tugas); if (!hidup()) return; tugas.click(); }
    ke = 4; const editor = await ada('.win textarea[aria-label="Editor SQL"]');
    if (editor && hidup()) {
      const sql = (mission()?.solution || 'SELECT * FROM produk;').trim();
      await ucap('Di sini perintah SQL ditulis. Perhatikan, aku ketik pelan-pelan.', editor); if (!hidup()) return;
      editor.value = '';
      for (const ch of sql) { editor.value += ch; editor.dispatchEvent(new Event('input', { bubbles: true })); if (ch !== ' ') window.Suara?.klik(); await tunggu(60); if (!hidup()) return; }
      const arti = Object.entries(ARTI).filter(([k]) => new RegExp('\\b' + k + '\\b', 'i').test(sql)).map(([, v]) => v).join(' ') || 'Perintah ini menjawab permintaan klien.';
      await ucap(arti, editor); if (!hidup()) return;
      const run = await ada('.win [data-run]'); if (run) { await ucap('Tombol Jalankan menguji perintahnya.', run); if (!hidup()) return; run.click(); await tunggu(900); await ucap('Hasilnya muncul di bawah. Selalu periksa dulu sebelum dikirim.'); }
      const baru = !Object.keys(P.done || {}).length;   // diputar ulang: tugasmu tidak dikirimkan otomatis
      const kirim = await ada('.win [data-mi=send]'); if (kirim && hidup() && baru) { await ucap('Sudah benar. Sekarang kirim ke klien.', kirim); if (!hidup()) return; kirim.click(); await tunggu(1200); }
    }
    if (!hidup()) return;
    ke = 5; await ucap(`${Object.keys(P.done || {}).length === 1 ? 'Selesai, bayaran pertamamu masuk. ' : 'Begitu caranya. '}Tugas berikutnya giliranmu sendiri. Kalau butuh aku, ketuk aku di kamar.`);
    if (hidup()) selesai();
  }
  addEventListener('DOMContentLoaded', () => { window.Tutorial = { start, step: () => ke }; });
  return { start, selesai, berhenti: () => clearInterval(ikut) };
})();
