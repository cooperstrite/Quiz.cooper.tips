import { test } from 'node:test';
import assert from 'node:assert/strict';
import { statSync } from 'node:fs';
import { terms, ids, keyTerms, accepts, gradeSpelling } from '../cells/terms.js';
import { extension } from '../cells/extension.js';
import { makeRound, available, questionText, personalizedRound } from '../cells/questions.js';
import { advance, progressGroups, reviewIds, explainMistake, typedChoice } from '../cells/progress.js';
import { newBuild } from '../cells/activities.js';
import { photo } from '../cells/photos.js';
import { layout, partsFor } from '../cells/layout.js';
import { createProcesses, duration, steps, trialSymbols } from '../cells/processes.js';
import { diagramKey, jobs, sides } from '../cells/diagrams.js';
import { points } from '../cells/diagrams/points.js';
import { waterState, tonicity, insideConcentration } from '../cells/osmosis.js';
import { specimens } from '../cells/challenge-models.js';
import { simulate } from '../cells/experiments.js';
import { directions, makeLabTest, markLabQuestion, makeOutcomeGoals } from '../cells/lab-trials.js';
import { gradeTestQuestion, answerKey } from '../cells/assessment.js';
import { confidenceTotals, confidenceSummary } from '../cells/confidence.js';
import * as T from '../cells/vendor/three.module.min.js';
import { sectionView } from '../cells/section-view.js';
import { assemblyLayers, build, release } from '../cells/scene.js';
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
test('typed answers allow minor spelling errors and distinguish close but different terms',()=>{
  for(const [id,answer,spelling] of [
    ['nucleus','nucelus','Nucleus'],['mitochondria','mitocondria','Mitochondria'],
    ['eukaryote','eukariot','Eukaryote'],['chloroplast','cloroplat','Chloroplast'],
    ['rough','ruogh er','rough ER'],['golgi','golgi aparatus','Golgi apparatus'],
    ['chlorophyll','chlorophyl','Chlorophyll'],['membrane','cel membraine','Cell membrane']
  ]){
    assert.deepEqual(gradeSpelling(terms[id],answer,terms),{correct:true,spelling},answer);
  }
  for(const [id,answer] of [['atp','ADP'],['dna','RNA'],['dna','DAN'],['nucleus','nucleolus'],
    ['nucleolus','nucleus'],['rough','Smooth ER'],['prokaryote','eukaryote'],['golgi',''],['wall','wall']]){
    assert.deepEqual(gradeSpelling(terms[id],answer,terms),{correct:false,spelling:terms[id].name},answer);
  }
  for(const bank of [terms,extension])for(const term of Object.values(bank)){
    for(const word of [term.name,...term.aliases]){
      assert.deepEqual(gradeSpelling(term,word.toUpperCase(),bank),{correct:true},word);
    }
    for(const other of Object.values(bank)){
      if(other!==term)assert.equal(gradeSpelling(term,other.name,bank).correct,false);
    }
  }
  assert.deepEqual(gradeSpelling(extension.peroxisomes,'peroxisoms',extension),{correct:true,spelling:'Peroxisomes'});
});
test('mastery requires two consecutive successes for the same term and resets on a miss',()=>{
  const progress={};
  const mark=(id,right)=>progress[id]=advance(progress[id],right);
  mark('wall',true);
  mark('golgi',false);
  assert.deepEqual(progressGroups(progress).map(g=>g.length),[1,1,0,23]);
  assert.deepEqual(reviewIds(progress),['golgi','wall']);
  mark('wall',true);
  assert.deepEqual(progressGroups(progress)[2],['wall']);
  assert.deepEqual(reviewIds(progress),['golgi']);
  mark('wall',false);
  mark('wall',true);
  assert.deepEqual(progress.wall,{streak:1,attempts:4,misses:1});
  assert.deepEqual(progressGroups(progress)[2],[]);
  assert.equal(typedChoice('rough ER',terms),terms.rough);
  const why=explainMistake(terms.nucleus,terms.nucleolus);
  assert.match(why,/ribosomes/i);
  assert.match(why,/DNA/);
});

