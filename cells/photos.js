import { icon } from './widgets.js';

// Six square reconstructions share each WebP. Keep a small inset at tile edges.
const sheets = {
  organelles: 'rough chloroplast mitochondria smooth golgi lysosome',
  nuclear: 'nucleus nucleolus nucleoplasm envelope chromosomes dna',
  cells: 'animal plant eukaryote prokaryote fungus cell',
  plant: 'vacuole stomata wall chlorophyll photosynthesis cellulose',
  molecular: 'membrane ribosomes atp organelle cytoplasm protoplasm',
  pond: 'paramecium euglena amoeba stentor spirostomum daphnia',
  microscope: 'tardigrade protist unicellular contractile osmosis respiration',
  biochemistry: 'rna lipids bilayer cholesterol protein enzyme',
  fibers: 'cytoskeleton centrioles centrosome tubules filaments intermediate',
  traffic: 'vesicle peroxisomes endosomes proteasomes droplets extracellular',
  packaging: 'pores lamina chromatin nucleosomes junctions glycocalyx',
  interiors: 'plasmodesmata thylakoids grana stroma cristae matrix',
  surfaces: 'cilia flagellum plasmids pili capsule mesosomes',
};
const positions = new Map();
for (const [sheet,list] of Object.entries(sheets)) {
  list.split(' ').forEach((id,i)=>positions.set(id,
    `--picture:url("images/${sheet}.webp");--tile:${[.55,50,99.45][i%3]}% ${i<3?1:99}%`));
}

// Use a real micrograph for leg counts and molecular models for chemical structures.
const models = {
  atp: { file:'Adenosine-triphosphate-3D-balls.png', note:'Orange spheres mark phosphorus atoms in this neutral form.' },
  cholesterol: { file:'Cholesterol_molecule_ball.png', note:'Black spheres represent carbon, white hydrogen and red oxygen.' },
};
const sources = {
  tardigrade: {
    file:'Hypsibiusdujardini.jpg', caption:'Electron micrograph', author:'Willow Gabriel, Goldstein Lab',
    license:'CC BY-SA 2.5', url:'https://creativecommons.org/licenses/by-sa/2.5/',
    note:'The view from underneath shows the four pairs of legs.', background:'#434343',
  },
};
for(const [id,model] of Object.entries(models)){
  sources[id]={...model,caption:'Molecular model',author:'Jynto',
    license:'CC0',url:'https://creativecommons.org/publicdomain/zero/1.0/',background:'#d9e6f6'};
}
for(const [id,{file,background}] of Object.entries(sources)){
  positions.set(id,`--picture:url("images/${file}");--tile:center;--image-size:94% auto;--field:${background}`);
}

export function thumbnail(id){
  return `<span class="specimen" aria-hidden="true" style='${positions.get(id)}'></span>`;
}
export function photo(id,label='Study image') {
  const css = positions.get(id);
  if (!css) throw new Error('Missing picture for '+id);
  return `<button type="button" class="micrograph" ${sources[id]?`data-source="${id}"`:''} aria-label="Enlarge ${label}" style='${css}'>
    <span class="specimen" role="img" aria-label="${label}"></span>
    <span class="photo-caption">${sources[id]?.caption??'AI reconstruction'}</span>${icon('expand')}
  </button>`;
}
export function enlarge(button) {
  const source=sources[button.dataset.source];
  const details=source?`${source.note}<br>
    <a href="https://commons.wikimedia.org/wiki/File:${source.file}" target="_blank" rel="noopener">${source.author}</a> ·
    <a href="${source.url}" target="_blank" rel="noopener">${source.license}</a>`:
    'AI reconstruction · Shapes, colors and sizes are simplified';
  const dialog=document.createElement('dialog');
  dialog.className='panel enlarged';
  dialog.innerHTML=`<form method="dialog"><button class="close" aria-label="Close image">×</button></form>
    <p></p><span class="specimen"></span><small>${details}</small>`;
  dialog.querySelector('p').textContent=button.querySelector('[role=img]').getAttribute('aria-label');
  dialog.querySelector('.specimen').style.cssText=button.style.cssText;
  document.body.append(dialog);
  dialog.onclose=()=>dialog.remove();
  dialog.showModal();
}
