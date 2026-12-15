import { stopSpeech } from '../pronunciation.js';
import { elements, families, byNumber, lists } from './elements.js';
import { searchElements, save, elementPool } from './study.js';

const icons = {
  arrow: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
  left: '<path d="m15 6-6 6 6 6"/>',
  right: '<path d="m9 6 6 6-6 6"/>',
  sound: '<path d="M11 4 5 9H2v6h3l6 5zM15 8q4 4 0 8m3-11q7 7 0 14"/>',
  random: '<path d="M3 6h2c5 0 8 12 13 12h3m-3-3 3 3-3 3M3 18h2c5 0 8-12 13-12h3m-3-3 3 3-3 3"/>',
  search: '<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
  pause: '<path d="M8 5v14M16 5v14" stroke-width="4"/>',
  play: '<path d="M6 4v16l13-8Z" fill="currentColor"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.6"/>',
  flip: '<path d="M4 8a9 9 0 0 1 16-1l1 2m0-5v5h-5M20 16a9 9 0 0 1-16 1l-1-2m0 5v-5h5"/>',
  check: '<path d="m4 12 5 5 11-11"/>',
};
export const icon = name => `<svg class="icon" aria-hidden="true" viewBox="0 0 24 24">${icons[name]}</svg>`;
const range = length => Array.from({length}, (_,i) => i+1);
const position = (column,row) => `style="grid-column:${column+1}; grid-row:${row+1}"`;

export function periodicTable({ allowed, selected, quiz = false } = {}) {
  return `<div class="table-scroll"><div class="periodic ${quiz?'quiz-table':''}" role="group" aria-label="Periodic table">
    ${range(18).map(i => `<span class="axis" ${position(i,0)}>${i}</span>`).join('')}
    ${range(7).map(i => `<span class="axis" ${position(0,i)}>${i}</span>`).join('')}
    <span class="series lanthanide" ${position(3,6)}>57–71</span>
    <span class="series actinide" ${position(3,7)}>89–103</span>
    <span class="series-tag first">57–71</span><span class="series-tag last">89–103</span>
    <div class="guide" aria-hidden="true"><span>Atomic number</span><b><small>6</small>C</b><span>Symbol</span></div>
    ${elements.map(e => {
      const disabled = allowed && !allowed.has(e.number);
      return `<button class="tile ${e.family}" data-z="${e.number}" ${position(e.column,e.row)}
        ${disabled?'disabled':''} ${quiz?'':'aria-pressed="'+(e.number===selected)+'"'}
        aria-label="${quiz?e.symbol:e.name+', '+e.symbol}, atomic number ${e.number}"
        ${quiz?'':'title="'+e.name+'"'}><small>${e.number}</small><b>${e.symbol}</b>${quiz?'':`<span>${e.name}</span>`}</button>`;
    }).join('')}
  </div></div>`;
}

export function bindTable(root, pick) {
  const tiles = [...root.querySelectorAll('.tile')];
  let current = tiles.find(b => b.getAttribute('aria-pressed') === 'true' && !b.disabled)
    || tiles.find(b => !b.disabled);
  function activate(button) {
    if (current) current.tabIndex = -1;
    current = button;
    button.tabIndex = 0;
  }
  for (const tile of tiles) {
    tile.tabIndex = tile === current ? 0 : -1;
    tile.onclick = () => { activate(tile); pick(byNumber(+tile.dataset.z)); };
    tile.onkeydown = event => {
      const dir = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 1, ArrowUp: -1 }[event.key];
      if (!dir) return;
      event.preventDefault();
      const vertical = ['ArrowUp','ArrowDown'].includes(event.key);
      const rect = tile.getBoundingClientRect();
      // Follow the visible rows, including when a phone switches to a compact grid.
      const candidates = tiles.filter(b => !b.disabled).map(b => {
        const box = b.getBoundingClientRect();
        const dx = box.left - rect.left, dy = box.top - rect.top;
        const across = Math.abs(vertical ? dx : dy);
        const forward = dir * (vertical ? dy : dx);
        return { b, across, forward };
      }).filter(p => p.forward > 1 && p.across < 2).sort((a,b) => a.forward-b.forward);
      // Wrap to the next available tile when a sparse study list has gaps.
      const enabled = tiles.filter(b=>!b.disabled);
      const next = candidates[0]?.b || enabled[(enabled.indexOf(tile)+dir+enabled.length)%enabled.length];
      if (next) { activate(next); next.focus(); }
    };
  }
}

