import { gradeSpelling } from './terms.js';
import { questionText, formats, optionText } from './questions.js';
import { explainMistake, typedChoice } from './progress.js';
import { ratings } from './confidence.js';
import { photo } from './photos.js';
import { points } from './diagrams/points.js';

export function expectedAnswer(q){
  return q.format==='truth'?(q.test===q.id?'True':'False'):q.id;
}

// A group is worth one point split evenly among its answers.
export function writtenScore(pairs,missed){
  const right=pairs.length-missed.length;
  const credit=right/pairs.length;
  return {missed,credit,correct:!missed.length,
    label:`${right} of ${pairs.length} correct · ${Math.round(credit*100)}%`};
}

export function retryQuestions(q,result){
  if(result.correct)return [];
  if(result.missed)return result.missed.map(id=>({format:'write',id,fromMatch:true}));
  return [q];
}

// A test collects editable drafts. None of these checks run until submission.
// Matching has one point per question and separate mastery for each term.
export function gradeTestQuestion(q,draft,bank){
  const match=q.format==='match';
  const written=match||q.format==='write';
  const truth=q.format==='truth';
  const marker=q.format==='interactive';
  const items=(match?draft.order:[q.id]).map(id=>{
    const term=bank[id];
    const value=match?draft.answers[id]:draft.answer;
    const expected=expectedAnswer(q);
    const {correct,spelling}=written?gradeSpelling(term,value,bank):{correct:value===expected};
    const chosen=truth?bank[q.test]:written?typedChoice(value,bank):bank[value];
    function describe(key){
      const name=bank[key].name;
      if(marker)return q.pins[key]+' · '+name;
      return q.job?optionText(q,key,bank)+' · '+name:name;
    }
    return {
      term,correct,spelling,
      answer:written||truth?value:describe(value),
      solution:truth?`${expected} · ${term.name}`:describe(id),
      explanation:correct?term.detail:explainMistake(term,chosen),
    };
  });
  const result=match?writtenScore(q.pairs,items.filter(item=>!item.correct).map(item=>item.term.id)):
    {correct:items[0].correct,credit:Number(items[0].correct)};
  return {items,...result,confidence:draft.confidence};
}

export function reviewSheet(root,batch,drafts,edit,submit){
  root.innerHTML=`<section class="practice-card panel submission">
    <div class="small-label">Teacher-style test</div><h2 tabindex="-1">Review your answers</h2>
    <p>You’ve answered all ${batch.length} questions. Select a number to check or change your answer. Submit when you’re ready for your score.</p>
    <div class="sheet-grid">${batch.map((q,i)=>`<button type="button" class="sheet-link" aria-label="Review question ${i+1}, ${formats[q.format]}">
      <b>${i+1}</b><span>${formats[q.format]}<small>${ratings[drafts[i].confidence]||'Answered'}</small></span></button>`).join('')}</div>
    <div class="line"><button class="btn secondary previous">Back</button><button class="btn primary submit-test">Submit test</button></div>
  </section>`;
  root.querySelectorAll('.sheet-link').forEach((button,i)=>button.onclick=()=>edit(i));
  root.querySelector('.previous').onclick=()=>edit(batch.length-1);
  root.querySelector('.submit-test').onclick=event=>{
    event.currentTarget.disabled=true;
    submit();
  };
  window.scrollTo(0,0);
  root.querySelector('h2').focus({preventScroll:true});
}

// Use the existing reference plates, so even a 40-question review only
// needs a few images and never creates multiple live WebGL scenes.
function reviewVisual(q,bank){
  const name=bank[q.id]?.name;
  if(q.format==='image')return photo(q.id,name);
  if(!q.pins)return '';
  const plate=points.nucleus[q.id]?'nucleus':q.type;
  const [x,y]=points[plate][q.id];
  const marker=q.pins[q.id];
  const src=new URL('./diagrams/'+plate+'.webp',import.meta.url);
  return `<div class="key-plate ${plate}">
    <img loading="lazy" src="${src}" alt="${name} at marker ${marker} in the ${plate==='nucleus'?'nucleus':plate+' cell'}">
    <span aria-hidden="true" style="left:${x}%;top:${y}%">${marker}</span>
  </div>`;
}

export function answerKey(batch,results,bank){
  return `<section class="test-key"><h3>Answer review</h3>
    ${batch.map((q,i)=>{
      const {items,correct,confidence,label,credit}=results[i];
      const status=correct?'answered-right':credit?'partial':'answered-wrong';
      const format=q.format;
      const showClue=['choice','write','interactive','truth'].includes(format);
      return `<details ${correct?'':'open'}>
        <summary><span>${i+1}. ${formats[format]}</span><b class="${status}">${label||(correct?'Correct':'Incorrect')}</b></summary>
        <div class="key-content">${reviewVisual(q,bank)}<div><strong>${format==='match'?'Name the term for each definition.':questionText(q,bank)}</strong>
        ${showClue?`<p>${q.clue??bank[q.id].clue}</p>`:''}
        ${ratings[confidence]?`<p class="rated">Confidence · ${ratings[confidence]}</p>`:''}
        ${items.filter(item=>correct||!item.correct).map(item=>`<div class="key-part">
          ${format==='match'?`<strong>${item.term.clue}</strong>`:''}
          <p>Your answer · <span>${escapeText(item.answer)}</span></p>
          <p class="solution">${item.correct?'Correct':'Correct answer'} · ${item.solution}</p>
          ${item.correct&&item.spelling?`<p>Correct spelling · ${item.spelling}</p>`:''}
          <p>${item.explanation}</p>
        </div>`).join('')}</div></div>
      </details>`;
    }).join('')}</section>`;
}

// Only the free-text response can contain user-supplied markup.
function escapeText(text){
  return text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
}
