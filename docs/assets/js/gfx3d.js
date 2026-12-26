/* ---------- Gfx3D: Universal PBR, Procedural Texture, IBL, Custom Shader, Post-Processing & Particle Engine (Three.js r160) ---------- */
const Gfx3D = (() => {
  const isMobile = () => (typeof innerWidth !== 'undefined' && innerWidth < 820) ||
    (typeof navigator !== 'undefined' && /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent));

  let loadPromise = null;
  const addons = {};
  const texCache = new Map();
  const envCache = new Map();
  const shaderUniforms = [];
  let contactTex = null;

  function quality() {
    if (typeof P !== 'undefined' && (P.gfx === 'low' || P.gfx === 'high')) return P.gfx;
    return isMobile() ? 'low' : 'high';
  }
  function setQuality(mode) {
    const m = mode === 'high' ? 'high' : 'low';
    if (typeof P !== 'undefined') P.gfx = m;
    try { dispatchEvent(new CustomEvent('gfx-quality-change', { detail: m })); } catch {}
    return m;
  }
  function toggleQuality() { return setQuality(quality() === 'high' ? 'low' : 'high'); }

  async function load() {
    if (window.THREE && window.THREE.SRGBColorSpace && addons.EffectComposer) return window.THREE;
    if (loadPromise) return loadPromise;
    loadPromise = (async () => {
      try {
        const mod = await import('three');
        const T = Object.assign({}, mod);
        window.THREE = T;
        // Muat addon post-processing & refleksi secara paralel (aman bila gagal sebagian)
        const paths = [
          ['EffectComposer', 'three/addons/postprocessing/EffectComposer.js'],
          ['RenderPass', 'three/addons/postprocessing/RenderPass.js'],
          ['UnrealBloomPass', 'three/addons/postprocessing/UnrealBloomPass.js'],
          ['SSAOPass', 'three/addons/postprocessing/SSAOPass.js'],
          ['OutputPass', 'three/addons/postprocessing/OutputPass.js'],
          ['Reflector', 'three/addons/objects/Reflector.js']
        ];
        await Promise.all(paths.map(async ([name, url]) => {
          try {
            const m = await import(url);
            if (m[name]) addons[name] = m[name];
          } catch {}
        }));
        return T;
      } catch (e) {
        loadPromise = null;
        throw e;
      }
    })();
    return loadPromise;
  }

  /* ---------- Utilitas Matematika & Spring Physics ---------- */
  function damp(cur, target, lambda, dt) {
    const k = 1 - Math.exp(-lambda * Math.min(0.05, Math.max(0, dt)));
    return cur + (target - cur) * k;
  }
  function dampAngle(cur, target, lambda, dt) {
    let diff = target - cur;
    diff = Math.atan2(Math.sin(diff), Math.cos(diff));
    return cur + diff * (1 - Math.exp(-lambda * Math.min(0.05, Math.max(0, dt))));
  }
  class Spring {
    constructor(val = 0) { this.x = val; this.v = 0; }
    step(target, dt, stiffness = 140, damping = 16) {
      const h = Math.min(0.05, Math.max(0.001, dt));
      const a = (target - this.x) * stiffness - this.v * damping;
      this.v += a * h;
      this.x += this.v * h;
      return this.x;
    }
  }

  /* ---------- PRNG Deterministik untuk Tekstur Prosedural ---------- */
  function rng(seed) {
    let s = (seed >>> 0) || 1337;
    return () => { s = (Math.imul(1664525, s) + 1013904223) >>> 0; return s / 4294967296; };
  }
  function hexRgb(hex) {
    const n = typeof hex === 'number' ? hex : parseInt(String(hex || '#888888').replace('#', ''), 16) || 0x888888;
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const clamp255 = v => Math.max(0, Math.min(255, Math.round(v)));
  const rgbStr = (r, g, b, a = 1) => a < 1 ? `rgba(${clamp255(r)},${clamp255(g)},${clamp255(b)},${a})` : `rgb(${clamp255(r)},${clamp255(g)},${clamp255(b)})`;

  /* ---------- Pabrik Tekstur PBR Prosedural via HTML5 Canvas (Albedo + Roughness + Metalness + Bump) ---------- */
  function makeCanvas(size = 256) {
    const c = document.createElement('canvas'); c.width = c.height = size;
    return [c, c.getContext('2d')];
  }

  function makeTex(canvas, isColor, repeatX = 1, repeatY = 1, maxAniso = 4) {
    const T = window.THREE;
    const tx = new T.CanvasTexture(canvas);
    tx.wrapS = tx.wrapT = T.RepeatWrapping;
    tx.repeat.set(repeatX, repeatY);
    tx.anisotropy = Math.min(quality() === 'high' ? 8 : 4, maxAniso || 4);
    if (isColor && T.SRGBColorSpace) tx.colorSpace = T.SRGBColorSpace;
    tx.needsUpdate = true;
    return tx;
  }

  function pbr(preset, opts = {}) {
    const T = window.THREE;
    const baseHex = opts.color ?? {
      wood: 0x7c5536, plaster: 0x26344a, fabric: 0x334155, marble: 0x94a3b8,
      slate: 0x334155, asphalt: 0x252b36, concrete: 0x6b7280, grass: 0x3d7a44,
      metal: 0x8b99ab, bark: 0x5c3d28, foliage: 0x2f7d42, brick: 0x6b3a2e,
      skin: 0xf2c29b, rug: 0x233046
    }[preset] ?? 0x888888;
    const rx = opts.repeatX ?? opts.repeat ?? 1;
    const ry = opts.repeatY ?? opts.repeat ?? 1;
    const sz = opts.size || (isMobile() ? 128 : 256);
    const key = `${preset}|${baseHex}|${rx}x${ry}|${sz}`;
    if (texCache.has(key)) return texCache.get(key);

    const [r, g, b] = hexRgb(baseHex);
    const rand = rng((baseHex ^ preset.length * 7919) >>> 0);
    const [cDiff, d] = makeCanvas(sz);
    const [cRough, rg] = makeCanvas(sz);
    const [cBump, bp] = makeCanvas(sz);
    const [cMetal, mt] = makeCanvas(sz);

    // Dasar warna & roughness/metalness per tipe bahan
    const baseRough = {
      wood: 185, plaster: 222, fabric: 235, marble: 58, slate: 175, asphalt: 218,
      concrete: 215, grass: 230, metal: 68, bark: 238, foliage: 170, brick: 225, skin: 192, rug: 242
    }[preset] ?? 180;
    const baseMetal = preset === 'metal' ? 215 : 6;

    d.fillStyle = rgbStr(r, g, b); d.fillRect(0, 0, sz, sz);
    rg.fillStyle = rgbStr(baseRough, baseRough, baseRough); rg.fillRect(0, 0, sz, sz);
    bp.fillStyle = 'rgb(128,128,128)'; bp.fillRect(0, 0, sz, sz);
    mt.fillStyle = rgbStr(baseMetal, baseMetal, baseMetal); mt.fillRect(0, 0, sz, sz);

    // Variasi gradien tonal alami halus
    const grad = d.createLinearGradient(0, 0, sz, sz);
    grad.addColorStop(0, rgbStr(r + 14, g + 14, b + 12, 0.16));
    grad.addColorStop(0.5, rgbStr(r, g, b, 0));
    grad.addColorStop(1, rgbStr(r - 16, g - 16, b - 14, 0.18));
    d.fillStyle = grad; d.fillRect(0, 0, sz, sz);

    if (preset === 'wood') {
      // Serat kayu, sambungan papan, simpul tipis, dan variasi kilap
      const planks = 4, ph = sz / planks;
      for (let p = 0; p < planks; p++) {
        const y0 = p * ph, tint = (rand() - 0.5) * 20;
        d.fillStyle = rgbStr(r + tint, g + tint * 0.85, b + tint * 0.7, 0.45);
        d.fillRect(0, y0, sz, ph);
        rg.fillStyle = rgbStr(baseRough + (rand() - 0.5) * 26, baseRough, baseRough);
        rg.fillRect(0, y0, sz, ph);
        for (let i = 0; i < 42; i++) {
          const y = y0 + rand() * ph, v = (rand() - 0.5) * 26;
          d.strokeStyle = rgbStr(r + v, g + v * 0.8, b + v * 0.65, 0.35);
          d.lineWidth = 1 + rand() * 1.8;
          d.beginPath();
          d.moveTo(0, y);
          d.bezierCurveTo(sz * 0.33, y + (rand() - 0.5) * 5, sz * 0.66, y + (rand() - 0.5) * 5, sz, y);
          d.stroke();
          bp.strokeStyle = rgbStr(128 + v * 1.2, 128 + v * 1.2, 128 + v * 1.2, 0.4);
          bp.beginPath(); bp.moveTo(0, y); bp.lineTo(sz, y); bp.stroke();
        }
        // Celah antar papan
        d.fillStyle = 'rgba(0,0,0,0.34)'; d.fillRect(0, y0, sz, 2);
        bp.fillStyle = 'rgb(40,40,40)'; bp.fillRect(0, y0, sz, 2);
        rg.fillStyle = 'rgb(245,245,245)'; rg.fillRect(0, y0, sz, 2);
        const sx = Math.floor(rand() * sz);
        d.fillStyle = 'rgba(0,0,0,0.28)'; d.fillRect(sx, y0, 2, ph);
        bp.fillStyle = 'rgb(50,50,50)'; bp.fillRect(sx, y0, 2, ph);
      }
    } else if (preset === 'plaster' || preset === 'concrete') {
      const count = preset === 'concrete' ? 900 : 650;
      for (let i = 0; i < count; i++) {
        const x = rand() * sz, y = rand() * sz, rad = 1 + rand() * (preset === 'concrete' ? 5 : 4);
        const v = (rand() - 0.5) * (preset === 'concrete' ? 28 : 18);
        d.fillStyle = rgbStr(r + v, g + v, b + v, 0.18);
        d.beginPath(); d.arc(x, y, rad, 0, Math.PI * 2); d.fill();
        const bv = 128 + v * 1.8;
        bp.fillStyle = rgbStr(bv, bv, bv, 0.28);
        bp.fillRect(x, y, rad, rad);
        const rv = baseRough + (rand() - 0.5) * 28;
        rg.fillStyle = rgbStr(rv, rv, rv, 0.25);
        rg.fillRect(x, y, rad * 1.4, rad * 1.4);
      }
      if (preset === 'concrete') {
        // Garis nat trotoar + noda aus tipis
        d.strokeStyle = 'rgba(0,0,0,0.28)'; d.lineWidth = 2;
        d.strokeRect(1, 1, sz - 2, sz - 2);
        d.beginPath(); d.moveTo(0, sz / 2); d.lineTo(sz, sz / 2); d.stroke();
        bp.strokeStyle = 'rgb(55,55,55)'; bp.lineWidth = 2;
        bp.strokeRect(1, 1, sz - 2, sz - 2);
      }
      for (let i = 0; i < 2600; i++) {   // butiran kasar agar permukaan terlihat bertekstur
        const x = rand() * sz, y = rand() * sz, v = (rand() - 0.5) * 70, q = 1 + rand() * 1.6;
        d.fillStyle = rgbStr(r + v, g + v, b + v, 0.22); d.fillRect(x, y, q, q);
        bp.fillStyle = rgbStr(128 + v * 1.6, 128 + v * 1.6, 128 + v * 1.6, 0.55); bp.fillRect(x, y, q, q);
      }
    } else if (preset === 'fabric' || preset === 'rug') {
      const step = preset === 'rug' ? 4 : 6;
      for (let y = 0; y < sz; y += step) {
        const v = (y % (step * 2) === 0 ? 10 : -10);
        d.fillStyle = rgbStr(r + v, g + v, b + v, 0.22); d.fillRect(0, y, sz, 2);
        bp.fillStyle = rgbStr(128 + v * 2, 128 + v * 2, 128 + v * 2, 0.35); bp.fillRect(0, y, sz, 2);
      }
      for (let x = 0; x < sz; x += step) {
        const v = (x % (step * 2) === 0 ? 8 : -8);
        d.fillStyle = rgbStr(r + v, g + v, b + v, 0.18); d.fillRect(x, 0, 2, sz);
        bp.fillStyle = rgbStr(128 + v * 2, 128 + v * 2, 128 + v * 2, 0.3); bp.fillRect(x, 0, 2, sz);
      }
      if (preset === 'rug') {
        d.strokeStyle = rgbStr(r + 45, g + 45, b + 55, 0.38); d.lineWidth = 8;
        d.strokeRect(14, 14, sz - 28, sz - 28);
      }
    } else if (preset === 'marble') {
      for (let i = 0; i < 16; i++) {
        let x = rand() * sz, y = rand() * sz;
        d.strokeStyle = rgbStr(r + 52, g + 54, b + 60, 0.28);
        d.lineWidth = 0.8 + rand() * 2.2;
        rg.strokeStyle = 'rgb(110,110,110)'; rg.lineWidth = 2;
        d.beginPath(); d.moveTo(x, y);
        rg.beginPath(); rg.moveTo(x, y);
        for (let k = 0; k < 6; k++) {
          x += (rand() - 0.3) * 48; y += (rand() - 0.3) * 48;
          d.lineTo(x, y); rg.lineTo(x, y);
        }
        d.stroke(); rg.stroke();
      }
      // Nat ubin marmer halus
      d.strokeStyle = 'rgba(0,0,0,0.18)'; d.lineWidth = 1.5; d.strokeRect(0, 0, sz, sz);
      bp.strokeStyle = 'rgb(70,70,70)'; bp.lineWidth = 2; bp.strokeRect(0, 0, sz, sz);
    } else if (preset === 'slate' || preset === 'brick') {
      const rows = preset === 'brick' ? 8 : 4, cols = preset === 'brick' ? 4 : 2;
      const rh = sz / rows, cw = sz / cols;
      for (let row = 0; row < rows; row++) {
        const off = (row % 2) * (cw / 2);
        for (let col = -1; col <= cols; col++) {
          const x = col * cw + off, y = row * rh, v = (rand() - 0.5) * 26;
          d.fillStyle = rgbStr(r + v, g + v * 0.85, b + v * 0.8);
          d.fillRect(x + 2, y + 2, cw - 4, rh - 4);
          const rv = baseRough + (rand() - 0.5) * 32;
          rg.fillStyle = rgbStr(rv, rv, rv);
          rg.fillRect(x + 2, y + 2, cw - 4, rh - 4);
          bp.fillStyle = 'rgb(175,175,175)';
          bp.fillRect(x + 2, y + 2, cw - 4, rh - 4);
        }
      }
      // Mortar/nat
      for (let i = 0; i < 400; i++) {
        const x = rand() * sz, y = rand() * sz, v = (rand() - 0.5) * 22;
        d.fillStyle = rgbStr(r + v, g + v, b + v, 0.16); d.fillRect(x, y, 3, 3);
      }
    } else if (preset === 'asphalt') {
      for (let i = 0; i < 1600; i++) {
        const x = rand() * sz, y = rand() * sz, v = (rand() - 0.5) * 36;
        d.fillStyle = rgbStr(r + v, g + v, b + v, 0.42); d.fillRect(x, y, 2, 2);
        const bv = 128 + v * 2.2;
        bp.fillStyle = rgbStr(bv, bv, bv, 0.5); bp.fillRect(x, y, 2, 2);
        const rv = baseRough + (rand() - 0.5) * 40;
        rg.fillStyle = rgbStr(rv, rv, rv, 0.35); rg.fillRect(x, y, 3, 3);
      }
      for (let i = 0; i < 520; i++) {   // kerikil dan retakan
        const x = rand() * sz, y = rand() * sz, v = 20 + rand() * 75, q = 1.5 + rand() * 3;
        d.fillStyle = `rgba(${80 + v},${86 + v},${98 + v},0.25)`; d.beginPath(); d.ellipse(x, y, q, q * 0.7, rand() * 3, 0, 7); d.fill();
      }
      // Jejak aus ban halus
      d.fillStyle = 'rgba(0,0,0,0.12)'; d.fillRect(0, sz * 0.22, sz, sz * 0.14); d.fillRect(0, sz * 0.64, sz, sz * 0.14);
      rg.fillStyle = 'rgba(150,150,150,0.28)'; rg.fillRect(0, sz * 0.22, sz, sz * 0.14); rg.fillRect(0, sz * 0.64, sz, sz * 0.14);
    } else if (preset === 'grass' || preset === 'foliage') {
      for (let i = 0; i < 70; i++) {   // petak terang-gelap dan tanah
        const x = rand() * sz, y = rand() * sz, rad = 6 + rand() * 20, soil = preset === 'grass' && i % 9 === 0, v = (rand() - 0.5) * 50;
        d.fillStyle = soil ? 'rgba(126,92,56,0.35)' : rgbStr(r + v * 0.8, g + v, b + v * 0.3, 0.3);
        d.beginPath(); d.ellipse(x, y, rad, rad * 0.65, rand() * 3, 0, 7); d.fill();
      }
      for (let i = 0; i < 1100; i++) {
        const x = rand() * sz, y = rand() * sz, v = (rand() - 0.5) * 38;
        d.fillStyle = rgbStr(r + v * 0.7, g + v, b + v * 0.5, 0.45);
        d.fillRect(x, y, 2 + rand() * 3, 4 + rand() * 6);
        const bv = 128 + v * 1.8;
        bp.fillStyle = rgbStr(bv, bv, bv, 0.4); bp.fillRect(x, y, 2, 5);
      }
    } else if (preset === 'metal') {
      // Brushed metal horizontal streaks
      for (let y = 0; y < sz; y += 2) {
        const v = (rand() - 0.5) * 26;
        d.fillStyle = rgbStr(r + v, g + v, b + v, 0.35); d.fillRect(0, y, sz, 1.5);
        const rv = baseRough + (rand() - 0.5) * 34;
        rg.fillStyle = rgbStr(rv, rv, rv, 0.45); rg.fillRect(0, y, sz, 1.5);
        const mv = baseMetal + (rand() - 0.5) * 22;
        mt.fillStyle = rgbStr(mv, mv, mv, 0.4); mt.fillRect(0, y, sz, 1.5);
        bp.fillStyle = rgbStr(128 + v, 128 + v, 128 + v, 0.3); bp.fillRect(0, y, sz, 1);
      }
    } else if (preset === 'bark') {
      for (let x = 0; x < sz; x += 4) {
        const v = (rand() - 0.5) * 36;
        d.fillStyle = rgbStr(r + v, g + v * 0.85, b + v * 0.7, 0.55);
        d.fillRect(x, 0, 3 + rand() * 3, sz);
        bp.fillStyle = rgbStr(128 + v * 2.5, 128 + v * 2.5, 128 + v * 2.5, 0.65);
        bp.fillRect(x, 0, 3, sz);
      }
    } else {
      // Skin / bahan halus dengan micro-noise lembut
      for (let i = 0; i < 360; i++) {
        const x = rand() * sz, y = rand() * sz, v = (rand() - 0.5) * 10;
        d.fillStyle = rgbStr(r + v, g + v * 0.8, b + v * 0.8, 0.16);
        d.fillRect(x, y, 4, 4);
      }
    }

    const pack = {
      map: makeTex(cDiff, true, rx, ry, opts.aniso || 8),
      roughnessMap: makeTex(cRough, false, rx, ry, opts.aniso || 8),
      metalnessMap: makeTex(cMetal, false, rx, ry, opts.aniso || 4),
      bumpMap: makeTex(cBump, false, rx, ry, opts.aniso || 8)
    };
    texCache.set(key, pack);
    return pack;
  }

  function makePBRMaterial(preset, opts = {}) {
    const T = window.THREE;
    const pack = pbr(preset, opts);
    const usePhysical = !!opts.physical;
    const MatCtor = usePhysical ? T.MeshPhysicalMaterial : T.MeshStandardMaterial;
    const m = new MatCtor({
      color: opts.tint ?? 0xffffff,
      map: pack.map,
      roughnessMap: pack.roughnessMap,
      metalnessMap: pack.metalnessMap,
      bumpMap: pack.bumpMap,
      bumpScale: opts.bumpScale ?? (preset === 'wood' || preset === 'brick' || preset === 'bark' ? 0.035 : 0.018),
      roughness: opts.roughness ?? 1.0,
      metalness: opts.metalness ?? (preset === 'metal' ? 0.92 : 0.12),
      envMapIntensity: opts.envMapIntensity ?? (preset === 'metal' || preset === 'marble' ? 1.15 : 0.72),
      ...(opts.extra || {})
    });
    if (opts.rim) addFresnelRim(m, opts.rim === true ? {} : opts.rim);
    if (opts.sss) addTranslucency(m, opts.sss === true ? {} : opts.sss);
    if (opts.wind) addWindSway(m, opts.wind === true ? {} : opts.wind);
    return m;
  }

  /* ---------- Sky Dome Prosedural & PMREMGenerator Image-Based Lighting (IBL) ---------- */
  const ENV_PRESETS = {
    day:      { top: '#1d4ed8', mid: '#60a5fa', hor: '#dbeafe', gnd: '#334155', fog: 0xbfd9f2, fogD: 0.011, sun: 0xfff5e4, sunI: 2.35, hSky: 0xbad9ff, hGnd: 0x475569, hI: 0.85 },
    dusk:     { top: '#1e1b4b', mid: '#c2410c', hor: '#fdba74', gnd: '#27202b', fog: 0x432b38, fogD: 0.015, sun: 0xffb36b, sunI: 1.65, hSky: 0xfdba74, hGnd: 0x2a2433, hI: 0.65 },
    night:    { top: '#040814', mid: '#0f1b38', hor: '#1e335c', gnd: '#0b1020', fog: 0x0b1326, fogD: 0.018, sun: 0x8bb8ff, sunI: 0.62, hSky: 0x3b5998, hGnd: 0x111827, hI: 0.45 },
    overcast: { top: '#475569', mid: '#64748b', hor: '#94a3b8', gnd: '#334155', fog: 0x6c7c91, fogD: 0.018, sun: 0xdbeafe, sunI: 1.25, hSky: 0x94a3b8, hGnd: 0x334155, hI: 0.88 },
    rain:     { top: '#1e293b', mid: '#334155', hor: '#475569', gnd: '#1e2633', fog: 0x2c3a4f, fogD: 0.024, sun: 0x93c5fd, sunI: 0.82, hSky: 0x64748b, hGnd: 0x1e293b, hI: 0.68 }
  };

  function buildEnv(renderer, mood = 'day', cachePrefix = 'std') {
    const T = window.THREE;
    const cfg = ENV_PRESETS[mood] || ENV_PRESETS.day;
    const key = `${cachePrefix}:${mood}`;
    if (envCache.has(key)) return envCache.get(key);
    let envMap = null;
    try {
      const pmrem = new T.PMREMGenerator(renderer);
      pmrem.compileEquirectangularShader?.();
      const skyScene = new T.Scene();
      const [c, g] = makeCanvas(256);
      const gr = g.createLinearGradient(0, 0, 0, 256);
      gr.addColorStop(0.0, cfg.top);
      gr.addColorStop(0.38, cfg.mid);
      gr.addColorStop(0.52, cfg.hor);
      gr.addColorStop(0.58, cfg.gnd);
      gr.addColorStop(1.0, cfg.gnd);
      g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
      // Lingkaran matahari/bulan halus agar pantulan specular material logam/kaca hidup
      if (mood === 'day' || mood === 'dusk' || mood === 'night') {
        const sunGrad = g.createRadialGradient(180, mood === 'dusk' ? 116 : 68, 2, 180, mood === 'dusk' ? 116 : 68, 30);
        sunGrad.addColorStop(0, mood === 'night' ? 'rgba(191,219,254,0.95)' : 'rgba(255,250,235,1)');
        sunGrad.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = sunGrad; g.fillRect(140, 30, 80, 120);
      }
      const skyTex = new T.CanvasTexture(c);
      if (T.SRGBColorSpace) skyTex.colorSpace = T.SRGBColorSpace;
      const dome = new T.Mesh(
        new T.SphereGeometry(20, 24, 16),
        new T.MeshBasicMaterial({ map: skyTex, side: T.BackSide })
      );
      skyScene.add(dome);
      const rt = pmrem.fromScene(skyScene, 0.04);
      envMap = rt.texture;
      skyTex.dispose();
      dome.geometry.dispose();
      dome.material.dispose();
      pmrem.dispose();
    } catch {}
    const res = { ...cfg, envMap };
    envCache.set(key, res);
    return res;
  }

  /* ---------- Custom Shaders: Fresnel Rim, Subsurface Translucency & Wind Sway ---------- */
  function attachShaderPatch(mat, tag, patchFn) {
    const prev = mat.onBeforeCompile;
    mat.userData._shaderTags = (mat.userData._shaderTags || '') + '|' + tag;
    mat.customProgramCacheKey = () => (mat.name || '') + mat.userData._shaderTags;
    mat.onBeforeCompile = (shader, renderer) => {
      if (prev) prev(shader, renderer);
      patchFn(shader);
    };
    mat.needsUpdate = true;
  }

  function addFresnelRim(mat, opts = {}) {
    const T = window.THREE;
    const col = new T.Color(opts.color ?? 0x7dd3fc);
    const power = opts.power ?? 3.2;
    const intensity = opts.intensity ?? 0.34;
    attachShaderPatch(mat, `rim_${col.getHexString()}_${power}_${intensity}`, shader => {
      shader.uniforms.uRimColor = { value: col };
      shader.uniforms.uRimPow = { value: power };
      shader.uniforms.uRimInt = { value: intensity };
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', `#include <common>
          uniform vec3 uRimColor;
          uniform float uRimPow;
          uniform float uRimInt;`)
        .replace('#include <tonemapping_fragment>', `
          vec3 _rimN = normalize( normal );
          vec3 _rimV = normalize( vViewPosition );
          float _rimF = pow( clamp( 1.0 - abs( dot( _rimN, _rimV ) ), 0.0, 1.0 ), uRimPow );
          gl_FragColor.rgb += uRimColor * _rimF * uRimInt;
          #include <tonemapping_fragment>`);
    });
    return mat;
  }

  function addTranslucency(mat, opts = {}) {
    const T = window.THREE;
    const col = new T.Color(opts.color ?? 0x86efac);
    const scale = opts.scale ?? 0.32;
    attachShaderPatch(mat, `sss_${col.getHexString()}_${scale}`, shader => {
      shader.uniforms.uSssCol = { value: col };
      shader.uniforms.uSssScale = { value: scale };
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', `#include <common>
          uniform vec3 uSssCol;
          uniform float uSssScale;`)
        .replace('#include <tonemapping_fragment>', `
          float _sssWrap = clamp( 0.55 - dot( normalize( normal ), normalize( vViewPosition ) ) * 0.45, 0.0, 1.0 );
          gl_FragColor.rgb += uSssCol * _sssWrap * uSssScale;
          #include <tonemapping_fragment>`);
    });
    return mat;
  }

  function addWindSway(mat, opts = {}) {
    const amp = opts.amp ?? 0.06;
    const speed = opts.speed ?? 1.9;
    const uTime = { value: 0 };
    shaderUniforms.push(uTime);
    attachShaderPatch(mat, `wind_${amp}_${speed}`, shader => {
      shader.uniforms.uTime = uTime;
      shader.uniforms.uWindAmp = { value: amp };
      shader.uniforms.uWindSpd = { value: speed };
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', `#include <common>
          uniform float uTime;
          uniform float uWindAmp;
          uniform float uWindSpd;`)
        .replace('#include <begin_vertex>', `#include <begin_vertex>
          float _wH = max(0.0, position.y + 0.35);
          transformed.x += sin(uTime * uWindSpd + position.z * 2.1 + position.y * 1.4) * uWindAmp * _wH;
          transformed.z += cos(uTime * uWindSpd * 0.8 + position.x * 1.9) * uWindAmp * 0.65 * _wH;`);
    });
    return mat;
  }

  function tickShaders(t) {
    for (let i = 0; i < shaderUniforms.length; i++) shaderUniforms[i].value = t;
  }

  /* ---------- Contact Shadow / Baked AO Lunak di Bawah Objek ---------- */
  function getContactTex() {
    if (contactTex) return contactTex;
    const T = window.THREE;
    const [c, g] = makeCanvas(128);
    const gr = g.createRadialGradient(64, 64, 6, 64, 64, 60);
    gr.addColorStop(0, 'rgba(0,0,0,0.58)');
    gr.addColorStop(0.55, 'rgba(0,0,0,0.24)');
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    contactTex = new T.CanvasTexture(c);
    return contactTex;
  }
  function contactShadow(w = 1, d = 1, opacity = 0.62) {
    const T = window.THREE;
    const mesh = new T.Mesh(
      new T.PlaneGeometry(w, d),
      new T.MeshBasicMaterial({ map: getContactTex(), transparent: true, opacity, depthWrite: false })
    );
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.y = 0.008;
    mesh.renderOrder = 1;
    return mesh;
  }

  /* ---------- Shader Caustics Air Dangkal ---------- */
  function createCausticsMat() {
    const T = window.THREE;
    const uTime = { value: 0 };
    shaderUniforms.push(uTime);
    return new T.ShaderMaterial({
      uniforms: { uTime },
      vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `
        uniform float uTime; varying vec2 vUv;
        void main(){
          vec2 p = vUv * 8.0;
          float c1 = sin(p.x * 1.7 + uTime * 1.6 + cos(p.y * 1.9 - uTime * 1.2));
          float c2 = cos(p.y * 2.1 - uTime * 1.4 + sin(p.x * 2.3 + uTime * 1.1));
          float caust = pow(clamp((c1 * c2) * 0.5 + 0.5, 0.0, 1.0), 4.0);
          vec3 bed = mix(vec3(0.06, 0.24, 0.34), vec3(0.11, 0.42, 0.54), vUv.y);
          vec3 col = bed + vec3(0.45, 0.85, 1.0) * caust * 0.55;
          gl_FragColor = vec4(col, 1.0);
        }`
    });
  }

  /* ---------- Planar Reflector (Mode High) + Fallback EnvMap (Mode Low) ---------- */
  function createReflectiveSurface(w, h, opts = {}) {
    const T = window.THREE;
    const group = new T.Group();
    const geom = new T.PlaneGeometry(w, h);
    const fallbackMat = new T.MeshPhysicalMaterial({
      color: opts.color ?? 0x38bdf8,
      roughness: opts.roughness ?? 0.08,
      metalness: opts.metalness ?? 0.25,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      transparent: opts.transparent ?? true,
      opacity: opts.opacity ?? 0.72,
      envMapIntensity: 1.5
    });
    const fallbackMesh = new T.Mesh(geom, fallbackMat);
    group.add(fallbackMesh);

    let reflector = null;
    const ensureReflector = () => {
      if (reflector || !addons.Reflector) return reflector;
      try {
        reflector = new addons.Reflector(geom, {
          clipBias: 0.003,
          textureWidth: Math.min(512, Math.floor((innerWidth || 800) * 0.5)),
          textureHeight: Math.min(512, Math.floor((innerHeight || 600) * 0.5)),
          color: opts.reflectColor ?? 0x7799bb
        });
        if (opts.transparent) {
          reflector.material.transparent = true;
          reflector.material.opacity = opts.reflectOpacity ?? 0.58;
        }
        group.add(reflector);
      } catch { reflector = null; }
      return reflector;
    };

    const syncMode = m => {
      const high = m === 'high' && !!ensureReflector();
      if (reflector) reflector.visible = high;
      fallbackMesh.visible = !high;
    };
    syncMode(quality());
    group.userData.applyQuality = syncMode;
    return group;
  }

  /* ---------- Post-Processing Pipeline (ACESFilmic + SRGB + SSAOPass + UnrealBloomPass > 1.0) ---------- */
  function createPipeline(renderer, scene, camera, opts = {}) {
    const T = window.THREE;
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = opts.exposure ?? 1.05;
    if (T.SRGBColorSpace) renderer.outputColorSpace = T.SRGBColorSpace;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;

    let composer = null, ssaoPass = null, bloomPass = null, useComposer = false;
    let curW = 640, curH = 360;

    function buildComposer(w, h) {
      if (!addons.EffectComposer || !addons.RenderPass || !addons.OutputPass) return;
      try {
        const rt = new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, samples: 4 });
        composer = new addons.EffectComposer(renderer, rt);
        composer.addPass(new addons.RenderPass(scene, camera));
        if (addons.SSAOPass && opts.ssao !== false) {
          ssaoPass = new addons.SSAOPass(scene, camera, w, h, 16);
          ssaoPass.kernelRadius = opts.ssaoRadius ?? 0.55;
          ssaoPass.minDistance = 0.0015;
          ssaoPass.maxDistance = 0.09;
          composer.addPass(ssaoPass);
        }
        if (addons.UnrealBloomPass) {
          bloomPass = new addons.UnrealBloomPass(
            new T.Vector2(w, h),
            opts.bloomStrength ?? 0.32,
            opts.bloomRadius ?? 0.42,
            opts.bloomThreshold ?? 1.05
          );
          composer.addPass(bloomPass);
        }
        composer.addPass(new addons.OutputPass());
      } catch {
        composer = null;
      }
    }

    function applyQuality(mode) {
      const high = mode === 'high';
      const maxDpr = isMobile() ? (high ? 2 : 1.5) : (high ? 2 : 1.5);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
      if (high && !composer) buildComposer(curW, curH);
      useComposer = high && !!composer;
      if (ssaoPass) ssaoPass.enabled = high;
      if (bloomPass) bloomPass.enabled = high;
      if (composer) composer.setSize(curW, curH);
      scene.traverse(o => { if (o.userData?.applyQuality) o.userData.applyQuality(mode); });
    }

    function resize(w, h) {
      curW = Math.max(64, Math.floor(w)); curH = Math.max(64, Math.floor(h));
      renderer.setSize(curW, curH, false);
      if (composer) composer.setSize(curW, curH);
      if (ssaoPass) ssaoPass.setSize(curW, curH);
      if (bloomPass) bloomPass.setSize(curW, curH);
    }

    function render() {
      if (useComposer && composer) composer.render();
      else renderer.render(scene, camera);
    }

    function dispose() {
      try { composer?.dispose?.(); } catch {}
      composer = null; ssaoPass = null; bloomPass = null; useComposer = false;
    }

    return { render, resize, applyQuality, dispose };
  }

  /* ---------- Sistem Partikel Ringan Berbasis InstancedMesh + Object Pooling (Zero GC) ---------- */
  function createParticlePool(scene, maxCount = 96, opts = {}) {
    const T = window.THREE;
    const geom = opts.geometry || new T.SphereGeometry(0.055, 6, 5);
    const mat = new T.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: opts.opacity ?? 0.55,
      depthWrite: false
    });
    const mesh = new T.InstancedMesh(geom, mat, maxCount);
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    mesh.frustumCulled = false;
    const dummy = new T.Object3D();
    const tmpCol = new T.Color();
    const zeroM = new T.Matrix4().makeScale(0, 0, 0);

    const pool = Array.from({ length: maxCount }, (_, i) => {
      mesh.setMatrixAt(i, zeroM);
      mesh.setColorAt(i, tmpCol.setHex(0xffffff));
      return { alive: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, age: 0, life: 1, s0: 1, s1: 0, grav: 0 };
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    scene.add(mesh);

    let cursor = 0;
    function emit(x, y, z, vx, vy, vz, life = 0.7, s0 = 1, s1 = 0.1, colorHex = 0xe2e8f0, grav = -0.3) {
      const p = pool[cursor];
      p.alive = true; p.x = x; p.y = y; p.z = z; p.vx = vx; p.vy = vy; p.vz = vz;
      p.age = 0; p.life = Math.max(0.05, life); p.s0 = s0; p.s1 = s1; p.grav = grav;
      mesh.setColorAt(cursor, tmpCol.setHex(colorHex));
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      cursor = (cursor + 1) % maxCount;
    }

    function update(dt) {
      let dirty = false;
      for (let i = 0; i < maxCount; i++) {
        const p = pool[i];
        if (!p.alive) continue;
        dirty = true;
        p.age += dt;
        if (p.age >= p.life) {
          p.alive = false;
          mesh.setMatrixAt(i, zeroM);
          continue;
        }
        p.vy += p.grav * dt;
        p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
        const k = p.age / p.life;
        const sc = p.s0 + (p.s1 - p.s0) * k;
        dummy.position.set(p.x, p.y, p.z);
        dummy.scale.setScalar(Math.max(0.001, sc));
        dummy.rotation.set(k * 2, k * 3, 0);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      }
      if (dirty) mesh.instanceMatrix.needsUpdate = true;
    }

    return { mesh, emit, update };
  }

  return {
    isMobile, quality, setQuality, toggleQuality, load, addons,
    damp, dampAngle, Spring,
    pbr, makePBRMaterial, buildEnv,
    addFresnelRim, addTranslucency, addWindSway, tickShaders,
    contactShadow, createCausticsMat, createReflectiveSurface,
    createPipeline, createParticlePool
  };
})();
