/* Cuaca berubah sendiri (cerah, mendung, hujan, badai petir) dan gorden yang bisa dibuka tutup. */
window.Alam = (() => {
  let sisa = 70, badai = false, petir = 0, kilat = 0, ac = null, gorden = [], tutup = 0;
  const vol = () => P.mute ? 0 : (P.vol?.sfx ?? .8);
  function guntur() {
    if (!vol() || window.tunggu?.()) return;
    try {
      ac ||= new AudioContext(); ac.resume();
      const len = 2.6, buf = ac.createBuffer(1, ac.sampleRate * len, ac.sampleRate), d = buf.getChannelData(0); let v = 0;
      for (let i = 0; i < d.length; i++) { v = (v + (Math.random() * 2 - 1) * .06) * .995; const u = i / d.length; d[i] = v * Math.min(1, u * 30) * (1 - u) ** 2 * (1 + .5 * Math.sin(u * 40)); }
      const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf; g.gain.value = 1.4 * vol(); s.connect(g).connect(ac.destination); s.start();
    } catch {}
  }
  function sambar() {
    if (P.tanpaPetir) return;
    kilat = performance.now();
    const f = document.createElement('div'); f.id = 'kilat'; document.body.append(f); setTimeout(() => f.remove(), 450);
    setTimeout(guntur, 300 + Math.random() * 1200);
  }
  function ganti(jenis) {
    if (!jenis && P.cuacaPilih && P.cuacaPilih !== 'auto') { badai = P.cuacaPilih === 'badai'; if (P.weather !== (badai ? 'hujan' : P.cuacaPilih)) window.setWeather?.(badai ? 'hujan' : P.cuacaPilih); return; }
    const r = Math.random(), k = jenis || (r < .5 ? 'cerah' : r < .7 ? 'mendung' : r < .87 ? 'hujan' : 'badai');
    badai = k === 'badai'; petir = 3;
    const w = badai ? 'hujan' : k;
    if (P.weather !== w) window.setWeather?.(w);
    if (badai) window.toast?.('Badai petir datang. Untung kerjanya dari rumah.');
  }
  setInterval(() => {
    if (document.hidden || window.tunggu?.()) return;
    if (P.cuacaPilih === 'badai') badai = true;
    if (--sisa <= 0) { sisa = 80 + Math.random() * 130; ganti(); }
    if (badai && P.weather !== 'hujan') badai = false;
    if (badai && --petir <= 0) { petir = 5 + Math.random() * 9; sambar(); }
  }, 1000);
  return {
    ganti, badai: () => badai,
    kilat: () => performance.now() - kilat < 260,
    // dua lembar gorden; tiap lembar berporos di sisi luar supaya melebar ke tengah saat ditutup
    gorden(T, induk, clickables, m, tie, di) {
      if (!di) gorden = [];
      const { x = -2.4, y = 2.15, z = -3.31, lebar = 1.72 } = di || {};
      gorden.push(...[-1, 1].map(side => {
        const g = new T.Group(); g.position.set(x + side * lebar, y, z); g.userData.pol = di ? lebar / 1.72 : 1;
        for (let f = 0; f < 3; f++) { const lipat = new T.Mesh(new T.BoxGeometry(.14, 1.88, .09), m); lipat.position.set(-side * (.07 + f * .13), 0, f % 2 ? .03 : -.02); lipat.castShadow = true; g.add(lipat); }
        const ikat = new T.Mesh(new T.BoxGeometry(.4, .06, .14), tie); ikat.position.set(-side * .2, -.33, 0); g.add(ikat);
        g.userData.ikat = ikat; g.traverse(o => { if (o.isMesh) o.userData.act = 'gorden'; }); induk.add(g); clickables.push(g); return g;
      }));
      tutup = P.gorden ? 1 : 0;
    },
    tarik() { P.gorden = !P.gorden; save(); window.say?.(P.gorden ? 'Gorden ditutup.' : 'Gorden dibuka.'); window.beep?.('click'); },
    tick(dt) {
      tutup += ((P.gorden ? 1 : 0) - tutup) * Math.min(1, dt * 5);
      for (const g of gorden) { g.scale.x = 1 + tutup * 3.35 * g.userData.pol; g.userData.ikat.visible = tutup < .1; }
    }
  };
})();
