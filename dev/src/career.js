/* ===== Sistem Karir WFH DBA: Freelance Hub, Tagihan & Dapur, Insiden Server, Ujian & Sandbox, Duel SQL 60d, Visual ER Designer ===== */
/* Dimuat SEBELUM app.js (sejajar apps.js). Fungsi render & CareerSys berjalan saat runtime dan memakai global engine.js/app.js secara aman. */

const CAREER_APP_META = {
  freelance: ['Freelance Hub', 'fa-solid fa-briefcase'],
  bills: ['Tagihan & Dapur', 'fa-solid fa-file-invoice-dollar'],
  incident: ['Insiden Server', 'fa-solid fa-triangle-exclamation'],
  exam: ['Ujian & Sandbox', 'fa-solid fa-graduation-cap'],
  duel: ['Duel SQL 60d', 'fa-solid fa-bolt']
};

const _CareerMod = (() => {
  /* ---------- Stylesheet Terpusat (#career-css, sekali suntik) ---------- */
  const CAREER_CSS = `
/* ===== Shared Layout & Dark Slate Workstation Theme (cr-) ===== */
.cr-app,.bl-app,.inc-app,.ex-app,.dl-app,.erd-app{
  height:100%;display:flex;flex-direction:column;overflow:hidden;
  background:var(--panel2,#0f141d);color:var(--txt,#edf2f7);
  font-family:'Inter',system-ui,-apple-system,'Segoe UI',sans-serif;
  font-size:13px;line-height:1.45;container-type:inline-size;
}
.cr-app *,.bl-app *,.inc-app *,.ex-app *,.dl-app *,.erd-app *{box-sizing:border-box}
.cr-head{
  display:flex;align-items:center;gap:10px;padding:10px 13px;flex-shrink:0;flex-wrap:wrap;
  background:linear-gradient(180deg,rgba(30,41,59,.92),rgba(15,23,42,.95));
  border-bottom:1px solid var(--line,rgba(148,163,184,.18));
}
.cr-ic{
  width:34px;height:34px;border-radius:10px;display:grid;place-items:center;flex-shrink:0;
  font-size:15px;color:#fff;background:linear-gradient(135deg,var(--acc,#0ea5e9),#2563eb);
  box-shadow:0 4px 12px rgba(14,165,233,.28);
}
.cr-ic.ok{background:linear-gradient(135deg,#10b981,#059669);box-shadow:0 4px 12px rgba(16,185,129,.28)}
.cr-ic.warn{background:linear-gradient(135deg,#f59e0b,#d97706);box-shadow:0 4px 12px rgba(245,158,11,.28)}
.cr-ic.bad{background:linear-gradient(135deg,#ef4444,#b91c1c);box-shadow:0 4px 12px rgba(239,68,68,.35)}
.cr-ic.vio{background:linear-gradient(135deg,#8b5cf6,#6366f1);box-shadow:0 4px 12px rgba(139,92,246,.32)}
.cr-htitle{flex:1;min-width:140px}
.cr-htitle h3{margin:0;font-size:14.5px;font-weight:700;color:var(--txt,#edf2f7);display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.cr-htitle small{display:block;font-size:11.5px;color:var(--mut,#94a3b8)}
.cr-tabs{
  display:flex;gap:5px;padding:7px 12px;background:rgba(9,13,20,.65);
  border-bottom:1px solid var(--line,rgba(148,163,184,.18));flex-shrink:0;overflow-x:auto;
}
.cr-tab{
  padding:6px 11px;min-height:32px;border-radius:8px;font-size:12px;font-weight:600;
  background:transparent;border:1px solid transparent;color:var(--mut,#94a3b8);white-space:nowrap;
  display:inline-flex;align-items:center;gap:6px;
}
.cr-tab:hover{color:var(--txt,#edf2f7);background:rgba(148,163,184,.08)}
.cr-tab.on{background:rgba(14,165,233,.16);border-color:rgba(56,189,248,.45);color:var(--acc2,#38bdf8)}
.cr-scroll{flex:1;min-height:0;overflow:auto;padding:12px}
.cr-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:10px}
.cr-kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(125px,1fr));gap:8px;margin-bottom:11px}
.cr-kpi{
  background:var(--panel,rgba(19,25,36,.9));border:1px solid var(--line,rgba(148,163,184,.18));
  border-radius:10px;padding:9px 11px;display:flex;flex-direction:column;gap:2px;
}
.cr-kpi small{font-size:11px;color:var(--mut,#94a3b8);display:flex;align-items:center;gap:5px}
.cr-kpi strong{font-size:16px;font-weight:700;color:var(--txt,#edf2f7)}
.cr-card{
  background:var(--panel,rgba(19,25,36,.9));border:1px solid var(--line,rgba(148,163,184,.18));
  border-radius:11px;padding:12px;margin-bottom:10px;
}
.cr-card.hi{border-color:rgba(56,189,248,.48);box-shadow:0 0 0 1px rgba(56,189,248,.12) inset}
.cr-card.ok{border-color:rgba(34,197,94,.45);background:rgba(20,42,32,.48)}
.cr-card.warn{border-color:rgba(245,158,11,.45);background:rgba(46,34,16,.48)}
.cr-card.bad{border-color:rgba(239,68,68,.55);background:rgba(54,18,22,.52)}
.cr-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.cr-between{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
.cr-badge{
  display:inline-flex;align-items:center;gap:5px;padding:2px 8px;border-radius:99px;
  font-size:11px;font-weight:600;border:1px solid var(--line,rgba(148,163,184,.22));
  background:rgba(255,255,255,.04);color:var(--mut,#94a3b8);white-space:nowrap;
}
.cr-badge.acc{color:var(--acc2,#38bdf8);border-color:rgba(56,189,248,.4);background:rgba(14,165,233,.12)}
.cr-badge.ok{color:var(--ok,#22c55e);border-color:rgba(34,197,94,.4);background:rgba(34,197,94,.12)}
.cr-badge.warn{color:var(--warn,#f59e0b);border-color:rgba(245,158,11,.45);background:rgba(245,158,11,.13)}
.cr-badge.bad{color:var(--bad,#ef4444);border-color:rgba(239,68,68,.5);background:rgba(239,68,68,.15)}
.cr-btn{
  padding:6px 11px;min-height:33px;border-radius:8px;font-size:12px;font-weight:600;
  background:rgba(30,41,59,.92);border:1px solid var(--line,rgba(148,163,184,.24));
  color:var(--txt,#edf2f7);display:inline-flex;align-items:center;justify-content:center;gap:6px;white-space:nowrap;
}
.cr-btn:hover:not(:disabled){border-color:var(--acc2,#38bdf8);background:rgba(44,58,82,.96)}
.cr-btn.pri{background:#0284c7;border-color:rgba(56,189,248,.6);color:#fff}
.cr-btn.pri:hover:not(:disabled){background:#0369a1}
.cr-btn.ok{background:#15803d;border-color:rgba(74,222,128,.5);color:#fff}
.cr-btn.ok:hover:not(:disabled){background:#166534}
.cr-btn.warn{background:#b45309;border-color:rgba(251,191,36,.5);color:#fff}
.cr-btn.warn:hover:not(:disabled){background:#92400e}
.cr-btn.bad{background:#b91c1c;border-color:rgba(248,113,113,.55);color:#fff}
.cr-btn.bad:hover:not(:disabled){background:#991b1b}
.cr-btn.sm{padding:4px 8px;min-height:27px;font-size:11.5px}
.cr-sql{
  width:100%;min-height:110px;font-family:ui-monospace,Consolas,Menlo,monospace;font-size:12.5px;
  background:#050914;color:#e2e8f0;border:1px solid var(--line,rgba(148,163,184,.24));
  border-radius:9px;padding:9px 10px;resize:vertical;line-height:1.45;
}
.cr-sql:focus{border-color:var(--acc,#0ea5e9);outline:none}
.cr-mono{font-family:ui-monospace,Consolas,Menlo,monospace}
.cr-mut{color:var(--mut,#94a3b8);font-size:12px}
.cr-prog{height:8px;border-radius:99px;background:#050914;border:1px solid var(--line);overflow:hidden}
.cr-prog i{display:block;height:100%;background:linear-gradient(90deg,var(--acc,#0ea5e9),var(--ok,#22c55e));transition:width .35s ease}
.cr-prog.bad i{background:linear-gradient(90deg,#f59e0b,#ef4444)}
.cr-neg-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin:8px 0}
.cr-neg-opt{
  flex-direction:column;gap:2px;padding:7px 6px;border-radius:8px;font-size:11.5px;min-height:48px;
  background:rgba(15,23,42,.9);border:1px solid var(--line);text-align:center;
}
.cr-neg-opt.on{border-color:var(--acc2,#38bdf8);background:rgba(14,165,233,.18);color:#fff}
.cr-neg-opt small{font-size:10.5px;color:var(--mut)}
.cr-schema-chip{
  display:inline-flex;align-items:center;gap:5px;padding:3px 8px;border-radius:6px;
  background:#06090f;border:1px solid var(--line);font-size:11.5px;font-family:ui-monospace,Consolas,monospace;
}

/* ===== Bills & Kitchen (bl-) ===== */
.bl-meter{
  display:flex;align-items:center;gap:12px;flex-wrap:wrap;padding:12px;border-radius:11px;
  background:linear-gradient(135deg,rgba(14,165,233,.13),rgba(15,23,42,.92));
  border:1px solid rgba(56,189,248,.32);margin-bottom:10px;
}
.bl-kwh{font-size:24px;font-weight:800;color:var(--acc2,#38bdf8);font-family:ui-monospace,Consolas,monospace;line-height:1.1}
.bl-dev-list{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}
.bl-shop-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:10px}
.bl-item{
  background:var(--panel,rgba(19,25,36,.9));border:1px solid var(--line);border-radius:11px;
  padding:11px;display:flex;flex-direction:column;gap:7px;justify-content:space-between;
}
.bl-item-ic{
  width:36px;height:36px;border-radius:10px;display:grid;place-items:center;font-size:16px;
  background:rgba(14,165,233,.14);color:var(--acc2,#38bdf8);border:1px solid rgba(56,189,248,.28);flex-shrink:0;
}

/* ===== Incident & Floating Non-Blocking Banner (inc-) ===== */
@keyframes incPulse{0%,100%{box-shadow:0 8px 28px rgba(239,68,68,.28),0 0 0 0 rgba(239,68,68,.45)}50%{box-shadow:0 8px 28px rgba(239,68,68,.48),0 0 0 6px rgba(239,68,68,0)}}
#careerIncidentBanner{
  position:fixed;top:58px;left:50%;transform:translateX(-50%);z-index:65;
  width:min(680px,calc(100vw - 18px));display:flex;align-items:center;gap:10px;flex-wrap:wrap;
  padding:9px 12px;border-radius:12px;
  background:linear-gradient(135deg,rgba(69,10,10,.96),rgba(23,12,24,.97));
  border:1px solid rgba(248,113,113,.75);color:#fef2f2;
  backdrop-filter:blur(12px);animation:incPulse 1.8s infinite;
}
.inc-b-ic{
  width:32px;height:32px;border-radius:9px;background:rgba(239,68,68,.25);color:#fca5a5;
  display:grid;place-items:center;font-size:15px;flex-shrink:0;
}
.inc-b-txt{flex:1;min-width:150px}
.inc-b-txt b{display:block;font-size:12.5px;color:#fff;line-height:1.25}
.inc-b-txt small{display:block;font-size:11px;color:#fecaca}
.inc-sla-pill{
  font-family:ui-monospace,Consolas,monospace;font-weight:800;font-size:13px;
  padding:4px 9px;border-radius:8px;background:rgba(0,0,0,.45);border:1px solid rgba(248,113,113,.55);color:#fde047;
}
.inc-term{
  background:#050811;border:1px solid rgba(148,163,184,.2);border-radius:9px;padding:9px 11px;
  font-family:ui-monospace,Consolas,monospace;font-size:11.5px;color:#cbd5e1;
  max-height:140px;overflow:auto;white-space:pre-wrap;word-break:break-word;
}
.inc-sla-big{
  font-family:ui-monospace,Consolas,monospace;font-size:22px;font-weight:800;
  padding:5px 12px;border-radius:10px;background:rgba(239,68,68,.16);
  border:1px solid rgba(248,113,113,.5);color:#fca5a5;
}

/* ===== Exam & Sandbox (ex-) ===== */
.ex-opt{
  width:100%;text-align:left;justify-content:flex-start;padding:9px 11px;border-radius:9px;
  background:rgba(15,23,42,.92);border:1px solid var(--line);font-size:12.5px;
}
.ex-opt:hover{border-color:var(--acc2,#38bdf8)}
.ex-opt.sel{border-color:var(--acc2,#38bdf8);background:rgba(14,165,233,.2);color:#fff}
.ex-opt.ok{border-color:var(--ok,#22c55e);background:rgba(34,197,94,.18)}
.ex-opt.bad{border-color:var(--bad,#ef4444);background:rgba(239,68,68,.18)}
.ex-qnav{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px}
.ex-qdot{
  width:32px;height:30px;min-height:30px;padding:0;border-radius:8px;font-size:12px;font-weight:700;
  background:rgba(15,23,42,.9);border:1px solid var(--line);color:var(--mut);
}
.ex-qdot.cur{border-color:var(--acc2);color:#fff;background:rgba(14,165,233,.25)}
.ex-qdot.ans{border-color:rgba(34,197,94,.55);color:var(--ok)}
.ex-tpl-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:10px}

/* ===== Duel SQL 60d (dl-) ===== */
.dl-vs{
  display:grid;grid-template-columns:1fr auto 1fr;gap:10px;align-items:center;
  padding:11px;border-radius:11px;background:linear-gradient(135deg,rgba(14,165,233,.12),rgba(139,92,246,.12));
  border:1px solid var(--line);margin-bottom:10px;
}
.dl-clock{
  font-family:ui-monospace,Consolas,monospace;font-size:22px;font-weight:800;
  padding:6px 12px;border-radius:10px;background:#050914;border:1px solid var(--acc);color:var(--acc2);
  text-align:center;min-width:74px;
}
.dl-clock.low{border-color:var(--bad);color:var(--bad)}
.dl-code-box{
  font-family:ui-monospace,Consolas,monospace;font-size:24px;font-weight:800;letter-spacing:4px;
  padding:10px 16px;border-radius:10px;background:#050914;border:1px dashed var(--acc2);
  color:#fff;text-align:center;user-select:all;
}

/* ===== Visual ER Designer (erd-) ===== */
.erd-toolbar{
  display:flex;align-items:center;gap:6px;padding:8px 10px;flex-shrink:0;flex-wrap:wrap;
  background:rgba(15,23,42,.95);border-bottom:1px solid var(--line);
}
.erd-drawer{
  padding:10px 12px;background:rgba(11,16,28,.98);border-bottom:1px solid var(--line);
  flex-shrink:0;max-height:48%;overflow:auto;
}
.erd-col-row{display:grid;grid-template-columns:1.3fr 1fr auto auto auto;gap:6px;align-items:center;margin-bottom:6px}
.erd-stage{
  flex:1;min-height:0;overflow:auto;position:relative;
  background-color:#070b14;
  background-image:radial-gradient(rgba(148,163,184,.16) 1px,transparent 1px);
  background-size:20px 20px;
}
.erd-canvas{position:relative;min-width:100%;min-height:100%}
.erd-svg{position:absolute;inset:0;pointer-events:none;overflow:visible}
.erd-node{
  position:absolute;width:214px;border-radius:10px;overflow:hidden;
  background:rgba(19,25,38,.96);border:1px solid rgba(56,189,248,.42);
  box-shadow:0 10px 24px rgba(0,0,0,.45);user-select:none;
}
.erd-node:hover{border-color:rgba(56,189,248,.85);z-index:5}
.erd-node.dragging{border-color:#fbbf24;box-shadow:0 14px 32px rgba(0,0,0,.65);z-index:12;opacity:.96}
.erd-node-hd{
  display:flex;align-items:center;justify-content:space-between;gap:6px;
  padding:7px 9px;background:linear-gradient(135deg,rgba(14,165,233,.22),rgba(30,41,59,.95));
  border-bottom:1px solid var(--line);cursor:grab;touch-action:none;
}
.erd-node-hd:active{cursor:grabbing}
.erd-node-hd b{font-size:12.5px;color:#f8fafc;display:flex;align-items:center;gap:6px;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.erd-node-hd b i{color:var(--acc2,#38bdf8);font-size:11.5px;flex-shrink:0}
.erd-node-cnt{font-size:10px;font-family:ui-monospace,Consolas,monospace;color:var(--mut);background:rgba(0,0,0,.35);padding:1px 6px;border-radius:99px;flex-shrink:0}
.erd-cols{padding:4px 0}
.erd-col{
  display:flex;align-items:center;gap:6px;padding:3px 9px;font-size:11.5px;
  border-bottom:1px solid rgba(148,163,184,.08);
}
.erd-col:last-child{border-bottom:0}
.erd-col .cname{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#e2e8f0}
.erd-col .ctype{font-size:10.5px;font-family:ui-monospace,Consolas,monospace;color:var(--mut);flex-shrink:0}
.erd-pk-ic{color:#fbbf24;font-size:10px;width:12px;text-align:center;flex-shrink:0}
.erd-fk-ic{color:#38bdf8;font-size:10px;width:12px;text-align:center;flex-shrink:0}
.erd-dot-ic{color:#475569;font-size:6px;width:12px;text-align:center;flex-shrink:0}
.erd-legend{
  display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:6px 10px;font-size:11px;
  color:var(--mut);background:rgba(9,13,20,.9);border-top:1px solid var(--line);flex-shrink:0;
}

@container (max-width:520px){
  .cr-grid,.bl-shop-grid,.ex-tpl-grid{grid-template-columns:1fr}
  .cr-neg-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
  .dl-vs{grid-template-columns:1fr;text-align:center}
  .erd-col-row{grid-template-columns:1fr 1fr auto}
  .cr-scroll{padding:9px}
  .cr-head{padding:8px 10px}
}
@media (max-width:480px){
  #careerIncidentBanner{top:54px;padding:8px 10px;gap:7px}
  .inc-b-txt b{font-size:12px}
}
`;

  function ensureCss() {
    if (typeof document === 'undefined' || !document.head) return;
    if (document.getElementById('career-css')) return;
    const s = document.createElement('style');
    s.id = 'career-css';
    s.textContent = CAREER_CSS;
    document.head.appendChild(s);
  }
  ensureCss();

  /* ---------- Safe Runtime Guards & Helpers ---------- */
  const qs = (s, root) => (root || document).querySelector(s);
  const qsa = (s, root) => [...(root || document).querySelectorAll(s)];
  const hEsc = v => (typeof esc === 'function'
    ? esc(v)
    : String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));
  const rp = n => 'Rp' + Math.round(Number(n) || 0).toLocaleString('id');
  const qIdent = name => '"' + String(name || '').replace(/"/g, '""') + '"';

  function getP() {
    return (typeof P !== 'undefined' && P && typeof P === 'object') ? P : null;
  }

  function ensureEngine() {
    try {
      if (typeof loadEngine === 'function') loadEngine();
    } catch {}
    return (typeof engine !== 'undefined' && engine) ? engine : null;
  }

  function safeSave() {
    try { if (typeof save === 'function') save(); } catch {}
  }

  function safeToast(msg, bad) {
    try { if (typeof toast === 'function') toast(msg, !!bad); } catch {}
  }

  function safeBeep(kind) {
    try { if (typeof beep === 'function') beep(kind); } catch {}
  }

  function playAlarm() {
    try {
      if (typeof beep === 'function') {
        if (/alarm/.test(String(beep))) beep('alarm');
        else beep('ring');
      }
    } catch {}
  }

  function safeLaunch(k) {
    try { if (typeof launch === 'function') launch(k); } catch {}
  }

  function safeRefresh(...ks) {
    try { if (typeof refresh === 'function') refresh(...ks); } catch {}
  }

  function safeDesktop() {
    try { if (typeof desktop === 'function') desktop(); } catch {}
  }

  function safePublishScore() {
    try { if (typeof publishScore === 'function') publishScore(); } catch {}
  }

  function safePhoneRender() {
    try { if (typeof PhoneUI !== 'undefined' && PhoneUI && typeof PhoneUI.render === 'function') PhoneUI.render(); } catch {}
  }

  function safeSpeak(text, gender = 'female') {
    const p = getP();
    if (p && p.mute) return;
    try {
      if (typeof speak === 'function') speak(text, gender);
    } catch {}
  }

  function safeStopSpeak() {
    try {
      if (typeof stopSpeak === 'function') stopSpeak();
      else if (typeof window !== 'undefined' && window.speechSynthesis) window.speechSynthesis.cancel();
    } catch {}
  }

  function safeEmit(key, text) {
    try { if (typeof emitEvent === 'function') emitEvent(key, text); } catch {}
  }

  function addDaneLog(label, amt) {
    if (typeof window.logRaie === 'function') { window.logRaie(amt, label); return; }
    const p = getP();
    if (!p) return;
    p.raieLog ||= p.daneLog || [{ label: 'Saldo Awal RAIE', amt: 50000, ts: Date.now() }];
    p.raieLog.unshift({ label: String(label), amt: Math.round(Number(amt) || 0), ts: Date.now() });
    if (p.raieLog.length > 40) p.raieLog.length = 40;
    p.daneLog = p.raieLog;
  }

  function renderResult(r) {
    if (typeof table === 'function') return table(r);
    if (!r) return '';
    if (r.message) return `<div class="msg"><i class="fa-solid fa-check"></i> ${hEsc(r.message)}</div>`;
    return `<div class="res"><table class="t"><tr>${(r.columns || []).map(c => `<th>${hEsc(c)}</th>`).join('')}</tr>${(r.values || []).slice(0, 150).map(v => `<tr>${v.map(x => `<td>${x === null ? '<span class="mut">NULL</span>' : hEsc(x)}</td>`).join('')}</tr>`).join('')}</table></div><div class="cr-mut">${(r.values || []).length} baris</div>`;
  }

  function fmtMmSs(sec) {
    const s = Math.max(0, Math.floor(sec || 0));
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  }

  function copyText(text, label = 'SQL') {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(text).then(() => safeToast(`${label} berhasil disalin ke clipboard`)).catch(() => safeToast('Gagal menyalin ke clipboard', true));
        return;
      }
    } catch {}
    safeToast(`${label} siap disalin`);
  }

  function resetUserSchema(eng) {
    if (!eng) return;
    eng.q('PRAGMA foreign_keys=OFF');
    const objs = eng.q("SELECT name, type FROM sqlite_master WHERE type IN ('view','trigger','table') AND substr(name,1,1)<>'_' AND name NOT LIKE 'sqlite_%'").values;
    for (const [name, type] of objs) {
      if (type === 'view') eng.q(`DROP VIEW IF EXISTS ${qIdent(name)}`);
      else if (type === 'trigger') eng.q(`DROP TRIGGER IF EXISTS ${qIdent(name)}`);
    }
    for (const [name, type] of objs) {
      if (type === 'table') eng.q(`DROP TABLE IF EXISTS ${qIdent(name)}`);
    }
    eng.q('PRAGMA foreign_keys=ON');
  }

  function listUserTables(eng) {
    if (!eng) return [];
    try {
      return eng.q("SELECT name FROM sqlite_master WHERE type='table' AND substr(name,1,1)<>'_' AND name NOT LIKE 'sqlite_%' ORDER BY name").values.map(r => r[0]);
    } catch { return []; }
  }

  function hasIndexOnCols(eng, tbl, targetCols) {
    try {
      const idxs = eng.q('SELECT name, "unique" FROM pragma_index_list(?)', [tbl]).values;
      for (const [idxName, uniq] of idxs) {
        const cols = eng.q('SELECT name FROM pragma_index_info(?)', [idxName]).values.map(r => String(r[0]).toLowerCase());
        if (targetCols.some(c => cols.includes(c.toLowerCase()))) return { found: true, unique: !!uniq, name: idxName, cols };
      }
    } catch {}
    return { found: false, unique: false, name: '', cols: [] };
  }

  function makeIsolatedEngine(setupSql) {
    const main = ensureEngine();
    if (typeof Engine === 'function' && typeof SQL !== 'undefined' && SQL) {
      return new Engine(setupSql || '', null, {});
    }
    if (main) {
      resetUserSchema(main);
      if (setupSql) main.run(setupSql);
      main.last = null;
      return main;
    }
    throw new Error('Mesin database SQLite belum siap.');
  }

  function compareResults(a, b, ordered = false) {
    if (typeof sameResult === 'function') return sameResult(a, b, ordered);
    if (!a || !b || (a.columns || []).length !== (b.columns || []).length) return false;
    const norm = r => {
      const rows = (r.values || []).map(v => JSON.stringify(v.map(x => typeof x === 'number' ? Math.round(x * 100) / 100 : x)));
      return ordered ? rows : rows.sort();
    };
    return JSON.stringify(norm(a)) === JSON.stringify(norm(b));
  }

  /* =====================================================================
     STATE INITIALIZERS
     ===================================================================== */
  function getCareerState() {
    const p = getP();
    if (!p) return { rating: 4.5, completed: 0, failed: 0, active: null, history: [], declined: {}, incidentsSolved: 0 };
    if (!p.career || typeof p.career !== 'object') {
      p.career = { rating: 4.5, completed: 0, failed: 0, active: null, history: [], declined: {}, incidentsSolved: 0 };
    }
    const c = p.career;
    if (typeof c.rating !== 'number' || !Number.isFinite(c.rating)) c.rating = 4.5;
    c.rating = Math.max(1.0, Math.min(5.0, Math.round(c.rating * 100) / 100));
    if (typeof c.completed !== 'number') c.completed = 0;
    if (typeof c.failed !== 'number') c.failed = 0;
    if (!Array.isArray(c.history)) c.history = [];
    if (!c.declined || typeof c.declined !== 'object') c.declined = {};
    if (typeof c.incidentsSolved !== 'number') c.incidentsSolved = 0;
    return c;
  }

  function getBillsState() {
    const p = getP();
    if (!p) return { lastBillDay: 1, electricKwh: 12, unpaidElectric: 0, unpaidWifi: 0, wifiThrottled: false, unpaidSinceDay: 0, lastProcessedDay: 1 };
    const curDay = typeof p.day === 'number' && p.day >= 1 ? p.day : 1;
    if (!p.bills || typeof p.bills !== 'object') {
      p.bills = {
        lastBillDay: 1,
        electricKwh: 12,
        unpaidElectric: 0,
        unpaidWifi: 0,
        wifiThrottled: false,
        unpaidSinceDay: 0,
        lastProcessedDay: curDay > 1 ? curDay - 1 : 1
      };
    }
    const b = p.bills;
    if (typeof b.lastBillDay !== 'number') b.lastBillDay = 1;
    if (typeof b.electricKwh !== 'number' || !Number.isFinite(b.electricKwh)) b.electricKwh = 12;
    if (typeof b.unpaidElectric !== 'number') b.unpaidElectric = 0;
    if (typeof b.unpaidWifi !== 'number') b.unpaidWifi = 0;
    if (typeof b.wifiThrottled !== 'boolean') b.wifiThrottled = false;
    if (typeof b.unpaidSinceDay !== 'number') b.unpaidSinceDay = (b.unpaidElectric > 0 || b.unpaidWifi > 0) ? curDay : 0;
    if (typeof b.lastProcessedDay !== 'number') b.lastProcessedDay = curDay;
    if (typeof p.fridgeStock !== 'number') p.fridgeStock = 4;
    if (typeof p.catFood !== 'number') p.catFood = 2;
    return b;
  }

  function getDailyKwhBreakdown() {
    const p = getP();
    const dev = (p && p.roomDev && typeof p.roomDev === 'object') ? p.roomDev : { light: true, ac: false, tv: false, pc: false };
    const items = [
      { key: 'base', label: 'Dasar (Router & Kulkas)', kwh: 8, on: true, icon: 'fa-plug' },
      { key: 'light', label: 'Lampu Kamar', kwh: 6, on: dev.light !== false, icon: 'fa-lightbulb' },
      { key: 'pc', label: 'PC Workstation', kwh: 14, on: !!dev.pc, icon: 'fa-desktop' },
      { key: 'tv', label: 'Smart TV', kwh: 10, on: !!dev.tv, icon: 'fa-tv' },
      { key: 'ac', label: 'AC Split Inverter', kwh: 18, on: !!dev.ac, icon: 'fa-wind' }
    ];
    const total = items.reduce((s, x) => s + (x.on ? x.kwh : 0), 0);
    return { items, total };
  }

  /* =====================================================================
     1. FREELANCE HUB (6 KONTRAK WFH DBA + NEGOSIASI + DEADLINE)
     ===================================================================== */
  const CONTRACTS = [
    {
      id: 'fl_cafe_rekap',
      client: 'Kopi Senja Nusantara',
      title: 'View Laporan Omzet per Kategori Menu',
      desc: 'Manajemen jaringan kafe butuh VIEW siap pakai untuk memantau omzet kategori menu dari pesanan yang sudah LUNAS.',
      basePay: 120000,
      deadlineDays: 2,
      minRating: 3.0,
      setup: `PRAGMA foreign_keys=OFF;
DROP VIEW IF EXISTS v_omzet_kategori;
DROP TABLE IF EXISTS order_kopi;
DROP TABLE IF EXISTS menu_kopi;
PRAGMA foreign_keys=ON;
CREATE TABLE menu_kopi(id INTEGER PRIMARY KEY, nama TEXT NOT NULL, kategori TEXT NOT NULL, harga INT NOT NULL);
INSERT INTO menu_kopi VALUES
  (1,'Es Kopi Susu Gula Aren','Kopi',24000),
  (2,'Americano','Kopi',20000),
  (3,'Matcha Latte','Non-Kopi',28000),
  (4,'Cokelat Dingin','Non-Kopi',26000),
  (5,'Croissant Butter','Snack',22000),
  (6,'Pisang Goreng Keju','Snack',18000);
CREATE TABLE order_kopi(id INTEGER PRIMARY KEY, menu_id INT REFERENCES menu_kopi(id), qty INT NOT NULL, status TEXT NOT NULL);
INSERT INTO order_kopi VALUES
  (1,1,4,'LUNAS'),(2,2,3,'LUNAS'),(3,3,2,'LUNAS'),(4,4,2,'BATAL'),
  (5,5,3,'LUNAS'),(6,6,2,'LUNAS'),(7,1,2,'BATAL'),(8,3,3,'LUNAS');`,
      task: "Buat VIEW bernama `v_omzet_kategori` dengan 2 kolom (`kategori`, `total_omzet`) yang menghitung `SUM(harga * qty)` khusus pesanan berstatus `'LUNAS'`, dikelompokkan per `kategori`.",
      hint: "CREATE VIEW v_omzet_kategori AS\nSELECT m.kategori, SUM(m.harga * o.qty) AS total_omzet\nFROM order_kopi o\nJOIN menu_kopi m ON m.id = o.menu_id\nWHERE o.status = 'LUNAS'\nGROUP BY m.kategori;",
      verify(eng) {
        const hasView = eng.one("SELECT COUNT(*) FROM sqlite_master WHERE type='view' AND lower(name)='v_omzet_kategori'");
        if (!hasView) return { ok: false, msg: "VIEW 'v_omzet_kategori' belum dibuat." };
        const res = eng.q('SELECT kategori, total_omzet FROM v_omzet_kategori ORDER BY total_omzet DESC');
        const map = Object.fromEntries(res.values.map(r => [String(r[0]), Number(r[1])]));
        const ok = res.values.length === 3 && map['Kopi'] === 156000 && map['Non-Kopi'] === 140000 && map['Snack'] === 102000;
        return ok
          ? { ok: true, msg: 'VIEW v_omzet_kategori valid dan angkanya tepat!' }
          : { ok: false, msg: "Hasil VIEW belum cocok. Pastikan filter WHERE status='LUNAS' dan SUM(harga * qty) per kategori." };
      }
    },
    {
      id: 'fl_klinik_index',
      client: 'Klinik Sehat Mandiri',
      title: 'Optimasi Index Antrean & Pembersihan Status',
      desc: 'Pencarian antrean pasien di poli melambat drastis dan masih ada status gantung dari migrasi minggu lalu.',
      basePay: 180000,
      deadlineDays: 2,
      minRating: 3.5,
      setup: (() => {
        const polis = ['Umum', 'Gigi', 'Anak', 'Penyakit Dalam', 'KIA'];
        const rows = [];
        for (let i = 1; i <= 60; i++) {
          const poli = polis[i % polis.length];
          const st = i % 7 === 0 ? 'MENUNGGU_LAMA' : (i % 4 === 0 ? 'MENUNGGU' : 'SELESAI');
          rows.push(`(${i},'RM-${String(1000 + i)}','Pasien ${i}','${poli}','2026-12-${String((i % 20) + 1).padStart(2, '0')}','${st}')`);
        }
        return `DROP TABLE IF EXISTS kunjungan_klinik;
CREATE TABLE kunjungan_klinik(id INTEGER PRIMARY KEY, no_rm TEXT, nama_pasien TEXT, poli TEXT, tanggal TEXT, status TEXT);
INSERT INTO kunjungan_klinik VALUES ${rows.join(',')};`;
      })(),
      task: "1) Buat INDEX pada tabel `kunjungan_klinik` untuk kolom `poli` (boleh gabungan `poli, status`). 2) Ubah semua baris berstatus `'MENUNGGU_LAMA'` menjadi `'SELESAI'`.",
      hint: "CREATE INDEX idx_kunjungan_poli ON kunjungan_klinik(poli, status);\nUPDATE kunjungan_klinik SET status = 'SELESAI' WHERE status = 'MENUNGGU_LAMA';",
      verify(eng) {
        const hasTbl = eng.one("SELECT COUNT(*) FROM sqlite_master WHERE type='table' AND name='kunjungan_klinik'");
        if (!hasTbl) return { ok: false, msg: "Tabel 'kunjungan_klinik' belum dimuat. Klik 'Muat Database Kontrak' dahulu." };
        const idx = hasIndexOnCols(eng, 'kunjungan_klinik', ['poli']);
        if (!idx.found) return { ok: false, msg: "INDEX pada kolom 'poli' di tabel kunjungan_klinik belum ditemukan." };
        const stale = Number(eng.one("SELECT COUNT(*) FROM kunjungan_klinik WHERE status='MENUNGGU_LAMA'")) || 0;
        const total = Number(eng.one('SELECT COUNT(*) FROM kunjungan_klinik')) || 0;
        if (total < 60) return { ok: false, msg: 'Jangan menghapus data pasien, cukup UPDATE statusnya.' };
        if (stale > 0) return { ok: false, msg: `Masih ada ${stale} baris berstatus 'MENUNGGU_LAMA'.` };
        return { ok: true, msg: `Index '${idx.name}' aktif dan seluruh status antrean bersih!` };
      }
    },
    {
      id: 'fl_toko_stok',
      client: 'Distributor Sembako Jaya',
      title: 'Audit Stok Minus & Tabel Master Supplier',
      desc: 'Bug POS menyebabkan beberapa stok tercatat negatif. Tim gudang juga butuh tabel master supplier resmi.',
      basePay: 240000,
      deadlineDays: 3,
      minRating: 4.0,
      setup: `DROP TABLE IF EXISTS supplier_gudang;
DROP TABLE IF EXISTS barang_gudang;
CREATE TABLE barang_gudang(id INTEGER PRIMARY KEY, sku TEXT, nama TEXT, stok INT, harga_beli INT);
INSERT INTO barang_gudang VALUES
  (1,'BRG-01','Beras Premium 5kg',42,68000),
  (2,'BRG-02','Minyak Goreng 2L',-4,34000),
  (3,'BRG-03','Gula Pasir 1kg',80,16500),
  (4,'BRG-04','Tepung Terigu 1kg',-2,12000),
  (5,'BRG-05','Telur Ayam 1kg',25,27500),
  (6,'BRG-06','Kopi Bubuk 500g',19,41000),
  (7,'BRG-07','Mie Instan Dus',15,112000),
  (8,'BRG-08','Susu UHT 1L',33,19500);`,
      task: "1) Perbaiki semua stok negatif (`stok < 0`) di `barang_gudang` menjadi `0` tanpa menghapus baris. 2) Buat tabel `supplier_gudang(id INTEGER PRIMARY KEY, nama TEXT NOT NULL, kota TEXT)` dan isi minimal 2 supplier.",
      hint: "UPDATE barang_gudang SET stok = 0 WHERE stok < 0;\nCREATE TABLE supplier_gudang(id INTEGER PRIMARY KEY, nama TEXT NOT NULL, kota TEXT);\nINSERT INTO supplier_gudang VALUES (1,'PT Pangan Makmur','Surabaya'),(2,'CV Sumber Tani','Semarang');",
      verify(eng) {
        if (!eng.one("SELECT COUNT(*) FROM sqlite_master WHERE type='table' AND name='barang_gudang'")) {
          return { ok: false, msg: "Tabel 'barang_gudang' belum dimuat." };
        }
        const neg = Number(eng.one('SELECT COUNT(*) FROM barang_gudang WHERE stok < 0')) || 0;
        const cnt = Number(eng.one('SELECT COUNT(*) FROM barang_gudang')) || 0;
        if (cnt < 8) return { ok: false, msg: 'Jumlah baris barang_gudang berkurang. Jangan hapus baris barang!' };
        if (neg > 0) return { ok: false, msg: `Masih ada ${neg} barang dengan stok minus.` };
        const cols = eng.q("SELECT name FROM pragma_table_info('supplier_gudang')").values.map(r => String(r[0]).toLowerCase());
        if (!['id', 'nama', 'kota'].every(c => cols.includes(c))) {
          return { ok: false, msg: "Tabel 'supplier_gudang' harus memiliki kolom id, nama, dan kota." };
        }
        const scnt = Number(eng.one('SELECT COUNT(*) FROM supplier_gudang')) || 0;
        if (scnt < 2) return { ok: false, msg: 'Isi minimal 2 data supplier ke tabel supplier_gudang.' };
        return { ok: true, msg: 'Stok negatif sudah nol dan tabel supplier_gudang siap dipakai!' };
      }
    },
    {
      id: 'fl_fintech_audit',
      client: 'PayKilat Fintech',
      title: 'Deduplikasi Mutasi Wallet & Unique Constraint',
      desc: 'Webhook pembayaran mengirim notifikasi ganda. Hapus transaksi duplikat dan kunci kolom kode_ref agar unik.',
      basePay: 320000,
      deadlineDays: 3,
      minRating: 4.2,
      setup: `DROP TABLE IF EXISTS mutasi_wallet;
CREATE TABLE mutasi_wallet(id INTEGER PRIMARY KEY, user_id INT, kode_ref TEXT, nominal INT, tipe TEXT);
INSERT INTO mutasi_wallet VALUES
  (1,101,'REF-9001',150000,'TOPUP'),
  (2,102,'REF-9002',75000,'TOPUP'),
  (3,101,'REF-9001',150000,'TOPUP'),
  (4,103,'REF-9003',220000,'TRANSFER'),
  (5,104,'REF-9004',50000,'TOPUP'),
  (6,102,'REF-9002',75000,'TOPUP'),
  (7,105,'REF-9005',310000,'TOPUP'),
  (8,106,'REF-9006',95000,'TRANSFER'),
  (9,105,'REF-9005',310000,'TOPUP');`,
      task: "1) Hapus baris duplikat pada `mutasi_wallet` (sisakan `id` terkecil untuk setiap `kode_ref`). 2) Buat `UNIQUE INDEX` pada kolom `kode_ref` tabel `mutasi_wallet`.",
      hint: "DELETE FROM mutasi_wallet\nWHERE id NOT IN (SELECT MIN(id) FROM mutasi_wallet GROUP BY kode_ref);\nCREATE UNIQUE INDEX idx_mutasi_kode_ref ON mutasi_wallet(kode_ref);",
      verify(eng) {
        if (!eng.one("SELECT COUNT(*) FROM sqlite_master WHERE type='table' AND name='mutasi_wallet'")) {
          return { ok: false, msg: "Tabel 'mutasi_wallet' belum dimuat." };
        }
        const total = Number(eng.one('SELECT COUNT(*) FROM mutasi_wallet')) || 0;
        const uniqRef = Number(eng.one('SELECT COUNT(DISTINCT kode_ref) FROM mutasi_wallet')) || 0;
        if (total !== 6 || uniqRef !== 6) {
          return { ok: false, msg: `Data belum bersih: ditemukan ${total} baris (${uniqRef} kode_ref unik, seharusnya 6 baris unik).` };
        }
        const idx = hasIndexOnCols(eng, 'mutasi_wallet', ['kode_ref']);
        if (!idx.found || !idx.unique) {
          return { ok: false, msg: "UNIQUE INDEX pada kolom 'kode_ref' belum dibuat." };
        }
        return { ok: true, msg: 'Duplikat mutasi bersih dan UNIQUE INDEX aktif!' };
      }
    },
    {
      id: 'fl_edtech_rbac',
      client: 'EduNusa Academy',
      title: 'Audit Keamanan RBAC & Prinsip Least Privilege',
      desc: 'Persiapan audit ISO-27001: akun magang memiliki hak ALL pada data siswa. Terapkan role read-only yang aman.',
      basePay: 380000,
      deadlineDays: 4,
      minRating: 4.4,
      setup: `DROP TABLE IF EXISTS siswa_edu;
CREATE TABLE siswa_edu(id INTEGER PRIMARY KEY, nama TEXT, email TEXT, nilai INT);
INSERT INTO siswa_edu VALUES
  (1,'Nabila Putri','nabila@edunusa.id',92),
  (2,'Fajar Nugroho','fajar@edunusa.id',85),
  (3,'Rizky Saputra','rizky@edunusa.id',78),
  (4,'Ayu Lestari','ayu@edunusa.id',95);
DELETE FROM _grants WHERE grantee IN ('magang_bi','analyst_ro');
DELETE FROM _roles WHERE user='magang_bi' OR role='analyst_ro';
DELETE FROM _users WHERE name IN ('magang_bi','analyst_ro');
CREATE USER magang_bi IDENTIFIED BY 'EduPass2026';
GRANT ALL ON siswa_edu TO magang_bi;`,
      task: "1) Cabut (`REVOKE ALL`) hak akses `magang_bi` pada `siswa_edu`. 2) Buat role `analyst_ro`. 3) Berikan `SELECT ON siswa_edu TO analyst_ro`, lalu berikan role `analyst_ro` ke `magang_bi`.",
      hint: "REVOKE ALL ON siswa_edu FROM magang_bi;\nCREATE ROLE analyst_ro;\nGRANT SELECT ON siswa_edu TO analyst_ro;\nGRANT analyst_ro TO magang_bi;",
      verify(eng) {
        const unsafe = Number(eng.one("SELECT COUNT(*) FROM _grants WHERE grantee='magang_bi' AND obj='siswa_edu' AND priv IN ('ALL','DELETE','UPDATE','INSERT','DROP')")) || 0;
        if (unsafe > 0) return { ok: false, msg: "Hak akses berlebih pada 'magang_bi' belum dicabut (REVOKE ALL ON siswa_edu FROM magang_bi)." };
        const hasRole = Number(eng.one("SELECT COUNT(*) FROM _users WHERE name='analyst_ro' AND is_role=1")) || 0;
        if (!hasRole) return { ok: false, msg: "Role 'analyst_ro' belum dibuat (CREATE ROLE analyst_ro)." };
        const hasGrant = Number(eng.one("SELECT COUNT(*) FROM _grants WHERE grantee='analyst_ro' AND priv='SELECT' AND obj='siswa_edu'")) || 0;
        if (!hasGrant) return { ok: false, msg: "Role 'analyst_ro' belum diberi hak SELECT ON siswa_edu." };
        const assigned = Number(eng.one("SELECT COUNT(*) FROM _roles WHERE user='magang_bi' AND role='analyst_ro'")) || 0;
        if (!assigned) return { ok: false, msg: "Role 'analyst_ro' belum diberikan ke user 'magang_bi' (GRANT analyst_ro TO magang_bi)." };
        return { ok: true, msg: 'Audit RBAC ISO-27001 lulus sempurna!' };
      }
    },
    {
      id: 'fl_enterprise_dr',
      client: 'Logistik Nusantara Express',
      title: 'Trigger Audit Paket & Backup Produksi Resmi',
      desc: 'Setiap perubahan status resi wajib tercatat otomatis di tabel audit log dan dicadangkan sebelum rilis malam ini.',
      basePay: 450000,
      deadlineDays: 4,
      minRating: 4.6,
      setup: `PRAGMA foreign_keys=OFF;
DROP TRIGGER IF EXISTS trg_audit_pengiriman;
DROP TABLE IF EXISTS log_pengiriman;
DROP TABLE IF EXISTS pengiriman;
PRAGMA foreign_keys=ON;
CREATE TABLE pengiriman(id INTEGER PRIMARY KEY, resi TEXT NOT NULL, tujuan TEXT, status TEXT);
INSERT INTO pengiriman VALUES
  (1,'LNE-1001','Jakarta','DIKIRIM'),
  (2,'LNE-1002','Bandung','PROSES'),
  (3,'LNE-1003','Yogyakarta','DIKIRIM'),
  (4,'LNE-1004','Medan','PROSES'),
  (5,'LNE-1005','Makassar','DIKIRIM');
CREATE TABLE log_pengiriman(id INTEGER PRIMARY KEY, pengiriman_id INT, status_baru TEXT);`,
      task: "1) Buat TRIGGER `trg_audit_pengiriman` `AFTER UPDATE OF status ON pengiriman` yang memasukkan `(NEW.id, NEW.status)` ke `log_pengiriman(pengiriman_id, status_baru)`. 2) Uji dengan `UPDATE pengiriman SET status='TERKIRIM' WHERE id=1`. 3) Jalankan `BACKUP DATABASE TO 'logistik_prod.db'`.",
      hint: "CREATE TRIGGER trg_audit_pengiriman AFTER UPDATE OF status ON pengiriman\nBEGIN\n  INSERT INTO log_pengiriman(pengiriman_id, status_baru) VALUES (NEW.id, NEW.status);\nEND;\nUPDATE pengiriman SET status = 'TERKIRIM' WHERE id = 1;\nBACKUP DATABASE TO 'logistik_prod.db';",
      verify(eng) {
        const hasTrg = Number(eng.one("SELECT COUNT(*) FROM sqlite_master WHERE type='trigger' AND lower(tbl_name)='pengiriman'")) || 0;
        if (!hasTrg) return { ok: false, msg: "Trigger pada tabel 'pengiriman' belum dibuat." };
        const st = eng.one('SELECT status FROM pengiriman WHERE id=1');
        if (st !== 'TERKIRIM') return { ok: false, msg: "Status pengiriman id=1 belum di-UPDATE menjadi 'TERKIRIM'." };
        const logged = Number(eng.one("SELECT COUNT(*) FROM log_pengiriman WHERE pengiriman_id=1 AND status_baru='TERKIRIM'")) || 0;
        if (!logged) return { ok: false, msg: "Perubahan status id=1 belum tercatat di tabel 'log_pengiriman'." };
        const bkCount = Object.keys(eng.backups || {}).length;
        if (!bkCount) return { ok: false, msg: "Backup database belum dibuat (jalankan BACKUP DATABASE TO 'logistik_prod.db')." };
        return { ok: true, msg: 'Trigger audit berjalan otomatis dan backup produksi aman!' };
      }
    }
  ];

  const NEG_TIERS = [
    { pct: 0, label: '+0% Aman', base: 100 },
    { pct: 15, label: '+15% Wajar', base: 76 },
    { pct: 30, label: '+30% Berani', base: 50 },
    { pct: 45, label: '+45% Premium', base: 28 }
  ];

  function calcNegotiateChance(pct, rating, xp) {
    if (pct <= 0) return 100;
    const tier = NEG_TIERS.find(t => t.pct === pct) || NEG_TIERS[1];
    const ratingBonus = (Number(rating || 4.5) - 3.5) * (pct >= 30 ? 18 : 14);
    const xpBonus = Math.min(18, Math.floor((Number(xp) || 0) / 110));
    return Math.max(10, Math.min(96, Math.round(tier.base + ratingBonus + xpBonus)));
  }

  function freelance(el) {
    ensureCss();
    el.style.padding = '0';
    const state = el._fl ||= {
      tab: 'market',
      negId: null,
      negPct: 0,
      counter: null,
      sqlDraft: '',
      sqlOut: '',
      showHint: false,
      celebration: null
    };

    const render = () => {
      const p = getP();
      const c = getCareerState();
      const curDay = p ? (p.day || 1) : 1;
      if (c.active && state.tab === 'market' && !state.celebration) state.tab = 'active';
      if (!c.active && state.tab === 'active') state.tab = 'market';

      const stars = `${c.rating.toFixed(2)} / 5.00`;
      const totalEarned = c.history.reduce((s, h) => s + (h.pay || 0), 0);

      let bodyHtml = '';

      if (state.celebration) {
        const cel = state.celebration;
        bodyHtml += `<div class="cr-card ok">
          <div class="cr-between">
            <div>
              <span class="cr-badge ok"><i class="fa-solid fa-trophy"></i> KONTRAK SELESAI</span>
              <h4 style="margin:6px 0 3px;font-size:15px">${hEsc(cel.title)}</h4>
              <div class="cr-mut">Klien <b>${hEsc(cel.client)}</b> puas dengan hasil kerjamu!</div>
            </div>
            <button class="cr-btn sm" data-fl-closecel><i class="fa-solid fa-xmark"></i> Tutup</button>
          </div>
          <div class="cr-row" style="margin-top:9px">
            <span class="cr-badge ok"><i class="fa-solid fa-wallet"></i> +${rp(cel.pay)} RAIE</span>
            <span class="cr-badge acc"><i class="fa-solid fa-star"></i> +${cel.xp} XP</span>
            <span class="cr-badge warn"><i class="fa-solid fa-award"></i> Rating ${cel.rating.toFixed(2)}</span>
          </div>
        </div>`;
      }

      if (state.tab === 'active' && c.active) {
        const act = c.active;
        const contract = CONTRACTS.find(x => x.id === act.id) || act;
        const daysLeft = (act.dueDay || curDay) - curDay;
        const dayClass = daysLeft <= 0 ? 'bad' : (daysLeft === 1 ? 'warn' : 'ok');
        const dayText = daysLeft < 0 ? `Terlambat ${Math.abs(daysLeft)} hari` : (daysLeft === 0 ? 'Hari terakhir!' : `Sisa ${daysLeft} hari`);
        const eng = ensureEngine();
        const tbls = listUserTables(eng);

        bodyHtml += `
          <div class="cr-card hi">
            <div class="cr-between" style="margin-bottom:6px">
              <div>
                <span class="cr-badge acc"><i class="fa-solid fa-building"></i> ${hEsc(act.client)}</span>
                <span class="cr-badge ${dayClass}" style="margin-left:4px"><i class="fa-solid fa-hourglass-half"></i> ${dayText}</span>
              </div>
              <b style="color:var(--ok);font-size:15px">${rp(act.pay)}</b>
            </div>
            <h4 style="margin:4px 0 6px;font-size:15px">${hEsc(act.title)}</h4>
            <p class="cr-mut" style="margin:0 0 8px">${hEsc(contract.desc || act.desc || '')}</p>
            <div style="background:rgba(5,9,20,.82);border:1px solid var(--line);border-radius:9px;padding:9px 11px;font-size:12.5px;margin-bottom:10px">
              <div style="font-size:11px;color:var(--acc2);font-weight:700;margin-bottom:4px"><i class="fa-solid fa-list-check"></i> SPESIFIKASI TUGAS KLIEN</div>
              ${hEsc(contract.task || act.task || '').replace(/`([^`]+)`/g, '<code>$1</code>')}
            </div>
            <div class="cr-row">
              <button class="cr-btn pri" id="flLoadDb"><i class="fa-solid fa-database"></i> Muat Database Kontrak</button>
              <button class="cr-btn" data-fl-open="sql"><i class="fa-solid fa-code"></i> SQL Workbench</button>
              <button class="cr-btn" data-fl-open="pma"><i class="fa-solid fa-table"></i> phpMyAdmin</button>
              <button class="cr-btn" data-fl-open="erd"><i class="fa-solid fa-diagram-project"></i> ER Designer</button>
              <button class="cr-btn sm" id="flHintBtn"><i class="fa-solid fa-lightbulb"></i> ${state.showHint ? 'Tutup Hint' : 'Lihat Hint'}</button>
            </div>
            ${state.showHint ? `<pre style="margin-top:8px;font-size:11.5px">${hEsc(contract.hint || '')}</pre>` : ''}
          </div>

          <div class="cr-card">
            <div class="cr-between" style="margin-bottom:7px">
              <b><i class="fa-solid fa-terminal"></i> Editor SQL Cepat Kontrak</b>
              <span class="cr-mut">Tabel aktif: ${tbls.length ? tbls.slice(0, 6).map(t => `<span class="cr-schema-chip">${hEsc(t)}</span>`).join(' ') : 'Belum ada tabel'}</span>
            </div>
            <textarea class="cr-sql" id="flSqlTa" spellcheck="false" placeholder="Tulis SQL solusi kontrak di sini (atau kerjakan via SQL Workbench / phpMyAdmin)...">${hEsc(state.sqlDraft)}</textarea>
            <div class="cr-row" style="margin-top:8px">
              <button class="cr-btn pri" id="flRunSql"><i class="fa-solid fa-play"></i> Jalankan SQL</button>
              <button class="cr-btn ok" id="flSubmit"><i class="fa-solid fa-paper-plane"></i> Uji &amp; Serahkan ke Klien</button>
              <button class="cr-btn sm" id="flCancel" style="margin-left:auto"><i class="fa-solid fa-ban"></i> Batalkan</button>
            </div>
            <div id="flSqlOut" style="margin-top:8px">${state.sqlOut}</div>
          </div>`;
      } else if (state.tab === 'history') {
        bodyHtml += c.history.length
          ? c.history.slice(0, 20).map(h => `<div class="cr-card cr-between">
              <div>
                <b>${hEsc(h.title)}</b>
                <div class="cr-mut"><i class="fa-solid fa-building"></i> ${hEsc(h.client)} · Hari ke-${h.day || 1}${h.reason ? ' · ' + hEsc(h.reason) : ''}</div>
              </div>
              <div class="cr-row">
                <span class="cr-badge ${h.status === 'SELESAI' ? 'ok' : 'bad'}">${hEsc(h.status)}</span>
                ${h.pay > 0 ? `<b style="color:var(--ok)">+${rp(h.pay)}</b>` : ''}
              </div>
            </div>`).join('')
          : `<div class="cr-card cr-mut" style="text-align:center;padding:24px"><i class="fa-solid fa-folder-open" style="font-size:22px;display:block;margin-bottom:6px"></i>Belum ada riwayat kontrak selesai. Ambil kontrak pertamamu di Bursa Kontrak!</div>`;
      } else {
        // Bursa Kontrak
        if (state.negId) {
          const ct = CONTRACTS.find(x => x.id === state.negId);
          if (ct) {
            const targetPay = Math.round(ct.basePay * (1 + state.negPct / 100));
            const chance = calcNegotiateChance(state.negPct, c.rating, p ? p.xp : 0);
            bodyHtml += `<div class="cr-card hi">
              <div class="cr-between" style="margin-bottom:6px">
                <b><i class="fa-solid fa-handshake"></i> Negosiasi Bayaran — ${hEsc(ct.client)}</b>
                <button class="cr-btn sm" id="flNegClose"><i class="fa-solid fa-xmark"></i> Batal</button>
              </div>
              <div style="font-weight:700;margin-bottom:4px">${hEsc(ct.title)}</div>
              <div class="cr-mut" style="margin-bottom:8px">Tarif dasar: <b>${rp(ct.basePay)}</b> · Deadline: <b>${ct.deadlineDays} hari</b> · Peluang dipengaruhi Rating (${c.rating.toFixed(2)}) &amp; XP (${p ? p.xp : 0}).</div>
              <div class="cr-neg-grid">
                ${NEG_TIERS.map(t => {
                  const pr = Math.round(ct.basePay * (1 + t.pct / 100));
                  const ch = calcNegotiateChance(t.pct, c.rating, p ? p.xp : 0);
                  return `<button class="cr-neg-opt ${state.negPct === t.pct ? 'on' : ''}" data-fl-pct="${t.pct}">
                    <b>${t.label}</b>
                    <span>${rp(pr)}</span>
                    <small>Peluang ${ch}%</small>
                  </button>`;
                }).join('')}
              </div>
              ${state.counter ? `<div class="cr-card warn" style="margin:8px 0">
                <div class="cr-between">
                  <div>
                    <b><i class="fa-solid fa-comments-dollar"></i> Penawaran Balik Klien</b>
                    <div class="cr-mut">${hEsc(ct.client)} menawar di angka <b style="color:#fff">${rp(state.counter)}</b>. Terima tawaran ini?</div>
                  </div>
                  <button class="cr-btn ok" id="flAcceptCounter"><i class="fa-solid fa-check"></i> Terima ${rp(state.counter)}</button>
                </div>
              </div>` : ''}
              <div class="cr-row" style="margin-top:8px">
                <button class="cr-btn pri" id="flSendOffer"><i class="fa-solid fa-paper-plane"></i> Ajukan ${rp(targetPay)} (${chance}%)</button>
              </div>
            </div>`;
          }
        }

        bodyHtml += `<div class="cr-grid">${CONTRACTS.map(ct => {
          const locked = c.rating < ct.minRating;
          const declinedUntil = c.declined[ct.id] || 0;
          const cooling = declinedUntil > curDay;
          const hasActive = !!c.active;
          return `<div class="cr-card" style="display:flex;flex-direction:column;justify-content:space-between;margin:0">
            <div>
              <div class="cr-between" style="margin-bottom:5px">
                <span class="cr-badge acc"><i class="fa-solid fa-building"></i> ${hEsc(ct.client)}</span>
                <span class="cr-badge ${locked ? 'bad' : 'ok'}"><i class="fa-solid fa-star"></i> Min ${ct.minRating.toFixed(1)}</span>
              </div>
              <b style="display:block;font-size:13.5px;margin-bottom:4px">${hEsc(ct.title)}</b>
              <p class="cr-mut" style="margin:0 0 8px">${hEsc(ct.desc)}</p>
            </div>
            <div>
              <div class="cr-between" style="margin-bottom:8px;padding-top:7px;border-top:1px solid var(--line)">
                <b style="color:var(--ok);font-size:14px">${rp(ct.basePay)}</b>
                <span class="cr-mut"><i class="fa-regular fa-clock"></i> ${ct.deadlineDays} hari</span>
              </div>
              <button class="cr-btn pri" style="width:100%" data-fl-pick="${ct.id}" ${locked || cooling || hasActive ? 'disabled' : ''}>
                <i class="fa-solid ${locked ? 'fa-lock' : (cooling ? 'fa-hourglass' : 'fa-handshake')}"></i>
                ${hasActive ? 'Selesaikan Kontrak Aktif' : (locked ? `Butuh Rating ${ct.minRating.toFixed(1)}` : (cooling ? `Tunggu Hari ke-${declinedUntil}` : 'Negosiasi & Ambil'))}
              </button>
            </div>
          </div>`;
        }).join('')}</div>`;
      }

      el.innerHTML = `<div class="cr-app">
        <div class="cr-head">
          <div class="cr-ic"><i class="fa-solid fa-briefcase"></i></div>
          <div class="cr-htitle">
            <h3>Freelance DBA Hub ${c.active ? '<span class="cr-badge warn"><i class="fa-solid fa-circle-dot"></i> 1 Aktif</span>' : ''}</h3>
            <small>Ambil kontrak WFH nyata, negosiasi bayaran, dan bangun reputasi DBA profesional</small>
          </div>
          <span class="cr-badge warn"><i class="fa-solid fa-star"></i> ${stars}</span>
        </div>
        <div class="cr-tabs">
          <button class="cr-tab ${state.tab === 'market' ? 'on' : ''}" data-fl-tab="market"><i class="fa-solid fa-store"></i> Bursa Kontrak (${CONTRACTS.length})</button>
          <button class="cr-tab ${state.tab === 'active' ? 'on' : ''}" data-fl-tab="active"><i class="fa-solid fa-laptop-code"></i> Kontrak Aktif ${c.active ? '(1)' : '(0)'}</button>
          <button class="cr-tab ${state.tab === 'history' ? 'on' : ''}" data-fl-tab="history"><i class="fa-solid fa-clock-rotate-left"></i> Riwayat (${c.history.length})</button>
        </div>
        <div class="cr-scroll">
          <div class="cr-kpis">
            <div class="cr-kpi"><small><i class="fa-solid fa-star" style="color:var(--warn)"></i> Rating Klien</small><strong>${c.rating.toFixed(2)}</strong></div>
            <div class="cr-kpi"><small><i class="fa-solid fa-circle-check" style="color:var(--ok)"></i> Selesai</small><strong>${c.completed}</strong></div>
            <div class="cr-kpi"><small><i class="fa-solid fa-circle-xmark" style="color:var(--bad)"></i> Gagal / Telat</small><strong>${c.failed}</strong></div>
            <div class="cr-kpi"><small><i class="fa-solid fa-coins" style="color:var(--acc2)"></i> Total Pendapatan</small><strong>${rp(totalEarned)}</strong></div>
          </div>
          ${bodyHtml}
        </div>
      </div>`;

      qsa('[data-fl-tab]', el).forEach(b => b.onclick = () => {
        if (b.dataset.flTab === 'active' && !c.active) return safeToast('Belum ada kontrak aktif. Pilih kontrak dari Bursa terlebih dahulu.', true);
        state.tab = b.dataset.flTab;
        render();
      });

      const closeCel = qs('[data-fl-closecel]', el);
      if (closeCel) closeCel.onclick = () => { state.celebration = null; render(); };

      qsa('[data-fl-pick]', el).forEach(b => b.onclick = () => {
        state.negId = b.dataset.flPick;
        state.negPct = 0;
        state.counter = null;
        render();
      });

      const negClose = qs('#flNegClose', el);
      if (negClose) negClose.onclick = () => { state.negId = null; state.counter = null; render(); };

      qsa('[data-fl-pct]', el).forEach(b => b.onclick = () => {
        state.negPct = Number(b.dataset.flPct) || 0;
        state.counter = null;
        render();
      });

      const acceptContract = (ct, finalPay) => {
        c.active = {
          id: ct.id,
          client: ct.client,
          title: ct.title,
          desc: ct.desc,
          task: ct.task,
          hint: ct.hint,
          basePay: ct.basePay,
          pay: finalPay,
          deadlineDays: ct.deadlineDays,
          acceptedDay: curDay,
          dueDay: curDay + ct.deadlineDays,
          loaded: false
        };
        state.negId = null;
        state.counter = null;
        state.sqlDraft = '';
        state.sqlOut = '';
        state.showHint = false;
        state.tab = 'active';
        safeBeep('ok');
        safeSave();
        safeDesktop();
        safeToast(`Kontrak ${ct.client} diterima senilai ${rp(finalPay)}!`);
        render();
      };

      const sendOffer = qs('#flSendOffer', el);
      if (sendOffer) sendOffer.onclick = () => {
        const ct = CONTRACTS.find(x => x.id === state.negId);
        if (!ct) return;
        const finalPay = Math.round(ct.basePay * (1 + state.negPct / 100));
        const chance = calcNegotiateChance(state.negPct, c.rating, p ? p.xp : 0);
        if (state.negPct === 0 || Math.random() * 100 <= chance) {
          acceptContract(ct, finalPay);
        } else if (Math.random() < 0.58) {
          const midPct = Math.max(5, Math.round(state.negPct * 0.45));
          state.counter = Math.round(ct.basePay * (1 + midPct / 100));
          safeBeep('notif');
          safeToast(`${ct.client} mengajukan penawaran balik ${rp(state.counter)}.`);
          render();
        } else {
          c.declined[ct.id] = curDay + 1;
          state.negId = null;
          state.counter = null;
          safeBeep('err');
          safeSave();
          safeToast(`${ct.client} menolak tawaran terlalu tinggi. Coba lagi besok!`, true);
          render();
        }
      };

      const accCounter = qs('#flAcceptCounter', el);
      if (accCounter) accCounter.onclick = () => {
        const ct = CONTRACTS.find(x => x.id === state.negId);
        if (ct && state.counter) acceptContract(ct, state.counter);
      };

      // Active contract handlers
      const loadBtn = qs('#flLoadDb', el);
      if (loadBtn && c.active) loadBtn.onclick = () => {
        const ct = CONTRACTS.find(x => x.id === c.active.id);
        const eng = ensureEngine();
        if (!ct || !eng) return safeToast('Mesin database belum siap.', true);
        try {
          eng.run(ct.setup);
          c.active.loaded = true;
          safeSave();
          safeRefresh('erd', 'pma', 'sql', 'monitor', 'users', 'backup');
          safeBeep('ok');
          safeToast(`Database kontrak ${ct.client} berhasil dimuat ke Engine!`);
          render();
        } catch (err) {
          safeBeep('err');
          safeToast('Gagal memuat database kontrak: ' + err.message, true);
        }
      };

      qsa('[data-fl-open]', el).forEach(b => b.onclick = () => safeLaunch(b.dataset.flOpen));

      const hintBtn = qs('#flHintBtn', el);
      if (hintBtn) hintBtn.onclick = () => { state.showHint = !state.showHint; render(); };

      const ta = qs('#flSqlTa', el);
      if (ta) {
        ta.oninput = () => { state.sqlDraft = ta.value; };
        ta.onkeydown = e => {
          if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
            e.preventDefault();
            qs('#flRunSql', el)?.click();
          }
        };
      }

      const runBtn = qs('#flRunSql', el);
      if (runBtn) runBtn.onclick = () => {
        const sql = (state.sqlDraft || '').trim();
        if (!sql) return safeToast('Tulis perintah SQL terlebih dahulu.', true);
        const eng = ensureEngine();
        if (!eng) return safeToast('Mesin SQLite belum siap.', true);
        try {
          const out = eng.run(sql);
          state.sqlOut = out.map(renderResult).join('');
          safeEmit('sql:ok');
          safeSave();
          safeRefresh('erd', 'pma', 'users', 'monitor', 'backup');
          safeBeep('click');
        } catch (err) {
          state.sqlOut = `<div class="err"><i class="fa-solid fa-circle-xmark"></i> ${hEsc(err.message)}</div>`;
          safeEmit('sql:err');
          safeBeep('err');
        }
        render();
      };

      const subBtn = qs('#flSubmit', el);
      if (subBtn && c.active) subBtn.onclick = () => {
        const ct = CONTRACTS.find(x => x.id === c.active.id);
        const eng = ensureEngine();
        if (!ct || !eng) return safeToast('Engine belum siap.', true);
        let check;
        try { check = ct.verify(eng); }
        catch (err) { check = { ok: false, msg: 'Error saat verifikasi: ' + err.message }; }

        if (!check.ok) {
          state.sqlOut = `<div class="cr-card bad" style="margin:0"><i class="fa-solid fa-triangle-exclamation"></i> <b>Belum Lulus Verifikasi Klien:</b> ${hEsc(check.msg)}</div>`;
          safeBeep('err');
          safeToast(check.msg, true);
          render();
          return;
        }

        const pay = c.active.pay;
        const xpGain = 60 + Math.round(pay / 4000);
        if (p) {
          p.money = (p.money || 0) + pay;
          p.xp = (p.xp || 0) + xpGain;
        }
        addDaneLog('Freelance: ' + c.active.client, pay);
        c.rating = Math.min(5.0, Math.round((c.rating + 0.18) * 100) / 100);
        c.completed = (c.completed || 0) + 1;
        c.history.unshift({
          id: c.active.id,
          client: c.active.client,
          title: c.active.title,
          pay,
          status: 'SELESAI',
          day: curDay
        });
        if (c.history.length > 30) c.history.length = 30;
        state.celebration = { client: c.active.client, title: c.active.title, pay, xp: xpGain, rating: c.rating };
        c.active = null;
        state.sqlDraft = '';
        state.sqlOut = '';
        state.tab = 'market';
        safeBeep('ok');
        safeSave();
        safePublishScore();
        safePhoneRender();
        safeDesktop();
        safeRefresh('raie', 'board');
        safeToast(`Kontrak selesai! +${rp(pay)} RAIE & +${xpGain} XP!`);
        render();
      };

      const cancelBtn = qs('#flCancel', el);
      if (cancelBtn && c.active) cancelBtn.onclick = () => {
        const nm = c.active.client;
        c.rating = Math.max(1.0, Math.round((c.rating - 0.2) * 100) / 100);
        c.failed = (c.failed || 0) + 1;
        c.history.unshift({ id: c.active.id, client: nm, title: c.active.title, pay: 0, status: 'BATAL', day: curDay, reason: 'Dibatalkan' });
        c.active = null;
        state.tab = 'market';
        safeBeep('err');
        safeSave();
        safeToast(`Kontrak ${nm} dibatalkan. Rating turun -0.20.`, true);
        render();
      };
    };

    render();
  }

  /* =====================================================================
     2. TAGIHAN HIDUP WFH & BELANJA KULKAS (bills)
     ===================================================================== */
  const GROCERIES = [
    {
      id: 'bahan_masak',
      name: 'Paket Bahan Masak',
      price: 30000,
      icon: 'fa-basket-shopping',
      desc: 'Sayur segar, beras, telur & bumbu dapur untuk stok masak WFH.',
      effectLabel: '+3 Stok Kulkas',
      apply(p) { p.fridgeStock = (p.fridgeStock || 0) + 3; }
    },
    {
      id: 'biji_kopi',
      name: 'Biji Kopi Premium',
      price: 25000,
      icon: 'fa-mug-hot',
      desc: 'Arabika Gayo sangrai segar — langsung tingkatkan fokus kerja.',
      effectLabel: '+3 Stok Kulkas & +15 Fokus',
      apply(p) {
        p.fridgeStock = (p.fridgeStock || 0) + 3;
        p.focus = Math.min(100, (p.focus || 0) + 15);
      }
    },
    {
      id: 'makanan_kucing',
      name: 'Makanan Kucing',
      price: 25000,
      icon: 'fa-cat',
      desc: 'Kibble salmon bernutrisi agar kucing kantor selalu ceria.',
      effectLabel: '+3 Makanan Kucing',
      apply(p) { p.catFood = (p.catFood || 0) + 3; }
    },
    {
      id: 'hemat_mingguan',
      name: 'Paket Hemat Mingguan',
      price: 70000,
      icon: 'fa-box-open',
      desc: 'Bundel kulkas penuh + pakan kucing, lebih hemat Rp15.000!',
      effectLabel: '+6 Stok Kulkas & +3 Makanan Kucing',
      apply(p) {
        p.fridgeStock = (p.fridgeStock || 0) + 6;
        p.catFood = (p.catFood || 0) + 3;
      }
    }
  ];

  function bills(el) {
    ensureCss();
    el.style.padding = '0';
    const state = el._bl ||= { tab: 'bills' };

    const render = () => {
      const p = getP();
      const b = getBillsState();
      const curDay = p ? (p.day || 1) : 1;
      const money = p ? (p.money || 0) : 0;
      const totalUnpaid = (b.unpaidElectric || 0) + (b.unpaidWifi || 0);
      const nextCycleDay = b.lastBillDay + 3;
      const daysToBill = Math.max(0, nextCycleDay - curDay);
      const estElectric = Math.round(b.electricKwh * 1500);
      const kwhInfo = getDailyKwhBreakdown();

      let content = '';
      if (state.tab === 'bills') {
        content = `
          ${b.wifiThrottled ? `<div class="cr-card bad">
            <div class="cr-row"><i class="fa-solid fa-wifi" style="font-size:18px;color:var(--bad)"></i>
              <div>
                <b>Koneksi Wi-Fi Fiber Sedang Dibatasi (Throttled 512 Kbps)</b>
                <div class="cr-mut">Tagihan Wi-Fi menunggak lebih dari 2 hari. Lunasi tagihan Wi-Fi untuk mengembalikan kecepatan 100 Mbps!</div>
              </div>
            </div>
          </div>` : ''}

          <div class="bl-meter">
            <div style="flex:1;min-width:170px">
              <div class="cr-mut"><i class="fa-solid fa-bolt" style="color:var(--warn)"></i> Meteran Listrik Berjalan (Siklus 3 Hari)</div>
              <div class="bl-kwh">${b.electricKwh} kWh <span style="font-size:13px;color:var(--mut);font-weight:600">(${rp(estElectric)})</span></div>
              <div class="cr-mut">Tarif Rp1.500/kWh · Tagihan berikutnya: <b>Hari ke-${nextCycleDay}</b> (${daysToBill === 0 ? 'hari ini' : `${daysToBill} hari lagi`})</div>
            </div>
            <div style="text-align:right">
              <span class="cr-badge acc"><i class="fa-solid fa-gauge-high"></i> +${kwhInfo.total} kWh / hari</span>
              <div class="cr-mut" style="margin-top:4px">Status Wi-Fi: <b style="color:${b.wifiThrottled ? 'var(--bad)' : 'var(--ok)'}">${b.wifiThrottled ? 'THROTTLED' : '100 Mbps Normal'}</b></div>
            </div>
            <div class="bl-dev-list" style="width:100%">
              ${kwhInfo.items.map(d => `<span class="cr-badge ${d.on ? 'warn' : ''}"><i class="fa-solid ${d.icon}"></i> ${hEsc(d.label)}: ${d.on ? `+${d.kwh} kWh` : 'OFF'}</span>`).join('')}
            </div>
          </div>

          <div class="cr-card ${totalUnpaid > 0 ? 'warn' : 'ok'}">
            <div class="cr-between" style="margin-bottom:8px">
              <b><i class="fa-solid fa-file-invoice-dollar"></i> Tagihan Belum Dibayar</b>
              <b style="font-size:16px;color:${totalUnpaid > 0 ? 'var(--warn)' : 'var(--ok)'}">${rp(totalUnpaid)}</b>
            </div>
            <div class="cr-card" style="margin-bottom:8px;padding:9px 11px">
              <div class="cr-between">
                <div>
                  <b><i class="fa-solid fa-bolt" style="color:var(--warn)"></i> Tagihan Listrik PLN</b>
                  <div class="cr-mut">${b.unpaidElectric > 0 ? 'Jatuh tempo siklus 3 harian' : 'Lunas — tidak ada tunggakan'}</div>
                </div>
                <div class="cr-row">
                  <b>${rp(b.unpaidElectric)}</b>
                  <button class="cr-btn sm pri" data-bl-pay="electric" ${b.unpaidElectric <= 0 ? 'disabled' : ''}>Bayar</button>
                </div>
              </div>
            </div>
            <div class="cr-card" style="margin-bottom:10px;padding:9px 11px">
              <div class="cr-between">
                <div>
                  <b><i class="fa-solid fa-wifi" style="color:var(--acc2)"></i> Wi-Fi Fiber WFH (Rp65.000 / 3 hari)</b>
                  <div class="cr-mut">${b.unpaidWifi > 0 ? (b.wifiThrottled ? 'Menunggak >2 hari — kecepatan dibatasi!' : 'Belum dibayar') : 'Lunas — koneksi lancar'}</div>
                </div>
                <div class="cr-row">
                  <b>${rp(b.unpaidWifi)}</b>
                  <button class="cr-btn sm pri" data-bl-pay="wifi" ${b.unpaidWifi <= 0 ? 'disabled' : ''}>Bayar</button>
                </div>
              </div>
            </div>
            <div class="cr-row">
              <button class="cr-btn ok" id="blPayAll" ${totalUnpaid <= 0 ? 'disabled' : ''}><i class="fa-solid fa-wallet"></i> Bayar Semua via RAIE (${rp(totalUnpaid)})</button>
              <button class="cr-btn" id="blOpenDane"><i class="fa-solid fa-credit-card"></i> Buka RAIE Wallet</button>
            </div>
          </div>`;
      } else {
        content = `
          <div class="cr-kpis">
            <div class="cr-kpi"><small><i class="fa-solid fa-snowflake" style="color:var(--acc2)"></i> Stok Kulkas</small><strong>${p ? p.fridgeStock : 4} porsi</strong></div>
            <div class="cr-kpi"><small><i class="fa-solid fa-cat" style="color:var(--warn)"></i> Makanan Kucing</small><strong>${p ? p.catFood : 2} porsi</strong></div>
            <div class="cr-kpi"><small><i class="fa-solid fa-wallet" style="color:var(--ok)"></i> Saldo RAIE</small><strong>${rp(money)}</strong></div>
          </div>
          <div class="bl-shop-grid">
            ${GROCERIES.map(g => `<div class="bl-item">
              <div class="cr-row" style="align-items:flex-start">
                <div class="bl-item-ic"><i class="fa-solid ${g.icon}"></i></div>
                <div style="flex:1;min-width:0">
                  <b style="display:block;font-size:13.5px">${hEsc(g.name)}</b>
                  <span class="cr-badge ok" style="margin-top:3px">${hEsc(g.effectLabel)}</span>
                </div>
              </div>
              <p class="cr-mut" style="margin:0">${hEsc(g.desc)}</p>
              <div class="cr-between" style="padding-top:7px;border-top:1px solid var(--line)">
                <b style="color:var(--acc2);font-size:14px">${rp(g.price)}</b>
                <button class="cr-btn pri sm" data-bl-buy="${g.id}" ${money < g.price ? 'disabled' : ''}><i class="fa-solid fa-cart-plus"></i> Beli</button>
              </div>
            </div>`).join('')}
          </div>`;
      }

      el.innerHTML = `<div class="bl-app">
        <div class="cr-head">
          <div class="cr-ic ok"><i class="fa-solid fa-file-invoice-dollar"></i></div>
          <div class="cr-htitle">
            <h3>Tagihan WFH &amp; Belanja Dapur</h3>
            <small>Kelola listrik, Wi-Fi Fiber, serta stok kulkas dan makanan kucing via RAIE</small>
          </div>
          <span class="cr-badge ${totalUnpaid > 0 ? 'bad' : 'ok'}"><i class="fa-solid fa-receipt"></i> ${totalUnpaid > 0 ? rp(totalUnpaid) : 'Lunas'}</span>
        </div>
        <div class="cr-tabs">
          <button class="cr-tab ${state.tab === 'bills' ? 'on' : ''}" data-bl-tab="bills"><i class="fa-solid fa-bolt"></i> Tagihan Listrik &amp; Wi-Fi</button>
          <button class="cr-tab ${state.tab === 'shop' ? 'on' : ''}" data-bl-tab="shop"><i class="fa-solid fa-cart-shopping"></i> Belanja Kulkas &amp; Dapur</button>
        </div>
        <div class="cr-scroll">${content}</div>
      </div>`;

      qsa('[data-bl-tab]', el).forEach(btn => btn.onclick = () => { state.tab = btn.dataset.blTab; render(); });

      const payBill = kind => {
        if (!p) return;
        const amt = kind === 'electric' ? b.unpaidElectric : kind === 'wifi' ? b.unpaidWifi : (b.unpaidElectric + b.unpaidWifi);
        if (amt <= 0) return;
        if ((p.money || 0) < amt) return safeToast('Saldo RAIE tidak mencukupi! Selesaikan misi/kontrak atau top up di RAIE.', true);
        p.money -= amt;
        const label = kind === 'electric' ? 'Bayar Listrik PLN' : kind === 'wifi' ? 'Bayar Wi-Fi Fiber' : 'Bayar Tagihan Listrik & Wi-Fi';
        if (kind === 'electric' || kind === 'all') b.unpaidElectric = 0;
        if (kind === 'wifi' || kind === 'all') { b.unpaidWifi = 0; b.wifiThrottled = false; }
        if (b.unpaidElectric <= 0 && b.unpaidWifi <= 0) b.unpaidSinceDay = 0;
        addDaneLog(label, -amt);
        safeBeep('ok');
        safeSave();
        safePhoneRender();
        safeRefresh('raie', 'netcfg');
        safeToast(`${label} (${rp(amt)}) berhasil dibayar!`);
        render();
      };

      qsa('[data-bl-pay]', el).forEach(btn => btn.onclick = () => payBill(btn.dataset.blPay));
      const payAll = qs('#blPayAll', el);
      if (payAll) payAll.onclick = () => payBill('all');
      const openDane = qs('#blOpenDane', el);
      if (openDane) openDane.onclick = () => safeLaunch('raie');

      qsa('[data-bl-buy]', el).forEach(btn => btn.onclick = () => {
        const item = GROCERIES.find(x => x.id === btn.dataset.blBuy);
        if (!item || !p) return;
        if ((p.money || 0) < item.price) return safeToast('Saldo RAIE tidak mencukupi!', true);
        p.money -= item.price;
        item.apply(p);
        addDaneLog('Belanja Dapur: ' + item.name, -item.price);
        safeBeep('ok');
        safeSave();
        safePhoneRender();
        safeRefresh('raie');
        safeToast(`Berhasil beli ${item.name}! (${item.effectLabel})`);
        render();
      });
    };

    render();
  }

  /* =====================================================================
     3. INSIDEN SERVER DARURAT & DISASTER RECOVERY (incident + banner)
     ===================================================================== */
  const INCIDENT_TEMPLATES = [
    {
      id: 'slow_query',
      severity: 'KRITIS · P1',
      title: 'Production Lambat! Query laporan memakan 12 detik',
      desc: 'CPU server melonjak 98% karena query dashboard melakukan FULL TABLE SCAN pada tabel pesanan_prod (150 baris).',
      task: "Buat INDEX pada tabel `pesanan_prod` untuk kolom `status` atau `tanggal` (contoh: `CREATE INDEX idx_pesanan_status ON pesanan_prod(status);`).",
      hint: 'CREATE INDEX idx_pesanan_status ON pesanan_prod(status);',
      diagSql: "EXPLAIN QUERY PLAN SELECT * FROM pesanan_prod WHERE status = 'PENDING';",
      backupKey: null,
      setup(eng) {
        const statuses = ['PENDING', 'DIPROSES', 'SELESAI', 'SELESAI', 'BATAL'];
        const rows = [];
        for (let i = 1; i <= 150; i++) {
          const st = statuses[i % statuses.length];
          const day = String((i % 28) + 1).padStart(2, '0');
          rows.push(`(${i},'Pelanggan ${i}','${st}','2026-12-${day}',${(i * 17500) % 450000 + 25000})`);
        }
        eng.run(`DROP TABLE IF EXISTS pesanan_prod;
CREATE TABLE pesanan_prod(id INTEGER PRIMARY KEY, pelanggan TEXT, status TEXT, tanggal TEXT, total INT);
INSERT INTO pesanan_prod VALUES ${rows.join(',')};
SET GLOBAL slow_query_log = 'ON';`);
      },
      verify(eng) {
        if (!eng.one("SELECT COUNT(*) FROM sqlite_master WHERE type='table' AND name='pesanan_prod'")) {
          return { ok: false, msg: "Tabel 'pesanan_prod' tidak ditemukan." };
        }
        const idx = hasIndexOnCols(eng, 'pesanan_prod', ['status', 'tanggal']);
        if (!idx.found) return { ok: false, msg: "Belum ada INDEX pada kolom 'status' atau 'tanggal' di pesanan_prod." };
        return { ok: true, msg: `Query plan kini memakai index '${idx.name}' — latensi turun di bawah 10ms!` };
      }
    },
    {
      id: 'ransomware',
      severity: 'DARURAT · P0',
      title: 'Simulasi Ransomware! Tabel klien_utama terhapus/terenkripsi',
      desc: 'Serangan ransomware menghapus tabel klien_utama dari database produksi! Untungnya backup otomatis tersimpan di backup_aman.sql.',
      task: "Klik tombol 'Pulihkan dari Backup Aman' atau jalankan `RESTORE DATABASE FROM 'backup_aman.sql';` (atau buat ulang tabel `klien_utama` berisi data klien utuh).",
      hint: "RESTORE DATABASE FROM 'backup_aman.sql';",
      diagSql: "SELECT name, type FROM sqlite_master WHERE name IN ('klien_utama','ransomware_note');",
      backupKey: 'backup_aman.sql',
      recoverySql: `DROP TABLE IF EXISTS ransomware_note;
CREATE TABLE IF NOT EXISTS klien_utama(id INTEGER PRIMARY KEY, perusahaan TEXT NOT NULL, kontak TEXT, paket TEXT, status TEXT);
DELETE FROM klien_utama;
INSERT INTO klien_utama VALUES
  (1,'PT Nusantara Cloud','andi@nusacloud.id','Enterprise','AKTIF'),
  (2,'CV Maju Digital','siti@majudigital.id','Business','AKTIF'),
  (3,'PT Bank Sejahtera','it@banksejahtera.id','Enterprise','AKTIF'),
  (4,'RS Harapan Kita','dba@rsharapan.id','Enterprise','AKTIF'),
  (5,'PT Logistik Cepat','ops@logistikcepat.id','Business','AKTIF'),
  (6,'EduTech Karya','admin@edukarya.id','Pro','AKTIF');`,
      setup(eng) {
        eng.run(`DROP TABLE IF EXISTS ransomware_note;
DROP TABLE IF EXISTS klien_utama;
CREATE TABLE klien_utama(id INTEGER PRIMARY KEY, perusahaan TEXT NOT NULL, kontak TEXT, paket TEXT, status TEXT);
INSERT INTO klien_utama VALUES
  (1,'PT Nusantara Cloud','andi@nusacloud.id','Enterprise','AKTIF'),
  (2,'CV Maju Digital','siti@majudigital.id','Business','AKTIF'),
  (3,'PT Bank Sejahtera','it@banksejahtera.id','Enterprise','AKTIF'),
  (4,'RS Harapan Kita','dba@rsharapan.id','Enterprise','AKTIF'),
  (5,'PT Logistik Cepat','ops@logistikcepat.id','Business','AKTIF'),
  (6,'EduTech Karya','admin@edukarya.id','Pro','AKTIF');`);
        if (typeof toB64 === 'function' && typeof eng.snapshot === 'function') {
          eng.backups['backup_aman.sql'] = toB64(eng.snapshot());
        } else {
          eng.run("BACKUP DATABASE TO 'backup_aman.sql';");
        }
        eng.run(`DROP TABLE klien_utama;
CREATE TABLE ransomware_note(id INTEGER PRIMARY KEY, pesan TEXT);
INSERT INTO ransomware_note VALUES(1,'[ENCRYPTED] Tabel klien_utama terhapus! Segera pulihkan dari backup_aman.sql');`);
      },
      verify(eng) {
        const hasTbl = Number(eng.one("SELECT COUNT(*) FROM sqlite_master WHERE type='table' AND name='klien_utama'")) || 0;
        if (!hasTbl) return { ok: false, msg: "Tabel 'klien_utama' masih hilang. Pulihkan dari backup_aman.sql segera!" };
        const cnt = Number(eng.one('SELECT COUNT(*) FROM klien_utama')) || 0;
        if (cnt < 5) return { ok: false, msg: `Data 'klien_utama' belum lengkap (${cnt} baris, minimal 5 baris utuh).` };
        return { ok: true, msg: `Tabel klien_utama berhasil dipulihkan (${cnt} klien korporat aman)!` };
      }
    },
    {
      id: 'bad_delete',
      severity: 'TINGGI · P1',
      title: 'Darurat! Salah hapus transaksi — pulihkan & audit',
      desc: 'Developer menjalankan DELETE tanpa WHERE yang tepat pada transaksi_prod sehingga 5 transaksi hilang! Snapshot dan tabel transaksi_arsip tersedia.',
      task: "Pulihkan seluruh 8 transaksi ke `transaksi_prod` via tombol 'Pulihkan dari Backup Aman', atau jalankan `RESTORE DATABASE FROM 'snapshot_transaksi.db';`, atau salin balik dari `transaksi_arsip`.",
      hint: "INSERT INTO transaksi_prod SELECT * FROM transaksi_arsip WHERE id NOT IN (SELECT id FROM transaksi_prod);",
      diagSql: 'SELECT COUNT(*) AS baris_transaksi_prod, COALESCE(SUM(nominal),0) AS total_nominal FROM transaksi_prod;',
      backupKey: 'snapshot_transaksi.db',
      recoverySql: `INSERT OR REPLACE INTO transaksi_prod SELECT * FROM transaksi_arsip;`,
      setup(eng) {
        eng.run(`DROP TABLE IF EXISTS transaksi_prod;
DROP TABLE IF EXISTS transaksi_arsip;
CREATE TABLE transaksi_prod(id INTEGER PRIMARY KEY, kode TEXT, nominal INT, status TEXT);
CREATE TABLE transaksi_arsip(id INTEGER PRIMARY KEY, kode TEXT, nominal INT, status TEXT);
INSERT INTO transaksi_prod VALUES
  (1,'TRX-01',120000,'LUNAS'),(2,'TRX-02',250000,'LUNAS'),
  (3,'TRX-03',90000,'LUNAS'),(4,'TRX-04',410000,'LUNAS'),
  (5,'TRX-05',175000,'LUNAS'),(6,'TRX-06',330000,'LUNAS'),
  (7,'TRX-07',215000,'LUNAS'),(8,'TRX-08',510000,'LUNAS');
INSERT INTO transaksi_arsip SELECT * FROM transaksi_prod;`);
        if (typeof toB64 === 'function' && typeof eng.snapshot === 'function') {
          eng.backups['snapshot_transaksi.db'] = toB64(eng.snapshot());
        } else {
          eng.run("BACKUP DATABASE TO 'snapshot_transaksi.db';");
        }
        eng.run('DELETE FROM transaksi_prod WHERE id > 3;');
      },
      verify(eng) {
        if (!eng.one("SELECT COUNT(*) FROM sqlite_master WHERE type='table' AND name='transaksi_prod'")) {
          return { ok: false, msg: "Tabel 'transaksi_prod' tidak ditemukan." };
        }
        const cnt = Number(eng.one('SELECT COUNT(*) FROM transaksi_prod')) || 0;
        const sum = Number(eng.one('SELECT COALESCE(SUM(nominal),0) FROM transaksi_prod')) || 0;
        if (cnt < 8 || sum < 2100000) {
          return { ok: false, msg: `Baru ${cnt}/8 transaksi (total ${rp(sum)}, seharusnya Rp2.100.000). Pulihkan semua baris yang terhapus!` };
        }
        return { ok: true, msg: 'Seluruh 8 transaksi (Rp2.100.000) berhasil dipulihkan utuh!' };
      }
    },
    {
      id: 'deadlock',
      severity: 'KRITIS · P1',
      title: 'Koneksi Overload & Role Terbuka!',
      desc: 'Terdeteksi 3 sesi DEADLOCK di tabel active_locks serta akun eksternal tamu_ext memiliki hak ALL berbahaya!',
      task: "Bersihkan sesi deadlock (`DELETE FROM active_locks WHERE status = 'DEADLOCK';`) ATAU cabut hak berbahaya (`REVOKE ALL ON active_locks FROM tamu_ext;`).",
      hint: "DELETE FROM active_locks WHERE status = 'DEADLOCK';\nREVOKE ALL ON active_locks FROM tamu_ext;",
      diagSql: 'SELECT * FROM active_locks;',
      backupKey: null,
      setup(eng) {
        eng.run(`DROP TABLE IF EXISTS active_locks;
CREATE TABLE active_locks(id INTEGER PRIMARY KEY, session_id TEXT, tabel TEXT, status TEXT, durasi_dtk INT);
INSERT INTO active_locks VALUES
  (1,'SID-401','pesanan','DEADLOCK',84),
  (2,'SID-402','pembayaran','DEADLOCK',67),
  (3,'SID-403','produk','OK',2),
  (4,'SID-404','mutasi','DEADLOCK',52),
  (5,'SID-405','pelanggan','OK',1);
DELETE FROM _grants WHERE grantee='tamu_ext';
DELETE FROM _roles WHERE user='tamu_ext';
DELETE FROM _users WHERE name='tamu_ext';
CREATE USER tamu_ext IDENTIFIED BY 'ExtTemp99';
GRANT ALL ON active_locks TO tamu_ext;
DELETE FROM _process WHERE id IN (901,902);
INSERT INTO _process VALUES
  (901,'tamu_ext','Query',84,'Waiting for table lock','UPDATE pesanan SET status=1'),
  (902,'app_api','Query',67,'Deadlock detected','UPDATE pembayaran SET lunas=1');`);
      },
      verify(eng) {
        const hasTbl = Number(eng.one("SELECT COUNT(*) FROM sqlite_master WHERE type='table' AND name='active_locks'")) || 0;
        if (!hasTbl) return { ok: false, msg: "Tabel 'active_locks' tidak ditemukan." };
        const deadlocks = Number(eng.one("SELECT COUNT(*) FROM active_locks WHERE status = 'DEADLOCK'")) || 0;
        const okRows = Number(eng.one("SELECT COUNT(*) FROM active_locks WHERE status = 'OK'")) || 0;
        const unsafeGrant = Number(eng.one("SELECT COUNT(*) FROM _grants WHERE grantee='tamu_ext' AND obj='active_locks'")) || 0;
        if ((deadlocks === 0 && okRows >= 1) || unsafeGrant === 0) {
          try { eng.q('DELETE FROM _process WHERE id IN (901,902)'); } catch {}
          return { ok: true, msg: 'Koneksi deadlock & celah hak akses berhasil diamankan!' };
        }
        return { ok: false, msg: `Masih ada ${deadlocks} sesi DEADLOCK dan hak akses tamu_ext masih aktif.` };
      }
    }
  ];

  let activeIncident = null;
  let incidentTimer = null;
  let lastIncidentIdx = -1;
  let bannerDismissed = false;

  function stopIncidentTimer() {
    if (incidentTimer) {
      clearInterval(incidentTimer);
      incidentTimer = null;
    }
  }

  function hasActiveIncident() {
    return Boolean(activeIncident && !activeIncident.resolved && !activeIncident.failed);
  }

  function renderIncidentBanner() {
    if (typeof document === 'undefined' || !document.body) return null;
    ensureCss();
    let el = document.getElementById('careerIncidentBanner');
    if (!hasActiveIncident() || bannerDismissed) {
      if (el) el.remove();
      return null;
    }
    if (!el) {
      el = document.createElement('div');
      el.id = 'careerIncidentBanner';
      el.setAttribute('role', 'alert');
      document.body.appendChild(el);
    }
    el.innerHTML = `
      <div class="inc-b-ic"><i class="fa-solid fa-triangle-exclamation"></i></div>
      <div class="inc-b-txt">
        <b><i class="fa-solid fa-bell"></i> ${hEsc(activeIncident.severity)} · ${hEsc(activeIncident.title)}</b>
        <small>Pak Dimas: Tangani insiden produksi sebelum batas SLA berakhir!</small>
      </div>
      <span class="inc-sla-pill" id="incBannerClock">${fmtMmSs(activeIncident.remaining)}</span>
      <button class="cr-btn bad sm" id="incBannerGo"><i class="fa-solid fa-wrench"></i> Tangani Sekarang</button>
      <button class="cr-btn sm" id="incBannerHide" title="Sembunyikan banner sementara"><i class="fa-solid fa-xmark"></i></button>`;
    const goBtn = qs('#incBannerGo', el);
    if (goBtn) goBtn.onclick = () => safeLaunch('incident');
    const hideBtn = qs('#incBannerHide', el);
    if (hideBtn) hideBtn.onclick = () => { bannerDismissed = true; el.remove(); };
    return el;
  }

  function tickIncidentClock() {
    if (!hasActiveIncident()) return stopIncidentTimer();
    activeIncident.remaining = Math.max(0, activeIncident.remaining - 1);
    const bc = typeof document !== 'undefined' ? document.getElementById('incBannerClock') : null;
    if (bc) bc.textContent = fmtMmSs(activeIncident.remaining);
    const wc = typeof document !== 'undefined' ? document.getElementById('incWinClock') : null;
    if (wc) wc.textContent = fmtMmSs(activeIncident.remaining);

    if (activeIncident.remaining <= 0) {
      stopIncidentTimer();
      activeIncident.failed = true;
      const c = getCareerState();
      c.rating = Math.max(1.0, Math.round((c.rating - 0.25) * 100) / 100);
      safeBeep('err');
      safeSave();
      renderIncidentBanner();
      safeToast(`SLA insiden terlewati! Rating turun -0.25 (${c.rating.toFixed(2)}).`, true);
      safeRefresh('incident');
    }
  }

  function triggerIncident(force = false, specificId = null) {
    if (hasActiveIncident() && !force) {
      bannerDismissed = false;
      renderIncidentBanner();
      return activeIncident;
    }
    stopIncidentTimer();
    let tpl;
    if (specificId) {
      tpl = INCIDENT_TEMPLATES.find(x => x.id === specificId) || INCIDENT_TEMPLATES[0];
    } else {
      let idx = Math.floor(Math.random() * INCIDENT_TEMPLATES.length);
      if (idx === lastIncidentIdx) idx = (idx + 1) % INCIDENT_TEMPLATES.length;
      lastIncidentIdx = idx;
      tpl = INCIDENT_TEMPLATES[idx];
    }

    const eng = ensureEngine();
    if (eng) {
      try {
        tpl.setup(eng);
        safeSave();
      } catch (err) {
        safeToast('Gagal menyiapkan skenario insiden: ' + err.message, true);
      }
    }

    activeIncident = {
      id: tpl.id,
      severity: tpl.severity,
      title: tpl.title,
      desc: tpl.desc,
      task: tpl.task,
      hint: tpl.hint,
      diagSql: tpl.diagSql,
      backupKey: tpl.backupKey,
      startedAt: Date.now(),
      slaSec: 120,
      remaining: 120,
      resolved: false,
      failed: false
    };
    bannerDismissed = false;

    if (typeof setInterval === 'function') {
      incidentTimer = setInterval(tickIncidentClock, 1000);
    }
    playAlarm();
    renderIncidentBanner();
    safeSpeak(`Perhatian! Insiden server darurat. ${tpl.title}. Segera tangani sebelum batas SLA dua menit berakhir!`, 'male');
    safeEmit('incident:start', tpl.title);
    safeRefresh('incident', 'erd', 'monitor', 'backup');
    return activeIncident;
  }

  function restoreIncidentBackup(inc, eng) {
    const tpl = INCIDENT_TEMPLATES.find(x => x.id === inc.id);
    if (!tpl || !eng) return { ok: false, msg: 'Snapshot backup tidak tersedia.' };
    if (tpl.backupKey && eng.backups && eng.backups[tpl.backupKey]) {
      eng.run(`RESTORE DATABASE FROM '${tpl.backupKey}';`);
      return { ok: true, msg: `Database dipulihkan dari snapshot '${tpl.backupKey}'!` };
    }
    if (tpl.recoverySql) {
      eng.run(tpl.recoverySql);
      return { ok: true, msg: 'Data dipulihkan dari salinan Disaster Recovery aman!' };
    }
    return { ok: false, msg: 'Insiden ini tidak memakai snapshot restore — gunakan SQL perbaikan.' };
  }

  function incident(el) {
    ensureCss();
    el.style.padding = '0';
    const state = el._inc ||= { sqlDraft: '', sqlOut: '', showHint: false, lastVictory: null };

    const render = () => {
      const c = getCareerState();
      const eng = ensureEngine();

      let body = '';
      if (state.lastVictory) {
        const v = state.lastVictory;
        body += `<div class="cr-card ok">
          <div class="cr-between">
            <div>
              <span class="cr-badge ok"><i class="fa-solid fa-shield-halved"></i> SLA TERPENUHI</span>
              <h4 style="margin:5px 0 2px">${hEsc(v.title)}</h4>
              <div class="cr-mut">${hEsc(v.msg)}</div>
            </div>
            <button class="cr-btn sm" id="incClrVic"><i class="fa-solid fa-xmark"></i></button>
          </div>
          <div class="cr-row" style="margin-top:8px">
            <span class="cr-badge ok"><i class="fa-solid fa-wallet"></i> +Rp150.000 RAIE</span>
            <span class="cr-badge acc"><i class="fa-solid fa-star"></i> +120 XP</span>
            <span class="cr-badge warn"><i class="fa-solid fa-award"></i> +0.15 Rating</span>
          </div>
        </div>`;
      }

      if (hasActiveIncident()) {
        const inc = activeIncident;
        const tpl = INCIDENT_TEMPLATES.find(x => x.id === inc.id);
        let diagText = 'Engine belum dimuat.';
        if (eng && inc.diagSql) {
          try {
            const res = eng.run(inc.diagSql).at(-1);
            if (res && res.columns) {
              diagText = [res.columns.join(' | '), ...(res.values || []).slice(0, 8).map(r => r.join(' | '))].join('\n');
            } else if (res?.message) diagText = res.message;
          } catch (e) { diagText = 'DIAG ERROR: ' + e.message; }
        }
        const canRestore = Boolean(tpl && (tpl.backupKey || tpl.recoverySql));

        body += `
          <div class="cr-card bad">
            <div class="cr-between" style="margin-bottom:6px">
              <div>
                <span class="cr-badge bad"><i class="fa-solid fa-fire"></i> ${hEsc(inc.severity)}</span>
                <span class="cr-badge warn" style="margin-left:4px"><i class="fa-solid fa-headset"></i> Eskalasi Pak Dimas</span>
              </div>
              <div class="inc-sla-big"><i class="fa-solid fa-stopwatch"></i> <span id="incWinClock">${fmtMmSs(inc.remaining)}</span></div>
            </div>
            <h4 style="margin:4px 0 5px;font-size:15px">${hEsc(inc.title)}</h4>
            <p class="cr-mut" style="margin:0 0 8px;color:#fecaca">${hEsc(inc.desc)}</p>
            <div style="background:rgba(5,9,20,.85);border:1px solid rgba(248,113,113,.35);border-radius:8px;padding:8px 10px;font-size:12.5px">
              <b style="color:#fde047"><i class="fa-solid fa-screwdriver-wrench"></i> Langkah Penanganan:</b>
              ${hEsc(inc.task).replace(/`([^`]+)`/g, '<code>$1</code>')}
            </div>
          </div>

          <div class="cr-card">
            <div class="cr-between" style="margin-bottom:6px">
              <b><i class="fa-solid fa-terminal"></i> Log Diagnostik Live</b>
              <span class="cr-mut cr-mono">${hEsc(inc.diagSql || '')}</span>
            </div>
            <div class="inc-term">${hEsc(diagText || '(kosong)')}</div>
          </div>

          <div class="cr-card">
            <div class="cr-between" style="margin-bottom:6px">
              <b><i class="fa-solid fa-code"></i> Konsol Perbaikan Cepat &amp; Disaster Recovery</b>
              <div class="cr-row">
                <button class="cr-btn sm" data-inc-open="sql"><i class="fa-solid fa-terminal"></i> SQL Workbench</button>
                <button class="cr-btn sm" data-inc-open="backup"><i class="fa-solid fa-hard-drive"></i> Backup</button>
                <button class="cr-btn sm" id="incHintBtn"><i class="fa-solid fa-lightbulb"></i> ${state.showHint ? 'Tutup Hint' : 'Hint'}</button>
              </div>
            </div>
            ${state.showHint ? `<pre style="font-size:11.5px;margin-bottom:8px">${hEsc(inc.hint)}</pre>` : ''}
            ${canRestore ? `<div class="cr-row" style="margin-bottom:8px">
              <button class="cr-btn warn" id="incRestoreBtn"><i class="fa-solid fa-clock-rotate-left"></i> Pulihkan dari Backup Aman (${hEsc(inc.backupKey || 'DR Snapshot')})</button>
            </div>` : ''}
            <textarea class="cr-sql" id="incSqlTa" spellcheck="false" placeholder="Masukkan perintah SQL perbaikan (misal CREATE INDEX, DELETE, REVOKE, RESTORE DATABASE)...">${hEsc(state.sqlDraft)}</textarea>
            <div class="cr-row" style="margin-top:8px">
              <button class="cr-btn pri" id="incRunSql"><i class="fa-solid fa-play"></i> Jalankan SQL</button>
              <button class="cr-btn ok" id="incVerify"><i class="fa-solid fa-shield-halved"></i> Verifikasi Perbaikan SLA</button>
            </div>
            <div id="incSqlOut" style="margin-top:8px">${state.sqlOut}</div>
          </div>`;
      } else {
        body += `
          <div class="cr-card ok">
            <div class="cr-row">
              <div class="cr-ic ok"><i class="fa-solid fa-heart-pulse"></i></div>
              <div style="flex:1">
                <b style="font-size:14.5px">Semua Server Production Stabil (99.98% Uptime)</b>
                <div class="cr-mut">Tidak ada insiden aktif saat ini. Total insiden SLA terselesaikan: <b>${c.incidentsSolved || 0}</b>.</div>
              </div>
              <button class="cr-btn bad" id="incTriggerRnd"><i class="fa-solid fa-bolt"></i> Simulasi Insiden Acak</button>
            </div>
          </div>
          <div class="cr-card">
            <b style="display:block;margin-bottom:8px"><i class="fa-solid fa-flask"></i> Latihan Disaster Recovery &amp; On-Call Drill</b>
            <div class="cr-grid">
              ${INCIDENT_TEMPLATES.map(t => `<div class="cr-card" style="margin:0;display:flex;flex-direction:column;justify-content:space-between">
                <div>
                  <span class="cr-badge bad">${hEsc(t.severity)}</span>
                  <b style="display:block;margin:6px 0 4px;font-size:13px">${hEsc(t.title)}</b>
                  <p class="cr-mut" style="margin:0 0 8px">${hEsc(t.desc)}</p>
                </div>
                <button class="cr-btn sm warn" data-inc-drill="${t.id}"><i class="fa-solid fa-play"></i> Latih Skenario Ini</button>
              </div>`).join('')}
            </div>
          </div>`;
      }

      el.innerHTML = `<div class="inc-app">
        <div class="cr-head">
          <div class="cr-ic ${hasActiveIncident() ? 'bad' : 'ok'}"><i class="fa-solid fa-triangle-exclamation"></i></div>
          <div class="cr-htitle">
            <h3>Pusat Insiden Server &amp; Disaster Recovery</h3>
            <small>Respon cepat insiden produksi dalam SLA 120 detik untuk bonus Rp150.000 &amp; +120 XP</small>
          </div>
          <span class="cr-badge ${hasActiveIncident() ? 'bad' : 'ok'}"><i class="fa-solid fa-circle"></i> ${hasActiveIncident() ? 'ON-CALL DARURAT' : 'NORMAL'}</span>
        </div>
        <div class="cr-scroll">${body}</div>
      </div>`;

      const clrVic = qs('#incClrVic', el);
      if (clrVic) clrVic.onclick = () => { state.lastVictory = null; render(); };

      const trigRnd = qs('#incTriggerRnd', el);
      if (trigRnd) trigRnd.onclick = () => { state.sqlDraft = ''; state.sqlOut = ''; state.showHint = false; triggerIncident(true); render(); };

      qsa('[data-inc-drill]', el).forEach(b => b.onclick = () => {
        state.sqlDraft = ''; state.sqlOut = ''; state.showHint = false;
        triggerIncident(true, b.dataset.incDrill);
        render();
      });

      qsa('[data-inc-open]', el).forEach(b => b.onclick = () => safeLaunch(b.dataset.incOpen));

      const hBtn = qs('#incHintBtn', el);
      if (hBtn) hBtn.onclick = () => { state.showHint = !state.showHint; render(); };

      const ta = qs('#incSqlTa', el);
      if (ta) {
        ta.oninput = () => { state.sqlDraft = ta.value; };
        ta.onkeydown = e => {
          if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); qs('#incRunSql', el)?.click(); }
        };
      }

      const restBtn = qs('#incRestoreBtn', el);
      if (restBtn && activeIncident) restBtn.onclick = () => {
        const eNow = ensureEngine();
        try {
          const r = restoreIncidentBackup(activeIncident, eNow);
          state.sqlOut = `<div class="cr-card ${r.ok ? 'ok' : 'bad'}" style="margin:0"><i class="fa-solid ${r.ok ? 'fa-check' : 'fa-xmark'}"></i> ${hEsc(r.msg)}</div>`;
          safeBeep(r.ok ? 'ok' : 'err');
          safeSave();
          safeRefresh('erd', 'pma', 'backup', 'monitor');
          safeToast(r.msg, !r.ok);
        } catch (err) {
          state.sqlOut = `<div class="err">${hEsc(err.message)}</div>`;
          safeBeep('err');
        }
        render();
      };

      const runBtn = qs('#incRunSql', el);
      if (runBtn) runBtn.onclick = () => {
        const sql = (state.sqlDraft || '').trim();
        if (!sql) return safeToast('Tulis SQL perbaikan terlebih dahulu.', true);
        const eNow = ensureEngine();
        if (!eNow) return safeToast('Engine belum siap.', true);
        try {
          const out = eNow.run(sql);
          state.sqlOut = out.map(renderResult).join('');
          safeSave();
          safeRefresh('erd', 'pma', 'backup', 'monitor', 'users');
          safeBeep('click');
        } catch (err) {
          state.sqlOut = `<div class="err"><i class="fa-solid fa-circle-xmark"></i> ${hEsc(err.message)}</div>`;
          safeBeep('err');
        }
        render();
      };

      const verBtn = qs('#incVerify', el);
      if (verBtn && hasActiveIncident()) verBtn.onclick = () => {
        const tpl = INCIDENT_TEMPLATES.find(x => x.id === activeIncident.id);
        const eNow = ensureEngine();
        if (!tpl || !eNow) return;
        let res;
        try { res = tpl.verify(eNow); }
        catch (err) { res = { ok: false, msg: err.message }; }

        if (!res.ok) {
          state.sqlOut = `<div class="cr-card bad" style="margin:0"><i class="fa-solid fa-triangle-exclamation"></i> <b>Verifikasi SLA Gagal:</b> ${hEsc(res.msg)}</div>`;
          safeBeep('err');
          safeToast(res.msg, true);
          render();
          return;
        }

        stopIncidentTimer();
        const solvedTitle = activeIncident.title;
        activeIncident.resolved = true;
        renderIncidentBanner();
        const p = getP();
        if (p) {
          p.money = (p.money || 0) + 150000;
          p.xp = (p.xp || 0) + 120;
        }
        addDaneLog('Bonus SLA Insiden: ' + solvedTitle.slice(0, 26), 150000);
        c.rating = Math.min(5.0, Math.round((c.rating + 0.15) * 100) / 100);
        c.incidentsSolved = (c.incidentsSolved || 0) + 1;
        state.lastVictory = { title: solvedTitle, msg: res.msg };
        state.sqlDraft = '';
        state.sqlOut = '';
        safeBeep('ok');
        safeSave();
        safePublishScore();
        safePhoneRender();
        safeDesktop();
        safeRefresh('raie', 'board', 'freelance');
        safeToast('Insiden SLA teratasi! +Rp150.000 RAIE, +120 XP, +0.15 Rating!');
        safeSpeak('Kerja luar biasa! Server production kembali normal sebelum batas SLA.', 'male');
        render();
      };
    };

    render();
  }

  /* =====================================================================
     4. MODE UJIAN SERTIFIKASI & MODE SANDBOX BEBAS (exam)
     ===================================================================== */
  const EXAM_THEORY_BANK = [
    {
      id: 'et1', type: 'mcq',
      q: 'Klausa SQL manakah yang digunakan untuk memfilter hasil agregasi setelah GROUP BY?',
      options: ['WHERE', 'HAVING', 'ORDER BY', 'DISTINCT'],
      answer: 1,
      explain: 'HAVING memfilter grup setelah fungsi agregasi (COUNT, SUM, AVG), sedangkan WHERE memfilter baris sebelum dikelompokkan.'
    },
    {
      id: 'et2', type: 'mcq',
      q: 'Fungsi utama B-Tree INDEX pada kolom yang sering dipakai di klausa WHERE adalah...',
      options: ['Mengurangi ukuran file database menjadi nol', 'Menghindari Full Table Scan agar pencarian jauh lebih cepat', 'Menghapus data duplikat secara otomatis tanpa UNIQUE', 'Mengenkripsi seluruh isi tabel'],
      answer: 1,
      explain: 'INDEX membangun struktur pencarian terurut sehingga engine langsung menuju baris target tanpa memindai seluruh tabel.'
    },
    {
      id: 'et3', type: 'mcq',
      q: 'Dalam sifat transaksi ACID, huruf A (Atomicity) menjamin bahwa...',
      options: ['Semua operasi dalam transaksi berhasil seluruhnya atau dibatalkan (ROLLBACK) seluruhnya', 'Database hanya bisa diakses satu user per hari', 'Backup berjalan otomatis setiap menit', 'Semua kolom harus bertipe INTEGER'],
      answer: 0,
      explain: 'Atomicity berarti all-or-nothing: jika satu langkah gagal di tengah transaksi, seluruh perubahan dikembalikan dengan ROLLBACK.'
    },
    {
      id: 'et4', type: 'mcq',
      q: 'Apa perbedaan utama antara INNER JOIN dan LEFT JOIN?',
      options: ['LEFT JOIN lebih lambat 100 kali', 'INNER JOIN hanya menampilkan baris yang cocok di kedua tabel, sedangkan LEFT JOIN mempertahankan semua baris tabel kiri', 'INNER JOIN hanya boleh untuk 2 kolom', 'LEFT JOIN otomatis menghapus NULL'],
      answer: 1,
      explain: 'LEFT JOIN tetap menyertakan semua baris dari tabel kiri walau tidak punya pasangan di tabel kanan (kolom kanan bernilai NULL).'
    },
    {
      id: 'et5', type: 'mcq',
      q: 'Perintah DCL untuk mencabut hak akses DELETE dari user magang pada tabel pesanan adalah...',
      options: ['DROP DELETE ON pesanan FROM magang', 'DENY DELETE ON pesanan TO magang', 'REVOKE DELETE ON pesanan FROM magang', 'REMOVE GRANT DELETE pesanan'],
      answer: 2,
      explain: 'REVOKE digunakan untuk mencabut hak akses yang sebelumnya diberikan oleh GRANT.'
    },
    {
      id: 'et6', type: 'mcq',
      q: 'Bentuk Normal Ketiga (3NF) bertujuan menghilangkan ketergantungan...',
      options: ['Primary key pada tabel', 'Transitif antara kolom non-kunci terhadap kolom non-kunci lainnya', 'Foreign key antar tabel', 'Semua indeks komposit'],
      answer: 1,
      explain: 'Pada 3NF, setiap atribut non-kunci harus bergantung langsung hanya pada Primary Key, bukan pada atribut non-kunci lain.'
    },
    {
      id: 'et7', type: 'mcq',
      q: 'Perintah apa yang sebaiknya dijalankan DBA untuk memeriksa apakah query memakai INDEX atau melakukan SCAN?',
      options: ['EXPLAIN / EXPLAIN QUERY PLAN', 'SHOW GRANTS', 'FLUSH PRIVILEGES', 'TRUNCATE TABLE'],
      answer: 0,
      explain: 'EXPLAIN / EXPLAIN QUERY PLAN menampilkan rencana eksekusi query, termasuk apakah engine melakukan SCAN atau SEARCH USING INDEX.'
    },
    {
      id: 'et8', type: 'mcq',
      q: 'Mengapa SQL Injection berbahaya saat membangun query di aplikasi web?',
      options: ['Membuat font website berubah', 'Input user yang digabung langsung ke string SQL bisa mengubah logika query atau membocorkan data', 'Menyebabkan monitor berkedip', 'Hanya memengaruhi file CSS'],
      answer: 1,
      explain: 'Solusi standar mencegah SQL Injection adalah memakai Prepared Statement / Parameterized Query (? atau $1).'
    }
  ];

  const EXAM_SQL_BANK = [
    {
      id: 'es1', type: 'sql',
      q: 'Tampilkan kolom `nama` dan `harga` dari tabel `barang` yang harganya >= 100000, diurutkan dari harga tertinggi.',
      schemaHint: 'barang(id, nama, kategori, harga, stok)',
      setup: `CREATE TABLE barang(id INTEGER PRIMARY KEY, nama TEXT, kategori TEXT, harga INT, stok INT);
INSERT INTO barang VALUES (1,'Mouse', 'Aksesoris', 75000, 30),(2,'Keyboard','Aksesoris',180000,15),(3,'Monitor','Display',1500000,8),(4,'Kabel HDMI','Aksesoris',45000,50),(5,'Headset','Audio',250000,12);`,
      checkType: 'result',
      ordered: true,
      checkSql: 'SELECT nama, harga FROM barang WHERE harga >= 100000 ORDER BY harga DESC;',
      solution: 'SELECT nama, harga FROM barang WHERE harga >= 100000 ORDER BY harga DESC;',
      explain: 'Gunakan WHERE harga >= 100000 dan ORDER BY harga DESC untuk mengurutkan dari yang termahal.'
    },
    {
      id: 'es2', type: 'sql',
      q: 'Hitung jumlah karyawan per departemen: tampilkan kolom `dept` dan `jumlah` (COUNT(*)) dari tabel `staf`, dikelompokkan per `dept`.',
      schemaHint: 'staf(id, nama, dept, gaji)',
      setup: `CREATE TABLE staf(id INTEGER PRIMARY KEY, nama TEXT, dept TEXT, gaji INT);
INSERT INTO staf VALUES (1,'Adi','IT',8000000),(2,'Bela','IT',9000000),(3,'Candra','HR',6500000),(4,'Dina','Finance',7500000),(5,'Eko','IT',8500000),(6,'Fani','Finance',7800000);`,
      checkType: 'result',
      ordered: false,
      checkSql: 'SELECT dept, COUNT(*) AS jumlah FROM staf GROUP BY dept;',
      solution: 'SELECT dept, COUNT(*) AS jumlah FROM staf GROUP BY dept;',
      explain: 'Agregasi per kelompok memakai COUNT(*) bersama GROUP BY dept.'
    },
    {
      id: 'es3', type: 'sql',
      q: 'Buat INDEX bernama `idx_order_tgl` pada kolom `tanggal` di tabel `orders`.',
      schemaHint: 'orders(id, pelanggan, tanggal, total)',
      setup: `CREATE TABLE orders(id INTEGER PRIMARY KEY, pelanggan TEXT, tanggal TEXT, total INT);
INSERT INTO orders VALUES (1,'Rina','2026-12-01',120000),(2,'Dimas','2026-12-02',340000);`,
      checkType: 'index',
      targetTable: 'orders',
      targetCols: ['tanggal'],
      solution: 'CREATE INDEX idx_order_tgl ON orders(tanggal);',
      explain: 'Sintaks membuat index adalah CREATE INDEX nama_index ON nama_tabel(kolom);.'
    },
    {
      id: 'es4', type: 'sql',
      q: 'Tampilkan `nama` pelanggan dan `total` belanja dari tabel `cust` dan `nota` memakai INNER JOIN (kolom `cust.id = nota.cust_id`).',
      schemaHint: 'cust(id, nama) | nota(id, cust_id, total)',
      setup: `CREATE TABLE cust(id INTEGER PRIMARY KEY, nama TEXT);
INSERT INTO cust VALUES (1,'Andi'),(2,'Sari'),(3,'Budi');
CREATE TABLE nota(id INTEGER PRIMARY KEY, cust_id INT REFERENCES cust(id), total INT);
INSERT INTO nota VALUES (10,1,200000),(11,2,350000);`,
      checkType: 'result',
      ordered: false,
      checkSql: 'SELECT c.nama, n.total FROM cust c JOIN nota n ON n.cust_id = c.id;',
      solution: 'SELECT c.nama, n.total FROM cust c JOIN nota n ON n.cust_id = c.id;',
      explain: 'JOIN menghubungkan kunci asing nota.cust_id ke primary key cust.id.'
    }
  ];

  const SANDBOX_TEMPLATES = [
    {
      id: 'ecommerce',
      name: 'E-Commerce Lengkap',
      icon: 'fa-cart-shopping',
      tables: ['pelanggan', 'kategori', 'produk', 'pesanan', 'item_pesanan', 'pembayaran'],
      desc: 'Skema toko online relasional lengkap dengan keranjang item, kategori, dan status pembayaran.',
      sql: `CREATE TABLE pelanggan(id INTEGER PRIMARY KEY, nama TEXT NOT NULL, email TEXT UNIQUE, kota TEXT);
CREATE TABLE kategori(id INTEGER PRIMARY KEY, nama TEXT NOT NULL);
CREATE TABLE produk(id INTEGER PRIMARY KEY, kategori_id INT REFERENCES kategori(id), nama TEXT NOT NULL, harga INT NOT NULL, stok INT DEFAULT 0);
CREATE TABLE pesanan(id INTEGER PRIMARY KEY, pelanggan_id INT REFERENCES pelanggan(id), tanggal TEXT, status TEXT);
CREATE TABLE item_pesanan(id INTEGER PRIMARY KEY, pesanan_id INT REFERENCES pesanan(id), produk_id INT REFERENCES produk(id), qty INT NOT NULL, subtotal INT);
CREATE TABLE pembayaran(id INTEGER PRIMARY KEY, pesanan_id INT REFERENCES pesanan(id), metode TEXT, jumlah INT, lunas INT DEFAULT 0);
INSERT INTO pelanggan VALUES (1,'Rina Kusuma','rina@mail.id','Jakarta'),(2,'Dimas Pratama','dimas@mail.id','Bandung'),(3,'Sari Wulandari','sari@mail.id','Yogyakarta'),(4,'Budi Santoso','budi@mail.id','Surabaya');
INSERT INTO kategori VALUES (1,'Elektronik'),(2,'Aksesoris'),(3,'Perabot Kerja');
INSERT INTO produk VALUES (1,1,'Laptop Pro 14',12500000,8),(2,1,'Monitor 27 4K',4200000,12),(3,2,'Mechanical Keyboard',750000,25),(4,2,'Wireless Mouse',320000,40),(5,3,'Kursi Ergonomis',2400000,6);
INSERT INTO pesanan VALUES (101,1,'2026-12-20','SELESAI'),(102,2,'2026-12-21','DIPROSES'),(103,3,'2026-12-22','SELESAI'),(104,1,'2026-12-23','PENDING');
INSERT INTO item_pesanan VALUES (1,101,1,1,12500000),(2,101,3,1,750000),(3,102,2,1,4200000),(4,103,5,1,2400000),(5,104,4,2,640000);
INSERT INTO pembayaran VALUES (1,101,'Transfer VA',13250000,1),(2,102,'QRIS',4200000,1),(3,103,'RAIE Wallet',2400000,1),(4,104,'Transfer VA',640000,0);`
    },
    {
      id: 'hospital',
      name: 'Sistem Rumah Sakit',
      icon: 'fa-hospital',
      tables: ['poli', 'dokter', 'pasien', 'kunjungan', 'resep_obat'],
      desc: 'Rekam medis poliklinik, jadwal dokter spesialis, kunjungan pasien, dan resep farmasi.',
      sql: `CREATE TABLE poli(id INTEGER PRIMARY KEY, nama TEXT NOT NULL, lantai INT);
CREATE TABLE dokter(id INTEGER PRIMARY KEY, poli_id INT REFERENCES poli(id), nama TEXT NOT NULL, spesialis TEXT);
CREATE TABLE pasien(id INTEGER PRIMARY KEY, no_rm TEXT UNIQUE NOT NULL, nama TEXT NOT NULL, gol_darah TEXT);
CREATE TABLE kunjungan(id INTEGER PRIMARY KEY, pasien_id INT REFERENCES pasien(id), dokter_id INT REFERENCES dokter(id), tanggal TEXT, keluhan TEXT, biaya INT);
CREATE TABLE resep_obat(id INTEGER PRIMARY KEY, kunjungan_id INT REFERENCES kunjungan(id), nama_obat TEXT NOT NULL, dosis TEXT, qty INT);
INSERT INTO poli VALUES (1,'Poli Umum',1),(2,'Poli Gigi',1),(3,'Poli Jantung',2),(4,'Poli Anak',2);
INSERT INTO dokter VALUES (1,1,'dr. Hendra Wijaya','Umum'),(2,2,'drg. Maya Putri','Gigi'),(3,3,'dr. Arif Rahman, Sp.JP','Kardiologi'),(4,4,'dr. Dewi Lestari, Sp.A','Anak');
INSERT INTO pasien VALUES (1,'RM-2026-01','Andi Pratama','O'),(2,'RM-2026-02','Nadia Safitri','A'),(3,'RM-2026-03','Raka Mahendra','B'),(4,'RM-2026-04','Citra Kirana','AB');
INSERT INTO kunjungan VALUES (1,1,1,'2026-12-20','Demam dan batuk',125000),(2,2,2,'2026-12-21','Pembersihan karang gigi',250000),(3,3,3,'2026-12-22','Kontrol tekanan darah',350000),(4,4,4,'2026-12-23','Imunisasi rutin',180000);
INSERT INTO resep_obat VALUES (1,1,'Paracetamol 500mg','3x1 sehari',10),(2,1,'Vitamin C 500mg','1x1 sehari',10),(3,2,'Obat Kumur Antiseptik','2x sehari',1),(4,3,'Amlodipine 5mg','1x1 pagi',30);`
    },
    {
      id: 'banking',
      name: 'Perbankan & Transaksi',
      icon: 'fa-building-columns',
      tables: ['cabang', 'nasabah', 'rekening', 'transaksi_bank', 'kartu_debit'],
      desc: 'Core banking mini dengan validasi CHECK saldo, mutasi debit/kredit, dan manajemen kartu.',
      sql: `CREATE TABLE cabang(id INTEGER PRIMARY KEY, kode TEXT UNIQUE, nama TEXT NOT NULL, kota TEXT);
CREATE TABLE nasabah(id INTEGER PRIMARY KEY, nik TEXT UNIQUE, nama TEXT NOT NULL, telepon TEXT);
CREATE TABLE rekening(id INTEGER PRIMARY KEY, nasabah_id INT REFERENCES nasabah(id), cabang_id INT REFERENCES cabang(id), no_rek TEXT UNIQUE, saldo INT CHECK(saldo >= 0));
CREATE TABLE transaksi_bank(id INTEGER PRIMARY KEY, rekening_id INT REFERENCES rekening(id), jenis TEXT, nominal INT NOT NULL, tanggal TEXT);
CREATE TABLE kartu_debit(id INTEGER PRIMARY KEY, rekening_id INT REFERENCES rekening(id), nomor_mask TEXT, status TEXT);
INSERT INTO cabang VALUES (1,'JKT-01','KCU Sudirman','Jakarta'),(2,'BDG-02','KCP Dago','Bandung'),(3,'SBY-03','KCU Tunjungan','Surabaya');
INSERT INTO nasabah VALUES (1,'3171010101','Bagas Setiawan','08121000111'),(2,'3273020202','Larasati Dewi','08132000222'),(3,'3578030303','Fikri Ramadhan','08153000333');
INSERT INTO rekening VALUES (1,1,1,'100100001',15400000),(2,2,2,'200200002',8750000),(3,3,3,'300300003',24100000);
INSERT INTO transaksi_bank VALUES (1,1,'KREDIT',5000000,'2026-12-20'),(2,1,'DEBIT',1200000,'2026-12-21'),(3,2,'KREDIT',3500000,'2026-12-22'),(4,3,'DEBIT',900000,'2026-12-23');
INSERT INTO kartu_debit VALUES (1,1,'4512-****-****-8821','AKTIF'),(2,2,'4512-****-****-1190','AKTIF'),(3,3,'4512-****-****-4402','BLOKIR');`
    },
    {
      id: 'campus',
      name: 'Akademik Kampus',
      icon: 'fa-school',
      tables: ['fakultas', 'jurusan', 'dosen', 'mahasiswa', 'mata_kuliah', 'krs_nilai'],
      desc: 'Sistem informasi akademik perguruan tinggi lengkap dengan KRS, dosen pembimbing, dan nilai SKS.',
      sql: `CREATE TABLE fakultas(id INTEGER PRIMARY KEY, nama TEXT NOT NULL);
CREATE TABLE jurusan(id INTEGER PRIMARY KEY, fakultas_id INT REFERENCES fakultas(id), nama TEXT NOT NULL, jenjang TEXT);
CREATE TABLE dosen(id INTEGER PRIMARY KEY, jurusan_id INT REFERENCES jurusan(id), nidn TEXT UNIQUE, nama TEXT NOT NULL);
CREATE TABLE mahasiswa(id INTEGER PRIMARY KEY, jurusan_id INT REFERENCES jurusan(id), nim TEXT UNIQUE, nama TEXT NOT NULL, angkatan INT);
CREATE TABLE mata_kuliah(id INTEGER PRIMARY KEY, jurusan_id INT REFERENCES jurusan(id), kode TEXT UNIQUE, nama TEXT NOT NULL, sks INT);
CREATE TABLE krs_nilai(id INTEGER PRIMARY KEY, mahasiswa_id INT REFERENCES mahasiswa(id), mk_id INT REFERENCES mata_kuliah(id), semester TEXT, nilai_angka INT, huruf TEXT);
INSERT INTO fakultas VALUES (1,'Fakultas Ilmu Komputer'),(2,'Fakultas Ekonomi dan Bisnis');
INSERT INTO jurusan VALUES (1,1,'Teknik Informatika','S1'),(2,1,'Sistem Informasi','S1'),(3,2,'Manajemen','S1');
INSERT INTO dosen VALUES (1,1,'041001','Dr. Rina Hartati'),(2,2,'041002','Ir. Dimas Nugraha, M.Kom'),(3,3,'041003','Dr. Agus Salim');
INSERT INTO mahasiswa VALUES (1,1,'2401001','Alya Rahma',2024),(2,1,'2401002','Kevin Pratama',2024),(3,2,'2402001','Putri Anggraini',2024),(4,3,'2403001','Reza Pahlevi',2023);
INSERT INTO mata_kuliah VALUES (1,1,'IF201','Sistem Basis Data',4),(2,1,'IF202','Administrasi Server',3),(3,2,'SI205','Analisis Data Bisnis',3),(4,3,'MN101','Pengantar Akuntansi',3);
INSERT INTO krs_nilai VALUES (1,1,1,'2026-Ganjil',92,'A'),(2,1,2,'2026-Ganjil',86,'A'),(3,2,1,'2026-Ganjil',78,'B+'),(4,3,3,'2026-Ganjil',89,'A'),(5,4,4,'2026-Ganjil',81,'A-');`
    }
  ];

  function shuffleArr(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function evaluateExamSql(q, sqlText) {
    const sql = String(sqlText || '').trim();
    if (!sql) return { ok: false, outHtml: '<div class="cr-mut">Belum ada SQL yang diisi.</div>' };
    try {
      const eng = makeIsolatedEngine(q.setup);
      eng.last = null;
      const results = eng.run(sql);
      const outHtml = results.map(renderResult).join('');
      if (q.checkType === 'index') {
        const idx = hasIndexOnCols(eng, q.targetTable, q.targetCols);
        return { ok: idx.found, outHtml };
      }
      const ref = makeIsolatedEngine(q.setup);
      ref.run(q.checkSql);
      return { ok: compareResults(eng.last, ref.last, q.ordered), outHtml };
    } catch (err) {
      return { ok: false, outHtml: `<div class="err"><i class="fa-solid fa-circle-xmark"></i> ${hEsc(err.message)}</div>` };
    }
  }

  function exam(el) {
    ensureCss();
    el.style.padding = '0';
    const state = el._ex ||= {
      tab: 'exam',
      active: null, // { qs, idx, answers, sqlOuts, leftSec, timer }
      result: null,
      lastSandbox: null
    };

    const stopTimer = () => {
      if (state.active && state.active.timer) {
        clearInterval(state.active.timer);
        state.active.timer = null;
      }
    };

    const finishExam = (timedOut = false) => {
      if (!state.active) return;
      stopTimer();
      const qsList = state.active.qs;
      const answers = state.active.answers;
      let correct = 0;
      const details = qsList.map((q, i) => {
        const userAns = answers[i];
        if (q.type === 'mcq') {
          const ok = userAns === q.answer;
          if (ok) correct++;
          return {
            q, ok,
            given: typeof userAns === 'number' ? q.options[userAns] : '(Tidak dijawab)',
            expected: q.options[q.answer],
            explain: q.explain
          };
        } else {
          const ev = evaluateExamSql(q, userAns || '');
          if (ev.ok) correct++;
          return {
            q, ok: ev.ok,
            given: (userAns || '').trim() || '(Tidak dijawab)',
            expected: q.solution,
            explain: q.explain
          };
        }
      });

      const score = Math.round((correct / qsList.length) * 100);
      const passed = score >= 60;
      const xpGain = score * 2 + (passed ? 50 : 0);
      const p = getP();
      let certTitle = '';
      if (p) {
        p.xp = (p.xp || 0) + xpGain;
        p.certs ||= {};
        if (passed) {
          const certId = score === 100 ? 'dba_master' : (score >= 80 ? 'dba_pro' : 'dba_associate');
          certTitle = score === 100 ? 'Certified DBA Master (100%)' : (score >= 80 ? 'Certified DBA Professional' : 'Certified DBA Associate');
          const prev = p.certs[certId];
          if (!prev || score >= (prev.score || 0)) {
            p.certs[certId] = { title: certTitle, score, date: new Date().toLocaleDateString('id') };
          }
        }
      }

      const wrongs = details.filter(d => !d.ok);
      let voiceScript = '';
      if (wrongs.length === 0) {
        voiceScript = `Wah, selamat! Nilai ujian sertifikasi DBA kamu seratus persen sempurna! Semua lima soal teori dan praktik SQL berhasil kamu taklukkan. Kamu luar biasa!`;
      } else {
        voiceScript = `Halo, Kak Dini di sini untuk mengulas hasil ujianmu. Nilai kamu ${score} persen, benar ${correct} dari ${qsList.length} soal. `;
        wrongs.slice(0, 3).forEach((w, idx) => {
          voiceScript += `Kesalahan ${idx + 1}: ${w.explain} `;
        });
        voiceScript += passed ? 'Selamat kamu tetap lulus sertifikasi! Terus asah kemampuanmu.' : 'Jangan berkecil hati, pelajari ulasannya lalu coba ujian lagi ya!';
      }

      state.result = { score, correct, total: qsList.length, passed, xpGain, certTitle, details, wrongs, voiceScript, timedOut };
      state.active = null;
      safeBeep(passed ? 'ok' : 'err');
      safeSave();
      safePublishScore();
      safeToast(`Ujian selesai! Skor ${score}% (${correct}/${qsList.length}) · +${xpGain} XP`, !passed);
      safeSpeak(voiceScript, 'female');
      render();
    };

    const startExam = () => {
      stopTimer();
      const theory = shuffleArr(EXAM_THEORY_BANK).slice(0, 3);
      const sqlQs = shuffleArr(EXAM_SQL_BANK).slice(0, 2);
      const qsList = shuffleArr([...theory, ...sqlQs]);
      state.result = null;
      state.active = {
        qs: qsList,
        idx: 0,
        answers: {},
        sqlOuts: {},
        leftSec: 180,
        timer: null
      };
      if (typeof setInterval === 'function') {
        state.active.timer = setInterval(() => {
          if (!state.active || !el.isConnected) return stopTimer();
          state.active.leftSec--;
          const clk = qs('#exClock', el);
          if (clk) clk.textContent = fmtMmSs(state.active.leftSec);
          if (state.active.leftSec <= 0) finishExam(true);
        }, 1000);
      }
      safeBeep('notif');
      render();
    };

    const render = () => {
      const p = getP();
      const certs = (p && p.certs && typeof p.certs === 'object') ? Object.values(p.certs) : [];

      let content = '';
      if (state.tab === 'sandbox') {
        content = `
          <div class="cr-card hi">
            <div class="cr-between" style="margin-bottom:6px">
              <b><i class="fa-solid fa-cubes"></i> Mode Sandbox Bebas — Eksplorasi Database Nyata</b>
              ${state.lastSandbox ? `<span class="cr-badge ok"><i class="fa-solid fa-check"></i> Aktif: ${hEsc(state.lastSandbox)}</span>` : ''}
            </div>
            <p class="cr-mut" style="margin:0 0 9px">Muat salah satu template skema industri langsung ke Engine SQLite, lalu jelajahi relasi tabelnya lewat phpMyAdmin, SQL Workbench, ER Designer, atau Laravel Herd.</p>
            <div class="cr-row">
              <button class="cr-btn sm pri" data-ex-open="pma"><i class="fa-solid fa-database"></i> phpMyAdmin</button>
              <button class="cr-btn sm" data-ex-open="sql"><i class="fa-solid fa-code"></i> SQL Workbench</button>
              <button class="cr-btn sm" data-ex-open="erd"><i class="fa-solid fa-diagram-project"></i> Visual ER Designer</button>
              <button class="cr-btn sm" data-ex-open="herd"><i class="fa-brands fa-laravel"></i> Laravel Herd</button>
            </div>
          </div>
          <div class="ex-tpl-grid">
            ${SANDBOX_TEMPLATES.map(t => `<div class="cr-card" style="margin:0;display:flex;flex-direction:column;justify-content:space-between">
              <div>
                <div class="cr-row" style="margin-bottom:6px">
                  <div class="bl-item-ic"><i class="fa-solid ${t.icon}"></i></div>
                  <div>
                    <b style="display:block;font-size:13.5px">${hEsc(t.name)}</b>
                    <span class="cr-mut">${t.tables.length} tabel berelasi FK</span>
                  </div>
                </div>
                <p class="cr-mut" style="margin:0 0 8px">${hEsc(t.desc)}</p>
                <div class="cr-row" style="gap:4px;margin-bottom:10px">
                  ${t.tables.map(tb => `<span class="cr-schema-chip">${hEsc(tb)}</span>`).join('')}
                </div>
              </div>
              <button class="cr-btn pri" style="width:100%" data-ex-load="${t.id}"><i class="fa-solid fa-upload"></i> Muat Schema ke Engine</button>
            </div>`).join('')}
          </div>`;
      } else if (state.active) {
        const act = state.active;
        const q = act.qs[act.idx];
        const curAns = act.answers[act.idx];
        content = `
          <div class="cr-card hi">
            <div class="cr-between" style="margin-bottom:8px">
              <div class="cr-row">
                <span class="cr-badge acc"><i class="fa-solid fa-list-ol"></i> Soal ${act.idx + 1} / ${act.qs.length}</span>
                <span class="cr-badge ${q.type === 'sql' ? 'warn' : 'ok'}"><i class="fa-solid ${q.type === 'sql' ? 'fa-code' : 'fa-circle-question'}"></i> ${q.type === 'sql' ? 'Praktik SQL Live' : 'Teori DBA'}</span>
              </div>
              <span class="cr-badge ${act.leftSec <= 30 ? 'bad' : 'warn'}" style="font-size:13px"><i class="fa-solid fa-clock"></i> <span id="exClock">${fmtMmSs(act.leftSec)}</span></span>
            </div>
            <div class="ex-qnav">
              ${act.qs.map((_, i) => {
                const answered = act.answers[i] !== undefined && String(act.answers[i]).trim() !== '';
                return `<button class="ex-qdot ${i === act.idx ? 'cur' : ''} ${answered ? 'ans' : ''}" data-ex-jump="${i}">${i + 1}</button>`;
              }).join('')}
            </div>
            <div style="font-size:14px;font-weight:700;margin-bottom:10px">${hEsc(q.q).replace(/`([^`]+)`/g, '<code>$1</code>')}</div>
            ${q.type === 'mcq' ? `
              <div style="display:grid;gap:7px">
                ${q.options.map((opt, k) => `<button class="ex-opt ${curAns === k ? 'sel' : ''}" data-ex-opt="${k}">
                  <b style="color:var(--acc2);margin-right:6px">${String.fromCharCode(65 + k)}.</b> ${hEsc(opt)}
                </button>`).join('')}
              </div>` : `
              <div class="cr-mut" style="margin-bottom:6px"><i class="fa-solid fa-table"></i> Skema ujian: <code>${hEsc(q.schemaHint)}</code></div>
              <textarea class="cr-sql" id="exSqlTa" spellcheck="false" placeholder="Tulis query SQL jawabanmu di sini...">${hEsc(curAns || '')}</textarea>
              <div class="cr-row" style="margin-top:8px">
                <button class="cr-btn pri sm" id="exRunSql"><i class="fa-solid fa-play"></i> Uji Output Query</button>
                <span class="cr-mut">Diuji pada sandbox terisolasi</span>
              </div>
              <div style="margin-top:8px">${act.sqlOuts[act.idx] || ''}</div>`}
            <div class="cr-between" style="margin-top:12px;padding-top:10px;border-top:1px solid var(--line)">
              <button class="cr-btn" id="exPrev" ${act.idx === 0 ? 'disabled' : ''}><i class="fa-solid fa-chevron-left"></i> Sebelumnya</button>
              <div class="cr-row">
                ${act.idx < act.qs.length - 1
                  ? `<button class="cr-btn pri" id="exNext">Berikutnya <i class="fa-solid fa-chevron-right"></i></button>`
                  : `<button class="cr-btn ok" id="exFinish"><i class="fa-solid fa-flag-checkered"></i> Kumpulkan Ujian</button>`}
              </div>
            </div>
          </div>`;
      } else if (state.result) {
        const r = state.result;
        content = `
          <div class="cr-card ${r.passed ? 'ok' : 'bad'}">
            <div class="cr-between" style="margin-bottom:6px">
              <div>
                <span class="cr-badge ${r.passed ? 'ok' : 'bad'}"><i class="fa-solid ${r.passed ? 'fa-certificate' : 'fa-rotate-right'}"></i> ${r.passed ? 'LULUS SERTIFIKASI' : 'BELUM LULUS (MIN 60%)'}</span>
                <h4 style="margin:6px 0 2px;font-size:18px">Skor Akhir: ${r.score}% (${r.correct}/${r.total} Benar)</h4>
                <div class="cr-mut">${r.timedOut ? 'Waktu habis — jawaban otomatis dikumpulkan. ' : ''}+${r.xpGain} XP ditambahkan${r.certTitle ? ` · Lencana: ${r.certTitle}` : ''}</div>
              </div>
              <button class="cr-btn pri" id="exRetry"><i class="fa-solid fa-rotate-right"></i> Ujian Baru</button>
            </div>
            <div class="cr-row" style="margin-top:8px">
              <button class="cr-btn sm ok" id="exSpeakAgain"><i class="fa-solid fa-volume-high"></i> Dengarkan Ulasan Kak Dini</button>
              <button class="cr-btn sm" id="exSpeakStop"><i class="fa-solid fa-volume-xmark"></i> Hentikan Suara</button>
            </div>
          </div>
          <div class="cr-card">
            <b style="display:block;margin-bottom:8px"><i class="fa-solid fa-chalkboard-user" style="color:var(--acc2)"></i> Pembahasan Detail (Review Kak Dini)</b>
            ${r.details.map((d, i) => `<div class="cr-card ${d.ok ? 'ok' : 'bad'}" style="margin-bottom:8px;padding:10px">
              <div class="cr-between" style="margin-bottom:4px">
                <b>Soal ${i + 1} (${d.q.type === 'sql' ? 'Praktik SQL' : 'Teori'})</b>
                <span class="cr-badge ${d.ok ? 'ok' : 'bad'}"><i class="fa-solid ${d.ok ? 'fa-check' : 'fa-xmark'}"></i> ${d.ok ? 'Benar' : 'Salah'}</span>
              </div>
              <div style="font-size:12.5px;margin-bottom:5px">${hEsc(d.q.q)}</div>
              <div class="cr-mut">Jawabanmu: <code>${hEsc(d.given)}</code></div>
              ${!d.ok ? `<div class="cr-mut" style="margin-top:3px">Jawaban tepat: <code style="color:var(--ok)">${hEsc(d.expected)}</code></div>` : ''}
              <div style="font-size:12px;margin-top:5px;color:#e2e8f0"><i class="fa-solid fa-circle-info" style="color:var(--acc2)"></i> ${hEsc(d.explain)}</div>
            </div>`).join('')}
          </div>`;
      } else {
        content = `
          <div class="cr-card hi">
            <div class="cr-row" style="margin-bottom:8px">
              <div class="cr-ic vio"><i class="fa-solid fa-graduation-cap"></i></div>
              <div style="flex:1">
                <b style="font-size:15px">Ujian Sertifikasi DBA Profesional</b>
                <div class="cr-mut">5 soal acak (3 Teori SQL + 2 Praktik SQL Live) · Batas waktu 3 menit · Ulasan suara otomatis oleh Kak Dini</div>
              </div>
              <button class="cr-btn pri" id="exStart"><i class="fa-solid fa-play"></i> Mulai Ujian (3 Menit)</button>
            </div>
            <div class="cr-row">
              <span class="cr-badge ok"><i class="fa-solid fa-award"></i> Lulus >= 60%: Associate</span>
              <span class="cr-badge acc"><i class="fa-solid fa-medal"></i> >= 80%: Professional</span>
              <span class="cr-badge warn"><i class="fa-solid fa-crown"></i> 100%: Master</span>
            </div>
          </div>
          <div class="cr-card">
            <b style="display:block;margin-bottom:7px"><i class="fa-solid fa-ribbon" style="color:var(--warn)"></i> Lencana Sertifikasi Dimiliki (${certs.length})</b>
            ${certs.length
              ? `<div class="cr-row">${certs.map(ct => `<span class="cr-badge ok" style="padding:5px 10px"><i class="fa-solid fa-certificate"></i> ${hEsc(ct.title)} (${ct.score}% · ${hEsc(ct.date || '')})</span>`).join('')}</div>`
              : `<div class="cr-mut">Belum ada sertifikat. Lulus ujian dengan skor minimal 60% untuk mendapatkan lencana resmi pertamamu!</div>`}
          </div>`;
      }

      el.innerHTML = `<div class="ex-app">
        <div class="cr-head">
          <div class="cr-ic vio"><i class="fa-solid fa-graduation-cap"></i></div>
          <div class="cr-htitle">
            <h3>Ujian Sertifikasi DBA &amp; Mode Sandbox</h3>
            <small>Uji kompetensi SQL berbatas waktu atau eksperimen bebas dengan skema industri</small>
          </div>
          <span class="cr-badge acc"><i class="fa-solid fa-certificate"></i> ${certs.length} Sertifikat</span>
        </div>
        <div class="cr-tabs">
          <button class="cr-tab ${state.tab === 'exam' ? 'on' : ''}" data-ex-tab="exam"><i class="fa-solid fa-graduation-cap"></i> Ujian Sertifikasi DBA</button>
          <button class="cr-tab ${state.tab === 'sandbox' ? 'on' : ''}" data-ex-tab="sandbox"><i class="fa-solid fa-cubes"></i> Mode Sandbox Bebas</button>
        </div>
        <div class="cr-scroll">${content}</div>
      </div>`;

      qsa('[data-ex-tab]', el).forEach(b => b.onclick = () => { state.tab = b.dataset.exTab; render(); });

      const startBtn = qs('#exStart', el);
      if (startBtn) startBtn.onclick = startExam;
      const retryBtn = qs('#exRetry', el);
      if (retryBtn) retryBtn.onclick = startExam;

      const spkAgain = qs('#exSpeakAgain', el);
      if (spkAgain && state.result) spkAgain.onclick = () => safeSpeak(state.result.voiceScript, 'female');
      const spkStop = qs('#exSpeakStop', el);
      if (spkStop) spkStop.onclick = () => safeStopSpeak();

      qsa('[data-ex-jump]', el).forEach(b => b.onclick = () => {
        if (!state.active) return;
        state.active.idx = Number(b.dataset.exJump) || 0;
        render();
      });

      qsa('[data-ex-opt]', el).forEach(b => b.onclick = () => {
        if (!state.active) return;
        state.active.answers[state.active.idx] = Number(b.dataset.exOpt);
        safeBeep('click');
        render();
      });

      const ta = qs('#exSqlTa', el);
      if (ta && state.active) {
        ta.oninput = () => { state.active.answers[state.active.idx] = ta.value; };
        ta.onkeydown = e => {
          if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); qs('#exRunSql', el)?.click(); }
        };
      }

      const runBtn = qs('#exRunSql', el);
      if (runBtn && state.active) runBtn.onclick = () => {
        const q = state.active.qs[state.active.idx];
        const ev = evaluateExamSql(q, state.active.answers[state.active.idx] || '');
        state.active.sqlOuts[state.active.idx] = ev.outHtml;
        safeBeep(ev.ok ? 'ok' : 'click');
        render();
      };

      const prevBtn = qs('#exPrev', el);
      if (prevBtn && state.active) prevBtn.onclick = () => { state.active.idx = Math.max(0, state.active.idx - 1); render(); };
      const nextBtn = qs('#exNext', el);
      if (nextBtn && state.active) nextBtn.onclick = () => { state.active.idx = Math.min(state.active.qs.length - 1, state.active.idx + 1); render(); };
      const finBtn = qs('#exFinish', el);
      if (finBtn) finBtn.onclick = () => finishExam(false);

      // Sandbox handlers
      qsa('[data-ex-open]', el).forEach(b => b.onclick = () => safeLaunch(b.dataset.exOpen));
      qsa('[data-ex-load]', el).forEach(b => b.onclick = () => {
        const tpl = SANDBOX_TEMPLATES.find(x => x.id === b.dataset.exLoad);
        const eng = ensureEngine();
        if (!tpl || !eng) return safeToast('Mesin database belum siap.', true);
        try {
          resetUserSchema(eng);
          eng.run(tpl.sql);
          state.lastSandbox = tpl.name;
          safeSave();
          safeRefresh('erd', 'sql', 'pma', 'monitor', 'backup', 'herd');
          safeBeep('ok');
          safeToast(`Schema '${tpl.name}' (${tpl.tables.length} tabel) berhasil dimuat ke Engine!`);
          render();
        } catch (err) {
          safeBeep('err');
          safeToast('Gagal memuat schema: ' + err.message, true);
        }
      });
    };

    render();
  }

  /* =====================================================================
     5. DUEL QUERY SQL 60 DETIK (BOT RIVAL & FIREBASE MULTIPLAYER REALTIME)
     ===================================================================== */
  const DUEL_CHALLENGES = [
    {
      id: 'dl_top3',
      title: 'Top 3 Produk Termahal',
      level: 'Cepat',
      schemaHint: 'produk(id, nama, kategori, harga)',
      prompt: 'Tampilkan kolom `nama` dan `harga` dari 3 produk termahal pada tabel `produk`, diurutkan dari yang termahal.',
      setup: `CREATE TABLE produk(id INTEGER PRIMARY KEY, nama TEXT, kategori TEXT, harga INT);
INSERT INTO produk VALUES (1,'Keyboard', 'Aksesoris', 450000),(2,'Laptop Ultra','Komputer',14500000),(3,'Mouse','Aksesoris',180000),(4,'Monitor 4K','Display',5200000),(5,'SSD 1TB','Storage',1250000),(6,'Headset','Audio',650000);`,
      ordered: true,
      checkSql: 'SELECT nama, harga FROM produk ORDER BY harga DESC LIMIT 3;',
      solution: 'SELECT nama, harga FROM produk ORDER BY harga DESC LIMIT 3;'
    },
    {
      id: 'dl_kota_omzet',
      title: 'Omzet Penjualan per Kota',
      level: 'Menengah',
      schemaHint: 'pelanggan(id, nama, kota) | orders(id, pelanggan_id, total)',
      prompt: 'Tampilkan `kota` dan total omzet (`SUM(o.total)`) per kota dengan menggabungkan `pelanggan` dan `orders`.',
      setup: `CREATE TABLE pelanggan(id INTEGER PRIMARY KEY, nama TEXT, kota TEXT);
INSERT INTO pelanggan VALUES (1,'Andi','Jakarta'),(2,'Budi','Bandung'),(3,'Citra','Jakarta'),(4,'Dewi','Surabaya');
CREATE TABLE orders(id INTEGER PRIMARY KEY, pelanggan_id INT REFERENCES pelanggan(id), total INT);
INSERT INTO orders VALUES (1,1,500000),(2,2,300000),(3,3,700000),(4,4,450000),(5,2,200000);`,
      ordered: false,
      checkSql: 'SELECT p.kota, SUM(o.total) AS omzet FROM pelanggan p JOIN orders o ON o.pelanggan_id = p.id GROUP BY p.kota;',
      solution: 'SELECT p.kota, SUM(o.total) AS omzet FROM pelanggan p JOIN orders o ON o.pelanggan_id = p.id GROUP BY p.kota;'
    },
    {
      id: 'dl_above_avg',
      title: 'Karyawan di Atas Rata-Rata Gaji',
      level: 'Menengah',
      schemaHint: 'karyawan(id, nama, gaji)',
      prompt: 'Tampilkan `nama` dan `gaji` karyawan yang memiliki gaji di atas rata-rata seluruh karyawan (gunakan subquery `AVG(gaji)`).',
      setup: `CREATE TABLE karyawan(id INTEGER PRIMARY KEY, nama TEXT, gaji INT);
INSERT INTO karyawan VALUES (1,'Sari',6000000),(2,'Dimas',11000000),(3,'Rina',12500000),(4,'Joko',5500000),(5,'Tia',9000000);`,
      ordered: false,
      checkSql: 'SELECT nama, gaji FROM karyawan WHERE gaji > (SELECT AVG(gaji) FROM karyawan);',
      solution: 'SELECT nama, gaji FROM karyawan WHERE gaji > (SELECT AVG(gaji) FROM karyawan);'
    },
    {
      id: 'dl_loyal',
      title: 'Pelanggan Repeat Order (>= 2 Lunas)',
      level: 'Mahir',
      schemaHint: 'transaksi(id, pelanggan_id, status, nilai)',
      prompt: "Tampilkan `pelanggan_id` dan jumlah transaksi (`COUNT(*)`) untuk pelanggan dengan minimal 2 transaksi berstatus `'LUNAS'`.",
      setup: `CREATE TABLE transaksi(id INTEGER PRIMARY KEY, pelanggan_id INT, status TEXT, nilai INT);
INSERT INTO transaksi VALUES (1,10,'LUNAS',100000),(2,10,'LUNAS',150000),(3,20,'LUNAS',80000),(4,20,'BATAL',90000),(5,30,'LUNAS',200000),(6,30,'LUNAS',120000),(7,30,'LUNAS',180000);`,
      ordered: false,
      checkSql: "SELECT pelanggan_id, COUNT(*) AS jml FROM transaksi WHERE status='LUNAS' GROUP BY pelanggan_id HAVING COUNT(*) >= 2;",
      solution: "SELECT pelanggan_id, COUNT(*) AS jml FROM transaksi WHERE status='LUNAS' GROUP BY pelanggan_id HAVING COUNT(*) >= 2;"
    },
    {
      id: 'dl_unborrowed',
      title: 'Buku Belum Pernah Dipinjam',
      level: 'Menengah',
      schemaHint: 'buku(id, judul) | pinjaman(id, buku_id, peminjam)',
      prompt: 'Tampilkan `judul` dari tabel `buku` yang belum pernah muncul di tabel `pinjaman` (`NOT IN` atau `LEFT JOIN ... IS NULL`).',
      setup: `CREATE TABLE buku(id INTEGER PRIMARY KEY, judul TEXT);
INSERT INTO buku VALUES (1,'SQL Mastery'),(2,'Database Internals'),(3,'PostgreSQL Guide'),(4,'Data Modeling');
CREATE TABLE pinjaman(id INTEGER PRIMARY KEY, buku_id INT REFERENCES buku(id), peminjam TEXT);
INSERT INTO pinjaman VALUES (1,1,'Andi'),(2,3,'Sari');`,
      ordered: false,
      checkSql: 'SELECT judul FROM buku WHERE id NOT IN (SELECT buku_id FROM pinjaman);',
      solution: 'SELECT judul FROM buku WHERE id NOT IN (SELECT buku_id FROM pinjaman);'
    }
  ];

  const DUEL_BOTS = {
    junior: { id: 'junior', name: 'Andi Jr. (Bot Junior)', minSec: 42, maxSec: 52, desc: 'Kecepatan santai (42–52 detik)' },
    senior: { id: 'senior', name: 'Dimas Sr. (Bot Senior)', minSec: 30, maxSec: 40, desc: 'Kecepatan kompetitif (30–40 detik)' },
    architect: { id: 'architect', name: 'Prof. Rina (Bot Architect)', minSec: 23, maxSec: 30, desc: 'Super cepat (23–30 detik)' }
  };

  function genRoomCode() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let out = '';
    for (let i = 0; i < 6; i++) out += chars[Math.floor(Math.random() * chars.length)];
    return out;
  }

  function evaluateDuelSql(ch, sqlText) {
    const sql = String(sqlText || '').trim();
    if (!sql) return { ok: false, outHtml: '<div class="cr-mut">Tulis query SQL terlebih dahulu.</div>' };
    try {
      const eng = makeIsolatedEngine(ch.setup);
      eng.last = null;
      const out = eng.run(sql);
      const ref = makeIsolatedEngine(ch.setup);
      ref.run(ch.checkSql);
      const ok = compareResults(eng.last, ref.last, ch.ordered);
      return { ok, outHtml: out.map(renderResult).join('') };
    } catch (err) {
      return { ok: false, outHtml: `<div class="err"><i class="fa-solid fa-circle-xmark"></i> ${hEsc(err.message)}</div>` };
    }
  }

  function duel(el) {
    ensureCss();
    el.style.padding = '0';
    const state = el._dl ||= {
      botTier: 'junior',
      match: null, // { mode: 'bot'|'mp', challenge, leftSec, botTarget, botElapsed, botName, sqlDraft, sqlOut, timer, roomCode, roomRef, role, winner }
      waitingRoom: null, // { code, ref, challengeId }
      joinCode: '',
      lastOutcome: null
    };

    const cleanupMatch = () => {
      if (state.match?.timer) { clearInterval(state.match.timer); state.match.timer = null; }
      if (state.match?.roomRef) { try { state.match.roomRef.off(); } catch {} state.match.roomRef = null; }
      if (state.waitingRoom?.ref) { try { state.waitingRoom.ref.off(); } catch {} state.waitingRoom.ref = null; }
    };

    const awardDuelWin = opponentName => {
      const p = getP();
      if (p) {
        p.money = (p.money || 0) + 80000;
        p.xp = (p.xp || 0) + 80;
        p.duelWins = (p.duelWins || 0) + 1;
      }
      addDaneLog('Menang Duel SQL vs ' + opponentName, 80000);
      safeBeep('ok');
      safeSave();
      safePublishScore();
      safePhoneRender();
      safeRefresh('raie', 'board');
      safeToast(`Menang Duel SQL 60d! +Rp80.000 RAIE & +80 XP!`);
    };

    const endBotMatch = (playerWon, reason) => {
      if (!state.match) return;
      const m = state.match;
      const ch = m.challenge;
      const usedSec = 60 - m.leftSec;
      cleanupMatch();
      state.match = null;
      if (playerWon) awardDuelWin(m.botName);
      else safeBeep('err');
      state.lastOutcome = { won: playerWon, opponent: m.botName, reason, usedSec, solution: ch.solution, title: ch.title };
      render();
    };

    const startBotDuel = () => {
      cleanupMatch();
      state.waitingRoom = null;
      state.lastOutcome = null;
      const bot = DUEL_BOTS[state.botTier] || DUEL_BOTS.junior;
      const ch = DUEL_CHALLENGES[Math.floor(Math.random() * DUEL_CHALLENGES.length)];
      const botTarget = bot.minSec + Math.floor(Math.random() * (bot.maxSec - bot.minSec + 1));
      state.match = {
        mode: 'bot',
        challenge: ch,
        leftSec: 60,
        botTarget,
        botElapsed: 0,
        botName: bot.name,
        sqlDraft: '',
        sqlOut: '',
        timer: null
      };
      if (typeof setInterval === 'function') {
        state.match.timer = setInterval(() => {
          if (!state.match || !el.isConnected) return cleanupMatch();
          state.match.leftSec--;
          state.match.botElapsed++;
          const pct = Math.min(100, Math.round((state.match.botElapsed / state.match.botTarget) * 100));
          const clk = qs('#dlClock', el);
          if (clk) {
            clk.textContent = `${state.match.leftSec}d`;
            clk.classList.toggle('low', state.match.leftSec <= 15);
          }
          const bar = qs('#dlBotBar', el);
          if (bar) bar.style.width = pct + '%';
          const st = qs('#dlBotStat', el);
          if (st) st.textContent = pct < 30 ? 'Membaca skema...' : pct < 65 ? 'Menyusun query SQL...' : pct < 90 ? 'Menguji hasil...' : 'Hampir submit!';
          if (state.match.botElapsed >= state.match.botTarget) {
            endBotMatch(false, `${state.match.botName} menyelesaikan query lebih cepat (${state.match.botTarget} detik)!`);
          } else if (state.match.leftSec <= 0) {
            endBotMatch(false, 'Waktu 60 detik habis sebelum query valid dikirim.');
          }
        }, 1000);
      }
      safeBeep('notif');
      render();
    };

    const fbReady = () => Boolean(typeof Cloud !== 'undefined' && Cloud && Cloud.online && Cloud.db);
    const myUid = () => (typeof uid !== 'undefined' && uid) ? uid : ('lokal-' + (getP()?.name || 'dba'));

    const attachMpListener = (code, ref, role) => {
      ref.on('value', snap => {
        const data = snap.val();
        if (!data) return;
        if (data.status === 'playing' && (!state.match || state.match.roomCode !== code)) {
          state.waitingRoom = null;
          const ch = DUEL_CHALLENGES.find(x => x.id === data.challengeId) || DUEL_CHALLENGES[0];
          const oppName = role === 'host' ? (data.guestName || 'Lawan') : (data.hostName || 'Host');
          const elapsed = Math.floor((Date.now() - (data.startedAt || Date.now())) / 1000);
          state.match = {
            mode: 'mp',
            roomCode: code,
            roomRef: ref,
            role,
            challenge: ch,
            leftSec: Math.max(1, 60 - elapsed),
            botName: oppName,
            sqlDraft: '',
            sqlOut: '',
            timer: null
          };
          if (typeof setInterval === 'function') {
            state.match.timer = setInterval(() => {
              if (!state.match || !el.isConnected) return cleanupMatch();
              state.match.leftSec--;
              const clk = qs('#dlClock', el);
              if (clk) { clk.textContent = `${state.match.leftSec}d`; clk.classList.toggle('low', state.match.leftSec <= 15); }
              if (state.match.leftSec <= 0) {
                const chDone = state.match.challenge;
                const opp = state.match.botName;
                cleanupMatch();
                state.match = null;
                state.lastOutcome = { won: false, opponent: opp, reason: 'Waktu 60 detik habis (seri/timeout).', usedSec: 60, solution: chDone.solution, title: chDone.title };
                safeBeep('err');
                render();
              }
            }, 1000);
          }
          safeBeep('ok');
          render();
        } else if (data.status === 'finished' && state.match && state.match.roomCode === code) {
          const iWon = data.winnerUid === myUid();
          const chDone = state.match.challenge;
          const opp = state.match.botName;
          const usedSec = 60 - state.match.leftSec;
          cleanupMatch();
          state.match = null;
          if (iWon) awardDuelWin(opp);
          else safeBeep('err');
          state.lastOutcome = {
            won: iWon,
            opponent: opp,
            reason: iWon ? `Kamu lebih cepat daripada ${opp}!` : `${data.winnerName || opp} menyelesaikan query lebih dulu!`,
            usedSec,
            solution: chDone.solution,
            title: chDone.title
          };
          render();
        }
      });
    };

    const render = () => {
      const p = getP();
      const wins = p ? (p.duelWins || 0) : 0;
      const online = fbReady();

      let content = '';

      if (state.lastOutcome && !state.match) {
        const o = state.lastOutcome;
        content += `<div class="cr-card ${o.won ? 'ok' : 'bad'}">
          <div class="cr-between" style="margin-bottom:5px">
            <div>
              <span class="cr-badge ${o.won ? 'ok' : 'bad'}"><i class="fa-solid ${o.won ? 'fa-trophy' : 'fa-flag'}"></i> ${o.won ? 'KEMENANGAN DUEL' : 'KALAH DUEL'}</span>
              <h4 style="margin:5px 0 2px">${hEsc(o.title)} vs ${hEsc(o.opponent)}</h4>
              <div class="cr-mut">${hEsc(o.reason)}</div>
            </div>
            <button class="cr-btn pri sm" id="dlRematch"><i class="fa-solid fa-rotate-right"></i> Main Lagi</button>
          </div>
          ${o.won ? '<div class="cr-row" style="margin:6px 0"><span class="cr-badge ok"><i class="fa-solid fa-wallet"></i> +Rp80.000 RAIE</span><span class="cr-badge acc"><i class="fa-solid fa-star"></i> +80 XP</span><span class="cr-badge warn"><i class="fa-solid fa-trophy"></i> +1 Trofi Duel</span></div>' : ''}
          <div class="cr-mut" style="margin-top:6px">Referensi solusi cepat:</div>
          <pre style="font-size:11.5px;margin:4px 0 0">${hEsc(o.solution)}</pre>
        </div>`;
      }

      if (state.match) {
        const m = state.match;
        const ch = m.challenge;
        const botPct = m.mode === 'bot' ? Math.min(100, Math.round((m.botElapsed / m.botTarget) * 100)) : 50;
        content += `
          <div class="dl-vs">
            <div>
              <b style="color:var(--acc2)"><i class="fa-solid fa-user-astronaut"></i> ${hEsc(p ? p.name : 'Kamu')}</b>
              <div class="cr-mut">Mode: ${m.mode === 'mp' ? `Realtime Room ${m.roomCode}` : 'Vs Bot Rival'}</div>
            </div>
            <div class="dl-clock ${m.leftSec <= 15 ? 'low' : ''}" id="dlClock">${m.leftSec}d</div>
            <div style="text-align:right">
              <b style="color:var(--warn)"><i class="fa-solid ${m.mode === 'mp' ? 'fa-user' : 'fa-robot'}"></i> ${hEsc(m.botName)}</b>
              ${m.mode === 'bot' ? `<div class="cr-prog bad" style="margin-top:5px"><i id="dlBotBar" style="width:${botPct}%"></i></div>
              <div class="cr-mut" id="dlBotStat" style="font-size:11px;margin-top:2px">Menyusun query SQL...</div>` : '<div class="cr-mut">Sedang mengetik secara realtime...</div>'}
            </div>
          </div>

          <div class="cr-card hi">
            <div class="cr-between" style="margin-bottom:5px">
              <b><i class="fa-solid fa-bolt" style="color:var(--warn)"></i> ${hEsc(ch.title)}</b>
              <span class="cr-badge acc">${hEsc(ch.level)}</span>
            </div>
            <div style="font-size:13px;margin-bottom:7px">${hEsc(ch.prompt).replace(/`([^`]+)`/g, '<code>$1</code>')}</div>
            <div class="cr-mut"><i class="fa-solid fa-table"></i> Skema: <code>${hEsc(ch.schemaHint)}</code></div>
          </div>

          <div class="cr-card">
            <textarea class="cr-sql" id="dlSqlTa" spellcheck="false" placeholder="Tulis SELECT jawaban duel di sini (Ctrl+Enter untuk uji)...">${hEsc(m.sqlDraft)}</textarea>
            <div class="cr-row" style="margin-top:8px">
              <button class="cr-btn pri" id="dlTestSql"><i class="fa-solid fa-play"></i> Uji Output</button>
              <button class="cr-btn ok" id="dlSubmitSql"><i class="fa-solid fa-bolt"></i> Kirim Jawaban Duel</button>
              <button class="cr-btn sm bad" id="dlGiveUp" style="margin-left:auto"><i class="fa-solid fa-flag"></i> Menyerah</button>
            </div>
            <div style="margin-top:8px">${m.sqlOut}</div>
          </div>`;
      } else if (state.waitingRoom) {
        content += `<div class="cr-card hi" style="text-align:center;padding:18px">
          <span class="cr-badge acc"><i class="fa-solid fa-satellite-dish"></i> MENUNGGU LAWAN REALTIME</span>
          <h4 style="margin:8px 0 4px">Bagikan Kode Room Ini ke Temanmu</h4>
          <div class="dl-code-box" style="max-width:240px;margin:10px auto">${hEsc(state.waitingRoom.code)}</div>
          <div class="cr-mut" style="margin-bottom:12px">Duel 60 detik otomatis dimulai begitu lawan masuk memakai kode di atas.</div>
          <div class="cr-row" style="justify-content:center">
            <button class="cr-btn pri" id="dlCopyCode"><i class="fa-solid fa-copy"></i> Salin Kode</button>
            <button class="cr-btn bad" id="dlCancelRoom"><i class="fa-solid fa-xmark"></i> Batalkan Room</button>
          </div>
        </div>`;
      } else {
        content += `
          <div class="cr-card hi">
            <div class="cr-between" style="margin-bottom:8px">
              <b><i class="fa-solid fa-robot" style="color:var(--acc2)"></i> Duel Instan vs Bot Rival DBA</b>
              <span class="cr-badge ok">Hadiah: +Rp80.000 &amp; +80 XP</span>
            </div>
            <div class="cr-grid" style="margin-bottom:10px">
              ${Object.values(DUEL_BOTS).map(b => `<button class="cr-card ${state.botTier === b.id ? 'hi' : ''}" data-dl-bot="${b.id}" style="margin:0;text-align:left;flex-direction:column;align-items:flex-start;gap:3px;width:100%">
                <b><i class="fa-solid fa-microchip" style="color:${state.botTier === b.id ? 'var(--acc2)' : 'var(--mut)'}"></i> ${hEsc(b.name)}</b>
                <span class="cr-mut">${hEsc(b.desc)}</span>
              </button>`).join('')}
            </div>
            <button class="cr-btn pri" id="dlStartBot" style="width:100%"><i class="fa-solid fa-bolt"></i> Mulai Duel 60 Detik Sekarang!</button>
          </div>

          <div class="cr-card">
            <div class="cr-between" style="margin-bottom:8px">
              <b><i class="fa-solid fa-users" style="color:var(--ok)"></i> Duel Multiplayer Realtime (Firebase)</b>
              <span class="cr-badge ${online ? 'ok' : 'warn'}"><i class="fa-solid ${online ? 'fa-wifi' : 'fa-plug-circle-xmark'}"></i> ${online ? 'Firebase Online' : 'Mode Lokal'}</span>
            </div>
            ${online ? `
              <p class="cr-mut" style="margin:0 0 10px">Adu cepat query SQL 60 detik melawan pemain lain secara realtime! Kedua pemain mendapat tantangan identik.</p>
              <div class="cr-row">
                <button class="cr-btn ok" id="dlCreateRoom"><i class="fa-solid fa-plus"></i> Buat Room (Kode 6 Karakter)</button>
                <div class="cr-row" style="flex:1;min-width:190px;flex-wrap:nowrap">
                  <input id="dlJoinIn" maxlength="6" placeholder="Kode Room (mis. AB12CD)" value="${hEsc(state.joinCode)}" style="text-transform:uppercase;font-family:ui-monospace,Consolas,monospace;font-weight:700">
                  <button class="cr-btn pri" id="dlJoinBtn"><i class="fa-solid fa-right-to-bracket"></i> Gabung</button>
                </div>
              </div>
            ` : `
              <div class="cr-card warn" style="margin:0">
                <i class="fa-solid fa-circle-info"></i> <b>Mode Lokal: mainkan Duel vs Bot Rival!</b>
                <div class="cr-mut" style="margin-top:3px">Firebase sedang offline atau tidak tersedia. Semua fitur Duel vs Bot Junior, Senior, dan Architect tetap berjalan penuh secara lokal.</div>
              </div>
            `}
          </div>`;
      }

      el.innerHTML = `<div class="dl-app">
        <div class="cr-head">
          <div class="cr-ic warn"><i class="fa-solid fa-bolt"></i></div>
          <div class="cr-htitle">
            <h3>Duel Query SQL 60 Detik</h3>
            <small>Adu cepat menulis query SQL akurat melawan Bot Rival atau teman secara realtime</small>
          </div>
          <span class="cr-badge warn"><i class="fa-solid fa-trophy"></i> ${wins} Menang</span>
        </div>
        <div class="cr-scroll">${content}</div>
      </div>`;

      qsa('[data-dl-bot]', el).forEach(b => b.onclick = () => { state.botTier = b.dataset.dlBot; render(); });
      const startBtn = qs('#dlStartBot', el);
      if (startBtn) startBtn.onclick = startBotDuel;
      const rematchBtn = qs('#dlRematch', el);
      if (rematchBtn) rematchBtn.onclick = startBotDuel;

      const ta = qs('#dlSqlTa', el);
      if (ta && state.match) {
        ta.oninput = () => { state.match.sqlDraft = ta.value; };
        ta.onkeydown = e => {
          if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); qs('#dlTestSql', el)?.click(); }
        };
      }

      const testBtn = qs('#dlTestSql', el);
      if (testBtn && state.match) testBtn.onclick = () => {
        const ev = evaluateDuelSql(state.match.challenge, state.match.sqlDraft);
        state.match.sqlOut = (ev.ok ? '<div class="cr-badge ok" style="margin-bottom:6px"><i class="fa-solid fa-check"></i> Output cocok! Klik Kirim Jawaban Duel!</div>' : '') + ev.outHtml;
        safeBeep(ev.ok ? 'ok' : 'click');
        render();
      };

      const subBtn = qs('#dlSubmitSql', el);
      if (subBtn && state.match) subBtn.onclick = () => {
        const m = state.match;
        const ev = evaluateDuelSql(m.challenge, m.sqlDraft);
        if (!ev.ok) {
          m.sqlOut = `<div class="cr-card bad" style="margin-bottom:6px"><i class="fa-solid fa-xmark"></i> Hasil query belum cocok dengan target duel. Cek kolom, filter, dan urutannya!</div>` + ev.outHtml;
          safeBeep('err');
          render();
          return;
        }
        if (m.mode === 'bot') {
          endBotMatch(true, `Query tepat dalam ${60 - m.leftSec} detik — mengalahkan ${m.botName}!`);
        } else if (m.roomRef) {
          m.roomRef.transaction(cur => {
            if (!cur || cur.status === 'finished') return;
            cur.status = 'finished';
            cur.winnerUid = myUid();
            cur.winnerName = (getP()?.name || 'DBA');
            cur.finishedAt = Date.now();
            return cur;
          }).catch(() => safeToast('Gagal mengirim hasil duel ke server.', true));
        }
      };

      const giveBtn = qs('#dlGiveUp', el);
      if (giveBtn && state.match) giveBtn.onclick = () => {
        if (state.match.mode === 'bot') endBotMatch(false, 'Kamu menyerah dalam duel.');
        else { cleanupMatch(); state.match = null; render(); }
      };

      // Firebase Multiplayer actions
      const createRoom = qs('#dlCreateRoom', el);
      if (createRoom && online) createRoom.onclick = async () => {
        try {
          cleanupMatch();
          const code = genRoomCode();
          const ch = DUEL_CHALLENGES[Math.floor(Math.random() * DUEL_CHALLENGES.length)];
          const ref = Cloud.db.ref('dbsim/duels/' + code);
          await ref.set({
            hostUid: myUid(),
            hostName: getP()?.name || 'DBA Host',
            guestUid: null,
            guestName: null,
            challengeId: ch.id,
            status: 'waiting',
            startedAt: null,
            winnerUid: null,
            winnerName: null,
            createdAt: Date.now()
          });
          state.waitingRoom = { code, ref, challengeId: ch.id };
          state.lastOutcome = null;
          attachMpListener(code, ref, 'host');
          safeBeep('ok');
          render();
        } catch (err) {
          safeToast('Gagal membuat room duel: ' + err.message, true);
        }
      };

      const joinIn = qs('#dlJoinIn', el);
      if (joinIn) joinIn.oninput = () => { state.joinCode = joinIn.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); };

      const joinBtn = qs('#dlJoinBtn', el);
      if (joinBtn && online) joinBtn.onclick = async () => {
        const code = (state.joinCode || '').trim().toUpperCase();
        if (code.length !== 6) return safeToast('Masukkan kode room 6 karakter.', true);
        try {
          cleanupMatch();
          const ref = Cloud.db.ref('dbsim/duels/' + code);
          const snap = await ref.once('value');
          const data = snap.val();
          if (!data) return safeToast(`Room '${code}' tidak ditemukan.`, true);
          if (data.status !== 'waiting') return safeToast(`Room '${code}' sudah dimulai atau selesai.`, true);
          await ref.update({
            guestUid: myUid(),
            guestName: getP()?.name || 'DBA Guest',
            status: 'playing',
            startedAt: Date.now()
          });
          state.lastOutcome = null;
          attachMpListener(code, ref, 'guest');
        } catch (err) {
          safeToast('Gagal masuk room: ' + err.message, true);
        }
      };

      const copyCodeBtn = qs('#dlCopyCode', el);
      if (copyCodeBtn && state.waitingRoom) copyCodeBtn.onclick = () => copyText(state.waitingRoom.code, 'Kode Room');

      const cancelRoomBtn = qs('#dlCancelRoom', el);
      if (cancelRoomBtn && state.waitingRoom) cancelRoomBtn.onclick = () => {
        try { state.waitingRoom.ref.remove(); } catch {}
        cleanupMatch();
        state.waitingRoom = null;
        render();
      };
    };

    render();
  }

  /* =====================================================================
     6. VISUAL ER DESIGNER + LIVE DIAGRAM (CAREER_APPS.erd -> overrides RENDER.erd)
     ===================================================================== */
  const erdPositions = {};
  const NODE_W = 214;

  function sanitizeIdent(s) {
    return String(s || '').trim().replace(/[^A-Za-z0-9_]/g, '_').replace(/^(\d)/, '_$1');
  }

  function buildAllDdl(eng) {
    if (!eng) return '';
    try {
      return eng.q("SELECT sql FROM sqlite_master WHERE type='table' AND sql IS NOT NULL AND substr(name,1,1)<>'_' AND name NOT LIKE 'sqlite_%' ORDER BY name")
        .values.map(r => r[0] + ';').join('\n\n');
    } catch { return ''; }
  }

  function buildFkSql(eng, draft) {
    const child = sanitizeIdent(draft.childTable);
    const parent = sanitizeIdent(draft.parentTable);
    const parentCol = sanitizeIdent(draft.parentCol || 'id');
    const colName = sanitizeIdent(draft.mode === 'new' ? draft.newCol : draft.childCol);
    if (!child || !parent || !colName || !parentCol) return { display: '', execSql: '' };

    if (draft.mode === 'new') {
      const stmt = `ALTER TABLE ${qIdent(child)} ADD COLUMN ${qIdent(colName)} INTEGER REFERENCES ${qIdent(parent)}(${qIdent(parentCol)});`;
      return { display: stmt, execSql: stmt };
    }

    // Mode existing column: standard ALTER SQL display + SQLite safe table-rebuild migration
    const colsInfo = eng ? eng.q('SELECT name, type, "notnull", dflt_value, pk FROM pragma_table_info(?)', [child]).values : [];
    const fksInfo = eng ? eng.q('SELECT "from", "table", "to" FROM pragma_foreign_key_list(?)', [child]).values : [];
    const colDefs = colsInfo.map(([nm, tp, nn, dv, pk]) => {
      let s = `${qIdent(nm)} ${tp || 'TEXT'}`;
      if (pk) s += ' PRIMARY KEY';
      if (nn) s += ' NOT NULL';
      if (dv !== null && dv !== undefined) s += ` DEFAULT ${dv}`;
      return s;
    });
    const allFks = [...fksInfo.map(f => ({ from: f[0], table: f[1], to: f[2] || 'id' }))];
    if (!allFks.some(f => f.from === colName && f.table === parent)) {
      allFks.push({ from: colName, table: parent, to: parentCol });
    }
    const fkDefs = allFks.map(f => `FOREIGN KEY(${qIdent(f.from)}) REFERENCES ${qIdent(f.table)}(${qIdent(f.to)})`);
    const colList = colsInfo.map(c => qIdent(c[0])).join(', ');
    const tmpName = `__erd_tmp_${child}`;
    const execSql = [
      'PRAGMA foreign_keys=OFF;',
      `DROP TABLE IF EXISTS ${qIdent(tmpName)};`,
      `CREATE TABLE ${qIdent(tmpName)}(\n  ${[...colDefs, ...fkDefs].join(',\n  ')}\n);`,
      `INSERT INTO ${qIdent(tmpName)}(${colList}) SELECT ${colList} FROM ${qIdent(child)};`,
      `DROP TABLE ${qIdent(child)};`,
      `ALTER TABLE ${qIdent(tmpName)} RENAME TO ${qIdent(child)};`,
      'PRAGMA foreign_keys=ON;'
    ].join('\n');
    const display = `-- SQL Standar:\n-- ALTER TABLE ${child} ADD CONSTRAINT fk_${child}_${parent} FOREIGN KEY (${colName}) REFERENCES ${parent}(${parentCol});\n\n-- Migrasi SQLite Langsung (Aman Menjaga Data):\n${execSql}`;
    return { display, execSql };
  }

  function erd(el) {
    ensureCss();
    el.style.padding = '0';
    const state = el._erd ||= {
      drawer: null, // null | 'newTable' | 'newFk'
      newTblName: 'kategori_baru',
      newCols: [
        { name: 'id', type: 'INTEGER', pk: true, nn: true },
        { name: 'nama', type: 'TEXT', pk: false, nn: true }
      ],
      fkDraft: { childTable: '', mode: 'new', childCol: '', newCol: '', parentTable: '', parentCol: 'id' },
      previewFk: null
    };

    const readSchema = eng => {
      if (!eng) return [];
      const tbls = listUserTables(eng);
      return tbls.map(name => {
        const cols = eng.q('SELECT name, type, "notnull", pk FROM pragma_table_info(?)', [name]).values;
        const fks = eng.q('SELECT "from", "table", "to" FROM pragma_foreign_key_list(?)', [name]).values;
        let count = 0;
        try { count = Number(eng.one(`SELECT COUNT(*) FROM ${qIdent(name)}`)) || 0; } catch {}
        return { name, cols, fks, count };
      });
    };

    const autoLayout = (tables, forceReset = false) => {
      const vw = (typeof window !== 'undefined' && window.innerWidth) ? window.innerWidth : 900;
      const perRow = vw <= 480 ? 1 : (vw <= 780 ? 2 : 3);
      const colYs = Array(perRow).fill(18);
      tables.forEach((t, i) => {
        if (!forceReset && erdPositions[t.name]) return;
        const colIdx = i % perRow;
        erdPositions[t.name] = { x: 18 + colIdx * (NODE_W + 46), y: colYs[colIdx] };
        colYs[colIdx] += 54 + Math.max(1, t.cols.length) * 24 + 28;
      });
    };

    const buildSvgPaths = (tables, previewFk) => {
      const byName = Object.fromEntries(tables.map(t => [t.name, t]));
      let paths = `<defs>
        <marker id="erdArrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0 1 L9 5 L0 9 z" fill="#fbbf24"/>
        </marker>
        <marker id="erdArrowDraft" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0 1 L9 5 L0 9 z" fill="#38bdf8"/>
        </marker>
      </defs>`;

      const drawEdge = (childTbl, childCol, parentTbl, parentCol, isDraft = false) => {
        const cPos = erdPositions[childTbl.name];
        const pPos = erdPositions[parentTbl.name];
        if (!cPos || !pPos) return;
        const cIdx = Math.max(0, childTbl.cols.findIndex(c => c[0] === childCol));
        const pIdx = Math.max(0, parentTbl.cols.findIndex(c => c[0] === parentCol));
        const y1 = cPos.y + 42 + cIdx * 24;
        const y2 = pPos.y + 42 + pIdx * 24;
        const sameCol = Math.abs(cPos.x - pPos.x) < 40;
        let x1, x2, cx1, cx2;
        if (sameCol) {
          x1 = cPos.x + NODE_W;
          x2 = pPos.x + NODE_W;
          cx1 = x1 + 48;
          cx2 = x2 + 48;
        } else if (pPos.x < cPos.x) {
          x1 = cPos.x;
          x2 = pPos.x + NODE_W;
          const mid = (x1 + x2) / 2;
          cx1 = mid; cx2 = mid;
        } else {
          x1 = cPos.x + NODE_W;
          x2 = pPos.x;
          const mid = (x1 + x2) / 2;
          cx1 = mid; cx2 = mid;
        }
        const stroke = isDraft ? '#38bdf8' : '#fbbf24';
        const dash = isDraft ? ' stroke-dasharray="6 4"' : '';
        const marker = isDraft ? 'url(#erdArrowDraft)' : 'url(#erdArrow)';
        paths += `<path d="M${x1} ${y1} C${cx1} ${y1}, ${cx2} ${y2}, ${x2} ${y2}" fill="none" stroke="${stroke}" stroke-width="2.2"${dash} marker-end="${marker}" opacity="0.92"/>`;
        paths += `<circle cx="${x1}" cy="${y1}" r="3.5" fill="${stroke}"/>`;
      };

      tables.forEach(t => {
        t.fks.forEach(([fromCol, refTbl, toCol]) => {
          const parent = byName[refTbl];
          if (parent) drawEdge(t, fromCol, parent, toCol || 'id', false);
        });
      });

      if (previewFk && byName[previewFk.childTable] && byName[previewFk.parentTable]) {
        drawEdge(
          byName[previewFk.childTable],
          previewFk.mode === 'existing' ? previewFk.childCol : (byName[previewFk.childTable].cols[0]?.[0] || ''),
          byName[previewFk.parentTable],
          previewFk.parentCol || 'id',
          true
        );
      }

      return paths;
    };

    const render = () => {
      const eng = ensureEngine();
      const tables = readSchema(eng);
      autoLayout(tables, false);

      // Sync FK draft defaults
      if (tables.length >= 1) {
        if (!tables.some(t => t.name === state.fkDraft.childTable)) state.fkDraft.childTable = tables[0].name;
        if (!tables.some(t => t.name === state.fkDraft.parentTable)) state.fkDraft.parentTable = (tables[1] || tables[0]).name;
        const cTbl = tables.find(t => t.name === state.fkDraft.childTable);
        const pTbl = tables.find(t => t.name === state.fkDraft.parentTable);
        if (cTbl && !cTbl.cols.some(c => c[0] === state.fkDraft.childCol)) state.fkDraft.childCol = cTbl.cols[0]?.[0] || '';
        if (pTbl && !pTbl.cols.some(c => c[0] === state.fkDraft.parentCol)) {
          const pkCol = pTbl.cols.find(c => c[3]) || pTbl.cols[0];
          state.fkDraft.parentCol = pkCol ? pkCol[0] : 'id';
        }
        if (!state.fkDraft.newCol && pTbl) state.fkDraft.newCol = `${pTbl.name}_id`;
      }

      let maxX = 460, maxY = 340;
      tables.forEach(t => {
        const pos = erdPositions[t.name] || { x: 18, y: 18 };
        maxX = Math.max(maxX, pos.x + NODE_W + 70);
        maxY = Math.max(maxY, pos.y + 52 + Math.max(1, t.cols.length) * 24 + 50);
      });

      const fkCount = tables.reduce((s, t) => s + t.fks.length, 0);

      let drawerHtml = '';
      if (state.drawer === 'newTable') {
        const cleanName = sanitizeIdent(state.newTblName || 'tabel_baru');
        const colSqls = state.newCols.filter(c => sanitizeIdent(c.name)).map(c => {
          let line = `  ${qIdent(sanitizeIdent(c.name))} ${c.type}`;
          if (c.pk) line += ' PRIMARY KEY';
          if (c.nn && !c.pk) line += ' NOT NULL';
          return line;
        });
        const ddlPreview = `CREATE TABLE ${qIdent(cleanName)} (\n${colSqls.join(',\n')}\n);`;
        drawerHtml = `<div class="erd-drawer">
          <div class="cr-between" style="margin-bottom:8px">
            <b><i class="fa-solid fa-table"></i> Buat Tabel Baru (Visual Builder)</b>
            <button class="cr-btn sm" id="erdCloseDrawer"><i class="fa-solid fa-xmark"></i> Tutup</button>
          </div>
          <div class="cr-row" style="margin-bottom:8px">
            <label style="flex:1;min-width:160px;font-size:12px">Nama Tabel
              <input id="erdTblName" value="${hEsc(state.newTblName)}" placeholder="nama_tabel" style="margin-top:3px">
            </label>
          </div>
          ${state.newCols.map((c, idx) => `<div class="erd-col-row">
            <input data-ecol-name="${idx}" value="${hEsc(c.name)}" placeholder="nama_kolom">
            <select data-ecol-type="${idx}">
              ${['INTEGER', 'TEXT', 'REAL', 'NUMERIC', 'BLOB'].map(tp => `<option value="${tp}" ${c.type === tp ? 'selected' : ''}>${tp}</option>`).join('')}
            </select>
            <label class="cr-row" style="gap:4px;font-size:11.5px;white-space:nowrap"><input type="checkbox" data-ecol-pk="${idx}" ${c.pk ? 'checked' : ''} style="width:auto"> PK</label>
            <label class="cr-row" style="gap:4px;font-size:11.5px;white-space:nowrap"><input type="checkbox" data-ecol-nn="${idx}" ${c.nn ? 'checked' : ''} style="width:auto"> NN</label>
            <button class="cr-btn sm bad" data-ecol-del="${idx}" ${state.newCols.length <= 1 ? 'disabled' : ''}><i class="fa-solid fa-trash"></i></button>
          </div>`).join('')}
          <div class="cr-row" style="margin:6px 0">
            <button class="cr-btn sm" id="erdAddCol"><i class="fa-solid fa-plus"></i> Tambah Kolom</button>
          </div>
          <pre style="font-size:11.5px;margin:6px 0">${hEsc(ddlPreview)}</pre>
          <div class="cr-row">
            <button class="cr-btn ok sm" id="erdApplyTbl"><i class="fa-solid fa-check"></i> Terapkan SQL ke Database</button>
            <button class="cr-btn sm" id="erdCopyTblSql"><i class="fa-solid fa-copy"></i> Salin DDL SQL</button>
          </div>
        </div>`;
      } else if (state.drawer === 'newFk') {
        const cTbl = tables.find(t => t.name === state.fkDraft.childTable);
        const pTbl = tables.find(t => t.name === state.fkDraft.parentTable);
        const fkSql = buildFkSql(eng, state.fkDraft);
        drawerHtml = `<div class="erd-drawer">
          <div class="cr-between" style="margin-bottom:8px">
            <b><i class="fa-solid fa-link"></i> Hubungkan Relasi Foreign Key</b>
            <button class="cr-btn sm" id="erdCloseDrawer"><i class="fa-solid fa-xmark"></i> Tutup</button>
          </div>
          ${tables.length < 1 ? '<div class="cr-mut">Buat minimal 1 tabel terlebih dahulu.</div>' : `
          <div class="cr-grid" style="margin-bottom:8px">
            <label style="font-size:12px">Tabel Anak (Child)
              <select id="erdFkChild" style="margin-top:3px">${tables.map(t => `<option value="${hEsc(t.name)}" ${t.name === state.fkDraft.childTable ? 'selected' : ''}>${hEsc(t.name)}</option>`).join('')}</select>
            </label>
            <label style="font-size:12px">Tabel Induk (Parent)
              <select id="erdFkParent" style="margin-top:3px">${tables.map(t => `<option value="${hEsc(t.name)}" ${t.name === state.fkDraft.parentTable ? 'selected' : ''}>${hEsc(t.name)}</option>`).join('')}</select>
            </label>
          </div>
          <div class="cr-grid" style="margin-bottom:8px">
            <label style="font-size:12px">Mode Kolom FK
              <select id="erdFkMode" style="margin-top:3px">
                <option value="new" ${state.fkDraft.mode === 'new' ? 'selected' : ''}>Tambah Kolom FK Baru (ALTER TABLE)</option>
                <option value="existing" ${state.fkDraft.mode === 'existing' ? 'selected' : ''}>Pakai Kolom yang Sudah Ada</option>
              </select>
            </label>
            ${state.fkDraft.mode === 'new'
              ? `<label style="font-size:12px">Nama Kolom FK Baru<input id="erdFkNewCol" value="${hEsc(state.fkDraft.newCol)}" placeholder="parent_id" style="margin-top:3px"></label>`
              : `<label style="font-size:12px">Kolom di ${hEsc(state.fkDraft.childTable)}<select id="erdFkChildCol" style="margin-top:3px">${(cTbl?.cols || []).map(c => `<option value="${hEsc(c[0])}" ${c[0] === state.fkDraft.childCol ? 'selected' : ''}>${hEsc(c[0])}</option>`).join('')}</select></label>`}
            <label style="font-size:12px">Kolom Referensi di ${hEsc(state.fkDraft.parentTable)}
              <select id="erdFkParentCol" style="margin-top:3px">${(pTbl?.cols || []).map(c => `<option value="${hEsc(c[0])}" ${c[0] === state.fkDraft.parentCol ? 'selected' : ''}>${hEsc(c[0])}${c[3] ? ' (PK)' : ''}</option>`).join('')}</select>
            </label>
          </div>
          <pre style="font-size:11px;margin:6px 0;max-height:110px">${hEsc(fkSql.display)}</pre>
          <div class="cr-row">
            <button class="cr-btn pri sm" id="erdPreviewFk"><i class="fa-solid fa-eye"></i> Pratinjau Panah Relasi</button>
            <button class="cr-btn ok sm" id="erdApplyFk"><i class="fa-solid fa-check"></i> Terapkan SQL ke Database</button>
            <button class="cr-btn sm" id="erdCopyFkSql"><i class="fa-solid fa-copy"></i> Salin DDL SQL</button>
          </div>`}
        </div>`;
      }

      el.innerHTML = `<div class="erd-app">
        <div class="erd-toolbar">
          <button class="cr-btn pri sm" id="erdBtnNewTbl"><i class="fa-solid fa-plus"></i> Tambah Tabel Baru</button>
          <button class="cr-btn warn sm" id="erdBtnNewFk" ${tables.length < 1 ? 'disabled' : ''}><i class="fa-solid fa-link"></i> Hubungkan Relasi (FK)</button>
          <button class="cr-btn sm" id="erdBtnAuto"><i class="fa-solid fa-wand-magic-sparkles"></i> Auto-Susun</button>
          <button class="cr-btn sm" id="erdBtnCopyAll"><i class="fa-solid fa-copy"></i> Salin DDL</button>
          <button class="cr-btn sm" id="erdBtnRefresh"><i class="fa-solid fa-rotate"></i></button>
          <span class="cr-badge acc" style="margin-left:auto"><i class="fa-solid fa-table"></i> ${tables.length} Tabel · ${fkCount} Relasi FK</span>
        </div>
        ${drawerHtml}
        <div class="erd-stage" id="erdStage">
          ${tables.length ? `
            <div class="erd-canvas" id="erdCanvas" style="width:${maxX}px;height:${maxY}px">
              <svg class="erd-svg" id="erdSvg" width="${maxX}" height="${maxY}" viewBox="0 0 ${maxX} ${maxY}">
                ${buildSvgPaths(tables, state.previewFk)}
              </svg>
              ${tables.map(t => {
                const pos = erdPositions[t.name] || { x: 18, y: 18 };
                const fkCols = new Set(t.fks.map(f => f[0]));
                return `<div class="erd-node" data-erd-tbl="${hEsc(t.name)}" style="left:${pos.x}px;top:${pos.y}px">
                  <div class="erd-node-hd" data-erd-drag="${hEsc(t.name)}" title="Seret untuk memindahkan tabel">
                    <b><i class="fa-solid fa-table"></i> ${hEsc(t.name)}</b>
                    <span class="erd-node-cnt">${t.count} rows</span>
                  </div>
                  <div class="erd-cols">
                    ${t.cols.map(([cn, ct, nn, pk]) => {
                      const isFk = fkCols.has(cn);
                      const icHtml = pk
                        ? '<i class="fa-solid fa-key erd-pk-ic" title="Primary Key"></i>'
                        : isFk
                          ? '<i class="fa-solid fa-link erd-fk-ic" title="Foreign Key"></i>'
                          : '<i class="fa-solid fa-circle erd-dot-ic"></i>';
                      return `<div class="erd-col">${icHtml}<span class="cname">${hEsc(cn)}</span><span class="ctype">${hEsc(ct || 'ANY')}${nn ? ' *' : ''}</span></div>`;
                    }).join('')}
                  </div>
                </div>`;
              }).join('')}
            </div>
          ` : `<div style="padding:36px 16px;text-align:center;color:var(--mut)">
            <i class="fa-solid fa-diagram-project" style="font-size:32px;color:var(--acc2);display:block;margin-bottom:8px"></i>
            <b>Belum ada tabel di database saat ini.</b>
            <div style="margin-top:6px">Klik <b>Tambah Tabel Baru</b> di atas atau muat skema siap pakai dari <b>Ujian &amp; Sandbox</b>.</div>
          </div>`}
        </div>
        <div class="erd-legend">
          <span><i class="fa-solid fa-hand-pointer" style="color:var(--acc2)"></i> Seret header tabel untuk atur posisi</span>
          <span><i class="fa-solid fa-key" style="color:#fbbf24"></i> Primary Key</span>
          <span><i class="fa-solid fa-link" style="color:#38bdf8"></i> Foreign Key</span>
          <span><span style="display:inline-block;width:16px;height:2px;background:#fbbf24;vertical-align:middle"></span> Relasi Aktif</span>
        </div>
      </div>`;

      // Toolbar bindings
      const btnNewTbl = qs('#erdBtnNewTbl', el);
      if (btnNewTbl) btnNewTbl.onclick = () => { state.drawer = state.drawer === 'newTable' ? null : 'newTable'; state.previewFk = null; render(); };
      const btnNewFk = qs('#erdBtnNewFk', el);
      if (btnNewFk) btnNewFk.onclick = () => { state.drawer = state.drawer === 'newFk' ? null : 'newFk'; render(); };
      const btnAuto = qs('#erdBtnAuto', el);
      if (btnAuto) btnAuto.onclick = () => { autoLayout(tables, true); safeBeep('click'); render(); };
      const btnCopyAll = qs('#erdBtnCopyAll', el);
      if (btnCopyAll) btnCopyAll.onclick = () => copyText(buildAllDdl(eng), 'DDL Semua Tabel');
      const btnRef = qs('#erdBtnRefresh', el);
      if (btnRef) btnRef.onclick = () => { safeBeep('click'); render(); };
      const closeDr = qs('#erdCloseDrawer', el);
      if (closeDr) closeDr.onclick = () => { state.drawer = null; state.previewFk = null; render(); };

      // New Table drawer bindings
      if (state.drawer === 'newTable') {
        const tn = qs('#erdTblName', el);
        if (tn) tn.oninput = () => { state.newTblName = tn.value; };
        qsa('[data-ecol-name]', el).forEach(inp => inp.oninput = () => { state.newCols[+inp.dataset.ecolName].name = inp.value; });
        qsa('[data-ecol-type]', el).forEach(sel => sel.onchange = () => { state.newCols[+sel.dataset.ecolType].type = sel.value; render(); });
        qsa('[data-ecol-pk]', el).forEach(cb => cb.onchange = () => { state.newCols[+cb.dataset.ecolPk].pk = cb.checked; render(); });
        qsa('[data-ecol-nn]', el).forEach(cb => cb.onchange = () => { state.newCols[+cb.dataset.ecolNn].nn = cb.checked; render(); });
        qsa('[data-ecol-del]', el).forEach(btn => btn.onclick = () => { state.newCols.splice(+btn.dataset.ecolDel, 1); render(); });
        const addCol = qs('#erdAddCol', el);
        if (addCol) addCol.onclick = () => { state.newCols.push({ name: 'kolom_' + (state.newCols.length + 1), type: 'TEXT', pk: false, nn: false }); render(); };

        const getTblSql = () => {
          const nm = sanitizeIdent(state.newTblName);
          const cols = state.newCols.filter(c => sanitizeIdent(c.name)).map(c => {
            let s = `${qIdent(sanitizeIdent(c.name))} ${c.type}`;
            if (c.pk) s += ' PRIMARY KEY';
            if (c.nn && !c.pk) s += ' NOT NULL';
            return s;
          });
          return nm && cols.length ? `CREATE TABLE ${qIdent(nm)} (\n  ${cols.join(',\n  ')}\n);` : '';
        };

        const applyTbl = qs('#erdApplyTbl', el);
        if (applyTbl) applyTbl.onclick = () => {
          const sql = getTblSql();
          if (!sql || !eng) return safeToast('Nama tabel atau kolom belum valid.', true);
          try {
            eng.run(sql);
            state.drawer = null;
            safeBeep('ok');
            safeSave();
            safeRefresh('pma', 'sql', 'monitor', 'backup');
            safeToast(`Tabel '${sanitizeIdent(state.newTblName)}' berhasil dibuat!`);
            render();
          } catch (err) {
            safeBeep('err');
            safeToast('Gagal membuat tabel: ' + err.message, true);
          }
        };
        const copyTbl = qs('#erdCopyTblSql', el);
        if (copyTbl) copyTbl.onclick = () => copyText(getTblSql(), 'DDL CREATE TABLE');
      }

      // New FK drawer bindings
      if (state.drawer === 'newFk') {
        const chSel = qs('#erdFkChild', el);
        if (chSel) chSel.onchange = () => { state.fkDraft.childTable = chSel.value; state.previewFk = { ...state.fkDraft }; render(); };
        const prSel = qs('#erdFkParent', el);
        if (prSel) prSel.onchange = () => {
          state.fkDraft.parentTable = prSel.value;
          state.fkDraft.newCol = `${prSel.value}_id`;
          state.previewFk = { ...state.fkDraft };
          render();
        };
        const mdSel = qs('#erdFkMode', el);
        if (mdSel) mdSel.onchange = () => { state.fkDraft.mode = mdSel.value; render(); };
        const ncIn = qs('#erdFkNewCol', el);
        if (ncIn) ncIn.oninput = () => { state.fkDraft.newCol = ncIn.value; };
        const ccSel = qs('#erdFkChildCol', el);
        if (ccSel) ccSel.onchange = () => { state.fkDraft.childCol = ccSel.value; render(); };
        const pcSel = qs('#erdFkParentCol', el);
        if (pcSel) pcSel.onchange = () => { state.fkDraft.parentCol = pcSel.value; render(); };

        const pvBtn = qs('#erdPreviewFk', el);
        if (pvBtn) pvBtn.onclick = () => {
          state.previewFk = { ...state.fkDraft };
          safeBeep('click');
          render();
        };
        const appFk = qs('#erdApplyFk', el);
        if (appFk) appFk.onclick = () => {
          const fkSql = buildFkSql(eng, state.fkDraft);
          if (!fkSql.execSql || !eng) return safeToast('Pilih tabel dan kolom relasi terlebih dahulu.', true);
          try {
            eng.run(fkSql.execSql);
            state.previewFk = null;
            state.drawer = null;
            safeBeep('ok');
            safeSave();
            safeRefresh('pma', 'sql', 'monitor', 'backup');
            safeToast(`Relasi Foreign Key ke '${state.fkDraft.parentTable}' berhasil diterapkan!`);
            render();
          } catch (err) {
            safeBeep('err');
            safeToast('Gagal menerapkan relasi FK: ' + err.message, true);
          }
        };
        const cpFk = qs('#erdCopyFkSql', el);
        if (cpFk) cpFk.onclick = () => copyText(buildFkSql(eng, state.fkDraft).display, 'DDL Foreign Key');
      }

      // Smooth Pointer Drag & Drop on table headers
      const svgEl = qs('#erdSvg', el);
      const canvasEl = qs('#erdCanvas', el);
      qsa('[data-erd-drag]', el).forEach(hd => {
        hd.onpointerdown = e => {
          const name = hd.dataset.erdDrag;
          const node = hd.closest('.erd-node');
          if (!node || !erdPositions[name]) return;
          e.preventDefault();
          const startX = e.clientX, startY = e.clientY;
          const origX = erdPositions[name].x, origY = erdPositions[name].y;
          node.classList.add('dragging');
          try { hd.setPointerCapture(e.pointerId); } catch {}
          hd.onpointermove = mv => {
            const nx = Math.max(8, Math.round(origX + (mv.clientX - startX)));
            const ny = Math.max(8, Math.round(origY + (mv.clientY - startY)));
            erdPositions[name] = { x: nx, y: ny };
            node.style.left = nx + 'px';
            node.style.top = ny + 'px';
            if (canvasEl && svgEl) {
              const needW = Math.max(parseInt(canvasEl.style.width, 10) || 460, nx + NODE_W + 60);
              const needH = Math.max(parseInt(canvasEl.style.height, 10) || 340, ny + node.offsetHeight + 40);
              canvasEl.style.width = needW + 'px';
              canvasEl.style.height = needH + 'px';
              svgEl.setAttribute('width', needW);
              svgEl.setAttribute('height', needH);
              svgEl.setAttribute('viewBox', `0 0 ${needW} ${needH}`);
              svgEl.innerHTML = buildSvgPaths(tables, state.previewFk);
            }
          };
          hd.onpointerup = hd.onpointercancel = () => {
            node.classList.remove('dragging');
            hd.onpointermove = null;
          };
        };
      });
    };

    render();
  }

  /* =====================================================================
     CONTROLLER: CareerSys
     ===================================================================== */
  function getBillTotal() {
    const b = getBillsState();
    return Math.round((b.unpaidElectric || 0) + (b.unpaidWifi || 0));
  }

  function checkOverdue() {
    const p = getP();
    const b = getBillsState();
    const curDay = p ? (p.day || 1) : 1;
    if (b.unpaidWifi > 0 && b.unpaidSinceDay > 0 && (curDay - b.unpaidSinceDay) > 2) {
      if (!b.wifiThrottled) {
        b.wifiThrottled = true;
        safeBeep('err');
        safeToast('Wi-Fi Fiber melambat (throttled) karena tagihan menunggak >2 hari! Segera lunasi di Tagihan & Dapur.', true);
      }
      return true;
    }
    if (b.unpaidWifi <= 0 && b.wifiThrottled) {
      b.wifiThrottled = false;
    }
    return !!b.wifiThrottled;
  }

  function onDayChange() {
    const p = getP();
    if (!p) return;
    const curDay = typeof p.day === 'number' && p.day >= 1 ? p.day : 1;
    const c = getCareerState();
    const b = getBillsState();

    // 1. Cek deadline kontrak freelance aktif
    if (c.active && typeof c.active.dueDay === 'number' && curDay > c.active.dueDay) {
      const missed = c.active;
      c.rating = Math.max(1.0, Math.round((c.rating - 0.4) * 100) / 100);
      c.failed = (c.failed || 0) + 1;
      c.history.unshift({
        id: missed.id,
        client: missed.client,
        title: missed.title,
        pay: 0,
        status: 'GAGAL',
        day: curDay,
        reason: 'Melewati tenggat waktu'
      });
      if (c.history.length > 30) c.history.length = 30;
      c.active = null;
      safeBeep('err');
      safeToast(`Kontrak ${missed.client} melewati tenggat! Rating turun -0.40 (${c.rating.toFixed(2)}).`, true);
    }

    // 2. Akumulasi pemakaian listrik harian sesuai perangkat kamar yang aktif
    const daysElapsed = curDay > b.lastProcessedDay ? (curDay - b.lastProcessedDay) : 0;
    if (daysElapsed > 0) {
      const { total: dailyKwh } = getDailyKwhBreakdown();
      b.electricKwh = Math.round((b.electricKwh || 0) + dailyKwh * daysElapsed);
      b.lastProcessedDay = curDay;
    }

    // 3. Terbitkan tagihan setiap 3 hari game (Listrik Rp1.500/kWh + Wi-Fi Rp65.000)
    if (curDay - b.lastBillDay >= 3) {
      const cycles = Math.floor((curDay - b.lastBillDay) / 3);
      const elecCharge = Math.round((b.electricKwh || 0) * 1500);
      const wifiCharge = 65000 * cycles;
      b.unpaidElectric = (b.unpaidElectric || 0) + elecCharge;
      b.unpaidWifi = (b.unpaidWifi || 0) + wifiCharge;
      b.electricKwh = 0;
      b.lastBillDay = b.lastBillDay + cycles * 3;
      if (!b.unpaidSinceDay) b.unpaidSinceDay = curDay;
      safeToast(`Tagihan WFH terbit! Listrik ${rp(elecCharge)} + Wi-Fi ${rp(wifiCharge)}. Cek Tagihan & Dapur.`);
    }

    // 4. Periksa tunggakan Wi-Fi > 2 hari
    checkOverdue();

    safeSave();
    safeRefresh('freelance', 'bills');
    safeDesktop();
  }

  return {
    apps: { freelance, bills, incident, exam, duel, erd },
    sys: {
      onDayChange,
      triggerIncident,
      hasActiveIncident,
      getBillTotal,
      checkOverdue,
      renderIncidentBanner
    },
    // Internal test hooks (tidak memengaruhi runtime)
    _data: { CONTRACTS, INCIDENT_TEMPLATES, EXAM_THEORY_BANK, EXAM_SQL_BANK, SANDBOX_TEMPLATES, DUEL_CHALLENGES, evaluateExamSql, evaluateDuelSql }
  };
})();

const CAREER_APPS = _CareerMod.apps;
const CareerSys = _CareerMod.sys;
