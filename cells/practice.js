import { extension } from './extension.js';
import { terms, shuffled, accepts, gradeSpelling } from './terms.js';
import { available, formats, makeRound, personalizedRound, questionText, markQuestion, matchingSet, matchSize, optionText } from './questions.js';
import { recordTerm, explainMistake, typedChoice, readProgress, reviewIds } from './progress.js';
import { icon, speaker, loadValue, saveValue } from './widgets.js';
import { mountModel, motionGuide } from './model.js';
import { photo } from './photos.js';
import { confidencePicker, confidenceSummary } from './confidence.js';
import { expectedAnswer, gradeTestQuestion, reviewSheet, answerKey, writtenScore, retryQuestions } from './assessment.js';

const bankSwitch = enabled => `<div class="segment bank-switch" aria-label="Word bank settings">
  <button data-bank="yes" aria-pressed="${enabled}">Word bank</button>
  <button data-bank="no" aria-pressed="${!enabled}">No word bank</button></div>`;

function answerField(id){
  return `<input class="written" id="${id}" aria-describedby="${id}-feedback" maxlength="90"
    autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="Type the term…">
    <span class="spelling" id="${id}-feedback" role="status"></span>`;
}

function checkWritten(input,term,bank){
  const {correct,spelling}=gradeSpelling(term,input.value,bank);
  const feedback=input.nextElementSibling;
  input.readOnly=true;
  feedback.classList.add(correct?'right':'wrong');
  feedback.textContent=!correct?`Incorrect. The answer is ${term.name}.`:
    spelling?`Correct! The correct spelling is ${spelling}.`:`Correct! ${term.name}`;
  return correct;
}

function writtenMatches(container,pairs,bank,ready,draft){
  const ids=draft?.order||shuffled(pairs);
  container.innerHTML=`<p class="match-hint">${pairs.length===matchSize?'Each correct answer is worth 25% of this question. ':''}Small spelling mistakes still count as correct.</p>
    <div class="typed-matches">${ids.map((id,i)=>`<div class="typed-match">
      <label for="match-${i}"><b>${i+1}</b>${bank[id].clue}</label>
      <div>${answerField('match-'+i)}</div>
    </div>`).join('')}</div>`;
  const inputs=[...container.querySelectorAll('input')];
  inputs.forEach((input,i)=>{
    if(draft)input.value=draft.answers[ids[i]]||'';
    input.oninput=()=>{
      if(draft)draft.answers[ids[i]]=input.value;
      ready(inputs.every(field=>field.value.trim()));
    };
    input.onkeydown=e=>{
      if(e.key!=='Enter'||e.isComposing||input.readOnly)return;
      e.preventDefault();
      if(e.repeat)return;
      const next=inputs[i+1]||inputs.find(field=>!field.value.trim());
      if(next)next.focus();
      else container.closest('.practice-card').querySelector('.check').click();
    };
  });
  ready(inputs.every(field=>field.value.trim()));
  return ()=>{
    const missed=[];
    inputs.forEach((input,i)=>{
      const term=bank[ids[i]];
      const correct=checkWritten(input,term,bank);
      if(!correct)missed.push(term.id);
      const feedback=input.nextElementSibling;
      feedback.append(' · '+recordTerm(term,correct));
      if(!correct){
        const why=document.createElement('span');
        why.className='match-reason';
        why.textContent=explainMistake(term,typedChoice(input.value,bank));
        feedback.append(why);
      }
    });
    return writtenScore(pairs,missed);
  };
}

