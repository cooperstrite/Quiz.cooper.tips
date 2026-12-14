import { mountModel, motionGuide } from './model.js';
import { icon } from './widgets.js';
import { photo } from './photos.js';

const labs={
  osmosis:{
    name:'Osmosis',question:'Which way will more water move?',
    intro:'The cell starts with 5 units of dissolved particles per volume. Change the concentration outside. The particles cannot cross the membrane, but water can. Both sides start at equal pressure.',
    sliders:[['outside','Outside concentration',1,9,2,1]],
    options:['Into the cell','Equal both ways','Out of the cell'],
    goal:'Compare a plant and animal cell at the same concentration. What keeps the plant cell from expanding as much?',
  },
  photosynthesis:{
    name:'Photosynthesis',question:'How much oxygen will the plant produce?',
    intro:'Compare your trial with a plant receiving 50% light and 50% carbon dioxide supply. Water is plentiful and temperature stays constant. Change just one setting to see its effect.',
    sliders:[['light','Light intensity',0,100,80,10],['carbon','CO₂ supply',0,100,60,10]],
    options:['More than usual','Same amount','Less than usual'],
    goal:'Keep the carbon dioxide supply low and increase the light. Why does the rate stop increasing?',
  },
};

export function simulate(id,type,values){
  if(id==='osmosis'){
    const delta=(5-values.outside)/4;
    const direction=delta>0?'inward':delta<0?'outward':'balanced';
    const result=delta===0?'The cell stays about the same size. Water still crosses in both directions.':
      delta>0?type==='plant'?'Water fills the vacuole. The rigid wall resists expansion as pressure builds.':
      'The animal cell swells as water enters through its flexible membrane.':
      type==='plant'?'The vacuole shrinks. The membrane pulls away from the firm outer wall.':
      'The animal cell shrinks as more water leaves than enters.';
    return {id,delta,correct:delta>0?0:delta<0?2:1,conditions:`${type==='plant'?'Plant':'Animal'} · Inside 5 · Outside ${values.outside}`,
      outcome:'Water flow '+direction,result,
      steps:['Blue water molecules move in both directions across the membrane.',
        delta===0?'Both sides have equal concentrations.':'More water moves toward the higher concentration of dissolved particles.',
        result]};
  }
  const {light,carbon}=values;
  // A deliberately simplified limiting-factor model for comparing trials.
  const rate=Math.min(light,carbon);
  const limiting=light===carbon?'Both resources are equally available.':
    light<carbon?'Available light limits the rate.':'Available carbon dioxide limits the rate.';
  const result=`${limiting} The model uses the lower of the two settings to estimate how fast oxygen and sugars are produced.`;
  return {id,light,rate,correct:rate>50?0:rate<50?2:1,conditions:`Light ${light}% · CO₂ ${carbon}%`,
    outcome:`Oxygen ${rate} / 100`,result,
    steps:[light?'Yellow rays show light reaching the chloroplast.':'Without light, the chloroplast cannot capture energy for photosynthesis.',
      rate?'Watch for red oxygen pairs leaving the chloroplast.':'One ingredient is missing, so oxygen production stops in this model.',
      `Oxygen production reaches ${rate} out of 100. The comparison plant produced 50.`]};
}

