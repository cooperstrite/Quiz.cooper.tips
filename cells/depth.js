import { makeSection } from './interiors.js';
import { icon } from './widgets.js';

// Keep discovery voluntary. Opening a section never touches scoring or practice.
export function offerDepth(model,article,host,id,label) {
  if(!model.is3D)return;
  const button=document.createElement('button');
  button.type='button';
  button.className='btn dive-button';
  button.innerHTML=`<span>${icon('expand')} Dive in depth</span><small>Optional</small>`;
  article.append(button);
  button.onclick=()=>{
    const original=[...article.childNodes];
    const layer=article.closest('.feature');
    const restore=()=>{
      article.classList.remove('depth-view');
      layer.style.minHeight='';
      article.replaceChildren(...original);
      button.focus({preventScroll:true});
    };
    if(innerWidth>800)layer.style.minHeight=layer.offsetHeight+'px';
    article.classList.add('depth-view');
    article.innerHTML=`<div><span class="small-label">Optional cutaway</span><h2>${label}</h2></div>
      <div class="inner-parts"></div>
      <label class="cut-control"><span>Closed</span>
        <input type="range" min="0" max="100" value="100" aria-label="Open cross section">
        <span>Open</span></label>
      <div class="line"><button class="text-link replay">${icon('reset')} Replay</button>
      <button class="btn secondary exit-depth">${icon('back')} Back to cell</button></div>`;
    const options=article.querySelector('.inner-parts');
    const cut=article.querySelector('input');
    const select=i=>{
      options.querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
      model.highlight(i);
    };
    const points=model.enterSection(id,makeSection,select,restore);
    points.forEach(({label,text},i)=>{
      const choice=document.createElement('button');
      choice.innerHTML=`<b>${i+1}</b><span><strong>${label}</strong>${text}</span>`;
      choice.onclick=()=>{
        if(cut.value<55){cut.value=100;model.slice(1);}
        select(i);
      };
      options.append(choice);
    });
    select(0);
    cut.oninput=()=>model.slice(Number(cut.value)/100);
    const exit=article.querySelector('.exit-depth');
    exit.onclick=()=>{exit.disabled=true;cut.disabled=true;model.closeSection();};
    exit.focus({preventScroll:true});
    article.querySelector('.replay').onclick=()=>{
      exit.disabled=false;cut.disabled=false;cut.value=100;model.replaySection();
    };
    if(host.getBoundingClientRect().top<0)host.scrollIntoView({block:'start'});
  };
}
