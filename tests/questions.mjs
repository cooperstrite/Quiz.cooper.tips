import { test } from 'node:test';
import assert from 'node:assert/strict';
import { questionDeck } from '../shuffle.js';
import { questionTemplates } from '../biodiversity.js';
import { terms, keyTerms, gradeSpelling } from '../cells/terms.js';
import { available, makeRound, markQuestion, matchingSet, optionText, questionText } from '../cells/questions.js';
import { practiceBank } from '../cells/practice-bank.js';
import { labBank } from '../cells/lab-bank.js';
import { makeLabTest, markLabQuestion } from '../cells/lab-trials.js';
import { buildClues } from '../cells/build-clues.js';
import { newBuild, markBuildStep } from '../cells/activities.js';
import { diagramKey } from '../cells/diagrams.js';
import { layout, nuclear } from '../cells/layout.js';
import { photo } from '../cells/photos.js';
import { gradeTestQuestion, answerKey, retryQuestions, writtenScore } from '../cells/assessment.js';
import { confidenceTotals, confidenceSummary } from '../cells/confidence.js';
import { makeRound as chemistryRound, markQuestion as markChemistry, validRound } from '../chemistry/study.js';

function withStorage(t) {
  const data=new Map();
  const original=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
    getItem:key=>data.get(key)??null, setItem:(key,value)=>data.set(key,value),
  }});
  t.after(()=>{
    if(original)Object.defineProperty(globalThis,'localStorage',original);
    else delete globalThis.localStorage;
  });
  return data;
}

test('500 regular prompts cover the agreed split and only use regular content',()=>{
  const counts=Object.values(practiceBank).map(pool=>pool.length);
  assert.deepEqual(counts,[45,45,46,46,46,46,45]);
  for(const id of keyTerms)assert(practiceBank.match.includes(id));
  const labs=Object.values(labBank).map(topics=>Object.values(topics).flat().length);
  const builds=Object.values(buildClues).map(parts=>Object.values(parts).flat().length);
  assert.deepEqual(labs,[45,45]);
  assert.deepEqual(builds,[45,46]);
  assert.equal([...counts,...labs,...builds].reduce((a,b)=>a+b),500);
  for(const [format,pool] of Object.entries(practiceBank)){
    const prompts=pool.map(q=>{
      if(format==='match')return terms[q].clue;
      assert(terms[q.id]);
      if(q.format==='image')assert(photo(q.id));
      if(q.format==='label')assert.equal(diagramKey(q.type)[q.id],q.label);
      if(q.format==='interactive')assert(layout[q.type][q.id]);
      if(q.format==='truth')assert(terms[q.test]);
      return [questionText(q,terms),q.clue,q.format==='image'?q.id:''].join(' ');
    });
    assert.equal(new Set(prompts).size,pool.length,format);
  }
  assert.equal(practiceBank.truth.filter(q=>q.id===q.test).length,23);
});

test('nearby biological terms are separate answers even outside the active word bank',()=>{
  const different={
    rna:['tRNA','rRNA','miRNA','sRNA','messenger DNA'], atp:['adenosine diphosphate','guanosine triphosphate'],
    nucleolus:['a nucleoid','nucleoids'], ribosomes:['ribose'], lysosome:['lysozyme'],
    chloroplast:['chromoplast'], cellulose:['cellulase'], stomata:['stroma'],
    cytoplasm:['cytoplast'], protoplasm:['protoplast'],
  };
  for(const [id,words] of Object.entries(different)){
    for(const word of words)assert.equal(gradeSpelling(terms[id],word,terms).correct,false,word);
  }
  for(const [id,word] of [['rna','mRNA'],['rna','messenger ribonucleic acid'],['animal','animal'],
    ['plant','plant'],['prokaryote','prokaryotic organism'],['nucleus','nucelus']]){
    assert.equal(gradeSpelling(terms[id],word,terms).correct,true,word);
  }
  const pairs=['rna','nucleus','chloroplast','ribosomes'];
  const answers={rna:'tRNA',nucleus:'nucelus',chloroplast:'chloroplast',ribosomes:'ribosome'};
  const result=gradeTestQuestion({format:'match',pairs},{order:pairs,answers},terms);
  assert.equal(result.credit,.75);
  assert.deepEqual(result.missed,['rna']);
});

