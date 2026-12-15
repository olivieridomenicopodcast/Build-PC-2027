/* ============================================================
   TEMPO DI GIOCO: cronometro delle sessioni con pausa.
   Il tempo di pausa si conta solo dentro la singola sessione.
   Il cronometro resta corretto anche se chiudi o ricarichi la pagina.
   ============================================================ */
const PLAY_KEY = 'buildpc2027_play';
const play = Object.assign({ active: null, sessions: [] }, store.get(PLAY_KEY, {}));
const playSave = () => store.set(PLAY_KEY, { active: play.active, sessions: play.sessions });
const fmtDur = ms => { ms = Math.max(0, Math.round(ms / 1000)); const h = Math.floor(ms / 3600), m = Math.floor((ms % 3600) / 60), s = ms % 60; return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`; };
const fmtDurShort = ms => { const m = Math.round(ms / 60000); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')} min`; };
function playTimes(a, now = Date.now()) {
  const cur = a.pausedAt ? now - a.pausedAt : 0, pause = (a.pauseMs || 0) + cur;
  return { cur, pause, play: Math.max(0, now - a.start - pause) };
}
function playStart(game) {
  if (play.active) return;
  play.active = { id: uid(), game: (game || '').trim() || 'Sessione senza nome', start: Date.now(), pausedAt: 0, pauseMs: 0, pauses: 0 };
  playSave(); renderPlay();
}
function playPause() { const a = play.active; if (!a || a.pausedAt) return; a.pausedAt = Date.now(); a.pauses = (a.pauses || 0) + 1; playSave(); renderPlay(); }
function playResume() { const a = play.active; if (!a || !a.pausedAt) return; a.pauseMs = (a.pauseMs || 0) + (Date.now() - a.pausedAt); a.pausedAt = 0; playSave(); renderPlay(); }
function playStop() {
  const a = play.active; if (!a) return;
  if (a.pausedAt) { a.pauseMs = (a.pauseMs || 0) + (Date.now() - a.pausedAt); a.pausedAt = 0; }
  const end = Date.now(), t = playTimes(a, end);
  play.sessions.unshift({ id: a.id, game: a.game, start: a.start, end, playMs: t.play, pauseMs: t.pause, pauses: a.pauses || 0 });
  play.active = null; playSave(); renderPlay();
}
function playStats() {
  const S = play.sessions, tot = S.reduce((n, s) => n + s.playMs, 0), pau = S.reduce((n, s) => n + s.pauseMs, 0), by = {};
  S.forEach(s => { (by[s.game] = by[s.game] || { ms: 0, n: 0 }); by[s.game].ms += s.playMs; by[s.game].n++; });
  return { n: S.length, tot, pau, avg: S.length ? tot / S.length : 0, max: S.reduce((m, s) => Math.max(m, s.playMs), 0), by: Object.entries(by).sort((a, b) => b[1].ms - a[1].ms) };
}
function playClockHtml() {
  const a = play.active; if (!a) return '';
  const t = playTimes(a);
  return `<div class="pclock ${a.pausedAt ? 'paused' : 'run'}"><div class="pstate" id="play-state">${a.pausedAt ? '⏸ In pausa' : '▶ Si gioca'} · <b>${esc(a.game)}</b></div>
    <div class="pbig" id="play-clock">${fmtDur(t.play)}</div><div class="plabel">tempo di gioco</div>
    <div class="psub"><span>☕ Pausa attuale: <b id="play-cur">${fmtDur(t.cur)}</b></span><span>Pause in questa sessione: <b id="play-pause">${fmtDur(t.pause)}</b> (${a.pauses || 0})</span></div>
    <div class="dactions pbtn">${a.pausedAt ? '<button class="btn primary" data-play="resume">▶ Riprendi</button>' : '<button class="btn primary" data-play="pause">⏸ Pausa</button>'}<button class="btn" data-play="stop">⏹ Termina e salva</button><button class="btn" data-play="cancel">Annulla sessione</button></div>
    <p class="muted small">Iniziata alle ${new Date(a.start).toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' })}. Se chiudi la pagina il cronometro continua a contare.</p></div>`;
}
function renderPlay() {
  const st = playStats(), names = [...new Set([...gamesC.items.map(g => g.name), ...play.sessions.map(s => s.game)])];
  $('#view-play').innerHTML = `
    <div class="head"><span class="chip">${st.n} sessioni salvate</span><h1>Tempo di gioco</h1>
      <p class="muted">Avvia il cronometro quando inizi a giocare. Con «Pausa» ferma il tempo di gioco e parte il cronometro della pausa, che si somma solo dentro quella sessione.</p></div>
    ${play.active ? playClockHtml() : `<div class="panel"><h3>Nuova sessione</h3>
      <label class="field"><span>A cosa giochi?</span><input id="play-game" list="play-games" placeholder="Scegli dalla lista o scrivi un nome" autocomplete="off"></label>
      <datalist id="play-games">${names.map(n => `<option value="${esc(n)}">`).join('')}</datalist>
      <div class="dactions"><button class="btn primary" data-play="start">▶ Avvia il cronometro</button></div></div>`}
    <div class="vgrid">
      <div class="panel"><h3>In totale</h3><ul class="kv"><li><span>Tempo giocato</span><b>${fmtDurShort(st.tot)}</b></li><li><span>Tempo in pausa</span><b>${fmtDurShort(st.pau)}</b></li><li><span>Sessioni</span><b>${st.n}</b></li><li><span>Durata media</span><b>${fmtDurShort(st.avg)}</b></li><li><span>Sessione più lunga</span><b>${fmtDurShort(st.max)}</b></li></ul></div>
      <div class="panel"><h3>Per gioco</h3>${st.by.length ? `<ul class="kv">${st.by.map(([g, v]) => `<li><span>${esc(g)} <small class="muted">(${v.n})</small></span><b>${fmtDurShort(v.ms)}</b></li>`).join('')}</ul>` : '<p class="muted">Ancora nessuna sessione.</p>'}</div>
    </div>
    <h2>Storico</h2>
    ${play.sessions.length ? `<div class="slist">${play.sessions.slice(0, 60).map(s => `<article class="gm"><header><b>${esc(s.game)}</b><span class="chip">${fmtDur(s.playMs)}</span></header>
      <p class="small muted">${new Date(s.start).toLocaleString('it-IT', { dateStyle: 'short', timeStyle: 'short' })} → ${new Date(s.end).toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' })}</p>
      <p class="small">☕ Pause: <b>${fmtDur(s.pauseMs)}</b> (${s.pauses}) · Totale in sessione: ${fmtDur(s.playMs + s.pauseMs)}</p>
      <div class="uact"><button class="linkbtn" data-play="del" data-id="${s.id}">Elimina</button></div></article>`).join('')}</div>` : '<p class="muted">Le sessioni terminate compaiono qui.</p>'}`;
}
setInterval(() => {
  if (typeof state === 'undefined' || state.tab !== 'play' || !play.active) return;
  const t = playTimes(play.active), set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
  set('play-clock', fmtDur(t.play)); set('play-cur', fmtDur(t.cur)); set('play-pause', fmtDur(t.pause));
}, 1000);
document.addEventListener('click', e => {
  const b = e.target.closest('[data-play]'); if (!b) return; const a = b.dataset.play;
  if (a === 'start') playStart(document.getElementById('play-game').value);
  else if (a === 'pause') playPause(); else if (a === 'resume') playResume(); else if (a === 'stop') playStop();
  else if (a === 'cancel') { if (confirm('Annullare la sessione in corso? Il tempo non viene salvato.')) { play.active = null; playSave(); renderPlay(); } }
  else if (a === 'del') { if (confirm('Eliminare questa sessione?')) { play.sessions = play.sessions.filter(s => s.id !== b.dataset.id); playSave(); renderPlay(); } }
});