export function open(root,{type: initial}) {
  const history={osmosis:[],photosynthesis:[]};
  let model,id,type;
  root.innerHTML=`<aside class="panel optional-lab"><strong>🌶️ Optional experiments</strong> Both activities are extra practice. You can skip them without affecting your quiz scores.</aside>
    <div class="segment lab-switch" aria-label="Virtual experiments">
    ${Object.entries(labs).map(([key,lab])=>`<button data-lab="${key}">${lab.name}</button>`).join('')}</div>
    <div class="lab"></div>${motionGuide}`;
  const body=root.querySelector('.lab');
  const tabs=root.querySelectorAll('[data-lab]');
  tabs.forEach(b=>b.onclick=()=>load(b.dataset.lab));
  function load(key){
    model?.destroy();
    id=key;
    type=key==='osmosis'?'animal':'plant';
    const lab=labs[id];
    tabs.forEach(btn=>btn.setAttribute('aria-pressed',btn.dataset.lab===id));
    body.innerHTML=`<section class="panel experiment">
      <div class="small-label">Virtual experiment · ${lab.name}</div>
      <h2>${lab.question}</h2><p>${lab.intro}</p>
      <div class="lab-workspace">
        <div class="model lab-model"></div>
        <div class="lab-controls">
          <fieldset>
            ${id==='osmosis'?`<div class="segment"><button data-cell="animal">Animal cell</button><button data-cell="plant">Plant cell</button></div>`:''}
            ${lab.sliders.map(([name,title,min,max,value,step])=>`<label class="slider"><span>${title}<output></output></span>
              <input type="range" name="${name}" min="${min}" max="${max}" value="${value}" step="${step}"></label>`).join('')}
            <h3>Make a prediction</h3>
            ${lab.options.map((option,i)=>`<button class="prediction" data-prediction="${i}" aria-pressed="false">${option}</button>`).join('')}
          </fieldset>
          <div class="line"><button class="btn secondary restart">Reset</button>
          <button class="btn primary run" disabled>${icon('play')} Run trial</button></div>
        </div>
      </div>
      <div class="observation" role="status">Choose your prediction, then run the trial.</div>
      <p class="scale-note">This simulation uses relative units and exaggerated changes for comparison. Real cells vary.</p>
    </section>
    <section class="panel lab-notes">
      <div>${photo(id,lab.name)}<a class="text-link" href="#vocabulary/${id}">Study ${lab.name.toLowerCase()} →</a></div>
      <div><h2>Trial notes</h2><p>${lab.goal}</p><div class="history"></div></div>
    </section>`;
    const host=body.querySelector('.model');
    const status=body.querySelector('.observation');
    const predictions=body.querySelectorAll('.prediction');
    const settings=body.querySelector('fieldset');
    const run=body.querySelector('.run');
    const sliders=body.querySelectorAll('input');
    const cells=body.querySelectorAll('[data-cell]');
    let guess;
    function record(){
      body.querySelector('.history').innerHTML=history[id].length?
        `<table><thead><tr><th>Trial</th><th>Conditions</th><th>Result</th></tr></thead><tbody>
          ${history[id].map((row,i)=>`<tr><td>${i+1}</td><td>${row.conditions}</td><td>${row.outcome}</td></tr>`).reverse().join('')}
        </tbody></table>`:'<p>Your results will appear here after each run.</p>';
    }
    function reset(){
      guess=undefined;
      run.disabled=true;
      run.innerHTML=icon('play')+' Run trial';
      settings.disabled=false;
      predictions.forEach(b=>b.setAttribute('aria-pressed','false'));
      status.textContent='Choose your prediction, then run the trial.';
      model.stop();
      model.reset();
    }
    function loadModel(next){
      model?.destroy();
      type=next;
      cells.forEach(btn=>btn.setAttribute('aria-pressed',btn.dataset.cell===type));
      model=mountModel(host,{type});
      reset();
    }
    cells.forEach(btn=>btn.onclick=()=>loadModel(btn.dataset.cell));
    sliders.forEach(input=>{
      const display=()=>input.parentElement.querySelector('output').value=input.value+(id==='osmosis'?'':'%');
      input.oninput=()=>{display();reset();};
      display();
    });
    predictions.forEach(btn=>btn.onclick=()=>{
      model.stop();
      guess=Number(btn.dataset.prediction);
      predictions.forEach(b=>b.setAttribute('aria-pressed',b===btn));
      run.disabled=false;
      status.textContent='Ready to test your prediction.';
    });
    body.querySelector('.restart').onclick=reset;
    run.onclick=()=>{
      const trial=simulate(id,type,Object.fromEntries([...sliders].map(input=>[input.name,Number(input.value)])));
      settings.disabled=true;run.disabled=true;
      run.textContent='Running…';
      if(host.getBoundingClientRect().top<0)host.scrollIntoView({block:'start'});
      model.runTrial(trial,step=>status.textContent=trial.steps[step],()=>{
        settings.disabled=false;
        run.textContent='Run again';run.disabled=false;
        const correct=guess===trial.correct;
        status.innerHTML=`<strong>${correct?'Your prediction was right.':'Check your prediction.'} ${lab.options[trial.correct]}.</strong> ${trial.result}`;
        history[id].push(trial);
        record();
      });
    };
    model=null;
    loadModel(type);
    record();
  }
  load(Object.hasOwn(labs,initial)?initial:'osmosis');
  return ()=>model?.destroy();
}
