import { terms, ids, shuffled } from './terms.js';
import { extension } from './extension.js';
import { jobs } from './diagrams.js';
import { layout, nuclear } from './layout.js';
import { sampleDefinitions, labelQuestions, practiceBank, visible } from './practice-bank.js';
import { questionDeck } from '../shuffle.js';

const pond = ids.filter(id=>terms[id].group==='Pond life');
const kinds = ['plant','animal','fungus','protist'];
const picturePrompts = Object.fromEntries(practiceBank.image.map(q=>[q.id,q.prompt]));
// A bacterium is also a cell and can be unicellular. Keep classification by
// nucleus separate from the number of cells and from eukaryotic subgroups.
const classification = {
  prokaryote: ['eukaryote', ...kinds],
  eukaryote: ['prokaryote','cell','organelle'],
};
// Avoid offering a broader group and its example as rival answers.
const overlaps = [['enzyme','protein'],['cholesterol','lipids'],['contractile','vacuole']];
export const formats = {
  interactive:'Find in 3D', label:'Identify a label', choice:'Multiple choice',
  write:'Write the answer', truth:'True or false', match:'Matching', image:'Picture ID',
};
export function available(extra){
  return Object.keys(formats).filter(key=>!extra||!['interactive','label'].includes(key));
}

function decks(extra){
  const scope=extra?'optional':'regular';
  return Object.fromEntries(available(extra).map(format=>{
    const bank=extra?Object.keys(extension).map(id=>format==='match'?id:{format,id}):practiceBank[format];
    const key=q=>format==='match'?q:[q.type,q.id,q.index,q.job].join('/');
    return [format,questionDeck('cells-'+scope+'-'+format,bank,key)];
  }));
}
const regular=decks(false), optional=decks(true);
export function markQuestion(q,extra){
  const deck=(extra?optional:regular)[q.format];
  if(q.pairs)deck.mark(...q.pairs);
  else deck.mark(q);
}
export const matchSize=4;
export function matchingSet(extra){
  const deck=(extra?optional:regular).match;
  const pairs=deck.draw(matchSize);
  deck.mark(...pairs);
  return pairs;
}

function others(pool,id,count) {
  return shuffled(pool.filter(key=>key!==id)).slice(0,count);
}
function chooseDistractors(q, extra) {
  const {id}=q;
  if(extra) return others(Object.keys(extension),id,3);
  // A marker inside the nucleus also points to the nucleus as a whole.
  // Ask about parts at just one level of the diagram.
  if(q.format==='label') return others(Object.keys(nuclear[id]?nuclear:layout[q.type]),id,3);
  if(pond.includes(id)) return others(pond,id,3);
  if(kinds.includes(id)) return others(kinds,id,3);
  if(classification[id]) return others(classification[id],id,3);
  const related=overlaps.find(pair=>pair.includes(id));
  const group=ids.filter(key=>terms[key].group===terms[id].group&&!related?.includes(key));
  return others(group,id,3);
}
function addChoices(q, extra) {
  if(q.format==='match')return q;
  const {id,format}=q;
  const wrong=chooseDistractors(q,extra);
  if(format==='truth'){
    q.test??=Math.random()<.5?id:wrong[0];
    if(q.test!==id&&!wrong.includes(q.test))wrong[0]=q.test;
  }
  q.words=shuffled([id,...wrong]);
  if(format==='interactive'){
    q.words=shuffled([id,...others(visible[q.type],id,4)]);
    q.pins=Object.fromEntries(shuffled(q.words).map((key,i)=>[key,'ABCDE'[i]]));
  }
  if(format==='label')q.pins={[id]:q.label};
  return q;
}

export function personalizedRound(ids,extra,progress={}){
  const bank=extra?extension:terms;
  return ids.filter(id=>Object.hasOwn(bank,id)).map(id=>{
    const image=!extra&&(pond.includes(id)||kinds.includes(id));
    const format=image?'image':progress[id]?.streak===1?'write':'choice';
    return addChoices({format,id},extra);
  });
}

function classReview(){
  const batch = sampleDefinitions.map(id=>({format:'choice',id}));
  batch.push(...labelQuestions.map(q=>({...q})));
  for (const id of ['animal','plant','fungus',shuffled(pond)[0]]) batch.push({format:'image',id});
  return shuffled(batch).map(q=>addChoices(q,false));
}

export function makeRound({extra,selected,count,review}) {
  if(review&&!extra)return classReview();
  selected=selected.filter(format=>available(extra).includes(format));
  if(!selected.length)throw new RangeError('Choose at least one available question type.');
  const order=[];
  while(order.length<count)order.push(...shuffled(selected).slice(0,count-order.length));
  const queues={};
  const used=new Set();
  for(const format of new Set(order)){
    const n=order.filter(f=>f===format).length;
    const deck=(extra?optional:regular)[format];
    queues[format]=format==='match'
      ?deck.draw(matchSize*n,{groupSize:matchSize,topic:id=>id,used})
      :deck.draw(n,{topic:q=>q.id,used});
  }
  return order.map(format=>{
    const queue=queues[format];
    const q=format==='match'?{format,pairs:queue.splice(0,matchSize)}:{...queue.shift()};
    return addChoices(q,extra);
  });
}

export const optionText=(q,id,bank)=>q.job?jobs[id]:bank[id].name;
export function questionText(q, bank) {
  if(q.prompt)return q.prompt;
  switch(q.format){
    case 'truth': return `Does this clue match “${bank[q.test].name}”?`;
    case 'write': return q.clue?'Write the term that answers the question.':'Which term fits this definition?';
    case 'choice': return 'Which term fits this clue?';
    case 'label': {
      const area=nuclear[q.id]?`the nucleus of this ${q.type} cell`:`this ${q.type} cell`;
      return q.job?`What does the part marked ${q.label} do in ${area}?`:
        `Which structure is marked ${q.label} in ${area}?`;
    }
    case 'interactive': return `Find the structure in the ${q.type} cell.`;
    case 'image': return picturePrompts[q.id]??'What does this close-up show?';
    case 'match': return 'Match each word to its definition.';
    default: return bank[q.id].name;
  }
}
