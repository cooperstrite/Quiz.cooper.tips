import { test } from 'node:test';
import assert from 'node:assert/strict';
import { statSync } from 'node:fs';
import { terms, ids, keyTerms, accepts } from '../cells/terms.js';
import { extension } from '../cells/extension.js';
import { makeRound, available, questionText } from '../cells/questions.js';
import { photo } from '../cells/photos.js';
import { partsFor } from '../cells/layout.js';
import { steps } from '../cells/processes.js';
import { specimens } from '../cells/challenge-models.js';
import { simulate } from '../cells/experiments.js';
import * as T from '../cells/vendor/three.module.min.js';
import { sectionView } from '../cells/section-view.js';
import { build, release } from '../cells/scene.js';
import { makeSection } from '../cells/interiors.js';

test('the 25 key words, regular bank and optional collection stay separate',()=>{
  assert.equal(new Set(keyTerms).size,25);
  assert.equal(ids.length,48);
  assert.equal(Object.keys(extension).length,30);
  for(const id of keyTerms)assert(terms[id]);
  const optional=specimens.flatMap(s=>Object.keys(s.parts));
  assert.deepEqual(optional.sort(),Object.keys(extension).sort());
  for(const type of ['plant','animal'])for(const id of partsFor(type)){
    assert(terms[id]);
    assert.equal(steps[id].length,3);
  }
  for(const id in extension)assert(!terms[id]);
});
test('each definition has an illustration and local pronunciation',()=>{
  for(const term of Object.values({...terms,...extension})){
    assert(term.clue && term.detail && accepts(term,term.name));
    const asset=/url\("([^"]+)"\)/.exec(photo(term.id,term.name))[1];
    assert(statSync(new URL('../cells/'+asset,import.meta.url)).size>0);
    assert(statSync(new URL('../cells/audio/'+term.id+'.mp3',import.meta.url)).size>0);
  }
  assert(accepts(terms.rough,'Rough ER'));
  assert(accepts(terms.golgi,'Golgi bodies'));
});
test('review covers the 40 prompts with a fresh image key',()=>{
  const round=makeRound({review:true,extra:false});
  assert.equal(round.length,40);
  assert.equal(round.filter(q=>q.format==='choice').length,20);
  assert.equal(round.filter(q=>q.format==='label').length,16);
  assert.equal(round.filter(q=>q.format==='image').length,4);
});
test('all settings draw only from the chosen bank, including distractors',()=>{
  for(const extra of [true,false]){
    const bank=extra?extension:terms;
    for(const mode of available(extra)){
      const round=makeRound({extra,selected:[mode],count:40});
      for(const q of round){
        assert.equal(q.format,mode);
        assert(questionText(q,bank));
        if(q.pairs)assert.equal(new Set(q.pairs).size,4);
        else assert(q.words.includes(q.id) && q.words.length===new Set(q.words).size);
        for(const word of [q.id,q.test,...q.pairs||[],...q.words||[]].filter(Boolean))assert(bank[word]);
        if(q.pins)for(const id of Object.keys(q.pins))assert(partsFor(q.type).includes(id));
      }
    }
  }
  assert.throws(()=>makeRound({extra:true,selected:['interactive'],count:5}),RangeError);
});
test('osmosis compares equal volumes and photosynthesis uses the limiting factor',()=>{
  for(const type of ['plant','animal']){
    for(const [index,outside] of [2,5,9].entries())assert.equal(simulate('osmosis',type,{outside}).correct,index);
  }
  assert.equal(simulate('photosynthesis','plant',{light:0,carbon:60}).rate,0);
  assert.equal(simulate('photosynthesis','plant',{light:70,carbon:50}).correct,1);
  assert.equal(simulate('photosynthesis','plant',{light:80,carbon:60}).rate,60);
});

test('each 3D cutaway opens, projects three distinct labels, and releases its geometry',()=>{
  const world=new T.Scene();
  const camera=new T.OrthographicCamera(-6,6,4,-4,.1,80);
  camera.position.z=20;
  for(const kind of ['animal','plant',...specimens]){
    const regular=typeof kind==='string';
    const type=regular?kind:'animal';
    const model=build(type,regular?null:kind);
    world.add(model.root);
    for(const id of (regular?partsFor(type):Object.keys(kind.parts))){
      const section=sectionView({world,camera,cell:model.root,origin:model.anchor(id),
        build,makeSection,type,id,dispose:release});
      assert.equal(section.landmarks.length,3,id);
      for(const progress of [0,.52,1]){
        section.draw({dive:{progress,cut:1,elapsed:3.3*progress},zoom:1,w:754,h:510,
          panX:0,panY:0,pitch:-.18,yaw:0});
        camera.updateMatrixWorld();
        const points=section.landmarks.map((_,i)=>section.project(i));
        for(const point of points){
          assert(point.every(Number.isFinite),id+' invalid coordinates');
          if(progress===1)assert(point.every(n=>n>.03 && n<.97),id+' outside viewport');
        }
        if(progress===1)assert.equal(new Set(points.map(p=>p.join(' '))).size,3,id);
      }
      section.destroy();
      assert(model.root.visible);
      assert.equal(world.children.length,1);
      camera.position.set(0,0,20);
      camera.right=6;
    }
    world.remove(model.root);
    release(model);
  }
});
