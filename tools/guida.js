/* node tools/guida.js [id...] — si guida davvero? Gare simulate senza browser con quattro giocatori diversi contro 7 bot (Normale):
   fermo = solo gas, mai sterzo · princ = sterza in ritardo e male, mai freno né derapata · medio = pilota di prova · bravo = pilota + derapate. Stampa tempo a giro, urti, distacco dai bot. */
const B = require('./base.js'), fs = require('fs'); B.$('globalThis.Scia={newFrame,makePlay,BOARDS,clamp,rng,smooth,get HW(){return HW}}');
const { newFrame, makePlay, BOARDS, clamp, rng } = Scia, V3 = THREE.Vector3, src = fs.readFileSync(__dirname + '/solido.js', 'utf8'); const Mondo = eval('(' + src.slice(src.indexOf('function Mondo'), src.indexOf('\nconst rip')) + ')');
const F = newFrame(), dt = 1 / 60, chi = (process.argv.find(a => a.startsWith('--chi=')) || '--chi=fermo,princ,medio,bravo').slice(6).split(','), dett = process.argv.includes('--dett'), TMAX = +(process.argv.find(a => a.startsWith('--t=')) || '--t=300').slice(4);
for (const id of B.ids(process.argv.slice(2))) {
  const q = B.mappa(id), { t } = q; t.libero = B.$('leggiSpazio')(t); const L = t.main.len; console.log(`== ${id} ${L.toFixed(0)} m`);
  for (const k of chi) {
    Math.random = rng(77); const W = Mondo(t, { n: 8, seed: 7 }), P = W.play, me = W.me; W.laps = 2; me.human = true; me.s = L - 8 - 5 * 5.5; W.riders.forEach(r => { r.prog = r.lap * L + r.s; if (r !== me) P.launchStart(r); }); me.v = 12; let er = 0, old = [], urti = {}, dove = {}, tt = 0, ter = 0; const R = rng(5); let n0 = 0;
    while (W.time < TMAX && !me.fin) { W.passo(dt); for (const r of W.riders) if (r !== me) P.think(r, dt, { k: .937, b: .55 });
      const c = me.c; if (k === 'fermo') { c.steer = c.sy = 0; c.drift = c.jump = c.je = c.be = false; }
      else { P.think(me, dt, { k: 1, b: .5 }); if (k === 'princ') { if (R() < dt * 2) er = (R() - .5) * .7; old.push([c.steer, c.sy]); const o = old.length > 14 ? old.shift() : [0, 0]; c.steer = clamp(Math.sign(o[0]) * Math.min(1, Math.abs(o[0]) * 1.1) + er, -1, 1); c.sy = o[1]; c.drift = c.be = false; }
        if (k === 'bravo') { me.path.at(me.s + (me.path === t.main ? 20 : 0), F); const kk = F.k; c.drift = !me.air && !me.glide && (me.drift ? kk * me.drift > .004 && me.dl < 2.05 || me.dl < 1 && kk * me.drift > .001 : Math.abs(kk) > .0085 && me.v > 30); if (c.drift && !me.drift) c.steer = Math.sign(kk) * Math.max(.3, c.steer * Math.sign(kk)); if (me.en >= 25 && me.boost <= 0 && Math.abs(kk) < .006) c.be = true; } }
      for (const r of W.riders) { P.step(r, dt); W.dopo(r, dt); } const a = P.stats.urto || 0; P.interact(dt); const s = Object.entries(P.stats).filter(e => /^urto|^attore|^caduta/.test(e[0])).reduce((a, e) => a + e[1], 0);
      if (a > n0) { n0 = a; const u = 'u' + B.uDi(t, W.play && me.path === t.main ? me.s : 0).toFixed(0) + (me.path === t.main ? '' : 'k'); dove[u] = (dove[u] || 0) + 1; }
      [...W.riders].sort((a, b) => a.fin && b.fin ? a.fin - b.fin : a.fin ? -1 : b.fin ? 1 : b.prog - a.prog).forEach((r, i) => r.pl = i + 1); }
    const S = P.stats, bl = W.riders.filter(r => r !== me && r.fin).map(r => r.fin).sort((a, b) => a - b); console.log(`  ${k.padEnd(6)} ${me.fin ? 'fine ' + me.fin.toFixed(1) : 'NON ARRIVA, giro ' + me.lap + ' ' + (me.prog / (2 * L) * 100).toFixed(0) + '%'}  posto ${me.pl}  bot ${bl.length ? bl[0].toFixed(1) + '..' + bl[bl.length - 1].toFixed(1) : '-'}  urti ${S.urto || 0} volo ${S['urto volo'] || 0} ostacoli ${Object.keys(S).filter(a => /^attore/.test(a)).reduce((a, b) => a + S[b], 0)} cadute ${S.caduta || 0} anelli ${S.anello || 0} linee ${S.linea || 0} derapate ${(S.derapata1 || 0) + (S.derapata2 || 0) + (S.derapata3 || 0)} NaN ${S.nan || 0}${dett ? ' ' + Object.entries(dove).map(e => e.join('×')).join(' ') : ''}`);
  }
}
