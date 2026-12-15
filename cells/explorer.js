import { partsFor } from './layout.js';
import { shortName, terms } from './terms.js';
import { iconButton, icon, speaker } from './widgets.js';
import { photo } from './photos.js';
import { mountModel, colorFor, motionGuide } from './model.js';
import { actions, demonstration } from './actions.js';
import { moleculeIds, molecules, moleculeColor } from './molecules.js';
import { offerDepth } from './depth.js';
import { showDiagram } from './diagrams.js';
import { steps } from './processes.js';
import { compareCells, buildCell } from './activities.js';

export function open(root, options) {
  let type=options.type==='plant'?'plant':'animal';
  let mode=['diagram','build'].includes(options.id)?options.id:'model',dispose;
  let comparing=options.type==='compare';
  const builds={};
  root.innerHTML=`<div class="line explorer-controls">
      <div class="segment" role="group" aria-label="Cell type"><button data-type="animal">Animal cell</button><button data-type="compare">Compare cells</button><button data-type="plant">Plant cell</button></div>
      <div class="segment" role="group" aria-label="View"><button data-view="model">3D model</button><button data-view="diagram">Labeled diagram</button><button data-view="build">Build a cell</button></div>
    </div><div class="exploration"></div>`;
  const content=root.querySelector('.exploration');
  const controls=root.querySelectorAll('.explorer-controls button');
  function display(id) {
    dispose?.();
    controls.forEach(btn=>btn.setAttribute('aria-pressed',btn.dataset.type===(comparing?'compare':type)||btn.dataset.view===mode));
    root.querySelector('[data-view]').parentElement.hidden=comparing;
    dispose=comparing?compareCells(content):mode==='build'?buildCell(content,type,builds):
      mode==='model'?showCell(content,type,id):showDiagram(content,type);
  }
  controls.forEach(btn=>btn.onclick=()=>{
    if(btn.getAttribute('aria-pressed')==='true')return;
    comparing=btn.dataset.type==='compare';
    if(!comparing)type=btn.dataset.type||type;
    mode=btn.dataset.view||mode;
    history.replaceState(null,'',comparing?'#explore/compare':`#explore/${type}${mode==='model'?'':'/'+mode}`);
    display();
  });
  display(options.id);
  return ()=>dispose?.();
}

function showCell(root,type,initial) {
  let current, model;
  root.innerHTML = `<div class="workbench">
    <div class="stage panel">
      <div class="model"></div>
    </div>
    <section class="panel feature">
      <div class="line feature-heading"><span class="small-label"></span>
        <div>${iconButton('previous','back','Previous structure')}${iconButton('next','next','Next structure')}</div>
      </div>
      <article></article>
    </section>
    </div>
    <section class="panel parts"><div class="line"><h2>Explore the structures</h2><span>Choose a part to zoom in</span></div>
    <div class="part-choices"></div></section>
    <section class="panel molecule-key"><h2>Moving molecules</h2>
      <p>Tap a moving molecule or choose one below. The enlarged symbols show examples of where molecules travel. Small clear sacs carry proteins and enzymes.</p>
      <div>${moleculeIds.map(id=>`<button data-part="${id}" style="--color:${moleculeColor(id)}">
        <strong>${terms[id].name}</strong>${molecules[id].text}</button>`).join('')}</div>
    </section>${motionGuide}`;
  const host=root.querySelector('.model');
  const feature=root.querySelector('.feature article');
  const picker=root.querySelector('.part-choices');
  const key=root.querySelector('.molecule-key');
  const scrollToModel=()=>{
    if(host.getBoundingClientRect().top<0)host.scrollIntoView({block:'start'});
  };
  function select(id,zoom) {
    current=id;
    const tiny=moleculeIds.includes(id);
    const list=tiny?moleculeIds:partsFor(type);
    const term=terms[id];
    root.querySelector('.feature-heading span').textContent=(tiny?'Molecule ':'Structure ')+(list.indexOf(id)+1)+' of '+list.length;
    root.querySelectorAll('[data-part]').forEach(btn=>btn.setAttribute('aria-pressed',btn.dataset.part===id));
    model.select(id,zoom);
    const heading=`<div class="line"><h2>${term.name}</h2>${speaker(id)}</div>`;
    const link=`<a href="#vocabulary/${id}" class="text-link">View vocabulary definition →</a>`;
    function definition() {
      feature.classList.remove('playing','depth-view');
      feature.closest('.feature').style.minHeight='';
      feature.innerHTML=`<div class="diagram">${photo(id,term.name)}</div>
        ${heading}<p class="description">${term.clue}</p>${link}
        ${tiny?`<p class="tracking">${term.detail}</p>`:
          `<button class="btn secondary play-demo">${icon('play')} See it in action</button>`}`;
      if(!tiny){
        feature.querySelector('.play-demo').onclick=play;
        offerDepth(model,feature,host,id,term.name);
      }
    }
    function play() {
      feature.classList.add('playing');
      feature.innerHTML=`${heading}
        ${model.is3D?`<div class="process-steps">${steps[id].map((line,i)=>`<button data-step="${i}"><b>${i+1}</b>${line}</button>`).join('')}</div>
          <button class="text-link replay">${icon('reset')} Replay animation</button>`:
          `<div class="diagram">${demonstration(id)}</div><p>${actions[id]}</p>`}
        <button class="btn secondary close-demo">${icon('back')} Back to definition</button>`;
      const close=feature.querySelector('.close-demo');
      close.onclick=()=>{
        model.stop();
        definition();
        feature.querySelector('.play-demo').focus({preventScroll:true});
      };
      if(!model.is3D)return;
      const buttons=feature.querySelectorAll('[data-step]');
      const update=step=>buttons.forEach((btn,i)=>btn.setAttribute('aria-pressed',step===i));
      const start=step=>{model.play(id,update,step);scrollToModel();};
      buttons.forEach((btn,i)=>btn.onclick=()=>start(i));
      feature.querySelector('.replay').onclick=()=>start(0);
      close.focus({preventScroll:true});
      start(0);
    }
    definition();
  }
  function loadCell(id) {
    const parts=partsFor(type);
    picker.innerHTML=parts.map(part=>`<button data-part="${part}" style="--color:${colorFor(part)}">${shortName(part)}</button>`).join('');
    model=mountModel(host,{type,onPick:part=>select(part,moleculeIds.includes(part)?2.3:undefined)});
    if(parts.includes(id)||moleculeIds.includes(id))select(id,1.85);
    else select(parts[0]);
  }
  picker.onclick=key.onclick=e=>{
    const id=e.target.closest('button')?.dataset.part;
    if(id){select(id,moleculeIds.includes(id)?2.75:1.85);scrollToModel();}
  };
  function cycle(delta){
    const list=moleculeIds.includes(current)?moleculeIds:partsFor(type);
    select(list[(list.indexOf(current)+delta+list.length)%list.length],1.85);
  }
  root.querySelector('[data-action=previous]').onclick=()=>cycle(-1);
  root.querySelector('[data-action=next]').onclick=()=>cycle(1);
  loadCell(initial);
  return ()=>model.destroy();
}
