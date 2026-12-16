import { shortName } from './terms.js';
import { reviewLabels } from './layout.js';
import { points } from './diagrams/points.js';

export const jobs={
  nucleus:'Houses the chromosomes and nucleolus',rough:'Folds proteins entering the ER',
  smooth:'Makes lipids in ER tubes without ribosomes',mitochondria:'Make ATP during aerobic respiration',
  golgi:'Sorts and packages cargo from the ER',membrane:'Controls what enters and leaves the cell',
  wall:'Resists expansion as water enters',vacuole:'Stores water and dissolved substances',
  lysosome:'Digests waste and old cell parts',ribosomes:'Joins amino acids to build proteins',
  cytoplasm:'Includes the fluid and organelles outside the nucleus',envelope:'Controls what enters and leaves the nucleus',
  nucleolus:'Assembles ribosome parts',nucleoplasm:'Fills the space around the chromosomes inside the nucleus',
  chromosomes:'Carry genes in packages of DNA and protein',chloroplast:'Uses light energy to make sugars',
};

// Keep the same marker when moving between the reference and the review.
const additional={
  animal:{F:'vacuole',H:'cytoplasm',J:'envelope',M:'chromosomes',N:'nucleoplasm'},
  plant:{5:'membrane',6:'smooth',7:'ribosomes',11:'cytoplasm',12:'envelope',13:'chromosomes',14:'nucleoplasm',15:'nucleolus'},
};
export function diagramKey(type){
  const labels={...reviewLabels[type],...additional[type]};
  return Object.fromEntries(Object.entries(labels).map(([marker,id])=>[id,marker]));
}

// Render the same information as side labels on large screens and a key below
// the specimen on small screens.
export const sides={
  animal:[['rough','smooth','membrane','lysosome','cytoplasm'],['ribosomes','mitochondria','nucleus','vacuole','golgi']],
  plant:[['rough','nucleus','membrane','smooth','golgi'],['ribosomes','chloroplast','wall','vacuole','cytoplasm','mitochondria']],
  nucleus:[['envelope','chromosomes'],['nucleoplasm','nucleolus']],
};

function plate(name,key) {
  const groups=sides[name];
  const ids=groups.flat();
  const sorted=[...ids].sort((a,b)=>key[a].localeCompare(key[b],'en',{numeric:true}));
  const side=(group,index)=>`<div class="plate-side ${index?'side-right':'side-left'}">
    ${group.map(id=>`<button class="part-label" data-label="${id}" style="--key-order:${sorted.indexOf(id)+1}">
      <b>${key[id]}</b>
      <span class="answer"><strong>${shortName(id)}</strong><span>${jobs[id]}</span></span>
      <span class="guess">Reveal answer</span>
    </button>`).join('')}</div>`;
  const src=new URL('./diagrams/'+name+'.webp',import.meta.url);
  const title=name==='nucleus'?'Nucleus':name==='plant'?'Plant cell':'Animal cell';
  return `<div class="plate ${name}">
    <div class="plate-picture">
      <img src="${src}" width="${name==='nucleus'?1200:2160}" height="${name==='nucleus'?1200:1620}" alt="${title} in cross section. Each marker matches a label."/>
      ${sorted.map(id=>{
        const [x,y]=points[name][id];
        return `<button class="plate-point" data-point="${id}" style="left:${x}%;top:${y}%" aria-label="Part ${key[id]}">${key[id]}</button>`;
      }).join('')}
    </div>
    <svg class="plate-lines" aria-hidden="true">${ids.map(id=>`<path data-to="${id}"/>`).join('')}</svg>
    <output class="revealed-name" hidden></output>
    ${groups.map(side).join('')}
  </div>`;
}

