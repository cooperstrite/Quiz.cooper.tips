export const ratings=['I know it',"I'm unsure","I'm guessing"];

// A rating belongs to the answer, never to its grade. Leave it blank until
// the student chooses one. The same control works in quizzes and lab tests.
export function confidencePicker(host,draft){
  host.innerHTML=`<div class="confidence-label">How sure are you? <span>Optional</span></div>
    <div class="segment" role="group" aria-label="Confidence rating">
      ${ratings.map((label,i)=>`<button type="button" data-confidence="${i}" aria-pressed="${draft.confidence===i}">${label}</button>`).join('')}
    </div>`;
  const buttons=host.querySelectorAll('button');
  buttons.forEach((btn,i)=>btn.onclick=()=>{
    draft.confidence=draft.confidence===i?null:i;
    buttons.forEach((b,n)=>b.setAttribute('aria-pressed',draft.confidence===n));
  });
  return ()=>buttons.forEach(btn=>btn.disabled=true);
}

export function confidenceTotals(answers){
  return ratings.map((label,i)=>{
    const group=answers.filter(item=>item.confidence===i);
    const correct=group.reduce((sum,item)=>sum+(item.credit??Number(item.correct)),0);
    return {label,total:group.length,correct,partial:group.some(item=>item.credit>0&&item.credit<1)};
  });
}

export function confidenceSummary(answers){
  const totals=confidenceTotals(answers);
  const count=totals.reduce((n,row)=>n+row.total,0);
  if(!count)return '';
  const [sure,unsure,guess]=totals;
  const tip=sure.correct<sure.total?'Look again at the questions you felt sure about but missed.':
    unsure.correct+guess.correct?'Try explaining the answers you got right while unsure or guessing.':
    'Use your ratings to decide what to practice next.';
  return `<section class="confidence-summary">
    <h3>Confidence check</h3><p>${tip}</p>
    <div>${totals.filter(row=>row.total).map(({label,correct,total,partial})=>{
      const score=partial?Math.round(100*correct/total)+'% credit':correct+' of '+total+' correct';
      return `<div><span>${label}</span><strong>${score}</strong></div>`;
    }).join('')}</div>
    ${count<answers.length?`<small>Based on ${count} of ${answers.length} questions you rated.</small>`:''}
  </section>`;
}
