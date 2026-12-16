import { mountModel, motionGuide } from './model.js';
import { icon } from './widgets.js';
import { insideConcentration, outsideLevels, tonicity } from './osmosis.js';
import { confidencePicker, confidenceSummary } from './confidence.js';
import { directions, simulate, makeLabTest, markLabQuestion, makeOutcomeGoals } from './lab-trials.js';
import { photo } from './photos.js';

export { simulate };

const osmosisIntro='Compare dissolved particles in equal volumes of liquid. Water can cross the membrane, but the particles can’t. Both sides start at equal pressure.';
const labs={
  osmosis:{
    name:'Osmosis',question:'Which way will more water move at first?',
    intro:osmosisIntro,
    options:directions,
    goal:'Compare a plant and animal cell at the same concentration. What keeps the plant cell from expanding as much?',
  },
  extremes:{
    name:'Water extremes',question:'What happens when a cell gains or loses too much water?',
    intro:'Only water can cross the membrane in this model. A brief exposure ends when the original solution returns. Real outcomes depend on the cell, concentration and exposure time.',
    options:[],
    goal:'Try the same solution on a plant cell. What changes when the membrane has a wall around it?',
  },
};

function concentrations(outside,reveal=true){
  return `<div>Starting concentrations</div>
    <span class="inside">Inside the cell<strong>${insideConcentration} units</strong>
      ${reveal?`<small>${tonicity(insideConcentration,outside)}</small>`:''}</span>
    <span>Outside the cell<strong data-outside>${outside} ${outside===1?'unit':'units'}</strong>
      ${reveal?`<small>${tonicity(outside,insideConcentration)}</small>`:''}</span>`;
}

function displayConcentrations(container,outside,slider){
  container.innerHTML=concentrations(outside);
  slider?.setAttribute('aria-valuetext',`${outside} ${outside===1?'unit':'units'}, ${tonicity(outside,insideConcentration)}`);
}

