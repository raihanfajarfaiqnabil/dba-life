/* Usil ringan: lempar bantal ke Kakak tutor (aduh, marah, ngambek, bisa dibujuk) dan tepok jidat sendiri.
   Gaya kartun: tidak ada luka. */
window.Usil = (() => {
  let T, pillow = null, throwing = null, hits = 0, sulk = 0, flinch = 0, panel = null, ac = null, busy = 0;
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const vol = () => P.mute ? 0 : (P.vol?.sfx ?? .8);
  // bunyi "buk"/"plak" dan seruan pendek
  function thud(slap) {
    if (!vol()) return;
    try {
      ac ||= new AudioContext(); ac.resume();
      const t = ac.currentTime, len = slap ? .09 : .22, buf = ac.createBuffer(1, Math.ceil(ac.sampleRate * len), ac.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3);
      const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
      s.buffer = buf; f.type = slap ? 'highpass' : 'lowpass'; f.frequency.value = slap ? 1400 : 420; g.gain.value = .7 * vol(); s.connect(f).connect(g).connect(ac.destination); s.start();
      const o = ac.createOscillator(), h = ac.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(slap ? 520 : 190, t); o.frequency.exponentialRampToValueAtTime(slap ? 260 : 70, t + .18);
      h.gain.setValueAtTime(.18 * vol(), t); h.gain.exponentialRampToValueAtTime(.001, t + .2); o.connect(h).connect(ac.destination); o.start(); o.stop(t + .22);
    } catch {}
  }
  const tutorName = () => window.Kakak?.pilih().nama || 'Kak Dini';
  const tutorMale = () => (window.Kakak?.pilih().look || 'dini')[0] === 'm';
  const voice = (text, male) => { if (!P.mute) window.speak?.(text, male ? 'male' : 'female'); };
  const tutorSay = text => { window.say?.(`${tutorName()}: ${text}`); voice(text, tutorMale()); };
  const icons = (name, color, n = 6) => window.Warga?.hearts(n, name, color);
  const yaw = (from, to) => Math.atan2(-(to.x - from.x), -(to.z - from.z));
  const ready = () => typeof Room3D !== 'undefined' && Room3D.isActive() && !window.tunggu?.() && document.querySelector('#os').style.display !== 'block' && performance.now() > busy;

  // gerakan lengan kanan: ayun lempar atau tepuk dahi
  function arm(actor, kind, dur) {
    const start = performance.now();
    const fn = () => {
      const u = (performance.now() - start) / 1000 / dur;
      if (u >= 1) { if (actor.pose === fn) actor.pose = null; return; }
      const g = actor.group, f = new T.Vector3(0, 0, 1).applyQuaternion(g.getWorldQuaternion(new T.Quaternion())), side = new T.Vector3(f.z, 0, -f.x), base = g.getWorldPosition(new T.Vector3());
      const at = (fw, sd, y) => base.clone().addScaledVector(f, fw).addScaledVector(side, sd).setY(y);
      if (kind === 'lempar') {
        const swing = Math.min(1, Math.max(0, (u - .3) * 3));
        Human.aim(actor, 'R_UpperArm', 'R_Forearm', at(-.25 + swing * .75, -.3, 1.55));
        Human.aim(actor, 'R_Forearm', 'R_Hand', at(-.35 + swing * 1.2, -.2, 1.85 - swing * .5));
      } else {
        const tap = Math.abs(Math.sin(u * Math.PI * 2));
        Human.aim(actor, 'R_UpperArm', 'R_Forearm', at(.3, -.3, 1.3));
        Human.aim(actor, 'R_Forearm', 'R_Hand', at(.22 - tap * .1, -.03, 1.66));
      }
    };
    actor.pose = fn;
  }

  function throwPillow() {
    if (!ready()) return;
    const d = Room3D.duo(); if (!d?.actor) return;
    if (!d.tutor?.visible) return window.toast?.(`${tutorName()} sedang tidak ada di kamar.`);
    busy = performance.now() + 1600; T = window.THREE;
    Room3D.stand?.();
    d.player.rotation.y = yaw(d.player.position, d.tutor.position);
    if (!pillow) {
      pillow = new T.Mesh(new T.SphereGeometry(.2, 20, 14), new T.MeshStandardMaterial({ color: 0xf8fafc, roughness: .95 }));
      pillow.scale.set(1.25, .55, .9); pillow.castShadow = true;
    }
    arm(d.actor, 'lempar', .8);
    setTimeout(() => {
      d.scene.add(pillow); pillow.visible = true;
      const from = d.player.position.clone().setY(1.6), to = d.tutor.position.clone().setY(1.5);
      throwing = { from, to, at: performance.now(), hit: false };
    }, 320);
  }

  function hit(d) {
    hits++; thud(false); window.Suara?.aduh(P.kakak !== 'raka'); flinch = .5; d.tutorActor?.emote?.('kaget', 1.6); icons('fa-burst', '#fbbf24', 4);
    closePanel();
    if (hits === 1 && !sulk) tutorSay(pick(['Aduh! Hei, kaget tahu!', 'Aww! Bantalnya kena muka!', 'Eh! Kok aku yang dilempar?']));
    else if (hits === 2) { tutorSay(pick(['Aduh, sakit! Jangan diulang, ya!', 'Ih, kamu ini! Aku lagi serius!'])); setTimeout(() => icons('fa-face-angry', '#f87171'), 300); }
    else { sulk = hits; d.tutorActor?.emote?.('sedih', 4); icons('fa-face-angry', '#f87171', 9); tutorSay(pick(['Sudah! Aku ngambek. Belajar saja sendiri!', 'Huh! Aku tidak mau bicara sama kamu!'])); setTimeout(openPanel, 900); }
  }

  function closePanel() { panel?.remove(); panel = null; }
  function openPanel() {
    closePanel(); if (!sulk) return;
    panel = document.createElement('div'); panel.id = 'bujukBox';
    panel.innerHTML = `<b>${tutorName()} ngambek</b><div><button data-b="maaf">Minta maaf</button><button data-b="puji">Puji</button><button data-b="kopi" class="pri">Traktir kopi Rp5.000</button><button data-b="x" aria-label="Tutup">Nanti</button></div>`;
    document.body.append(panel);
    panel.querySelectorAll('button').forEach(b => b.onclick = () => bujuk(b.dataset.b));
  }
  function bujuk(k) {
    const d = Room3D.duo();
    if (k === 'x') return closePanel();
    if (k === 'kopi' && P.money < 5000) return window.toast?.('Saldo RAIE belum cukup untuk traktir.', true);
    if (k === 'kopi') { P.money -= 5000; save(); window.hud?.(); }
    if (k !== 'kopi') sulk -= k === 'maaf' ? 2 : 1;
    if (k === 'kopi' || sulk <= 1) {
      sulk = hits = 0; closePanel(); d.tutorActor?.emote?.('senyum', 3); icons('fa-heart', '#fb7185');
      tutorSay(k === 'kopi' ? 'Wah, kopi! Ya sudah, aku maafkan. Yuk lanjut belajar.' : 'Hmm... ya sudah, aku maafkan. Jangan usil lagi, ya.');
    } else tutorSay(k === 'maaf' ? pick(['Maaf doang? Belum cukup.', 'Hmm, yang tulus dong minta maafnya.']) : pick(['Jangan gombal. Aku masih kesal.', 'Pujianmu belum mempan.']));
  }

  function facepalm() {
    if (!ready()) return;
    const d = Room3D.duo(); if (!d?.actor) return;
    busy = performance.now() + 1500; T = window.THREE; Room3D.stand?.();
    arm(d.actor, 'tepok', 1.1);
    setTimeout(() => { thud(true); d.actor.emote?.('kaget', 1.2); const t = pick(['Aduh, lupa WHERE!', 'Ya ampun, typo lagi.', 'Aduh, lupa backup!']); window.say?.('Kamu: ' + t); voice(t, P.gender === 'm'); }, 330);
  }

  addEventListener('keydown', e => {
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('input,textarea,select')) return;
    const k = e.key.toLowerCase(); if (k === 'b') throwPillow(); else if (k === 'j') facepalm();
  });

  return {
    throwPillow, facepalm, openPanel, sulking: () => !!sulk,
    // dipanggil tiap frame oleh Room3D; true = Usil yang mengatur Kakak saat ini
    frame(dt, d) {
      if (throwing) {
        const u = Math.min(1, (performance.now() - throwing.at) / 450);
        pillow.position.lerpVectors(throwing.from, throwing.to, u); pillow.position.y += Math.sin(u * Math.PI) * .45; pillow.rotation.z += dt * 9;
        if (u >= 1) {
          if (!throwing.hit) { throwing.hit = true; hit(d); throwing.from = throwing.to.clone(); throwing.to = d.tutor.position.clone().add(new T.Vector3(.5, .1, .5)); throwing.at = performance.now(); }
          else { throwing = null; setTimeout(() => { if (!throwing) pillow.visible = false; }, 1200); }
        }
      }
      if (flinch > 0) { flinch -= dt; d.tutor.rotation.z = Math.sin(flinch * 22) * flinch * .22; if (flinch <= 0) d.tutor.rotation.z = 0; }
      if (sulk && !throwing) {   // ngambek: membelakangi pemain
        d.tutor.rotation.y = yaw(d.tutor.position, d.player.position) + Math.PI;
        d.tutorActor?.play('idle'); return true;
      }
      if (!sulk && panel) closePanel();
      return false;
    }
  };
})();