test('choices distinguish cell classification, related terms and diagram levels',t=>{
  withStorage(t);
  const excluded={
    prokaryote:['unicellular','cell'], eukaryote:['unicellular','animal','plant','fungus','protist'],
    protein:['enzyme'], enzyme:['protein'], lipids:['cholesterol'], cholesterol:['lipids'],
    vacuole:['contractile'], contractile:['vacuole'],
  };
  for(const format of ['choice','image','label']){
    const questions=makeRound({selected:[format],count:practiceBank[format].length,extra:false});
    for(const q of questions){
      assert.equal(new Set(q.words).size,4);
      assert(q.words.includes(q.id));
      if(format==='label'){
        const level=nuclear[q.id]?nuclear:layout[q.type];
        assert(q.words.every(id=>Object.hasOwn(level,id)),questionText(q,terms));
      }else{
        assert(!q.words.some(id=>excluded[q.id]?.includes(id)),q.id);
        if(format==='image')assert(q.prompt);
      }
    }
  }
});

test('every lab topic uses the intended initial water flow and exposure',t=>{
  withStorage(t);
  const effects={swelling:'Cytolysis',dehydration:'Severe dehydration',
    plantGain:'Turgor pressure',plantLoss:'Plasmolysis'};
  for(const id of ['osmosis','extremes']){
    const seen=new Set();
    for(let round=0;round<9;round++){
      for(const q of makeLabTest(id)){
        const {trial,topic}=q;
        seen.add(q.prompt);
        markLabQuestion(q);
        if(id==='osmosis'){
          assert.equal(trial.correct,q.setting<5?0:q.setting===5?1:2);
          assert.equal(trial.delta===0,topic==='balance');
          if(['plant','animal'].includes(topic))assert.equal(q.type,topic);
        }else if(topic==='recovery'){
          assert(trial.brief&&!trial.dead);
          assert.equal(trial.outcome,trial.plant&&trial.delta<0?'Deplasmolysis':'Recovery');
        }else{
          assert(!trial.brief);
          assert.equal(trial.outcome,effects[topic]);
        }
      }
    }
    assert.equal(seen.size,45);
  }
});

test('each selected type cycles without repeats across rounds and around a cycle boundary',t=>{
  withStorage(t);
  for(const format of available(false).filter(f=>f!=='match')){
    const seen=[];
    for(const count of [5,15,20,40]){
      const round=makeRound({selected:[format],count,extra:false});
      const identities=round.map(q=>[q.id,q.type,q.clue,q.job].join('/'));
      assert.equal(new Set(identities).size,count,format);
      seen.push(...identities);
      for(const q of round){
        markQuestion(q,false);
        assert(q.words.every(id=>terms[id]&&optionText(q,id,terms)));
        if(q.job)assert.equal(new Set(q.words.map(id=>optionText(q,id,terms))).size,4);
      }
    }
    const size=practiceBank[format].length;
    assert.equal(new Set(seen.slice(0,size)).size,size,format);
    assert.notEqual(seen[size],seen[size-1]);
  }
});

test('matching shares a cycle across standalone and quiz boards, with four different terms on every board',t=>{
  withStorage(t);
  const seen=matchingSet(false);
  assert.equal(seen.length,4);
  for(const q of makeRound({selected:['match'],count:40,extra:false})){
    assert.equal(new Set(q.pairs).size,4);
    markQuestion(q,false);
    seen.push(...q.pairs);
  }
  for(let i=0;i+46<=seen.length;i+=46)assert.equal(new Set(seen.slice(i,i+46)).size,46);
});

test('each cell build rotates through all four or five clues per part and maintains assembly order',t=>{
  withStorage(t);
  for(const type of ['plant','animal']){
    const parts=buildClues[type];
    assert.deepEqual(new Set(Object.keys(parts)),new Set(Object.keys(layout[type])));
    const byPart={};
    for(let i=0;i<5;i++){
      const {steps}=newBuild(type);
      const start=type==='plant'?['wall','membrane','cytoplasm']:['membrane','cytoplasm'];
      assert.deepEqual(steps.slice(0,start.length).map(s=>s.id),start);
      for(const step of steps){
        (byPart[step.id]??=[]).push(step.clue);
        markBuildStep(type,step);
        markBuildStep(type,step); // Switching back to the same build.
      }
    }
    for(const [id,clues] of Object.entries(parts)){
      assert([4,5].includes(clues.length));
      assert.equal(new Set(clues).size,clues.length);
      assert.deepEqual(new Set(byPart[id].slice(0,clues.length)),new Set(clues));
    }
  }
});

