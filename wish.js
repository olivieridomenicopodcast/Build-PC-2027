/* ============================================================
   LISTA DESIDERI: PC e configurazioni trovati nei negozi, con link
   ============================================================ */
const WISH_KEY = 'buildpc2027_wish';
const WISH_STATUS = {
  eval: { label: '💡 Da valutare', c: 'warn' },
  fav: { label: '⭐ Preferito', c: 'good' },
  buy: { label: '✅ Acquistato', c: 'eq' },
};
const wish = {
  items: [
    { id: 'w-v8', title: 'EGEMONE V8 · Ryzen 7 7800X3D, RX 9070 XT 16 GB, 32 GB DDR5-6000', shop: 'PJ DIGITALSTORE', url: 'https://share.google/atLAizxenldQCTldB',
      price: 2539, status: 'fav', cmpId: 'c-v8g', added: '2026-11-11', rev: 2,
      note: 'Arriva con Windows 11 Pro e già montato. Alimentatore: MSI MAG A750BN 750 W Bronze. Da chiedere: passaggio al Gigabyte UD850GM 850 W Gold (come nella V2) e relativo supplemento.' },
  ],
  edit: null,
  seeded: ['w-v8'],
};
try { const d = JSON.parse(localStorage.getItem(WISH_KEY) || 'null'); if (d && Array.isArray(d.items)) { wish.items = d.items; if (Array.isArray(d.seeded)) wish.seeded = d.seeded; } } catch (e) { /* ignore */ }

const wishSave = () => { try { localStorage.setItem(WISH_KEY, JSON.stringify({ items: wish.items, seeded: wish.seeded })); } catch (e) { /* ignore */ } };
const wishData = () => ({ items: wish.items, seeded: wish.seeded });

