import { byNumber, lists } from './elements.js';
import { answerModes, savedMode, answerText, types, prompts, grade, explain, makeRound, markQuestion,
  record, finishRound, read, save, validRound, storageAvailable } from './study.js';
import { bindTable, periodicTable, icon, speaker } from './table.js';
import { stopSpeech } from '../pronunciation.js';

const plural = n => n===1 ? 'question' : 'questions';
const meter = (value,max) => `<div class="meter" role="progressbar" aria-label="Questions answered" aria-valuenow="${value}" aria-valuemin="0" aria-valuemax="${max}"><span style="width:${value*100/max}%"></span></div>`;

export function practice(root, scope, listPicker, dialog, review) {
  let round;
  const previous = read('options',{});
  const formats = new Set(Object.keys(types).filter(t => !Array.isArray(previous.formats) || previous.formats.includes(t)));
  if (!formats.size) formats.add('name');
  let mode = savedMode(previous) || 'choice', length = 'full';

  function settings() {
    stopSpeech();
    const paused = read('round');
    const count = lists[scope].length;
    root.innerHTML = `<section class="panel activity-panel settings">
      <h2>Practice quiz</h2>
      ${validRound(paused)?`<div class="resume line">
        <div><h3>List ${paused.scope} · ${paused.review?'Review':'Quiz'} in progress</h3>
          <p>${paused.answers.length} of ${paused.questions.length} answered</p></div>
        <button class="action continue">Resume ${icon('arrow')}</button></div>`:''}
      <div class="picker"></div>
      <div class="setting line"><label for="length">Questions</label>
        <select class="subtle" id="length">
          <option value="full">Full list · ${count}</option>
          ${[5,10,20,40].filter(n=>n<count).map(n=>`<option value="${n}">${n} questions</option>`).join('')}
        </select>
      </div>
      <div class="setting mode-row">
        <div class="line">
          <h3>Answer mode</h3>
          <div class="sets compact" role="group" aria-label="Answer mode" aria-describedby="mode-note">
            ${Object.entries(answerModes).map(([id,label]) => `<button data-mode="${id}">${label}</button>`).join('')}
          </div>
        </div>
        <p class="caption" id="mode-note" aria-live="polite"></p>
      </div>
      <details class="formats"><summary>Question types <span></span></summary>
        <div>${Object.keys(types).map(key => `<label><input type="checkbox" value="${key}" ${formats.has(key)?'checked':''}>${types[key]}</label>`).join('')}</div>
        <p class="caption">Table questions always use the interactive table.</p>
      </details>
      <div class="line setup-footer"><p role="status"></p><button class="action start">Start quiz ${icon('arrow')}</button></div>
    </section>`;
    listPicker(root.querySelector('.picker'),scope,key=>{ scope = key; length = 'full'; settings(); });
    const button = root.querySelector('.start');
    const lengthMenu = root.querySelector('#length');
    lengthMenu.value = length;
    const total = () => length==='full' ? count : Number(length);
    function update() {
      const onlyTable = formats.size===1 && formats.has('locate');
      root.querySelector('.mode-row .line').hidden = onlyTable;
      root.querySelectorAll('[data-mode]').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === mode));
      const names = formats.has('name') || formats.has('clue');
      const typingTip = names ? 'Small spelling mistakes in element names still earn full credit.' :
        'Enter symbols and atomic numbers exactly.';
      root.querySelector('#mode-note').textContent = onlyTable ? 'You’ll select each answer on the periodic table.' :
        mode === 'choice' ? 'Choose one of four answers.' :
        mode === 'mixed' ? 'Alternate between choosing and typing. ' + typingTip : typingTip;
      root.querySelector('.formats summary span').textContent = formats.size===Object.keys(types).length ?
        'All 5 types' : formats.size+' selected';
      button.disabled = !formats.size;
      root.querySelector('[role=status]').textContent = !formats.size ? 'Choose at least one question type.' :
        `${total()} questions · ${length==='full'?'One for each element':'No repeated elements'}.`;
      if (formats.size) save('options',{mode,formats:[...formats]});
    }
    lengthMenu.onchange = () => { length = lengthMenu.value; update(); };
    root.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{ mode = b.dataset.mode; update(); });
    root.querySelectorAll('.formats input').forEach(box=>box.onchange=()=>{
      if (box.checked) formats.add(box.value);
      else formats.delete(box.value);
      update();
    });
    if (validRound(paused)) {
      root.querySelector('.continue').onclick = () => { round = paused; scope = round.scope; save('list',scope); ask(); };
    }
    button.onclick = () => {
      if (!validRound(paused)) return start(total());
      dialog('Replace the unfinished quiz?',`<p>You can resume your quiz on List ${paused.scope} or start a new one. Starting over keeps your element progress.</p>
        <div class="line actions"><button class="subtle resume-old">Resume</button>
        <button class="action replace">Start new quiz</button></div>`);
      const sheet = document.getElementById('sheet');
      sheet.querySelector('.resume-old').onclick = () => { sheet.close(); root.querySelector('.continue').click(); };
      sheet.querySelector('.replace').onclick = () => { sheet.close(); start(total()); };
    };
    update();
  }

  function start(count, ids) {
    round = makeRound({scope,count,formats:[...formats],mode,review:ids});
    ask();
  }

  function ask() {
    markQuestion(round);
    save('round',round);
    const { questions, position, answers } = round;
    const q = questions[position], e = byNumber(q.number);
    const locate = q.format==='locate';
    const typed = !locate && !q.choices.length;
    const old = answers[position];
    stopSpeech();
    root.innerHTML = `<section class="panel activity-panel question ${locate?'find':''}">
      <div class="line quiz-top"><span>List ${scope} · ${round.review?'Review':'Question'} ${position+1} of ${questions.length}</span>
        <button class="subtle leave">${storageAvailable?'Save & exit':'Exit'}</button></div>
      ${meter(answers.length,questions.length)}
      <h2 tabindex="-1">${prompts[q.format](e)}</h2>
      ${q.format==='name'?`<div class="symbol-prompt">${e.symbol}</div>`:''}
      ${q.format==='clue'?`<p class="quiz-clue">${e.clue}</p>`:''}
      ${locate ? `<p class="caption locate-note">Select the symbol, then check your answer. <span>Swipe to see more groups.</span></p>
          ${periodicTable({allowed:new Set(lists[scope]),quiz:true})}` :
        typed?`<label class="typed"><span>${q.format==='symbol'?'Use a capital first letter and lowercase second letter, if any.':q.format==='number'?'Enter the number of protons.':'Type the element name.'}</span>
          <input id="entry" type="text" maxlength="40" spellcheck="false" autocomplete="off" autocorrect="off" autocapitalize="off" ${q.format==='number'?'inputmode="numeric"':''} placeholder="Your answer"></label>` :
        `<div class="options">${q.choices.map((n,i)=>`<button data-option="${n}" aria-pressed="false">
            <span>${'ABCD'[i]}</span>${answerText(q.format,byNumber(n))}</button>`).join('')}</div>`}
      <div class="feedback" role="status" hidden></div>
      <div class="line question-footer">
        ${locate?'<strong class="selected-label" aria-live="polite">Choose a symbol</strong>':'<span></span>'}
        <button class="action check" disabled>Check answer</button>
      </div>
    </section>`;
    const check = root.querySelector('.check');
    const feedback = root.querySelector('.feedback');
    const entry = root.querySelector('#entry');
    const buttons = [...root.querySelectorAll(locate?'.tile:not(:disabled)':'[data-option]')];
    const elementOf = button => byNumber(+(button.dataset.option||button.dataset.z));
    let value = '';
    function choose(text) {
      value = text;
      check.disabled = !text.trim();
      for (const btn of buttons) {
        const selected = answerText(q.format,elementOf(btn))===text;
        btn.classList.toggle('chosen',selected);
        btn.setAttribute('aria-pressed',selected);
      }
      if (locate) root.querySelector('.selected-label').textContent = 'Selected · '+text;
    }
    if (entry) {
      entry.oninput = () => choose(entry.value);
      entry.onkeydown = event => {
        if (event.key==='Enter' && !event.repeat && !event.isComposing) {
          event.preventDefault();
          check.click();
        }
      };
    } else if (locate) bindTable(root,el=>choose(el.symbol));
    else buttons.forEach(btn=>btn.onclick=()=>choose(answerText(q.format,elementOf(btn))));

    function feedbackFor(answer) {
      const key = answerText(q.format,e);
      check.disabled = false;
      if (typed) {
        entry.value = answer.text;
        entry.readOnly = true;
      } else {
        choose(answer.text);
        buttons.forEach(b=>{
          const label = answerText(q.format,elementOf(b));
          b.disabled = true;
          b.classList.add('submitted');
          if (label===key) b.classList.add('correct');
          else if (label===answer.text) b.classList.add('wrong');
        });
      }
      const title = !answer.correct ? `Incorrect. The answer is ${key}.` :
        answer.typo ? `Correct! The correct spelling is ${e.name}.` : 'Correct!';
      feedback.hidden = false;
      feedback.classList.add(answer.correct?'yes':'no');
      feedback.innerHTML = `<div class="line"><strong>${title}</strong>
        ${speaker(e)}</div>
        <div class="caption" id="voice-notice" role="status" hidden></div>
        <p></p><b></b>`;
      feedback.querySelector('p').textContent = explain(q,answer);
      feedback.querySelector('b').textContent = ['Keep practicing','One more correct to master','Mastered'][answer.streak];
      root.querySelector('.meter').outerHTML = meter(answers.length,questions.length);
      check.innerHTML = (answers.length===questions.length?'See results':'Next question')+' '+icon('arrow');
      check.onclick = () => {
        if (answers.length===questions.length) results();
        else { round.position++; ask(); }
      };
      check.focus({preventScroll:true});
      check.scrollIntoView({block:'nearest'});
    }
    check.onclick = () => {
      const answer = grade(q,value);
      answer.streak = record(scope,q.number,answer.correct);
      answers.push(answer);
      save('round',round);
      feedbackFor(answer);
    };
    root.querySelector('.leave').onclick = () => { settings(); window.scrollTo(0,0); };
    window.scrollTo(0,0);
    root.querySelector('h2').focus({preventScroll:true});
    if (old) feedbackFor(old);
  }

  function results() {
    stopSpeech();
    const {right,percent} = finishRound(round);
    const missed = round.questions.filter((_,i)=>!round.answers[i].correct);
    root.innerHTML = `<section class="panel activity-panel results">
      <div class="score-ring" style="--score:${percent}%"><span>${percent}%</span></div>
      <h2>${right} of ${round.questions.length} correct</h2>
      <p>List ${scope} · ${round.review?'Review complete. Your original score is unchanged.':'Quiz complete.'}</p>
      <div class="line result-actions">
        ${missed.length?' <button class="action retry">Retry missed '+plural(missed.length)+'</button>':''}
        <button class="${missed.length?'subtle':'action'} new-quiz">New quiz</button>
        <button class="text-btn" id="check-progress">My progress</button>
      </div>
      ${missed.length?`<h3>Review your answers</h3>
        ${round.questions.map((q,i)=>{
          const a = round.answers[i], e = byNumber(q.number);
          if (a.correct) return '';
          return `<article class="correction">
            <a class="tag ${e.family}" href="#table/${e.number}" aria-label="Explore ${e.name}">${e.symbol}</a>
            <div><strong>${e.name} · ${e.number}</strong><p data-answer-index="${i}"></p><p>${e.clue}</p></div></article>`;
        }).join('')}`:'<p>Every answer was correct.</p>'}
    </section>`;
    root.querySelectorAll('[data-answer-index]').forEach(p=>{
      const i = +p.dataset.answerIndex, q = round.questions[i];
      p.textContent = 'Your answer · '+round.answers[i].text+'   /   Correct · '+answerText(q.format,byNumber(q.number));
    });
    root.querySelector('.new-quiz').onclick = settings;
    root.querySelector('#check-progress').onclick = () => document.getElementById('progress-button').click();
    if (missed.length) root.querySelector('.retry').onclick = () => {
      // Preserve the exact prompt and input mode for each missed element.
      round = { ...round, questions:missed, position:0, answers:[], review:true };
      ask();
    };
    window.scrollTo(0,0);
  }

  if (review) start(review.length,review);
  else settings();
}
