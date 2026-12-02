/* ============================================================
   GESTIONE PORTE USB: schema del PC (retro, fronte, hub) con cosa
   è collegato in ogni porta. Tutto modificabile.
   ============================================================ */
const USB_KINDS = ['USB-A 10 Gbps', 'USB-C 10 Gbps', 'USB-A 5 Gbps', 'USB-C 5 Gbps', 'USB 2.0'];
const USB_ZONES = ['Retro', 'Fronte'];
const USB_SEED = [
  { zone: 'Retro', name: 'Porta 1', kind: 'USB-A 10 Gbps', device: 'SSD esterno Samsung T7', notes: '' },
  { zone: 'Retro', name: 'Porta 2', kind: 'USB-C 10 Gbps', device: '', notes: '' },
  { zone: 'Retro', name: 'Porta 3', kind: 'USB-C 10 Gbps', device: '', notes: '' },
  { zone: 'Retro', name: 'Porta 4', kind: 'USB-A 5 Gbps', device: 'Hub USB (6 porte)', notes: 'Da qui partono le porte dell\'hub.', isHub: true },
  { zone: 'Retro', name: 'Porta 5', kind: 'USB 2.0', device: 'Mouse', notes: 'Quale delle 4 porte 2.0 sia quale, da verificare a casa.' },
  { zone: 'Retro', name: 'Porta 6', kind: 'USB 2.0', device: 'Tastiera', notes: '' },
  { zone: 'Retro', name: 'Porta 7', kind: 'USB 2.0', device: 'Digirig (radio da radioamatore)', notes: '' },
  { zone: 'Retro', name: 'Porta 8', kind: 'USB 2.0', device: 'Webcam principale Logitech', notes: '' },
  { zone: 'Fronte', name: 'Porta A 1', kind: 'USB-A 5 Gbps', device: 'Scheda audio Audient iD22', notes: '' },
  { zone: 'Fronte', name: 'Porta A 2', kind: 'USB-A 5 Gbps', device: '', notes: '' },
  { zone: 'Fronte', name: 'Porta C', kind: 'USB-C 10 Gbps', device: '', notes: '' },
  { zone: 'Hub', name: 'Hub 1', kind: 'Porta dell\'hub', device: 'Stream Deck', notes: '' },
  { zone: 'Hub', name: 'Hub 2', kind: 'Porta dell\'hub', device: 'Stampante', notes: '' },
  { zone: 'Hub', name: 'Hub 3', kind: 'Porta dell\'hub', device: 'Webcam secondaria', notes: '' },
  { zone: 'Hub', name: 'Hub 4', kind: 'Porta dell\'hub', device: '', notes: '' },
  { zone: 'Hub', name: 'Hub 5', kind: 'Porta dell\'hub', device: '', notes: '' },
  { zone: 'Hub', name: 'Hub 6', kind: 'Porta dell\'hub', device: '', notes: '' },
];
const usbC = coll('usb', 'buildpc2027_usb', USB_SEED);
const HUBS_KEY = 'buildpc2027_usbhubs';
let usbHubs = store.get(HUBS_KEY, null);
if (!Array.isArray(usbHubs)) usbHubs = [];
const hubSave = () => store.set(HUBS_KEY, usbHubs);
/* migrazione: l'hub del primo schema (porte "Hub" + porta con hub) diventa un oggetto hub a parte */
if (!store.get('buildpc2027_usb_v2', false)) {
  const old = usbC.items.filter(p => p.zone === 'Hub'), hp = usbC.items.find(p => p.isHub);
  if (old.length || hp) {
    usbHubs.push({ id: uid(), name: 'Hub USB', count: old.length || 6, ports: old.map(p => ({ device: p.device || '', notes: p.notes || '' })), at: hp ? 'p:' + hp.id : '' });
    usbC.items = usbC.items.filter(p => p.zone !== 'Hub');
    if (hp) { hp.device = ''; hp.notes = ''; delete hp.isHub; }
    usbC.save(); hubSave();
  }
  store.set('buildpc2027_usb_v2', true);
}
usbHubs.forEach(h => { while (h.ports.length < h.count) h.ports.push({ device: '', notes: '' }); });

