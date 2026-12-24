// To run: npm install miniflare@4 (in a scratch folder), then node test/v11.test.mjs. Not run by the deploy.
// Les Joutes · the server, version 11: the technical log of the friends' tables.
import { Miniflare } from 'miniflare';
import fs from 'node:fs';
const src = fs.readFileSync(new URL('../src/index.js', import.meta.url), 'utf8');
const K = 'abcdefghijklmnopqrstuvwxyz012345', pid = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('lj|' + K)))].map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 16);
const mk = script => new Miniflare({ modules: true, script, d1Databases: ['DB'], compatibilityDate: '2026-08-01' });
const mf = mk(src), ad = mk(src.replace("const ADMINS = [", `const ADMINS = ['${pid}', `));      // the same server where the test key is Patrick's
let P = 0, F = 0; const ck = (n, ok, x) => { if (ok) { P++; console.log('PASS', n); } else { F++; console.log('FAIL', n, JSON.stringify(x || null).slice(0, 500)); } };
let ip = 1; const call = async (m, path, b) => { const r = await m.dispatchFetch('http://x' + path, { method: 'POST', headers: { Origin: 'https://lesjoutes.fr', 'Content-Type': 'text/plain', 'CF-Connecting-IP': '10.0.0.' + ip++ }, body: JSON.stringify(b) }); return [r.status, await r.json()]; };
const ok = { sid: 'abcd1234ef', c: 'KQAT', r: 'h', v: 253, p: 'iPhone 18.2 Safari', ev: [[12, 'page', 900], [40, 'relais', 'hivemq'], [50, 'MAUVAIS', 1], 'x', [60, 'err', 'a'.repeat(900)]] };
ck('a log is taken', (await call(ad, '/journal', ok))[1].ok);
let [st, r] = await call(ad, '/journaux', { key: K });
ck('Patrick reads it', r.ok && r.L.length === 1 && r.L[0].c === 'kqat' && r.L[0].r === 'h' && r.L[0].v === 253, r);
ck('only clean events are kept', r.L[0].ev.length === 3 && r.L[0].ev[0][2] === 900 && r.L[0].ev[2][2].length === 300, r.L[0]);
ck('nobody else reads', (await call(mf, '/journaux', { key: K }))[0] === 403);
ck('no key, no reading', (await call(mf, '/journaux', {}))[0] === 400);
ck('a bad table is refused', (await call(ad, '/journal', { ...ok, c: '<b>' }))[0] === 400);
ck('no events, refused', (await call(ad, '/journal', { ...ok, ev: [] }))[0] === 400);
[st, r] = await call(ad, '/journal', { ...ok, ev: Array(80).fill([1, 'err', 'b'.repeat(300)]) });
ck('a huge log is cut', r.ok && JSON.stringify((await call(ad, '/journaux', { key: K }))[1].L[0].ev).length <= 9000);
ck('a body that is not an object', (await call(ad, '/journal', [1]))[0] === 400);
console.log(`${P} pass, ${F} fail`); await mf.dispose(); await ad.dispose(); process.exit(F ? 1 : 0);
