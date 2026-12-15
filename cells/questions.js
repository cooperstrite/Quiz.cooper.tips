import { terms, ids, keyTerms, shuffled } from './terms.js';
import { extension } from './extension.js';
import { partsFor, nuclear, reviewLabels } from './layout.js';

const pond = ids.filter(id=>terms[id].group==='Pond life');
const kinds = ['plant','animal','fungus','protist'];
const sampleDefinitions = ['organelle','nucleolus','membrane','smooth','cytoplasm','golgi','rough',
  'nucleoplasm','wall','lysosome','ribosomes','prokaryote','nucleus','cell','envelope',
  'eukaryote','mitochondria','chloroplast','vacuole','chromosomes'];
// The source text has no picture key. These letters and numbers refer to our models.
const labelQuestions = Object.entries(reviewLabels).flatMap(([type,keys])=>
  Object.entries(keys).map(([label,id])=>({format:'label',type,id,label})));
const interactive = ['animal','plant'].flatMap(type=>partsFor(type)
  .filter(id=>!nuclear[id] && id!=='cytoplasm').map(id=>({format:'interactive',type,id})));
export const formats = {
  interactive:'Find in 3D', label:'Identify a label', choice:'Multiple choice',
  write:'Write the answer', truth:'True or false', match:'Matching', image:'Picture ID',
};
export function available(extra){
  return Object.keys(formats).filter(key=>!extra||!['interactive','label'].includes(key));
}

function others(pool,id,count) {
  return shuffled(pool.filter(key=>key!==id)).slice(0,count);
}
function chooseDistractors(id, extra) {
  if(extra) return others(Object.keys(extension),id,3);
  if(pond.includes(id)) return others(pond,id,3);
  if(kinds.includes(id)) return others(kinds,id,3);
  const group=ids.filter(key=>terms[key].group===terms[id].group);
  return others(group,id,3);
}
function addChoices(q, extra) {
  if(q.format==='match')return q;
  const {id,format}=q;
  const wrong=chooseDistractors(id,extra);
  q.words=shuffled([id,...wrong]);
  if(format==='truth'){
    q.test=Math.random()<.5?id:wrong[0];
  }
  if(format==='interactive'){
    const visible=interactive.filter(item=>item.type===q.type).map(item=>item.id);
    const nearby=others(visible,id,4);
    q.words=shuffled([id,...nearby]);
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
  const result=[];
  const pool=extra?Object.keys(extension):keyTerms;
  const pictures=extra?pool:[...kinds,...pond];
  const queues={};
  function draw(key,list){
    if(!queues[key]?.length)queues[key]=shuffled(list);
    return queues[key].pop();
  }
  while(result.length<count){
    for (const format of shuffled(selected)){
      if(result.length===count)break;
      let q={format};
      if(format==='interactive')q={...draw(format,interactive)};
      else if(format==='label')q={...draw(format,labelQuestions)};
      else if(format==='image')q.id=draw(format,pictures);
      else if(format==='match')q.pairs=shuffled(pool).slice(0,4);
      else q.id=draw('terms',pool);
      result.push(addChoices(q,extra));
    }
  }
  return result;
}

export function questionText(q, bank) {
  const term = bank[q.id];
  switch(q.format){
    case 'truth': return `Does this definition match “${bank[q.test].name}”?`;
    case 'write': return 'Which term fits this definition?';
    case 'choice': return 'Which term fits this definition?';
    case 'label': return `Which structure is marked ${q.label} in the ${q.type} cell?`;
    case 'interactive': return `Find the structure in the ${q.type} cell.`;
    case 'image': return kinds.includes(q.id)?'Which kind of cell is shown?':pond.includes(q.id)?'Which pond organism is shown?':'What does this close-up show?';
    case 'match': return 'Match each word to its definition.';
    default: return term.name;
  }
}
