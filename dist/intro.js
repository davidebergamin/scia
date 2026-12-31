/* Scia: presentazione della mappa prima del via. Tre inquadrature vere (def.shots) con un filo di carrello, nome e slogan.
   game.js: Intro.start(track, online) -> secondi da aggiungere al conto alla rovescia; Intro.cam(resto, cam) posa la camera; Intro.fo = zona da disegnare.
   Online dura uguale per tutti: chi tocca salta solo le immagini e aspetta in griglia. */
const Intro = window.Intro = (() => {
  const $ = i => document.getElementById(i), LEN = 4.8, calm = matchMedia('(prefers-reduced-motion:reduce)').matches, S = { fo: null, skipped: false }; let tr = null, k = -1, hid = true, net = false, lastKey = '', X = new THREE.Vector3(), pick = [], tm = 0;
  const show = v => { document.body.classList.toggle('intro', v); };
  function start(track, online) {
    S.skipped = false; S.fo = null; k = -1; hid = true; net = !!online; tr = track; const d = track.def, key = d.id, n = (d.shots || []).length; show(false);
    /* rivincita e "ricomincia" sulla stessa mappa: si parte subito. Online no, perché deve durare uguale per tutti */
    if (n < 2 || window.__auto || (!online && (key === lastKey || UI.api.sel.mode === 'time' && UI.api.store.get('intro.' + key, 0)))) { lastKey = key; return 0; }
    lastKey = key; UI.api.store.set('intro.' + key, 1); hid = false; pick = n > 3 ? [0, 1, 3] : n === 3 ? [0, 1, 2] : [0, 1, 0];
    $('iN').replaceChildren(...d.name.split(' ').map((w, i) => { const e = document.createElement('span'); e.textContent = w; e.style.animationDelay = .12 + i * .09 + 's'; return e; })); $('iS').firstChild.textContent = d.sub || d.blurb || ''; $('iM').innerHTML = UI.stars(d.level) + `<span>${window.__g.laps} giri</span>`; $('iK').textContent = 'Tocca per saltare'; for (const b of $('iD').querySelectorAll('b')) b.style.transform = ''; show(true); clearTimeout(tm); tm = setTimeout(() => show(false), LEN * 1000 + 6000); return LEN;
  }
  /* resto = secondi prima che la camera torni dietro al rider */
  function cam(left, c) {
    if (hid) { S.fo = null; return false; } if (left <= .02 || document.body.dataset.s !== 'race') { end(); return false; }
    const t = LEN - left, w = LEN / 3, i = Math.min(2, t / w | 0), u = Math.min(1, t / w - i); if (i !== k) { k = i; if (i && !calm) $('iF').animate([{ opacity: .75 }, { opacity: 0 }], { duration: 260 }); if (i) Snd.play('whoosh'); }
    try { S.fo = SHOT(tr, pick[i], c); } catch (e) { console.warn('intro', e); end(); return false; }
    if (!calm) { const e = u - .5, dir = [1, -1, 1][i]; c.translateX(e * 3.2 * dir); c.translateY(e * (i === 1 ? 1.4 : -.5)); c.translateZ(i === 2 ? 2.4 - u * 4.8 : -e * 2.6); c.rotateY(e * -.05 * dir); c.updateMatrixWorld(); }
    const B = $('iD').querySelectorAll('b'); for (let j = 0; j < 3; j++) B[j].style.transform = `scaleX(${j < i ? 1 : j === i ? u.toFixed(2) : 0})`; return true;
  }
  function end() { if (hid) return; hid = true; S.fo = null; clearTimeout(tm); show(false); const c = $('coach'); c.style.animation = 'none'; void c.offsetWidth; c.style.animation = ''; }
  $('intro').addEventListener('pointerup', () => { if (hid) return; Snd.play('tap'); if (!net) S.skipped = true; end(); });
  addEventListener('keydown', e => { if (!hid && /Space|Enter|Escape/.test(e.code)) { e.stopPropagation(); if (!net) S.skipped = true; end(); } }, true);
  return Object.assign(S, { start, cam, end, LEN, again() { lastKey = ''; } });
})();
