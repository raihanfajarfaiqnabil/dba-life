/* Sapaan Kakak muncul kecil di atas label namanya, bukan teks besar di atas layar. */
window.Balon = (() => {
  let teks = '', sampai = 0, sprite = null, gambar = null;
  let asli = null;
  // dibungkus saat permainan berjalan, setelah app.js selesai dimuat
  function pasang() {
    asli = window.say;
    window.say = t => {
      const nama = window.Kakak?.pilih().nama || 'Kak Dini';
      if (typeof t === 'string' && t.startsWith(nama + ':') && typeof Room3D !== 'undefined' && Room3D.isActive()) {
        teks = t.slice(nama.length + 1).trim(); gambar = null; sampai = performance.now() + Math.min(9000, 2500 + teks.length * 55);
        // Kakak bersuara; tunggu sebentar supaya tidak dobel dengan suara dari bagian lain
        const ucapan = teks;
        setTimeout(() => { if (P.mute || !window.speechSynthesis || speechSynthesis.speaking) return; const u = new SpeechSynthesisUtterance(ucapan); u.lang = 'id-ID'; u.pitch = P.kakak === 'raka' ? .9 : 1.15; u.rate = .98; u.volume = Math.min(1, P.vol?.voice ?? 1); const v = window.pickVoice?.(); if (v) u.voice = v; speechSynthesis.speak(u); }, 250);
        return asli('');
      }
      asli(t);
    };
  }
  function lukis(T) {
    const c = document.createElement('canvas'); c.width = 384; c.height = 112;
    const g = c.getContext('2d'); g.font = '500 19px Inter,system-ui,sans-serif';
    const baris = [''];
    for (const k of teks.split(' ')) { const i = baris.length - 1, coba = baris[i] ? baris[i] + ' ' + k : k; if (g.measureText(coba).width > 344 && baris[i]) baris.push(k); else baris[i] = coba; }
    if (baris.length > 3) { baris.length = 3; baris[2] += '…'; }
    const w = Math.max(...baris.map(b => g.measureText(b).width)) + 30, h = baris.length * 23 + 16;
    g.fillStyle = 'rgba(9,14,28,.88)'; g.beginPath(); g.roundRect(192 - w / 2, 104 - h, w, h, 14); g.fill(); g.beginPath(); g.moveTo(184, 103); g.lineTo(192, 111); g.lineTo(200, 103); g.fill();
    g.fillStyle = '#f8fafc'; g.textAlign = 'center'; baris.forEach((b, i) => g.fillText(b, 192, 104 - h + 25 + i * 23));
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
  }
  return {
    tick(rig) {
      if (!asli) pasang();
      const T = window.THREE, hidup = teks && performance.now() < sampai;
      if (!hidup) { if (sprite) sprite.visible = false; return; }
      if (!sprite) { sprite = new T.Sprite(new T.SpriteMaterial({ transparent: true, depthTest: false, sizeAttenuation: false })); sprite.scale.set(.27, .079, 1); sprite.renderOrder = 9; }
      if (sprite.parent !== rig.root) rig.root.add(sprite);
      if (!gambar) { sprite.material.map?.dispose(); gambar = lukis(T); sprite.material.map = gambar; sprite.material.needsUpdate = true; }
      sprite.visible = true; sprite.position.y = (rig.badge?.position.y ?? 2.08) + .3;
    }
  };
})();
