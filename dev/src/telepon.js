/* Telepon suara dua arah: setelah lawan bicara selesai, mikrofon otomatis mendengarkan. */
(() => {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) return;
  let rec = null, bisu = false;
  const form = () => [...document.querySelectorAll('#callForm')].find(f => f.getClientRects().length);
  const henti = () => { if (rec) { rec.onend = rec.onresult = null; try { rec.abort(); } catch {} rec = null; } };
  function label(f) {
    let b = f.querySelector('[data-bisu]');
    if (!b) { const lama = f.querySelector('#cMic'); if (!lama) return; b = lama.cloneNode(); b.removeAttribute('id'); b.dataset.bisu = 1; lama.replaceWith(b); b.onclick = () => { bisu = !bisu; henti(); label(f); }; }
    b.textContent = bisu ? '🔇' : rec ? '🔴' : '🎤'; b.title = bisu ? 'Mikrofon mati, ketuk untuk bicara' : 'Mikrofon aktif, ketuk untuk mematikan';
    f.msg.placeholder = bisu ? 'Mikrofon mati, ketik saja' : rec ? 'Silakan bicara...' : 'Ketik, atau tunggu giliran bicara';
  }
  setInterval(() => {
    const f = form();
    if (!f) { henti(); return; }
    label(f);
    const sibuk = window.speechSynthesis?.speaking || document.querySelector('#cWait') || document.activeElement === f.msg || f.msg.value;
    if (bisu || sibuk) { if (rec) henti(); return; }
    if (rec) return;
    rec = new SR(); rec.lang = 'id-ID'; rec.interimResults = false;
    rec.onresult = e => { const t = e.results[0][0].transcript; henti(); const g = form(); if (g) { g.msg.value = t; g.requestSubmit(); } };
    rec.onerror = e => { if (e.error === 'not-allowed' || e.error === 'service-not-allowed') { bisu = true; window.toast?.('Izinkan mikrofon untuk bicara langsung.', true); } };
    rec.onend = () => { rec = null; };
    try { rec.start(); } catch { rec = null; }
    label(f);
  }, 700);
})();
