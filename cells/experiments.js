import { mountModel, motionGuide } from './model.js';
import { icon } from './widgets.js';
import { osmosisTrial } from './osmosis.js';
import { photo } from './photos.js';

const labs={
  osmosis:{
    name:'Osmosis',question:'Which way will more water move?',
    intro:'The cell starts with 5 units of dissolved particles per volume. Change the concentration outside. The particles cannot cross the membrane, but water can. Both sides start at equal pressure.',
    sliders:[['outside','Outside concentration',1,9,2,1]],
    options:['Into the cell','Equal both ways','Out of the cell'],
    goal:'Compare a plant and animal cell at the same concentration. What keeps the plant cell from expanding as much?',
  },
  extremes:{
    name:'Water extremes',question:'What happens when a cell gains or loses too much water?',
    intro:'Choose a cell and a solution. A brief exposure ends when the original solution returns. A prolonged exposure shows one possible result of severe stress.',
    sliders:[],options:[],
    goal:'Try the same solution on a plant cell. What changes when the membrane has a wall around it?',
  },
  photosynthesis:{
    name:'Photosynthesis',question:'How fast will the plant release oxygen?',
    intro:'Compare a leaf with one receiving 50% light and 50% carbon dioxide supply. Water is plentiful and temperature stays constant. Change one setting at a time to see what limits the rate.',
    sliders:[['light','Light intensity',0,100,80,10],['carbon','CO₂ supply',0,100,60,10]],
    options:['More than the comparison plant','Same amount','Less than the comparison plant'],
    goal:'Keep the carbon dioxide supply low and increase the light. Why does the rate stop increasing?',
  },
};

export function simulate(id,type,values){
  if(id==='osmosis'||id==='extremes')return osmosisTrial(type,values,id==='extremes');
  const {light,carbon}=values;
  // A deliberately simplified limiting-factor model for comparing trials.
  const rate=Math.min(light,carbon);
  const limiting=light===carbon?'Both resources are equally available.':
    light<carbon?'Available light limits the rate.':'Available carbon dioxide limits the rate.';
  const result=`${limiting} Splitting water releases oxygen. Carbon dioxide supplies carbon for sugars. This model uses the lower setting as a simple estimate of the sustained rate of photosynthesis.`;
  return {id,light,carbon,rate,correct:rate>50?0:rate<50?2:1,conditions:`Light ${light}% · CO₂ ${carbon}%`,
    outcome:`Oxygen ${rate} / 100`,result,
    steps:[light?'Yellow rays show light reaching the chloroplast.':'Without light, the chloroplast cannot capture energy for photosynthesis.',
      rate?'Splitting water releases oxygen. Look for red pairs leaving the chloroplast.':'With a missing input, photosynthesis cannot keep going in this model.',
      `The oxygen production rate is ${rate} out of 100. The comparison rate is 50.`]};
}

