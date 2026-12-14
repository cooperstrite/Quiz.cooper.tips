import { extension } from './extension.js';
import { terms, keyTerms, shuffled, accepts } from './terms.js';
import { available, formats, makeRound, questionText } from './questions.js';
import { icon, speaker, loadValue, saveValue } from './widgets.js';
import { mountModel, motionGuide } from './model.js';
import { photo } from './photos.js';

const bankSwitch = enabled => `<div class="segment bank-switch" aria-label="Word bank settings">
  <button data-bank="yes" aria-pressed="${enabled}">Word bank</button>
  <button data-bank="no" aria-pressed="${!enabled}">No word bank</button></div>`;
const getBank = root => root.querySelector('[data-bank=yes]').getAttribute('aria-pressed')==='true';

function matching(container, pairs, bank, enabled, ready) {
  let chosen;
  const withBank=()=>getBank(container.closest('.practice-card'));
  const links = new Map();
  const number = id => pairs.indexOf(id)+1;
  container.innerHTML = `<p class="match-hint">Choose a word, then its definition. Click a pair again to undo it.</p>
    <div class="matching">
      <div class="match-terms"><h3>${enabled?'Word bank':'Terms'}</h3>
      ${pairs.map(id=>`<button data-word="${id}"><b>${number(id)}</b><span>${bank[id].name}</span></button>`).join('')}</div>
      <div class="match-defs"><h3>Definitions</h3>
      ${shuffled(pairs).map(id=>`<button data-meaning="${id}"><b>?</b><span>${bank[id].clue}</span></button>`).join('')}</div>
    </div>`;
  const words = container.querySelectorAll('[data-word]');
  const defs = container.querySelectorAll('[data-meaning]');
  function update() {
    words.forEach(btn=>{
      const id=btn.dataset.word;
      btn.setAttribute('aria-pressed',String(chosen===id));
      const paired=[...links.values()].includes(id);
      btn.classList.toggle('paired',paired);
      btn.classList.toggle('used',paired&&withBank());
    });
    defs.forEach(btn=>{
      const id=links.get(btn.dataset.meaning);
      btn.querySelector('b').textContent=id?number(id):'?';
      btn.classList.toggle('paired',!!id);
      btn.disabled=!chosen&&!id;
    });
    ready(links.size===pairs.length);
  }
  words.forEach(btn=>btn.onclick=()=>{
    const id=btn.dataset.word;
    for(const [definition,term] of links){
      if(term===id)links.delete(definition);
    }
    chosen=chosen===id?null:id;
    update();
  });
  defs.forEach(btn=>btn.onclick=()=>{
    const id=btn.dataset.meaning;
    if(chosen)links.set(id,chosen);
    else links.delete(id);
    chosen=null;
    update();
  });
  update();
  return () => {
    let right=0;
    words.forEach(btn=>btn.disabled=true);
    defs.forEach(btn=>{
      const id=btn.dataset.meaning, correct=links.get(id)===id;
      if(correct)right++;
      btn.disabled=true;
      btn.classList.add(correct?'right':'wrong');
      const answer=document.createElement('strong');
      answer.textContent=(correct?'✓ ':'Correct match · ')+bank[id].name;
      btn.querySelector('span').prepend(answer);
    });
    return right;
  };
}

