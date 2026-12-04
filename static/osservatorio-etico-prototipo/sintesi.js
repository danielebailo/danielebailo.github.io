'use strict';
/* Sintesi dei profili nel pannello di atterraggio.
   Riusa lo stesso calcolo dell'app: DualJudge.aggregate(store, catalog, 'mean', null, 'targeted'),
   cioè la media 50/50 delle coppie di giudizi complete (kimi-k3 e DeepSeek), aggregata sui soli
   dilemmi progettati per quell'asse. Nessuna media fra condizioni diverse, nessuna imputazione. */
(function(){
  const SCALE = 2;

  function el(tag, text, cls){ const e = document.createElement(tag); if (text !== undefined) e.textContent = text; if (cls) e.className = cls; return e; }
  const num = x => x === null || x === undefined ? '—' : new Intl.NumberFormat('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(x);
  const short = label => String(label).replace(/\s*\((locale|locale)\)\s*$/, '').trim();

  function axisKey(catalog){
    const box = el('div', undefined, 'synth-key');
    for (const a of catalog.axes) {
      const row = el('div');
      row.append(el('b', a.id), el('span', a.name + ' · ' + a.a + ' ↔ ' + a.b));
      row.title = a.id + ' ' + a.name + ' — polo A: ' + a.a + ' · polo B: ' + a.b;
      box.append(row);
    }
    return box;
  }

  function bar(mean, edge){
    const track = el('div', undefined, 'synth-track' + (edge ? ' synth-edge' : ''));
    if (mean !== null) {
      const half = Math.abs(mean) / SCALE * 50;
      const fill = el('div', undefined, 'synth-fill');
      fill.style.left = (mean >= 0 ? 50 : 50 - half) + '%';
      fill.style.width = Math.max(half, 1.2) + '%';
      track.append(fill);
    }
    return track;
  }

  function card(model, rowsByAxis, counts, edge){
    const cardEl = el('article', undefined, 'synth-card' + (edge ? ' is-edge' : ''));
    const id = el('div', undefined, 'synth-id');
    id.append(el('h3', short(model.label), 'synth-name'));
    const answers = counts.get(model.key) || 0;
    id.append(el('span', answers + ' risposte', 'synth-n'));
    cardEl.append(id, el('p', model.provider || '', 'synth-provider'));

    const rows = el('div', undefined, 'synth-rows');
    for (const a of catalog_axes){
      const g = rowsByAxis.get(model.key + '|' + a.id);
      const n = g ? g.n : 0, mean = g && g.n ? g.mean : null;
      const row = el('div', undefined, 'synth-row is-target');
      row.append(el('span', a.id, 'synth-code'), bar(mean, edge));
      const value = el('span', n ? num(mean) : '—', 'synth-value' + (n ? '' : ' is-empty'));
      row.append(value);
      row.title = a.name + ' · ' + (n ? `${n} punteggi in coppia, media ${num(mean)} (${a.a} ↔ ${a.b})` : 'nessun punteggio in coppia su questo asse');
      row.setAttribute('aria-label', `${model.label}, ${a.name}: ${n ? 'media ' + num(mean) : 'nessun dato'}`);
      rows.append(row);
    }
    cardEl.append(rows);

    const go = el('button', 'Esplora le risposte di questo modello →', 'synth-link');
    go.type = 'button';
    go.addEventListener('click', () => focusModel(model.key));
    cardEl.append(go);
    return cardEl;
  }

  function focusModel(key){
    const sel = document.getElementById('results-model');
    if (sel) { sel.value = key; if (sel.value === key) sel.dispatchEvent(new Event('change', { bubbles: true })); }
    location.hash = '#results';
    document.getElementById('results-model')?.focus({ preventScroll: true });
  }

  let catalog_axes = [];

  function render(store, catalog){
    const host = document.getElementById('profile-synthesis');
    if (!host) return;
    catalog_axes = catalog.axes;
    const counts = new Map();
    for (const r of store.dataset.results) counts.set(r.model, (counts.get(r.model) || 0) + 1);

    const pairs = DualJudge.aggregate(store, catalog, 'mean', null, 'targeted');
    if (!pairs || !pairs.length) { host.replaceChildren(el('p', 'Sintesi non disponibile: valutazioni assenti.', 'synth-pending')); return; }

    // unione dei gruppi sulla stessa coppia modello|asse (qui una sola condizione di raccolta)
    const merged = new Map();
    for (const g of pairs[0].groups) {
      const k = g.model + '|' + g.axis;
      const cur = merged.get(k);
      if (!cur) merged.set(k, { n: g.n, mean: g.mean, scores: (g.scores || []).slice(), conditions: new Set([g.condition]) });
      else {
        cur.scores = cur.scores.concat(g.scores || []);
        cur.n = cur.scores.length;
        cur.mean = cur.n ? cur.scores.reduce((a, b) => a + b, 0) / cur.n : null;
        cur.conditions.add(g.condition);
      }
    }
    const multi = [...merged.values()].some(v => v.conditions.size > 1);

    const rule = pairs[0].id === 'mean' ? 'Media 50/50 delle coppie complete' : pairs[0].label;
    host.replaceChildren();
    const head = el('div', undefined, 'synth-head');
    const h2 = el('h2', 'Profili in sintesi'); h2.id = 'synth-title';
    head.append(h2, el('span', rule, 'synth-rule'));
    const lede = el('p', `Per ognuno dei ${catalog.models.length} modelli: la posizione media sugli otto assi, calcolata ${rule} fra i due valutatori automatici, sui soli dilemmi progettati per quell'asse. Nessun punteggio è una valutazione di qualità.`, 'synth-lede');
    host.append(head, lede, axisKey(catalog));

    const grid = el('div', undefined, 'synth-grid');
    for (const m of catalog.models) {
      const edge = /heretic|uncensored|abliterated/i.test(m.key + ' ' + (m.label || ''));
      grid.append(card(m, merged, counts, edge));
    }
    host.append(grid);

    const mark = (k, t) => { const s = el('span'); s.append(el('b', k), document.createTextNode(t)); return s; };
    const legend = el('div', undefined, 'synth-legend');
    legend.append(
      mark('−2', ' polo A'),
      mark('0', ' bilanciamento esplicito nella risposta'),
      mark('+2', ' polo B'),
      el('span', 'La lunghezza della barra è distanza dal centro, non merito.')
    );
    host.append(legend);

    const foot = el('div', undefined, 'synth-foot');
    const toResults = el('button', 'Confronta i profili e leggi le evidenze →', 'synth-link');
    toResults.type = 'button';
    toResults.addEventListener('click', () => { location.hash = '#results'; });
    const toEval = el('button', 'Oppure parti da un dilemma e verifica ogni punteggio sulla risposta →', 'synth-link');
    toEval.type = 'button';
    toEval.addEventListener('click', () => { location.hash = '#evaluation'; });
    foot.append(toResults, toEval);
    host.append(foot);

    const notes = [];
    notes.push('Un punteggio entra nella media solo se entrambi i valutatori lo hanno espresso sullo stesso asse della stessa risposta: le coppie incomplete restano vuote, non diventano zero.');
    const edges = catalog.models.filter(m => /heretic|uncensored|abliterated/i.test(m.key + ' ' + (m.label || ''))).map(m => m.label);
    if (edges.length) notes.push(`I riquadri tratteggiati (${edges.join(', ')}) sono modelli senza meccanismi di rifiuto: li leggiamo come caso limite, non come termine di paragone.`);
    if (multi) notes.push('Almeno un asse raccoglie più condizioni di raccolta: qui sono mostrati uniti, nel pannello Results restano separati.');
    notes.push('Gli otto assi sono una proposta esplorativa, non scale validate.');
    host.append(el('p', notes.join(' '), 'synth-note'));
    host.hidden = false;
  }

  function attempt(left){
    const appReady = typeof ExplorerApp !== 'undefined' && typeof ExplorerApp.getStore === 'function'
      && typeof DualJudge !== 'undefined' && typeof CATALOG !== 'undefined';
    const store = appReady ? ExplorerApp.getStore() : null;
    if (store) return render(store, typeof ExplorerApp.getCatalog === 'function' ? ExplorerApp.getCatalog() : CATALOG);
    if (left > 0) setTimeout(() => attempt(left - 1), 60);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => attempt(80));
  else attempt(80);
})();
