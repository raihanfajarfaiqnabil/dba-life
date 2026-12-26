/* ---------- Suara sehari-hari, petir, efek uang, pintu, garis arahan, tema rumah, layar penuh ---------- */
(() => {
  let ctx = null;
  const vol = () => P.mute ? 0 : (P.vol?.sfx ?? .8);
  const audio = () => { ctx ||= new AudioContext(); ctx.resume(); return ctx; };
  function tone(f, dur, { at = 0, type = 'sine', gain = .08, to } = {}) {
    if (vol() <= .01) return;
    try {
      const a = audio(), t = a.currentTime + at, o = a.createOscillator(), g = a.createGain();
      o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(gain * vol(), t + Math.min(.03, dur / 4)); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
      o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + .02);
    } catch {}
  }
  function noise(dur, freq, { at = 0, gain = .1, type = 'lowpass' } = {}) {
    if (vol() <= .01) return;
    try {
      const a = audio(), b = a.createBuffer(1, Math.ceil(a.sampleRate * dur), a.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(Math.sin(Math.PI * Math.min(1, i / d.length + .02)), .6) * (1 - i / d.length);
      const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
      s.buffer = b; f.type = type; f.frequency.value = freq; g.gain.value = gain * vol();
      s.connect(f).connect(g).connect(a.destination); s.start(a.currentTime + at);
    } catch {}
  }
  const Sfx = window.Sfx = {
    step: run => { noise(.09, run ? 900 : 620, { gain: run ? .5 : .32 }); tone(run ? 120 : 95, .07, { gain: .05 }); },
    hurt: () => { tone(420, .22, { type: 'sawtooth', gain: .05, to: 190 }); noise(.12, 500, { gain: .4 }); },
    type: () => { for (let i = 0; i < 4; i++) noise(.025, 3500, { at: i * .09 + Math.random() * .05, gain: .25, type: 'highpass' }); },
    snore: () => { noise(1.3, 260, { gain: .45 }); tone(78, 1.2, { type: 'sawtooth', gain: .025, to: 96 }); tone(520, .7, { at: 1.5, gain: .008, to: 380 }); },
    thunder: () => { noise(.25, 3000, { gain: .5 }); noise(2.8, 160, { at: .15, gain: 1.1 }); noise(1.6, 90, { at: 1.4, gain: .8 }); },
    coin: () => [988, 1319, 1568, 2093].forEach((f, i) => tone(f, .22, { at: i * .07, type: 'triangle', gain: .07 })),
    door: open => { tone(open ? 190 : 240, .35, { type: 'sawtooth', gain: .022, to: open ? 310 : 130 }); noise(.12, 700, { at: open ? 0 : .32, gain: .5 }); }
  };
  const room = () => typeof Room3D !== 'undefined' && Room3D.isActive() && $('#os').style.display !== 'block';

  /* uang masuk: koin berbunyi dan angka melayang */
  let money = null, last = 0;
  setInterval(() => {
    if (money !== null && P.money > money && P.named) {
      Sfx.coin();
      const d = document.createElement('div'); d.className = 'moneyfx';
      d.innerHTML = `<i class="fa-solid fa-coins"></i> +Rp${(P.money - money).toLocaleString('id')}`;
      document.body.append(d); setTimeout(() => d.remove(), 2200);
      Warga.hearts(8, 'fa-coins', '#fbbf24');
    }
    money = P.money;
  }, 600);

  /* ketikan, dengkur, petir */
  let nextSnore = 0, nextBolt = Date.now() + 25000;
  setInterval(() => {
    const now = Date.now(), r = room(), st = r ? Room3D.state() : '';
    if (st === 'type') Sfx.type();
    if (st === 'sleep' && now > nextSnore) { nextSnore = now + 3600; Sfx.snore(); }
    if (P.weather === 'hujan' && now > nextBolt && !document.body.classList.contains('cine-on')) {
      nextBolt = now + 14000 + Math.random() * 25000;
      const f = document.createElement('div'); f.className = 'bolt'; document.body.append(f); setTimeout(() => f.remove(), 900);
      setTimeout(Sfx.thunder, 350 + Math.random() * 700);
    }
  }, 420);
  document.addEventListener('keydown', e => { if (e.target.matches?.('#os input, #os textarea') && e.key.length === 1) Sfx.type(); });

  /* pintu dan arahan */
  const door = document.createElement('button'); door.id = 'doorBtn'; door.hidden = true;
  door.onclick = () => { Sfx.door(Room3D.door()); paint(); };
  const skip = document.createElement('button'); skip.id = 'guideSkip'; skip.hidden = true; skip.innerHTML = '<i class="fa-solid fa-forward"></i> Lewati arahan';
  skip.onclick = () => { P.guideOff = 1; save(); Room3D.guide(null); skip.hidden = true; };
  const paint = () => door.innerHTML = `<i class="fa-solid fa-door-${Room3D.doorOpen() ? 'closed' : 'open'}"></i> ${Room3D.doorOpen() ? 'Tutup' : 'Buka'} pintu`;
  document.body.append(door, skip);
  setInterval(() => {
    const busy = $('#creator') || $('#tutCard') || $('#storyOverlay') || $('#stylePanel') || !$('#modal').hidden || window.Kasih?.quiet();
    const r = room() && !busy, p = r && Room3D.position();
    door.hidden = !(p && p.x < -2.4 && p.z < -.4 && p.z > -3.4);
    if (!door.hidden) paint();
    const q = r && !P.guideOff && P.named ? QuestSys.current?.() : null;
    const far = q?.roomSpot && Room3D.guide(q.roomSpot);
    if (!q?.roomSpot) Room3D.guide?.(null);
    skip.hidden = !far;
  }, 300);

  /* rumah khas Indonesia */
  const HOUSES = [['kost', 'Kost modern', 'Kamar anak kota'], ['desa', 'Rumah desa', 'Dinding anyaman bambu, tegel lama'], ['joglo', 'Joglo Jawa', 'Ukiran kayu jati dan gunungan'], ['gedongan', 'Rumah gedongan', 'Marmer, emas, lampu kristal']];
  window.openHouses = () => {
    const m = $('#modal');
    m.innerHTML = `<div class="mbox" style="max-width:420px"><div class="row"><b style="flex:1"><i class="fa-solid fa-house-chimney"></i> Gaya rumah</b><button data-x aria-label="Tutup"><i class="fa-solid fa-xmark"></i></button></div>
      ${HOUSES.map(([k, n, d]) => `<button data-house="${k}" class="${(P.house || 'kost') === k ? 'pri' : ''}" style="display:block;width:100%;text-align:left;margin-top:8px"><b>${n}</b><br><small>${d}</small></button>`).join('')}</div>`;
    m.hidden = false;
    $('[data-x]', m).onclick = () => m.hidden = true;
    $$('[data-house]', m).forEach(b => b.onclick = () => { P.house = b.dataset.house; save(); Room3D.syncProps(); Sfx.door(true); m.hidden = true; });
  };

  /* layar penuh dan mendatar */
  const touch = matchMedia('(pointer: coarse)').matches;
  const full = () => {
    const el = document.documentElement;
    if (!document.fullscreenElement) el.requestFullscreen?.({ navigationUI: 'hide' }).then(() => screen.orientation?.lock?.('landscape').catch(() => {})).catch(() => {});
    else screen.orientation?.lock?.('landscape').catch(() => {});
  };
  document.addEventListener('click', function first() { if (Date.now() - last < 1000) return; last = Date.now(); full(); document.removeEventListener('click', first, true); }, true);
  if (touch) {
    const rot = document.createElement('div'); rot.id = 'rotate';
    rot.innerHTML = '<i class="fa-solid fa-mobile-screen-button"></i><b>Putar HP ke posisi mendatar</b><span>Game ini dimainkan dalam mode layar penuh mendatar.</span><button data-full class="pri">Layar penuh</button><button data-skip2>HP-ku tidak bisa diputar</button>';
    document.body.append(rot);
    rot.querySelector('[data-full]').onclick = full;
    rot.querySelector('[data-skip2]').onclick = () => rot.remove();
  }

  /* tombol menu cepat: kenalan, baju, rumah */
  new MutationObserver(() => {
    const box = $('#mLap', $('#modal'))?.closest('.mbox');
    if (!box || box.querySelector('#mWarga')) return;
    const row = document.createElement('div'); row.className = 'row';
    row.innerHTML = '<button id="mWarga" style="flex:1"><i class="fa-solid fa-users"></i> Warga & teman</button><button id="mStyle" style="flex:1"><i class="fa-solid fa-shirt"></i> Baju & badan</button><button id="mHouse" style="flex:1"><i class="fa-solid fa-house-chimney"></i> Gaya rumah</button>';
    box.firstElementChild.after(row);
    const m = $('#modal');
    row.querySelector('#mWarga').onclick = () => Warga.openPeople();
    const lob = Object.assign(document.createElement('button'), { id: 'mLobby', innerHTML: '<i class="fa-solid fa-mountain-sun"></i> Lobi' });
    lob.onclick = () => { m.hidden = true; if (World3D.isActive()) World3D.exit(); setTimeout(() => window.Lobby?.open(), 300); };
    row.append(lob);
    row.querySelector('#mStyle').onclick = () => { m.hidden = true; if (World3D.isActive()) World3D.exit(); setTimeout(() => Warga.openStyle(), 400); };
    row.querySelector('#mHouse').onclick = () => openHouses();
  }).observe($('#modal'), { childList: true, subtree: true });
})();
