import { test } from 'node:test';
import assert from 'node:assert/strict';
import { statSync } from 'node:fs';
import { terms, ids, keyTerms, accepts } from '../cells/terms.js';
import { extension } from '../cells/extension.js';
import { makeRound, available, questionText } from '../cells/questions.js';
import { photo } from '../cells/photos.js';
import { partsFor } from '../cells/layout.js';
import { createProcesses, duration, steps, trialSymbols } from '../cells/processes.js';
import { diagramKey, jobs, sides } from '../cells/diagrams.js';
import { points } from '../cells/diagrams/points.js';
import { waterState } from '../cells/osmosis.js';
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
  for(const q of round.filter(q=>q.format==='label'))assert.equal(diagramKey(q.type)[q.id],q.label);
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
test('osmosis compares concentrations at equal initial pressure and photosynthesis uses the limiting factor',()=>{
  for(const type of ['plant','animal']){
    for(const [index,outside] of [2,5,9].entries())assert.equal(simulate('osmosis',type,{outside}).correct,index);
  }
  assert.equal(simulate('photosynthesis','plant',{light:0,carbon:60}).rate,0);
  assert.equal(simulate('photosynthesis','plant',{light:70,carbon:50}).correct,1);
  assert.equal(simulate('photosynthesis','plant',{light:80,carbon:60}).rate,60);
});

test('the photosynthesis animation shows carbon dioxide separately from oxygen output',()=>{
  for(const [light,carbon] of [[0,90],[100,0],[80,40],[50,100]]){
    const trial=simulate('photosynthesis','plant',{light,carbon});
    const counts={lightRay:0,water:0,carbonDioxide:0,oxygen:0};
    trialSymbols(trial,3.72,null,(kind,...args)=>{
      assert(args.every(Number.isFinite));
      counts[kind]++;
    });
    assert.equal(counts.lightRay,light/10);
    assert.equal(counts.water,5);
    assert.equal(counts.carbonDioxide,carbon/10);
    assert.equal(counts.oxygen,Math.min(light,carbon)/10);
  }
});

test('rendered diagrams cover every structure exactly once, including the nuclear detail',()=>{
  for(const type of ['plant','animal']) {
    const labels=[...sides[type].flat(),...sides.nucleus.flat()];
    assert.deepEqual(labels.sort(),partsFor(type).sort());
    assert.deepEqual(Object.keys(diagramKey(type)).sort(),labels);
    assert.equal(new Set(Object.values(diagramKey(type))).size,labels.length);
    assert(labels.every(id=>jobs[id] && terms[id]));
  }
  for(const view of ['plant','animal','nucleus']){
    const asset=new URL('../cells/diagrams/'+view+'.webp',import.meta.url);
    assert(statSync(asset).size>0);
    assert.deepEqual(sides[view].flat().sort(),Object.keys(points[view]).sort());
    for(const point of Object.values(points[view]))assert(point.every(n=>n>0 && n<100));
  }
});

test('water extremes distinguish reversible changes, rupture, severe dehydration and a supporting wall',()=>{
  for(const type of ['plant','animal']){
    const iso=simulate('osmosis',type,{outside:5});
    assert.equal(iso.tonic,'Isotonic');
    assert.equal(waterState(iso,1).width,1);
    for(const flow of ['in','out'])for(const exposure of ['brief','prolonged']){
      const trial=simulate('extremes',type,{flow,exposure});
      const {width,height,tear,leak,vacuole}=waterState(trial,1);
      const peak=waterState(trial,.62);
      const incoming=flow==='in';
      assert.equal(trial.steps.length,3);
      assert.equal(trial.tonic,incoming?'Hypotonic':'Hypertonic');
      assert.equal(peak.width>1,incoming);
      assert.equal(peak.flow>0,incoming);
      assert.equal(trial.dead,type==='animal'&&exposure==='prolonged');
      assert.equal(tear>0,trial.dead&&incoming);
      assert.equal(leak>0,trial.rupture);
      if(exposure==='brief'){
        assert.equal(waterState(trial,.75).flow>0,!incoming);
        assert.deepEqual([width,height,vacuole],[1,1,1]);
        assert.equal(trial.outcome,type==='plant'&&!incoming?'Deplasmolysis':'Recovery');
      }else if(type==='plant'){
        assert.equal(trial.outcome,incoming?'Turgor pressure':'Plasmolysis');
        assert.equal(vacuole>1,incoming);
        assert(width<1.03);
      }else{
        assert.equal(trial.outcome,incoming?'Cytolysis':'Severe dehydration');
        assert(incoming?width<peak.width:width<1);
      }
    }
  }
});

test('3D trials keep the plant wall still, restore the model, and place all process markers',()=>{
  for(const type of ['plant','animal']){
    const model=build(type);
    const {nodes,root,anchor}=model;
    const run=createProcesses(root,nodes,type,anchor);
    const initialWall=nodes.wall?.matrixWorld.clone();
    const trials=['in','out'].flatMap(flow=>['brief','prolonged'].map(exposure=>
      simulate('extremes',type,{flow,exposure})));
    trials.push(...[2,5,8].map(outside=>simulate('osmosis',type,{outside})));
    if(type==='plant')trials.push(...[0,50,100].map(carbon=>simulate('photosynthesis',type,{light:100,carbon})));
    for(const action of [...partsFor(type).map(id=>({id})),...trials.map(trial=>({id:trial.id,trial}))]){
      for(const u of [0,.27,.5,.62,.76,.86,1]){
        const center=run({...action,time:duration*u});
        assert(center.toArray().every(Number.isFinite),action.id);
        if(action.trial?.delta!==undefined){
          const next=waterState(action.trial,u);
          assert(Math.abs(nodes.membrane.scale.x-next.width)<1e-10);
          assert(Math.abs(nodes.stress.y-next.tear)<1e-10);
          if(initialWall)assert.deepEqual(nodes.wall.matrixWorld,initialWall);
        }
      }
      run(null);
      for(const node of [nodes.contents,nodes.membrane,nodes.vacuole]){
        assert.deepEqual(node.scale.toArray(),[1,1,1]);
      }
      assert.equal(nodes.stress.length(),0);
      assert(nodes.traffic.visible);
    }
    release(model);
  }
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
