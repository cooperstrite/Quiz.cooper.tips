import { keyTerms, terms, shuffled, accepts } from './terms.js';
import { extension } from './extension.js';
import { icon } from './widgets.js';

const scope=extra=>extra?'optional':'regular';
const memory=new Map();
const statusNames=['Keep practicing','One more to master','Mastered'];
const category=record=>record?Math.min(2,record.streak):3;
export const termStatus=record=>statusNames[category(record)]||'Not tried';

// Store only counts for this browser. A wrong answer restarts this term's
// streak, even after mastery. Other terms and quiz scores are independent.
export function advance(previous,correct){
  return {
    streak:correct?Math.min(2,(previous?.streak||0)+1):0,
    attempts:(previous?.attempts||0)+1,
    misses:(previous?.misses||0)+Number(!correct),
  };
}

export function readProgress(extra=false){
  const key='cells-'+scope(extra)+'-terms';
  if(memory.has(key))return memory.get(key);
  try {
    const stored=JSON.parse(localStorage.getItem(key)||'{}');
    return Object.fromEntries(Object.entries(stored).filter(([id,row])=>
      Object.hasOwn(extra?extension:terms,id)&&Number.isInteger(row?.attempts)&&
      Number.isInteger(row.misses)&&[0,1,2].includes(row.streak)));
  } catch {return {};}
}

export function recordTerm(term,correct){
  const key='cells-'+scope(term.extra)+'-terms';
  const progress=readProgress(term.extra);
  const record=progress[term.id]=advance(progress[term.id],correct);
  try {
    localStorage.setItem(key,JSON.stringify(progress));
    memory.delete(key);
  } catch {memory.set(key,progress);}
  return termStatus(record);
}

export function progressGroups(progress,extra=false){
  const pool=extra?Object.keys(extension):keyTerms;
  const groups=[[],[],[],[]];
  for(const id of pool)groups[category(progress[id])].push(id);
  return groups;
}

// Fill short rounds with terms that need another attempt. Start with new
// terms only when the student has caught up or hasn't practiced yet.
export function reviewIds(progress,extra=false){
  const [missed,learning,mastered,newTerms]=progressGroups(progress,extra);
  if(!extra)for(const id of Object.keys(progress)){
    if(keyTerms.includes(id)||!Object.hasOwn(terms,id))continue;
    if(progress[id].streak===0)missed.push(id);
    if(progress[id].streak===1)learning.push(id);
  }
  const focus=shuffled(missed).sort((a,b)=>progress[b].misses-progress[a].misses)
    .concat(shuffled(learning));
  return (focus.length?focus:shuffled(newTerms.length?newTerms:mastered)).slice(0,5);
}

export function typedChoice(value,bank){
  return Object.values(bank).find(term=>accepts(term,value.trim().replace(/^(the|a|an)\s+/i,'')));
}

const remember={
  membrane:'Look for the boundary that regulates what passes into and out of a cell. A plant has this layer just inside its wall.',
  wall:'Look for stiff support on the outside of a plant cell. The membrane underneath controls what gets through.',
  nucleus:'The whole nucleus stores most of the cell’s DNA. Its instructions help direct the cell’s activities.',
  nucleolus:'The little dense spot inside the nucleus assembles parts of ribosomes. Think of what it builds.',
  nucleoplasm:'The prefix “nucleo” points inside the nucleus. This fluid surrounds the chromosomes.',
  envelope:'This double membrane surrounds the nucleus. Pores let messages leave for the ribosomes.',
  chromosomes:'Before copying, each chromosome contains one long DNA molecule. After copying, it has two sister chromatids, each with its own DNA molecule.',
  dna:'Look for the molecule that carries instructions in a double helix. Cells package that molecule into chromosomes.',
  cytoplasm:'Look outside the nucleus but inside the cell membrane. This is where many organelles and chemical reactions are found.',
  protoplasm:'This older term includes the living contents on both sides of the nuclear membrane.',
  chloroplast:'The green organelle captures light to make sugars. Chlorophyll is the pigment inside it.',
  chlorophyll:'The question is about the green pigment. It absorbs light inside a chloroplast.',
  mitochondria:'The folded inner membranes help make ATP using energy from food. Both plant and animal cells need this process.',
  atp:'The key is energy a cell can use right away. Cells use this molecule to power work such as moving materials.',
  rough:'The dots on rough ER are ribosomes. They build proteins, and the ER helps fold and process them.',
  smooth:'Look for a network without attached ribosomes. Making lipids is a major job of smooth ER.',
  golgi:'Follow a protein after it leaves the ER. The Golgi sorts and packages it for its destination.',
  ribosomes:'These tiny structures read instructions from RNA and join amino acids to build proteins.',
  lysosome:'Digestive enzymes break down worn-out parts here so the cell can reuse the materials.',
  vacuole:'The clue is storage. A plant’s large central vacuole also helps keep the cell firm as it fills with water.',
  prokaryote:'This kind of organism has DNA without a nucleus around it. Bacteria are an example.',
  eukaryote:'A nucleus surrounded by a membrane is the key clue. Plants and animals belong to this group.',
  cell:'A cell is the smallest living unit. A single organelle does just one part of the work of a cell.',
  organelle:'These structures carry out particular jobs inside the cell. The nucleus is one example.',
  stomata:'Think about gas exchange. Guard cells open and close these tiny pores on a leaf.',
};