export function open(root,{type:initial,id:mode}) {
  const history={osmosis:[],extremes:[]};
  if(initial&&!Object.hasOwn(labs,initial)){
    initial='osmosis';
    mode='practice';
    window.history.replaceState(null,'','#experiments/osmosis');
  }
  if(mode!=='test'&&!(mode==='reverse'&&initial==='osmosis'))mode='practice';
  let model,id,type='animal';
  root.innerHTML=`<div class="line lab-toolbar">
    <div class="segment lab-switch" role="group" aria-label="Virtual experiments">
      ${Object.entries(labs).map(([key,lab])=>`<button data-lab="${key}">${lab.name}</button>`).join('')}
    </div>
    <div class="segment lab-mode" role="group" aria-label="Experiment mode">
      <button data-mode="practice">Practice</button>
      <button data-mode="reverse">Reverse challenge</button>
      <button data-mode="test">Test me</button>
    </div>
  </div>
  <div class="lab"></div>${motionGuide}`;
  const body=root.querySelector('.lab');
  const tabs=root.querySelectorAll('[data-lab]');
  const modes=root.querySelectorAll('[data-mode]');
  function switchLab(key,next=mode){
    if(key!=='osmosis'&&next==='reverse')next='practice';
    if(key===id&&next===mode)return;
    mode=next;
    window.history.replaceState(null,'','#experiments/'+key+(mode==='practice'?'':'/'+mode));
    load(key);
  }
  tabs.forEach(b=>b.onclick=()=>switchLab(b.dataset.lab));
  modes.forEach(b=>b.onclick=()=>switchLab(id,b.dataset.mode));
  function load(key){
    model?.destroy();
    id=key;
    const extreme=id==='extremes';
    const lab=labs[id];
    tabs.forEach(btn=>btn.setAttribute('aria-pressed',btn.dataset.lab===id));
    modes.forEach(btn=>{
      btn.hidden=extreme&&btn.dataset.mode==='reverse';
      btn.setAttribute('aria-pressed',btn.dataset.mode===mode);
    });
    if(mode!=='practice'){
      const practice=()=>switchLab(id,'practice');
      model=mode==='reverse'?mountReverse(body,practice):mountTest(body,id,practice);
      return;
    }
    body.innerHTML=`<section class="panel experiment">
      <div class="small-label">${lab.name} · Practice</div>
      <h2>${lab.question}</h2><p>${lab.intro}</p>
      <div class="lab-workspace">
        <div class="model lab-model"></div>
        <div class="lab-controls">
          <fieldset>
            <div class="segment" aria-label="Cell type" role="group"><button data-cell="animal">Animal cell</button><button data-cell="plant">Plant cell</button></div>
            <div class="concentrations" aria-live="polite" aria-atomic="true"></div>
            ${extreme?`<h3>Water movement</h3>
              <div class="scenarios">
                <button data-flow="in" aria-pressed="true"><strong>Too much water</strong><span>Very dilute</span></button>
                <button data-flow="equal" aria-pressed="false"><strong>Balanced</strong><span>Isotonic</span></button>
                <button data-flow="out" aria-pressed="false"><strong>Too little water</strong><span>Concentrated</span></button>
              </div>
              <h3>Exposure</h3>
              <div class="segment exposure" aria-label="Exposure" role="group">
                <button data-exposure="brief" aria-pressed="false">Brief</button>
                <button data-exposure="prolonged" aria-pressed="true">Prolonged</button>
              </div>`:`<label class="slider"><span>Outside concentration</span>
                <input type="range" name="outside" min="${outsideLevels.in}" max="${outsideLevels.out}" value="2"></label>
              <h3>Make a prediction</h3>`}
            ${lab.options.map((option,i)=>`<button class="prediction" data-prediction="${i}" aria-pressed="false">${option}</button>`).join('')}
          </fieldset>
          <div class="line"><button class="btn secondary restart">Reset</button>
          <button class="btn primary run" disabled>${icon('play')} Run trial</button></div>
        </div>
      </div>
      <div class="observation" role="status">Choose your prediction, then run the trial.</div>
      ${id==='osmosis'?'<button class="text-link try-extremes">See what happens at the extremes →</button>':''}
      <p class="scale-note">Each side is compared with the other at the start. <strong>Hypertonic</strong> means more trapped particles per volume, <strong>hypotonic</strong> means fewer and <strong>isotonic</strong> means equal concentrations of trapped particles.</p>
      <p class="scale-note">${extreme?'The numbers are relative units. Survival depends on the cell, its surroundings and exposure time. A faded cell represents loss of function.':'This simulation uses relative units and exaggerated changes for comparison. Real cells vary.'}</p>
      ${extreme?`<div class="water-guide">
        <div><h3>Too much water</h3><p><strong>Animal</strong> · In a very dilute solution, water enters faster than it leaves. If the membrane bursts, the cell dies. This is <strong>cytolysis</strong>.</p>
          <p><strong>Plant</strong> · The vacuole fills. Pressure against the wall, called <strong>turgor pressure</strong>, helps the plant stay upright.</p></div>
        <div><h3>Too little water</h3><p><strong>Animal</strong> · Water loss causes <strong>osmotic shrinkage</strong>. Red blood cells may shrivel into a scalloped shape called <strong>crenation</strong>.</p>
          <p><strong>Plant</strong> · In <strong>plasmolysis</strong>, the membrane pulls away from the wall. Early shrinkage can reverse. Severe, prolonged dehydration can kill cells.</p></div>
      </div>`:''}
    </section>
    <section class="panel lab-notes">
      <div>${photo('osmosis','Osmosis')}<a class="text-link" href="#vocabulary/osmosis">Study osmosis →</a></div>
      <div><h2>Trial notes</h2><p>${lab.goal}</p><div class="history"></div></div>
    </section>
    <details class="sources"><summary>Science references</summary>
      <a href="https://openstax.org/books/biology-2e/pages/5-2-passive-transport">OpenStax · Osmosis and tonicity</a>
      <a href="https://histology.oit.duke.edu/MBS/Videos/Phys/Phys%201.3%20Homeo%20Transporters/Phys%201.3%20and%201.4%20Homeo%20Transporters%20and%20Sol%20Water%20NOTES.pdf#page=5">Duke University · Comparing the cell and its solution</a>
      <a href="https://www.ncbi.nlm.nih.gov/books/NBK557609/">NCBI Bookshelf · Cytolysis and water movement</a>
      <a href="https://pressbooks.hcfl.edu/Bio1LabManual/chapter/chapter-5-diffusion-and-osmosis/">Hillsborough College · Crenation in red blood cells</a>
      <a href="https://journals.physiology.org/doi/full/10.1152/physrev.00056.2006">Physiological Reviews · How cells respond to water loss</a>
      <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC4844282/">Plasmolysis and recovery</a>
    </details>`;
    const host=body.querySelector('.model');
    const status=body.querySelector('.observation');
    const predictions=body.querySelectorAll('.prediction');
    const settings=body.querySelector('fieldset');
    const run=body.querySelector('.run');
    const slider=body.querySelector('input[name=outside]');
    const cells=body.querySelectorAll('[data-cell]');
    const flow=()=>body.querySelector('[data-flow][aria-pressed=true]').dataset.flow;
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
      const outside=extreme?outsideLevels[flow()]:Number(slider.value);
      displayConcentrations(body.querySelector('.concentrations'),outside,slider);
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
    if(slider)slider.oninput=reset;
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
        flow:flow(),
        exposure:body.querySelector('[data-exposure][aria-pressed=true]').dataset.exposure,
      }:{outside:Number(slider.value)};
      const trial=simulate(id,type,values);
      settings.disabled=true;run.disabled=true;
      run.textContent='Running…';
      if(host.getBoundingClientRect().top<0)host.scrollIntoView({block:'start'});
      model.runTrial(trial,step=>status.textContent=trial.steps[step],()=>{
        settings.disabled=false;
        run.textContent='Run again';run.disabled=false;
        const missed=!extreme&&guess!==trial.correct;
        const feedback=extreme?'':(missed?'Keep practicing. ':'Your prediction was right. ')+lab.options[trial.correct]+'. ';
        status.innerHTML=`<strong>${feedback}${trial.tonic} outside · ${trial.outcome}.</strong> ${missed?trial.steps[0]+' ':''}${trial.result}`;
        history[id].push(trial);
        record();
      });
    };
    model=null;
    loadModel(type);
    record();
  }
  load(initial||'osmosis');
  return ()=>model?.destroy();
}