export function showDiagram(root,type) {
  const plant=type==='plant';
  const key=diagramKey(type);
  root.innerHTML=`<section class="atlas-panel">
    <div class="plate-title line">
      <div><h2>${plant?'Plant':'Animal'} cell diagram</h2>
      <p>${plant?'Look for the rigid wall, green chloroplasts and large central vacuole.':'Look for the flexible membrane, small storage sacs and purple nucleus.'}</p></div>
      <button class="btn secondary test-labels" aria-pressed="false">Hide labels</button>
    </div>
    <p class="plate-hint" role="status"></p>
    ${plate(type,key)}
    <div class="plate-title line"><div><h2>Inside the nucleus</h2>
      <p>Both cell types have a nucleus. The close-up shows four parts of it.</p></div>
      <button class="text-link toggle-nuclear" aria-pressed="false">Hide labels</button>
    </div>
    ${plate('nucleus',key)}
    <p class="scale-note">Colors and sizes are illustrative. Cells contain many more ribosomes than shown here. ${plant?'This example is a green leaf cell. In mature plant cells the central vacuole can fill most of the cell.':'This example is an animal cell with a nucleus. Specialized cells can look different.'}</p>
  </section>`;
  const hints=root.querySelector('.plate-hint');
  const toggles=root.querySelectorAll('.test-labels,.toggle-nuclear');
  const plates=root.querySelectorAll('.plate');
  let testing=false;
  const pairs=[];
  for(const figure of plates) {
    for(const label of figure.querySelectorAll('[data-label]')) {
      const id=label.dataset.label;
      const point=figure.querySelector(`[data-point="${id}"]`);
      const line=figure.querySelector(`[data-to="${id}"]`);
      const pair={label,point,line,id,figure};
      pairs.push(pair);
      const highlight=on=>{
        for(const el of [label,point,line])el.classList.toggle('lit',on);
      };
      for(const el of [label,point]){
        el.onpointerenter=()=>highlight(true);
        el.onpointerleave=()=>highlight(false);
        el.onfocus=()=>highlight(true);
        el.onblur=()=>highlight(false);
        el.onclick=()=>{
          if(!testing){location.hash='vocabulary/'+id;return;}
          const hidden=!label.classList.contains('hide-answer');
          hide(pair,hidden);
          const note=figure.querySelector('.revealed-name');
          note.hidden=hidden;
          note.textContent=hidden?'':point.textContent+' · '+shortName(id)+' — '+jobs[id];
          connect();
        };
      }
    }
  }
  function connect(){
    for(const {label,point,line,figure} of pairs){
      const base=figure.getBoundingClientRect(),a=label.getBoundingClientRect(),b=point.getBoundingClientRect();
      const left=label.parentNode.classList.contains('side-left');
      const x=(left?a.right:a.left)-base.left,y=a.top+a.height/2-base.top;
      const end=b.left+b.width/2-base.left,fy=b.top+b.height/2-base.top;
      line.setAttribute('d',`M${x} ${y} h${left?10:-10} L${end} ${fy}`);
    }
  }
  const resize=new ResizeObserver(connect);
  plates.forEach(figure=>resize.observe(figure));
  function hide({label,point,id},hidden){
    label.classList.toggle('hide-answer',hidden);
    point.classList.toggle('revealed',testing&&!hidden);
    const description=hidden?'Reveal part '+point.textContent:(testing?'Hide ':'Study ')+shortName(id);
    for(const el of [label,point])el.setAttribute('aria-label',description);
    if(!hidden)label.setAttribute('aria-description',jobs[id]);
    else label.removeAttribute('aria-description');
  }
  function update(){
    toggles.forEach(toggle=>{
      toggle.textContent=testing?'Show all labels':'Hide labels';
      toggle.setAttribute('aria-pressed',testing);
    });
    hints.textContent=testing?'Name a marked part, then select it to reveal the answer. Select it again to hide it.':
      'Select a label or marker to open its definition. Hide the labels to test yourself.';
    root.querySelectorAll('.revealed-name').forEach(el=>el.hidden=true);
    pairs.forEach(pair=>hide(pair,testing));
    connect();
  }
  toggles.forEach(toggle=>toggle.onclick=()=>{testing=!testing;update();});
  update();
  return ()=>resize.disconnect();
}
