const content = { missions: {}, materi: {} };
const toast = (t, bad) => { const d = document.createElement('div'); d.textContent = t; if (bad) d.style.borderColor = 'var(--bad)'; $('#toast').append(d); setTimeout(() => d.remove(), 4000); };
const fm = $('#fm'), fp = $('#fp');
const el = (f, n) => f.elements.namedItem(n);
const val = (f, n) => el(f, n).value;
const newId = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
$$('select[name=level]').forEach(s => s.innerHTML = LEVELS.map(l => `<option>${l}</option>`).join(''));

function toggle() {
  const t = val(fp, 'type');
  $('.f-check').hidden = t === 'result'; $('.f-web').hidden = t !== 'web'; $('.f-ord').hidden = t !== 'result';
}
el(fp, 'type').onchange = toggle;
[fm, fp].forEach(f => f.addEventListener('reset', () => setTimeout(() => { el(f, 'id').value = ''; $('#hasil').textContent = ''; toggle(); })));

function read() {
  const type = val(fp, 'type'), solution = val(fp, 'solution');
  const check = type === 'result' ? { type, sql: solution, ordered: el(fp, 'ordered').checked } : { type, sql: val(fp, 'csql') };
  const m = { title: val(fp, 'title'), level: val(fp, 'level'), from: val(fp, 'from'), story: val(fp, 'story'), materi: val(fp, 'materi'), setup: val(fp, 'setup'), solution, check, xp: +val(fp, 'xp') || 80, app: type === 'web' ? 'web' : 'sql' };
  if (type === 'web') m.starter = val(fp, 'starter');
  return m;
}
function test() {
  const m = read(), out = $('#hasil');
  try {
    if (!m.check.sql.trim()) throw new Error('Query cek masih kosong');
    const e = new Engine(m.setup);
    if (m.app === 'web') {
      if (!e.q(m.check.sql).values.length) throw new Error('Query cek tidak menghasilkan baris');
      out.innerHTML = '<p class="msg">SQL persiapan dan query cek valid. Kode website diuji di simulator.</p>'; return true;
    }
    if (m.check.type === 'state' && checkMission(m, e)) throw new Error('Misi sudah lulus sebelum dikerjakan. Perketat query cek.');
    e.run(m.solution);
    if (!checkMission(m, e)) throw new Error('Kunci jawaban tidak lulus penilaian');
    out.innerHTML = '<p class="msg">✔ Lulus uji. Siap diterbitkan.</p>'; return true;
  } catch (err) { out.innerHTML = `<p class="err">✖ ${esc(err.message)}</p>`; return false; }
}
$('#uji').onclick = test;
async function put(kind, id, data) {
  try { await Cloud.set('content/' + kind, id, data); toast(data ? 'Tersimpan' : 'Dihapus'); return true; }
  catch (e) { toast('Gagal: ' + e.message + ' (periksa login dan rules)', true); return false; }
}
fp.onsubmit = async e => { e.preventDefault(); if (test() && await put('missions', val(fp, 'id') || newId('u'), read())) fp.reset(); };
fm.onsubmit = async e => { e.preventDefault(); if (await put('materi', val(fm, 'id') || newId('t'), { title: val(fm, 'title'), level: val(fm, 'level'), body: val(fm, 'body') })) fm.reset(); };

function list() {
  const items = [['materi', 'Materi'], ['missions', 'Praktik']].flatMap(([k, label]) => Object.entries(content[k]).map(([id, x]) => ({ k, id, x, label })));
  $('#list').innerHTML = items.map((i, n) => `<div class="row card"><span style="flex:1"><span class="tag">${i.label}</span> ${esc(i.x.title)}</span><button data-e="${n}">Ubah</button><button data-d="${n}">Hapus</button></div>`).join('') || '<p class="mut">Belum ada.</p>';
  $$('[data-d]').forEach(b => b.onclick = () => { const i = items[b.dataset.d]; if (confirm('Hapus "' + i.x.title + '"?')) put(i.k, i.id, null); });
  $$('[data-e]').forEach(b => b.onclick = () => {
    const i = items[b.dataset.e], f = i.k === 'materi' ? fm : fp;
    const data = { ...i.x, id: i.id, type: i.x.check?.type, csql: i.x.check?.type === 'result' ? '' : i.x.check?.sql };
    for (const x of f.elements) if (x.name) { if (x.type === 'checkbox') x.checked = !!i.x.check?.ordered; else x.value = data[x.name] ?? ''; }
    toggle(); f.scrollIntoView({ behavior: 'smooth' });
  });
}
$('#exp').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(content, null, 2)])); a.download = 'konten.json'; a.click(); };
$('#imp').onchange = async e => {
  try {
    const data = JSON.parse(await e.target.files[0].text());
    for (const k of ['materi', 'missions']) for (const [id, x] of Object.entries(data[k] || {}))
      if (/^[\w-]+$/.test(id) && x?.title) await put(k, id, x);
  } catch (err) { toast('File tidak valid: ' + err.message, true); }
  e.target.value = '';
};

(async () => {
  await Cloud.init();
  try { await loadSQL(); } catch { $('#mode').textContent = 'Gagal memuat mesin database. Periksa internet.'; return; }
  let watching = false;
  const start = () => {
    $('#login').hidden = true; $('#panel').hidden = false; toggle();
    if (watching) return; watching = true;
    for (const k of ['missions', 'materi']) Cloud.watch('content/' + k, v => { content[k] = v; list(); });
  };
  if (!Cloud.online) { $('#mode').textContent = 'Mode lokal: konten hanya tersimpan di browser ini'; return start(); }
  $('#mode').textContent = 'Terhubung ke Firebase';
  Cloud.auth.onAuthStateChanged(u => { if (u && !u.isAnonymous) start(); else { $('#login').hidden = false; $('#panel').hidden = true; } });
  $('#login').onsubmit = async e => { e.preventDefault(); try { await Cloud.auth.signInWithEmailAndPassword(e.target.email.value, e.target.pw.value); } catch (err) { toast('Login gagal: ' + err.message, true); } };
})();