COLLS.usb = { coll: usbC, title: 'Porta USB', render: () => renderUsb(), defaults: () => ({ zone: 'Retro', kind: 'USB 2.0' }), fields: [
  { k: 'zone', label: 'Dove si trova', type: 'select', options: USB_ZONES }, { k: 'name', label: 'Nome della porta', req: true },
  { k: 'kind', label: 'Tipo di porta', type: 'select', options: USB_KINDS }, { k: 'device', label: 'Cosa è collegato (vuoto = libera)' },
  { k: 'notes', label: 'Note', type: 'textarea' }] };

/* ---- riferimenti: 'p:<idPorta>' = porta del PC, 'h:<idHub>:<n>' = porta di un hub ---- */
const hubById = id => usbHubs.find(h => h.id === id);
const hubAt = ref => usbHubs.find(h => h.at === ref);
function slotOf(ref) { const r = ref.split(':'); if (r[0] === 'p') return usbC.items.find(p => p.id === r[1]); const h = hubById(r[1]); return h && h.ports[+r[2]]; }
function slotLabel(ref) {
  const r = ref.split(':');
  if (r[0] === 'p') { const p = slotOf(ref); return p ? `${p.zone} · ${p.name} (${p.kind})` : '?'; }
  const h = hubById(r[1]); return h ? `Hub «${h.name}» · porta ${+r[2] + 1}` : '?';
}
const slotFree = ref => { const s = slotOf(ref); return !!s && !(s.device || '').trim() && !hubAt(ref); };
function hubDescendants(id, acc = new Set()) { acc.add(id); usbHubs.forEach(h => { const m = /^h:([^:]+):/.exec(h.at || ''); if (m && acc.has(m[1]) && !acc.has(h.id)) hubDescendants(h.id, acc); }); return acc; }
function allRefs(excludeHub) {
  const ex = excludeHub ? hubDescendants(excludeHub) : new Set(), out = usbC.items.map(p => 'p:' + p.id);
  usbHubs.forEach(h => { if (!ex.has(h.id)) h.ports.forEach((_, i) => out.push(`h:${h.id}:${i}`)); });
  return out;
}
const NOHUB = 'Non collegato (nel cassetto)';
function spotOptions(hubId) {   // porte libere (o quella attuale) dove può andare l'hub
  const cur = hubId && hubById(hubId) ? hubById(hubId).at : '', map = {};
  allRefs(hubId).forEach(r => { if (slotFree(r) || r === cur) map[slotLabel(r)] = r; });
  return { labels: [NOHUB, ...Object.keys(map)], map: { [NOHUB]: '', ...map } };
}
const hubName = h => `${h.name} (${h.count} porte)`;
function unplugHubsAt(refs) { usbHubs.forEach(h => { if (refs.includes(h.at)) h.at = ''; }); }

/* ---- disegno ---- */
const usbCls = k => /10 Gbps/.test(k) ? 'u10' : /5 Gbps/.test(k) ? 'u5' : /2\.0/.test(k) ? 'u2' : 'uh';
const usbIcon = k => /USB-C/.test(k)
  ? '<svg viewBox="0 0 44 22" aria-hidden="true"><rect x="3" y="3" width="38" height="16" rx="8" class="pf"/><rect x="11" y="9" width="22" height="4" rx="2" class="pi"/></svg>'
  : '<svg viewBox="0 0 44 22" aria-hidden="true"><rect x="3" y="2" width="38" height="18" rx="3" class="pf"/><rect x="9" y="12" width="26" height="4" rx="1" class="pi"/></svg>';