// A shell diagram of a neutral atom. Motion illustrates how shells are
// populated. The central badge labels the element and has no mass scale.
function shellDiagram(e) {
  const radii = e.shells.map((_,i) => 35 + 59*(i+1)/e.shells.length);
  return `<svg class="shells" viewBox="-109 -109 218 218" role="img"
    aria-label="${e.name}, ${e.number} electrons. Electrons per shell, from inside out, ${e.shells.join(', ')}.">
    <defs>
      <radialGradient id="core" cx=".32" cy=".18" r=".85">
        <stop stop-color="#b5ecff"/><stop offset=".45" stop-color="#588cff"/><stop offset="1" stop-color="#264fc3"/>
      </radialGradient>
      <radialGradient id="dot" cx=".36" cy=".25" r=".76"><stop stop-color="#fff"/><stop offset=".5" stop-color="#99f1ff"/><stop offset="1" stop-color="#46b8fa"/></radialGradient>
    </defs>
    ${e.shells.map((count,i) => {
      const r = radii[i];
      return `<g class="orbit" style="--duration:${22+9*i}s">
        <circle r="${r}" stroke="#bbd6ff" stroke-opacity=".54" fill="none" stroke-width="1"/>
        ${range(count).map(j => `<circle fill="url(#dot)" stroke="#fff" stroke-width=".6" r="${e.shells.length>4?3:4.6}"
          transform="rotate(${360*j/count+36*i-18}) translate(0 -${r})"/>`).join('')}
      </g>`;
    }).join('')}
    <circle r="34" fill="url(#core)" stroke="#badfff" stroke-width="1.2"/>
    <text y="9" text-anchor="middle" font-size="27" font-weight="750" fill="white">${e.symbol}</text>
  </svg>`;
}

export function speaker(e) {
  return `<button type="button" class="circle say" data-say="${e.number}" aria-pressed="false"
    aria-label="Hear ${e.name}" title="Hear ${e.name}">${icon('sound')}</button>`;
}

const sourceLinks = `<a href="https://pubchem.ncbi.nlm.nih.gov/periodic-table/">PubChem</a>,
  <a href="https://www.ciaaw.org/abridged-atomic-weights.htm">CIAAW</a> and
  <a href="https://physics.nist.gov/cgi-bin/Elements/elInfo.pl?element=103">NIST</a>`;

function profile(e, paused) {
  const series = e.group ? 'Group '+e.group : families[e.family]+' series';
  const slug = ({13:'aluminium',55:'caesium'})[e.number] || e.name.toLowerCase();
  return `<div class="atom-stage ${paused?'paused':''}">
      <span class="atom-number">No. ${e.number}</span>
      <button class="circle motion" aria-label="${paused?'Play':'Pause'} electron motion">${icon(paused?'play':'pause')}</button>
      ${shellDiagram(e)}
      <div class="shell-count">${e.number>=103?'Predicted shells':'Electrons per shell'} <strong>${e.shells.join(' · ')}</strong></div>
    </div>
    <div class="profile-body">
      <div class="profile-heading"><h2 id="element-heading">${e.name}</h2>
        ${speaker(e)}
        <div class="stepper"><button class="circle prev" aria-label="Previous element">${icon('left')}</button>
        <button class="circle next" aria-label="Next element">${icon('right')}</button></div>
      </div>
      <div class="caption" id="voice-notice" role="status" hidden></div>
      <div class="facts-line"><span class="tag ${e.family}">${families[e.family]}</span> ${e.group?series+' · ':''}Period ${e.period}</div>
      <p class="definition">${e.clue}</p>
      <p class="detail">${e.detail}</p>
      <dl class="numbers">
        <div><dt>Protons</dt><dd>${e.number}</dd></div>
        <div><dt>Electrons</dt><dd>${e.number}</dd></div>
        <div><dt>Atomic weight</dt><dd>${e.weight}</dd></div>
      </dl>
      <details class="more"><summary>About this model</summary>
        <p>Each dot represents one electron in a neutral atom. The rings show energy levels. Real electrons occupy regions around the nucleus and do not travel on fixed rings. Sizes and motion are illustrative.</p>
        <p>Atomic weight is a weighted average for naturally occurring atoms. A dash means the element has no standard atomic weight. For very heavy elements, shell counts and family properties may be predictions.</p>
        <p>Data from ${sourceLinks}. <a href="https://periodic-table.rsc.org/element/${e.number}/${slug}">More about ${e.name.toLowerCase()} at the Royal Society of Chemistry</a>.</p>
      </details>
    </div>`;
}