function mountTest(root,id,practice){
  const name=labs[id].name;
  let questions,index,misses,model,type,ratings;
  const destroy=()=>{model?.destroy();model=null;type=null;};
  function begin(){
    questions=makeLabTest(id);
    index=0;
    misses=[];
    ratings=[];
    root.innerHTML=`<section class="panel experiment lab-test">
      <div class="line status"><div class="small-label">${name} · Test me</div><span></span></div>
      <div class="meter"><div></div></div>
      <h2 tabindex="-1"></h2><p class="setup"></p>
      <div class="lab-workspace">
        <div class="model lab-model"></div>
        <div class="lab-controls"></div>
      </div>
      <p class="scale-note">This test has its own score. It won’t change your regular quiz score.</p>
    </section>`;
    showQuestion();
  }
  function showQuestion(){
    const q=questions[index],trial=q.trial;
    markLabQuestion(q);
    const setup=id==='osmosis'?osmosisIntro:
      `${trial.brief?'Brief exposure, then the original solution returns':'Prolonged exposure'} · Only water can cross the membrane in this model.`;
    const heading=root.querySelector('h2');
    heading.textContent=q.prompt;
    root.querySelector('.status span').textContent=`Question ${index+1} of ${questions.length}`;
    root.querySelector('.meter div').style.width=100*index/questions.length+'%';
    root.querySelector('.setup').textContent=`${trial.plant?'Plant':'Animal'} cell · ${setup}`;
    const controls=root.querySelector('.lab-controls');
    controls.innerHTML=`<div class="concentrations">${concentrations(trial.outside,false)}</div>
      <fieldset aria-label="Choose your answer">
        ${q.options.map(option=>`<button class="prediction" aria-pressed="false">${option}</button>`).join('')}
      </fieldset>
      <div class="confidence"></div>
      <div class="observation" role="status" hidden></div>
      <button class="btn primary check" disabled>Check answer</button>`;
    if(type!==q.type){
      destroy();
      type=q.type;
      model=mountModel(root.querySelector('.model'),{type,experiment:id,onPick:part=>model.select(part,2)});
    }else{
      model.stop();
      model.reset();
    }
    const draft={};
    const lockRating=confidencePicker(controls.querySelector('.confidence'),draft);
    const feedback=controls.querySelector('.observation');
    const check=controls.querySelector('.check');
    const answers=controls.querySelectorAll('.prediction');
    let chosen;
    answers.forEach((button,i)=>button.onclick=()=>{
      chosen=q.options[i];
      answers.forEach(b=>b.setAttribute('aria-pressed',b===button));
      check.disabled=false;
    });
    check.onclick=()=>{
      controls.querySelector('fieldset').disabled=true;
      controls.querySelector('.concentrations').innerHTML=concentrations(trial.outside);
      const correct=chosen===q.answer;
      lockRating();
      ratings.push({correct,confidence:draft.confidence});
      if(!correct)misses.push({q,chosen});
      answers.forEach((b,i)=>{
        if(q.options[i]===q.answer)b.classList.add('right');
        else if(q.options[i]===chosen)b.classList.add('wrong');
      });
      root.querySelector('.meter div').style.width=100*(index+1)/questions.length+'%';
      feedback.hidden=false;
      feedback.innerHTML=`<strong>${correct?'Correct!':'Keep practicing · '+q.answer}</strong>${q.explanation}`;
      model.runTrial(trial,()=>{});
      check.textContent=index+1===questions.length?'See results':'Next question';
      check.onclick=()=>++index===questions.length?finish():showQuestion();
      if(check.getBoundingClientRect().bottom>window.innerHeight)check.scrollIntoView({block:'nearest'});
    };
    if(index>0){
      heading.focus({preventScroll:true});
      if(heading.getBoundingClientRect().top<0)root.scrollIntoView({block:'start'});
    }
  }
  function finish(){
    destroy();
    root.innerHTML=`<section class="panel experiment lab-results">
      <div class="small-label">${name} · Test results</div>
      <h2 tabindex="-1">${questions.length-misses.length} of ${questions.length} correct</h2>
      <p>This score is just for this test. Your regular quiz score stays the same.</p>
      ${confidenceSummary(ratings)}
      <div class="line"><button class="btn secondary practice">Back to practice</button>
        <button class="btn primary retry">Try again</button></div>
      ${misses.map(({q,chosen})=>`<div class="review-trial"><p>${q.trial.conditions}</p>
        <h3>${q.prompt}</h3><p>You chose “${chosen}”.</p><strong>${q.answer}</strong>
        <p>${q.explanation}</p></div>`).join('')}
    </section>`;
    root.querySelector('.practice').onclick=practice;
    root.querySelector('.retry').onclick=begin;
    root.querySelector('h2').focus();
  }
  begin();
  return {destroy};
}