function usbTile(ref) {
  const s = slotOf(ref), isP = ref[0] === 'p', kind = isP ? s.kind : 'Porta dell\'hub', hub = hubAt(ref), used = !!(s.device || '').trim() || !!hub;
  const name = isP ? s.name : 'Porta ' + (+ref.split(':')[2] + 1);
  return `<div class="utile ${usbCls(kind)} ${used ? 'used' : 'free'}">
    <div class="uport">${usbIcon(kind)}<small>${esc(kind)}</small></div>
    <div class="uarrow" aria-hidden="true">${used ? '▼' : '·'}</div>
    <div class="udev">${hub ? `<b>🔀 ${esc(hub.name)}</b>` : used ? `<b>${esc(s.device)}</b>` : '<i>libera</i>'}</div>
    <div class="uname">${esc(name)}${hub ? ` · hub da ${hub.count}` : ''}</div>
    ${s.notes ? `<div class="unote">${esc(s.notes)}</div>` : ''}
    <div class="uact"><button class="linkbtn" data-usbp="edit" data-ref="${ref}">Modifica</button>${used && !hub ? ` · <button class="linkbtn" data-usbp="free" data-ref="${ref}">Libera</button>` : ''}${isP ? ` · <button class="linkbtn" data-usbp="del" data-ref="${ref}">Elimina</button>` : ''}</div></div>`;
}
function hubCard(h) {
  const used = h.ports.filter((p, i) => (p.device || '').trim() || hubAt(`h:${h.id}:${i}`)).length;
  return `<article class="uhub"><header><div><h4>🔀 ${esc(h.name)}</h4><p class="muted small">${h.count} porte · ${used} occupate · ${h.at ? 'collegato a <b>' + esc(slotLabel(h.at)) + '</b>' : '<b>non collegato</b>'}</p></div>
    <div class="uact"><button class="btn" data-usbh="move" data-hub="${h.id}">↔ Sposta</button><button class="btn" data-usbh="edit" data-hub="${h.id}">Modifica</button><button class="btn" data-usbh="del" data-hub="${h.id}">Elimina</button></div></header>
    ${h.at ? '<p class="muted small">Le porte dell\'hub dividono la velocità della porta a cui è collegato.</p>' : ''}
    <div class="ugrid">${h.ports.map((_, i) => usbTile(`h:${h.id}:${i}`)).join('')}</div></article>`;
}
function renderUsb() {
  const pc = usbC.items, pcFree = pc.filter(p => slotFree('p:' + p.id) || false).length;
  const hubPorts = usbHubs.reduce((n, h) => n + h.ports.filter((_, i) => slotFree(`h:${h.id}:${i}`)).length, 0);
  const zone = (z, title, sub) => { const it = pc.filter(p => p.zone === z); return it.length ? `<section class="uzone"><h3>${title}</h3><p class="muted small">${sub}</p><div class="ugrid">${it.map(p => usbTile('p:' + p.id)).join('')}</div></section>` : ''; };
  $('#view-usb').innerHTML = `
    <div class="head"><span class="chip">Cosa è collegato dove</span><h1>Porte USB</h1>
      <p class="muted">Lo schema delle porte del PC con quello che ci hai attaccato. Libere: <b>${pcFree}</b> sul PC e <b>${hubPorts}</b> sugli hub. Tocca «Modifica» su una porta per cambiare cosa c'è dentro (o collegarci un hub), «Libera» quando stacchi qualcosa.</p></div>
    <div class="panel dactions"><button class="btn primary" data-usbh="add">🔀 Aggiungi hub USB</button><button class="btn" data-coll="usb" data-act="add">＋ Aggiungi porta del PC</button></div>
    <div class="usb-pc" aria-hidden="true">
      <svg viewBox="0 0 360 120"><rect x="110" y="14" width="140" height="96" rx="10" class="uc"/><rect x="122" y="24" width="116" height="10" rx="3" class="uf"/><text x="180" y="30.5" text-anchor="middle" class="ut">FRONTE (sopra)</text>
      <circle cx="180" cy="72" r="16" class="ufan"/><circle cx="180" cy="72" r="4" class="ufan2"/>
      <rect x="262" y="30" width="56" height="64" rx="6" class="ub"/><text x="290" y="66" text-anchor="middle" class="ut">RETRO</text><path d="M252 62 L260 62" class="ua"/></svg></div>
    ${zone('Retro', '🔙 Retro del PC (scheda madre)', 'Le porte sul pannello posteriore. Le più veloci (10 Gbps) per dischi, le 2.0 per tastiera e mouse.')}
    ${usbHubs.length ? `<section class="uzone"><h3>🔀 Hub USB</h3><p class="muted small">Ogni hub è un oggetto a parte: lo puoi spostare su un'altra porta con «Sposta» senza rifare niente.</p>${usbHubs.map(hubCard).join('')}</section>` : ''}
    ${zone('Fronte', '⬆ Fronte (pannello sopra il case)', 'Porte comode per quello che colleghi e scolleghi spesso.')}
    <p class="muted small">Schema indicativo: l'ordine fisico delle porte sul retro può essere diverso, e i nomi sono modificabili. Dati presi a memoria, da verificare a casa.</p>`;
}

