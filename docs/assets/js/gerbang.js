/* ---------- Gerbang: selama layar muat, buat karakter, atau lobi terbuka, game belum berjalan dan tidak bersuara ---------- */
(() => {
  window.tunggu = () => !document.querySelector('#storyOverlay') && !!document.querySelector('#bootSplash:not(.done), #creator, #lobby');
  const semua = [];
  for (const nama of ['AudioContext', 'webkitAudioContext']) {
    const Asli = window[nama];
    if (!Asli) continue;
    window[nama] = class extends Asli {
      constructor(...a) { super(...a); semua.push(this); if (tunggu()) super.suspend(); }
      resume() { return tunggu() ? Promise.resolve() : super.resume(); }
    };
  }
  const synth = window.speechSynthesis;
  if (synth) {
    const bicara = synth.speak.bind(synth);
    synth.speak = u => { if (tunggu()) return void setTimeout(() => u.onend?.(), 0); bicara(u); };
  }
  let tadi = false;
  setInterval(() => {
    const t = tunggu();
    if (t && !tadi) synth?.cancel();
    for (const c of semua) { if (t && c.state === 'running') c.suspend(); else if (!t && tadi && c.state === 'suspended') c.resume(); }
    tadi = t;
  }, 150);
})();
