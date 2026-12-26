/* Suara badan: langkah kaki, napas, "aduh", dan bunyi kecil lain. Semua dibuat di perangkat (Web Audio). */
window.Suara = (() => {
  let ac = null, kiri = false;
  const vol = () => P.mute ? 0 : (P.vol?.sfx ?? .8);
  const ctx = () => { ac ||= new AudioContext(); ac.resume(); return ac; };
  function desis(dur, freq, gain, { at = 0, tipe = 'bandpass', q = 1 } = {}) {
    if (!vol() || document.hidden) return;
    try {
      const a = ctx(), buf = a.createBuffer(1, Math.ceil(a.sampleRate * dur), a.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / d.length) ** 2;
      const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
      s.buffer = buf; f.type = tipe; f.frequency.value = freq; f.Q.value = q; g.gain.value = gain * vol(); s.connect(f).connect(g).connect(a.destination); s.start(a.currentTime + at);
    } catch {}
  }
  function nada(f0, f1, dur, gain, { at = 0, tipe = 'sine' } = {}) {
    if (!vol() || document.hidden) return;
    try {
      const a = ctx(), t = a.currentTime + at, o = a.createOscillator(), g = a.createGain(), f = a.createBiquadFilter();
      o.type = tipe; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur); f.type = 'lowpass'; f.frequency.value = 900;
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(gain * vol(), t + .03); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
      o.connect(f).connect(g).connect(a.destination); o.start(t); o.stop(t + dur + .02);
    } catch {}
  }
  const wanita = () => P.gender !== 'm';
  return {
    langkah(keras = 1) { kiri = !kiri; desis(.09, kiri ? 260 : 320, .5 * keras, { tipe: 'lowpass' }); desis(.03, 2200, .05 * keras); },
    napas(berat = 1) { desis(.7, 900, .09 * berat, { q: .7 }); desis(.9, 600, .07 * berat, { at: .85, q: .7 }); },
    aduh(cewek = wanita()) { const d = cewek ? 1.7 : 1; nada(190 * d, 120 * d, .38, .2, { tipe: 'sawtooth' }); desis(.3, 1200, .05); },
    lega(cewek = wanita()) { const d = cewek ? 1.6 : 1; nada(160 * d, 110 * d, .7, .05, { tipe: 'triangle' }); desis(.8, 700, .08, { at: .05 }); },
    seruput() { desis(.45, 2400, .12, { q: 3 }); desis(.3, 1700, .1, { at: .5, q: 3 }); },
    dering() { for (let i = 0; i < 2; i++) { nada(880, 880, .35, .06, { at: i * .5 }); nada(1175, 1175, .35, .05, { at: i * .5 }); } },
    alarm() { for (let i = 0; i < 6; i++) nada(1320, 1320, .12, .06, { at: i * .2, tipe: 'square' }); },
    klik() { desis(.04, 3000, .25); },
    baik() { [523, 659, 784, 1046].forEach((f, i) => nada(f, f, .3, .07, { at: i * .09 })); },
    buruk() { nada(220, 130, .4, .07, { tipe: 'sawtooth' }); }
  };
})();
