/* Perintah bebas untuk Kakak: ketik atau bicara, Kakak menjawab dan benar-benar melakukannya. */
window.Perintah = (() => {
  let panel = null, rec = null, mic = false, sibuk = false; const riwayat = [];
  const nama = () => window.Kakak?.pilih().nama || 'Kak Dini';
  const dewasa = () => P.age >= 18, pasangan = () => dewasa() && !!P.jadianKakak;
  const tunggu = ms => new Promise(r => setTimeout(r, ms));
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const ke = (x, z) => new Promise(ok => { let sudah = false; const f = () => { if (!sudah) { sudah = true; ok(); } }; Room3D.kakakKe(x, z, f); setTimeout(f, 9000); });
  const TITIK = { sofa: [3.3, .7], kasur: [-1.9, 1.3], meja_makan: [.2, 2.1], dapur: [4.9, 1.2], kamar_mandi: [3.8, 3.6], jendela: [-2.4, -2.1] };
  const SAKLAR = { lampu: [-3.8, -1.4], ac: [3.6, -2.0], tv: [3.3, -1.9], gorden: [-2.4, -2.1], proyektor: [-1.9, 2.4], lampu_wc: [3.8, 3.6], pemanas: [3.8, 3.6], kran: [3.8, 3.6] };
  function set(n, on) {
    if (n === 'lampu' || n === 'ac' || n === 'tv') { const k = n === 'lampu' ? 'light' : n; if (!!P.roomDev?.[k] !== on) Room3D.toggle(k); }
    else if (n === 'gorden') { if (!!P.gorden !== on) Alam.tarik(); }
    else if (n === 'proyektor') on ? Film.buka() : Film.mati();
    else { const w = Kamar3.wc(), k = n === 'lampu_wc' ? 'lampu' : n === 'pemanas' ? 'panas' : 'kran'; w[k] = on; if (k === 'kran' && on) Kamar3.bunyiAir(6, .06); }
    save(); window.Suara?.klik();
  }
  async function adegan(a, detik) { Room3D.adeganKakak(a, detik); await tunggu((detik + 2) * 1000); }
  async function jalankan({ nama: n, arg }) {
    const mesra = ['peluk', 'cium', 'pijat', 'rebahan_bareng', 'tidur_bareng'].includes(n); if (mesra && !dewasa() || ['cium', 'rebahan_bareng', 'tidur_bareng'].includes(n) && !pasangan()) return;
    if (n === 'kerja') return Rumahku.suruhKerja();
    if (n === 'paket') return Rumahku.suruhPaket();
    if (n === 'mie') return void Dapur.mie({ porsiKakak: true, auto: true });
    if (n === 'seduh') return void Dapur.kopi({ auto: true });
    if (n === 'masak') return void Dapur.masakBareng();
    if (n === 'baju') { Rumahku.pakaiBaju(Rumahku.BAJU.includes(arg) ? arg : Rumahku.BAJU[1 + Math.floor(Math.random() * (Rumahku.BAJU.length - 1))]); return tunggu(1500); }
    if (n === 'rgb') { const w = ['mati', 'pelangi', 'biru', 'ungu', 'merah', 'hijau', 'pink', 'kuning', 'putih'].indexOf(arg); Rumahku.warna(w >= 0 ? w : (P.strip ?? 1) + 1); return tunggu(700); }
    if (n === 'rebahan_bareng') { Room3D.rest('lie', 'bed'); await tunggu(800); return adegan(arg === 'peluk' ? 'peluk' : arg === 'cium' ? 'kecup' : 'ngobrol', 14); }
    if (n === 'tidur_bareng') return new Promise(ok => { setTimeout(ok, 26000); Room3D.tidurBareng(() => { P.jamAsli = false; P.minutes = 360; P.day++; P.energy = 100; save(); hud(); ok(); }); });
    if (n === 'pergi') {
      if (arg === 'teras') { Kamar3.keTeras(); return tunggu(3000); }
      if (arg === 'dalam_rumah') { Kamar3.masuk(); return tunggu(2000); }
      if (arg === 'pemain') { const p = Room3D.position(); return ke(p.x + .8, p.z + .4); }
      if (TITIK[arg]) return ke(...TITIK[arg]);
    } else if (SAKLAR[n]) { if (!Kamar3.diTeras()) await ke(...SAKLAR[n]); set(n, arg !== 'mati'); await tunggu(700); }
    else if (n === 'selimut') { if (['pakai', 'buka', 'rapi'].includes(arg)) Kamar3.aturSelimut(arg); await tunggu(1200); }
    else if (n === 'kopi') { if (!Kamar3.diTeras()) await ke(4.9, -.9); await tunggu(1500); P.energy = Math.min(100, P.energy + 12); save(); hud(); window.Suara?.seruput(); await adegan('suapi', 4); }
    else if (n === 'suapi' || n === 'peluk' || n === 'elus') await adegan(n, 5);
    else if (n === 'cium') await adegan('kecup', 4);
    else if (n === 'ngobrol') await adegan('ngobrol', 5);
    else if (n === 'pijat') { Room3D.rest(arg === 'kasur' ? 'lie' : 'watch', arg === 'kasur' ? 'bed' : 'sofa'); await tunggu(800); await adegan('pijat', 12); }
    else if (n === 'gaya') { if (!['tepuk', 'hormat', 'hore', 'hati', 'jempol', 'tunjuk'].includes(arg)) return; Room3D.gaya(arg, 5); Room3D.gayaKakak(arg, 5); await tunggu(5500); }
    else if (n === 'tunggu') await tunggu(2000);
    else if (n === 'pemain') {
      if (arg === 'duduk_sofa') Room3D.rest('watch', 'sofa'); else if (arg === 'rebahan_kasur') Room3D.rest('lie', 'bed'); else if (arg === 'rebahan_sofa') Room3D.rest('lie', 'sofa');
      else if (arg === 'tidur') { P.jamAsli = false; Room3D.perform('sleep'); }
      else if (arg === 'mandi') await Kamar3.pakai('mandi', true); else if (arg === 'buang_air') await Kamar3.pakai('bak', true); else if (arg === 'cuci_tangan') await Kamar3.pakai('cuci'); else if (arg === 'sikat_gigi') await Kamar3.pakai('sikat');
      await tunggu(1500);
    }
  }
  // cadangan bila AI tidak bisa dihubungi: kenali kata kunci
  function lokal(t) {
    const aksi = t.toLowerCase().split(/\s*(?:,|\blalu\b|\bterus\b|\bkemudian\b|\bdan\b)\s*/).filter(Boolean).flatMap(kenali);
    if (aksi.some(a => a.nama === 'tolak')) return { jawab: pilihAcak(TOLAK), aksi: [] };
    const butuhPasangan = aksi.some(a => ['cium', 'rebahan_bareng', 'tidur_bareng'].includes(a.nama));
    if (butuhPasangan && !pasangan() || aksi.some(a => a.nama === 'peluk') && !dewasa()) return { jawab: dewasa() ? 'Kita belum sampai di situ. Ngobrol dan akrab dulu, ya.' : 'Kita sahabatan saja, ya. Ngobrol atau main bareng, yuk.', aksi: [] };
    return { jawab: aksi.length ? pilihAcak(['Siap, aku kerjakan.', 'Oke, sekarang juga.', 'Baik, tunggu sebentar.', 'Iya, ayo.', 'Laksanakan!']) : pilihAcak(['Aku belum paham. Coba sebut benda atau kegiatannya.', 'Maksudmu yang mana? Misalnya: ambil paket, seduh kopi, atau matikan lampu.']), aksi: aksi.slice(0, 8) };
  }
  const pilihAcak = a => a[Math.floor(Math.random() * a.length)];
  const TOLAK = ['Yang itu tidak, ya. Kita peluk atau ngobrol saja.', 'Hmm, itu aku lewati. Mau rebahan sambil cerita?', 'Tidak yang itu. Aku temani dengan cara lain, ya.'];
  function kenali(t) {
    if (/mandi (bareng|berdua|sama)|(di ?atas|menindih|tindih)|telanjang|buka (baju|pakaian|celana)|copot (baju|pakaian|celana)|lepas (baju|pakaian|celana)/.test(t)) return [{ nama: 'tolak' }];
    const aksi = [], on = !/mati|buka (gorden|tirai)|stop|tutup kran/.test(t);
    const ada = r => r.test(t);
    if (ada(/lampu.*(mandi|wc)/)) aksi.push({ nama: 'lampu_wc', arg: on ? 'nyala' : 'mati' }); else if (ada(/lampu/)) aksi.push({ nama: 'lampu', arg: on ? 'nyala' : 'mati' });
    if (ada(/\bac\b/)) aksi.push({ nama: 'ac', arg: on ? 'nyala' : 'mati' });
    if (ada(/\btv\b|televisi/)) aksi.push({ nama: 'tv', arg: on ? 'nyala' : 'mati' });
    if (ada(/gorden|tirai|korden/)) aksi.push({ nama: 'gorden', arg: /buka/.test(t) ? 'mati' : 'nyala' });
    if (ada(/proyektor|cerita|film/)) aksi.push({ nama: 'proyektor', arg: on ? 'nyala' : 'mati' });
    if (ada(/tidur (bareng|berdua|sama)|ajak.*tidur/)) return [{ nama: 'tidur_bareng' }];
    if (ada(/(rebah|tiduran|sambil tidur|di kasur).*(peluk|cium)|(peluk|cium).*(rebah|tiduran|sambil tidur|di kasur)|rebahan (bareng|berdua)/)) return [{ nama: 'rebahan_bareng', arg: /cium/.test(t) ? 'cium' : /peluk/.test(t) ? 'peluk' : '' }];
    if (ada(/kerja|cari (uang|duit)/)) return [{ nama: 'kerja' }];
    if (ada(/paket|kurir/)) return [{ nama: 'paket' }];
    if (ada(/mie|makan bareng|makan berdua/) && !ada(/masak/)) return [{ nama: 'mie' }];
    if (ada(/baju|pakaian|outfit/)) return [{ nama: 'baju', arg: '' }];
    if (ada(/rgb|lampu warna|warna lampu/)) return [{ nama: 'rgb', arg: (t.match(/pelangi|biru|ungu|merah|hijau|pink|kuning|putih/) || [on ? '' : 'mati'])[0] }];
    if (ada(/seduh|bikin(in)? kopi|buat(kan)? kopi/)) return [{ nama: 'seduh' }];
    if (ada(/kopi/)) aksi.push({ nama: 'kopi' }); if (ada(/masak/)) aksi.push({ nama: 'masak' }); if (ada(/suap/)) aksi.push({ nama: 'suapi' });
    if (ada(/pijat|pijet/)) aksi.push({ nama: 'pijat', arg: /kasur/.test(t) ? 'kasur' : 'sofa' });
    if (ada(/peluk/)) aksi.push({ nama: 'peluk' }); if (ada(/cium/)) aksi.push({ nama: 'cium' }); if (ada(/elus/)) aksi.push({ nama: 'elus' });
    if (ada(/selimut/)) aksi.push({ nama: 'selimut', arg: /buka/.test(t) ? 'buka' : /rapi/.test(t) ? 'rapi' : 'pakai' });
    if (ada(/teras|keluar/)) aksi.push({ nama: 'pergi', arg: 'teras' }); else if (ada(/sini|ke aku|kemari/)) aksi.push({ nama: 'pergi', arg: 'pemain' });
    if (ada(/tepuk/)) aksi.push({ nama: 'gaya', arg: 'tepuk' }); if (ada(/hormat/)) aksi.push({ nama: 'gaya', arg: 'hormat' });
    if (ada(/mandi/) && !ada(/lampu/)) aksi.push({ nama: 'pemain', arg: 'mandi' });
    return aksi;
  }
  function ucap(teks) {
    window.say?.(`${nama()}: ${teks}`);
    return new Promise(ok => {
      if (P.mute || !window.speechSynthesis) return setTimeout(ok, 800);
      setTimeout(() => { let n = 0; const c = setInterval(() => { if (!speechSynthesis.speaking || ++n > 60) { clearInterval(c); ok(); } }, 250); }, 500);
    });
  }
  const catat = (siapa, teks) => { const log = panel?.querySelector('.log'); if (!log) return; log.insertAdjacentHTML('beforeend', `<div class="${siapa}">${esc(teks)}</div>`); log.scrollTop = 1e9; };
  async function kirim(teks) {
    teks = teks.trim().slice(0, 500); if (!teks || sibuk) return; sibuk = true; henti(); catat('aku', teks);
    let r;
    try {
      const d = P.roomDev || {};
      r = await AI.call('agent', { message: teks, history: riwayat.slice(-8), ctx: { name: P.name, usia: P.age, pasangan: pasangan(), kakak: nama(), mission: mission()?.title || '', kamar: { lampu: !!d.light, ac: !!d.ac, tv: !!d.tv, gorden_ditutup: !!P.gorden, di_teras: Kamar3.diTeras(), posisi_pemain: Room3D.state() } } }, 25000);
    } catch (e) { r = lokal(teks); catat('info', 'AI tidak tersambung, memakai perintah sederhana.'); }
    riwayat.push({ role: 'user', text: teks }, { role: 'model', text: r.jawab });
    catat('dia', r.jawab); await ucap(r.jawab);
    try { for (const a of r.aksi || []) await jalankan(a); } finally { sibuk = false; if (mic) dengar(); }
  }
  function henti() { if (rec) { rec.onend = rec.onresult = null; try { rec.abort(); } catch {} rec = null; } gambarMic(); }
  function dengar() {
    if (!SR || rec || sibuk || !panel || !mic) return;
    rec = new SR(); rec.lang = 'id-ID'; rec.interimResults = false;
    rec.onresult = e => { const t = e.results[0][0].transcript; henti(); kirim(t); };
    rec.onerror = e => { if (e.error === 'not-allowed' || e.error === 'service-not-allowed') { mic = false; catat('info', 'Mikrofon tidak diizinkan browser.'); } };
    rec.onend = () => { rec = null; gambarMic(); if (mic && !sibuk) setTimeout(dengar, 400); };
    try { rec.start(); } catch { rec = null; }
    gambarMic();
  }
  function gambarMic() { const b = panel?.querySelector('[data-mic]'); if (b) { b.innerHTML = `<i class="fa-solid fa-microphone${mic ? '' : '-slash'}"></i>`; b.classList.toggle('hidup', mic); } }
  function tutup() { mic = false; henti(); panel?.remove(); panel = null; }
  function buka() {
    window.Bareng?.tutup(); window.Tivi?.tutup(); if (panel) return;
    panel = document.createElement('div'); panel.id = 'perintahPanel';
    panel.innerHTML = `<div class="kepala"><b><i class="fa-solid fa-wand-magic-sparkles"></i> Perintah untuk ${esc(nama())}</b><button data-kecil aria-label="Perkecil"><i class="fa-solid fa-minus"></i></button><button data-x aria-label="Tutup"><i class="fa-solid fa-xmark"></i></button></div>
      <div class="log"><div class="info">Contoh: "matikan lampu lalu buatkan kopi", "temani aku di teras", "ajari aku JOIN".</div></div>
      <form><button type="button" data-mic aria-label="Mikrofon"></button><input maxlength="400" placeholder="Ketik perintahmu" aria-label="Perintah"><button class="pri" aria-label="Kirim"><i class="fa-solid fa-paper-plane"></i></button></form>`;
    document.body.append(panel);
    panel.querySelector('[data-x]').onclick = tutup;
    panel.querySelector('[data-kecil]').onclick = () => panel.classList.toggle('kecil');
    const inp = panel.querySelector('input');
    inp.onfocus = () => { mic = false; henti(); };
    panel.querySelector('[data-mic]').onclick = () => { if (!SR) return catat('info', 'Browser ini belum mendukung suara. Pakai Chrome, atau ketik saja.'); mic = !mic; if (mic) dengar(); else henti(); };
    panel.querySelector('form').onsubmit = e => { e.preventDefault(); const v = inp.value; inp.value = ''; inp.blur(); kirim(v); };
    gambarMic();
  }
  return { buka, tutup, kirim, lokal };
})();
