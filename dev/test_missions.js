// Uji: setiap misi SQL harus gagal sebelum dikerjakan dan lulus dengan solusinya.
const fs = require('fs');
const initSqlJs = require('sql.js');
const src = ['engine.js', 'missions.js', 'autogen.js', 'incident3d.js'].map(f => fs.readFileSync(__dirname + '/src/' + f, 'utf8')).join('\n');
global.window = global; global.localStorage = {};
global.P = { done: {}, autoN: 80, day: 1 };
global.document = { createElement: () => ({}), body: { append() {} } }; global.setInterval = () => 0;
const api = new Function(src + ';return {Engine,checkMission,MISSIONS,AutoMateri,Incident3D,setSQL:s=>SQL=s}')();
initSqlJs().then(S => {
  api.setSQL(S); let bad = 0, n = 0;
  const extra = api.Incident3D.cases.map((c, i) => ({ id: 'alarm' + i, ...c }));
  for (const m of api.MISSIONS.concat(api.AutoMateri.list(), extra)) {
    if (m.app === 'web') continue;
    n++;
    try {
      const e = new api.Engine(m.setup);
      if (m.incident) e.run(m.incident);
      const before = api.checkMission(m, e);
      e.run(m.solution);
      const after = api.checkMission(m, e);
      if (before || !after) { bad++; console.log(m.id, { before, after }); }
    } catch (err) { bad++; console.log(m.id, err.message); }
  }
  console.log(n, 'misi SQL diuji,', bad, 'gagal');
  if (bad) process.exitCode = 1;
});