// Explanations only use trusted vocabulary text, never a student's raw input.
export function explainMistake(term,chosen){
  const other=chosen&&chosen!==term?`${chosen.name} — ${chosen.clue} `:'';
  return other+`${term.name} — ${remember[term.id]||term.detail}`;
}

export function showProgress(dialog,extra,start){
  const progress=readProgress(extra);
  const bank=extra?extension:terms;
  const groups=progressGroups(progress,extra);
  const total=extra?Object.keys(extension).length:keyTerms.length;
  const mastered=groups[2].length;
  const review=reviewIds(progress,extra);
  const untried=groups[3].length;
  const missed=review.some(id=>progress[id]?.streak===0);
  const learning=review.some(id=>progress[id]?.streak===1);
  const plan=missed&&learning?'Start with missed terms, then try writing the terms you got right once.':
    missed?'Take another look at the terms you missed.':
    learning?'Get these terms right one more time to master them.':
    untried?'Get started with terms you haven’t practiced yet.':'You mastered the whole set! Try a quick refresher.';
  const title=extra?'Challenge progress':'My progress';
  const additional=extra?[]:Object.keys(progress).filter(id=>!keyTerms.includes(id));
  const section=(title,items,open=false)=>items.length?`<details ${open?'open':''}>
    <summary>${title} <span>${items.length}</span></summary>
    ${items.map(id=>`<a href="#${extra?'challenge/':''}vocabulary/${id}">${bank[id].name}
      <small>${additional.includes(id)?statusNames[category(progress[id])]:progress[id]?progress[id].attempts+' '+(progress[id].attempts===1?'try':'tries'):'Study'} ${icon('next')}</small></a>`).join('')}
  </details>`:'';
  dialog.innerHTML=`<form method="dialog"><button class="close" aria-label="Close progress">×</button></form>
    <div class="small-label">${extra?'Optional challenge · 30 terms':'Cells · 25 key terms'}</div>
    <h2 id="progress-title">${title}</h2>
    <div class="study-summary">
      <div class="mastery-ring" style="--done:${100*mastered/total}%"><strong>${mastered} / ${total}</strong><span>Mastered</span></div>
      <div class="study-counts">${[0,1,3].map(i=>`<div class="state-${i}">${statusNames[i]||'Not tried'} <b>${groups[i].length}</b></div>`).join('')}</div>
    </div>
    <p>Get a term right twice in a row to master it. If you miss it, the streak for that term starts over.</p>
    <section class="review-start">
      <h3>Personalized review</h3>
      <p>${plan} Your quiz score stays the same.</p>
      ${document.querySelector('.practice-card .question-grid')?'<p><strong>Starting a review ends your current round.</strong></p>':''}
      <button class="btn primary start-review">Review ${review.length} ${review.length===1?'term':'terms'} ${icon('next')}</button>
    </section>
    ${[0,1,2,3].map(i=>section(statusNames[i]||'Not tried',groups[i],i===0)).join('')}
    ${section('Other regular terms practiced',additional)}
    <p class="scale-note">${memory.has('cells-'+scope(extra)+'-terms')?'Storage is unavailable. Progress lasts while this page stays open.':extra?'Saved in this browser. Only optional challenge questions and matches count here.':'Saved in this browser. Quiz answers, individual matches, reviews and the first try on each build step count.'}</p>`;
  dialog.querySelector('.start-review').onclick=()=>{dialog.close();start(review);};
  dialog.querySelectorAll('a').forEach(a=>a.onclick=()=>dialog.close());
  dialog.showModal();
  dialog.scrollTop=0;
}
