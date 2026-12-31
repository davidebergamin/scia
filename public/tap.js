/* Scia: tocchi affidabili. Il click nativo di iOS si perde se il dito scivola o se un altro dito è già giù (pausa mentre si sterza).
   Qui il pulsante scatta a touchend, che per Safari è un gesto vero: audio, tastiera, passkey, appunti e condivisione funzionano.
   Un tocco vale solo se nasce e finisce sullo stesso pulsante, nella stessa schermata, senza scorrimento in mezzo.
   I comandi di guida (#btns, #pad) non passano da qui: rispondono a pointerdown in game.js. */
const Tap = window.Tap = (() => {
  const SEL = 'button,a[href],[role=button]', near = (e, s) => e && e.closest ? e.closest(s) : null, now = () => performance.now(), live = new Map();
  let epoch = 0, quiet = 0, last = -1e9, sc = null, scT = -1e9;
  /* appena cambia schermata il secondo colpo di un doppio tocco non deve finire su ciò che è comparso sotto il dito */
  const changed = ms => { const top = now() + ms + 700; epoch++; quiet = now() + ms; requestAnimationFrame(() => setTimeout(() => { quiet = Math.max(quiet, Math.min(top, now() + ms * .75)); }, 0)); };
  const sig = b => b.id || JSON.stringify(b.dataset) + (b.getAttribute('aria-label') || b.textContent);
  const scrollers = b => { const L = []; for (let p = b.parentElement; p; p = p.parentElement) if (p.scrollHeight > p.clientHeight + 1 || p.scrollWidth > p.clientWidth + 1) L.push([p, p.scrollTop, p.scrollLeft]); return L; };
  addEventListener('scroll', e => { sc = e.target; scT = now(); }, { capture: true, passive: true });
  function release(e) {
    for (const t of e.changedTouches) {
      const d = live.get(t.identifier); if (!d) continue; live.delete(t.identifier); if (e.cancelable) e.preventDefault(); last = now(); if (e.type === 'touchcancel' || d.no || d.epoch !== epoch) continue;
      if (Math.hypot(t.clientX - d.x, t.clientY - d.y) > 28 || d.S.some(([p, y, x]) => Math.abs(p.scrollTop - y) + Math.abs(p.scrollLeft - x) > 4)) continue;
      let b = d.b; const hit = near(document.elementFromPoint(t.clientX, t.clientY), SEL);
      /* la lista si è ridisegnata sotto il dito: vale il pulsante gemello */
      if (!b.isConnected) { if (!hit || sig(hit) !== d.k) continue; b = hit; }
      if (b.disabled || near(b, '[inert]')) continue; const r = b.getBoundingClientRect(); if (!r.width || t.clientX < r.left - 12 || t.clientX > r.right + 12 || t.clientY < r.top - 12 || t.clientY > r.bottom + 12) continue;
      if (hit !== b && near(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2), SEL) !== b) continue;
      b.click();
    }
  }
  addEventListener('touchstart', e => {
    for (const t of e.changedTouches) {
      const b = near(t.target, SEL); if (!b || near(b, '#btns')) continue; const S = scrollers(b), T = e.timeStamp || now(); /* ora vera del dito: se il telefono è impegnato l'evento arriva in ritardo */
      live.set(t.identifier, { b, k: sig(b), x: t.clientX, y: t.clientY, epoch, S, no: T < quiet || T - scT < 70 && S.some(q => q[0] === sc) });
      /* gli eventi di un tocco restano legati all'elemento di partenza, anche se viene tolto dalla pagina */
      for (const n of ['touchend', 'touchcancel']) t.target.addEventListener(n, release, { passive: false });
    }
  }, { capture: true, passive: true });
  /* click nativo di riserva dopo un tocco già servito */
  addEventListener('click', e => { if (e.isTrusted && e.detail && e.pointerType !== 'mouse' && now() - last < 500 && near(e.target, SEL)) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
  let s = '', v = ''; new MutationObserver(() => { const d = document.body.dataset; if (d.s === s && d.v === v) return; s = d.s; v = d.v; changed(s === 'end' ? 700 : 260); }).observe(document.body, { attributes: true, attributeFilter: ['data-s', 'data-v'] });
  return { changed };
})();
