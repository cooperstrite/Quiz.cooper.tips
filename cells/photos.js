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

export function thumbnail(id){
  return `<span class="specimen" aria-hidden="true" style='${positions.get(id)}'></span>`;
}
export function photo(id,label='Study image') {
  const css = positions.get(id);
  if (!css) throw new Error('Missing picture for '+id);
  return `<button type="button" class="micrograph" aria-label="Enlarge ${label}" style='${css}'>
    <span class="specimen" role="img" aria-label="${label}"></span>
    <span class="photo-caption">AI reconstruction</span>${icon('expand')}
  </button>`;
}
export function enlarge(button) {
  const dialog=document.createElement('dialog');
  dialog.className='panel enlarged';
  dialog.innerHTML=`<form method="dialog"><button class="close" aria-label="Close image">×</button></form>
    <p></p><span class="specimen"></span><small>AI reconstruction · Colors and scale are illustrative</small>`;
  dialog.querySelector('p').textContent=button.querySelector('[role=img]').getAttribute('aria-label');
  dialog.querySelector('.specimen').style.cssText=button.style.cssText;
  document.body.append(dialog);
  dialog.onclose=()=>dialog.remove();
  dialog.showModal();
}