/* voci predefinite aggiunte nelle nuove build (una sola volta) */
const WISH_SEEDS = [
  { id: 'w-thor', title: 'PC Thor 2.0 · Ryzen 7 7800X3D, RX 9070 XT 16 GB, 32 GB DDR5-6000, 1 TB, AIO 360, 850 W Gold', shop: 'Golookshop.it', url: 'https://www.golookshop.it/shop/pc-tatanka/',
    price: 2579, status: 'fav', cmpId: 'c-thor', added: '2026-11-13',
    note: 'Candidata migliore finora (prezzo salito il 24/11 da 2.479 € a 2.579 €): stessa potenza della V8 a ~60 € in meno, MSI A850GL 850 W Gold, garanzia 24 mesi su ogni componente, Windows 11 Pro. Link verificato da te: la pagina «pc-tatanka» è la Thor 2.0. Da chiedere su WhatsApp: tempo di consegna reale (sito: 15-20 giorni lavorativi), scheda video già montata?, modelli esatti di SSD e AIO, latenza RAM, prezzo del cambio 7800X3D → 9800X3D, fattura da privato. Trustpilot 4,9/5 su ~700 recensioni (dato tuo).' },
  { id: 'w-gladio', title: 'GLADIO G2 · Ryzen 5 7500X3D, RX 9060 XT 16 GB, 32 GB DDR5-6000, 1 TB, AIO 360, Windows 11 Pro', shop: 'PJ Digitalstore', url: '',
    price: 2199.99, status: 'fav', cmpId: 'c-gladio', added: '2026-11-24',
    note: 'Black Friday -6% (regolare 2.349,99 €). Scelta sensata per il tuo uso: Full HD a 165 Hz sul tuo monitor, PC non principale per il gioco, niente montaggio 4K, 16 GB di VRAM e 32 GB di RAM. Risparmi ~340 € rispetto alla V8. Rate Klarna: 3 × 733,33 €. Da controllare: alimentatore 750 W Bronze (probabilmente MSI A750BN), modelli di SSD e scheda madre, scheda video già montata, tempi di consegna, garanzia, prezzo dell\'SSD da 2 TB. Limiti: CPU 6 core e GPU di fascia media; se un giorno vorrai più potenza, cambi la scheda video. Aggiungi qui il link della pagina del prodotto.' },
  { id: 'w-v5evo', title: 'GLADIO V5 EVO · Ryzen 5 9600X, RX 9060 XT 16 GB, 32 GB DDR5-6000, 1 TB, AIO MSI A13 360, 850 W Gold', shop: 'PJ Digitalstore', url: 'https://www.pjdigitalstore.com/products/gladio-v5-pc-gaming-ryzen-5-9600x-rx-9060-xt-16gb-ram-32gb-6000mhz-ddr5-ssd-nvme-1000gb-dissipatore-a-liquido-360mm-windows-11-pro#pj-scheda',
    price: 2199.99, status: 'fav', cmpId: 'c-v5evo', added: '2026-11-24',
    note: 'SCELTA PRINCIPALE. Black Friday -8% (regolare 2.399,99 €). Stesso prezzo della Gladio G2 ma con alimentatore Gigabyte UD850GM 850 W Gold (invece di un 750 W Bronze) e AIO MSI A13 dichiarato. CPU 9600X al posto del 7500X3D: per te (fps poco importanti) è irrilevante. Full HD sui tuoi monitor, PC non principale per il gioco. Klarna: 3 rate da 733,33 €, la prima alla conferma dell\'ordine. Da controllare: modelli di SSD e scheda madre, scheda video già montata, tempi di consegna, garanzia, prezzo di un SSD da 2 TB.' },
  { id: 'w-vs5', title: 'GLADIO VS5 · Ryzen 5 7500X3D, RX 9060 XT 16 GB (bianca), 32 GB DDR5-6000 CL30, 1 TB, AIO MSI A13 360, Windows 11 Pro', shop: 'PJ Digitalstore', url: 'https://www.pjdigitalstore.com/products/gladio-vs5-pc-gaming-ryzen-5-7500x3d-rx-9060-xt-16gb-white-ram-32gb-6000mhz-ddr5-ssd-nvme-1000gb-dissipatore-a-liquido-360mm-windows-11-pro#pj-scheda',
    price: 2099.99, status: 'fav', cmpId: 'c-vs5', added: '2026-11-24',
    note: 'SCELTA PRINCIPALE. PRONTA CONSEGNA. Black Friday -8% (regolare 2.279,99 €). La più economica delle tre Gladio e con i modelli dichiarati: RAM Patriot CL30, scheda madre MSI B850 Gaming Plus WiFi, scheda video Gigabyte Gaming OC Ice, SSD Kingston SNV3, alimentatore MSI A750BN 750 W Bronze. Case, scheda video e AIO bianchi. Non pensi di cambiare scheda video per 3-4 anni, quindi il 750 W Bronze basta (assorbimento al picco ~380 W). Klarna: 3 rate da ~700 €, la prima alla conferma. Da controllare: che il prezzo e la pronta consegna reggano, scheda video già montata, garanzia.' },
  { id: 'w-ai-locali', title: 'AI locali sul PC nuovo: LM Studio, Ollama, ComfyUI, PyTorch', shop: '', url: 'https://lmstudio.ai',
    price: 0, status: 'eval', added: '2026-12-15',
    note: 'Da fare dopo aver sistemato i driver e reso il sistema stabile. Parti da LM Studio (chat offline, il più semplice), poi eventualmente ComfyUI/PyTorch per le immagini (su scheda AMD richiedono più passaggi: controllare le istruzioni aggiornate). Non installare il Bundle AI da 32 GB di AMD: meglio i singoli programmi quando servono. La RX 9060 XT con 16 GB di VRAM è un buon punto di partenza.' },
];
wish.items.forEach(x => { if (x.id === 'w-thor' && /ATTENZIONE: il link/.test(x.note || '')) x.note = x.note.replace(/ ATTENZIONE: il link[^.]*\.[^.]*\.[^.]*€\./, ' Link verificato da te: la pagina «pc-tatanka» è la Thor 2.0.'); });
wish.items.forEach(x => { if (x.id === 'w-thor' && x.price === 2479 && !x.priceUpd) { x.price = 2579; x.priceUpd = true; x.note = (x.note || '') + ' Aggiornamento 24/11: il prezzo è salito da 2.479 € a 2.579 €.'; wishSave(); } });
wish.items.forEach(x => { if (x.id === 'w-v8' && x.price === 2639 && !x.bf) { x.price = 2539; x.bf = true; x.note = (x.note || '') + ' Black Friday: V8 base 2.499 € + 39,99 € per l\'850 W Gold Gigabyte = 2.538,99 € (confermato su WhatsApp da PJ Digitalstore).'; wishSave(); } });
wish.items.forEach(x => { if (x.id === 'w-gladio' && !x.demoted) { x.status = x.status === 'fav' ? 'eval' : x.status; x.demoted = true; x.note = (x.note || '') + ' Aggiornamento: la V5 EVO, a parità di prezzo, ha un alimentatore migliore ed è diventata la scelta principale.'; wishSave(); } });
wish.items.forEach(x => { if (x.id === 'w-v5evo' && !x.url) { x.url = 'https://www.pjdigitalstore.com/products/gladio-v5-pc-gaming-ryzen-5-9600x-rx-9060-xt-16gb-ram-32gb-6000mhz-ddr5-ssd-nvme-1000gb-dissipatore-a-liquido-360mm-windows-11-pro#pj-scheda'; x.note = (x.note || '').replace(' Aggiungi qui il link della pagina del prodotto.', '') + ' Klarna: la prima rata di 733,33 € si paga alla conferma dell\'ordine.'; wishSave(); } });
wish.items.forEach(x => { if (x.id === 'w-v5evo' && !x.demoted) { x.status = x.status === 'fav' ? 'eval' : x.status; x.demoted = true; x.note = (x.note || '') + ' Aggiornamento: la VS5, a 100 € in meno e in pronta consegna, è diventata la scelta principale.'; wishSave(); } });
wish.items.forEach(x => { if (x.id === 'w-vs5' && !x.bought) { x.status = 'buy'; x.bought = true; x.note = (x.note || '') + ' ORDINATO il 25/11/2026. Da fare: confermare per iscritto data di spedizione (lunedì 30/11) e configurazione, video all\'apertura, controllo dei pezzi, Secure Boot/TPM, prova per i primi giorni (14 giorni di recesso), poi migrazione OneDrive/Pro Tools.'; wishSave(); } });
WISH_SEEDS.forEach(s => { if (!wish.seeded.includes(s.id)) { wish.items.push(s); wish.seeded.push(s.id); } });
wishSave();
/* aggiorna la voce della V8 salvata prima della conferma dell'alimentatore (una sola volta) */
wish.items.forEach(x => { if (x.id === 'w-v8' && !x.rev) { x.price = 2639; x.status = x.status === 'eval' ? 'fav' : x.status; x.cmpId = 'c-v8g'; x.rev = 2;
  x.note = 'Con alimentatore Gigabyte UD850GM PG5 V2, 850 W Gold ATX 3.1 (+40 € sul prezzo base di 2.599 €, confermato dal negozio). Arriva con Windows 11 Pro e già montato. Da chiedere ancora: modello SSD, latenza RAM, licenza Windows OEM o retail, garanzia, tempi di consegna.'; wishSave(); } });