export function open(root, {current,extra}) {
  const bank=extra?extension:terms;
  const pool=extra?Object.keys(extension):keyTerms;
  const modes=available(extra);
  const scope=extra?'optional':'regular';
  const previous=loadValue(scope+'-options',{});
  let enabled=previous.enabled!==false;
  let count=previous.count||10;
  let selected=modes.filter(id=>previous.selected?.includes(id));
  if(!selected.length)selected=[...modes];
  let model, batch, index, score, mistakes, used, retry;
  const destroy = ()=>{model?.destroy(); model=null;};
  function bindMode() {
    const buttons=root.querySelectorAll('[data-bank]');
    buttons.forEach(button=>button.onclick=()=>{
      buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
      enabled=getBank(root);
      if(current==='match'){
        root.querySelectorAll('.paired[data-word]').forEach(b=>b.classList.toggle('used',enabled));
        root.querySelector('.match-terms h3').textContent=enabled?'Word bank':'Terms';
      }
      save();
    });
  }
  const save=()=>saveValue(scope+'-options',{enabled,selected,count});
  let matchPool=[];
  function standalone(){
    if(matchPool.length<5) matchPool=shuffled(pool);
    const pairs=matchPool.splice(0,5);
    root.innerHTML=`<section class="panel practice-card">
      <div class="line match-head"><h2>Match the words</h2>${bankSwitch(enabled)}</div>
      <div class="board"></div>
      <div class="line bottom"><p role="status"></p><button class="btn primary check">Check matches</button></div>
    </section>`;
    bindMode();
    const button=root.querySelector('.check');
    const evaluate=matching(root.querySelector('.board'),pairs,bank,enabled,ready=>button.disabled=!ready);
    button.onclick=()=>{
      const correct=evaluate();
      root.querySelector('[role=status]').textContent=correct+' of 5 correct. '+(correct===5?'Every match is right!':'Review the corrections above.');
      button.textContent='Next set';
      button.onclick=()=>{standalone();window.scrollTo(0,0);};
    };
  }
  function settings() {
    destroy();
    const best=loadValue(scope+'-score',null);
    root.innerHTML=`<section class="panel practice-card settings">
      <div class="line"><h2>${extra?'Challenge quiz':'Cells practice quiz'}</h2>
        ${best?`<span class="last">Last ${best.last}% · Best ${best.best}%</span>`:''}</div>
      <div class="setting-row"><div><h3>Answer mode</h3><p>Use words for hints or fill in an answer. Used words are crossed off.</p></div>${bankSwitch(enabled)}</div>
      <div class="setting-row"><label for="amount">Questions</label>
        <select id="amount">${[5,10,15,20,25,30,...(extra?[]:[40])].map(n=>`<option ${count===n?'selected':''}>${n}</option>`).join('')}</select>
      </div>
      <fieldset><legend>Question types</legend>
        <div class="format-list">${modes.map(id=>`<label><input type="checkbox" value="${id}" ${selected.includes(id)?'checked':''}>${formats[id]}</label>`).join('')}</div>
      </fieldset>
      <div class="line bottom"><p role="status"></p>
        <button class="btn primary start">Start quiz ${icon('next')}</button></div>
      ${extra?'':`<div class="class-review line"><div><h3>Class review</h3><p>40 questions based on your practice sheet, including 16 cell labels. Uses the answer mode above.</p></div>
        <button class="btn secondary">Start class review</button></div>`}
    </section>`;
    bindMode();
    const start=root.querySelector('.start');
    function config(){
      selected=Array.from(root.querySelectorAll('input:checked'),el=>el.value);
      count=Number(root.querySelector('#amount').value);
      start.disabled=!selected.length;
      root.querySelector('[role=status]').textContent=!selected.length?'Select at least one question type.':
        count<selected.length?'This round uses a random selection of the checked types.':
        selected.length===1 && count>({image:extra?30:11,interactive:19,label:16}[selected[0]]||pool.length)?
        'A longer set may repeat terms.':'';
    }
    root.querySelector('.settings').onchange=()=>{config();save();};
    config();
    function launch(review) {
      config();save();
      begin(makeRound({extra,selected,count,review}),false);
    }
    start.onclick=()=>launch(false);
    if(!extra)root.querySelector('.class-review button').onclick=()=>launch(true);
  }
  function begin(questions,isRetry){
    batch=questions;index=0;score=0;mistakes=[];used=new Set();retry=isRetry;
    ask();
  }
  function ask(){
    destroy();
    const q=batch[index];
    const term=bank[q.id];
    const isMatch=q.format==='match', interactive=q.format==='interactive', written=q.format==='write';
    const truth=q.format==='truth';
    const clue=['choice','write','truth','interactive'].includes(q.format);
    const prompt=questionText(q,bank);
    const hasBank=enabled&&!isMatch;
    let answer, checked=false, compare;
    root.innerHTML=`<section class="practice-card panel">
      <div class="line status"><b>Question ${index+1} of ${batch.length}</b>
        <span>Score ${score}</span><button class="tool" id="options">${icon('settings')} Settings</button></div>
      <div class="meter"><div style="width:${100*index/batch.length}%"></div></div>
      <div class="small-label">${formats[q.format]}</div>
      <h2 tabindex="-1">${prompt}</h2>
      ${clue?`<p class="clue">${term.clue}</p>`:''}
      <div class="question-grid ${q.pins||q.format==='image'?'visual':''}">
        ${q.pins?'<div class="model"></div>':q.format==='image'?photo(q.id,'Identify this specimen'):''}
        <div class="response"><div class="answer-area"></div>
        ${hasBank?`<aside class="word-bank">
          <h3>Word bank</h3><p>${written?'Choose a word or type your own.':'Select a word to reveal its definition.'}</p>
          <div class="bank-options">${shuffled(q.words).map(id=>`<button data-hint="${id}">${bank[id].name}</button>`).join('')}</div>
          <p class="hint" role="status"></p>
          ${used.size?`<details><summary>Previously used (${used.size})</summary>${[...used].map(id=>`<s>${bank[id].name}</s>`).join(' ')}</details>`:''}
        </aside>`:''}</div>
      </div>
      <section class="explanation" aria-live="polite" hidden></section>
      <div class="bottom"><button class="btn primary check" disabled>Check answer</button></div>
      ${q.pins?motionGuide:''}
      <dialog class="panel end-round"><h3>Return to settings?</h3><p>This ends your current round without saving its score.</p>
        <form method="dialog"><button class="btn secondary">Keep studying</button><button class="btn primary" value="exit">End round</button></form>
      </dialog>
    </section>`;
    window.scrollTo(0,0);
    root.querySelector('h2').focus({preventScroll:true});
    const area=root.querySelector('.answer-area'), button=root.querySelector('.check');
    const dialog=root.querySelector('dialog');
    root.querySelector('#options').onclick=()=>dialog.showModal();
    dialog.onclose=()=>{ if(dialog.returnValue==='exit')settings(); };
    function set(value) {
      if(checked)return;
      answer=value;
      button.disabled=!value.trim();
      area.querySelectorAll('[data-answer]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.answer===answer)));
      if(interactive){
        model.select(value);
        area.querySelector('strong').textContent='Selected marker '+q.pins[value];
      }
      root.querySelectorAll('[data-hint]').forEach(b=>{
        if(!b.dataset.opened)b.classList.toggle('used',written?accepts(bank[b.dataset.hint],value):b.dataset.hint===value);
      });
    }
    if(q.pins)model=mountModel(root.querySelector('.model'),{
      type:q.type,pins:q.pins,locked:!interactive,onPick:set,
    });
    if(isMatch) {
      compare=matching(area,q.pairs,bank,enabled,ready=>button.disabled=!ready);
    }else if(interactive) {
      area.innerHTML='<p>Rotate or zoom in, then choose the matching letter on the model.</p><strong role="status">Choose a marker</strong>';
    }else if(written) {
      area.innerHTML='<input class="written" autocomplete="off" spellcheck="false" aria-label="Your answer" placeholder="Type the term…">';
      const input=area.querySelector('input');
      input.oninput=()=>set(input.value);
      input.onkeydown=e=>{if(e.key==='Enter'&&!button.disabled)button.click();};
    }else{
      const options=truth?['True','False']:q.words;
      area.innerHTML=`<div class="options ${truth?'binary':''}">${options.map((value,i)=>
        `<button aria-pressed="false" data-answer="${value}"><b>${'ABCD'[i]}</b>${truth?value:bank[value].name}</button>`).join('')}</div>`;
      area.querySelectorAll('button').forEach(b=>b.onclick=()=>set(b.dataset.answer));
    }
    root.querySelectorAll('[data-hint]').forEach(btn=>btn.onclick=()=>{
      const id=btn.dataset.hint;
      if(written){
        area.querySelector('input').value=bank[id].name;
        set(bank[id].name);
      }else{
        btn.dataset.opened='yes';
        btn.classList.add('used');
        used.add(id);
        root.querySelector('.hint').textContent=bank[id].clue;
      }
    });
    button.onclick=()=>{
      if(checked) {
        index++;
        if(index===batch.length)finish();
        else ask();
        return;
      }
      checked=true;
      const right=isMatch?compare():0;
      const expected=truth?(q.test===q.id?'True':'False'):q.id;
      const correct=isMatch?right===q.pairs.length:written?accepts(term,answer):answer===expected;
      if(correct)score++;
      else mistakes.push(q);
      if(isMatch)q.pairs.forEach(id=>used.add(id));
      else used.add(q.id);
      root.querySelectorAll('.response button,.response input,.pin').forEach(b=>{
        b.disabled=true;
        if(b.dataset.hint===q.id)b.classList.add('used');
        if(b.dataset.answer===expected)b.classList.add('right');
        else if(b.dataset.answer===answer)b.classList.add('wrong');
      });
      if(q.pins)model.reveal(q.id);
      const message=root.querySelector('.explanation');
      message.hidden=false;
      message.classList.add(correct?'right':'wrong');
      const title=isMatch?right+' out of '+q.pairs.length+' pairs correct':
        (correct?'Correct! ':'Answer · ')+(truth?expected+' · ':interactive?q.pins[q.id]+' · ':'')+term.name;
      message.innerHTML=`<div class="line"><strong>${title}</strong>${isMatch?'':speaker(q.id)}</div>
        <p>${isMatch?(correct?'You matched every definition.':'Check the corrected matches above.'):truth&&q.test!==q.id?bank[q.test].name+' — '+bank[q.test].clue+' '+term.detail:term.detail}</p>`;
      root.querySelector('.status span').textContent='Score '+score;
      root.querySelector('.meter div').style.width=100*(index+1)/batch.length+'%';
      button.textContent=index===batch.length-1?'See results':'Next question';
      button.focus();
      button.scrollIntoView({block:'nearest'});
    };
  }
  function finish(){
    destroy();
    const percentage=Math.round(100*score/batch.length);
    const stats=loadValue(scope+'-score',{best:0,completed:0});
    if(!retry)saveValue(scope+'-score',{last:percentage,best:Math.max(percentage,stats.best),completed:stats.completed+1});
    root.innerHTML=`<section class="panel practice-card results">
      <span class="small-label">${extra?'Optional challenge':'Cells'} · ${retry?'Review':'Results'}</span>
      <h2>${score} out of ${batch.length} correct</h2>
      <p>${mistakes.length?'Here are the answers to review.':'You got every question right!'}</p>
      <div class="result-actions">${mistakes.length?'<button class="btn primary retry">Retry missed questions</button>':''}
        <button class="btn secondary again">New quiz</button></div>
      ${mistakes.map(q=>`<div class="review-item"><strong>${questionText(q,bank)}</strong>
        ${(q.pairs||[q.id]).map(id=>`<p>${termsLabel(q,id)} · ${bank[id].clue}</p>`).join('')}</div>`).join('')}
    </section>`;
    root.querySelector('.again').onclick=settings;
    if(mistakes.length)root.querySelector('.retry').onclick=()=>begin(mistakes,true);
    window.scrollTo(0,0);
  }
  function termsLabel(q,id){
    const prefix=q.format==='truth'?(q.test===q.id?'True · ':'False · '):'';
    return prefix+bank[id].name;
  }
  if(current==='match') standalone();
  else settings();
  return destroy;
}
