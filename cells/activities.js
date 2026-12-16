import { questionDeck } from '../shuffle.js';
import { buildClues } from './build-clues.js';
import { layout, nuclear } from './layout.js';
import { terms, shortName, shuffled } from './terms.js';
import { thumbnail } from './photos.js';
import { mountModel } from './model.js';
import { icon } from './widgets.js';
import { recordTerm, explainMistake } from './progress.js';

const types=['animal','plant'];
const names={animal:'Animal cell',plant:'Plant cell'};
const contrasts={
  wall:['No cell wall. The flexible cell membrane forms the outer boundary.',
    'A rigid cellulose wall outside the membrane helps support the cell.'],
  membrane:['The cell membrane is the outer boundary. It controls what enters and leaves.',
    'Find the thin membrane just inside the wall. It controls what enters and leaves.'],
  vacuole:['This cell has a small storage sac. Animal cells can have several small sacs.',
    'The large central vacuole stores water. When full, it presses against the wall and helps the plant stay firm.'],
  chloroplast:['No chloroplasts. Animals get sugars from food.',
    'These green structures use light energy to make sugars in this leaf cell. Most root cells have none.'],
  lysosome:['A lysosome uses digestive enzymes to break down old parts and waste.',
    'The vacuole does much of the same digestive work in this plant cell.'],
  nucleus:['The purple nucleus contains DNA and sits near the middle of this model.',
    'The large vacuole takes up the middle, so the nucleus sits closer to the edge.'],
  mitochondria:['Mitochondria release energy from food to make ATP.',
    'Plants also use mitochondria to make ATP, even when there is no light.'],
  rough:['Look for ribosomes on the blue folds near the nucleus. Proteins made here can leave the cell.',
    'The blue folds also have ribosomes. Some proteins made here are sent to the vacuole.'],
  smooth:['The smooth tubes lack ribosomes. They help make lipids for membranes.',
    'The same smooth tubes make lipids here. Look for the network below the nucleus.'],
  golgi:['The pink stacks sort and package proteins. Small sacs carry them to their destinations.',
    'These stacks also sort proteins and help send materials to the growing cell wall.'],
  ribosomes:['Look for the tiny purple dots. Some ribosomes float freely, while others attach to rough ER.',
    'Ribosomes build proteins here too. In this model, some sit just above the large central vacuole.'],
  cytoplasm:['The cytoplasm fills the space outside the nucleus and surrounds the other organelles.',
    'The large central vacuole pushes much of the cytoplasm toward the edges of the cell.'],
};
const topics=['wall','vacuole','chloroplast','mitochondria','nucleus','membrane','lysosome','rough','smooth','golgi','ribosomes','cytoplasm'];
const common=topics.filter(id=>types.every(type=>layout[type][id]));

export function compareCells(root){
  root.innerHTML=`<section class="comparison">
    <div class="line comparison-head">
      <h2>Compare cells</h2>
      <label>Structure <select aria-label="Compare a structure">${topics.map(id=>`<option value="${id}">${shortName(id)}</option>`).join('')}</select></label>
    </div>
    <div class="compare-pair">${types.map(type=>`<article class="panel specimen-card">
      <div class="model compact-model" data-cell="${type}"></div>
      <div class="compare-copy"><h3>${names[type]}</h3><p></p></div>
    </article>`).join('')}</div>
    <div class="comparison-focus panel">
      <div class="line"><button class="square" data-step="-1" aria-label="Previous comparison">${icon('back')}</button>
        <div aria-live="polite"><span class="small-label"></span><h3></h3></div>
        <button class="square" data-step="1" aria-label="Next comparison">${icon('next')}</button>
      </div>
      <p></p><a class="text-link">Study this term →</a>
    </div>
    <p class="scale-note">Select a structure in either model to compare it. Drag to rotate. These examples show an animal cell with a nucleus and a green leaf cell. Their sizes are illustrative.</p>
  </section>`;
  const select=root.querySelector('select');
  const focus=root.querySelector('.comparison-focus');
  const models=types.map(type=>mountModel(root.querySelector('[data-cell='+type+']'),{
    type,compact:true,onPick:id=>show(nuclear[id]?'nucleus':id)
  }));
  function show(id){
    if(!topics.includes(id))return;
    select.value=id;
    const shared=common.includes(id);
    const index=topics.indexOf(id);
    focus.querySelector('.small-label').textContent=`${index+1} / ${topics.length} · ${shared?'Found in both':id==='lysosome'?'Shown in the animal cell':'Found in the plant cell'}`;
    focus.querySelector('h3').textContent=terms[id].name;
    focus.querySelector('p').textContent=terms[id].clue;
    focus.querySelector('a').href='#vocabulary/'+id;
    const cards=root.querySelectorAll('.specimen-card');
    types.forEach((type,i)=>{
      const found=!!layout[type][id];
      models[i].select(found?id:null,1);
      cards[i].querySelector('p').textContent=contrasts[id][i];
    });
  }
  select.onchange=()=>show(select.value);
  root.querySelectorAll('[data-step]').forEach(btn=>btn.onclick=()=>{
    show(topics[(select.selectedIndex+Number(btn.dataset.step)+topics.length)%topics.length]);
  });
  show('vacuole');
  return ()=>models.forEach(model=>model.destroy());
}