function matching(container, pairs, bank, enabled, ready) {
  if(!enabled)return writtenMatches(container,pairs,bank,ready);
  let chosen;
  const links = new Map();
  const number = id => pairs.indexOf(id)+1;
  container.innerHTML = `<p class="match-hint">Choose a word, then its definition. Click a pair again to undo it.</p>
    <div class="matching">
      <div class="match-terms"><h3>Word bank</h3>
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
      btn.classList.toggle('used',paired);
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
      answer.textContent=(correct?'✓ ':'Correct match · ')+bank[id].name+' · '+recordTerm(bank[id],correct);
      btn.querySelector('span').prepend(answer);
      if(!correct){
        const why=document.createElement('span');
        why.className='match-reason';
        const other=bank[links.get(id)];
        why.textContent=explainMistake(bank[id],other);
        btn.querySelector('span').append(why);
      }
    });
    return {correct:right===pairs.length,credit:Number(right===pairs.length),label:right+' of '+pairs.length+' correct'};
  };
}

export function open(root, {current,extra,review,type,id}) {
  const bank=extra?extension:terms;
  const modes=available(extra);
  const scope=extra?'optional':'regular';
  const previous=loadValue(scope+'-options',{});
  let enabled=previous.enabled!==false;
  let count=previous.count||10;
  let selected=modes.filter(id=>previous.selected?.includes(id));
  if(!selected.length)selected=[...modes];
  let model, batch, index, score, mistakes, used, retry;
  let testing=current==='quiz'&&(extra?id:type)==='test';
  let drafts,results,editing;
  const quizHash=extra?'#challenge/quiz':'#quiz';
  const destroy = ()=>{model?.destroy(); model=null;};
  function bindMode(onChange) {
    const buttons=root.querySelectorAll('[data-bank]');
    buttons.forEach(button=>button.onclick=()=>{
      if(enabled===(button.dataset.bank==='yes'))return;
      buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
      enabled=button.dataset.bank==='yes';
      save();
      onChange?.();
    });
  }
  const save=()=>saveValue(scope+'-options',{enabled,selected,count});
  function standalone(missed){
    const pairs=missed||matchingSet(extra);
    root.innerHTML=`<section class="panel practice-card">
      <div class="line match-head"><h2>Match the words</h2>${missed?'':bankSwitch(enabled)}</div>
      <div class="board"></div>
      <div class="confidence"></div>
      <div class="line bottom"><p role="status"></p><button class="btn secondary retry" hidden>Retry missed answers</button><button class="btn primary check">Check matches</button></div>
    </section>`;
    const button=root.querySelector('.check');
    // Detach the other mode's board so switching keeps unfinished answers
    // without leaving a word list on the typing screen.
    const boards=new Map();
    let checked=false;
    let lockRating;
    function showMode(){
      if(checked)return standalone();
      if(!boards.has(enabled)){
        const board={element:document.createElement('div')};
        board.evaluate=matching(board.element,pairs,bank,enabled,ready=>{
          board.ready=ready;
          button.disabled=!ready;
        });
        boards.set(enabled,board);
      }
      const board=boards.get(enabled);
      root.querySelector('.board').replaceChildren(board.element);
      button.disabled=!board.ready;
      button.textContent=enabled?'Check matches':'Check answers';
      lockRating=confidencePicker(root.querySelector('.confidence'),{});
      root.querySelector('h2').textContent=missed?'Review missed answers':enabled?'Match the words':'Name the term';
    }
    bindMode(showMode);
    showMode();
    button.onclick=()=>{
      checked=true;
      lockRating();
      const result=boards.get(enabled).evaluate();
      root.querySelector('.bottom [role=status]').textContent=result.label;
      if(result.missed?.length){
        const retryButton=root.querySelector('.retry');
        retryButton.hidden=false;
        retryButton.onclick=()=>{standalone(result.missed);window.scrollTo(0,0);};
      }
      button.textContent='Next set';
      button.onclick=()=>{standalone();window.scrollTo(0,0);};
    };
  }
  function settings() {
    destroy();
    if(review){
      review=null;
      history.replaceState(null,'',quizHash);
    }
    const best=loadValue(scope+(testing?'-test-score':'-score'),null);
    root.innerHTML=`<section class="panel practice-card settings">
      <div class="line"><h2>${extra?'Challenge quiz':testing?'Cells test':'Cells practice quiz'}</h2>
        ${best?`<span class="last">Last ${best.last}% · Best ${best.best}%</span>`:''}</div>
      <div class="segment quiz-mode" role="group" aria-label="Quiz mode">
        <button data-quiz-mode="practice" aria-pressed="${!testing}">Practice</button>
        <button data-quiz-mode="test" aria-pressed="${testing}">Teacher-style test</button>
      </div>
      ${testing?`<p class="test-intro">Work without hints or a word bank. You can change your answers before you submit. Scores and explanations appear at the end.</p>`:
        `<div class="setting-row"><div><h3>Answer mode</h3><p>Use words for hints or fill in an answer. Used words are crossed off.</p></div>${bankSwitch(enabled)}</div>`}
      <div class="setting-row"><label for="amount">Questions</label>
        <select id="amount">${[5,10,15,20,25,30,...(extra?[]:[40])].map(n=>`<option ${count===n?'selected':''}>${n}</option>`).join('')}</select>
      </div>
      <fieldset><legend>Question types</legend>
        <div class="format-list">${modes.map(id=>`<label><input type="checkbox" value="${id}" ${selected.includes(id)?'checked':''}>${formats[id]}</label>`).join('')}</div>
      </fieldset>
      <div class="line bottom"><p role="status"></p>
        <button class="btn primary start">${testing?'Start test':'Start quiz'} ${icon('next')}</button></div>
      ${extra?'':`<div class="class-review line"><div><h3>Class review</h3><p>40 questions based on your practice sheet, including 16 cell labels. Uses the mode above.</p></div>
        <button class="btn secondary">${testing?'Start class test':'Start class review'}</button></div>`}
    </section>`;
    bindMode();
    root.querySelectorAll('[data-quiz-mode]').forEach(btn=>btn.onclick=()=>{
      const next=btn.dataset.quizMode==='test';
      if(testing===next)return;
      testing=next;
      history.replaceState(null,'',quizHash+(testing?'/test':''));
      settings();
      root.querySelector('[data-quiz-mode][aria-pressed=true]').focus({preventScroll:true});
    });
    const start=root.querySelector('.start');
    function config(){
      selected=Array.from(root.querySelectorAll('input:checked'),el=>el.value);
      count=Number(root.querySelector('#amount').value);
      start.disabled=!selected.length;
      root.querySelector('[role=status]').textContent=!selected.length?'Select at least one question type.':
        count<selected.length?'This round uses a random selection of the checked types.':'';
    }
    root.querySelector('.settings').onchange=()=>{config();save();};
    config();
    function launch(review) {
      config();save();
      begin(makeRound({extra,selected,count,review}),false,!review);
    }
    start.onclick=()=>launch(false);
    if(!extra)root.querySelector('.class-review button').onclick=()=>launch(true);
  }
  function begin(questions,isRetry,track=false){
    batch=questions;index=0;score=0;mistakes=[];used=new Set();retry=isRetry;
    results=[];
    editing=false;
    drafts=questions.map(q=>({track,...(q.pairs?{order:shuffled(q.pairs),answers:{}}:{})}));
    ask();
  }
  function reviewTest(){
    destroy();
    reviewSheet(root,batch,drafts,i=>{
      index=i;
      editing=true;
      ask();
    },()=>{
      results=batch.map((q,i)=>gradeTestQuestion(q,drafts[i],bank));
      results.forEach((result,i)=>{
        score+=result.credit;
        mistakes.push(...retryQuestions(batch[i],result));
        for(const item of result.items)recordTerm(item.term,item.correct);
      });
      finish();
    });
  }
  function ask(){
    destroy();
    const q=batch[index];
    const term=bank[q.id];
    const isMatch=q.format==='match', interactive=q.format==='interactive', written=q.format==='write';
    const truth=q.format==='truth';
    const clue=['choice','write','truth','interactive'].includes(q.format);
    const draft=drafts[index];
    if(draft.track){markQuestion(q,extra);draft.track=false;}
    const prompt=isMatch&&(testing||!enabled)?'Name the term for each definition.':questionText(q,bank);
    const hasBank=enabled&&!isMatch&&!testing&&!q.fromMatch;
    let answer, checked=false, compare;
    root.innerHTML=`<section class="practice-card panel ${testing?'taking-test':''}">
      <div class="line status"><b>Question ${index+1} of ${batch.length}</b>
        ${testing?'':`<span>Score ${score}</span>`}<button class="tool" id="options">${testing?'Exit test':icon('settings')+' Settings'}</button></div>
      <div class="meter"><div style="width:${100*index/batch.length}%"></div></div>
      <div class="small-label">${testing?'Teacher-style test · ':review?'Personalized review · ':''}${formats[q.format]}</div>
      <h2 tabindex="-1">${prompt}</h2>
      ${clue?`<p class="clue">${q.clue??term.clue}</p>`:''}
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
      <div class="confidence"></div>
      ${testing?'':'<section class="explanation" aria-live="polite" hidden></section>'}
      <div class="bottom">
        ${testing&&!editing&&index>0?'<button class="btn secondary previous">Previous</button>':''}
        <button class="btn primary check" disabled>${testing?(editing||index===batch.length-1?'Review answers':'Next question'):'Check answer'}</button></div>
      ${q.pins?motionGuide:''}
      <dialog class="panel end-round"><h3>Return to settings?</h3><p>This ends your current round without saving its score.</p>
        <form method="dialog"><button class="btn secondary">${testing?'Continue test':'Keep studying'}</button><button class="btn primary" value="exit">${testing?'Discard test':'End round'}</button></form>
      </dialog>
    </section>`;
    window.scrollTo(0,0);
    root.querySelector('h2').focus({preventScroll:true});
    const area=root.querySelector('.answer-area'), button=root.querySelector('.check');
    const lockRating=confidencePicker(root.querySelector('.confidence'),draft);
    const previousButton=root.querySelector('.previous');
    if(previousButton)previousButton.onclick=()=>{index--;ask();};
    const dialog=root.querySelector('dialog');
    root.querySelector('#options').onclick=()=>dialog.showModal();
    dialog.onclose=()=>{ if(dialog.returnValue==='exit')settings(); };
    function set(value) {
      if(checked)return;
      answer=value;
      draft.answer=value;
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
    if(isMatch&&testing){
      writtenMatches(area,q.pairs,bank,ready=>button.disabled=!ready,draft);
    }else if(isMatch) {
      compare=matching(area,q.pairs,bank,enabled,ready=>button.disabled=!ready);
    }else if(interactive) {
      area.innerHTML='<p>Rotate or zoom in, then choose the matching letter on the model.</p><strong role="status">Choose a marker</strong>';
    }else if(written) {
      area.innerHTML='<label for="quiz-answer" class="answer-label">Your answer</label>'+answerField('quiz-answer');
      const input=area.querySelector('input');
      input.oninput=()=>set(input.value);
      input.onkeydown=e=>{
        if(e.key!=='Enter'||e.isComposing)return;
        // Grading moves focus to Next. Don't activate it with the same Enter.
        e.preventDefault();
        if(!e.repeat&&!button.disabled)button.click();
      };
    }else{
      const options=truth?['True','False']:q.words;
      area.innerHTML=`<div class="options ${truth?'binary':''}">${options.map((value,i)=>
        `<button aria-pressed="false" data-answer="${value}"><b>${'ABCD'[i]}</b>${truth?value:optionText(q,value,bank)}</button>`).join('')}</div>`;
      area.querySelectorAll('button').forEach(b=>b.onclick=()=>set(b.dataset.answer));
    }
    if(testing&&draft.answer!==undefined){
      if(written)area.querySelector('input').value=draft.answer;
      set(draft.answer);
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
    button.onkeydown=e=>{if(e.key==='Enter'&&e.repeat)e.preventDefault();};
    button.onclick=()=>{
      if(testing){
        if(index===batch.length-1||editing)reviewTest();
        else {index++;ask();}
        return;
      }
      if(checked) {
        index++;
        if(index===batch.length)finish();
        else ask();
        return;
      }
      checked=true;
      lockRating();
      const expected=expectedAnswer(q);
      const result=isMatch?compare():{correct:written?checkWritten(area.querySelector('input'),term,bank):answer===expected};
      const {correct,credit=Number(correct)}=result;
      results.push({correct,credit,confidence:draft.confidence});
      score+=credit;
      mistakes.push(...retryQuestions(q,result));
      if(isMatch)q.pairs.forEach(id=>used.add(id));
      else used.add(q.id);
      root.querySelectorAll('.response button,.pin').forEach(b=>{
        b.disabled=true;
        if(b.dataset.hint===q.id)b.classList.add('used');
        if(b.dataset.answer===expected)b.classList.add('right');
        else if(b.dataset.answer===answer)b.classList.add('wrong');
      });
      if(q.pins)model.reveal(q.id);
      const message=root.querySelector('.explanation');
      message.hidden=false;
      message.classList.add(correct?'right':credit?'partial':'wrong');
      const title=isMatch?result.label:written?term.name:
        (correct?'Correct! ':'Answer · ')+(truth?expected+' · ':interactive?q.pins[q.id]+' · ':'')+term.name;
      const state=isMatch?'':recordTerm(term,correct);
      const chosen=truth?bank[q.test]:written?typedChoice(answer,bank):bank[answer];
      const detail=isMatch?(correct?'You matched every definition.':'Review the explanations under each missed definition.'):
        !correct?explainMistake(term,chosen):truth&&q.test!==q.id?bank[q.test].name+' — '+bank[q.test].clue+' '+term.detail:term.detail;
      message.innerHTML=`<div class="line"><strong>${title}</strong>${isMatch?'':speaker(q.id)}</div>
        ${!correct&&!isMatch?'<strong class="why-heading">Why this answer fits</strong>':''}
        <p>${detail}</p>${state?`<div class="term-state">${state} · ${term.name}</div>`:''}`;
      root.querySelector('.status span').textContent='Score '+score;
      root.querySelector('.meter div').style.width=100*(index+1)/batch.length+'%';
      button.textContent=index===batch.length-1?'See results':'Next question';
      button.focus({preventScroll:true});
      (written?area:button).scrollIntoView({block:'nearest'});
    };
  }
  function finish(){
    destroy();
    const percentage=Math.round(100*score/batch.length);
    const scoreKey=scope+(testing?'-test-score':'-score');
    const stats=loadValue(scoreKey,{best:0,completed:0});
    if(!retry&&!review)saveValue(scoreKey,{last:percentage,best:Math.max(percentage,stats.best),completed:stats.completed+1});
    root.innerHTML=`<section class="panel practice-card results">
      <span class="small-label">${extra?'Optional challenge':'Cells'} · ${testing?'Teacher-style test results':review?'Personalized review':retry?'Review':'Results'}</span>
      <h2>${percentage}% · ${score} of ${batch.length} ${batch.length===1?'point':'points'}</h2>
      <p>${mistakes.length?'Here are the answers to review.':'You got every question right!'}</p>
      ${confidenceSummary(results)}
      <div class="result-actions">${mistakes.length?'<button class="btn primary retry">Retry missed questions</button>':''}
        <button class="btn secondary again">${testing?'New test':'New quiz'}</button><button class="text-link" data-progress>View my progress →</button></div>
      ${testing?answerKey(batch,results,bank):mistakes.map(q=>`<div class="review-item"><strong>${questionText(q,bank)}</strong>
        ${(q.pairs||[q.id]).map(id=>`<p>${termsLabel(q,id)} · ${q.clue??bank[id].clue}</p>`).join('')}</div>`).join('')}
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
  else if(review){
    const progress=readProgress(extra);
    begin(personalizedRound(review===true?reviewIds(progress,extra):review,extra,progress),false);
  }
  else settings();
  return destroy;
}
