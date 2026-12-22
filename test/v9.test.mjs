// To run: npm install miniflare@4 (in a scratch folder), then node test/v9.test.mjs. Not run by the deploy.
// Les Joutes · the server, version 9: the records of the new terrains.
import { Miniflare } from 'miniflare';
import fs from 'node:fs';
const script = fs.readFileSync(new URL('../src/index.js', import.meta.url), 'utf8');
const mf = new Miniflare({ modules: true, script, d1Databases: ['DB'], compatibilityDate: '2026-08-01' });
let P = 0, F = 0;
const ck = (n, ok, x) => { if (ok) { P++; console.log('PASS', n); } else { F++; console.log('FAIL', n, x === undefined ? '' : JSON.stringify(x).slice(0, 600)); } };
let ipn = 10;
const call = async (path, b) => { const r = await mf.dispatchFetch('http://x' + path, { method: 'POST', headers: { Origin: 'https://lesjoutes.fr', 'Content-Type': 'text/plain;charset=UTF-8', 'CF-Connecting-IP': '9.9.9.' + (ipn++) }, body: JSON.stringify(b) }); let j = {}; try { j = await r.json(); } catch (e) {} return [r.status, j]; };
const K = 'abcdefghijklmnopqrstuvwxyz012345', K2 = 'zbcdefghijklmnopqrstuvwxyz012345';
const base = { n: 'Alice', h: 'cerf', c: 1, u: 'bois' };
const LT = ['all', 'nuit', 'riviere', 'champs', 'neige', 'automne', 'desert', 'lande', 'mine', 'lac', 'echecs', 'dragon', 'nuages', 'champi', 'minev'].map(t => 'lt/' + t);
const ALL = LT.concat(['sablier', 'croix', 'lacets', 'etoile'].map(t => 'gem/' + t), ['trefle', 'peigne', 'escargot', 'dunes', 'lande', 'mine'].map(t => 'farm/' + t));
const get = async () => (await mf.dispatchFetch('http://x/rec', { headers: { Origin: 'https://lesjoutes.fr' } })).json();
const day = Object.keys((await get()).boards).filter(k => k.startsWith('defi/'));
let [st, r] = await call('/rec', { key: K, ...base, recs: ALL.concat(day).map((b, i) => ({ b, s: 1000 + i, w: 5, t: 1 })) });
ck('27 boards in one post', st === 200 && r.ok && ALL.length + day.length === 27, [st, r]);
const g = await get();
ck('GET /rec gives them all back', ALL.concat(day).every((b, i) => g.boards[b] && g.boards[b].length === 1 && g.boards[b][0][5] === 1000 + i), Object.keys(g.boards));
[st, r] = await call('/rec', { key: K2, ...base, recs: [{ b: 'lt/lac', s: 600000, w: 5, t: 1 }] });
ck('over the cap is refused', st >= 400 && !r.ok, [st, r]);
[st, r] = await call('/rec', { key: K2, ...base, recs: [{ b: 'lt/lune', s: 10, w: 1, t: 1 }] });
ck('an unknown terrain is refused', st >= 400 && !r.ok, [st, r]);
[st, r] = await call('/rec', { key: K2, ...base, n: 'Bob', recs: [{ b: 'lt/lac', s: 2000, w: 9, t: 1 }] });
ck('a better score comes first', (await get()).boards['lt/lac'][0][1] === 'Bob', r);
const root = await (await mf.dispatchFetch('http://x/', { headers: { Origin: 'https://lesjoutes.fr' } })).json();
ck('GET / says version 9', root.v >= 9, root);
console.log(`${P} pass, ${F} fail`); await mf.dispose(); process.exit(F ? 1 : 0);
