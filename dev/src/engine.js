/* ===== KONFIGURASI FIREBASE (isi dengan milik Anda, lihat README) =====
   Kosongkan apiKey untuk mode lokal (tanpa server). */
const FIREBASE_CONFIG = {
  apiKey: "AIzaSyCq2DWdK4M20KvZ-5m51nsrlVn5vi7_YUo",
  authDomain: "evermoreproject23.firebaseapp.com",
  databaseURL: "https://evermoreproject23-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "evermoreproject23",
  storageBucket: "evermoreproject23.firebasestorage.app",
  messagingSenderId: "906519048038",
  appId: "1:906519048038:web:cdfd75b7335a09871a22a7"
};

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store = {
  get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } }
};

/* ---------- Lapisan data realtime: Firebase atau localStorage ---------- */
const Cloud = {
  online: false, db: null, auth: null,
  async init() {
    if (!FIREBASE_CONFIG.apiKey) return;
    const base = 'https://www.gstatic.com/firebasejs/10.12.2/firebase-';
    try {
      for (const m of ['app-compat', 'auth-compat', 'database-compat'])
        await loadScript(base + m + '.js');
      firebase.initializeApp(FIREBASE_CONFIG);
      this.db = firebase.database(); this.auth = firebase.auth(); this.online = true;
    } catch (e) { console.warn('Firebase gagal, pakai mode lokal', e); }
  },
  watch(path, cb) {
    if (this.online) return this.db.ref('dbsim/' + path).on('value', s => cb(s.val() || {}), e => console.warn(e.message));
    const read = () => cb(store.get('cloud:' + path, {}));
    addEventListener('storage', e => { if (e.key === 'cloud:' + path) read(); });
    addEventListener('cloud-local', e => { if (e.detail === path) read(); });
    read();
  },
  async set(path, key, val) {
    if (this.online) return this.db.ref('dbsim/' + path + '/' + key).set(val);
    const all = store.get('cloud:' + path, {});
    if (val === null) delete all[key]; else all[key] = val;
    if (!store.set('cloud:' + path, all)) throw new Error('Penyimpanan browser penuh');
    dispatchEvent(new CustomEvent('cloud-local', { detail: path }));
  }
};
function loadScript(src) {
  return new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error('Gagal memuat ' + src)); document.head.append(s); });
}

/* ---------- AI Gemini lewat server Vercel (/api). Key Gemini TIDAK ada di browser ---------- */
const AI = {
  async call(path, body, timeoutMs = 70000) {
    if (!Cloud.online || !Cloud.auth?.currentUser) throw new Error('Fitur AI butuh koneksi Firebase dan login');
    if (location.protocol === 'file:') throw new Error('Fitur AI hanya jalan di website Vercel');
    const token = await Cloud.auth.currentUser.getIdToken();
    const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), timeoutMs);
    try {
      const r = await fetch('/api/' + path, { method: 'POST', signal: ctl.signal, headers: { 'content-type': 'application/json', authorization: 'Bearer ' + token }, body: JSON.stringify(body) });
      let d = {}; try { d = await r.json(); } catch {}
      if (!r.ok) throw new Error(d.error || (r.status === 404 ? 'Server AI tidak ditemukan (hanya tersedia di Vercel)' : 'HTTP ' + r.status));
      return d;
    } catch (e) { throw e.name === 'AbortError' ? new Error('AI terlalu lama merespons, coba lagi') : e; }
    finally { clearTimeout(t); }
  }
};

/* ---------- Cloudinary Media Upload (unsigned preset) ---------- */
const MEDIA = {
  cloud: 'nwtv2889',
  preset: 'evermore_upload',
  async upload(file, folder = 'dbalife') {
    if (!file) throw new Error('File kosong');
    if (file.size > 6 * 1024 * 1024) throw new Error('Ukuran file maksimal 6 MB');
    const fd = new FormData();
    fd.append('file', file);
    fd.append('upload_preset', this.preset);
    fd.append('folder', folder);
    const r = await fetch(`https://api.cloudinary.com/v1_1/${this.cloud}/auto/upload`, { method: 'POST', body: fd });
    const d = await r.json().catch(() => ({}));
    if (!r.ok || !d.secure_url) throw new Error(d.error?.message || 'Upload Cloudinary gagal');
    return { url: d.secure_url, type: d.resource_type || 'raw', format: d.format || '', bytes: d.bytes || file.size, name: file.name || (d.public_id || 'file') };
  }
};

