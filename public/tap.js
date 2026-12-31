/* Scia: tocchi affidabili. Su iOS il click non arriva se il dito scivola di poco o se un altro dito è ancora giù:
   qui il pulsante si attiva al rilascio, e il click nativo eventuale viene ignorato perché già servito. */
{
  const down = new Map(); let last = null, when = 0, mine = false;
  const target = e => e.target.closest && e.target.closest('button,a[href],[role=button]');
  addEventListener('pointerdown', e => { const b = target(e); if (b && e.pointerType !== 'mouse' && !b.closest('#race')) down.set(e.pointerId, { b, x: e.clientX, y: e.clientY, t: performance.now() }); }, true);
  addEventListener('pointercancel', e => down.delete(e.pointerId), true);
  addEventListener('pointerup', e => {
    const d = down.get(e.pointerId); if (!d) return; down.delete(e.pointerId); if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 24 || performance.now() - d.t > 1200 || d.b.disabled) return;
    const r = d.b.getBoundingClientRect(); if (e.clientX < r.left - 12 || e.clientX > r.right + 12 || e.clientY < r.top - 12 || e.clientY > r.bottom + 12) return;
    last = d.b; when = performance.now(); mine = true; try { d.b.click(); } finally { mine = false; }
  }, true);
  addEventListener('click', e => { if (mine || !e.isTrusted) return; const b = target(e); if (performance.now() - when < 700 && last && (b === last || !last.isConnected || last.offsetParent === null)) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
}
