// Судовой журнал: досчитывает плавание до текущей минуты и сохраняет в data/log.json.
// Запускается сам на GitHub каждые шесть часов (.github/workflows/log.yml). Если погода не ответила, журнал остаётся прежним.
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const V = createRequire(import.meta.url)('../js/voyage.js'), data = path.join(path.dirname(fileURLToPath(import.meta.url)), '../data'), file = path.join(data, 'log.json');
const voy = new V.Voyage(new V.Route(JSON.parse(fs.readFileSync(path.join(data, 'route.json'), 'utf8'))), V.DEPART, V.openMeteo);
if (fs.existsSync(file)) voy.restore(JSON.parse(fs.readFileSync(file, 'utf8')));
const from = voy.state.t; let note = '';
try { await voy.run(Date.now()); } catch (e) { note = ' Погода не ответила: ' + e.message; }
if (voy.state.t > from) fs.writeFileSync(file, JSON.stringify(voy.save()));
console.log(new Date(voy.state.t).toISOString(), Math.round(voy.state.s / 1e3) + ' км, записей ' + voy.log.length + '.' + note);
