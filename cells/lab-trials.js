import { insideConcentration, outsideLevels, osmosisTrial } from './osmosis.js';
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

// Keep each answer with the trial that demonstrates it. Shuffle only after
// working out the correct prediction, since choices move on every attempt.
export function makeLabTest(id){
  const questions=[];
  function ask(type,values,prompt,options,answer,explain){
    const trial=simulate(id,type,values);
    questions.push({type,trial,prompt,options:shuffled(options),
      answer:answer??options[trial.correct],explanation:explain??trial.steps[0]});
  }
  if(id==='osmosis'){
    const [low,otherLow]=shuffled([1,2,3,4]);
    const [high,otherHigh]=shuffled([6,7,8,9]);
    ask('animal',{outside:shuffled([low,high])[0]},'Which way will more water move at first?',directions);
    ask('animal',{outside:high},'How will this animal cell change in size at first?',
      ['It will swell','It will stay the same size','It will shrink']);
    ask('plant',{outside:insideConcentration},'What happens to water when both concentrations are equal?',
      ['It stops crossing the membrane','It moves both ways at equal rates','It only moves into the cell'],
      'It moves both ways at equal rates','Water keeps crossing the membrane. The same amount enters and leaves, so the cell gains no water overall.');
    ask('plant',{outside:shuffled([otherLow,otherHigh])[0]},'How will the central vacuole respond to this solution at first?',
      ['It will fill with water','It will stay the same size','It will lose water']);
    ask('plant',{outside:low},'Water enters this plant cell. What keeps it from swelling too far?',
      ['The cell wall resists stretching','The membrane stops all water','The vacuole pumps water out'],
      'The cell wall resists stretching','As the vacuole fills, pressure builds against the strong cell wall. This turgor pressure helps the plant stay firm.');
  }else if(id==='extremes'){
    const long=flow=>({flow,exposure:'prolonged'});
    ask('animal',long('in'),'Water enters until the membrane bursts. What is this called?',
      ['Cytolysis','Plasmolysis','Crenation'],'Cytolysis',
      'In a very dilute solution, water enters faster than it leaves. An animal cell has no rigid wall, so it can swell and burst.');
    ask('animal',long('out'),'What can happen if this animal cell keeps losing water?',
      ['It can shrivel and die','It will build a cell wall','It will burst from swelling'],'It can shrivel and die',
      'A concentrated solution draws water out of the cell. It shrinks, and severe dehydration can damage it beyond recovery.');
    ask('plant',long('out'),'The membrane pulls away from the cell wall. What is this called?',
      ['Plasmolysis','Cytolysis','Turgor pressure'],'Plasmolysis',
      'The vacuole loses water and the cell contents shrink. The rigid wall keeps its shape as the membrane pulls away.');
    ask('plant',long('in'),'As the central vacuole fills, what makes the plant cell firm?',
      ['Turgor pressure','Plasmolysis','Cytolysis'],'Turgor pressure',
      'Water entering the vacuole makes the cell contents press against the wall. The wall resists stretching.');
    ask('animal',{flow:'out',exposure:'brief'},'The original solution returns before the cell is damaged. What can happen next?',
      ['Water reenters and the cell recovers','The cell must keep shrinking','The cell gains a rigid wall'],
      'Water reenters and the cell recovers','A brief loss of water can be reversible. Water moves back into the shrunken cell when the original solution returns.');
  }else throw new RangeError('Unknown experiment');
  return shuffled(questions);
}
