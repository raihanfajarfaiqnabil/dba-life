/* Cari jalan di lantai kamar supaya Kakak memutari perabot, bukan menembusnya. */
window.Jalur = (() => {
  const S = .25, X0 = -4.5, Z0 = -3.5, W = 45, H = 33, PAD = .2, simpan = new WeakMap();
  const sel = (x, z) => [Math.max(0, Math.min(W - 1, Math.round((x - X0) / S))), Math.max(0, Math.min(H - 1, Math.round((z - Z0) / S)))];
  function cari(dari, ke, blok) {
    const isi = new Uint8Array(W * H);
    for (const [a, b, c, d] of blok) for (let j = 0; j < H; j++) { const z = Z0 + j * S; if (z < c - PAD || z > d + PAD) continue; for (let i = 0; i < W; i++) { const x = X0 + i * S; if (x >= a - PAD && x <= b + PAD) isi[j * W + i] = 1; } }
    const bebas = p => {   // titik kosong terdekat bila awal/tujuan ada di dalam perabot
      const [ci, cj] = sel(p.x, p.z); let terbaik = null, jarak = 1e9;
      for (let j = Math.max(0, cj - 8); j < Math.min(H, cj + 9); j++) for (let i = Math.max(0, ci - 8); i < Math.min(W, ci + 9); i++) if (!isi[j * W + i]) { const d = (X0 + i * S - p.x) ** 2 + (Z0 + j * S - p.z) ** 2; if (d < jarak) { jarak = d; terbaik = j * W + i; } }
      return terbaik;
    };
    const awal = bebas(dari), akhir = bebas(ke); if (awal == null || akhir == null) return [];
    const asal = new Int32Array(W * H).fill(-1), antre = [akhir]; asal[akhir] = akhir;
    for (let h = 0; h < antre.length && asal[awal] < 0; h++) {
      const n = antre[h], i = n % W, j = n / W | 0;
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        const a = i + di, b = j + dj, m = b * W + a;
        if (a < 0 || b < 0 || a >= W || b >= H || asal[m] >= 0 || isi[m] || (di && dj && (isi[j * W + a] || isi[b * W + i]))) continue;
        asal[m] = n; antre.push(m);
      }
    }
    const jalan = []; if (asal[awal] < 0) return jalan;
    for (let n = awal; ; n = asal[n]) { jalan.push({ x: X0 + (n % W) * S, z: Z0 + (n / W | 0) * S }); if (n === akhir) break; }
    return jalan;
  }
  // titik berikutnya yang harus dituju untuk sampai ke (x, z)
  function titik(obj, x, z, blok) {
    const p = obj.position; let c = simpan.get(obj);
    if (!c || Math.hypot(c.x - x, c.z - z) > .3) { c = { x, z, jalan: cari(p, { x, z }, blok) }; simpan.set(obj, c); }
    while (c.jalan.length && Math.hypot(c.jalan[0].x - p.x, c.jalan[0].z - p.z) < .16) c.jalan.shift();
    return c.jalan[0] || { x, z };
  }
  return { titik, cari };
})();
