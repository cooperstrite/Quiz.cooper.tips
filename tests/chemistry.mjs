import { test } from 'node:test';
import assert from 'node:assert/strict';
import { statSync } from 'node:fs';
import { elements, aliases, byNumber, families, lists } from '../chemistry/elements.js';
import { elementPool, answerText, makeRound, validRound, grade, types, explain,
  quickQuestion, record, read, save, finishRound, searchElements } from '../chemistry/study.js';

test('the classroom lists preserve the exact assigned elements and card order', () => {
  assert.equal(elementPool(1).map(e=>e.name).join(' '),
    'Aluminum Oxygen Beryllium Magnesium Boron Helium Phosphorus Hydrogen Silicon Lithium Argon Nitrogen Chromium Fluorine Chlorine Sulfur Potassium Sodium Carbon Neon');
  assert.equal(elementPool(2).map(e=>e.name).join(' '),
    'Barium Silver Nickel Iodine Gold Mercury Tin Zinc Copper Iron Xenon Manganese Calcium Lead Molybdenum Arsenic Cobalt Bromine Krypton Strontium');
  assert.equal(new Set([...lists[1],...lists[2]]).size,40);
  assert.deepEqual(lists[3],Array.from({length:118},(_,i)=>i+1));
});

test('all 118 neutral atoms have complete study material and occupy unique table positions', () => {
  for (const field of ['symbol','name','clue']) assert.equal(new Set(elements.map(e=>e[field])).size,118);
  assert.equal(new Set(elements.map(e=>e.row+'-'+e.column)).size,118);
  for (const e of elements) {
    assert.match(e.symbol,/^[A-Z][a-z]?$/);
    assert.ok(statSync(new URL(`../chemistry/audio/${e.number}.mp3`,import.meta.url)).size>0,e.name);
    assert.ok(e.detail.length>25 && e.clue.length>22 && families[e.family],e.name);
    assert.equal(e.shells.reduce((a,b)=>a+b,0),e.number,e.name);
    assert.ok(e.shells.every((n,i)=>Number.isInteger(n) && n>0 && n<=2*(i+1)**2));
    assert.ok(e.column>=1 && e.column<=18);
    assert.equal(e.weight==='—',[43,61,84,85,86,87,88,89].includes(e.number)||e.number>=93);
    if (e.weight!=='—') assert.ok(Number(e.weight)>0);
  }
  assert.equal(byNumber(2).group,18);
  assert.equal(byNumber(13).group,13);
  assert.equal(byNumber(57).row,8);
  assert.equal(byNumber(89).row,9);
  assert.deepEqual(byNumber(24).shells,[2,8,13,1]);
  assert.deepEqual(byNumber(29).shells,[2,8,18,1]);
  assert.deepEqual(byNumber(103).shells,[2,8,18,32,32,8,3]);
  assert.equal(byNumber(118).name,'Oganesson');
});

test('search prioritizes symbols, supports numbers and alternate spellings',()=>{
  for (const e of elements) {
    for(const value of [e.name,e.symbol.toLowerCase(),'#'+e.number]) assert.equal(searchElements(value)[0],e);
  }
  for(const [z,name] of Object.entries(aliases))assert.equal(searchElements(name)[0],byNumber(Number(z)));
  assert.equal(searchElements('119').length,0);
});

test('full, mixed and short quizzes never draw distractors or repeated targets outside the chosen list',()=>{
  for(const [scope,pool] of Object.entries(lists)){
    for(const write of [true,false]){
      for(const formats of [Object.keys(types),...Object.keys(types).map(t=>[t])]){
        const round=makeRound({scope,count:pool.length,formats,write});
        assert.ok(validRound(round));
        assert.deepEqual(new Set(round.questions.map(q=>q.number)),new Set(pool));
        assert.deepEqual(new Set(round.questions.map(q=>q.format)),new Set(formats));
        for(const q of round.questions){
          if(write||q.format==='locate') assert.equal(q.choices.length,0);
          else {
            assert.equal(new Set(q.choices).size,4);
            assert(q.choices.includes(q.number) && q.choices.every(n=>pool.includes(n)));
          }
          const e=byNumber(q.number);
          const correct=grade(q,answerText(q.format,e));
          assert.ok(correct.correct);
          assert.ok(explain(q,correct).includes(e.detail));
          const other=byNumber(pool.find(n=>n!==q.number));
          assert.equal(grade(q,answerText(q.format,other)).correct,false);
        }
      }
    }
    assert.equal(makeRound({scope,count:5,formats:['symbol'],write:true}).questions.length,5);
    const review=makeRound({scope,count:5,formats:['name'],review:pool.slice(0,3),write:false});
    assert.deepEqual(new Set(review.questions.map(q=>q.number)),new Set(pool.slice(0,3)));
  }
});

test('symbols require correct case, names tolerate a small typo and never accept another element',()=>{
  const symbol={format:'symbol',number:26};
  assert.equal(grade(symbol,' Fe ').correct,true);
  assert.equal(grade(symbol,'FE').capitalization,true);
  assert.equal(grade(symbol,'fe').correct,false);
  assert.equal(grade({format:'clue',number:13},'aluminium').correct,true);
  assert.equal(grade({format:'name',number:8},'Oxyegn').typo,true);
  assert.equal(grade({format:'number',number:8},'8a').correct,false);
  for(const e of elements)for(const other of elements){
    if(e!==other)assert.equal(grade({format:'name',number:e.number},other.name).correct,false);
  }
});

test('the homepage uses a single classroom list for each Chemistry question',()=>{
  for(const id of [1,2]){
    const pool=elementPool(id).map(e=>e.name);
    for(const n of lists[id]){
      const q=quickQuestion(n);
      assert.equal(q.answer,byNumber(n).name);
      assert.equal(new Set(q.choices).size,4);
      assert(q.choices.every(name=>pool.includes(name)));
    }
  }
});

test('a paused quiz resumes with its answers and review does not overwrite the score',()=>{
  const store=new Map();
  Object.defineProperty(globalThis,'localStorage',{value:{
    getItem:key=>store.get(key)??null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)
  },configurable:true});
  try{
    const round=makeRound({scope:3,count:5,formats:['name'],write:false});
    round.answers.push({text:'wrong',correct:false});
    save('round',round);
    const saved=read('round');
    assert(validRound(saved));
    assert.deepEqual(saved,round);
    saved.questions[0].number=999;
    assert(!validRound(saved));
    assert.equal(record('1',6,true),1);
    assert.equal(record('1',6,true),2);
    assert.equal(record('3',6,false),0);
    assert.equal(read('progress-1')[6].streak,2);
    round.answers.push(...Array(4).fill({text:'ok',correct:true}));
    assert.equal(finishRound(round).percent,80);
    assert.equal(read('round',null),null);
    finishRound({...round,review:true});
    assert.deepEqual(read('score'),{completed:1,best:80,last:80});
    assert.equal(read('score-3').completed,1);
    assert.equal(read('score-1',null),null);
    assert([...store.keys()].every(k=>k.startsWith('chemistry-')));
  }finally{delete globalThis.localStorage;}
});