export function explore(root, initial) {

  let chosen = byNumber(initial) || byNumber(6);
  let paused = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const compact = matchMedia('(max-width: 1000px)');
  root.innerHTML = `<div class="explorer">
    <section class="panel table-panel">
      <div class="table-tools">
        <label class="search">${icon('search')}<input type="search" placeholder="Name, symbol or number" aria-label="Find an element" autocomplete="off"></label>
        <select class="subtle filter" aria-label="Highlight a study list"><option value="1">List 1 · 20</option><option value="2">List 2 · 20</option><option value="3" selected>List 3 · All 118</option></select>
        <button class="subtle surprise" aria-label="Random element" title="Random element">${icon('random')}<span>Random</span></button>
      </div>
      <div class="results-list" hidden></div>
      <div class="table-wrap">
        <div class="mobile-layout sets compact" role="group" aria-label="Element layout">
          <button data-layout="tiles" aria-pressed="true">Tiles</button>
          <button data-layout="full" aria-pressed="false">Full table</button>
        </div>
        ${periodicTable({selected:chosen.number})}
        <div class="legend" aria-label="Highlight an element family">${Object.entries(families).map(([key,label]) =>
          `<button class="${key}" data-family="${key}" aria-pressed="false"><i></i>${label}</button>`).join('')}</div>
      </div>
      <div class="table-tip"><span>Choose an element to explore it. Select a color key to highlight a family.</span></div>
      <details class="table-guide more">
        <summary>How to read the periodic table</summary>
        <p>An <strong>element</strong> is made of atoms with the same number of protons. Every carbon atom, for example, has 6 protons.</p>
        <p>The small <strong>atomic number</strong> counts protons. A neutral atom has just as many electrons. The large letters are the <strong>symbol</strong>. Only the first letter is capitalized.</p>
        <p>Rows are called <strong>periods</strong>. Columns are called <strong>groups</strong>. Elements in the same group often behave similarly. The two rows at the bottom fit into periods 6 and 7.</p>
        <p>The color key shows element families. Some classifications vary by source. Our table uses <a href="https://pubchem.ncbi.nlm.nih.gov/periodic-table/">PubChem’s</a> categories.</p>
      </details>
    </section>
    <aside class="panel profile" aria-label="Element details"></aside>
    <dialog class="panel profile-popup" aria-labelledby="element-heading">
      <form method="dialog"><button aria-label="Close element" class="close">×</button></form>
      <div class="profile"></div>
    </dialog>
  </div>`;
  const sheet = root.querySelector('dialog');
  const side = root.querySelector('aside');
  const popup = sheet.querySelector('.profile');
  const search = root.querySelector('input');
  const results = root.querySelector('.results-list');
  const table = root.querySelector('.table-wrap');
  const tiles = [...table.querySelectorAll('.tile')];
  let family;
  const filter = root.querySelector('.filter');
  const filtered = () => elementPool(filter.value).filter(e => !family || e.family===family);
  const layouts = table.querySelectorAll('[data-layout]');
  layouts.forEach(button => button.onclick = () => {
    const full = button.dataset.layout==='full';
    layouts.forEach(b=>b.setAttribute('aria-pressed',b===button));
    table.classList.toggle('full-table',full);
    table.querySelector('.table-scroll').scrollLeft = 0;
  });
  const tip = root.querySelector('.table-tip span');
  sheet.onclose = stopSpeech;
  function select(e, open=true, restoreFocus) {
    stopSpeech();
    chosen = e;
    tiles.forEach(tile => tile.setAttribute('aria-pressed',+tile.dataset.z===chosen.number));
    const host = compact.matches ? popup : side;
    (compact.matches ? side : popup).replaceChildren();
    if (compact.matches && !open) return;
    host.innerHTML = profile(e, paused);
    if (compact.matches && !sheet.open) sheet.showModal();
    const move = dir => {
      const pool = filtered(), index = pool.indexOf(e);
      const i = index<0 ? (dir>0 ? 0 : pool.length-1) : (index+dir+pool.length)%pool.length;
      select(pool[i], true, dir>0?'.next':'.prev');
    };
    host.querySelector('.next').onclick = () => move(1);
    host.querySelector('.prev').onclick = () => move(-1);
    const motion = host.querySelector('.motion');
    motion.onclick = () => {
      paused = !paused;
      host.querySelector('.atom-stage').classList.toggle('paused',paused);
      motion.innerHTML = icon(paused?'play':'pause');
      motion.setAttribute('aria-label', (paused?'Play':'Pause')+' electron motion');
    };
    if (restoreFocus) host.querySelector(restoreFocus).focus({preventScroll:true});
  }
  function highlight() {
    const pool = filtered();

    root.querySelectorAll('[data-family]').forEach(b => b.setAttribute('aria-pressed',b.dataset.family===family));
    tiles.forEach(tile => tile.classList.toggle('muted',!pool.includes(byNumber(+tile.dataset.z))));
    tip.textContent = family ? `${pool.length} highlighted. Select the family again to clear it.` :
      filter.value!=='3' ? `List ${filter.value} is highlighted. Use the arrows on the element card to browse this list.` :
      'Choose an element to explore it. Select a color key to highlight a family.';
    if (!pool.includes(chosen)) select(pool[0],false);
    searchResults();
  }
  function searchResults() {
    const searching = !!search.value.trim();
    table.hidden = searching;
    results.hidden = !searching;
    if (!searching) return;
    const matches = searchElements(search.value);
    results.innerHTML = matches.length ? matches.map(e => `<button class="result" data-result="${e.number}">
        <b class="tag ${e.family}">${e.symbol}</b><strong>${e.name}</strong><small>${e.number}</small></button>`).join('') :
      '<p role="status">No match. Try a name, a symbol or a number from 1 to 118.</p>';
    results.querySelectorAll('button').forEach((button,i) => button.onclick = () => {
      search.value = '';
      choose(matches[i]);
      if (!sheet.open) search.focus({preventScroll:true});
    });
  }
  function choose(e) {
    if (!filtered().includes(e)) { family = null; filter.value = 3; highlight(); }
    search.value = '';
    searchResults();
    select(e);
  }
  search.oninput = searchResults;
  search.onkeydown = event => {
    if (event.key === 'Enter') results.querySelector('button')?.click();
  };
  filter.onchange = () => {
    family = null;
    save('list',filter.value);
    select(filtered()[0],false);
    highlight();
  };
  root.querySelectorAll('[data-family]').forEach(button => button.onclick = () => {
    filter.value = 3;
    family = family === button.dataset.family ? null : button.dataset.family;
    highlight();
  });
  root.querySelector('.surprise').onclick = () => {
    const pool = filtered().filter(e => e!==chosen);
    choose(pool[Math.floor(Math.random()*pool.length)] || chosen);
  };
  bindTable(table, choose);
  select(chosen,Boolean(initial));
  const resize = () => { sheet.close(); select(chosen,false); };
  compact.addEventListener('change',resize);
  return () => { compact.removeEventListener('change',resize); sheet.close(); };
}