test('partial credit in practice, tests and confidence results retries only missed definitions',()=>{
  const pairs=['cell','organelle','mitochondria','nucleus'];
  const q={format:'match',pairs};
  for(let right=0;right<=4;right++){
    const answers=Object.fromEntries(pairs.map((id,i)=>[id,i<right?terms[id].name:'incorrect']));
    const result=gradeTestQuestion(q,{order:[...pairs].reverse(),answers,confidence:1},terms);
    const practice=writtenScore(pairs,pairs.slice(right));
    for(const grade of [result,practice]){
      assert.equal(grade.credit,right/4);
      assert(grade.label.includes((right*25)+'%'));
      assert.equal(grade.correct,right===4);
      const missed=retryQuestions(q,grade);
      assert.deepEqual(new Set(missed.map(m=>m.id)),new Set(pairs.slice(right)));
      assert(missed.every(m=>m.format==='write'&&m.fromMatch&&!m.pairs));
    }
    assert.equal(confidenceTotals([result])[1].correct,right/4);
    const html=answerKey([q],[result],terms);
    if(right<4)for(const id of pairs.slice(0,right))assert(!html.includes(terms[id].clue));
    assert(html.includes(practice.label));
  }
  const answers={cell:'Cell',organelle:'organelle',mitochondria:'mitocondria',nucleus:'nucleolus'};
  const result=gradeTestQuestion(q,{order:pairs,answers},terms);
  assert.equal(result.credit,.75);
  assert.deepEqual(result.missed,['nucleus']);
  assert.equal((4+result.credit)/5,.95);
  assert.match(confidenceSummary([{credit:.75,confidence:0},{credit:.25,confidence:0}]),/50% credit/);
});

test('only displayed items count, including after a reload or a change in the bank',t=>{
  const store=withStorage(t);
  const create=()=>questionDeck('practice',questionTemplates,q=>q.id);
  const planned=create().draw(40);
  assert.equal(store.size,0);
  create().mark(...planned.slice(0,8));
  const rest=create().draw(40);
  assert.equal(new Set([...planned.slice(0,8),...rest].map(q=>q.id)).size,48);
  create().mark(...rest);
  const expanded=questionDeck('practice',[...questionTemplates,{id:'new'}],q=>q.id);
  assert.equal(expanded.draw()[0].id,'new');
  assert.equal(new Set(create().draw(100).slice(0,48).map(q=>q.id)).size,48);
  store.set('practice-seen','invalid JSON');
  assert.equal(create().draw(10).length,10);
});

test('history survives blocked storage in memory and separate activities stay independent',t=>{
  withStorage(t);
  Object.defineProperty(globalThis,'localStorage',{configurable:true,get(){throw new Error('Unavailable');}});
  const create=name=>questionDeck(name,['one','two','three']);
  create('example').mark('one','two');
  assert.equal(create('example').draw()[0],'three');
  assert.equal(new Set(create('other').draw(3)).size,3);
  const round=create('example').draw(3);
  assert.equal(new Set(round).size,3);
  assert.notEqual(round[1],round[0]);
});

test('Chemistry short quizzes cover the list before repeating and reviews do not consume history',t=>{
  const storage=withStorage(t);
  const options={scope:'1',count:5,formats:['name','number'],mode:'mixed'};
  const seen=[];
  for(let i=0;i<4;i++){
    const round=chemistryRound(options);
    assert(validRound(round));
    for(const [index,q] of round.questions.entries()){
      round.position=index;
      markChemistry(round);
      seen.push(q.number);
    }
  }
  assert.equal(new Set(seen).size,20);
  const before=new Map(storage);
  markChemistry(chemistryRound({...options,review:seen.slice(0,3)}));
  assert.deepEqual(storage,before);
});

test('a mixed quiz spreads prompts over the chosen types and terms',t=>{
  withStorage(t);
  const selected=['choice','write','truth','image','match'];
  const round=makeRound({selected,count:15,extra:false});
  for(const format of selected)assert.equal(round.filter(q=>q.format===format).length,3);
  const all=round.flatMap(q=>q.pairs??[q.id]);
  assert.equal(new Set(all).size,all.length);
});

test('leaving labs early still covers the whole bank before recycling any prompt',t=>{
  withStorage(t);
  for(const id of ['osmosis','extremes']){
    const shown=[];
    for(const length of [1,3,5,1,5,2,4,2,5,4,1,3,2,2,3,5]){
      const round=makeLabTest(id);
      assert.equal(new Set(round.map(q=>q.prompt)).size,5);
      for(const q of round.slice(0,length)){
        shown.push(q.prompt);
        markLabQuestion(q);
      }
    }
    assert.equal(new Set(shown.slice(0,45)).size,45);
    assert.notEqual(shown[44],shown[45]);
  }
});