/* ---------- PWA Install & Firebase Cloud Messaging (Web Push) ---------- */
const VAPID_KEY = 'BGVjBhEt4cddSHJFR9pK-9fDkMNmPCDXGdVu90wq9q80DajHEBdDuaDWAIjOHmTYsfyKoFfJzpRdLNeYTefrNDY';
const Push = {
  reg: null, token: null, installEvent: null,
  initPWA() {
    addEventListener('beforeinstallprompt', e => { e.preventDefault(); this.installEvent = e; dispatchEvent(new Event('pwa-ready')); });
    if ('serviceWorker' in navigator && location.protocol !== 'file:') {
      navigator.serviceWorker.register('/firebase-messaging-sw.js').then(r => { this.reg = r; }).catch(e => console.warn('SW:', e.message));
    }
  },
  async install() {
    if (this.installEvent) {
      this.installEvent.prompt();
      const res = await this.installEvent.userChoice;
      this.installEvent = null; dispatchEvent(new Event('pwa-ready'));
      return res.outcome === 'accepted';
    }
    return false;
  },
  notifyLocal(title, body) {
    if (!('Notification' in window) || Notification.permission !== 'granted') return;
    try {
      if (this.reg?.showNotification) this.reg.showNotification(title, { body, icon: '/icon-192.png', badge: '/icon-192.png', tag: 'dbalife-local' });
      else new Notification(title, { body, icon: '/icon-192.png' });
    } catch {}
  },
  async enable(uid, meta = {}) {
    if (!('Notification' in window)) throw new Error('Browser tidak mendukung notifikasi');
    const perm = await Notification.requestPermission();
    if (perm !== 'granted') throw new Error('Izin notifikasi ditolak');
    if (Cloud.online && 'serviceWorker' in navigator && location.protocol !== 'file:') {
      try {
        if (!firebase.messaging) await loadScript('https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');
        const reg = this.reg || await navigator.serviceWorker.register('/firebase-messaging-sw.js');
        this.reg = reg;
        const msg = firebase.messaging();
        msg.onMessage(p => {
          const n = p.notification || {};
          this.notifyLocal(n.title || 'DBA Life', n.body || 'Ada pembaruan baru!');
        });
        const tok = await msg.getToken({ vapidKey: VAPID_KEY, serviceWorkerRegistration: reg });
        if (tok && uid) {
          this.token = tok;
          await Cloud.db.ref('dbsim/pushTokens/' + uid).set({ token: tok, ts: Date.now(), pending: meta.pending || 0, name: String(meta.name || 'DBA').slice(0, 24) });
        }
      } catch (e) { console.warn('FCM token gagal (notif lokal tetap aktif):', e.message); }
    }
    this.notifyLocal('Notifikasi DBA Life Aktif!', 'Kamu akan diberi tahu saat ada tugas baru atau pengingat misi.');
    return true;
  },
  syncPending(uid, pending, name) {
    if (!Cloud.online || !uid || !this.token) return;
    Cloud.db.ref('dbsim/pushTokens/' + uid).update({ pending, name: String(name || 'DBA').slice(0, 24), ts: Date.now() }).catch(() => {});
  }
};

/* ---------- Mesin database: SQLite asli + perintah DBA simulasi ---------- */
let SQL;
async function loadSQL() {
  const cdn = 'https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.3/';
  if (!window.initSqlJs) await loadScript(cdn + 'sql-wasm.js');
  SQL = await initSqlJs({ locateFile: f => cdn + f });
}

