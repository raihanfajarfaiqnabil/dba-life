// Uji: setiap misi SQL harus gagal sebelum dikerjakan dan lulus dengan solusinya.
const fs = require('fs');
const initSqlJs = require('/tmp/vend/node_modules/sql.js');
const src = ['engine.js', 'missions.js'].map(f => fs.readFileSync(__dirname + '/src/' + f, 'utf8')).join('\n');
global.window = global; global.document = {}; global.localStorage = {};
const api = new Function(src + ';return {Engine,checkMission,MISSIONS,setSQL:s=>SQL=s}')();
initSqlJs().then(S => {
  api.setSQL(S); let bad = 0, n = 0;
  for (const m of api.MISSIONS) {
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
});