test('personalized practice uses each selected term once in the right bank',()=>{
  const progress={nucleus:advance(null,false),plant:advance(null,true),pores:advance(null,false)};
  assert.deepEqual(reviewIds(progress),['nucleus','plant']);
  assert.deepEqual(reviewIds(progress,true),['pores']);
  assert.deepEqual(personalizedRound(['nucleus','plant','wall'],false,{...progress,wall:advance(null,true)}).map(q=>q.format),
    ['choice','image','write']);
  for(const extra of [true,false]){
    const bank=extra?extension:terms;
    const ids=extra?Object.keys(extension):keyTerms;
    for(const history of [{},progress,Object.fromEntries(ids.map(id=>[id,{streak:2,attempts:2,misses:0}]))]){
      const queue=reviewIds(history,extra);
      const questions=personalizedRound(queue,extra);
      assert(queue.length>0&&queue.length<=5);
      assert.deepEqual(questions.map(q=>q.id),queue);
      assert.equal(new Set(queue).size,queue.length);
      for(const q of questions)assert(q.words.includes(q.id)&&q.words.every(key=>bank[key]));
    }
  }
});

test('each build starts empty and reveals every instance of the requested structure',()=>{
  for(const type of ['plant','animal']){
    const {steps,placed}=newBuild(type);
    const keys=Object.keys(layout[type]);
    assert.deepEqual(steps.map(s=>s.id).sort(),keys.slice().sort());
    const cell=build(type);
    const show=assemblyLayers(cell,type);
    const check=()=>{
      show(placed);
      cell.root.traverse(node=>{
        const id=node.userData.id;
        if(keys.includes(id))assert.equal(node.visible,placed.has(id),type+' '+id);
      });
      assert.equal(cell.nodes.traffic.visible,placed.size===keys.length);
    };
    check();
    for(const step of steps){
      assert(step.choices.includes(step.id)&&step.choices.every(id=>keys.includes(id)));
      assert.equal(new Set(step.choices).size,3);
      placed.add(step.id);
      check();
    }
    placed.clear();
    check();
    release(cell);
  }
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
test('teacher tests grade every question type against just its own bank, independently of confidence',()=>{
  for(const extra of [false,true]){
    const bank=extra?extension:terms;
    const selected=available(extra);
    for(const q of makeRound({extra,selected,count:selected.length})){
      const match=q.format==='match';
      const order=match?[...q.pairs].reverse():null;
      const answers=match?Object.fromEntries(order.map(id=>[id,bank[id].name])):null;
      const truth=q.format==='truth';
      const answer=truth?(q.id===q.test?'True':'False'):q.format==='write'?bank[q.id].name:q.id;
      for(const confidence of [undefined,0,1,2]){
        const result=gradeTestQuestion(q,{order,answers,answer,confidence},bank);
        assert.equal(result.correct,true,q.format);
        assert.equal(result.confidence,confidence);
        assert.deepEqual(result.items.map(item=>item.term.id),order||[q.id]);
        assert(result.items.every(item=>item.correct&&item.explanation&&item.solution));
      }
      if(match)answers[order[0]]=bank[order[1]].name;
      const other=q.words?.find(id=>id!==q.id);
      const wrong=truth?(answer==='True'?'False':'True'):q.format==='write'?bank[other].name:other;
      const result=gradeTestQuestion(q,{order,answers,answer:wrong},bank);
      assert.equal(result.correct,false,q.format);
      assert.equal(result.items.filter(item=>!item.correct).length,1);
      assert(result.items[0].explanation);
    }
  }
});
test('answer review shows the original picture or the correct marker for each visual question',()=>{
  const questions=makeRound({review:true,extra:false}).filter(q=>q.pins||q.format==='image')
    .concat(makeRound({extra:false,selected:['interactive'],count:19}));
  for(const q of questions){
    const result=gradeTestQuestion(q,{answer:q.id},terms);
    const key=answerKey([q],[result],terms);
    if(q.pins){
      assert(key.includes('class="key-plate'));
      assert(key.includes('>'+q.pins[q.id]+'</span>'));
    }else assert(key.includes(photo(q.id,terms[q.id].name)));
  }
});
test('teacher answer key corrects misspellings and displays free text literally',()=>{
  const q={format:'write',id:'nucleus'};
  const good=gradeTestQuestion(q,{answer:'nucelus'},terms);
  assert(good.correct);
  assert.match(answerKey([q],[good],terms),/Correct spelling · Nucleus/);
  const bad=gradeTestQuestion(q,{answer:'<b>word & word<\/b>'},terms);
  assert(!bad.correct);
  const key=answerKey([q],[bad],terms);
  assert.match(key,/&lt;b&gt;word &amp; word&lt;\/b&gt;/);
  assert.doesNotMatch(key,/<b>word/);
});
test('confidence counts only answers the student rated',()=>{
  const results=[{correct:true,confidence:0},{correct:false,confidence:0},
    {correct:true,confidence:1},{correct:false,confidence:2},{correct:true},{correct:false,confidence:null}];
  assert.deepEqual(confidenceTotals(results).map(({correct,total})=>[correct,total]),[[1,2],[1,1],[0,1]]);
  assert.match(confidenceSummary(results),/4 of 6/);
  assert.equal(confidenceSummary([{correct:true}]),'');
});
test('reverse goals cover both cells and accept every concentration that produces the requested change',()=>{
  const goals=makeOutcomeGoals();
  assert.equal(goals.length,6);
  assert.equal(new Set(goals.map(g=>g.prompt)).size,6);
  assert.equal(new Set(goals.map(g=>g.type+g.correct)).size,6);
  for(const {type,correct,start} of goals){
    assert(start>=1&&start<=9);
    assert.notEqual(simulate('osmosis',type,{outside:start}).correct,correct);
    let solutions=0;
    for(let outside=1;outside<=9;outside++){
      const trial=simulate('osmosis',type,{outside});
      const state=waterState(trial,1);
      const size=type==='plant'?state.vacuole:state.width;
      assert.equal(Math.sign(size-1),Math.sign(insideConcentration-outside));
      assert.equal(trial.correct===correct,Math.sign(size-1)===[1,0,-1][correct]);
      if(trial.correct===correct)solutions++;
    }
    assert.equal(solutions,correct===1?1:4);
  }
});
test('osmosis compares concentrations at equal initial pressure and photosynthesis uses the limiting factor',()=>{
  for(const type of ['plant','animal']){
    for(const [index,outside] of [2,5,9].entries())assert.equal(simulate('osmosis',type,{outside}).correct,index);
  }
  assert.equal(simulate('photosynthesis','plant',{light:0,carbon:60}).rate,0);
  assert.equal(simulate('photosynthesis','plant',{light:70,carbon:50}).correct,1);
  assert.equal(simulate('photosynthesis','plant',{light:80,carbon:60}).rate,60);
});

test('tonicity compares each side to the other and equal water trials keep a constant volume',()=>{
  for(const outside of [1,2,3,4,5,6,7,8,9]){
    const trial=simulate('osmosis','animal',{outside});
    assert.equal(trial.tonic,outside<5?'Hypotonic':outside>5?'Hypertonic':'Isotonic');
    assert.equal(tonicity(insideConcentration,outside),outside<5?'Hypertonic':outside>5?'Hypotonic':'Isotonic');
  }
  for(const type of ['plant','animal'])for(const exposure of ['brief','prolonged']){
    const trial=simulate('extremes',type,{flow:'equal',exposure});
    assert.equal(trial.outside,insideConcentration);
    assert.equal(trial.tonic,'Isotonic');
    assert.equal(trial.outcome,'Dynamic equilibrium');
    assert(!trial.dead&&!trial.rupture);
    for(const time of [0,.25,.5,.75,1]){
      const state=waterState(trial,time);
      assert(state.flow===0);
      assert.deepEqual([state.width,state.height,state.vacuole],[1,1,1]);
    }
  }
});

test('each lab test asks five questions supported by its own practice simulation',()=>{
  assert.throws(()=>makeLabTest('photosynthesis'),RangeError);
  for(const id of ['osmosis','extremes']){
    const questions=[];
    for(let test=0;test<9;test++){
      const round=makeLabTest(id);
      assert.equal(round.length,5);
      assert.equal(new Set(round.map(q=>q.topic)).size,5);
      if(id==='extremes')assert(round.some(q=>q.trial.rupture));
      if(id==='osmosis')assert(round.some(q=>q.trial.delta===0));
      round.forEach(markLabQuestion);
      questions.push(...round);
    }
    assert.equal(new Set(questions.map(q=>q.prompt)).size,45);
    for(const {trial,options,answer,type,explanation} of questions){
      assert.equal(trial.id,id);
      assert.equal(new Set(options).size,3);
      assert(options.includes(answer) && explanation);
      assert.equal(type,trial.plant?'plant':'animal');
      assert.equal(trial.delta,(5-trial.outside)/4);
      if(directions.includes(answer))assert.equal(answer,directions[trial.correct]);
    }
    if(id==='extremes')assert(questions.some(q=>q.trial.rupture&&q.answer==='Cytolysis'));
    if(id==='osmosis')assert(questions.some(q=>q.trial.delta===0));
  }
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
        if(incoming){
          assert.match(trial.steps[2],/\bcytolysis\b/i);
          assert.doesNotMatch(trial.result,/\blysis\b/i);
        }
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
      model.root.rotation.set(-.25,.6,0,'YXZ');
      model.movers.forEach(move=>move(1.72,id));
      world.updateMatrixWorld(true);
      const target=model.nodes[id];
      const start=target.matrixWorld.clone();
      const parent=target.parent;
      const materials=new Map();
      const specimen=parent.userData.compartment?parent:target;
      specimen.traverse(node=>{if(node.isMesh&&!node.userData.decorative)materials.set(node,node.material);});
      const samePose=()=>assert(start.elements.every((n,i)=>Math.abs(n-target.matrixWorld.elements[i])<1e-9),id+' jumped');
      const section=sectionView({world,camera,cell:model.root,target,origin:model.anchor(id),
        build,makeSection,type,id,dispose:release});
      assert.equal(section.landmarks.length,3,id);
      for(const progress of [0,.27,.52,.75,1,.52,0]){
        section.draw({dive:{progress,cut:1,elapsed:3.3*progress},zoom:1,w:754,h:510,
          panX:0,panY:0,pitch:-.18,yaw:0});
        if(progress===0)samePose();
        const visible=new Set();
        world.traverseVisible(node=>visible.add(node));
        assert.equal(visible.has(target),progress<1,id+' exterior visibility');
        if(progress===.52){
          assert(!visible.has(model.root),id+' background still visible');
          for(const node of visible)if(node.isMesh)assert(materials.has(node),id+' received a second exterior');
        }
        for(const [mesh,mat] of materials){
          assert.equal(visible.has(mesh),progress<1,id+' retained an exterior mesh after opening');
          if(progress<=.52)assert.equal(mesh.material,mat);
          else if(mesh.material!==mat)assert.equal(mesh.material.clippingPlanes.length,1);
        }
        camera.updateMatrixWorld();
        const points=section.landmarks.map((_,i)=>section.project(i));
        for(const point of points){
          assert(point.every(Number.isFinite),id+' invalid coordinates');
          if(progress===1)assert(point.every(n=>n>.03 && n<.97),id+' outside viewport');
        }
        if(progress===1)assert.equal(new Set(points.map(p=>p.join(' '))).size,3,id);
      }
      section.destroy();
      assert.equal(target.parent,parent);
      samePose();
      for(const [mesh,mat] of materials)assert.equal(mesh.material,mat);
      assert(model.root.visible);
      assert.equal(world.children.length,1);
      camera.position.set(0,0,20);
      camera.right=6;
    }
    world.remove(model.root);
    release(model);
  }
});
