#!/usr/bin/env node
/* Prepara ciò che va online. Uso: node tools/bundle.mjs [--worker] [--json <file>]
   Copia public/ in dist/ senza le prove, aggiunge ?v=<hash> agli script di index.html, controlla e stampa il manifesto.
   --worker  compila anche il server in dist-worker/ (worker.js + modulo schema.sql)
   --json    salva il manifesto { "/percorso": { hash, size, type } } nel formato di assets-upload-session.
   Non pubblica niente. Esce con errore se qualcosa non torna. */
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import { spawnSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), SRC = path.join(ROOT, 'public'), OUT = path.join(ROOT, 'dist'), arg = process.argv.slice(2), die = m => { console.error('ERRORE ' + m); process.exit(1); };
const skip = rel => rel.split('/').some(p => p.startsWith('.') || /^_(prova|lab)/.test(p)) || /\.(map|psd|py|md|log|orig|bak)$/.test(rel);
const TYPE = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', json: 'application/json', webmanifest: 'application/manifest+json', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', mp4: 'video/mp4', webm: 'video/webm', woff2: 'font/woff2', ico: 'image/x-icon', txt: 'text/plain; charset=utf-8' };
const sha = b => crypto.createHash('sha256').update(b).digest('hex'), walk = (d, r = '') => fs.readdirSync(path.join(d, r), { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(d, path.posix.join(r, e.name)) : e.isFile() ? [path.posix.join(r, e.name)] : []);

fs.rmSync(OUT, { recursive: true, force: true }); const all = walk(SRC), keep = all.filter(f => !skip(f)), out = all.filter(skip);
for (const f of keep) { const q = path.join(OUT, f); fs.mkdirSync(path.dirname(q), { recursive: true }); fs.copyFileSync(path.join(SRC, f), q); }

/* tabella dello spazio libero (tools/spazio.js): la carica game.js da solo, con la sua versione */
const TAB = ['maps/spazio.js', 'maps/solidi.js']; for (const SPZ of TAB) if (keep.includes(SPZ)) { const g = path.join(OUT, 'game.js'), t = fs.readFileSync(g, 'utf8'); if (!t.includes(`'${SPZ}'`)) die('game.js non carica più ' + SPZ); fs.writeFileSync(g, t.replace(`'${SPZ}'`, `'${SPZ}?v=${sha(fs.readFileSync(path.join(OUT, SPZ))).slice(0, 10)}'`)); } else console.warn(`ATTENZIONE: manca ${SPZ}, lanciare node tools/${path.basename(SPZ)}`);

/* index.html: via gli script esclusi, versione su quelli rimasti */
const ip = path.join(OUT, 'index.html'); let html = fs.readFileSync(ip, 'utf8'); const used = [];
html = html.replace(/<script\b[^>]*?\bsrc="([^"]+)"[^>]*><\/script>/g, (tag, src) => {
  if (/^https?:|^\/\//.test(src)) return tag; const f = src.split('?')[0].replace(/^\.?\//, ''); if (skip(f)) return ''; const p = path.join(OUT, f); if (!fs.existsSync(p)) die(`index.html chiede ${f}, che non esiste`); used.push(f);
  return tag.replace(`src="${src}"`, `src="${f}?v=${sha(fs.readFileSync(p)).slice(0, 10)}"`);
});
fs.writeFileSync(ip, html); if (!used.length) die('nessuno script trovato in index.html');

/* controlli */
for (const f of keep.filter(f => f.endsWith('.js'))) { const r = spawnSync(process.execPath, ['--check', path.join(OUT, f)], { encoding: 'utf8' }); if (r.status) die(`${f} non si compila\n${r.stderr}`); }
for (const m of html.matchAll(/(?:href|src)="([^"#:?]+\.(?:png|svg|webmanifest|css|jpg|webp|mp4|html))"/g)) if (!fs.existsSync(path.join(OUT, m[1].replace(/^\//, '')))) die(`index.html chiede ${m[1]}, che non esiste`);
const maps = keep.filter(f => !TAB.includes(f) && /^maps\/[a-z0-9-]+\.js$/.test(f)), lost = maps.filter(f => !used.includes(f)); if (lost.length) die('mappe non caricate da index.html: ' + lost.join(', '));
const srv = (await import(path.join(ROOT, 'src/tracks.js'))).TRACKS, ids = maps.map(f => f.slice(5, -3)).sort(), known = Object.keys(srv).sort(); if (ids.join() !== known.join()) die(`mappe (${ids}) diverse da src/tracks.js (${known})`);
for (const id of ids) { const m = /\blaps:\s*(\d+)/.exec(fs.readFileSync(path.join(OUT, 'maps', id + '.js'), 'utf8')), n = m ? +m[1] : 3; if (n !== srv[id].laps) die(`${id}: ${n} giri nella mappa, ${srv[id].laps} in src/tracks.js`); }
const idle = keep.filter(f => f.endsWith('.js') && !TAB.includes(f) && !used.includes(f)); if (idle.length) console.warn('ATTENZIONE, script copiati ma non caricati: ' + idle.join(', '));

/* manifesto: _headers non è un file da caricare, va nella configurazione degli asset */
const man = {}; let tot = 0; for (const f of walk(OUT).sort()) {
  if (f === '_headers') continue; const b = fs.readFileSync(path.join(OUT, f)), ext = path.extname(f).slice(1).toLowerCase(); if (!TYPE[ext]) die('tipo sconosciuto: ' + f); if (b.length > 25 * 1024 * 1024) die('oltre 25 MB: ' + f);
  man['/' + f] = { hash: sha(b.toString('base64') + ext).slice(0, 32), size: b.length, type: TYPE[ext] }; tot += b.length;
}
if (arg.includes('--worker')) {
  const w = path.join(ROOT, 'dist-worker'); fs.rmSync(w, { recursive: true, force: true }); const r = spawnSync(path.join(ROOT, 'node_modules/.bin/wrangler'), ['deploy', '--dry-run', '--outdir', w], { cwd: ROOT, encoding: 'utf8' }); if (r.status) die('worker\n' + r.stdout + r.stderr);
  for (const f of fs.readdirSync(w)) if (!/^worker\.js$|-schema\.sql$/.test(f)) fs.rmSync(path.join(w, f)); console.log('worker:', fs.readdirSync(w).map(f => `${f} (${fs.statSync(path.join(w, f)).size} byte, sha256 ${sha(fs.readFileSync(path.join(w, f))).slice(0, 16)})`).join(', '));
}
const ji = arg.indexOf('--json'); if (ji >= 0) { if (!arg[ji + 1]) die('--json vuole un file'); fs.writeFileSync(arg[ji + 1], JSON.stringify(man, null, 1)); }
for (const [f, m] of Object.entries(man)) console.log(m.hash, String(m.size).padStart(8), f);
console.log(`${Object.keys(man).length} file, ${(tot / 1048576).toFixed(2)} MB. Esclusi: ${out.join(', ') || 'nessuno'}`);