function mountReverse(root,practice){
  let goals,index,firstTries,model,type;
  const destroy=()=>{model?.destroy();model=null;type=null;};
  function begin(){
    goals=makeOutcomeGoals();
    index=0;
    firstTries=[];
    root.innerHTML=`<section class="panel experiment lab-test reverse">
      <div class="line status"><div class="small-label">Osmosis · Reverse challenge</div><span></span></div>
      <div class="meter"><div></div></div>
      <h2 tabindex="-1"></h2>
      <p>Set the outside concentration to reach the goal, then test your solution. Only water can cross the membrane.</p>
      <div class="lab-workspace">
        <div class="model lab-model"></div>
        <div class="lab-controls">
          <div class="concentrations" aria-live="polite" aria-atomic="true"></div>
          <label class="slider"><span>Outside concentration</span>
            <input type="range" name="outside" min="${outsideLevels.in}" max="${outsideLevels.out}">
            <span class="range-ends"><span>${outsideLevels.in} · Dilute</span><span>Concentrated · ${outsideLevels.out}</span></span>
          </label>
          <div class="confidence"></div>
          <div class="observation" role="status" hidden></div>
          <button class="btn primary check"></button>
        </div>
      </div>
      <p class="scale-note">You’re working backward from a goal. Both sides start at equal pressure. In water filters, <a href="https://www.epa.gov/watersense/point-use-reverse-osmosis-systems">reverse osmosis</a> uses added pressure to push water through a membrane.</p>
    </section>`;
    showGoal();
  }
  function showGoal(){
    const goal=goals[index];
    const heading=root.querySelector('h2');
    heading.textContent=goal.prompt;
    root.querySelector('.status span').textContent=`Goal ${index+1} of ${goals.length}`;
    const meter=root.querySelector('.meter div');
    meter.style.width=100*index/goals.length+'%';
    if(type!==goal.type){
      destroy();
      type=goal.type;
      model=mountModel(root.querySelector('.model'),{type,experiment:'osmosis',onPick:id=>model.select(id,2)});
    }
    const concentrationsBox=root.querySelector('.concentrations');
    const slider=root.querySelector('input[name=outside]');
    const check=root.querySelector('.check');
    const feedback=root.querySelector('.observation');
    const draft={};
    const lockRating=confidencePicker(root.querySelector('.confidence'),draft);
    let attempts=0;
    function adjust(){
      displayConcentrations(concentrationsBox,Number(slider.value),slider);
      feedback.hidden=true;
      check.disabled=false;
      check.textContent=attempts?'Try again':'Test solution';
      model.stop();
      model.reset();
    }
    slider.disabled=false;
    slider.value=goal.start;
    slider.oninput=adjust;
    adjust();
    check.onclick=()=>{
      const trial=simulate('osmosis',type,{outside:Number(slider.value)});
      const correct=trial.correct===goal.correct;
      if(!attempts){
        firstTries.push({correct,confidence:draft.confidence});
        lockRating();
      }
      attempts++;
      feedback.hidden=false;
      const tip=['You want more water to enter than leave.','You want equal amounts to enter and leave.','You want more water to leave than enter.'][goal.correct];
      feedback.innerHTML=`<strong>${correct?'Goal reached':'Try another concentration'} · ${trial.tonic} outside</strong>${trial.steps[0]} ${trial.steps[1]} ${correct?'':tip}`;
      model.runTrial(trial,()=>{});
      if(correct){
        slider.disabled=true;
        meter.style.width=100*(index+1)/goals.length+'%';
        check.textContent=index+1===goals.length?'See results':'Next goal';
        check.onclick=()=>++index===goals.length?finish():showGoal();
      }else{
        check.disabled=true;
        check.textContent='Adjust the slider to retry';
        slider.focus({preventScroll:true});
      }
      const host=root.querySelector('.lab-model');
      if(host.getBoundingClientRect().top<0)host.scrollIntoView({block:'start'});
      else if(check.getBoundingClientRect().bottom>window.innerHeight)check.scrollIntoView({block:'nearest'});
    };
    if(index>0){
      heading.focus({preventScroll:true});
      if(heading.getBoundingClientRect().top<0)root.scrollIntoView({block:'start'});
    }
  }
  function finish(){
    destroy();
    const solved=firstTries.filter(answer=>answer.correct).length;
    root.innerHTML=`<section class="panel experiment lab-results">
      <div class="small-label">Osmosis · Reverse challenge</div>
      <h2 tabindex="-1">All ${goals.length} goals reached</h2>
      <p>You solved ${solved} of ${goals.length} on your first try. Only first attempts count here. Your quiz score stays the same.</p>
      ${confidenceSummary(firstTries)}
      <div class="line"><button class="btn secondary practice">Back to practice</button>
        <button class="btn primary retry">Play again</button></div>
    </section>`;
    root.querySelector('.practice').onclick=practice;
    root.querySelector('.retry').onclick=begin;
    root.querySelector('h2').focus();
  }
  begin();
  return {destroy};
}