function wishHost(url) { try { return new URL(url).hostname.replace(/^www\./, ''); } catch (e) { return ''; } }
function wishSafeUrl(u) { try { const x = new URL(u.trim()); return /^https?:$/.test(x.protocol) ? x.href : ''; } catch (e) { return ''; } }

function renderWish() {
  const order = { fav: 0, eval: 1, buy: 2 };
  const items = wish.items.slice().sort((a, b) => order[a.status] - order[b.status]);
  const ed = wish.edit && wish.items.find(i => i.id === wish.edit);
  const card = it => {
    const st = WISH_STATUS[it.status] || WISH_STATUS.eval;
    const c = it.cmpId && cmp.cands.find(x => x.id === it.cmpId);
    let cmpBox = '';
    if (c) {
      const x = cmpEval(c), d = x.dEur;
      cmpBox = `<div class="w-cmp"><span class="vchip ${x.v.k}">${x.v.t}</span><span>Voto <b style="color:${x.cEv.tier.color}">${x.cEv.overall}</b> · pezzi ${d > 0 ? '+' : d < 0 ? '−' : ''}${euro(Math.abs(d))} vs la tua build · prezzi ${state.mode === 'A' ? '27 ott' : '15 ott'}</span></div>`;
    }
    return `<article class="wcard st-${it.status}">
      <header><button class="vchip ${st.c} wst" data-wish-cycle="${it.id}" title="Clicca per cambiare stato">${st.label}</button>${it.shop ? `<span class="chip">${esc(it.shop)}</span>` : ''}</header>
      <h3>${esc(it.title)}</h3>
      <div class="w-price"><b>${it.price ? euro(it.price) : '—'}</b><small>${it.added ? 'aggiunto il ' + new Date(it.added).toLocaleDateString('it-IT') : ''}</small></div>
      ${cmpBox}
      ${it.note ? `<p class="w-note">${esc(it.note)}</p>` : ''}
      <div class="w-act">
        ${it.url ? `<a class="btn primary" href="${esc(it.url)}" target="_blank" rel="noopener noreferrer">Apri il link ↗</a>` : ''}
        ${c ? `<button class="btn" data-wish-cmp="${it.cmpId}">Vedi confronto</button>` : ''}
        <button class="btn" data-wish-edit="${it.id}">Modifica</button>
        <button class="btn" data-wish-del="${it.id}">Elimina</button>
      </div>
      ${it.url ? `<p class="w-url muted small">${esc(wishHost(it.url))}</p>` : ''}
    </article>`;
  };
  $('#view-wish').innerHTML = `
    <div class="head"><span class="chip">I PC che ti piacciono</span><h1>Lista desideri</h1>
      <p class="muted">Tieni qui i PC e le configurazioni trovate nei negozi, con il link per tornarci. Se una configurazione è anche nel Confronta, vedi subito se conviene.</p></div>
    <div class="wgrid">${items.length ? items.map(card).join('') : '<div class="panel"><p class="muted">La lista è vuota: aggiungi la prima voce qui sotto.</p></div>'}</div>

    <h2>${ed ? 'Modifica voce' : 'Aggiungi alla lista'}</h2>
    <div class="panel cmpform" id="wish-form">
      <div class="nm-grid f3">
        <label class="field"><span>Nome del PC</span><input id="wf-title" value="${esc(ed ? ed.title : '')}" placeholder="Es. Modello · CPU, GPU, RAM"></label>
        <label class="field"><span>Negozio</span><input id="wf-shop" value="${esc(ed ? ed.shop : '')}" placeholder="Es. PJ DIGITALSTORE"></label>
        <label class="field"><span>Prezzo (€)</span><input id="wf-price" type="number" min="0" step="1" value="${ed ? ed.price || '' : ''}"></label>
      </div>
      <label class="field"><span>Link</span><input id="wf-url" type="url" value="${esc(ed ? ed.url : '')}" placeholder="https://…"></label>
      <div class="nm-grid f3">
        <label class="field"><span>Stato</span><select id="wf-status">${Object.entries(WISH_STATUS).map(([k, v]) => `<option value="${k}" ${(ed ? ed.status : 'eval') === k ? 'selected' : ''}>${v.label}</option>`).join('')}</select></label>
        <label class="field"><span>Collegata al Confronta</span><select id="wf-cmp"><option value="">— nessuna —</option>${cmp.cands.map(c => `<option value="${c.id}" ${ed && ed.cmpId === c.id ? 'selected' : ''}>${esc(c.name)} · ${euro(c.price)}</option>`).join('')}</select></label>
        <label class="field"><span>Note</span><input id="wf-note" value="${esc(ed ? ed.note || '' : '')}" placeholder="Cose da chiedere al negozio…"></label>
      </div>
      <div class="dlg-act"><button class="btn primary" data-wish="save">${ed ? 'Salva modifiche' : 'Aggiungi alla lista'}</button>${ed ? '<button class="btn" data-wish="cancel">Annulla</button>' : ''}</div>
      <p id="wf-msg" class="sync-msg err" role="status"></p>
    </div>`;
}

