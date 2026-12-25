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

/* ---------- Generate massal dengan AI Gemini ---------- */
const fai = $('#fai');
el(fai, 'glevel').insertAdjacentHTML('beforeend', LEVELS.map(l => `<option>${l}</option>`).join(''));
let generated = [];
function toMission(x, batch) {
  return {
    title: String(x.title || '').slice(0, 100), level: LEVELS.includes(x.level) ? x.level : 'Pemula', from: String(x.from || 'Dosen').slice(0, 40),
    story: String(x.story || '').slice(0, 2000), materi: String(x.materi || '').slice(0, 4000), setup: String(x.setup || '').slice(0, 10000),
    solution: String(x.solution || '').slice(0, 6000), check: { type: x.checkType === 'state' ? 'state' : 'result', sql: String(x.checkSql || ''), ordered: !!x.ordered },
    xp: Math.max(10, Math.min(1000, parseInt(x.xp) || 80)), app: 'sql', quiz: cleanQuiz(x.quiz), gen: true, batch, ts: Date.now()
  };
}
function drawGenerated() {
  const ok = generated.filter(g => g.ok && !g.saved).length;
  $('#pubAll').hidden = !ok; $('#pubAll').textContent = `Terbitkan ${ok} yang lulus`;
  $('#genList').innerHTML = generated.map((g, i) => `<details class="card"><summary>${g.saved ? '<span class="tag ok">Terbit</span>' : g.ok ? '<span class="tag ok">✔ Lulus</span>' : `<span class="tag" style="color:var(--bad)">✖ ${esc(g.err)}</span>`}
    <span class="tag">${g.kind === 'materi' ? 'Materi' : 'Praktik'}</span> <span class="tag">${esc(g.data.level)}</span> <b>${esc(g.data.title)}</b></summary>
    ${g.kind === 'materi' ? `<div>${esc(g.data.body).slice(0, 600)}...</div>` : `<div><b>Tugas:</b> ${esc(g.data.story)}</div><pre>${esc(g.data.solution)}</pre>`}
    <div class="mut">${g.data.quiz.length} soal kuis</div>
    ${!g.ok && g.kind !== 'materi' ? `<button type="button" data-edit="${i}">Perbaiki manual di form</button>` : ''}</details>`).join('');
  $$('[data-edit]').forEach(b => b.onclick = () => {
    const m = generated[b.dataset.edit].data;
    const data = { ...m, id: '', type: m.check.type, csql: m.check.type === 'result' ? '' : m.check.sql };
    for (const x of fp.elements) if (x.name) { if (x.type === 'checkbox') x.checked = !!m.check.ordered; else x.value = data[x.name] ?? ''; }
    toggle(); fp.scrollIntoView({ behavior: 'smooth' });
  });
}
fai.onsubmit = async e => {
  e.preventDefault();
  const total = Math.max(1, Math.min(40, parseInt(val(fai, 'count')) || 10)), kind = val(fai, 'kind');
  const btn = $('#gen'); btn.disabled = true;
  const batch = newId('b'), status = $('#genStatus');
  let made = 0, fails = 0;
  try {
    while (made < total && fails < 3) {
      const n = Math.min(5, total - made);
      status.textContent = `Meminta AI membuat ${n} item... (${made}/${total})`;
      const avoid = [...Object.values(content.missions), ...Object.values(content.materi), ...MISSIONS, ...generated.map(g => g.data)].map(x => x.title).filter(Boolean);
      try {
        const res = await AI.call('generate', { kind, topic: val(fai, 'topic'), level: val(fai, 'glevel'), count: n, avoid });
        for (const x of res.items) {
          if (kind === 'materi') {
            const d = { title: String(x.title || '').slice(0, 100), level: LEVELS.includes(x.level) ? x.level : 'Pemula', body: String(x.body || '').slice(0, 8000), quiz: cleanQuiz(x.quiz), gen: true, batch, ts: Date.now() };
            generated.push({ kind, data: d, ok: !!(d.title && d.body), err: 'Isi kosong' });
          } else {
            const d = toMission(x, batch); let ok = true, err = '';
            try { validateMission(d); } catch (er) { ok = false; err = er.message; }
            generated.push({ kind, data: d, ok, err });
          }
        }
        made += res.items.length || n; drawGenerated();
        status.textContent = `Kuota hari ini: ${res.quota.used}/${res.quota.limit}`;
      } catch (er) { fails++; toast('AI: ' + er.message, true); status.textContent = 'Gagal: ' + er.message; if (/admin|login|GEMINI|Batas|Rules/i.test(er.message)) break; }
    }
    const good = generated.filter(g => g.ok && !g.saved).length;
    if (made) status.textContent += ` · Selesai: ${good} siap terbit dari ${generated.filter(g => !g.saved).length}.`;
  } finally { btn.disabled = false; }
};
$('#pubAll').onclick = async () => {
  const todo = generated.filter(g => g.ok && !g.saved), upd = {};
  for (const g of todo) upd[(g.kind === 'materi' ? 'materi/' : 'missions/') + (g.id = newId(g.kind === 'materi' ? 't' : 'g'))] = g.data;
  try {
    if (Cloud.online) await Cloud.db.ref('dbsim/content').update(upd);
    else for (const g of todo) await Cloud.set('content/' + (g.kind === 'materi' ? 'materi' : 'missions'), g.id, g.data);
    todo.forEach(g => g.saved = true); drawGenerated(); toast(`${todo.length} item diterbitkan ke semua siswa`);
    if (Cloud.online) AI.call('notify', { title: 'Tugas Baru di DBA Life!', body: `Pengajar baru menerbitkan ${todo.length} materi/praktik baru. Yuk cek!` }).catch(() => {});
  } catch (er) { toast('Gagal menerbitkan: ' + er.message + ' (cek status admin & Rules)', true); }
};

