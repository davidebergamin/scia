/* Scia: chat vocale fra i giocatori della stanza. Audio diretto da telefono a telefono (WebRTC), il server passa solo i messaggi di aggancio.
   Si accende col microfono, nella stanza o in gara: primo tocco = entri in voce, poi muto / non muto; tenuto premuto o uscendo dalla stanza = esci. */
{
  const $ = id => document.getElementById(id), P = new Map(), ICE = [{ urls: ['stun:stun.cloudflare.com:3478', 'stun:stun.l.google.com:19302'] }];
  let on = false, muto = false, flusso = null, attesa = false, tick = 0;
  const RX = () => window.RoomX, stanza = () => window.Net && Net.room, sessione = t => { try { if (navigator.audioSession) navigator.audioSession.type = t; } catch { } };
  const manda = (to, d) => { try { RX().relay(to, d); } catch { } };
  function chiudi(id) { const q = P.get(id); if (!q) return; P.delete(id); clearTimeout(q.t); try { q.pc.close(); } catch { } q.a.srcObject = null; q.a.remove(); dipingi(); }
  /* chi ha l'identità più bassa chiama, l'altro risponde: mai due offerte insieme */
  function apri(id) {
    chiudi(id); const pc = new RTCPeerConnection({ iceServers: ICE }), a = document.createElement('audio'), q = { pc, a, c: [], ok: false, liv: 0 }; a.autoplay = true; a.setAttribute('playsinline', ''); document.body.append(a); P.set(id, q);
    if (flusso) for (const t of flusso.getTracks()) pc.addTrack(t, flusso); else pc.addTransceiver('audio', { direction: 'recvonly' });
    pc.onicecandidate = e => { if (e.candidate) manda(id, { c: e.candidate.toJSON() }); }; pc.ontrack = e => { a.srcObject = e.streams[0] || new MediaStream([e.track]); const p = a.play(); p && p.catch(() => { }); };
    pc.onconnectionstatechange = () => { q.ok = pc.connectionState === 'connected'; if (pc.connectionState === 'failed' && P.get(id) === q) { chiudi(id); setTimeout(intorno, 1500); } dipingi(); };
    q.t = setTimeout(() => { if (P.get(id) === q && !q.ok) { chiudi(id); intorno(); } }, 15000); return q;
  }
  async function chiama(id) { const q = apri(id); try { await q.pc.setLocalDescription(await q.pc.createOffer()); manda(id, { o: q.pc.localDescription.sdp }); } catch { chiudi(id); } }
  async function rx(id, d) {
    if (!on || !d || typeof d !== 'object') return; let q = P.get(id);
    try {
      if (typeof d.o === 'string') { q = apri(id); await q.pc.setRemoteDescription({ type: 'offer', sdp: d.o }); await q.pc.setLocalDescription(await q.pc.createAnswer()); manda(id, { r: q.pc.localDescription.sdp }); }
      else if (typeof d.r === 'string' && q && q.pc.signalingState === 'have-local-offer') await q.pc.setRemoteDescription({ type: 'answer', sdp: d.r });
      else if (d.c && q) { if (q.pc.remoteDescription) await q.pc.addIceCandidate(d.c); else q.c.push(d.c); }
      if (q && q.pc.remoteDescription && q.c.length) for (const c of q.c.splice(0)) await q.pc.addIceCandidate(c);
    } catch { }
  }
  /* chi c'è in voce nella stanza: mi aggancio ai nuovi, lascio chi è uscito */
  function intorno() {
    const R = stanza(); if (on && !R) return spegni(); if (!R) return dipingi(); const me = R.players.find(p => p.me), vivi = new Set(); if (on && me) for (const p of R.players) if (!p.me && RX().of(p.peer).vc) { vivi.add(p.peer); if (!P.has(p.peer) && me.peer < p.peer) chiama(p.peer); }
    for (const id of [...P.keys()]) if (!vivi.has(id)) chiudi(id); dipingi();
  }
  async function accendi() {
    if (on || attesa || !stanza()) return; if (!window.RTCPeerConnection) return avviso('Questo telefono non ha la chat vocale'); attesa = true; dipingi(); sessione('play-and-record');
    try { flusso = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); } catch { flusso = null; avviso('Microfono negato: senti gli altri ma non ti sentono'); }
    attesa = false; if (!stanza()) { if (flusso) flusso.getTracks().forEach(t => t.stop()); flusso = null; sessione('playback'); return dipingi(); }
    on = true; muto = !flusso; if (window.Snd && Snd.voce) Snd.voce(true); RX().set({ vc: 1 }); intorno(); clearInterval(tick); tick = setInterval(livelli, 180);
  }
  function spegni() { if (!on) return dipingi(); on = false; muto = false; clearInterval(tick); for (const id of [...P.keys()]) chiudi(id); if (flusso) flusso.getTracks().forEach(t => t.stop()); flusso = null; if (RX()) RX().set({ vc: null }); if (window.Snd && Snd.voce) Snd.voce(false); sessione('playback'); dipingi(); }
  function silenzia() { if (!flusso) return avviso('Microfono negato nelle impostazioni del browser'); muto = !muto; for (const t of flusso.getAudioTracks()) t.enabled = !muto; dipingi(); }
  function livelli() { let parla = false; for (const q of P.values()) { const r = q.pc.getReceivers()[0], s = r && r.getSynchronizationSources && r.getSynchronizationSources()[0]; if (s && s.audioLevel > .03) parla = true; } for (const b of bt) b.classList.toggle('parla', parla); }
  const avviso = t => { const e = $('lbWait'); if (document.body.dataset.s === 'lobby' && e) { e.textContent = t; } else if (window.UI && UI.feed) UI.feed(t, 'bad'); };
  const MIC = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/><path class="no" d="M4 4l16 16"/></svg><em></em>', bt = [];
  function dipingi() { const R = stanza(), n = [...P.values()].filter(q => q.ok).length; for (const b of bt) { b.hidden = !R; b.classList.toggle('on', on && !muto); b.classList.toggle('mu', on && muto); b.classList.toggle('att', attesa); b.lastChild.textContent = on && n ? n : ''; b.setAttribute('aria-label', !on ? 'Entra nella chat vocale' : muto ? 'Riattiva il microfono, tieni premuto per uscire' : 'Silenzia il microfono, tieni premuto per uscire'); } }
  for (const id of ['lbVoce', 'bVoce']) { const b = $(id); if (!b) continue; b.innerHTML = MIC; bt.push(b); let t = 0, lungo = false; b.addEventListener('pointerdown', () => { lungo = false; clearTimeout(t); t = setTimeout(() => { if (on) { lungo = true; spegni(); } }, 650); }); for (const e of ['pointerup', 'pointercancel']) b.addEventListener(e, () => clearTimeout(t)); b.addEventListener('click', () => { if (lungo) { lungo = false; return; } on ? silenzia() : accendi(); }); }
  window.Voce = { rx, intorno, accendi, spegni, get stato() { return { on, muto, n: P.size, ok: [...P.values()].filter(q => q.ok).length }; } };
  const via = () => { if (!RX() || !window.Net) return setTimeout(via, 300); RX().on(() => setTimeout(intorno, 0)); Net.onChange(() => setTimeout(intorno, 0)); dipingi(); }; via(); addEventListener('pagehide', spegni);
}