/* ---- azioni ---- */
async function addHub(preAt) {
  const sp = spotOptions('');
  const v = await openForm({ title: 'Aggiungi hub USB', submit: 'Crea', fields: [
    { k: 'name', label: 'Nome dell\'hub', req: true }, { k: 'count', label: 'Quante porte ha', type: 'number', req: true },
    { k: 'at', label: 'Dove è collegato', type: 'select', options: sp.labels }], values: { name: 'Hub USB', count: 4, at: preAt ? slotLabel(preAt) : NOHUB } });
  if (!v) return;
  const n = Math.max(1, Math.min(32, Math.round(+v.count) || 1));
  usbHubs.push({ id: uid(), name: v.name, count: n, ports: Array.from({ length: n }, () => ({ device: '', notes: '' })), at: sp.map[v.at] || '' });
  hubSave(); renderUsb();
}
async function moveHub(id) {
  const h = hubById(id); if (!h) return; const sp = spotOptions(id);
  const v = await openForm({ title: 'Sposta «' + h.name + '»', submit: 'Sposta', fields: [{ k: 'at', label: 'Nuova posizione (solo porte libere)', type: 'select', options: sp.labels }], values: { at: h.at ? slotLabel(h.at) : NOHUB } });
  if (!v) return; h.at = sp.map[v.at] || ''; hubSave(); renderUsb();
}
async function editHub(id) {
  const h = hubById(id); if (!h) return; const sp = spotOptions(id);
  const v = await openForm({ title: 'Modifica hub', fields: [{ k: 'name', label: 'Nome', req: true }, { k: 'count', label: 'Quante porte ha', type: 'number', req: true }, { k: 'at', label: 'Dove è collegato', type: 'select', options: sp.labels }], values: { name: h.name, count: h.count, at: h.at ? slotLabel(h.at) : NOHUB } });
  if (!v) return;
  const n = Math.max(1, Math.min(32, Math.round(+v.count) || 1));
  if (n < h.ports.length) {
    const lost = h.ports.slice(n).map((p, i) => ({ p, ref: `h:${h.id}:${n + i}` })).filter(x => (x.p.device || '').trim() || hubAt(x.ref));
    if (lost.length && !confirm(`Riducendo a ${n} porte perdi ${lost.length} collegamenti (${lost.map(x => x.p.device || hubAt(x.ref).name).join(', ')}). Continuare?`)) return;
    unplugHubsAt(h.ports.slice(n).map((_, i) => `h:${h.id}:${n + i}`)); h.ports.length = n;
  } else while (h.ports.length < n) h.ports.push({ device: '', notes: '' });
  h.name = v.name; h.count = n; h.at = sp.map[v.at] || ''; hubSave(); renderUsb();
}
function delHub(id) {
  const h = hubById(id); if (!h) return; const n = h.ports.filter(p => (p.device || '').trim()).length;
  if (!confirm(`Eliminare l'hub «${h.name}»${n ? ` e i suoi ${n} collegamenti` : ''}?`)) return;
  unplugHubsAt(h.ports.map((_, i) => `h:${h.id}:${i}`)); usbHubs = usbHubs.filter(x => x.id !== id); hubSave(); renderUsb();
}
const NEWHUB = '➕ Crea un nuovo hub qui';
async function editSlot(ref) {
  const s = slotOf(ref); if (!s) return; const isP = ref[0] === 'p', here = hubAt(ref);
  const cand = usbHubs.filter(h => !(ref[0] === 'h' && hubDescendants(h.id).has(ref.split(':')[1])));   // niente cicli
  const lab = {}; cand.forEach(h => { let l = hubName(h); while (lab[l]) l += ' ·'; lab[l] = h; });
  const opts = ['— nessun hub —', ...Object.keys(lab), NEWHUB];
  const fields = [...(isP ? [{ k: 'name', label: 'Nome della porta', req: true }, { k: 'zone', label: 'Dove si trova', type: 'select', options: USB_ZONES }, { k: 'kind', label: 'Tipo di porta', type: 'select', options: USB_KINDS }] : []),
    { k: 'device', label: 'Cosa è collegato (vuoto = libera)' }, { k: 'hubSel', label: 'Oppure un hub USB collegato qui', type: 'select', options: opts }, { k: 'notes', label: 'Note', type: 'textarea' }];
  const hereLabel = here ? Object.keys(lab).find(l => lab[l] === here) : '— nessun hub —';
  const v = await openForm({ title: 'Modifica · ' + slotLabel(ref), fields, values: { ...s, hubSel: hereLabel || '— nessun hub —' } });
  if (!v) return;
  if (isP) { s.name = v.name; s.zone = v.zone; s.kind = v.kind; } s.device = v.device; s.notes = v.notes;
  let makeNew = false;
  if (v.hubSel === NEWHUB) { unplugHubsAt([ref]); makeNew = true; }
  else if (v.hubSel === '— nessun hub —') unplugHubsAt([ref]);
  else { const h = lab[v.hubSel]; if (h) { unplugHubsAt([ref]); h.at = ref; s.device = ''; } }
  if (isP) usbC.save(); hubSave(); if (!isP) hubSave(); renderUsb(); if (makeNew) { s.device = ''; if (isP) usbC.save(); addHub(ref); }
}
document.addEventListener('click', e => {
  const p = e.target.closest('[data-usbp]');
  if (p) { const ref = p.dataset.ref, a = p.dataset.usbp, s = slotOf(ref); if (!s) return;
    if (a === 'edit') editSlot(ref);
    else if (a === 'free') { if (confirm('Segnare «' + s.device + '» come scollegato da questa porta?')) { s.device = ''; usbC.save(); hubSave(); renderUsb(); } }
    else if (a === 'del') { if (confirm('Eliminare la porta «' + s.name + '»?')) { unplugHubsAt([ref]); usbC.items = usbC.items.filter(x => x.id !== s.id); usbC.save(); hubSave(); renderUsb(); } }
    return; }
  const h = e.target.closest('[data-usbh]');
  if (h) { const a = h.dataset.usbh; if (a === 'add') addHub(''); else if (a === 'move') moveHub(h.dataset.hub); else if (a === 'edit') editHub(h.dataset.hub); else if (a === 'del') delHub(h.dataset.hub); }
});
function usbSearch(add) {
  usbC.items.forEach(p => add('usb', p.device || ('Libera · ' + p.name), [p.zone, p.name, p.kind, p.notes].join(' ')));
  usbHubs.forEach(h => { add('usb', 'Hub ' + h.name, h.count + ' porte'); h.ports.forEach((p, i) => { if ((p.device || '').trim()) add('usb', p.device, 'hub ' + h.name + ' porta ' + (i + 1) + ' ' + (p.notes || '')); }); });
}
