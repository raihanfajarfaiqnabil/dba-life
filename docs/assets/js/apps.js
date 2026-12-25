/* ===== Aplikasi Desktop Tambahan: XAMPP Control Panel, phpMyAdmin, Laravel Herd, YouTube ===== */
/* Dimuat SEBELUM app.js. Fungsi render berjalan saat runtime dan memakai global app.js/engine.js. */

const EXTRA_APP_META = {
  xampp: ['XAMPP Control Panel', 'fa-solid fa-server'],
  pma: ['phpMyAdmin', 'fa-solid fa-database'],
  herd: ['Laravel Herd', 'fa-brands fa-laravel'],
  youtube: ['YouTube', 'fa-brands fa-youtube']
};

const EXTRA_APPS = (() => {
  /* ---------- Stylesheet Terpusat (sekali suntik) ---------- */
  const EXTRA_CSS = `
/* ===== Shared Reset & Scroll Helpers ===== */
.xa-app,.pma-app,.hd-app,.yt-app{height:100%;display:flex;flex-direction:column;overflow:hidden;font-family:Inter,system-ui,-apple-system,'Segoe UI',sans-serif;line-height:1.45;container-type:inline-size}
.xa-app button,.pma-app button,.hd-app button,.yt-app button{min-height:0;box-shadow:none;transform:none}
.xa-app button:active,.pma-app button:active,.hd-app button:active,.yt-app button:active{transform:scale(.98)}
.xa-app input,.xa-app select,.xa-app textarea,
.pma-app input,.pma-app select,.pma-app textarea,
.hd-app input,.hd-app select,.hd-app textarea,
.yt-app input,.yt-app select,.yt-app textarea{width:auto}
.xa-app code,.pma-app code{background:#e2e8f0;color:#0f172a;padding:1px 5px;border-radius:4px;font-size:11.5px}
.hd-app code{background:#1e2330;color:#fca5a5;padding:1px 5px;border-radius:4px;font-size:11.5px}

/* ===== 1. XAMPP Control Panel (xa-) ===== */
.xa-app{background:#eef1f6;color:#1e293b;font-size:12.5px}
.xa-head{display:flex;align-items:center;gap:10px;padding:9px 12px;background:linear-gradient(180deg,#ffffff,#e6eaf2);border-bottom:1px solid #cbd5e1;flex-shrink:0}
.xa-logo{width:34px;height:34px;border-radius:7px;background:linear-gradient(135deg,#fb7a24,#ea580c);color:#fff;display:grid;place-items:center;font-size:17px;box-shadow:0 2px 6px rgba(234,88,12,.35);flex-shrink:0}
.xa-title{flex:1;min-width:0}
.xa-title h3{margin:0;font-size:14.5px;font-weight:800;color:#0f172a;letter-spacing:-.2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.xa-title span{font-size:11px;color:#64748b;display:block}
.xa-ver{font-size:11px;font-weight:700;padding:3px 8px;border-radius:6px;background:#fff7ed;color:#c2410c;border:1px solid #fdba74;white-space:nowrap}
.xa-main{display:flex;gap:10px;padding:10px;flex:1;min-height:0;overflow:auto;flex-direction:column}
.xa-top{display:flex;gap:10px;align-items:stretch}
.xa-table-wrap{flex:1;min-width:0;background:#fff;border:1px solid #cbd5e1;border-radius:6px;overflow-x:auto}
.xa-tbl{width:100%;border-collapse:collapse;font-size:12px}
.xa-tbl th{background:#f1f5f9;color:#475569;font-weight:700;text-align:left;padding:6px 8px;border-bottom:1px solid #cbd5e1;white-space:nowrap}
.xa-tbl td{padding:5px 7px;border-bottom:1px solid #e2e8f0;vertical-align:middle;white-space:nowrap}
.xa-tbl tr:last-child td{border-bottom:0}
.xa-svc-dot{width:16px;height:16px;border-radius:4px;border:1px solid #cbd5e1;display:inline-grid;place-items:center;font-size:10px;background:#f8fafc;color:#94a3b8}
.xa-svc-dot.on{background:#dcfce7;border-color:#22c55e;color:#15803d}
.xa-mod{display:inline-flex;align-items:center;gap:6px;min-width:86px;padding:4px 8px;border-radius:4px;font-weight:700;background:#f1f5f9;color:#334155;border:1px solid #cbd5e1;transition:background .15s,color .15s}
.xa-mod.on{background:#86efac;color:#052e16;border-color:#22c55e}
.xa-mono{font-family:ui-monospace,Consolas,Menlo,monospace;font-size:11.5px;color:#334155}
.xa-acts{display:flex;gap:4px;flex-wrap:nowrap}
.xa-btn{padding:4px 8px;border-radius:4px;font-size:11.5px;font-weight:600;background:linear-gradient(180deg,#ffffff,#e2e8f0);border:1px solid #94a3b8;color:#0f172a;display:inline-flex;align-items:center;gap:5px;white-space:nowrap}
.xa-btn:hover{background:linear-gradient(180deg,#f8fafc,#cbd5e1);border-color:#64748b}
.xa-btn.start{background:linear-gradient(180deg,#f0fdf4,#bbf7d0);border-color:#22c55e;color:#14532d;min-width:62px;justify-content:center}
.xa-btn.start:hover{background:#86efac}
.xa-btn.stop{background:linear-gradient(180deg,#fef2f2,#fecaca);border-color:#ef4444;color:#7f1d1d;min-width:62px;justify-content:center}
.xa-btn.stop:hover{background:#fca5a5}
.xa-btn.orange{background:linear-gradient(180deg,#fff7ed,#fed7aa);border-color:#fb923c;color:#9a3412}
.xa-btn:disabled{opacity:.48;cursor:not-allowed}
.xa-side{width:132px;flex-shrink:0;display:flex;flex-direction:column;gap:5px}
.xa-side .xa-btn{width:100%;justify-content:flex-start;padding:6px 9px;font-size:12px}
.xa-side .xa-btn i{width:15px;text-align:center;color:#475569}
.xa-side .xa-btn.orange i{color:#c2410c}
.xa-panel{background:#fff;border:1px solid #cbd5e1;border-radius:6px;padding:9px 10px;font-size:12px}
.xa-panel-hd{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;padding-bottom:5px;border-bottom:1px solid #e2e8f0}
.xa-panel-hd b{color:#0f172a;font-size:12.5px}
.xa-pre{margin:0;background:#0f172a;color:#e2e8f0;padding:8px 10px;border-radius:5px;font-size:11.5px;max-height:135px;overflow:auto;border:0}
.xa-console-wrap{display:flex;flex-direction:column;flex:1;min-height:110px;background:#fff;border:1px solid #94a3b8;border-radius:6px;overflow:hidden}
.xa-console-hd{display:flex;align-items:center;justify-content:space-between;padding:4px 8px;background:#e2e8f0;border-bottom:1px solid #cbd5e1;font-size:11px;font-weight:700;color:#334155}
.xa-console{flex:1;overflow:auto;padding:6px 8px;font-family:ui-monospace,Consolas,Menlo,monospace;font-size:11.5px;line-height:1.45;background:#ffffff;color:#1e293b}
.xa-log{white-space:pre-wrap;word-break:break-word}
.xa-log .ts{color:#64748b}
.xa-log .mod{color:#1d4ed8;font-weight:700}
.xa-log.ok .msg{color:#15803d;font-weight:600}
.xa-log.warn .msg{color:#b45309;font-weight:600}
.xa-log.err .msg{color:#b91c1c;font-weight:700}
@container (max-width:600px){
  .xa-top{flex-direction:column}
  .xa-side{width:100%;display:grid;grid-template-columns:repeat(auto-fill,minmax(108px,1fr))}
  .xa-ver{display:none}
}

/* ===== 2. phpMyAdmin (pma-) ===== */
.pma-app{background:#f5f7fa;color:#1e293b;font-size:12.5px}
.pma-shell{display:flex;flex:1;min-height:0;position:relative;overflow:hidden}
.pma-side{width:208px;flex-shrink:0;background:#eceff4;border-right:1px solid #cbd5e1;display:flex;flex-direction:column;min-height:0}
.pma-brand{padding:10px 10px 8px;background:#fff;border-bottom:1px solid #d4d9e1;display:flex;align-items:center;gap:8px}
.pma-brand-logo{font-weight:800;font-size:15px;letter-spacing:-.3px;color:#235a81;display:flex;align-items:center;gap:6px;flex:1}
.pma-brand-logo i{color:#f89c0e;font-size:16px}
.pma-brand-logo span{color:#f89c0e}
.pma-side-tools{display:flex;gap:4px;padding:6px 8px;border-bottom:1px solid #d4d9e1;background:#f8fafc}
.pma-ibtn{padding:4px 7px;border-radius:4px;background:#fff;border:1px solid #cbd5e1;color:#334155;font-size:11.5px;display:inline-flex;align-items:center;gap:4px}
.pma-ibtn:hover{background:#e2e8f0;border-color:#94a3b8}
.pma-filter{padding:6px 8px;border-bottom:1px solid #d4d9e1}
.pma-filter input{width:100%;padding:4px 8px;border-radius:4px;background:#fff;border:1px solid #cbd5e1;color:#0f172a;font-size:12px}
.pma-tree{flex:1;overflow:auto;padding:6px}
.pma-node-srv{font-size:11.5px;font-weight:700;color:#475569;padding:4px 6px;display:flex;align-items:center;gap:6px}
.pma-node-db{width:100%;text-align:left;padding:5px 8px;border-radius:4px;background:transparent;border:0;color:#1e3a5f;font-weight:700;font-size:12px;display:flex;align-items:center;gap:6px}
.pma-node-db:hover,.pma-node-db.on{background:#dbeafe;color:#1d4ed8}
.pma-node-tbl{width:100%;text-align:left;padding:4px 8px 4px 22px;border-radius:4px;background:transparent;border:0;color:#334155;font-size:12px;display:flex;align-items:center;gap:6px;margin-top:1px}
.pma-node-tbl:hover{background:#e2e8f0}
.pma-node-tbl.on{background:#235a81;color:#fff;font-weight:600}
.pma-node-tbl .cnt{margin-left:auto;font-size:10.5px;opacity:.75;font-family:ui-monospace,Consolas,monospace}
.pma-main{flex:1;min-width:0;display:flex;flex-direction:column;overflow:hidden;background:#fff}
.pma-crumb{display:flex;align-items:center;gap:6px;padding:6px 10px;background:#f8fafc;border-bottom:1px solid #d4d9e1;font-size:12px;color:#334155;flex-wrap:wrap}
.pma-crumb .sep{color:#94a3b8}
.pma-crumb-btn{background:transparent;border:0;padding:2px 4px;color:#235a81;font-weight:600;border-radius:4px;display:inline-flex;align-items:center;gap:5px}
.pma-crumb-btn:hover{background:#e2e8f0;text-decoration:underline}
.pma-menu-btn{display:none;padding:4px 8px;border-radius:4px;background:#fff;border:1px solid #cbd5e1;color:#1e293b}
.pma-tabs{display:flex;gap:2px;padding:6px 10px 0;background:#eef2f7;border-bottom:1px solid #cbd5e1;overflow-x:auto;flex-shrink:0}
.pma-tab{padding:6px 11px;border-radius:5px 5px 0 0;background:transparent;border:1px solid transparent;border-bottom:0;color:#334155;font-size:12px;font-weight:600;display:inline-flex;align-items:center;gap:5px;white-space:nowrap;margin-bottom:-1px}
.pma-tab:hover{background:#e2e8f0;color:#0f172a}
.pma-tab.on{background:#fff;color:#235a81;border-color:#cbd5e1;border-bottom-color:#fff}
.pma-content{flex:1;overflow:auto;padding:10px 12px;min-height:0}
.pma-ok{background:#ecfdf5;border:1px solid #86efac;border-left:4px solid #16a34a;color:#14532d;padding:8px 10px;border-radius:4px;margin-bottom:9px;font-size:12px}
.pma-err{background:#fef2f2;border:1px solid #fca5a5;border-left:4px solid #dc2626;color:#7f1d1d;padding:9px 11px;border-radius:4px;margin-bottom:9px;font-size:12px}
.pma-err b{display:block;margin-bottom:2px;color:#991b1b}
.pma-sqlbox{background:#f8fafc;border:1px solid #cbd5e1;border-radius:4px;padding:7px 9px;font-family:ui-monospace,Consolas,monospace;font-size:11.5px;color:#1e3a5f;margin-bottom:9px;white-space:pre-wrap;word-break:break-word}
.pma-tscroll{overflow:auto;border:1px solid #cbd5e1;border-radius:4px;margin-bottom:10px;max-height:360px}
.pma-tbl{width:100%;border-collapse:collapse;font-size:12px;background:#fff}
.pma-tbl th{background:linear-gradient(180deg,#f8fafc,#e9eef5);color:#1e293b;font-weight:700;text-align:left;padding:6px 9px;border-bottom:1px solid #cbd5e1;border-right:1px solid #e2e8f0;position:sticky;top:0;white-space:nowrap}
.pma-tbl td{padding:5px 9px;border-bottom:1px solid #e2e8f0;border-right:1px solid #f1f5f9;white-space:nowrap;max-width:260px;overflow:hidden;text-overflow:ellipsis}
.pma-tbl tr:nth-child(even) td{background:#f8fafc}
.pma-tbl tr:hover td{background:#eff6ff}
.pma-null{color:#94a3b8;font-style:italic}
.pma-pk{color:#d97706;margin-right:4px}
.pma-btn{padding:5px 11px;border-radius:4px;font-size:12px;font-weight:600;background:#f1f5f9;border:1px solid #cbd5e1;color:#1e293b;display:inline-flex;align-items:center;gap:5px;white-space:nowrap}
.pma-btn:hover{background:#e2e8f0;border-color:#94a3b8}
.pma-btn.pri{background:#235a81;border-color:#1b4766;color:#fff}
.pma-btn.pri:hover{background:#1b4766}
.pma-btn.dan{background:#dc2626;border-color:#b91c1c;color:#fff}
.pma-btn.dan:hover{background:#b91c1c}
.pma-btn.sm{padding:3px 7px;font-size:11px}
.pma-ta{width:100%!important;min-height:125px;font-family:ui-monospace,Consolas,monospace;font-size:12.5px;background:#ffffff!important;color:#0f172a!important;border:1px solid #94a3b8!important;border-radius:4px!important;padding:8px 10px!important;resize:vertical}
.pma-ta:focus{border-color:#235a81!important}
.pma-snips{display:flex;gap:5px;flex-wrap:wrap;margin-bottom:7px}
.pma-card{background:#f8fafc;border:1px solid #cbd5e1;border-radius:5px;padding:10px 12px;margin-bottom:10px}
.pma-card h4{margin:0 0 8px;font-size:13px;color:#1e3a5f;display:flex;align-items:center;gap:6px}
.pma-card.danger{background:#fef2f2;border-color:#fca5a5}
.pma-card.danger h4{color:#991b1b}
.pma-in{padding:5px 8px!important;border-radius:4px!important;background:#fff!important;border:1px solid #cbd5e1!important;color:#0f172a!important;font-size:12px!important;width:100%!important}
.pma-refused{max-width:520px;margin:24px auto;background:#fff;border:1px solid #cbd5e1;border-radius:8px;overflow:hidden;box-shadow:0 6px 20px rgba(15,23,42,.08)}
.pma-refused-hd{background:#235a81;color:#fff;padding:12px 16px;display:flex;align-items:center;gap:10px;font-weight:800;font-size:15px}
.pma-refused-hd i{color:#f89c0e;font-size:18px}
.pma-refused-bd{padding:16px}
@container (max-width:640px){
  .pma-menu-btn{display:inline-flex;align-items:center;gap:4px}
  .pma-side{position:absolute;inset:0 auto 0 0;z-index:15;box-shadow:6px 0 24px rgba(0,0,0,.22);transform:translateX(-100%);transition:transform .18s ease}
  .pma-side.open{transform:translateX(0)}
}

/* ===== 3. Laravel Herd (hd-) ===== */
.hd-app{background:#0f1117;color:#e4e4e7;font-size:12.5px}
.hd-shell{display:flex;flex:1;min-height:0;overflow:hidden}
.hd-side{width:184px;flex-shrink:0;background:#141720;border-right:1px solid #262a36;display:flex;flex-direction:column;padding:10px 8px;gap:4px}
.hd-brand{display:flex;align-items:center;gap:9px;padding:6px 8px 12px;border-bottom:1px solid #262a36;margin-bottom:4px}
.hd-brand-ic{width:32px;height:32px;border-radius:9px;background:linear-gradient(135deg,#ff2d20,#e11d48);color:#fff;display:grid;place-items:center;font-size:16px;flex-shrink:0;box-shadow:0 4px 12px rgba(255,45,32,.32)}
.hd-brand b{display:block;font-size:13.5px;color:#fafafa;line-height:1.15}
.hd-brand small{font-size:10.5px;color:#a1a1aa}
.hd-nav{display:flex;flex-direction:column;gap:3px;flex:1}
.hd-nav button{width:100%;text-align:left;padding:7px 10px;border-radius:8px;background:transparent;border:1px solid transparent;color:#a1a1aa;font-size:12.5px;font-weight:500;display:flex;align-items:center;gap:9px}
.hd-nav button i{width:16px;text-align:center}
.hd-nav button:hover{background:#1c202c;color:#fafafa}
.hd-nav button.on{background:rgba(255,45,32,.14);border-color:rgba(255,45,32,.35);color:#fff;font-weight:600}
.hd-nav button.on i{color:#ff2d20}
.hd-foot{padding:8px;border-top:1px solid #262a36;font-size:11px;color:#a1a1aa;display:flex;flex-direction:column;gap:4px}
.hd-dot{display:inline-flex;align-items:center;gap:6px}
.hd-dot::before{content:'';width:7px;height:7px;border-radius:50%;background:#10b981;box-shadow:0 0 8px rgba(16,185,129,.7)}
.hd-dot.off::before{background:#71717a;box-shadow:none}
.hd-main{flex:1;min-width:0;display:flex;flex-direction:column;overflow:auto;padding:14px}
.hd-hdr{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px;flex-wrap:wrap}
.hd-hdr h3{margin:0;font-size:16px;font-weight:700;color:#fafafa;display:flex;align-items:center;gap:8px}
.hd-hdr p{margin:2px 0 0;font-size:12px;color:#a1a1aa}
.hd-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:9px;margin-bottom:12px}
.hd-stat{background:#161a24;border:1px solid #262a36;border-radius:10px;padding:10px 12px}
.hd-stat small{display:block;color:#a1a1aa;font-size:11px;margin-bottom:4px}
.hd-stat strong{font-size:18px;color:#fafafa;font-weight:700}
.hd-card{background:#161a24;border:1px solid #262a36;border-radius:10px;padding:11px 13px;margin-bottom:9px}
.hd-row{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.hd-grow{flex:1;min-width:140px}
.hd-badge{display:inline-flex;align-items:center;gap:5px;padding:2px 8px;border-radius:99px;font-size:11px;font-weight:600;border:1px solid #2f3545;background:#1e2330;color:#d4d4d8}
.hd-badge.ok{background:rgba(16,185,129,.12);border-color:rgba(16,185,129,.4);color:#34d399}
.hd-badge.red{background:rgba(255,45,32,.14);border-color:rgba(255,45,32,.4);color:#ff6b63}
.hd-badge.warn{background:rgba(245,158,11,.14);border-color:rgba(245,158,11,.4);color:#fbbf24}
.hd-btn{padding:6px 11px;border-radius:8px;font-size:12px;font-weight:600;background:#1e2330;border:1px solid #2f3545;color:#f4f4f5;display:inline-flex;align-items:center;gap:6px;white-space:nowrap}
.hd-btn:hover{background:#272d3d;border-color:#52525b}
.hd-btn.pri{background:#ff2d20;border-color:#ff2d20;color:#fff}
.hd-btn.pri:hover{background:#dc2626}
.hd-btn.ok{background:rgba(16,185,129,.16);border-color:rgba(16,185,129,.45);color:#34d399}
.hd-btn.sm{padding:4px 9px;font-size:11.5px}
.hd-in{padding:6px 10px!important;border-radius:8px!important;background:#0b0d13!important;border:1px solid #2f3545!important;color:#fafafa!important;font-size:12.5px!important}
.hd-in:focus{border-color:#ff2d20!important}
.hd-term-box{flex:1;min-height:240px;display:flex;flex-direction:column;background:#090b10;border:1px solid #262a36;border-radius:10px;overflow:hidden}
.hd-term-chips{display:flex;gap:5px;padding:7px 9px;background:#12151e;border-bottom:1px solid #262a36;overflow-x:auto;flex-shrink:0}
.hd-term-chips button{padding:3px 8px;border-radius:6px;background:#1c212e;border:1px solid #2f3545;color:#d4d4d8;font-size:11px;font-family:ui-monospace,Consolas,monospace;white-space:nowrap}
.hd-term-chips button:hover{border-color:#ff2d20;color:#fff}
.hd-term-out{flex:1;overflow:auto;padding:10px 12px;font-family:ui-monospace,Consolas,Menlo,monospace;font-size:12px;line-height:1.5;color:#e4e4e7;white-space:pre-wrap;word-break:break-word}
.hd-term-in{display:flex;align-items:center;gap:7px;padding:7px 10px;background:#0e1118;border-top:1px solid #262a36;font-family:ui-monospace,Consolas,monospace;font-size:12px}
.hd-term-in span{color:#ff2d20;font-weight:700;white-space:nowrap}
.hd-term-in input{flex:1;min-width:60px;background:transparent!important;border:0!important;padding:2px 0!important;color:#fafafa!important;font-family:inherit;font-size:12.5px;outline:none}
.hd-line-ok{color:#34d399}.hd-line-err{color:#f87171}.hd-line-info{color:#38bdf8}.hd-line-dim{color:#71717a}
@container (max-width:580px){
  .hd-shell{flex-direction:column}
  .hd-side{width:100%;border-right:0;border-bottom:1px solid #262a36;padding:8px}
  .hd-brand{padding:0 4px 8px;margin-bottom:2px}
  .hd-nav{flex-direction:row;overflow-x:auto;gap:4px}
  .hd-nav button{width:auto;white-space:nowrap;padding:6px 10px;font-size:12px}
  .hd-foot{display:none}
  .hd-main{padding:10px}
}

/* ===== 4. YouTube (yt-) ===== */
.yt-app{background:#0f0f0f;color:#f1f1f1;font-size:13px}
.yt-head{display:flex;align-items:center;gap:10px;padding:8px 12px;background:#0f0f0f;border-bottom:1px solid #272727;flex-shrink:0;flex-wrap:wrap}
.yt-brand{display:inline-flex;align-items:center;gap:6px;background:transparent;border:0;padding:4px 6px;border-radius:8px;color:#fff;font-weight:800;font-size:15.5px;letter-spacing:-.4px;white-space:nowrap}
.yt-brand:hover{background:#222}
.yt-brand i{color:#ff0000;font-size:21px}
.yt-brand sup{font-size:9px;color:#aaa;font-weight:600;margin-left:1px}
.yt-search{display:flex;flex:1;min-width:170px;max-width:520px;margin:0 auto}
.yt-search input{flex:1;min-width:0;padding:7px 13px!important;border-radius:20px 0 0 20px!important;background:#121212!important;border:1px solid #303030!important;color:#f1f1f1!important;font-size:13px!important}
.yt-search input:focus{border-color:#1c62b9!important}
.yt-search button{padding:0 15px;border-radius:0 20px 20px 0;background:#222222;border:1px solid #303030;border-left:0;color:#f1f1f1;font-size:13px}
.yt-search button:hover{background:#303030}
.yt-chips{display:flex;gap:7px;padding:8px 12px;overflow-x:auto;border-bottom:1px solid #222;flex-shrink:0;background:#0f0f0f}
.yt-chip{padding:5px 12px;border-radius:8px;background:#272727;border:0;color:#f1f1f1;font-size:12px;font-weight:600;white-space:nowrap}
.yt-chip:hover{background:#3f3f3f}
.yt-chip.on{background:#f1f1f1;color:#0f0f0f}
.yt-body{flex:1;min-height:0;overflow:auto;padding:12px}
.yt-banner{display:flex;align-items:center;gap:8px;padding:7px 11px;border-radius:8px;background:#1c1c1c;border:1px solid #303030;color:#cccccc;font-size:12px;margin-bottom:11px;flex-wrap:wrap}
.yt-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(205px,1fr));gap:14px 12px}
.yt-card{display:flex;flex-direction:column;gap:8px;cursor:pointer;text-align:left;background:transparent;border:0;padding:0;color:inherit;border-radius:10px}
.yt-card:hover .yt-thumb img{transform:scale(1.03)}
.yt-thumb{position:relative;width:100%;aspect-ratio:16/9;border-radius:10px;overflow:hidden;background:#1f1f1f}
.yt-thumb img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .18s ease}
.yt-dur{position:absolute;right:6px;bottom:6px;background:rgba(0,0,0,.84);color:#fff;font-size:11px;font-weight:700;padding:2px 5px;border-radius:4px;font-family:ui-monospace,Consolas,monospace}
.yt-meta{display:flex;gap:9px;align-items:flex-start}
.yt-av{width:32px;height:32px;border-radius:50%;display:grid;place-items:center;font-weight:800;font-size:13px;color:#fff;flex-shrink:0}
.yt-info{min-width:0;flex:1}
.yt-vtitle{font-size:13px;font-weight:600;color:#f1f1f1;line-height:1.32;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.yt-sub{font-size:11.5px;color:#aaaaaa;margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.yt-watch{display:grid;grid-template-columns:minmax(0,1.65fr) minmax(220px,1fr);gap:14px;align-items:start}
.yt-player-wrap{width:100%;aspect-ratio:16/9;background:#000;border-radius:12px;overflow:hidden;border:1px solid #272727}
.yt-player-wrap iframe{width:100%;height:100%;border:0;display:block}
.yt-wtitle{font-size:16px;font-weight:700;margin:10px 0 8px;color:#fff;line-height:1.35}
.yt-wbar{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding-bottom:10px;border-bottom:1px solid #272727}
.yt-wacts{display:flex;gap:7px;flex-wrap:wrap;align-items:center}
.yt-act{padding:6px 12px;border-radius:99px;background:#272727;border:0;color:#f1f1f1;font-size:12px;font-weight:600;display:inline-flex;align-items:center;gap:6px;text-decoration:none}
.yt-act:hover{background:#3f3f3f}
.yt-act.on{background:#f1f1f1;color:#0f0f0f}
.yt-rel-hd{font-size:13px;font-weight:700;margin:0 0 8px;color:#f1f1f1}
.yt-rel-list{display:flex;flex-direction:column;gap:9px}
.yt-rel{display:flex;gap:8px;align-items:flex-start;background:transparent;border:0;padding:4px;border-radius:8px;text-align:left;color:inherit;width:100%}
.yt-rel:hover{background:#1f1f1f}
.yt-rel-thumb{position:relative;width:124px;aspect-ratio:16/9;border-radius:7px;overflow:hidden;background:#1f1f1f;flex-shrink:0}
.yt-rel-thumb img{width:100%;height:100%;object-fit:cover;display:block}
.yt-offline{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:28px 16px;gap:10px}
.yt-offline-ic{width:68px;height:68px;border-radius:50%;background:#1f1f1f;border:1px solid #333;display:grid;place-items:center;font-size:28px;color:#aaaaaa}
.yt-offline h3{margin:0;font-size:17px;color:#f1f1f1}
.yt-offline p{margin:0;max-width:340px;font-size:12.5px;color:#aaaaaa}
.yt-spin{display:flex;align-items:center;justify-content:center;gap:9px;padding:32px;color:#aaaaaa;font-size:13px}
@container (max-width:660px){
  .yt-watch{grid-template-columns:1fr}
  .yt-grid{grid-template-columns:repeat(auto-fill,minmax(160px,1fr))}
}
@container (max-width:420px){
  .yt-grid{grid-template-columns:1fr}
  .yt-search{order:3;flex:1 0 100%;max-width:none}
}
`;

  function ensureCss() {
    if (typeof document === 'undefined' || !document.head) return;
    if (document.getElementById('extra-apps-css')) return;
    const style = document.createElement('style');
    style.id = 'extra-apps-css';
    style.textContent = EXTRA_CSS;
    document.head.appendChild(style);
  }
  ensureCss();

  /* ---------- Helper Umum ---------- */
  function nowHms() {
    const d = new Date();
    const pad = n => String(n).padStart(2, '0');
    return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
  }

  function safeRefresh(...keys) {
    try {
      if (typeof refresh === 'function') refresh(...keys);
    } catch {}
  }

  function qIdent(name) {
    return '"' + String(name).replace(/"/g, '""') + '"';
  }

  function bIdent(name) {
    return '`' + String(name).replace(/`/g, '``') + '`';
  }

  function listUserTables() {
    loadEngine();
    return engine
      .q("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE '\\_%' ESCAPE '\\' AND name NOT LIKE 'sqlite_%' ORDER BY name")
      .values.map(r => r[0]);
  }

  function tableRowCount(tbl) {
    try {
      return Number(engine.one(`SELECT COUNT(*) FROM ${qIdent(tbl)}`)) || 0;
    } catch {
      return 0;
    }
  }

  function downloadFile(filename, content, mime = 'application/sql;charset=utf-8') {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1200);
  }

  /* ---------- State Bersama XAMPP & Herd ---------- */
  const XA_MODULES = [
    { id: 'apache', label: 'Apache', pids: '4128, 7204', ports: '80, 443', proc: 'httpd.exe', conf: 'apache/conf/httpd.conf', logFile: 'apache/logs/error.log' },
    { id: 'mysql', label: 'MySQL', pids: '5892', ports: '3306', proc: 'mysqld.exe', conf: 'mysql/bin/my.ini', logFile: 'mysql/data/mysql_error.log' },
    { id: 'filezilla', label: 'FileZilla', pids: '6410', ports: '21, 14147', proc: 'FileZillaServer.exe', conf: 'FileZillaFTP/FileZilla Server.xml', logFile: 'FileZillaFTP/Logs/fzs.log' },
    { id: 'mercury', label: 'Mercury', pids: '7102', ports: '25, 79, 105, 110, 143', proc: 'mercury.exe', conf: 'MercuryMail/mercury.ini', logFile: 'MercuryMail/mercury.log' },
    { id: 'tomcat', label: 'Tomcat', pids: '8340', ports: '8005, 8080, 8009', proc: 'tomcat9.exe', conf: 'tomcat/conf/server.xml', logFile: 'tomcat/logs/catalina.log' }
  ];

  const xaLogs = [];
  let xaBooted = false;

  function addXaLog(mod, text, level = '') {
    xaLogs.push({ ts: nowHms(), mod, text, level });
    if (xaLogs.length > 90) xaLogs.shift();
  }

  function getXamppState() {
    if (!P.xampp || typeof P.xampp !== 'object') {
      P.xampp = { apache: true, mysql: true, filezilla: false, mercury: false, tomcat: false };
    } else {
      if (typeof P.xampp.apache !== 'boolean') P.xampp.apache = true;
      if (typeof P.xampp.mysql !== 'boolean') P.xampp.mysql = true;
      if (typeof P.xampp.filezilla !== 'boolean') P.xampp.filezilla = false;
      if (typeof P.xampp.mercury !== 'boolean') P.xampp.mercury = false;
      if (typeof P.xampp.tomcat !== 'boolean') P.xampp.tomcat = false;
    }
    if (!xaBooted) {
      xaBooted = true;
      addXaLog('main', 'Initializing Control Panel');
      addXaLog('main', 'XAMPP Version: 8.2.12 (Control Panel v3.3.0)');
      addXaLog('main', 'Control Panel Ready');
      if (P.xampp.apache) addXaLog('Apache', 'Status change detected: running (Ports: 80, 443)', 'ok');
      if (P.xampp.mysql) addXaLog('mysql', 'Status change detected: running (Port: 3306)', 'ok');
    }
    return P.xampp;
  }

  function getHerdState() {
    const xa = getXamppState();
    if (!P.herd || typeof P.herd !== 'object') {
      P.herd = {
        php: '8.3',
        sites: [
          { name: 'dba-life', php: '8.3', tls: true },
          { name: 'tokobuku', php: '8.3', tls: false }
        ],
        services: { mysql: xa.mysql, redis: true, meili: false }
      };
    }
    if (!P.herd.php) P.herd.php = '8.3';
    if (!Array.isArray(P.herd.sites) || !P.herd.sites.length) {
      P.herd.sites = [
        { name: 'dba-life', php: P.herd.php, tls: true },
        { name: 'tokobuku', php: P.herd.php, tls: false }
      ];
    }
    if (!P.herd.services || typeof P.herd.services !== 'object') {
      P.herd.services = { mysql: xa.mysql, redis: true, meili: false };
    }
    P.herd.services.mysql = xa.mysql;
    return P.herd;
  }

  function setMysqlRunning(running, callerApp) {
    const xa = getXamppState();
    xa.mysql = !!running;
    if (P.herd && P.herd.services) P.herd.services.mysql = xa.mysql;
    addXaLog('mysql', xa.mysql ? 'Status change detected: running (Port: 3306)' : 'Status change detected: stopped', xa.mysql ? 'ok' : 'warn');
    save();
    const others = ['xampp', 'pma', 'herd'].filter(k => k !== callerApp);
    safeRefresh(...others);
  }

  function getXaConfigSample(modId) {
    let maxConn = '50', bufPool = '128M', slowLog = 'OFF';
    try {
      loadEngine();
      maxConn = engine.one("SELECT value FROM _vars WHERE name='max_connections'") || maxConn;
      bufPool = engine.one("SELECT value FROM _vars WHERE name='innodb_buffer_pool_size'") || bufPool;
      slowLog = engine.one("SELECT value FROM _vars WHERE name='slow_query_log'") || slowLog;
    } catch {}
    const samples = {
      apache: `# C:/xampp/apache/conf/httpd.conf\nServerRoot "C:/xampp/apache"\nListen 80\nListen 443\nServerName localhost:80\nDocumentRoot "C:/xampp/htdocs"\nDirectoryIndex index.php index.html`,
      mysql: `# C:/xampp/mysql/bin/my.ini\n[mysqld]\nport = 3306\nsocket = "C:/xampp/mysql/mysql.sock"\ndatadir = "C:/xampp/mysql/data"\nmax_connections = ${maxConn}\ninnodb_buffer_pool_size = ${bufPool}\nslow_query_log = ${slowLog}\ncharacter-set-server = utf8mb4`,
      filezilla: `<!-- C:/xampp/FileZillaFTP/FileZilla Server.xml -->\n<FileZillaServer>\n  <Settings>\n    <Item name="Serverports">21</Item>\n    <Item name="Admin port">14147</Item>\n    <Item name="Max Users">10</Item>\n  </Settings>\n</FileZillaServer>`,
      mercury: `; C:/xampp/MercuryMail/mercury.ini\n[General]\nmyname: localhost\ntimezone: +0700\n[MercuryS]\nPort: 25\n[MercuryP]\nPort: 110`,
      tomcat: `<!-- C:/xampp/tomcat/conf/server.xml -->\n<Server port="8005" shutdown="SHUTDOWN">\n  <Service name="Catalina">\n    <Connector port="8080" protocol="HTTP/1.1" />\n    <Connector port="8009" protocol="AJP/1.3" />\n  </Service>\n</Server>`
    };
    return samples[modId] || '# Configuration file';
  }

  /* =====================================================================
     1. XAMPP CONTROL PANEL (xampp)
     ===================================================================== */
  function xampp(el) {
    ensureCss();
    el.style.padding = '0';
    const xa = getXamppState();
    let drawer = el._xaDrawer || null; // { kind: 'netstat'|'config'|'appcfg', mod?: string }

    const render = () => {
      el._xaDrawer = drawer;
      const runningCount = XA_MODULES.filter(m => xa[m.id]).length;

      let drawerHtml = '';
      if (drawer?.kind === 'netstat') {
        const rows = [];
        XA_MODULES.forEach(m => {
          if (!xa[m.id]) return;
          m.ports.split(',').forEach(p => {
            rows.push({ proto: 'TCP', addr: `0.0.0.0:${p.trim()}`, pid: m.pids.split(',')[0].trim(), proc: m.proc, mod: m.label });
          });
        });
        drawerHtml = `<div class="xa-panel">
          <div class="xa-panel-hd">
            <b><i class="fa-solid fa-network-wired"></i> Netstat - Active Listening Ports (${rows.length})</b>
            <button class="xa-btn" data-xclose><i class="fa-solid fa-xmark"></i> Tutup</button>
          </div>
          ${rows.length ? `<div class="xa-table-wrap"><table class="xa-tbl">
            <tr><th>Proto</th><th>Local Address</th><th>PID</th><th>Process</th><th>Module</th></tr>
            ${rows.map(r => `<tr><td class="xa-mono">${r.proto}</td><td class="xa-mono">${esc(r.addr)}</td><td class="xa-mono">${esc(r.pid)}</td><td class="xa-mono">${esc(r.proc)}</td><td><b>${esc(r.mod)}</b></td></tr>`).join('')}
          </table></div>` : '<div style="color:#64748b">Tidak ada port layanan yang aktif saat ini.</div>'}
        </div>`;
      } else if (drawer?.kind === 'config') {
        const mod = XA_MODULES.find(m => m.id === drawer.mod) || XA_MODULES[0];
        drawerHtml = `<div class="xa-panel">
          <div class="xa-panel-hd">
            <b><i class="fa-solid fa-file-lines"></i> ${esc(mod.label)} Config (${esc(mod.conf)})</b>
            <button class="xa-btn" data-xclose><i class="fa-solid fa-xmark"></i> Tutup</button>
          </div>
          <pre class="xa-pre">${esc(getXaConfigSample(mod.id))}</pre>
        </div>`;
      } else if (drawer?.kind === 'appcfg') {
        drawerHtml = `<div class="xa-panel">
          <div class="xa-panel-hd">
            <b><i class="fa-solid fa-gear"></i> Configuration of Control Panel (xampp-control.ini)</b>
            <button class="xa-btn" data-xclose><i class="fa-solid fa-xmark"></i> Tutup</button>
          </div>
          <div style="display:flex;gap:12px;flex-wrap:wrap;align-items:center;font-size:12px">
            <span><b>Editor:</b> <code>notepad.exe</code></span>
            <span><b>Browser:</b> <code>Chrome (DBA Life)</code></span>
            <span><b>Autostart:</b> <code>Apache, MySQL</code></span>
            <span><b>Layanan aktif:</b> <b>${runningCount}/${XA_MODULES.length}</b></span>
          </div>
        </div>`;
      }

      el.innerHTML = `<div class="xa-app">
        <div class="xa-head">
          <div class="xa-logo"><i class="fa-solid fa-server"></i></div>
          <div class="xa-title">
            <h3>XAMPP Control Panel v3.3.0</h3>
            <span>[ Compiled: Apr 6th 2021 ] · localhost (127.0.0.1)</span>
          </div>
          <span class="xa-ver"><i class="fa-solid fa-circle-dot"></i> ${runningCount} Running</span>
        </div>
        <div class="xa-main">
          <div class="xa-top">
            <div class="xa-table-wrap">
              <table class="xa-tbl">
                <thead>
                  <tr>
                    <th>Svc</th>
                    <th>Module</th>
                    <th>PID(s)</th>
                    <th>Port(s)</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  ${XA_MODULES.map(m => {
                    const on = !!xa[m.id];
                    return `<tr>
                      <td><span class="xa-svc-dot ${on ? 'on' : ''}" title="${on ? 'Running' : 'Stopped'}"><i class="fa-solid ${on ? 'fa-check' : 'fa-minus'}"></i></span></td>
                      <td><span class="xa-mod ${on ? 'on' : ''}">${esc(m.label)}</span></td>
                      <td class="xa-mono">${on ? esc(m.pids) : ''}</td>
                      <td class="xa-mono">${on ? esc(m.ports) : ''}</td>
                      <td>
                        <div class="xa-acts">
                          <button class="xa-btn ${on ? 'stop' : 'start'}" data-xtog="${m.id}">
                            <i class="fa-solid ${on ? 'fa-stop' : 'fa-play'}"></i> ${on ? 'Stop' : 'Start'}
                          </button>
                          <button class="xa-btn" data-xadm="${m.id}" ${!on && m.id !== 'mysql' ? 'disabled' : ''}>Admin</button>
                          <button class="xa-btn" data-xcfg="${m.id}">Config</button>
                          <button class="xa-btn" data-xlog="${m.id}">Logs</button>
                        </div>
                      </td>
                    </tr>`;
                  }).join('')}
                </tbody>
              </table>
            </div>
            <div class="xa-side">
              <button class="xa-btn" data-xside="config"><i class="fa-solid fa-gear"></i> Config</button>
              <button class="xa-btn" data-xside="netstat"><i class="fa-solid fa-network-wired"></i> Netstat</button>
              <button class="xa-btn" data-xside="shell"><i class="fa-solid fa-terminal"></i> Shell</button>
              <button class="xa-btn" data-xside="explorer"><i class="fa-solid fa-folder-open"></i> Explorer</button>
              <button class="xa-btn orange" data-xside="pma"><i class="fa-solid fa-database"></i> phpMyAdmin</button>
            </div>
          </div>
          ${drawerHtml}
          <div class="xa-console-wrap">
            <div class="xa-console-hd">
              <span><i class="fa-solid fa-terminal"></i> Control Panel Log</span>
              <button class="xa-btn" data-xclr style="padding:2px 7px;font-size:11px"><i class="fa-solid fa-eraser"></i> Clear</button>
            </div>
            <div class="xa-console" id="xaConsole">
              ${xaLogs.map(l => `<div class="xa-log ${l.level}"><span class="ts">${esc(l.ts)}</span>  <span class="mod">[${esc(l.mod)}]</span>  <span class="msg">${esc(l.text)}</span></div>`).join('') || '<div class="xa-log"><span class="ts">Log dibersihkan.</span></div>'}
            </div>
          </div>
        </div>
      </div>`;

      const con = $('#xaConsole', el);
      if (con) con.scrollTop = con.scrollHeight;

      $$('[data-xtog]', el).forEach(b => b.onclick = () => {
        const id = b.dataset.xtog;
        const mod = XA_MODULES.find(m => m.id === id);
        if (!mod) return;
        const next = !xa[id];
        if (id === 'mysql') {
          addXaLog('mysql', next ? 'Attempting to start MySQL app...' : 'Attempting to stop MySQL app...');
          setMysqlRunning(next, 'xampp');
        } else {
          xa[id] = next;
          addXaLog(mod.label, next ? `Attempting to start ${mod.label} app...` : `Attempting to stop ${mod.label} app...`);
          addXaLog(mod.label, next ? `Status change detected: running (Ports: ${mod.ports})` : 'Status change detected: stopped', next ? 'ok' : 'warn');
          save();
        }
        beep(next ? 'ok' : 'click');
        toast(`${mod.label} ${next ? 'dijalankan' : 'dihentikan'}`);
        render();
      });

      $$('[data-xadm]', el).forEach(b => b.onclick = () => {
        const id = b.dataset.xadm;
        if (id === 'mysql') {
          addXaLog('mysql', 'Opening phpMyAdmin (http://localhost/phpmyadmin)');
          launch('pma');
          return;
        }
        if (id === 'apache') {
          if (!xa.apache) return toast('Jalankan Apache terlebih dahulu', true);
          addXaLog('Apache', 'Opening http://localhost/dashboard in Browser');
          launch('browser');
          return;
        }
        if (id === 'tomcat') {
          if (!xa.tomcat) return toast('Jalankan Tomcat terlebih dahulu', true);
          addXaLog('Tomcat', 'Opening Tomcat Manager http://localhost:8080');
          launch('browser');
          return;
        }
        const mod = XA_MODULES.find(m => m.id === id);
        addXaLog(mod.label, `Admin console ${mod.label} aktif pada port ${mod.ports}`, 'ok');
        toast(`Admin ${mod.label} aktif (Port ${mod.ports})`);
        render();
      });

      $$('[data-xcfg]', el).forEach(b => b.onclick = () => {
        const id = b.dataset.xcfg;
        drawer = drawer?.kind === 'config' && drawer.mod === id ? null : { kind: 'config', mod: id };
        const mod = XA_MODULES.find(m => m.id === id);
        if (drawer && mod) addXaLog(mod.label, `Viewing configuration: ${mod.conf}`);
        render();
      });

      $$('[data-xlog]', el).forEach(b => b.onclick = () => {
        const mod = XA_MODULES.find(m => m.id === b.dataset.xlog);
        if (!mod) return;
        addXaLog(mod.label, `Tail ${mod.logFile}: ${xa[mod.id] ? 'service healthy, 0 fatal errors' : 'last shutdown clean (exit code 0)'}`, xa[mod.id] ? 'ok' : '');
        render();
      });

      $$('[data-xside]', el).forEach(b => b.onclick = () => {
        const act = b.dataset.xside;
        if (act === 'shell') return launch('term');
        if (act === 'explorer') return launch('files');
        if (act === 'pma') return launch('pma');
        if (act === 'netstat') {
          drawer = drawer?.kind === 'netstat' ? null : { kind: 'netstat' };
          if (drawer) addXaLog('main', 'Executed Netstat port inspection');
          render();
        }
        if (act === 'config') {
          drawer = drawer?.kind === 'appcfg' ? null : { kind: 'appcfg' };
          render();
        }
      });

      const closeBtn = $('[data-xclose]', el);
      if (closeBtn) closeBtn.onclick = () => { drawer = null; render(); };

      const clrBtn = $('[data-xclr]', el);
      if (clrBtn) clrBtn.onclick = () => { xaLogs.length = 0; render(); };
    };

    render();
  }

  /* =====================================================================
     2. phpMyAdmin (pma)
     ===================================================================== */
  function buildSqlDump(tables, includeDrop) {
    const lines = [
      '-- phpMyAdmin SQL Dump',
      '-- version 5.2.1 (DBA Life Simulator)',
      '-- Host: localhost:3306',
      `-- Generation Time: ${new Date().toISOString()}`,
      '-- Database: `dba_life`',
      ''
    ];
    for (const tbl of tables) {
      const schemaRow = engine.q("SELECT sql FROM sqlite_master WHERE type='table' AND name=?", [tbl]).values[0];
      if (!schemaRow || !schemaRow[0]) continue;
      lines.push(`-- --------------------------------------------------------`);
      lines.push(`-- Table structure for table ${bIdent(tbl)}`);
      lines.push(`-- --------------------------------------------------------`);
      if (includeDrop) lines.push(`DROP TABLE IF EXISTS ${bIdent(tbl)};`);
      lines.push(schemaRow[0] + ';');
      lines.push('');

      const data = engine.q(`SELECT * FROM ${qIdent(tbl)}`);
      if (data.values.length) {
        lines.push(`-- Dumping data for table ${bIdent(tbl)}`);
        const colList = data.columns.map(bIdent).join(', ');
        for (const row of data.values) {
          const vals = row.map(v => {
            if (v === null || v === undefined) return 'NULL';
            if (typeof v === 'number') return Number.isFinite(v) ? String(v) : 'NULL';
            return "'" + String(v).replace(/'/g, "''") + "'";
          }).join(', ');
          lines.push(`INSERT INTO ${bIdent(tbl)} (${colList}) VALUES (${vals});`);
        }
        lines.push('');
      }
    }
    return lines.join('\n');
  }

  function pma(el) {
    ensureCss();
    el.style.padding = '0';
    loadEngine();
    const xa = getXamppState();

    const state = el._pma ||= {
      tbl: null,
      tab: 'browse',
      filter: '',
      sideOpen: false,
      sqlDraft: null,
      sqlOut: null,
      sqlErr: '',
      insertErr: '',
      opMsg: '',
      exportScope: 'db',
      exportDrop: false
    };

    const render = () => {
      loadEngine();

      // Autentik error #2002 jika MySQL dimatikan di XAMPP / Herd
      if (P.xampp && P.xampp.mysql === false) {
        el.innerHTML = `<div class="pma-app" style="overflow:auto;padding:12px">
          <div class="pma-refused">
            <div class="pma-refused-hd"><i class="fa-solid fa-database"></i> phpMyAdmin</div>
            <div class="pma-refused-bd">
              <div class="pma-err">
                <b><i class="fa-solid fa-triangle-exclamation"></i> Error — MySQL said:</b>
                #2002 - No connection could be made because the target machine actively refused it.<br>
                <span style="color:#991b1b;font-family:ui-monospace,Consolas,monospace;font-size:11px">mysqli::real_connect(): (HY000/2002): Connection refused (localhost:3306)</span>
              </div>
              <p style="margin:0 0 12px;color:#475569;font-size:12.5px">
                Server MySQL pada <code>localhost:3306</code> sedang tidak berjalan. Jalankan layanan MySQL melalui XAMPP Control Panel agar phpMyAdmin dapat terhubung ke database <b>dba_life</b>.
              </p>
              <div style="display:flex;gap:8px;flex-wrap:wrap">
                <button class="pma-btn pri" id="pmaStartMysql"><i class="fa-solid fa-play"></i> Jalankan MySQL di XAMPP</button>
                <button class="pma-btn" id="pmaOpenXa"><i class="fa-solid fa-server"></i> Buka XAMPP</button>
              </div>
            </div>
          </div>
        </div>`;
        $('#pmaStartMysql', el).onclick = () => {
          setMysqlRunning(true, 'pma');
          beep('ok');
          toast('MySQL berhasil dijalankan di XAMPP (Port 3306)');
          render();
        };
        $('#pmaOpenXa', el).onclick = () => launch('xampp');
        return;
      }

      const tables = listUserTables();
      if (state.tbl && !tables.includes(state.tbl)) state.tbl = null;
      if (!state.tbl && tables.length && state.tab !== 'db' && state.tab !== 'sql' && state.tab !== 'export') {
        state.tbl = tables[0];
      }

      const filteredTables = tables.filter(t => t.toLowerCase().includes((state.filter || '').toLowerCase()));
      const tabs = [
        ['browse', 'Browse', 'fa-table'],
        ['structure', 'Structure', 'fa-table-columns'],
        ['sql', 'SQL', 'fa-code'],
        ['insert', 'Insert', 'fa-plus'],
        ['export', 'Export', 'fa-file-export'],
        ['operations', 'Operations', 'fa-wrench']
      ];

      let bodyHtml = '';
      const tbl = state.tbl;

      if (state.opMsg) {
        bodyHtml += `<div class="pma-ok"><i class="fa-solid fa-circle-check"></i> ${esc(state.opMsg)}</div>`;
      }

      if (state.tab === 'db' || (!tbl && ['browse', 'structure', 'insert', 'operations'].includes(state.tab))) {
        bodyHtml += `<div class="pma-card">
          <h4><i class="fa-solid fa-database"></i> Database: dba_life (${tables.length} tabel)</h4>
          ${tables.length ? `<div class="pma-tscroll"><table class="pma-tbl">
            <thead><tr><th>Table</th><th>Action</th><th>Rows</th><th>Engine</th><th>Collation</th></tr></thead>
            <tbody>
              ${tables.map(t => `<tr>
                <td><button class="pma-crumb-btn" data-ptbl="${esc(t)}"><i class="fa-solid fa-table"></i> ${esc(t)}</button></td>
                <td>
                  <div style="display:flex;gap:4px">
                    <button class="pma-btn sm" data-pgo="${esc(t)}:browse">Browse</button>
                    <button class="pma-btn sm" data-pgo="${esc(t)}:structure">Structure</button>
                    <button class="pma-btn sm" data-pgo="${esc(t)}:insert">Insert</button>
                    <button class="pma-btn sm" data-pgo="${esc(t)}:operations">Ops</button>
                  </div>
                </td>
                <td class="xa-mono">${tableRowCount(t)}</td>
                <td>InnoDB</td>
                <td class="xa-mono">utf8mb4_general_ci</td>
              </tr>`).join('')}
            </tbody>
          </table></div>` : `<div style="color:#64748b">Belum ada tabel di database <b>dba_life</b>. Buka tab <b>SQL</b> untuk membuat tabel baru.</div>`}
        </div>`;
      } else if (state.tab === 'browse') {
        const t0 = performance.now();
        let res, total = 0, err = '';
        try {
          total = tableRowCount(tbl);
          res = engine.q(`SELECT * FROM ${qIdent(tbl)} LIMIT 50`);
        } catch (e) {
          err = e.message;
        }
        const elapsed = ((performance.now() - t0) / 1000).toFixed(4);
        const infoCols = (() => { try { return engine.q(`PRAGMA table_info(${qIdent(tbl)})`).values; } catch { return []; } })();
        const pkCol = infoCols.find(c => c[5] > 0);
        const pkIdx = pkCol ? res?.columns?.indexOf(pkCol[1]) : -1;

        if (err) {
          bodyHtml += `<div class="pma-err"><b>SQL Error</b>${esc(err)}</div>`;
        } else {
          const shown = res.values.length;
          bodyHtml += `<div class="pma-ok">
            <i class="fa-solid fa-circle-check"></i> Showing rows ${shown ? `0 - ${shown - 1}` : '0'} (${total} total, Query took ${elapsed} seconds.)
          </div>
          <div class="pma-sqlbox">SELECT * FROM ${bIdent(tbl)} LIMIT 50;</div>
          ${shown ? `<div class="pma-tscroll"><table class="pma-tbl">
            <thead><tr>
              ${pkIdx >= 0 ? '<th>Aksi</th>' : ''}
              ${res.columns.map(c => `<th>${esc(c)}</th>`).join('')}
            </tr></thead>
            <tbody>
              ${res.values.map((row, ri) => `<tr>
                ${pkIdx >= 0 ? `<td><button class="pma-btn sm" data-pdelrow="${ri}" title="Hapus baris ini" style="color:#dc2626"><i class="fa-solid fa-trash"></i></button></td>` : ''}
                ${row.map(v => `<td>${v === null ? '<span class="pma-null">NULL</span>' : esc(v)}</td>`).join('')}
              </tr>`).join('')}
            </tbody>
          </table></div>` : `<div class="pma-card" style="color:#64748b"><i class="fa-solid fa-circle-info"></i> Tabel <b>${esc(tbl)}</b> kosong (0 baris). Klik tab <b>Insert</b> untuk menambah data.</div>`}`;
          el._pmaBrowseCache = { tbl, pkName: pkCol ? pkCol[1] : null, pkIdx, rows: res.values };
        }
      } else if (state.tab === 'structure') {
        const cols = engine.q(`PRAGMA table_info(${qIdent(tbl)})`).values;
        const idxs = (() => { try { return engine.q(`PRAGMA index_list(${qIdent(tbl)})`).values; } catch { return []; } })();
        const fks = (() => { try { return engine.q(`PRAGMA foreign_key_list(${qIdent(tbl)})`).values; } catch { return []; } })();
        bodyHtml += `<div class="pma-tscroll"><table class="pma-tbl">
          <thead><tr><th>#</th><th>Name</th><th>Type</th><th>Null</th><th>Default</th><th>Key / Extra</th></tr></thead>
          <tbody>
            ${cols.map(c => {
              const [cid, name, type, notnull, dflt, pk] = c;
              const isAuto = pk === 1 && /int/i.test(type || '');
              return `<tr>
                <td class="xa-mono">${cid + 1}</td>
                <td>${pk ? '<i class="fa-solid fa-key pma-pk" title="PRIMARY KEY"></i>' : ''}<b>${esc(name)}</b></td>
                <td class="xa-mono">${esc(type || 'TEXT')}</td>
                <td>${notnull ? 'No' : 'Yes'}</td>
                <td class="xa-mono">${dflt === null ? '<span class="pma-null">None</span>' : esc(dflt)}</td>
                <td>${pk ? '<span class="pma-btn sm" style="pointer-events:none;background:#fef3c7;border-color:#fcd34d;color:#92400e">PRIMARY</span> ' : ''}${isAuto ? '<span style="color:#64748b;font-size:11px">AUTO_INCREMENT</span>' : ''}</td>
              </tr>`;
            }).join('')}
          </tbody>
        </table></div>
        <div class="pma-card">
          <h4><i class="fa-solid fa-list"></i> Indexes &amp; Relations</h4>
          <div style="font-size:12px;color:#475569;display:flex;gap:14px;flex-wrap:wrap">
            <span><b>Total Rows:</b> ${tableRowCount(tbl)}</span>
            <span><b>Indexes:</b> ${idxs.length ? idxs.map(i => esc(i[1])).join(', ') : 'PRIMARY'}</span>
            <span><b>Foreign Keys:</b> ${fks.length ? fks.map(f => `${esc(f[3])} -&gt; ${esc(f[2])}(${esc(f[4])})`).join(', ') : 'Tidak ada'}</span>
          </div>
        </div>`;
      } else if (state.tab === 'sql') {
        const target = tbl || tables[0] || 'pelanggan';
        const draft = state.sqlDraft === null ? `SELECT * FROM ${bIdent(target)} LIMIT 50;` : state.sqlDraft;
        bodyHtml += `<div class="pma-card">
          <h4><i class="fa-solid fa-code"></i> Run SQL query/queries on database <code>dba_life</code></h4>
          <div class="pma-snips">
            <button class="pma-btn sm" data-psnip="sel">SELECT *</button>
            <button class="pma-btn sm" data-psnip="cnt">COUNT(*)</button>
            <button class="pma-btn sm" data-psnip="show">SHOW TABLES</button>
            <button class="pma-btn sm" data-psnip="clr"><i class="fa-solid fa-eraser"></i> Clear</button>
          </div>
          <textarea class="pma-ta" id="pmaSqlTa" spellcheck="false" autocapitalize="off" placeholder="Tulis query SQL... (Ctrl+Enter untuk menjalankan)">${esc(draft)}</textarea>
          <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:8px">
            <button class="pma-btn pri" id="pmaSqlGo"><i class="fa-solid fa-play"></i> Go</button>
          </div>
        </div>`;
        if (state.sqlErr) {
          bodyHtml += `<div class="pma-err"><b><i class="fa-solid fa-circle-xmark"></i> MySQL said:</b>#1064 / SQL Error: ${esc(state.sqlErr)}</div>`;
        } else if (Array.isArray(state.sqlOut)) {
          bodyHtml += state.sqlOut.map(r => {
            if (r.message) return `<div class="pma-ok"><i class="fa-solid fa-circle-check"></i> ${esc(r.message)}</div>`;
            return `<div class="pma-ok"><i class="fa-solid fa-circle-check"></i> Query berhasil (${r.values.length} baris).</div>
              <div class="pma-tscroll"><table class="pma-tbl">
                <thead><tr>${r.columns.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead>
                <tbody>${r.values.slice(0, 200).map(row => `<tr>${row.map(v => `<td>${v === null ? '<span class="pma-null">NULL</span>' : esc(v)}</td>`).join('')}</tr>`).join('')}</tbody>
              </table></div>`;
          }).join('');
        }
      } else if (state.tab === 'insert') {
        const cols = engine.q(`PRAGMA table_info(${qIdent(tbl)})`).values;
        bodyHtml += `${state.insertErr ? `<div class="pma-err"><b><i class="fa-solid fa-circle-xmark"></i> Gagal Insert</b>${esc(state.insertErr)}</div>` : ''}
        <form id="pmaInsForm" class="pma-card">
          <h4><i class="fa-solid fa-plus"></i> Insert into table <code>${esc(tbl)}</code></h4>
          <div class="pma-tscroll"><table class="pma-tbl">
            <thead><tr><th>Column</th><th>Type</th><th>Null</th><th>Value</th></tr></thead>
            <tbody>
              ${cols.map((c, idx) => {
                const [, name, type, notnull, dflt, pk] = c;
                const isNum = /\b(int|real|float|double|dec|num)\b/i.test(type || '');
                const isAuto = pk === 1 && /int/i.test(type || '');
                return `<tr>
                  <td>${pk ? '<i class="fa-solid fa-key pma-pk"></i>' : ''}<b>${esc(name)}</b></td>
                  <td class="xa-mono">${esc(type || 'TEXT')}</td>
                  <td style="text-align:center">${notnull || pk ? '<span class="pma-null">—</span>' : `<input type="checkbox" data-pnull="${idx}" style="width:auto">`}</td>
                  <td><input class="pma-in" name="col_${idx}" type="${isNum ? 'number' : 'text'}" ${isNum ? 'step="any"' : ''} placeholder="${isAuto ? '(auto_increment - boleh kosong)' : (dflt !== null ? 'Default: ' + esc(dflt) : 'Masukkan nilai...')}"></td>
                </tr>`;
              }).join('')}
            </tbody>
          </table></div>
          <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:8px">
            <button type="submit" class="pma-btn pri"><i class="fa-solid fa-check"></i> Go (Insert)</button>
          </div>
        </form>`;
      } else if (state.tab === 'export') {
        const scope = (state.exportScope === 'table' && tbl) ? 'table' : 'db';
        const dumpTables = scope === 'table' ? [tbl] : tables;
        const sqlDump = buildSqlDump(dumpTables, !!state.exportDrop);
        const filename = scope === 'table' ? `${tbl}.sql` : 'dba_life.sql';
        bodyHtml += `<div class="pma-card">
          <h4><i class="fa-solid fa-file-export"></i> Exporting tables from <code>dba_life</code></h4>
          <div style="display:flex;gap:14px;flex-wrap:wrap;margin-bottom:10px;align-items:center">
            <label style="display:inline-flex;align-items:center;gap:5px;cursor:pointer">
              <input type="radio" name="pexp" value="db" ${scope === 'db' ? 'checked' : ''} style="width:auto"> Seluruh database (<b>dba_life</b>, ${tables.length} tabel)
            </label>
            ${tbl ? `<label style="display:inline-flex;align-items:center;gap:5px;cursor:pointer">
              <input type="radio" name="pexp" value="table" ${scope === 'table' ? 'checked' : ''} style="width:auto"> Hanya tabel <b>${esc(tbl)}</b>
            </label>` : ''}
            <label style="display:inline-flex;align-items:center;gap:5px;cursor:pointer">
              <input type="checkbox" id="pmaExpDrop" ${state.exportDrop ? 'checked' : ''} style="width:auto"> Sertakan <code>DROP TABLE IF EXISTS</code>
            </label>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px">
            <button class="pma-btn pri" id="pmaExpDl"><i class="fa-solid fa-download"></i> Export &amp; Unduh ${esc(filename)}</button>
            <button class="pma-btn" id="pmaExpCp"><i class="fa-solid fa-copy"></i> Salin SQL</button>
          </div>
          <pre class="xa-pre" style="max-height:220px">${esc(sqlDump)}</pre>
        </div>`;
        el._pmaDump = { filename, sqlDump };
      } else if (state.tab === 'operations') {
        bodyHtml += `<div class="pma-card">
          <h4><i class="fa-solid fa-wrench"></i> Table options — <code>${esc(tbl)}</code></h4>
          <form id="pmaRenForm" style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
            <label style="font-weight:600">Rename table to:</label>
            <input class="pma-in" id="pmaRenIn" value="${esc(tbl)}" style="max-width:220px!important" pattern="[A-Za-z_][A-Za-z0-9_]*">
            <button type="submit" class="pma-btn pri"><i class="fa-solid fa-check"></i> Go</button>
          </form>
        </div>
        <div class="pma-card danger">
          <h4><i class="fa-solid fa-triangle-exclamation"></i> Delete data or table</h4>
          <div style="display:flex;flex-direction:column;gap:8px">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">
              <div><b>Empty the table (TRUNCATE)</b><div style="font-size:11.5px;color:#7f1d1d">Menghapus seluruh baris di <code>${esc(tbl)}</code> (struktur tabel tetap ada).</div></div>
              <button class="pma-btn dan" id="pmaTrunc"><i class="fa-solid fa-eraser"></i> Empty (TRUNCATE)</button>
            </div>
            <hr style="border:0;border-top:1px solid #fecaca">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">
              <div><b>Delete the table (DROP)</b><div style="font-size:11.5px;color:#7f1d1d">Menghapus tabel <code>${esc(tbl)}</code> beserta seluruh datanya secara permanen.</div></div>
              <button class="pma-btn dan" id="pmaDrop"><i class="fa-solid fa-trash"></i> Drop Table</button>
            </div>
          </div>
        </div>`;
      }

      el.innerHTML = `<div class="pma-app">
        <div class="pma-shell">
          <aside class="pma-side ${state.sideOpen ? 'open' : ''}">
            <div class="pma-brand">
              <div class="pma-brand-logo"><i class="fa-solid fa-database"></i> php<span>MyAdmin</span></div>
              <button class="pma-menu-btn" data-pside title="Tutup sidebar"><i class="fa-solid fa-xmark"></i></button>
            </div>
            <div class="pma-side-tools">
              <button class="pma-ibtn" data-phome title="Database Overview"><i class="fa-solid fa-house"></i></button>
              <button class="pma-ibtn" data-pref title="Refresh Schema"><i class="fa-solid fa-rotate-right"></i></button>
              <button class="pma-ibtn" data-psql title="SQL Query"><i class="fa-solid fa-code"></i> SQL</button>
              <button class="pma-ibtn" data-pxa title="XAMPP Control Panel" style="margin-left:auto"><i class="fa-solid fa-server"></i></button>
            </div>
            <div class="pma-filter">
              <input id="pmaFilter" value="${esc(state.filter)}" placeholder="Filter tabel..." aria-label="Filter tabel">
            </div>
            <div class="pma-tree">
              <div class="pma-node-srv"><i class="fa-solid fa-server"></i> localhost:3306</div>
              <button class="pma-node-db ${state.tab === 'db' ? 'on' : ''}" data-phome>
                <i class="fa-solid fa-chevron-down" style="font-size:10px"></i>
                <i class="fa-solid fa-database" style="color:#f89c0e"></i>
                dba_life <span style="margin-left:auto;font-size:10.5px;opacity:.7">(${tables.length})</span>
              </button>
              ${filteredTables.map(t => `<button class="pma-node-tbl ${tbl === t && state.tab !== 'db' ? 'on' : ''}" data-ptbl="${esc(t)}">
                <i class="fa-solid fa-table" style="font-size:11px"></i>
                <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(t)}</span>
                <span class="cnt">${tableRowCount(t)}</span>
              </button>`).join('') || '<div style="padding:8px 14px;color:#64748b;font-size:11.5px">Tidak ada tabel cocok</div>'}
            </div>
          </aside>
          <section class="pma-main">
            <div class="pma-crumb">
              <button class="pma-menu-btn" data-pside><i class="fa-solid fa-bars"></i> Tabel</button>
              <i class="fa-solid fa-server" style="color:#64748b"></i>
              <span>localhost:3306</span>
              <span class="sep">&raquo;</span>
              <button class="pma-crumb-btn" data-phome><i class="fa-solid fa-database"></i> dba_life</button>
              ${tbl && state.tab !== 'db' ? `<span class="sep">&raquo;</span><span style="font-weight:700;color:#0f172a"><i class="fa-solid fa-table" style="color:#235a81"></i> ${esc(tbl)}</span>` : ''}
            </div>
            <div class="pma-tabs">
              ${tabs.map(([id, label, icon]) => `<button class="pma-tab ${state.tab === id ? 'on' : ''}" data-ptab="${id}"><i class="fa-solid ${icon}"></i> ${label}</button>`).join('')}
            </div>
            <div class="pma-content">${bodyHtml}</div>
          </section>
        </div>
      </div>`;

      // Bindings Sidebar & Navigation
      $$('[data-pside]', el).forEach(b => b.onclick = () => { state.sideOpen = !state.sideOpen; render(); });
      $$('[data-phome]', el).forEach(b => b.onclick = () => { state.tab = 'db'; state.opMsg = ''; state.sideOpen = false; render(); });
      $('[data-pref]', el).onclick = () => { state.opMsg = ''; toast('Skema database disegarkan'); render(); };
      $('[data-psql]', el).onclick = () => { state.tab = 'sql'; state.opMsg = ''; state.sideOpen = false; render(); };
      $('[data-pxa]', el).onclick = () => launch('xampp');

      const flt = $('#pmaFilter', el);
      if (flt) flt.oninput = e => {
        state.filter = e.target.value;
        const pos = e.target.selectionStart;
        render();
        const f2 = $('#pmaFilter', el);
        if (f2) { f2.focus(); f2.setSelectionRange(pos, pos); }
      };

      $$('[data-ptbl]', el).forEach(b => b.onclick = () => {
        state.tbl = b.dataset.ptbl;
        if (state.tab === 'db') state.tab = 'browse';
        state.opMsg = '';
        state.insertErr = '';
        state.sideOpen = false;
        render();
      });

      $$('[data-pgo]', el).forEach(b => b.onclick = () => {
        const [t, tab] = b.dataset.pgo.split(':');
        state.tbl = t; state.tab = tab; state.opMsg = ''; state.insertErr = '';
        render();
      });

      $$('[data-ptab]', el).forEach(b => b.onclick = () => {
        state.tab = b.dataset.ptab;
        state.opMsg = '';
        state.insertErr = '';
        if (!state.tbl && tables.length && ['browse', 'structure', 'insert', 'operations'].includes(state.tab)) {
          state.tbl = tables[0];
        }
        render();
      });

      // Browse row delete
      $$('[data-pdelrow]', el).forEach(b => b.onclick = () => {
        const cache = el._pmaBrowseCache;
        if (!cache || !cache.pkName || cache.pkIdx < 0) return;
        const row = cache.rows[+b.dataset.pdelrow];
        if (!row) return;
        const pkVal = row[cache.pkIdx];
        if (!confirm(`Hapus baris dengan ${cache.pkName} = ${pkVal}?`)) return;
        try {
          engine.q(`DELETE FROM ${qIdent(cache.tbl)} WHERE ${qIdent(cache.pkName)} = ?`, [pkVal]);
          save(); safeRefresh('sql', 'erd', 'monitor', 'herd');
          beep('ok'); state.opMsg = `1 baris dihapus dari ${cache.tbl}.`;
          render();
        } catch (err) { toast(err.message, true); beep('err'); }
      });

      // SQL Tab bindings
      const sqlTa = $('#pmaSqlTa', el);
      if (sqlTa) {
        sqlTa.oninput = () => { state.sqlDraft = sqlTa.value; };
        const runSql = () => {
          const sql = sqlTa.value.trim();
          state.sqlDraft = sqlTa.value;
          if (!sql) return;
          engine.last = null;
          state.sqlErr = '';
          state.opMsg = '';
          try {
            const out = engine.run(sql);
            state.sqlOut = out;
            const isWrite = /\b(INSERT|UPDATE|DELETE|CREATE|DROP|ALTER|REPLACE|TRUNCATE|GRANT|REVOKE|SET|KILL|BACKUP|RESTORE)\b/i.test(sql) ||
              out.some(r => r && r.message);
            if (isWrite) {
              save();
              safeRefresh('sql', 'erd', 'users', 'monitor', 'backup', 'herd');
            }
            beep('ok');
          } catch (err) {
            state.sqlOut = null;
            state.sqlErr = err.message;
            beep('err');
          }
          render();
        };
        $('#pmaSqlGo', el).onclick = runSql;
        sqlTa.onkeydown = e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); runSql(); } };
        $$('[data-psnip]', el).forEach(b => b.onclick = () => {
          const target = tbl || tables[0] || 'pelanggan';
          const k = b.dataset.psnip;
          if (k === 'sel') state.sqlDraft = `SELECT * FROM ${bIdent(target)} LIMIT 50;`;
          if (k === 'cnt') state.sqlDraft = `SELECT COUNT(*) AS total FROM ${bIdent(target)};`;
          if (k === 'show') state.sqlDraft = 'SHOW TABLES;';
          if (k === 'clr') state.sqlDraft = '';
          render();
          $('#pmaSqlTa', el)?.focus();
        });
      }

      // Insert Form bindings
      const insForm = $('#pmaInsForm', el);
      if (insForm) {
        const cols = engine.q(`PRAGMA table_info(${qIdent(tbl)})`).values;
        $$('[data-pnull]', insForm).forEach(cb => cb.onchange = () => {
          const inp = insForm.elements['col_' + cb.dataset.pnull];
          if (inp) { inp.disabled = cb.checked; if (cb.checked) inp.value = ''; }
        });
        insForm.onsubmit = e => {
          e.preventDefault();
          const colNames = [], placeholders = [], params = [];
          cols.forEach((c, idx) => {
            const [, name, type, notnull, dflt, pk] = c;
            const isAuto = pk === 1 && /int/i.test(type || '');
            const nullCb = $(`[data-pnull="${idx}"]`, insForm);
            const inp = insForm.elements['col_' + idx];
            const rawVal = inp ? inp.value : '';
            if (nullCb && nullCb.checked) {
              colNames.push(qIdent(name)); placeholders.push('?'); params.push(null);
              return;
            }
            if (rawVal === '' && (isAuto || !notnull || dflt !== null)) return;
            colNames.push(qIdent(name));
            placeholders.push('?');
            const isNum = /\b(int|real|float|double|dec|num)\b/i.test(type || '');
            params.push(isNum && rawVal !== '' && !Number.isNaN(Number(rawVal)) ? Number(rawVal) : rawVal);
          });
          try {
            const sql = colNames.length
              ? `INSERT INTO ${qIdent(tbl)} (${colNames.join(', ')}) VALUES (${placeholders.join(', ')})`
              : `INSERT INTO ${qIdent(tbl)} DEFAULT VALUES`;
            engine.q(sql, params);
            save();
            safeRefresh('sql', 'erd', 'monitor', 'herd');
            beep('ok');
            state.insertErr = '';
            state.tab = 'browse';
            state.opMsg = `1 baris baru berhasil dimasukkan ke tabel ${tbl}.`;
            toast(`Data ditambahkan ke ${tbl}`);
            render();
          } catch (err) {
            state.insertErr = err.message;
            beep('err');
            render();
          }
        };
      }

      // Export bindings
      $$('input[name="pexp"]', el).forEach(r => r.onchange = () => { state.exportScope = r.value; render(); });
      const expDrop = $('#pmaExpDrop', el);
      if (expDrop) expDrop.onchange = () => { state.exportDrop = expDrop.checked; render(); };
      const expDl = $('#pmaExpDl', el);
      if (expDl) expDl.onclick = () => {
        const d = el._pmaDump;
        if (!d) return;
        downloadFile(d.filename, d.sqlDump);
        beep('ok');
        toast(`Berhasil mengekspor ${d.filename}`);
      };
      const expCp = $('#pmaExpCp', el);
      if (expCp) expCp.onclick = () => {
        const d = el._pmaDump;
        if (!d) return;
        navigator.clipboard?.writeText(d.sqlDump).then(() => toast('Dump SQL disalin ke clipboard')).catch(() => toast('Gagal menyalin otomatis', true));
      };

      // Operations bindings
      const renForm = $('#pmaRenForm', el);
      if (renForm) renForm.onsubmit = e => {
        e.preventDefault();
        const nextName = ($('#pmaRenIn', el)?.value || '').trim();
        if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(nextName) || nextName.startsWith('_')) {
          return toast('Nama tabel harus huruf/angka/_ dan tidak diawali _', true);
        }
        if (nextName === tbl) return;
        try {
          engine.q(`ALTER TABLE ${qIdent(tbl)} RENAME TO ${qIdent(nextName)}`);
          state.tbl = nextName;
          state.opMsg = `Tabel berhasil diubah namanya menjadi ${nextName}.`;
          save(); safeRefresh('sql', 'erd', 'monitor', 'herd');
          beep('ok');
          render();
        } catch (err) { toast(err.message, true); beep('err'); }
      };

      const truncBtn = $('#pmaTrunc', el);
      if (truncBtn) truncBtn.onclick = () => {
        if (!confirm(`Kosongkan seluruh data pada tabel "${tbl}" (TRUNCATE)?`)) return;
        try {
          engine.q(`DELETE FROM ${qIdent(tbl)}`);
          save(); safeRefresh('sql', 'erd', 'monitor', 'herd');
          beep('ok');
          state.opMsg = `MySQL returned an empty result set — tabel ${tbl} dikosongkan.`;
          toast(`Tabel ${tbl} dikosongkan`);
          render();
        } catch (err) { toast(err.message, true); beep('err'); }
      };

      const dropBtn = $('#pmaDrop', el);
      if (dropBtn) dropBtn.onclick = () => {
        if (!confirm(`Hapus permanen tabel "${tbl}" (DROP TABLE)? Tindakan ini tidak bisa dibatalkan!`)) return;
        try {
          engine.q(`DROP TABLE ${qIdent(tbl)}`);
          save(); safeRefresh('sql', 'erd', 'monitor', 'herd');
          beep('ok');
          const rest = listUserTables();
          state.tbl = rest[0] || null;
          state.tab = rest.length ? 'browse' : 'db';
          state.opMsg = `Tabel ${tbl} berhasil dihapus (DROP TABLE).`;
          toast(`Tabel ${tbl} dihapus`);
          render();
        } catch (err) { toast(err.message, true); beep('err'); }
      };
    };

    render();
  }

  /* =====================================================================
     3. LARAVEL HERD (herd)
     ===================================================================== */
  const PHP_VERSIONS = [
    { ver: '8.4', full: '8.4.2', badge: 'Latest', note: 'Property hooks, asymmetric visibility, JIT improvements' },
    { ver: '8.3', full: '8.3.14', badge: 'Recommended', note: 'Typed class constants, json_validate(), Laravel 11 default' },
    { ver: '8.2', full: '8.2.26', badge: 'Security', note: 'Readonly classes, DNF types, stable production runtime' },
    { ver: '8.1', full: '8.1.31', badge: 'Legacy', note: 'Enums, fibers, readonly properties' }
  ];

  function herd(el) {
    ensureCss();
    el.style.padding = '0';
    loadEngine();

    const state = el._hd ||= {
      tab: 'dashboard',
      termLines: [
        { cls: 'hd-line-info', text: 'Laravel Herd CLI v1.12.0 — Artisan & PHP Environment Ready.' },
        { cls: 'hd-line-dim', text: 'Ketik "help" untuk daftar perintah Artisan, Herd, Composer, atau Tinker.' }
      ],
      hist: [],
      hi: 0,
      tinker: false
    };

    const printTerm = (text, cls = '') => {
      state.termLines.push({ text: String(text), cls });
      if (state.termLines.length > 160) state.termLines.shift();
    };

    const runSqlForTinker = sql => {
      loadEngine();
      if (getXamppState().mysql === false) {
        throw new Error("SQLSTATE[HY000] [2002] Connection refused (Connection: mysql, SQL: " + sql + ")");
      }
      const res = engine.run(sql);
      const isWrite = /\b(INSERT|UPDATE|DELETE|CREATE|DROP|ALTER|REPLACE|TRUNCATE)\b/i.test(sql) || res.some(r => r && r.message);
      if (isWrite) {
        save();
        safeRefresh('pma', 'sql', 'erd', 'monitor');
      }
      const last = res[res.length - 1];
      if (!last) return '[]';
      if (last.message) return `=> "${last.message}"`;
      const objs = last.values.slice(0, 30).map(row => {
        const o = {};
        last.columns.forEach((c, i) => { o[c] = row[i]; });
        return o;
      });
      return '=> ' + JSON.stringify(objs, null, 2) + (last.values.length > 30 ? `\n// ... (${last.values.length - 30} baris lainnya)` : '');
    };

    const execHerdCmd = rawLine => {
      const hd = getHerdState();
      const line = rawLine.trim();
      if (!line) return;
      state.hist.push(line);
      state.hi = state.hist.length;

      // Mode interaktif PsySH Tinker
      if (state.tinker) {
        printTerm('>>> ' + line, 'hd-line-info');
        if (/^(exit|quit|q)$/i.test(line)) {
          state.tinker = false;
          printTerm('Exit:  Goodbye.', 'hd-line-dim');
          return;
        }
        const mSel = line.match(/^DB::select\(\s*(['"])([\s\S]+?)\1\s*\)\s*;?$/i);
        if (mSel) {
          try { printTerm(runSqlForTinker(mSel[2]), 'hd-line-ok'); beep('ok'); }
          catch (err) { printTerm(err.message, 'hd-line-err'); beep('err'); }
          return;
        }
        const mTbl = line.match(/^DB::table\(\s*['"]([A-Za-z_][A-Za-z0-9_]*)['"]\s*\)->(get|count|first)\(\s*\)\s*;?$/i);
        if (mTbl) {
          const [, tbl, fn] = mTbl;
          const sql = fn.toLowerCase() === 'count'
            ? `SELECT COUNT(*) AS count FROM ${qIdent(tbl)}`
            : fn.toLowerCase() === 'first'
              ? `SELECT * FROM ${qIdent(tbl)} LIMIT 1`
              : `SELECT * FROM ${qIdent(tbl)} LIMIT 25`;
          try { printTerm(runSqlForTinker(sql), 'hd-line-ok'); beep('ok'); }
          catch (err) { printTerm(err.message, 'hd-line-err'); beep('err'); }
          return;
        }
        if (/^help$/i.test(line)) {
          printTerm("Contoh Tinker:\n  DB::select('SELECT * FROM pelanggan LIMIT 5')\n  DB::table('pelanggan')->count()\n  DB::table('pelanggan')->get()\n  exit", 'hd-line-dim');
          return;
        }
        printTerm(`ParseError: Gunakan DB::select('SQL'), DB::table('tabel')->get(), atau ketik "exit".`, 'hd-line-err');
        return;
      }

      printTerm(`dba@herd ~/Herd/dba-life $ ${line}`, 'hd-line-info');

      if (/^clear$/i.test(line)) {
        state.termLines.length = 0;
        return;
      }

      if (/^help$/i.test(line)) {
        printTerm([
          'Perintah yang tersedia:',
          '  php -v                            Cek versi PHP aktif di Herd',
          '  php artisan --version             Versi Laravel Framework',
          '  php artisan migrate               Jalankan migrasi ke database live',
          '  php artisan migrate:status        Cek status tabel migrations',
          '  php artisan make:model Nama -m    Buat Model (+ migrasi opsional -m)',
          '  php artisan make:migration nama   Buat file migrasi baru',
          '  php artisan route:list            Tampilkan daftar route aplikasi',
          '  php artisan db:show               Tampilkan tabel live & jumlah baris',
          '  php artisan tinker                Masuk mode Tinker (DB::select)',
          "  DB::select('SELECT ...')          Jalankan query SQL langsung",
          '  composer -V                       Cek versi Composer',
          '  herd links                        Daftar situs .test yang diparkir',
          '  clear                             Bersihkan layar terminal'
        ].join('\n'));
        return;
      }

      // Direct DB::select('...') di prompt utama
      const directDb = line.match(/^DB::select\(\s*(['"])([\s\S]+?)\1\s*\)\s*;?$/i);
      if (directDb) {
        try { printTerm(runSqlForTinker(directDb[2]), 'hd-line-ok'); beep('ok'); }
        catch (err) { printTerm(err.message, 'hd-line-err'); beep('err'); }
        return;
      }

      // php -v
      if (/^php\s+(-v|--version)$/i.test(line)) {
        const pv = PHP_VERSIONS.find(p => p.ver === hd.php) || PHP_VERSIONS[1];
        printTerm(`PHP ${pv.full} (cli) (built: Nov 20 2024 14:22:10) (NTS)\nCopyright (c) The PHP Group\nZend Engine v4.${pv.ver.split('.')[1]}.0, Copyright (c) Zend Technologies\n    with Zend OPcache v${pv.full}, Copyright (c), by Zend Technologies`);
        return;
      }

      // composer -V
      if (/^composer\s+(-V|--version)$/i.test(line)) {
        const pv = PHP_VERSIONS.find(p => p.ver === hd.php) || PHP_VERSIONS[1];
        printTerm(`Composer version 2.8.4 2024-12-11 11:57:47\nPHP version ${pv.full} (/Users/dba/.config/herd/bin/php${hd.php.replace('.', '')})`);
        return;
      }

      // herd links / herd --version / herd php
      if (/^herd\s+links$/i.test(line)) {
        const pad = (s, n) => String(s).padEnd(n, ' ');
        const rows = hd.sites.map(s =>
          `| ${pad(s.name, 14)} | ${s.tls ? ' X ' : '   '} | ${pad((s.tls ? 'https://' : 'http://') + s.name + '.test', 26)} | ${pad('~/Herd/' + s.name, 18)} | ${pad('PHP ' + (s.php || hd.php), 7)} |`
        );
        const sep = '+----------------+-----+----------------------------+--------------------+---------+';
        printTerm([sep, '| Site           | SSL | URL                        | Path               | PHP     |', sep, ...rows, sep].join('\n'));
        return;
      }
      if (/^herd\s+(-V|--version)$/i.test(line)) {
        printTerm('Laravel Herd v1.12.0 (Nginx 1.27, Dnsmasq 2.90)');
        return;
      }

      // php artisan --version / -V
      if (/^php\s+artisan\s+(--version|-V)$/i.test(line)) {
        printTerm('Laravel Framework 11.34.2');
        return;
      }

      // php artisan migrate
      if (/^php\s+artisan\s+migrate$/i.test(line)) {
        loadEngine();
        if (getXamppState().mysql === false) {
          printTerm("SQLSTATE[HY000] [2002] Connection refused (Connection: mysql, Host: 127.0.0.1:3306)\nJalankan MySQL di tab Services atau XAMPP terlebih dahulu.", 'hd-line-err');
          beep('err');
          return;
        }
        engine.q('CREATE TABLE IF NOT EXISTS migrations (id INTEGER PRIMARY KEY AUTOINCREMENT, migration TEXT NOT NULL, batch INTEGER NOT NULL)');
        const existing = new Set(engine.q('SELECT migration FROM migrations').values.map(r => r[0]));
        const nextBatch = (Number(engine.one('SELECT COALESCE(MAX(batch), 0) FROM migrations')) || 0) + 1;

        const defaultMigs = [
          { name: '0001_01_01_000000_create_users_table', table: null },
          { name: '0001_01_01_000001_create_cache_table', table: null },
          { name: '0001_01_01_000002_create_jobs_table', table: null }
        ];
        const pending = Array.isArray(hd.pendingMigrations) ? hd.pendingMigrations : [];
        const toRun = [...defaultMigs, ...pending].filter(m => !existing.has(m.name));

        if (!toRun.length) {
          printTerm('  INFO  Nothing to migrate.', 'hd-line-dim');
          return;
        }
        const out = ['  INFO  Running migrations.', ''];
        for (const m of toRun) {
          if (m.table && /^[A-Za-z_][A-Za-z0-9_]*$/.test(m.table)) {
            engine.q(`CREATE TABLE IF NOT EXISTS ${qIdent(m.table)} (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT, created_at TEXT DEFAULT CURRENT_TIMESTAMP)`);
          }
          engine.q('INSERT INTO migrations (migration, batch) VALUES (?, ?)', [m.name, nextBatch]);
          const dots = '.'.repeat(Math.max(4, 52 - m.name.length));
          out.push(`  ${m.name} ${dots} 12ms DONE`);
        }
        hd.pendingMigrations = [];
        save();
        safeRefresh('pma', 'sql', 'erd', 'monitor');
        beep('ok');
        printTerm(out.join('\n'), 'hd-line-ok');
        return;
      }

      // php artisan migrate:status
      if (/^php\s+artisan\s+migrate:status$/i.test(line)) {
        loadEngine();
        const hasMig = engine.one("SELECT 1 FROM sqlite_master WHERE type='table' AND name='migrations'");
        if (!hasMig) {
          printTerm('  INFO  Migration table not found. Jalankan "php artisan migrate".', 'hd-line-dim');
          return;
        }
        const rows = engine.q('SELECT migration, batch FROM migrations ORDER BY id').values;
        const lines = ['  Migration name                                       Batch / Status'];
        rows.forEach(([n, b]) => lines.push(`  ${String(n).padEnd(52, '.')} [${b}] Ran`));
        (hd.pendingMigrations || []).forEach(p => lines.push(`  ${String(p.name).padEnd(52, '.')} Pending`));
        printTerm(lines.join('\n'));
        return;
      }

      // php artisan (tanpa subperintah)
      if (/^php\s+artisan$/i.test(line)) {
        printTerm('Laravel Framework 11.34.2\n\nUsage:\n  php artisan <command> [options]\n\nCommands:\n  db:show          Display live tables and row counts\n  make:migration   Create a new migration file\n  make:model       Create a new Eloquent model class (-m for migration)\n  migrate          Run database migrations\n  migrate:status   Show status of each migration\n  route:list       List all registered routes\n  tinker           Interact with database via DB::select(...)');
        return;
      }

      // php artisan make:model Nama [-m] atau make:model -m Nama
      const mModel = line.match(/^php\s+artisan\s+make:model\s+(.+)$/i);
      if (mModel) {
        const toks = mModel[1].trim().split(/\s+/);
        const nameTok = toks.find(t => !t.startsWith('-') && /^[A-Za-z][A-Za-z0-9_]*$/.test(t));
        if (!nameTok) {
          printTerm('ERROR  Nama model tidak valid. Contoh: php artisan make:model Produk -m', 'hd-line-err');
          beep('err');
          return;
        }
        const modelName = nameTok[0].toUpperCase() + nameTok.slice(1);
        const withMig = toks.some(t => /^(-[a-z]*m[a-z]*|--migration)$/i.test(t));
        hd.models ||= [];
        if (!hd.models.includes(modelName)) hd.models.push(modelName);
        const out = [`  INFO  Model [app/Models/${modelName}.php] created successfully.`];
        if (withMig) {
          const tblName = modelName.toLowerCase().endsWith('s') ? modelName.toLowerCase() : modelName.toLowerCase() + 's';
          const stamp = new Date().toISOString().replace(/[-:T]/g, '_').slice(0, 17);
          const migName = `${stamp}_create_${tblName}_table`;
          (hd.pendingMigrations ||= []).push({ name: migName, table: tblName });
          out.push(`  INFO  Migration [database/migrations/${migName}.php] created successfully.`);
        }
        save();
        beep('ok');
        printTerm(out.join('\n'), 'hd-line-ok');
        return;
      }

      // php artisan make:migration nama
      const mMig = line.match(/^php\s+artisan\s+make:migration\s+([A-Za-z0-9_]+)$/i);
      if (mMig) {
        const rawName = mMig[1].toLowerCase();
        const stamp = new Date().toISOString().replace(/[-:T]/g, '_').slice(0, 17);
        const migName = `${stamp}_${rawName}`;
        const createMatch = rawName.match(/^create_([a-z0-9_]+)_table$/);
        (hd.pendingMigrations ||= []).push({ name: migName, table: createMatch ? createMatch[1] : null });
        save();
        beep('ok');
        printTerm(`  INFO  Migration [database/migrations/${migName}.php] created successfully.`, 'hd-line-ok');
        return;
      }

      // php artisan route:list
      if (/^php\s+artisan\s+route:list$/i.test(line)) {
        const routes = [
          ['GET|HEAD', '/', 'HomeController@index'],
          ['GET|HEAD', 'api/health', 'HealthController@check'],
          ['GET|HEAD', 'dashboard', 'DashboardController@show'],
          ['GET|HEAD', 'products', 'ProductController@index'],
          ['POST', 'products', 'ProductController@store'],
          ['GET|HEAD', 'orders/{id}', 'OrderController@show'],
          ['GET|HEAD', 'up', 'Illuminate\\Foundation\\HealthCheck']
        ];
        (hd.models || []).forEach(m => {
          const slug = m.toLowerCase() + 's';
          routes.push(['GET|HEAD', slug, `${m}Controller@index`]);
          routes.push(['POST', slug, `${m}Controller@store`]);
        });
        const lines = routes.map(([meth, uri, act]) =>
          `  ${meth.padEnd(10)} ${uri.padEnd(18)} ${'.'.repeat(Math.max(3, 28 - uri.length))} ${act}`
        );
        lines.push('', `  Showing [${routes.length}] routes`);
        printTerm(lines.join('\n'));
        return;
      }

      // php artisan db:show
      if (/^php\s+artisan\s+db:show$/i.test(line)) {
        loadEngine();
        if (getXamppState().mysql === false) {
          printTerm("SQLSTATE[HY000] [2002] Connection refused (Host: 127.0.0.1:3306)", 'hd-line-err');
          beep('err');
          return;
        }
        const tbls = listUserTables();
        const ver = (() => { try { return engine.one('SELECT sqlite_version()'); } catch { return '8.0.39'; } })();
        const out = [
          `  MySQL 8.0 (SQLite Engine ${ver})`,
          '  Database ....................................... dba_life',
          '  Host ........................................... 127.0.0.1',
          '  Port ........................................... 3306',
          '  Username ....................................... root',
          `  Tables ......................................... ${tbls.length}`,
          '',
          '  Table                                            Rows'
        ];
        let totalRows = 0;
        for (const t of tbls) {
          const cnt = tableRowCount(t);
          totalRows += cnt;
          out.push(`  ${t.padEnd(48, '.')} ${cnt}`);
        }
        out.push('', `  Total rows across ${tbls.length} table(s): ${totalRows}`);
        printTerm(out.join('\n'), 'hd-line-ok');
        return;
      }

      // php artisan tinker [optional inline DB::select]
      const mTink = line.match(/^php\s+artisan\s+tinker(?:\s+(?:--execute=)?([\s\S]+))?$/i);
      if (mTink) {
        if (mTink[1]) {
          const expr = mTink[1].trim().replace(/^["']|["']$/g, '');
          const mSel = expr.match(/DB::select\(\s*(['"])([\s\S]+?)\1\s*\)/i);
          if (mSel) {
            try { printTerm(runSqlForTinker(mSel[2]), 'hd-line-ok'); beep('ok'); }
            catch (err) { printTerm(err.message, 'hd-line-err'); beep('err'); }
            return;
          }
        }
        state.tinker = true;
        printTerm("Psy Shell v0.12.4 (PHP " + hd.php + " — cli) by Justin Hileman\nKetik DB::select('SELECT ...'), DB::table('tabel')->get(), atau 'exit' untuk keluar.", 'hd-line-dim');
        return;
      }

      printTerm(`zsh: command not found: ${line.split(/\s+/)[0]} (ketik "help" untuk daftar perintah)`, 'hd-line-err');
    };

    const render = () => {
      loadEngine();
      const hd = getHerdState();
      const pv = PHP_VERSIONS.find(p => p.ver === hd.php) || PHP_VERSIONS[1];
      const tables = listUserTables();
      const svcList = [
        { id: 'mysql', name: 'MySQL 8.0', port: '3306', icon: 'fa-database', desc: 'Relational database server (tersinkron dengan XAMPP & phpMyAdmin)' },
        { id: 'redis', name: 'Redis 7.2', port: '6379', icon: 'fa-bolt', desc: 'In-memory key-value store untuk cache, session & Laravel Horizon' },
        { id: 'meili', name: 'Meilisearch 1.11', port: '7700', icon: 'fa-magnifying-glass', desc: 'Full-text search engine cepat untuk Laravel Scout' }
      ];
      const svcOn = svcList.filter(s => hd.services[s.id]).length;

      let mainHtml = '';
      if (state.tab === 'dashboard') {
        mainHtml = `<div class="hd-hdr">
          <div>
            <h3><i class="fa-solid fa-gauge-high" style="color:#ff2d20"></i> Dashboard</h3>
            <p>Lingkungan pengembangan Laravel &amp; PHP lokal siap digunakan.</p>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            <button class="hd-btn" data-hgo="terminal"><i class="fa-solid fa-terminal"></i> Artisan CLI</button>
            <button class="hd-btn pri" data-hact="pma"><i class="fa-solid fa-database"></i> phpMyAdmin</button>
          </div>
        </div>
        <div class="hd-stats">
          <div class="hd-stat"><small>Active PHP</small><strong>PHP ${esc(pv.ver)}</strong></div>
          <div class="hd-stat"><small>Local Sites</small><strong>${hd.sites.length} .test</strong></div>
          <div class="hd-stat"><small>Services</small><strong>${svcOn} / ${svcList.length}</strong></div>
          <div class="hd-stat"><small>Live DB Tables</small><strong>${tables.length}</strong></div>
        </div>
        <div class="hd-card">
          <div class="hd-row" style="justify-content:space-between;margin-bottom:8px">
            <b><i class="fa-solid fa-globe" style="color:#ff2d20"></i> Parked Sites</b>
            <button class="hd-btn sm" data-hgo="sites">Kelola Sites</button>
          </div>
          ${hd.sites.map(s => `<div class="hd-row" style="padding:6px 0;border-top:1px solid #232735">
            <i class="fa-solid ${s.tls ? 'fa-lock' : 'fa-lock-open'}" style="color:${s.tls ? '#34d399' : '#71717a'}"></i>
            <div class="hd-grow"><b>${s.tls ? 'https://' : 'http://'}${esc(s.name)}.test</b> <span class="hd-badge">PHP ${esc(s.php || hd.php)}</span></div>
            <button class="hd-btn sm" data-hopen><i class="fa-solid fa-up-right-from-square"></i> Buka</button>
          </div>`).join('')}
        </div>
        <div class="hd-card">
          <div class="hd-row" style="justify-content:space-between">
            <div>
              <b><i class="fa-solid fa-cubes" style="color:#38bdf8"></i> Core Daemons</b>
              <div style="font-size:11.5px;color:#a1a1aa;margin-top:2px">Nginx (:80/:443) · Dnsmasq (*.test) · PHP-FPM ${esc(pv.full)}</div>
            </div>
            <span class="hd-badge ok"><i class="fa-solid fa-circle-check"></i> All Healthy</span>
          </div>
        </div>`;
      } else if (state.tab === 'sites') {
        mainHtml = `<div class="hd-hdr">
          <div>
            <h3><i class="fa-solid fa-globe" style="color:#ff2d20"></i> Sites</h3>
            <p>Kelola domain lokal <code>.test</code>, sertifikat HTTPS/TLS, dan versi PHP per proyek.</p>
          </div>
        </div>
        <form id="hdAddSite" class="hd-card hd-row">
          <input class="hd-in" id="hdSiteName" placeholder="nama-proyek (mis. kasir-app)" style="flex:1;min-width:150px" required>
          <label style="display:inline-flex;align-items:center;gap:5px;font-size:12px;cursor:pointer">
            <input type="checkbox" id="hdSiteTls" checked style="width:auto"> HTTPS/TLS
          </label>
          <button type="submit" class="hd-btn pri"><i class="fa-solid fa-plus"></i> Tambah Site</button>
        </form>
        ${hd.sites.map((s, i) => `<div class="hd-card hd-row">
          <div class="hd-grow">
            <div style="display:flex;align-items:center;gap:7px;flex-wrap:wrap">
              <i class="fa-solid ${s.tls ? 'fa-lock' : 'fa-lock-open'}" style="color:${s.tls ? '#34d399' : '#71717a'}"></i>
              <b>${s.tls ? 'https://' : 'http://'}${esc(s.name)}.test</b>
              <span class="hd-badge ${s.tls ? 'ok' : ''}">${s.tls ? 'TLS Secured' : 'HTTP'}</span>
            </div>
            <div style="font-size:11.5px;color:#a1a1aa;margin-top:3px;font-family:ui-monospace,Consolas,monospace">~/Herd/${esc(s.name)}/public</div>
          </div>
          <select class="hd-in" data-hsphp="${i}" aria-label="Versi PHP ${esc(s.name)}" style="padding:4px 8px!important;font-size:11.5px!important">
            ${PHP_VERSIONS.map(v => `<option value="${v.ver}" ${(s.php || hd.php) === v.ver ? 'selected' : ''}>PHP ${v.ver}</option>`).join('')}
          </select>
          <button class="hd-btn sm ${s.tls ? 'ok' : ''}" data-htls="${i}" title="Toggle HTTPS/TLS">
            <i class="fa-solid ${s.tls ? 'fa-shield-halved' : 'fa-lock-open'}"></i> TLS
          </button>
          <button class="hd-btn sm" data-hopen><i class="fa-solid fa-up-right-from-square"></i> Buka</button>
          ${hd.sites.length > 1 ? `<button class="hd-btn sm" data-hsdel="${i}" title="Hapus site" style="color:#f87171"><i class="fa-solid fa-trash"></i></button>` : ''}
        </div>`).join('')}`;
      } else if (state.tab === 'services') {
        mainHtml = `<div class="hd-hdr">
          <div>
            <h3><i class="fa-solid fa-cubes" style="color:#ff2d20"></i> Services</h3>
            <p>Nyalakan atau hentikan layanan lokal. Status MySQL otomatis tersinkron dengan XAMPP &amp; phpMyAdmin.</p>
          </div>
        </div>
        ${svcList.map(s => {
          const on = !!hd.services[s.id];
          return `<div class="hd-card hd-row">
            <div style="width:36px;height:36px;border-radius:9px;background:#1e2330;border:1px solid #2f3545;display:grid;place-items:center;color:${on ? '#34d399' : '#71717a'};font-size:15px;flex-shrink:0">
              <i class="fa-solid ${s.icon}"></i>
            </div>
            <div class="hd-grow">
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
                <b>${esc(s.name)}</b>
                <span class="hd-badge ${on ? 'ok' : ''}">${on ? 'Running' : 'Stopped'}</span>
                <span class="hd-badge" style="font-family:ui-monospace,Consolas,monospace">:${s.port}</span>
              </div>
              <div style="font-size:11.5px;color:#a1a1aa;margin-top:3px">${esc(s.desc)}</div>
            </div>
            <button class="hd-btn ${on ? '' : 'pri'}" data-hsvc="${s.id}">
              <i class="fa-solid ${on ? 'fa-stop' : 'fa-play'}"></i> ${on ? 'Stop' : 'Start'}
            </button>
          </div>`;
        }).join('')}`;
      } else if (state.tab === 'php') {
        mainHtml = `<div class="hd-hdr">
          <div>
            <h3><i class="fa-brands fa-php" style="color:#818cf8;font-size:20px"></i> PHP Versions</h3>
            <p>Pilih versi PHP global untuk CLI (<code>php</code>, <code>composer</code>, <code>artisan</code>) dan situs default.</p>
          </div>
        </div>
        ${PHP_VERSIONS.map(v => {
          const active = hd.php === v.ver;
          return `<div class="hd-card hd-row" style="${active ? 'border-color:rgba(255,45,32,.55)' : ''}">
            <div class="hd-grow">
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
                <b style="font-size:14px">PHP ${esc(v.full)}</b>
                ${active ? '<span class="hd-badge red"><i class="fa-solid fa-circle-check"></i> Active Global</span>' : '<span class="hd-badge">Installed</span>'}
                <span class="hd-badge ${v.ver === '8.3' ? 'ok' : ''}">${esc(v.badge)}</span>
              </div>
              <div style="font-size:11.5px;color:#a1a1aa;margin-top:4px">${esc(v.note)}</div>
              <div style="font-size:11px;color:#71717a;margin-top:3px;font-family:ui-monospace,Consolas,monospace">Ext: pdo_mysql, pdo_sqlite, mbstring, openssl, curl, redis, opcache</div>
            </div>
            <button class="hd-btn ${active ? 'ok' : 'pri'}" data-hphp="${v.ver}" ${active ? 'disabled' : ''}>
              <i class="fa-solid ${active ? 'fa-check' : 'fa-power-off'}"></i> ${active ? 'Aktif' : 'Gunakan'}
            </button>
          </div>`;
        }).join('')}`;
      } else if (state.tab === 'terminal') {
        const quickCmds = ['php -v', 'php artisan --version', 'php artisan db:show', 'php artisan migrate', 'php artisan make:model Produk -m', 'php artisan route:list', 'herd links', 'composer -V', 'php artisan tinker', 'help'];
        mainHtml = `<div class="hd-hdr" style="margin-bottom:8px">
          <div>
            <h3><i class="fa-solid fa-terminal" style="color:#ff2d20"></i> Artisan &amp; Herd CLI</h3>
            <p>Jalankan perintah <code>php artisan</code>, <code>herd</code>, <code>composer</code>, dan <code>DB::select(...)</code> terhadap database live.</p>
          </div>
        </div>
        <div class="hd-term-box">
          <div class="hd-term-chips">
            ${quickCmds.map(c => `<button data-hqcmd="${esc(c)}">${esc(c)}</button>`).join('')}
          </div>
          <div class="hd-term-out" id="hdTermOut">
            ${state.termLines.map(l => `<div class="${l.cls}">${esc(l.text)}</div>`).join('')}
          </div>
          <div class="hd-term-in">
            <span>${state.tinker ? '>>>' : 'dba@herd $'}</span>
            <input id="hdTermIn" autocapitalize="off" spellcheck="false" placeholder="${state.tinker ? "DB::select('SELECT * FROM ...') atau exit" : 'Ketik perintah php artisan ... (Enter)'}" aria-label="Perintah Herd CLI">
          </div>
        </div>`;
      }

      const navItems = [
        ['dashboard', 'Dashboard', 'fa-solid fa-gauge-high'],
        ['sites', 'Sites', 'fa-solid fa-globe'],
        ['services', 'Services', 'fa-solid fa-cubes'],
        ['php', 'PHP', 'fa-brands fa-php'],
        ['terminal', 'Terminal', 'fa-solid fa-terminal']
      ];

      el.innerHTML = `<div class="hd-app">
        <div class="hd-shell">
          <aside class="hd-side">
            <div class="hd-brand">
              <div class="hd-brand-ic"><i class="fa-brands fa-laravel"></i></div>
              <div><b>Laravel Herd</b><small>PHP ${esc(hd.php)} · v1.12</small></div>
            </div>
            <nav class="hd-nav">
              ${navItems.map(([id, label, icon]) => `<button class="${state.tab === id ? 'on' : ''}" data-hnav="${id}"><i class="${icon}"></i> ${label}</button>`).join('')}
            </nav>
            <div class="hd-foot">
              <span class="hd-dot">Nginx · Running</span>
              <span class="hd-dot ${hd.services.mysql ? '' : 'off'}">MySQL · ${hd.services.mysql ? '3306' : 'Stopped'}</span>
            </div>
          </aside>
          <main class="hd-main">${mainHtml}</main>
        </div>
      </div>`;

      $$('[data-hnav]', el).forEach(b => b.onclick = () => { state.tab = b.dataset.hnav; render(); });
      $$('[data-hgo]', el).forEach(b => b.onclick = () => { state.tab = b.dataset.hgo; render(); });
      $$('[data-hopen]', el).forEach(b => b.onclick = () => launch('browser'));
      $('[data-hact="pma"]', el)?.addEventListener('click', () => launch('pma'));

      // Sites handlers
      const addSiteForm = $('#hdAddSite', el);
      if (addSiteForm) addSiteForm.onsubmit = e => {
        e.preventDefault();
        const raw = ($('#hdSiteName', el)?.value || '').trim().toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-|-$/g, '');
        if (!raw) return toast('Nama site tidak valid', true);
        if (hd.sites.some(s => s.name === raw)) return toast(`Site ${raw}.test sudah ada`, true);
        const tls = !!$('#hdSiteTls', el)?.checked;
        hd.sites.push({ name: raw, php: hd.php, tls });
        save(); beep('ok');
        toast(`Site ${tls ? 'https://' : 'http://'}${raw}.test ditambahkan`);
        render();
      };

      $$('[data-htls]', el).forEach(b => b.onclick = () => {
        const s = hd.sites[+b.dataset.htls];
        if (!s) return;
        s.tls = !s.tls;
        save(); beep();
        toast(`${s.name}.test TLS ${s.tls ? 'diaktifkan (HTTPS)' : 'dimatikan (HTTP)'}`);
        render();
      });

      $$('[data-hsphp]', el).forEach(sel => sel.onchange = () => {
        const s = hd.sites[+sel.dataset.hsphp];
        if (!s) return;
        s.php = sel.value;
        save(); beep();
        toast(`${s.name}.test sekarang memakai PHP ${s.php}`);
        render();
      });

      $$('[data-hsdel]', el).forEach(b => b.onclick = () => {
        const idx = +b.dataset.hsdel;
        const s = hd.sites[idx];
        if (!s || !confirm(`Hapus site ${s.name}.test?`)) return;
        hd.sites.splice(idx, 1);
        save(); beep();
        render();
      });

      // Services handlers
      $$('[data-hsvc]', el).forEach(b => b.onclick = () => {
        const id = b.dataset.hsvc;
        const next = !hd.services[id];
        if (id === 'mysql') {
          setMysqlRunning(next, 'herd');
        } else {
          hd.services[id] = next;
          save();
        }
        beep(next ? 'ok' : 'click');
        toast(`Service ${id.toUpperCase()} ${next ? 'dijalankan' : 'dihentikan'}`);
        render();
      });

      // PHP version switch
      $$('[data-hphp]', el).forEach(b => b.onclick = () => {
        hd.php = b.dataset.hphp;
        save(); beep('ok');
        toast(`Versi PHP global diubah ke PHP ${hd.php}`);
        render();
      });

      // Terminal bindings
      const termOut = $('#hdTermOut', el);
      const termIn = $('#hdTermIn', el);
      if (termOut) termOut.scrollTop = termOut.scrollHeight;
      if (termIn) {
        termIn.focus();
        termIn.onkeydown = e => {
          if (e.key === 'ArrowUp') {
            if (state.hi > 0) { e.preventDefault(); termIn.value = state.hist[--state.hi]; }
            return;
          }
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            if (state.hi < state.hist.length - 1) termIn.value = state.hist[++state.hi];
            else { state.hi = state.hist.length; termIn.value = ''; }
            return;
          }
          if (e.key !== 'Enter') return;
          const cmd = termIn.value;
          termIn.value = '';
          execHerdCmd(cmd);
          render();
        };
        $$('[data-hqcmd]', el).forEach(b => b.onclick = () => {
          execHerdCmd(b.dataset.hqcmd);
          render();
        });
      }
    };

    render();
  }

  /* =====================================================================
     4. YOUTUBE (youtube)
     ===================================================================== */
  const YT_CATS = ['Semua', 'SQL & MySQL', 'Laravel', 'DBA & Server', 'Lo-Fi Coding'];
  const YT_CURATED = [
    { id: 'xYBclb-sYQ4', cat: 'SQL & MySQL', title: 'Tutorial MySQL Database (Bahasa Indonesia)', channel: 'Programmer Zaman Now', views: '996 rb x ditonton', length: '6:37:38' },
    { id: '7S_tz1z_5bA', cat: 'SQL & MySQL', title: 'SQL Course for Beginners [Full Course]', channel: 'Programming with Mosh', views: '15 jt x ditonton', length: '3:10:19' },
    { id: 'HXV3zeQKqGY', cat: 'SQL & MySQL', title: 'SQL Tutorial - Full Database Course for Beginners', channel: 'freeCodeCamp.org', views: '19 jt x ditonton', length: '4:20:38' },
    { id: 'ClMX6TXvh_o', cat: 'Laravel', title: 'Tutorial Laravel Dasar (Bahasa Indonesia)', channel: 'Programmer Zaman Now', views: '247 rb x ditonton', length: '3:04:56' },
    { id: 'cRrL73wdXuU', cat: 'Laravel', title: 'Tutorial Laravel Database (Bahasa Indonesia)', channel: 'Programmer Zaman Now', views: '68 rb x ditonton', length: '7:27:51' },
    { id: 'MYyJ4PuL4pY', cat: 'Laravel', title: 'Laravel From Scratch | 4+ Hour Course', channel: 'Traversy Media', views: '1,2 jt x ditonton', length: '4:28:15' },
    { id: 'GAe5oB742dw', cat: 'DBA & Server', title: 'ACID Properties in Databases With Examples', channel: 'ByteByteGo', views: '410 rb x ditonton', length: '6:48' },
    { id: '_1IKwnbscQU', cat: 'DBA & Server', title: '7 Must-know Strategies to Scale Your Database', channel: 'ByteByteGo', views: '620 rb x ditonton', length: '8:15' },
    { id: 'zt8Cocdy15c', cat: 'DBA & Server', title: 'System Design: How to Store Passwords in the Database?', channel: 'ByteByteGo', views: '850 rb x ditonton', length: '5:32' },
    { id: '_ITiwPMUzho', cat: 'Lo-Fi Coding', title: '3 AM Coding Session - Lofi Hip Hop Mix [Study & Coding Beats]', channel: 'Lofi Ghostie', views: '4,2 jt x ditonton', length: '1:00:00' },
    { id: 'CFGLoQIhmow', cat: 'Lo-Fi Coding', title: 'Lofi Hip Hop Mix - Beats to Relax/Study to', channel: 'Lofi Girl', views: '2,1 jt x ditonton', length: '1:00:00' },
    { id: '53gNFOqDFcE', cat: 'Lo-Fi Coding', title: 'Study With Me [Pomodoro] 3 Hours of Lofi Focus Music', channel: 'Lofi Girl', views: '890 rb x ditonton', length: '3:00:00' }
  ].map(v => ({ ...v, thumb: `https://i.ytimg.com/vi/${v.id}/mqdefault.jpg` }));

  const YT_AV_COLORS = ['#dc2626', '#0284c7', '#7c3aed', '#059669', '#d97706', '#db2777'];
  function channelColor(name) {
    let h = 0;
    const s = String(name || 'Y');
    for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
    return YT_AV_COLORS[h % YT_AV_COLORS.length];
  }

  function youtube(el) {
    ensureCss();
    el.style.padding = '0';
    P.yt ||= { likes: {}, saved: {} };
    P.yt.likes ||= {};
    P.yt.saved ||= {};

    const state = el._yt ||= {
      cat: 'Semua',
      query: '',
      items: YT_CURATED,
      watch: null,
      loading: false,
      notice: '',
      seq: 0
    };

    const filterCurated = (cat, q) => {
      let list = YT_CURATED;
      if (cat === 'Tersimpan') {
        const savedIds = Object.keys(P.yt.saved).filter(id => P.yt.saved[id]);
        list = YT_CURATED.filter(v => savedIds.includes(v.id));
        if (!list.length) {
          list = Object.values(P.yt.saved).filter(v => v && typeof v === 'object' && v.id);
        }
      } else if (cat && cat !== 'Semua') {
        list = YT_CURATED.filter(v => v.cat === cat);
      }
      if (q) {
        const low = q.toLowerCase();
        const hit = list.filter(v => (v.title + ' ' + v.channel + ' ' + (v.cat || '')).toLowerCase().includes(low));
        return hit.length ? hit : YT_CURATED;
      }
      return list;
    };

    const doSearch = async q => {
      const term = String(q || '').trim();
      state.query = term;
      state.watch = null;
      if (!term) {
        state.items = filterCurated(state.cat, '');
        state.notice = '';
        state.loading = false;
        render();
        return;
      }
      if (P.sys?.wifiOn === false) {
        render();
        return;
      }
      const mySeq = ++state.seq;
      if (location.protocol === 'file:') {
        const localHit = YT_CURATED.filter(v => (v.title + ' ' + v.channel + ' ' + v.cat).toLowerCase().includes(term.toLowerCase()));
        state.items = localHit.length ? localHit : YT_CURATED;
        state.notice = localHit.length
          ? `Mode lokal: menampilkan ${localHit.length} video pilihan untuk "${term}".`
          : `Mode lokal (tanpa server /api/yt): menampilkan katalog video pilihan.`;
        state.loading = false;
        render();
        return;
      }

      state.loading = true;
      state.notice = '';
      render();
      try {
        const ctl = new AbortController();
        const t = setTimeout(() => ctl.abort(), 9500);
        const r = await fetch(`/api/yt?q=${encodeURIComponent(term)}`, { signal: ctl.signal });
        clearTimeout(t);
        if (mySeq !== state.seq) return;
        const d = await r.json().catch(() => ({ ok: false, items: [] }));
        if (d.ok && Array.isArray(d.items) && d.items.length) {
          state.items = d.items;
          state.notice = `Hasil pencarian YouTube untuk "${term}" (${d.items.length} video)`;
        } else {
          const localHit = YT_CURATED.filter(v => (v.title + ' ' + v.channel + ' ' + v.cat).toLowerCase().includes(term.toLowerCase()));
          state.items = localHit.length ? localHit : YT_CURATED;
          state.notice = `Pencarian live sedang tidak tersedia — menampilkan video pilihan DBA Life.`;
        }
      } catch {
        if (mySeq !== state.seq) return;
        const localHit = YT_CURATED.filter(v => (v.title + ' ' + v.channel + ' ' + v.cat).toLowerCase().includes(term.toLowerCase()));
        state.items = localHit.length ? localHit : YT_CURATED;
        state.notice = `Gagal menghubungi /api/yt — menampilkan katalog pilihan offline.`;
      } finally {
        if (mySeq === state.seq) {
          state.loading = false;
          render();
        }
      }
    };

    const render = () => {
      if (P.sys?.wifiOn === false) {
        el.innerHTML = `<div class="yt-app">
          <div class="yt-head">
            <button class="yt-brand" data-yhome><i class="fa-brands fa-youtube"></i> YouTube<sup>ID</sup></button>
          </div>
          <div class="yt-offline">
            <div class="yt-offline-ic"><i class="fa-solid fa-wifi"></i></div>
            <h3>Anda sedang offline</h3>
            <p>Koneksi Wi-Fi dimatikan. Aktifkan Wi-Fi di pengaturan jaringan untuk mencari dan memutar video YouTube.</p>
            <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:6px">
              <button class="yt-act on" id="ytNetCfg"><i class="fa-solid fa-sliders"></i> Buka Pengaturan Wi-Fi</button>
              <button class="yt-act" id="ytRetry"><i class="fa-solid fa-rotate-right"></i> Coba Lagi</button>
            </div>
          </div>
        </div>`;
        $('#ytNetCfg', el).onclick = () => launch('netcfg');
        $('#ytRetry', el).onclick = () => render();
        return;
      }

      const savedCount = Object.values(P.yt.saved).filter(Boolean).length;
      const cats = savedCount ? [...YT_CATS, 'Tersimpan'] : YT_CATS;

      let contentHtml = '';
      if (state.loading) {
        contentHtml = `<div class="yt-spin"><i class="fa-solid fa-circle-notch fa-spin"></i> Mencari video di YouTube...</div>`;
      } else if (state.watch) {
        const v = state.watch;
        const liked = !!P.yt.likes[v.id];
        const saved = !!P.yt.saved[v.id];
        const related = [...state.items, ...YT_CURATED]
          .filter((x, i, arr) => x.id !== v.id && arr.findIndex(y => y.id === x.id) === i)
          .slice(0, 10);

        contentHtml = `<div style="margin-bottom:10px">
          <button class="yt-act" id="ytBack"><i class="fa-solid fa-arrow-left"></i> Kembali ke daftar</button>
        </div>
        <div class="yt-watch">
          <div>
            <div class="yt-player-wrap">
              <iframe
                src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(v.id)}?autoplay=1&rel=0"
                title="${esc(v.title)}"
                allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                allowfullscreen
                referrerpolicy="strict-origin-when-cross-origin"
              ></iframe>
            </div>
            <div class="yt-wtitle">${esc(v.title)}</div>
            <div class="yt-wbar">
              <div style="display:flex;align-items:center;gap:9px;min-width:0">
                <div class="yt-av" style="background:${channelColor(v.channel)}">${esc((v.channel || 'Y')[0].toUpperCase())}</div>
                <div style="min-width:0">
                  <div style="font-weight:700;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(v.channel)}</div>
                  <div style="font-size:11.5px;color:#aaaaaa">${esc(v.views || 'YouTube Video')}${v.length ? ' · ' + esc(v.length) : ''}</div>
                </div>
              </div>
              <div class="yt-wacts">
                <button class="yt-act ${liked ? 'on' : ''}" id="ytLike">
                  <i class="fa-solid fa-thumbs-up"></i> ${liked ? 'Disukai' : 'Suka'}
                </button>
                <button class="yt-act ${saved ? 'on' : ''}" id="ytSave">
                  <i class="fa-solid fa-bookmark"></i> ${saved ? 'Tersimpan' : 'Simpan'}
                </button>
                <a class="yt-act" href="https://www.youtube.com/watch?v=${encodeURIComponent(v.id)}" target="_blank" rel="noopener">
                  <i class="fa-solid fa-up-right-from-square"></i> YouTube
                </a>
              </div>
            </div>
          </div>
          <div>
            <div class="yt-rel-hd">Video Terkait</div>
            <div class="yt-rel-list">
              ${related.map((r, ri) => `<button class="yt-rel" data-yrel="${ri}">
                <div class="yt-rel-thumb">
                  <img src="${esc(r.thumb || `https://i.ytimg.com/vi/${r.id}/mqdefault.jpg`)}" alt="" loading="lazy" onerror="this.style.visibility='hidden'">
                  ${r.length ? `<span class="yt-dur">${esc(r.length)}</span>` : ''}
                </div>
                <div class="yt-info">
                  <div class="yt-vtitle" style="font-size:12px">${esc(r.title)}</div>
                  <div class="yt-sub">${esc(r.channel)}</div>
                  ${r.views ? `<div class="yt-sub">${esc(r.views)}</div>` : ''}
                </div>
              </button>`).join('')}
            </div>
          </div>
        </div>`;
        el._ytRelated = related;
      } else {
        contentHtml = `${state.notice ? `<div class="yt-banner"><i class="fa-solid fa-circle-info" style="color:#38bdf8"></i><span>${esc(state.notice)}</span>${state.query ? '<button class="yt-act" id="ytClrQ" style="margin-left:auto;padding:3px 9px;font-size:11px"><i class="fa-solid fa-xmark"></i> Reset</button>' : ''}</div>` : ''}
        <div class="yt-grid">
          ${state.items.map((v, idx) => `<button class="yt-card" data-yvid="${idx}">
            <div class="yt-thumb">
              <img src="${esc(v.thumb || `https://i.ytimg.com/vi/${v.id}/mqdefault.jpg`)}" alt="" loading="lazy" onerror="this.style.visibility='hidden'">
              ${v.length ? `<span class="yt-dur">${esc(v.length)}</span>` : ''}
            </div>
            <div class="yt-meta">
              <div class="yt-av" style="background:${channelColor(v.channel)}">${esc((v.channel || 'Y')[0].toUpperCase())}</div>
              <div class="yt-info">
                <div class="yt-vtitle">${esc(v.title)}</div>
                <div class="yt-sub">${esc(v.channel)}</div>
                <div class="yt-sub">${esc(v.views || 'Tonton di YouTube')}</div>
              </div>
            </div>
          </button>`).join('') || '<div style="color:#aaa;padding:16px">Tidak ada video untuk ditampilkan.</div>'}
        </div>`;
      }

      el.innerHTML = `<div class="yt-app">
        <header class="yt-head">
          <button class="yt-brand" data-yhome title="Beranda YouTube"><i class="fa-brands fa-youtube"></i> YouTube<sup>ID</sup></button>
          <form class="yt-search" id="ytSearchForm">
            <input id="ytQ" value="${esc(state.query)}" placeholder="Telusuri tutorial SQL, Laravel, DBA, Lo-Fi..." aria-label="Cari video YouTube" maxlength="120">
            <button type="submit" aria-label="Cari"><i class="fa-solid fa-magnifying-glass"></i></button>
          </form>
        </header>
        ${!state.watch ? `<div class="yt-chips">
          ${cats.map(c => `<button class="yt-chip ${state.cat === c && !state.query ? 'on' : ''}" data-ycat="${esc(c)}">${esc(c)}</button>`).join('')}
        </div>` : ''}
        <div class="yt-body">${contentHtml}</div>
      </div>`;

      $('[data-yhome]', el).onclick = () => {
        state.watch = null;
        state.query = '';
        state.cat = 'Semua';
        state.notice = '';
        state.items = YT_CURATED;
        render();
      };

      $('#ytSearchForm', el).onsubmit = e => {
        e.preventDefault();
        doSearch($('#ytQ', el)?.value || '');
      };

      $$('[data-ycat]', el).forEach(b => b.onclick = () => {
        state.cat = b.dataset.ycat;
        state.query = '';
        state.watch = null;
        state.notice = '';
        state.items = filterCurated(state.cat, '');
        render();
      });

      $('#ytClrQ', el)?.addEventListener('click', () => {
        state.query = '';
        state.notice = '';
        state.items = filterCurated(state.cat, '');
        render();
      });

      $$('[data-yvid]', el).forEach(b => b.onclick = () => {
        if (P.sys?.wifiOn === false) return render();
        const v = state.items[+b.dataset.yvid];
        if (!v) return;
        state.watch = v;
        beep();
        render();
      });

      $('#ytBack', el)?.addEventListener('click', () => {
        state.watch = null;
        render();
      });

      $('#ytLike', el)?.addEventListener('click', () => {
        const v = state.watch;
        if (!v) return;
        if (P.yt.likes[v.id]) delete P.yt.likes[v.id];
        else P.yt.likes[v.id] = true;
        save(); beep();
        toast(P.yt.likes[v.id] ? 'Video disukai' : 'Batal menyukai video');
        render();
      });

      $('#ytSave', el)?.addEventListener('click', () => {
        const v = state.watch;
        if (!v) return;
        if (P.yt.saved[v.id]) delete P.yt.saved[v.id];
        else P.yt.saved[v.id] = { id: v.id, title: v.title, channel: v.channel, views: v.views, length: v.length, thumb: v.thumb };
        save(); beep('ok');
        toast(P.yt.saved[v.id] ? 'Disimpan ke daftar Tersimpan' : 'Dihapus dari Tersimpan');
        render();
      });

      $$('[data-yrel]', el).forEach(b => b.onclick = () => {
        if (P.sys?.wifiOn === false) return render();
        const v = el._ytRelated?.[+b.dataset.yrel];
        if (!v) return;
        state.watch = v;
        beep();
        render();
      });
    };

    render();
  }

  return { xampp, pma, herd, youtube };
})();
