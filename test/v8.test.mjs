// To run: npm install miniflare@4 (in a scratch folder), then node test/v8.test.mjs. Not run by the deploy.
// Les Joutes · the server, version 8: the bug reports.
import { Miniflare } from 'miniflare';
import fs from 'node:fs';
import crypto from 'node:crypto';
const script = fs.readFileSync(new URL('../src/index.js', import.meta.url), 'utf8');
const mf = new Miniflare({ modules: true, script, d1Databases: ['DB'], compatibilityDate: '2026-08-01' });
let P = 0, F = 0;
const ck = (n, ok, x) => { if (ok) { P++; console.log('PASS', n); } else { F++; console.log('FAIL', n, x === undefined ? '' : JSON.stringify(x).slice(0, 600)); } };
let ipn = 10;
const call = async (path, b) => { const r = await mf.dispatchFetch('http://x' + path, { method: 'POST', headers: { Origin: 'https://lesjoutes.fr', 'Content-Type': 'text/plain;charset=UTF-8', 'CF-Connecting-IP': '9.9.9.' + (ipn++) }, body: JSON.stringify(b) }); let j = {}; try { j = await r.json(); } catch (e) {} return [r.status, j]; };
const K = 'abcdefghijklmnopqrstuvwxyz012345';
// an admin key: find one whose pid is not in ADMINS is easy; for the admin we patch nothing and only check the refusal
let [st, r] = await call('/bug', { key: K, n: 'Alice', cat: 'partie', txt: 'La vague 12 ne part pas\nquand on joue le Cerf', inf: { v: '229', m: 'farm', p: 'appli', ua: 'iPhone', bad_key: 'x' }, err: ['TypeError: x is undefined at 1234'] });
ck('a report is kept', st === 200 && r.ok && r.id > 0, [st, r]);
[st, r] = await call('/bug', { cat: 'son', txt: 'pas de son' });
ck('a report without a key is kept', st === 200 && r.ok, [st, r]);
[st, r] = await call('/bug', { key: K, cat: 'partie', txt: ' a ' });
ck('too short is refused', st === 400 && r.why === 'txt', [st, r]);
[st, r] = await call('/bug', { key: K, cat: 'nimporte', txt: 'x'.repeat(5000) });
ck('a long text and an odd category are accepted (cut, autre)', st === 200 && r.ok, [st, r]);
for (let i = 0; i < 6; i++) await call('/bug', { key: K, cat: 'autre', txt: 'encore ' + i });
[st, r] = await call('/bug', { key: K, cat: 'autre', txt: 'une de trop' });
ck('8 a day for one player', st === 429 && r.why === 'trop', [st, r]);
[st, r] = await call('/bugs', { key: K });
ck('only Patrick reads the reports', st === 403, [st, r]);
[st, r] = await call('/bugs/etat', { key: K, id: 1, st: 'vu' });
ck('only Patrick marks them', st === 403, [st, r]);
// read the table directly
const db = await mf.getD1Database('DB');
const rows = (await db.prepare('SELECT * FROM bugs ORDER BY id').all()).results;
ck('nine rows', rows.length === 9, rows.length);
ck('the text keeps its line break', rows[0].txt.includes('\n'), rows[0].txt);
ck('unknown info keys are dropped', !JSON.parse(rows[0].inf).bad_key && JSON.parse(rows[0].inf).m === 'farm', rows[0].inf);
ck('the long text is cut to 1000', rows[2].txt.length === 1000 && rows[2].cat === 'autre', [rows[2].txt.length, rows[2].cat]);
ck('the anonymous one has no pid', rows[1].pid === '', rows[1]);
const root = await (await mf.dispatchFetch('http://x/', { headers: { Origin: 'https://lesjoutes.fr' } })).json();
ck('GET / says version 8', root.v === 8, root);
// Patrick's side, with K made an admin in a copy of the script
const pidK = crypto.createHash('sha256').update('lj|' + K).digest('hex').slice(0, 16);
await mf.setOptions({ modules: true, script: script.replace("const ADMINS = [", `const ADMINS = ['${pidK}', `), d1Databases: ['DB'], compatibilityDate: '2026-08-01' });
[st, r] = await call('/bugs', { key: K });
ck('Patrick reads them, newest first, with the count of new ones', st === 200 && r.ok && r.bugs.length === 9 && r.n === 9 && r.bugs[0].id > r.bugs[8].id && r.bugs[8].inf.m === 'farm' && r.bugs[8].err.length === 1, [st, r.n, r.bugs && r.bugs.length]);
[st, r] = await call('/bugs/etat', { key: K, id: r.bugs[8].id, st: 'regle' });
ck('Patrick marks one as fixed', st === 200 && r.ok, [st, r]);
[st, r] = await call('/bugs', { key: K, st: 'nouveau' });
ck('the filter by state', st === 200 && r.bugs.length === 8 && r.n === 8, [st, r.n, r.bugs && r.bugs.length]);
console.log(`${P} pass, ${F} fail`); await mf.dispose(); process.exit(F ? 1 : 0);