export function open(root,{type: initial}) {
  const history={osmosis:[],extremes:[],photosynthesis:[]};
  let model,id,type;
  root.innerHTML=`<aside class="panel optional-lab"><strong>🌶️ Optional experiments</strong> These activities are extra practice. You can skip them without affecting your quiz scores.</aside>
    <div class="segment lab-switch" aria-label="Virtual experiments">
    ${Object.entries(labs).map(([key,lab])=>`<button data-lab="${key}">${lab.name}</button>`).join('')}</div>
    <div class="lab"></div>${motionGuide}`;
  const body=root.querySelector('.lab');
  const tabs=root.querySelectorAll('[data-lab]');
  function switchLab(key){
    window.history.replaceState(null,'','#experiments/'+key);
    load(key,id==='photosynthesis'?undefined:type);
  }
  tabs.forEach(b=>b.onclick=()=>switchLab(b.dataset.lab));
  function load(key,selectedType){
    model?.destroy();
    id=key;
    const extreme=id==='extremes',water=id!=='photosynthesis';
    type=water?selectedType||'animal':'plant';
    const lab=labs[id];
    tabs.forEach(btn=>btn.setAttribute('aria-pressed',btn.dataset.lab===id));
    body.innerHTML=`<section class="panel experiment">
      <div class="small-label">Virtual experiment · ${lab.name}</div>
      <h2>${lab.question}</h2><p>${lab.intro}</p>
      <div class="lab-workspace">
        <div class="model lab-model"></div>
        <div class="lab-controls">
          <fieldset>
            ${water?`<div class="segment" aria-label="Cell type" role="group"><button data-cell="animal">Animal cell</button><button data-cell="plant">Plant cell</button></div>`:''}
            ${lab.sliders.map(([name,title,min,max,value,step])=>`<label class="slider"><span>${title}<output></output></span>
              <input type="range" name="${name}" min="${min}" max="${max}" value="${value}" step="${step}"></label>`).join('')}
            ${extreme?`<h3>Water movement</h3>
              <div class="scenarios">
                <button data-flow="in" aria-pressed="true"><strong>Too much water</strong><span>Very dilute solution · Hypotonic</span></button>
                <button data-flow="out" aria-pressed="false"><strong>Too little water</strong><span>Very concentrated solution · Hypertonic</span></button>
              </div>
              <h3>Exposure</h3>
              <div class="segment exposure" aria-label="Exposure" role="group">
                <button data-exposure="brief" aria-pressed="false">Brief</button>
                <button data-exposure="prolonged" aria-pressed="true">Prolonged</button>
              </div>`:'<h3>Make a prediction</h3>'}
            ${lab.options.map((option,i)=>`<button class="prediction" data-prediction="${i}" aria-pressed="false">${option}</button>`).join('')}
          </fieldset>
          <div class="line"><button class="btn secondary restart">Reset</button>
          <button class="btn primary run" disabled>${icon('play')} Run trial</button></div>
        </div>
      </div>
      <div class="observation" role="status">Choose your prediction, then run the trial.</div>
      ${id==='osmosis'?'<button class="text-link try-extremes">See what happens at the extremes →</button>':''}
      <p class="scale-note">${extreme?'These examples show possible outcomes. Survival depends on the cell, its surroundings and exposure time. A faded cell represents loss of function.':'This simulation uses relative units and exaggerated changes for comparison. Real cells vary.'}</p>
      ${water?'':'<p class="scale-note molecule-guide">Yellow rays show light. Blue clusters represent water, red–gray–red groups represent CO₂ and red pairs represent oxygen. The symbols show trends, so their numbers do not balance a chemical equation.</p>'}
      ${extreme?`<div class="water-guide">
        <div><h3>Too much water</h3><p><strong>Animal</strong> · In a very dilute solution, water enters faster than it leaves. If the membrane bursts, the cell dies. This is <strong>cytolysis</strong>.</p>
          <p><strong>Plant</strong> · The vacuole fills. Pressure against the wall, called <strong>turgor pressure</strong>, helps the plant stay upright.</p></div>
        <div><h3>Too little water</h3><p><strong>Animal</strong> · Water loss causes <strong>osmotic shrinkage</strong>. Red blood cells may shrivel into a scalloped shape called <strong>crenation</strong>.</p>
          <p><strong>Plant</strong> · In <strong>plasmolysis</strong>, the membrane pulls away from the wall. Early shrinkage can reverse. Severe, prolonged dehydration can kill cells.</p></div>
      </div>`:''}
    </section>
    <section class="panel lab-notes">
      <div>${photo(water?'osmosis':id,water?'Osmosis':lab.name)}<a class="text-link" href="#vocabulary/${water?'osmosis':id}">Study ${water?'osmosis':lab.name.toLowerCase()} →</a></div>
      <div><h2>Trial notes</h2><p>${lab.goal}</p><div class="history"></div></div>
    </section>
    <details class="sources"><summary>Science references</summary>
      ${water?`<a href="https://openstax.org/books/biology-2e/pages/5-2-passive-transport">OpenStax · Osmosis and tonicity</a>
      <a href="https://www.ncbi.nlm.nih.gov/books/NBK557609/">NCBI Bookshelf · Cytolysis and water movement</a>
      <a href="https://pressbooks.hcfl.edu/Bio1LabManual/chapter/chapter-5-diffusion-and-osmosis/">Hillsborough College · Crenation in red blood cells</a>
      <a href="https://journals.physiology.org/doi/full/10.1152/physrev.00056.2006">Physiological Reviews · How cells respond to water loss</a>
      <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC4844282/">Plasmolysis and recovery</a>`:
      `<a href="https://openstax.org/books/biology-2e/pages/8-2-the-light-dependent-reactions-of-photosynthesis">OpenStax · Light reactions</a>
      <a href="https://openstax.org/books/biology-2e/pages/8-3-using-light-energy-to-make-organic-molecules">OpenStax · Making sugars</a>
      <a href="https://www.monash.edu/student-academic-success/biology/photosynthesis/factors-affecting-photosynthesis">Monash University · Factors affecting photosynthesis</a>`}
    </details>`;
    const host=body.querySelector('.model');
    const status=body.querySelector('.observation');
    const predictions=body.querySelectorAll('.prediction');
    const settings=body.querySelector('fieldset');
    const run=body.querySelector('.run');
    const sliders=body.querySelectorAll('input');
    const cells=body.querySelectorAll('[data-cell]');
    let guess;
    if(id==='osmosis')body.querySelector('.try-extremes').onclick=()=>{switchLab('extremes');body.scrollIntoView({block:'start'});};
    for(const key of ['flow','exposure']){
      const options=body.querySelectorAll('[data-'+key+']');
      options.forEach(btn=>btn.onclick=()=>{
        options.forEach(opt=>opt.setAttribute('aria-pressed',opt===btn));
        reset();
      });
    }
    function record(){
      body.querySelector('.history').innerHTML=history[id].length?
        `<table><thead><tr><th>Trial</th><th>Conditions</th><th>Result</th></tr></thead><tbody>
          ${history[id].map((row,i)=>`<tr><td>${i+1}</td><td>${row.conditions}</td><td>${row.outcome}</td></tr>`).reverse().join('')}
        </tbody></table>`:'<p>Your results will appear here after each run.</p>';
    }
    function reset(){
      guess=undefined;
      run.disabled=!extreme;
      run.innerHTML=icon('play')+' Run trial';
      settings.disabled=false;
      predictions.forEach(b=>b.setAttribute('aria-pressed','false'));
      status.textContent=extreme?'Run the trial and watch the membrane. Blue clusters represent water molecules.':'Choose your prediction, then run the trial.';
      model.stop();
      model.reset();
    }
    function loadModel(next){
      model?.destroy();
      type=next;
      cells.forEach(btn=>btn.setAttribute('aria-pressed',btn.dataset.cell===type));
      model=mountModel(host,{type,experiment:id,onPick:id=>model.select(id,2)});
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
      const values=extreme?{
        flow:body.querySelector('[data-flow][aria-pressed=true]').dataset.flow,
        exposure:body.querySelector('[data-exposure][aria-pressed=true]').dataset.exposure,
      }:Object.fromEntries([...sliders].map(input=>[input.name,Number(input.value)]));
      const trial=simulate(id,type,values);
      settings.disabled=true;run.disabled=true;
      run.textContent='Running…';
      if(host.getBoundingClientRect().top<0)host.scrollIntoView({block:'start'});
      model.runTrial(trial,step=>status.textContent=trial.steps[step],()=>{
        settings.disabled=false;
        run.textContent='Run again';run.disabled=false;
        const feedback=extreme?'':(guess===trial.correct?'Your prediction was right. ':'Check your prediction. ')+lab.options[trial.correct]+'. ';
        status.innerHTML=`<strong>${feedback}${water?trial.tonic+' · '+trial.outcome:trial.outcome}.</strong> ${trial.result}`;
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