/* ---------- Dashboard Progres Kelas & Broadcast Push ---------- */
let classRows = [];
function renderClass(v) {
  classRows = Object.entries(v || {}).map(([id, s]) => ({ id, ...s })).filter(s => typeof s?.xp === 'number').sort((a, b) => b.xp - a.xp);
  const avgXp = classRows.length ? Math.round(classRows.reduce((a, b) => a + b.xp, 0) / classRows.length) : 0;
  const avgDone = classRows.length ? (classRows.reduce((a, b) => a + (b.done || 0), 0) / classRows.length).toFixed(1) : 0;
  $('#classStats').textContent = `Total siswa: ${classRows.length} · Rata-rata XP: ${avgXp} · Rata-rata misi selesai: ${avgDone}`;
  $('#classTable').innerHTML = classRows.length
    ? `<table class="t"><tr><th>#</th><th>Nama</th><th>Status</th><th>Rank</th><th>Misi</th><th>XP</th></tr>${classRows.map((s, i) => `<tr><td>${i + 1}</td><td>${esc(s.name)}</td><td>${s.verified ? '<span class="tag ok">Akun</span>' : '<span class="tag">Tamu</span>'}</td><td>${esc(s.rank)}</td><td>${esc(s.done)}</td><td>${esc(s.xp)}</td></tr>`).join('')}</table>`
    : '<p class="mut">Belum ada data siswa.</p>';
}
$('#expCsv').onclick = () => {
  const escCsv = v => '"' + String(v ?? '').replace(/"/g, '""') + '"';
  const lines = ['Peringkat,Nama,Status,Rank,Misi Selesai,XP', ...classRows.map((s, i) => [i + 1, s.name, s.verified ? 'Akun' : 'Tamu', s.rank, s.done || 0, s.xp || 0].map(escCsv).join(','))];
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8' }));
  a.download = 'nilai-kelas-dba-life.csv'; a.click();
};
$('#fpush').onsubmit = async e => {
  e.preventDefault();
  const btn = $('#sendPush'), out = $('#pushOut'); btn.disabled = true; out.textContent = 'Mengirim...';
  try {
    const r = await AI.call('notify', { title: e.target.title.value.trim(), body: e.target.body.value.trim() }, 30000);
    out.textContent = r.skipped ? '⚠️ ' + r.reason : `✔ Terkirim ke ${r.sent} perangkat (gagal: ${r.failed}).`;
    toast(r.skipped ? r.reason : `Push terkirim ke ${r.sent} siswa`, !!r.skipped);
  } catch (er) { out.textContent = '✖ ' + er.message; toast(er.message, true); }
  finally { btn.disabled = false; }
};

(async () => {
  await Cloud.init();
  try { await loadSQL(); } catch { $('#mode').textContent = 'Gagal memuat mesin database. Periksa internet.'; return; }
  let watching = false;
  const start = () => {
    $('#login').hidden = true; $('#panel').hidden = false; toggle();
    if (watching) return; watching = true;
    for (const k of ['missions', 'materi']) Cloud.watch('content/' + k, v => { content[k] = v; list(); });
    Cloud.watch('leaderboard', renderClass);
  };
  if (!Cloud.online) { $('#mode').textContent = 'Mode lokal: konten hanya tersimpan di browser ini'; return start(); }
  $('#mode').textContent = 'Terhubung ke Firebase';
  Cloud.auth.onAuthStateChanged(async u => {
    if (!(u && !u.isAnonymous)) { $('#login').hidden = false; $('#panel').hidden = true; return; }
    start();
    let admin = false;
    try { admin = (await Cloud.db.ref('dbsim/admins/' + u.uid).once('value')).val() === true; } catch {}
    $('#adminInfo').innerHTML = admin
      ? `<p class="msg">✔ Login sebagai admin: ${esc(u.email)} · <a href="#" id="logout" style="color:var(--acc)">Keluar</a></p>`
      : `<div class="card" style="border-color:var(--warn)"><b>Akun ini belum terdaftar di daftar admin.</b><br>Klik tombol di bawah untuk langsung mendaftarkan akun ini sebagai admin (atau tambahkan manual <code>dbsim/admins/${esc(u.uid)} = true</code> jika Rules ketat sudah aktif).
         <div class="row" style="margin-top:8px"><button type="button" class="pri" id="makeAdmin">⚡ Aktifkan Admin Sekarang</button><button type="button" id="copyUid">Salin UID</button><a href="#" id="logout" style="color:var(--acc)">Keluar</a></div></div>`;
    $('#makeAdmin')?.addEventListener('click', async () => {
      try {
        await Cloud.db.ref('dbsim/admins/' + u.uid).set(true);
        toast('Berhasil! Akun ini sekarang Admin. Memuat ulang...');
        setTimeout(() => location.reload(), 700);
      } catch (er) { toast('Rules ketat aktif: tambahkan UID secara manual di Firebase Console (' + er.message + ')', true); }
    });
    $('#copyUid')?.addEventListener('click', () => navigator.clipboard.writeText(u.uid).then(() => toast('UID disalin')));
    $('#logout').onclick = e => { e.preventDefault(); Cloud.auth.signOut(); };
  });
  $('#login').onsubmit = async e => { e.preventDefault(); try { await Cloud.auth.signInWithEmailAndPassword(e.target.email.value, e.target.pw.value); } catch (err) { toast('Login gagal: ' + err.message, true); } };
})();
