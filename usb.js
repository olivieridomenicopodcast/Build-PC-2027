/* ============================================================
   GESTIONE PORTE USB: schema del PC (retro, fronte, hub) con cosa
   è collegato in ogni porta. Tutto modificabile.
   ============================================================ */
const USB_KINDS = ['USB-A 10 Gbps', 'USB-C 10 Gbps', 'USB-A 5 Gbps', 'USB-C 5 Gbps', 'USB 2.0', 'Porta dell\'hub'];
const USB_ZONES = ['Retro', 'Fronte', 'Hub'];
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
COLLS.usb = { coll: usbC, title: 'Porta USB', render: () => renderUsb(), defaults: () => ({ zone: 'Retro', kind: 'USB 2.0' }), fields: [
  { k: 'zone', label: 'Dove si trova', type: 'select', options: USB_ZONES }, { k: 'name', label: 'Nome della porta', req: true },
  { k: 'kind', label: 'Tipo di porta', type: 'select', options: USB_KINDS }, { k: 'device', label: 'Cosa è collegato (vuoto = libera)' },
  { k: 'isHub', label: 'Su questa porta c\'è un hub (mostra le sue porte)', type: 'check' }, { k: 'notes', label: 'Note', type: 'textarea' }] };

const usbCls = k => /10 Gbps/.test(k) ? 'u10' : /5 Gbps/.test(k) ? 'u5' : /2\.0/.test(k) ? 'u2' : 'uh';
const usbIcon = k => /USB-C/.test(k)
  ? '<svg viewBox="0 0 44 22" aria-hidden="true"><rect x="3" y="3" width="38" height="16" rx="8" class="pf"/><rect x="11" y="9" width="22" height="4" rx="2" class="pi"/></svg>'
  : '<svg viewBox="0 0 44 22" aria-hidden="true"><rect x="3" y="2" width="38" height="18" rx="3" class="pf"/><rect x="9" y="12" width="26" height="4" rx="1" class="pi"/></svg>';
function usbTile(p) {
  const used = !!(p.device || '').trim();
  return `<div class="utile ${usbCls(p.kind)} ${used ? 'used' : 'free'}">
    <div class="uport">${usbIcon(p.kind)}<small>${esc(p.kind)}</small></div>
    <div class="uarrow" aria-hidden="true">${used ? '▼' : '·'}</div>
    <div class="udev">${used ? `<b>${esc(p.device)}</b>` : '<i>libera</i>'}</div>
    <div class="uname">${esc(p.name)}${p.isHub ? ' · hub' : ''}</div>
    ${p.notes ? `<div class="unote">${esc(p.notes)}</div>` : ''}
    <div class="uact">${used ? `<button class="linkbtn" data-usb-free="${p.id}">Libera</button> · ` : ''}${rowActs('usb', p.id)}</div></div>`;
}
function renderUsb() {
  const by = z => usbC.items.filter(p => p.zone === z);
  const all = usbC.items, free = all.filter(p => !(p.device || '').trim()).length, used = all.length - free;
  const hubPort = all.find(p => p.isHub);
  const zone = (z, title, sub) => by(z).length ? `<section class="uzone z-${z}"><h3>${title}</h3><p class="muted small">${sub}</p><div class="ugrid">${by(z).map(usbTile).join('')}</div></section>` : '';
  $('#view-usb').innerHTML = `
    <div class="head"><span class="chip">Cosa è collegato dove</span><h1>Porte USB</h1>
      <p class="muted">Lo schema delle porte del PC con quello che ci hai attaccato. <b>${free}</b> porte libere, <b>${used}</b> con un dispositivo. Tocca «Modifica» su una porta per cambiare cosa c'è dentro, o «Libera» quando stacchi qualcosa.</p></div>
    <div class="panel dactions"><button class="btn primary" data-coll="usb" data-act="add">＋ Aggiungi porta</button></div>
    <div class="usb-pc" aria-hidden="true">
      <svg viewBox="0 0 360 120"><rect x="110" y="14" width="140" height="96" rx="10" class="uc"/><rect x="122" y="24" width="116" height="10" rx="3" class="uf"/><text x="180" y="30.5" text-anchor="middle" class="ut">FRONTE (sopra)</text>
      <circle cx="180" cy="72" r="16" class="ufan"/><circle cx="180" cy="72" r="4" class="ufan2"/>
      <rect x="262" y="30" width="56" height="64" rx="6" class="ub"/><text x="290" y="66" text-anchor="middle" class="ut">RETRO</text><path d="M252 62 L260 62" class="ua"/></svg></div>
    ${zone('Retro', '🔙 Retro del PC (scheda madre)', 'Le porte sul pannello posteriore. Le più veloci (10 Gbps) per dischi, le 2.0 per tastiera e mouse.')}
    ${hubPort ? zone('Hub', '🔀 Hub USB', `Collegato alla porta «${esc(hubPort.name)}» (${esc(hubPort.kind)}) sul retro: tutto quello che c'è qui divide la velocità di quella porta.`) : zone('Hub', '🔀 Hub USB', '')}
    ${zone('Fronte', '⬆ Fronte (pannello sopra il case)', 'Porte comode per quello che colleghi e scolleghi spesso.')}
    <p class="muted small">Schema indicativo: l'ordine fisico delle porte sul retro può essere diverso, e i nomi sono modificabili. Dati presi a memoria, da verificare a casa.</p>`;
}
document.addEventListener('click', e => {
  const f = e.target.closest('[data-usb-free]'); if (f) { const p = usbC.items.find(x => x.id === f.dataset.usbFree); if (p && confirm('Segnare «' + p.device + '» come scollegato da questa porta?')) { p.device = ''; usbC.save(); renderUsb(); } return; }
});
