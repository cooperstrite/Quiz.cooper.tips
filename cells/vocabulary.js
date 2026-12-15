import { extension } from './extension.js';
import { terms as regular, ids as standardIds, displayName as fullName, keyTerms } from './terms.js';
import { photo } from './photos.js';
import { speaker } from './widgets.js';
import { moleculeIds } from './molecules.js';
import { partsFor } from './layout.js';
import { readProgress, termStatus } from './progress.js';

export function vocabulary(root, initial, extra = false) {
  const terms = extra ? extension : regular;
  const ids = extra ? Object.keys(extension) : standardIds;
  const displayName = id => extra ? terms[id].name : fullName(id);
  const start = ids.includes(initial) ? initial : extra ? ids[0] : keyTerms[0];
  const progress=readProgress(extra);
  root.innerHTML = `<section class="panel vocabulary">
    <div class="vocab-heading">
      <h2>Study vocabulary</h2>
      <div class="segment" ${extra?"hidden":""}>
        <button data-pool="key">Key 25</button><button data-pool="all">All ${ids.length} regular terms</button>
      </div>
      <input type="search" class="search" placeholder="Search words…" aria-label="Search vocabulary"/>
    </div>
    ${extra?'':'<p class="list-note">The 48 regular terms include the key 25. The 30 optional challenge terms are separate.</p>'}
    <div class="dictionary">
      <div class="word-list" aria-label="Vocabulary words"></div>
      <article class="definition" aria-live="polite"></article>
    </div>
    <details class="sources"><summary>Science references</summary>
      <a href="https://pubmed.ncbi.nlm.nih.gov/6796029/" ${extra?"":"hidden"}>PubMed · Mesosomes</a>
      <a href="https://openstax.org/books/microbiology/pages/3-3-unique-characteristics-of-prokaryotic-cells" ${extra?'':'hidden'}>OpenStax · Bacterial cells</a>
      <a href="https://openstax.org/books/biology-2e/pages/8-2-the-light-dependent-reactions-of-photosynthesis">OpenStax · Light and photosynthesis</a>
      <a href="https://openstax.org/books/biology-2e/pages/4-5-the-cytoskeleton" ${extra?'':'hidden'}>OpenStax · Cytoskeleton</a>
      <a href="https://openstax.org/books/biology-2e/pages/4-6-connections-between-cells-and-cellular-activities" ${extra?'':'hidden'}>OpenStax · Cell connections</a>
      <a href="https://openstax.org/books/biology-2e/pages/4-3-eukaryotic-cells">OpenStax · Cell structures</a>
      <a href="https://openstax.org/books/biology-2e/pages/4-4-the-endomembrane-system-and-proteins">OpenStax · Protein transport</a>
      <a href="https://openstax.org/books/biology-2e/pages/5-2-passive-transport">OpenStax · Osmosis</a>
      <a href="https://openstax.org/books/biology-2e/pages/7-4-oxidative-phosphorylation">OpenStax · ATP and respiration</a>
      <a href="https://www.ncbi.nlm.nih.gov/books/NBK9939/">NCBI Bookshelf · Nucleolus</a>
      <a href="https://www.ncbi.nlm.nih.gov/books/NBK9927/">NCBI Bookshelf · Nuclear pores</a>
      <a href="https://www.genome.gov/genetics-glossary/Chromosome">NHGRI · Chromosomes</a>
      <a href="https://www.cas.miamioh.edu/scienceforohio/microcsm/images/microcosA.pdf">Miami University · Pond life</a>
    </details>
  </section>`;
  const list = root.querySelector('.word-list');
  const detail = root.querySelector('.definition');
  const input = root.querySelector('input');
  const filters = root.querySelectorAll('[data-pool]');
  let pool = keyTerms.includes(start) ? keyTerms : ids;
  let active = start;
  function show(id) {
    active = id;
    list.querySelectorAll('[data-term]').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.term===id)));
    if (!id) {
      detail.innerHTML = '<p>No matching words. Try a shorter spelling or switch lists.</p>';
      return;
    }
    const term = terms[id];
    const type = partsFor('animal').includes(id) ? 'animal' : partsFor('plant').includes(id) ? 'plant' : '';
    detail.innerHTML = `${photo(id,term.name)}
      <div class="small-label">${term.group}${progress[id]?' · '+termStatus(progress[id]):''}</div>
      <div class="line"><h3>${displayName(id)}</h3>${speaker(id)}</div>
      <p class="meaning">${term.clue}</p><p>${term.detail}</p>
      ${extra?`<a class="text-link" href="#challenge/explore/${id}">View in challenge 3D explorer ${iconArrow}</a>`:moleculeIds.includes(id)?`<a class="text-link" href="#explore/animal/${id}">Find this molecule in 3D ${iconArrow}</a>`:type?`<a class="text-link" href="#explore/${type}/${id}">Locate in the ${type} cell ${iconArrow}</a>`:''}`;
  }
  function drawList() {
    filters.forEach(button=>button.setAttribute('aria-pressed', String((button.dataset.pool==='all')===(pool===ids))));
    const query = input.value.toLowerCase().trim();
    const filtered = pool.filter(id=>[displayName(id),...terms[id].aliases].some(name=>name.toLowerCase().includes(query)));
    list.innerHTML = filtered.map(id=>`<div class="word-row">
      <button data-term="${id}"><span class="index">${pool.indexOf(id)+1}</span>${displayName(id)}</button>${speaker(id)}
    </div>`).join('');
    show(filtered.includes(active) ? active : filtered[0]);
    const selected = list.querySelector('[aria-pressed=true]');
    list.scrollTop = selected ? selected.offsetTop : 0;
  }
  const iconArrow = '<span aria-hidden="true">→</span>';
  drawList();
  filters.forEach(button=>button.onclick=()=>{
    pool = button.dataset.pool==='key' ? keyTerms : ids;
    active = pool[0];
    input.value = '';
    drawList();
  });
  input.oninput = drawList;
  list.onclick = event=>{
    const word = event.target.closest('[data-term]');
    if (word) show(word.dataset.term);
  };
}