const clueDeck=(type,id)=>questionDeck('cells-build-'+type+'-'+id,buildClues[type][id]);

export function markBuildStep(type,step){
  if(step.shown)return;
  clueDeck(type,step.id).mark(step.clue);
  step.shown=true;
}

// The order is for assembling the model only.
export function newBuild(type){
  const start=type==='plant'?['wall','membrane','cytoplasm']:['membrane','cytoplasm'];
  const pool=Object.keys(layout[type]);
  const order=[...start,...shuffled(pool.filter(id=>!start.includes(id)))];
  const steps=order.map(id=>({
    id,clue:clueDeck(type,id).draw()[0],choices:shuffled([id,...shuffled(pool.filter(other=>other!==id)).slice(0,2)]),
    missed:[],status:'',
  }));
  return {steps,placed:new Set(),index:0};
}

export function buildCell(root,type,builds){
  const state=builds[type]??=newBuild(type);
  const {placed}=state;
  root.innerHTML=`<section class="builder">
    <div class="line build-header"><h2>Build ${type==='plant'?'a plant':'an animal'} cell</h2>
      <span class="build-count"></span></div>
    <div class="meter"><div></div></div>
    <div class="workbench">
      <div class="panel stage"><div class="model"></div></div>
      <div class="panel build-task"></div>
    </div>
    <p class="scale-note">Assemble a model one part at a time. The ring marks where the next piece fits in this model. Real cells grow in other ways, and organelles can move.</p>
  </section>`;
  const host=root.querySelector('.model');
  const task=root.querySelector('.build-task');
  const model=mountModel(host,{type,assembly:placed,locked:true});
  const ghost=document.createElement('div');
  ghost.className='dragging-piece';
  ghost.setAttribute('aria-hidden','true');
  ghost.hidden=true;
  root.append(ghost);

  function counter(){
    root.querySelector('.build-count').textContent=`${placed.size} of ${state.steps.length} parts`;
    root.querySelector('.meter div').style.width=100*placed.size/state.steps.length+'%';
  }
  function present(){
    counter();
    const step=state.steps[state.index];
    model.reset();
    if(!step){
      model.select(null,1);
      const first=state.steps.filter(s=>!s.missed.length).length;
      task.innerHTML=`<div class="small-label">Model complete</div>
        <h3 tabindex="-1">Your ${type} cell is ready</h3>
        <p>You placed all ${placed.size} parts, including ${first} on your first try. Rotate the model to see how they fit together.</p>
        <button class="btn primary rebuild">Build again</button>
        <button class="text-link" data-progress>View my progress →</button>`;
      task.querySelector('.rebuild').onclick=()=>{
        placed.clear();
        state.steps=newBuild(type).steps;
        state.index=0;
        present();
      };
      task.querySelector('h3').focus({preventScroll:true});
      return;
    }
    const {id,choices,missed,clue}=step;
    markBuildStep(type,step);
    model.select(id,1);
    task.innerHTML=`<div class="small-label">Step ${state.index+1} · Which part fits?</div>
      <h3 tabindex="-1">${clue}</h3>
      <p class="build-tip">Drag a piece onto the model or tap it to place it.</p>
      <div class="piece-tray">${choices.map(key=>`<button data-piece="${key}">${thumbnail(key)}${shortName(key)}</button>`).join('')}</div>
      <div class="build-feedback" role="status" hidden></div>
      <button class="btn primary continue-build" hidden>${state.index===state.steps.length-1?'Finish cell':'Next part'} ${icon('next')}</button>`;
    const next=task.querySelector('.continue-build');
    const feedback=task.querySelector('.build-feedback');
    const pieces=task.querySelectorAll('[data-piece]');
    function update(){
      const done=placed.has(id);
      task.classList.toggle('answered',done);
      task.querySelector('.build-tip').hidden=done||missed.length>0;
      task.querySelector('.small-label').textContent='Step '+(state.index+1)+(done?' complete':' · Which part fits?');
      pieces.forEach(button=>{
        const key=button.dataset.piece;
        button.disabled=done||missed.includes(key);
        button.classList.toggle('wrong',missed.includes(key));
        button.classList.toggle('right',done&&key===id);
      });
      next.hidden=!done;
      feedback.hidden=!done&&!missed.length;
      feedback.className='build-feedback '+(done?'right':'wrong');
      if(!feedback.hidden){
        feedback.innerHTML=done?`<strong>${shortName(id)} placed · ${step.status}</strong><p>${terms[id].detail}</p>`:
          `<strong>Keep practicing · Try another piece</strong><p>${explainMistake(terms[id],terms[missed.at(-1)])}</p>`;
      }
      host.classList.toggle('placing',!done);
    }
    function place(key){
      if(placed.has(id)||missed.includes(key))return;
      // A second choice after seeing an explanation completes the model,
      // but only the original independent attempt changes a streak.
      if(!missed.length)step.status=recordTerm(terms[id],key===id);
      if(key===id){
        placed.add(id);
        model.select(id,1);
        counter();
      }else missed.push(key);
      update();
      (next.hidden?task.querySelector('[data-piece]:enabled'):next).focus({preventScroll:true});
      const end=next.hidden?feedback:next;
      if(end.getBoundingClientRect().bottom>innerHeight)end.scrollIntoView({block:'nearest'});
    }
    next.onclick=()=>{
      state.index++;
      present();
      task.querySelector('h3').focus({preventScroll:true});
      if(host.getBoundingClientRect().top<0)host.scrollIntoView({block:'start'});
    };
    for(const piece of pieces){
      const key=piece.dataset.piece;
      let start,dragged=false;
      piece.onclick=e=>{if(!dragged||!e.detail)place(key);};
      piece.onpointerdown=e=>{
        if(e.button!==0||!e.isPrimary)return;
        dragged=false;
        start=[e.clientX,e.clientY];
        piece.setPointerCapture(e.pointerId);
      };
      piece.onpointermove=e=>{
        if(!start||!e.isPrimary)return;
        if(!dragged&&Math.hypot(e.clientX-start[0],e.clientY-start[1])<7)return;
        if(!dragged){
          dragged=true;
          ghost.innerHTML=thumbnail(key);
          ghost.hidden=false;
          host.classList.add('receiving');
        }
        ghost.style.left=e.clientX+'px';
        ghost.style.top=e.clientY+'px';
      };
      piece.onpointercancel=piece.onpointerup=e=>{
        if(!start||!e.isPrimary)return;
        start=null;
        ghost.hidden=true;
        host.classList.remove('receiving');
        if(!dragged||e.type==='pointercancel')return;
        const box=host.getBoundingClientRect();
        if(e.clientX>=box.left&&e.clientX<=box.right&&e.clientY>=box.top&&e.clientY<=box.bottom)place(key);
      };
    }
    update();
  }
  present();
  return ()=>model.destroy();
}