const META = `CREATE TABLE IF NOT EXISTS _users(name TEXT PRIMARY KEY, pass TEXT, is_role INT DEFAULT 0);
CREATE TABLE IF NOT EXISTS _grants(grantee TEXT, priv TEXT, obj TEXT, UNIQUE(grantee,priv,obj));
CREATE TABLE IF NOT EXISTS _roles(user TEXT, role TEXT, UNIQUE(user,role));
CREATE TABLE IF NOT EXISTS _process(id INTEGER PRIMARY KEY, user TEXT, command TEXT, seconds INT, state TEXT, query TEXT);
CREATE TABLE IF NOT EXISTS _vars(name TEXT PRIMARY KEY, value TEXT);
CREATE TABLE IF NOT EXISTS _log(action TEXT, detail TEXT);
INSERT OR IGNORE INTO _vars VALUES('max_connections','50'),('slow_query_log','OFF'),('innodb_buffer_pool_size','128M'),('long_query_time','10'),('log_bin','OFF');
INSERT OR IGNORE INTO _users(name,pass) VALUES('root','***');`;

function splitSQL(text) {
  const out = []; let cur = '', depth = 0, isTrigger = false;
  const re = /(--[^\n]*|\/\*[\s\S]*?\*\/)|('(?:[^']|'')*'|"(?:[^"]|"")*"|`[^`]*`)|([A-Za-z_]+)|([\s\S])/g;
  let m;
  while ((m = re.exec(text))) {
    if (m[1]) { cur += ' '; continue; }
    if (m[3]) {
      const w = m[3].toUpperCase();
      if (w === 'TRIGGER' && /^\s*CREATE\b/i.test(cur)) isTrigger = true;
      if (isTrigger) { if (w === 'BEGIN' || w === 'CASE') depth++; else if (w === 'END') depth--; }
    }
    if (m[4] === ';' && depth <= 0) { if (cur.trim()) out.push(cur.trim()); cur = ''; isTrigger = false; depth = 0; continue; }
    cur += m[0];
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

class Engine {
  constructor(setup = '', bytes = null, backups = {}) {
    this.backups = backups;
    this.db = bytes ? new SQL.Database(bytes) : new SQL.Database();
    this.db.run('PRAGMA foreign_keys=ON;');
    this.db.run(META);
    if (!bytes && setup) { this.run(setup); this.q('DELETE FROM _log'); }
    this.last = null;
  }
  q(sql, params) {                       // satu statement -> {columns, values}
    const st = this.db.prepare(sql);
    try {
      if (params) st.bind(params);
      const values = [];
      while (st.step()) values.push(st.get());
      return { columns: st.getColumnNames(), values };
    } finally { st.free(); }
  }
  one(sql) { const r = this.q(sql); return r.values[0]?.[0]; }
  log(a, d = '') { this.q('INSERT INTO _log VALUES(?,?)', [a, d]); }
  run(script) {
    const results = [];
    for (const s of splitSQL(script)) results.push(this.exec(s));
    return results;
  }
  exec(s) {
    let m;
    const name = "['\"`]?([\\w]+)['\"`]?(?:\\s*@\\s*['\"`]?[\\w%.]+['\"`]?)?";
    const is = p => (m = s.match(new RegExp('^' + p.replace(/NAME/g, name) + '$', 'is')));
    const msg = text => ({ message: text });
    const need = u => { if (!this.q('SELECT 1 FROM _users WHERE name=?', [u]).values.length) throw new Error(`User/role '${u}' belum ada`); };

    if (is('CREATE\\s+USER\\s+NAME\\s+IDENTIFIED\\s+BY\\s+\'([^\']*)\'')) {
      if (m[2].length < 6) throw new Error('Password minimal 6 karakter (kebijakan keamanan)');
      this.q('INSERT INTO _users(name,pass) VALUES(?,?)', [m[1], '***']); return msg(`User '${m[1]}' dibuat`);
    }
    if (is('CREATE\\s+ROLE\\s+NAME')) { this.q('INSERT INTO _users VALUES(?,NULL,1)', [m[1]]); return msg(`Role '${m[1]}' dibuat`); }
    if (is('DROP\\s+(?:USER|ROLE)\\s+NAME')) {
      need(m[1]); if (m[1] === 'root') throw new Error('root tidak boleh dihapus');
      for (const q of ['DELETE FROM _users WHERE name=?', 'DELETE FROM _grants WHERE grantee=?']) this.q(q, [m[1]]);
      this.q('DELETE FROM _roles WHERE user=?1 OR role=?1', [m[1]]); return msg(`'${m[1]}' dihapus`);
    }
    if (is('ALTER\\s+USER\\s+NAME\\s+IDENTIFIED\\s+BY\\s+\'([^\']*)\'')) {
      need(m[1]); if (m[2].length < 6) throw new Error('Password minimal 6 karakter');
      this.log('PASSWORD', m[1]); return msg('Password diganti');
    }
    if (is('(GRANT|REVOKE)\\s+([\\w\\s,]+?)\\s+ON\\s+([\\w.*]+)\\s+(?:TO|FROM)\\s+NAME')) {
      const [, verb, privs, rawObj, who] = m; need(who);
      const obj = rawObj.replace(/^\w+\./, '').toLowerCase();
      for (let p of privs.split(',')) {
        p = p.trim().toUpperCase().replace(/\s+PRIVILEGES/, '');
        if (!['SELECT', 'INSERT', 'UPDATE', 'DELETE', 'ALL', 'CREATE', 'DROP', 'ALTER', 'INDEX'].includes(p)) throw new Error('Hak akses tidak dikenal: ' + p);
        if (verb.toUpperCase() === 'GRANT') this.q('INSERT OR IGNORE INTO _grants VALUES(?,?,?)', [who, p, obj]);
        else if (p === 'ALL') this.q('DELETE FROM _grants WHERE grantee=? AND obj=?', [who, obj]);
        else this.q('DELETE FROM _grants WHERE grantee=? AND priv=? AND obj=?', [who, p, obj]);
      }
      return msg(`${verb.toUpperCase()} berhasil`);
    }
    if (is('GRANT\\s+NAME\\s+TO\\s+NAME')) {
      need(m[1]); need(m[2]); this.q('INSERT OR IGNORE INTO _roles VALUES(?,?)', [m[2], m[1]]);
      return msg(`Role '${m[1]}' diberikan ke '${m[2]}'`);
    }
    if (is('SHOW\\s+GRANTS\\s+FOR\\s+NAME')) { need(m[1]); return this.q("SELECT priv,obj FROM _grants WHERE grantee=?1 UNION ALL SELECT 'ROLE',role FROM _roles WHERE user=?1", [m[1]]); }
    if (is('SHOW\\s+USERS')) return this.q('SELECT name, CASE is_role WHEN 1 THEN \'role\' ELSE \'user\' END AS tipe FROM _users');
    if (is('SHOW\\s+TABLES')) return this.q("SELECT name AS tabel, type AS jenis FROM sqlite_master WHERE type IN('table','view') AND substr(name,1,1)<>'_' AND name NOT LIKE 'sqlite%'");
    if (is('(?:DESCRIBE|DESC)\\s+(\\w+)')) return this.q('SELECT name AS kolom, type AS tipe, "notnull" AS wajib, pk FROM pragma_table_info(?)', [m[1]]);
    if (is('SHOW\\s+INDEX(?:ES)?\\s+(?:FROM|ON)\\s+(\\w+)')) return this.q('SELECT * FROM pragma_index_list(?)', [m[1]]);
    if (is('SHOW\\s+(?:FULL\\s+)?PROCESSLIST')) return this.q('SELECT * FROM _process');
    if (is('KILL\\s+(\\d+)')) {
      if (!this.q('SELECT 1 FROM _process WHERE id=?', [+m[1]]).values.length) throw new Error('Proses tidak ditemukan');
      this.q('DELETE FROM _process WHERE id=?', [+m[1]]); this.log('KILL', m[1]); return msg(`Proses ${m[1]} dihentikan`);
    }
    if (is('SHOW\\s+VARIABLES')) return this.q('SELECT * FROM _vars');
    if (is('SET\\s+GLOBAL\\s+(\\w+)\\s*=\\s*\'?([\\w.]+)\'?')) {
      const k = m[1].toLowerCase();
      if (!this.q('SELECT 1 FROM _vars WHERE name=?', [k]).values.length) throw new Error('Variabel tidak dikenal: ' + k);
      this.q('UPDATE _vars SET value=? WHERE name=?', [m[2].toUpperCase(), k]); return msg(`${k} = ${m[2]}`);
    }
    if (is('BACKUP\\s+DATABASE(?:\\s+TO\\s+\'([\\w.-]+)\')?')) {
      const file = m[1] || 'backup-' + (Object.keys(this.backups).length + 1) + '.db';
      this.log('BACKUP', file);
      this.backups[file] = toB64(this.snapshot()); return msg('Backup tersimpan: ' + file);
    }
    if (is('SHOW\\s+BACKUPS')) return { columns: ['file'], values: Object.keys(this.backups).map(f => [f]) };
    if (is('RESTORE\\s+DATABASE\\s+FROM\\s+\'([\\w.-]+)\'')) {
      const b = this.backups[m[1]]; if (!b) throw new Error('File backup tidak ada: ' + m[1]);
      const logs = this.q('SELECT * FROM _log').values;
      this.db.close(); this.db = new SQL.Database(fromB64(b)); this.db.run('PRAGMA foreign_keys=ON;');
      this.q('DELETE FROM _log'); logs.forEach(r => this.log(...r)); this.log('RESTORE', m[1]);
      return msg('Database dipulihkan dari ' + m[1]);
    }
    if (/^USE\s+\w+$/i.test(s) || /^FLUSH\s+PRIVILEGES$/i.test(s)) return msg('OK');
    if (/^(ATTACH|DETACH|PRAGMA\s+writable_schema)/i.test(s)) throw new Error('Perintah ini dinonaktifkan');

    // Penyesuaian sintaks MySQL -> SQLite
    s = s.replace(/^TRUNCATE\s+(?:TABLE\s+)?/i, 'DELETE FROM ')
         .replace(/\bINT(?:EGER)?(?:\(\d+\))?\s+(?:AUTO_INCREMENT\s+PRIMARY\s+KEY|PRIMARY\s+KEY\s+AUTO_INCREMENT)/i, 'INTEGER PRIMARY KEY')
         .replace(/^START\s+TRANSACTION$/i, 'BEGIN')
         .replace(/^EXPLAIN\s+(?!QUERY)/i, 'EXPLAIN QUERY PLAN ');
    const r = this.q(s);
    const verb = s.split(/\s+/)[0].toUpperCase();
    if (['BEGIN', 'COMMIT', 'ROLLBACK'].includes(verb)) this.log(verb);
    if (r.columns.length) { if (verb === 'SELECT' || verb === 'WITH') this.last = r; return r; }
    return msg(`OK, ${this.db.getRowsModified()} baris terpengaruh`);
  }
  snapshot() { const b = this.db.export(); this.db.run('PRAGMA foreign_keys=ON;'); return b; }
  tables() { return this.exec('SHOW TABLES').values; }
  dump() {
    let out = '-- Dump Database Simulator\n';
    for (const [name, type, sql] of this.q("SELECT name,type,sql FROM sqlite_master WHERE sql IS NOT NULL AND substr(name,1,1)<>'_' AND name NOT LIKE 'sqlite%' ORDER BY type<>'table'").values) {
      out += sql + ';\n';
      if (type === 'table') for (const row of this.q(`SELECT * FROM "${name}"`).values)
        out += `INSERT INTO "${name}" VALUES(${row.map(v => v === null ? 'NULL' : typeof v === 'number' ? v : "'" + String(v).replace(/'/g, "''") + "'").join(',')});\n`;
    }
    return out;
  }
}
function toB64(u8) { let s = ''; for (let i = 0; i < u8.length; i += 8192) s += String.fromCharCode(...u8.subarray(i, i + 8192)); return btoa(s); }
function fromB64(s) { return Uint8Array.from(atob(s), c => c.charCodeAt(0)); }

/* ---------- Pemeriksa jawaban ---------- */
function sameResult(a, b, ordered) {
  if (!a || a.columns.length !== b.columns.length) return false;
  const norm = r => { const rows = r.values.map(v => JSON.stringify(v.map(x => typeof x === 'number' ? Math.round(x * 100) / 100 : x))); return ordered ? rows : rows.sort(); };
  return JSON.stringify(norm(a)) === JSON.stringify(norm(b));
}
// web = teks halaman preview (hanya untuk misi tipe web)
function checkMission(mission, engine, web, code = '') {
  const c = mission.check;
  try {
    if (c.type === 'result') {
      const ref = new Engine(mission.setup);
      ref.run(c.sql);
      return sameResult(engine.last, ref.last, c.ordered);
    }
    if (c.type === 'state') return !!engine.one(c.sql);
    if (c.type === 'web') {
      if (web == null || !/db\s*\.\s*query/.test(code)) return false;
      const need = c.sql ? engine.q(c.sql).values.flat().map(String) : [];
      return need.every(v => web.includes(v)) && (c.require || []).every(v => web.includes(v)) && !(c.forbid || []).some(v => web.includes(v));
    }
  } catch (e) { console.warn(e); }
  return false;
}
// Uji misi SQL: setup valid, belum lulus sebelum dikerjakan (state), dan lulus dengan kunci jawaban.
function validateMission(m) {
  if (!m.check?.sql?.trim()) throw new Error('Query cek kosong');
  if (!m.solution?.trim()) throw new Error('Kunci jawaban kosong');
  const e = new Engine(m.setup);
  if (m.check.type === 'state' && checkMission(m, e)) throw new Error('Sudah lulus sebelum dikerjakan');
  e.last = null; e.run(m.solution);
  if (!checkMission(m, e)) throw new Error('Kunci jawaban tidak lulus penilaian');
  return true;
}
// Kuis pilihan ganda yang valid saja.
function cleanQuiz(q) {
  return (Array.isArray(q) ? q : []).filter(x => x && typeof x.q === 'string' && Array.isArray(x.options) && x.options.length >= 2 && x.options.length <= 6 && Number.isInteger(x.answer) && x.answer >= 0 && x.answer < x.options.length)
    .slice(0, 5).map(x => ({ q: x.q.slice(0, 400), options: x.options.map(o => String(o).slice(0, 200)), answer: x.answer, explain: String(x.explain || '').slice(0, 400) }));
}

/* ---------- Preview web: iframe terisolasi + jembatan db.query ---------- */
function previewDoc(code) {
  const bridge = `<script>(()=>{let n=0;const w={};window.db={query:(sql,params)=>new Promise((ok,no)=>{w[++n]={ok,no};parent.postMessage({dbq:n,sql,params},'*')})};
addEventListener('message',e=>{if(e.source!==parent)return;const d=e.data;if(d.dbr){const p=w[d.dbr];d.error?p.no(new Error(d.error)):p.ok(d.rows)}
if(d.grade){const g=d.grade;if(g.input){const i=document.querySelector(g.input.sel);if(i)i.value=g.input.val}if(g.click){const b=document.querySelector(g.click);if(b)b.click()}
setTimeout(()=>parent.postMessage({graded:g.id,text:document.body.innerText,missing:!!((g.input&&!document.querySelector(g.input.sel))||(g.click&&!document.querySelector(g.click)))},'*'),500)}});
addEventListener('error',e=>{const p=document.createElement('pre');p.style.color='red';p.textContent='Error: '+e.message;document.body.append(p)});
addEventListener('unhandledrejection',e=>{const p=document.createElement('pre');p.style.color='red';p.textContent='Error: '+e.reason.message;document.body.append(p)})})()<\/script>`;
  return '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{font-family:system-ui;margin:12px;background:#fff;color:#111}table{border-collapse:collapse}td,th{border:1px solid #ccc;padding:4px 10px}</style>' + bridge + code;
}
