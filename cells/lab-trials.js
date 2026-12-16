import { questionDeck } from '../shuffle.js';
import { labBank } from './lab-bank.js';
import { outsideLevels, osmosisTrial } from './osmosis.js';
import { shuffled } from './terms.js';

export const directions=['Into the cell','Equal both ways','Out of the cell'];

export function simulate(id,type,values){
  if(id!=='photosynthesis')return osmosisTrial(type,values,id==='extremes');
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

// Work backward from a visible outcome. The target is a direction of
// net water movement, so any outside concentration that produces it works.
export function makeOutcomeGoals(){
  const prompts={
    animal:['Make the animal cell swell.', 'Keep the animal cell the same size.', 'Make the animal cell shrink.'],
    plant:['Help the plant cell’s central vacuole fill with water.', 'Keep the plant cell’s central vacuole the same size.', 'Make the plant cell’s central vacuole lose water.'],
  };
  const levels=Array.from({length:outsideLevels.out-outsideLevels.in+1},(_,i)=>outsideLevels.in+i);
  return shuffled(Object.entries(prompts).flatMap(([type,goals])=>goals.map((prompt,correct)=>{
    const start=shuffled(levels).find(outside=>osmosisTrial(type,{outside}).correct!==correct);
    return {type,prompt,correct,start};
  })));
}

// Keep one cycle per lab, including after an interrupted test. Each
// five-question round spreads its draws over the five available topics.
const labDecks={};
for(const [id,topics] of Object.entries(labBank)){
  const questions=Object.entries(topics).flatMap(([topic,rows])=>
    rows.map(([type,setting,prompt,answer,second,third,explanation])=>
      ({type,topic,setting,prompt,answer,options:[answer,second,third],explanation})));
  labDecks[id]=questionDeck('cells-'+id,questions,q=>q.prompt);
}

export function markLabQuestion(q){
  labDecks[q.trial.id].mark(q);
}

export function makeLabTest(id){
  if(!Object.hasOwn(labDecks,id))throw new RangeError('Unknown experiment');
  return labDecks[id].draw(5,{topic:q=>q.topic}).map(q=>{
    const values=id==='osmosis'?{outside:q.setting}:{
      flow:q.setting.split('-').at(-1),exposure:q.setting.startsWith('brief-')?'brief':'prolonged',
    };
    return {...q,trial:simulate(id,q.type,values),options:shuffled(q.options)};
  });
}