document.addEventListener('click', e => {
  const t = e.target.closest('[data-wish],[data-wish-cycle],[data-wish-edit],[data-wish-del],[data-wish-cmp]');
  if (!t || state.tab !== 'wish') return;
  if (t.dataset.wishCycle) {
    const it = wish.items.find(i => i.id === t.dataset.wishCycle), ks = Object.keys(WISH_STATUS);
    it.status = ks[(ks.indexOf(it.status) + 1) % ks.length]; wishSave(); renderWish();
  } else if (t.dataset.wishEdit) { wish.edit = t.dataset.wishEdit; renderWish(); document.getElementById('wish-form').scrollIntoView({ behavior: 'smooth' }); }
  else if (t.dataset.wishDel) { if (confirm('Togliere questa voce dalla lista?')) { wish.items = wish.items.filter(i => i.id !== t.dataset.wishDel); wishSave(); renderWish(); } }
  else if (t.dataset.wishCmp) { cmp.sel = t.dataset.wishCmp; cmpSave(); showTab('cmp'); }
  else if (t.dataset.wish === 'cancel') { wish.edit = null; renderWish(); }
  else if (t.dataset.wish === 'save') {
    const title = document.getElementById('wf-title').value.trim(), raw = document.getElementById('wf-url').value.trim(), url = raw ? wishSafeUrl(raw) : '';
    const msg = document.getElementById('wf-msg');
    if (!title) { msg.textContent = 'Inserisci il nome del PC.'; return; }
    if (raw && !url) { msg.textContent = 'Il link non è valido: deve iniziare con http:// o https://'; return; }
    const it = { id: wish.edit || 'w-' + Date.now().toString(36), title, shop: document.getElementById('wf-shop').value.trim(), url,
      price: +document.getElementById('wf-price').value || 0, status: document.getElementById('wf-status').value, cmpId: document.getElementById('wf-cmp').value,
      note: document.getElementById('wf-note').value.trim(), added: (wish.items.find(i => i.id === wish.edit) || {}).added || new Date().toISOString().slice(0, 10) };
    const i = wish.items.findIndex(x => x.id === it.id);
    if (i >= 0) wish.items[i] = it; else wish.items.push(it);
    wish.edit = null; wishSave(); renderWish();
  }
});
