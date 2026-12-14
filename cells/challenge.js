import { offerDepth } from './depth.js';
import { extension } from './extension.js';
import { specimens } from './challenge-models.js';
import { mountModel, motionGuide } from './model.js';
import { photo } from './photos.js';
import { iconButton, speaker } from './widgets.js';

export function open(root,{id}) {
  let model, current, specimen;
  const all=specimens.flatMap(view=>Object.keys(view.parts));
  root.innerHTML=`<div class="challenge-tabs segment" aria-label="Choose a challenge model">
    ${specimens.map(({name},i)=>`<button data-specimen="${i}">${name}</button>`).join('')}</div>
    <div class="workbench">
      <div class="stage panel"><div class="model"></div><strong class="sample-label" hidden>Historical image artifact</strong></div>
      <section class="panel feature">
        <div class="line feature-heading"><span class="small-label"></span>
          <div>${iconButton('previous','back','Previous challenge term')}${iconButton('next','next','Next challenge term')}</div>
        </div><article></article>
      </section>
    </div>
    <section class="panel parts"><div class="line"><h2></h2><span>Choose a part to zoom in</span></div>
      <div class="part-choices"></div>
      <p class="scale-note">The models enlarge small structures so you can see their details. Sizes and colors vary between views.</p>
    </section>${motionGuide}`;
  const host=root.querySelector('.model');
  const choices=root.querySelector('.part-choices');
  const tabs=root.querySelectorAll('[data-specimen]');
  function select(key,zoom) {
    const next=specimens.find(view=>Object.hasOwn(view.parts,key));
    if(!next)return;
    if(next!==specimen) {
      model?.destroy();
      specimen=next;
      tabs.forEach((btn,i)=>btn.setAttribute('aria-pressed',specimens[i]===specimen));
      root.querySelector('.parts h2').textContent=specimen.name+' · Optional terms';
      choices.innerHTML=Object.keys(specimen.parts).map(part=>
        `<button data-part="${part}" style="--color:${specimen.color(part)}">${extension[part].name}</button>`).join('');
      model=mountModel(host,{type:specimen.name==='Leaf cell'?'plant':'animal',blueprint:specimen,onPick:id=>select(id,1.55)});
    }
    current=key;
    model.select(current,zoom);
    const term=extension[key];
    root.querySelector('.sample-label').hidden=key!=='mesosomes';
    root.querySelector('.feature-heading span').textContent='Optional term '+(all.indexOf(key)+1)+' of '+all.length;
    const article=root.querySelector('.feature article');
    article.classList.remove('depth-view');
    article.closest('.feature').style.minHeight='';
    article.innerHTML=`<div class="diagram">${photo(key,term.name)}</div>
       <div class="line"><h2>${term.name}</h2>${speaker(key)}</div>
       <p class="description">${term.clue}</p><p class="example">${term.detail}</p>
       <a class="text-link" href="#challenge/vocabulary/${key}">Open in challenge vocabulary →</a>`;
    offerDepth(model,article,host,key,term.name);
    choices.querySelectorAll('button').forEach(btn=>btn.setAttribute('aria-pressed',btn.dataset.part===key));
  }
  function cycle(offset){select(all[(all.indexOf(current)+offset+all.length)%all.length],1.5);}
  root.querySelector('[data-action=previous]').onclick=()=>cycle(-1);
  root.querySelector('[data-action=next]').onclick=()=>cycle(1);
  choices.onclick=e=>{if(e.target.dataset.part)select(e.target.dataset.part,1.85);};
  tabs.forEach((btn,i)=>btn.onclick=()=>select(Object.keys(specimens[i].parts)[0],1));
  select(all.includes(id)?id:all[0],all.includes(id)?1.65:1);
  return ()=>model.destroy();
}
