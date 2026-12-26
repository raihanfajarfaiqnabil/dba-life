/* Alur awal: ketuk mulai (layar penuh dan mendatar), pilihan setelah prolog, bangun tidur pelan-pelan, dan petunjuk tombol. */
window.Mulai = (() => {
  const tunggu = ms => new Promise(r => setTimeout(r, ms));
  const sentuh = () => matchMedia('(pointer: coarse)').matches;
  let tegakSaja = false;

  function layarLebar() {
    try {
      const d = document.documentElement, minta = d.requestFullscreen || d.webkitRequestFullscreen;
      const janji = !document.fullscreenElement && minta ? minta.call(d) : null;
      const kunci = () => { if (sentuh() && P.orient !== 'portrait') screen.orientation?.lock?.('landscape').catch(() => {}); };
      janji?.then ? janji.then(kunci).catch(() => {}) : kunci();
    } catch {}
  }
  function cekPutar() {
    const perlu = sentuh() && innerHeight > innerWidth && P.orient !== 'portrait' && !tegakSaja && !document.querySelector('#gerbangMulai') && !document.activeElement?.matches('input,textarea');
    let d = document.querySelector('#putarHp');
    if (perlu && !d) {
      d = document.createElement('div'); d.id = 'putarHp';
      d.innerHTML = '<i class="fa-solid fa-mobile-screen-button"></i><b>Putar HP-mu ke samping</b><p>DBA Life dimainkan mendatar.</p><button data-penuh><i class="fa-solid fa-expand"></i> Layar penuh mendatar</button><button data-tegak class="kecil">HP tidak bisa diputar? Main tegak dulu</button>';
      d.querySelector('[data-penuh]').onclick = layarLebar; d.querySelector('[data-tegak]').onclick = () => { tegakSaja = true; d.remove(); };
      document.body.append(d);
    } else if (!perlu) d?.remove();
  }
  function gerbang() {
    const d = document.createElement('div'); d.id = 'gerbangMulai';
    d.innerHTML = '<h1>DBA LIFE</h1><p>Database Administrator Simulator<br><small>Powered by Raihan Evermore</small></p><button><i class="fa-solid fa-play"></i> Ketuk untuk mulai</button><small>Layar penuh dan mendatar</small>';
    d.onclick = () => { layarLebar(); d.remove(); if (typeof splashShownAt !== 'undefined') splashShownAt = performance.now(); };
    document.body.append(d);
  }

  /* ----- sesudah prolog: lobi dulu atau langsung main ----- */
  function main() { if (!P.tut) window.Tutorial?.start(); else window.Bareng?.pagi(); }
  function pilihLanjut() {
    const d = document.createElement('div'); d.id = 'pilihLanjut';
    d.innerHTML = '<div><h2>Prolog selesai</h2><p>Kamu tertidur di kasurmu sendiri. Mau ke mana dulu?</p><button class="pri" data-main><i class="fa-solid fa-bed"></i> Bangun dan main</button><button data-lobi><i class="fa-solid fa-house"></i> Ke lobi dulu</button></div>';
    document.body.append(d);
    d.querySelector('[data-main]').onclick = () => { d.remove(); main(); };
    d.querySelector('[data-lobi]').onclick = () => { d.remove(); window.Lobby?.open(); };
  }

  /* ----- bangun tidur: menggeliat, menguap, duduk di tepi kasur, baru berdiri ----- */
  let lewati = false;
  async function urutanBangun() {
    const a = () => Room3D.duo().actor; if (!a()) return tunggu(1500);
    lewati = false;
    const tombol = Object.assign(document.createElement('button'), { id: 'lewatiBangun', onclick: () => { lewati = true; } }); tombol.innerHTML = '<i class="fa-solid fa-forward"></i> Langsung berdiri'; document.body.append(tombol);
    const jeda = async ms => { for (let t = 0; t < ms && !lewati; t += 150) await tunggu(150); };
    const sub = Object.assign(document.createElement('div'), { id: 'teksBangun' }); sub.setAttribute('role', 'status'); document.body.append(sub);
    const bilang = (teks, ms) => { if (lewati) return; sub.textContent = teks; return jeda(ms); };
    // selama bangun tidur hanya adegannya yang tampil: tombol dan HUD disembunyikan dulu
    const sembunyi = [];
    for (let el = document.querySelector('#scene canvas'); el && el !== document.body; el = el.parentElement) for (const s of el.parentElement.children) if (s !== el && s !== sub && s !== tombol && !/SCRIPT|STYLE/.test(s.tagName)) { sembunyi.push([s, s.style.visibility]); s.style.visibility = 'hidden'; }
    const p = Room3D.position(); if (p) Room3D.sorot?.([p.x + 2.3, 2.1, p.z + 1.5], [p.x + .2, .75, p.z]);
    const T = window.THREE;
    // lengan: 'regang' ke atas, 'kucek' ke wajah
    const pose = jenis => () => {
      const x = a(), t = n => x?.group.getObjectByName('Bip01_' + n); if (!x || !t('Head')) return;
      x.group.updateMatrixWorld(true);
      const q = x.group.getWorldQuaternion(new T.Quaternion()), depan = new T.Vector3(0, 0, 1).applyQuaternion(q).setY(0).normalize(), kanan = new T.Vector3(-depan.z, 0, depan.x);
      const kepala = t('Head').getWorldPosition(new T.Vector3()), goyang = Math.sin(performance.now() / 260) * .03;
      for (const [s, k] of [['L', -1], ['R', 1]]) {
        const bahu = t(s + '_UpperArm').getWorldPosition(new T.Vector3());
        const siku = jenis === 'regang' ? bahu.clone().addScaledVector(kanan, k * .22).add(new T.Vector3(0, .22 + goyang, 0)) : bahu.clone().addScaledVector(depan, .2).addScaledVector(kanan, k * .08).add(new T.Vector3(0, -.14, 0));
        Human.aim(x, s + '_UpperArm', s + '_Forearm', siku); x.group.updateMatrixWorld(true);
        const tangan = jenis === 'regang' ? bahu.clone().addScaledVector(kanan, k * .12).add(new T.Vector3(0, .62 + goyang, 0)) : kepala.clone().addScaledVector(depan, .13).addScaledVector(kanan, k * (.05 + goyang)).add(new T.Vector3(0, .02, 0));
        Human.aim(x, s + '_Forearm', s + '_Hand', tangan); x.group.updateMatrixWorld(true);
      }
    };
    const pasang = jenis => { const x = a(); if (x) x.pose = jenis ? pose(jenis) : null; };
    try {
      a().emote?.('ngantuk', 9);
      await bilang('Mmm… jam berapa ini…', 2400);
      pasang('kucek'); await bilang('Lima menit lagi… eh, tidak boleh.', 2400);
      a()?.emote?.('kaget', 1.6); pasang('regang'); window.Suara?.lega(); await bilang('Hoaaaam…', 2200);
      pasang(null); const k = Room3D.kasurTepi?.(); if (k && !lewati) Room3D.bangku(k.x, k.y, k.z, k.yaw);
      a()?.emote?.('ngantuk', 3); await bilang('Duduk dulu. Nyawanya belum kumpul.', 2200);
      pasang('regang'); await bilang('Regangkan punggung… krek. Nah.', 2400);
      pasang(null); window.Suara?.napas(1); a()?.emote?.('senyum', 4); await bilang('Haaah… oke. Hari baru, ayo mulai.', 2000);
    } finally { pasang(null); tombol.remove(); sub.remove(); sembunyi.forEach(([s, v]) => { s.style.visibility = v; }); Room3D.sorot?.(null); }
  }

  /* ----- petunjuk tombol sesuai keadaan ----- */
  function petunjuk() {
    let d = document.querySelector('#petunjuk');
    if (!d) { d = document.createElement('div'); d.id = 'petunjuk'; d.setAttribute('aria-live', 'polite'); document.body.append(d); }
    const tutup = typeof Room3D === 'undefined' || !Room3D.isActive() || document.querySelector('#creator,#lobby,#storyOverlay,#gerbangMulai,#putarHp,#pilihLanjut,#langkahPanel,#barengPanel,.pergiBar,#phoneWrap:not([hidden]),#bootSplash,#lewatiBangun') || document.querySelector('#os')?.style.display === 'block' || !document.querySelector('#modal')?.hidden;
    let teks = '';
    if (!tutup) {
      const n = Room3D.nearby(), pakai = sentuh() ? 'Ketuk tombol biru' : 'Tekan E atau klik tombol biru';
      if (n?.act === 'standUp') teks = sentuh() ? 'Mau berdiri? Ketuk tombol biru “Bangun / berdiri”.' : 'Mau berdiri? Tekan Spasi atau E.';
      else if (n?.act === 'laptop') teks = `${pakai} untuk duduk dan membuka laptop.`;
      else if (n) teks = `${pakai}: ${n.label}.`;
      else if ((P.petunjukJalan || 0) < 40) { P.petunjukJalan = (P.petunjukJalan || 0) + 1; teks = sentuh() ? 'Geser tombol analog untuk berjalan. Dekati benda untuk memakainya.' : 'WASD untuk berjalan, Shift lari, Spasi lompat. Dekati benda untuk memakainya.'; }
    }
    d.textContent = teks; d.hidden = !teks;
  }

  addEventListener('DOMContentLoaded', () => {
    gerbang(); setInterval(() => { cekPutar(); petunjuk(); }, 600);
    addEventListener('orientationchange', () => setTimeout(cekPutar, 250));
  });
  return { layarLebar, pilihLanjut, main, urutanBangun };
})();
