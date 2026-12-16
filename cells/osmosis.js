// Qualitative teaching model. Exposure and concentration have no clinical
// thresholds here. A brief exposure ends by restoring the original solution.
const ease=t=>{const f=Math.max(0,Math.min(1,t));return f*f*(3-2*f);};
export const insideConcentration=5;
export const outsideLevels={in:1,equal:insideConcentration,out:9};
export const tonicity=(side,other)=>side===other?'Isotonic':side>other?'Hypertonic':'Hypotonic';
export function osmosisTrial(type,{outside,flow,exposure},extreme=false) {
  const plant=type==='plant';
  if(extreme)outside=outsideLevels[flow];
  const delta=(insideConcentration-outside)/4;
  const into=delta>0,brief=extreme&&exposure==='brief';
  const tonic=tonicity(outside,insideConcentration);
  const sample=plant?'Plant':'Animal';
  const conditions=`${sample} cell · Inside ${insideConcentration} (${tonicity(insideConcentration,outside)}) · Outside ${outside} (${tonic})`+
    (extreme?(brief?' · Brief':' · Prolonged'):'');
  const trial={id:extreme?'extremes':'osmosis',plant,delta,brief,tonic,conditions,outside,
    correct:delta===0?1:into?0:2};
  let outcome,result,last;
  const first=delta===0?'Water crosses the membrane in both directions at equal rates.':
    into?'The solution outside has fewer trapped particles per volume. More water enters than leaves.':
    'The solution outside has more trapped particles per volume. More water leaves than enters.';
  let middle;
  if(delta===0){
    outcome='Dynamic equilibrium';
    middle='Water still moves, but there is no net gain or loss.';
    last=plant?'The vacuole stays about the same size. The cell has little turgor pressure.':'The cell stays about the same size.';
    result=last+' The two sides start at equal pressure and have equal concentrations of solutes that cannot cross.';
  }else if(plant&&into){
    outcome='Turgor pressure';
    middle='The central vacuole fills. The membrane presses against the wall.';
    last='The wall resists stretching. Rising pressure balances the inward pull of water.';
    result='The cell becomes firm, or turgid. The wall usually prevents bursting. Water still crosses both ways when the pressure balances the difference in concentration.';
  }else if(plant){
    outcome='Plasmolysis';
    middle='The vacuole loses water. The shrinking contents cannot press firmly against the wall.';
    last='The membrane and cell contents pull away from the rigid wall. This is plasmolysis.';
    result='In this model, enough water leaves for the cell contents to shrink away from the wall. Early plasmolysis can reverse. Severe, prolonged water loss can damage or kill plant cells.';
  }else if(into){
    middle='The animal cell swells and its flexible membrane stretches.';
    if(extreme&&!brief){
      outcome='Cytolysis';
      last='The membrane bursts and the cell contents spill out. This is cytolysis.';
      result='In this model, enough water enters to burst the animal cell’s membrane and kill the cell. When cytolysis happens in a red blood cell, it is called hemolysis.';
    }else{
      outcome='Osmotic swelling';
      last='The membrane stretches. The cell is still intact.';
      result='Water enters faster than it leaves. This trial shows swelling before the membrane reaches its limit.';
    }
  }else{
    outcome='Osmotic shrinkage';
    middle='Water leaves the cell. Its contents crowd together as the membrane wrinkles.';
    last='The cell shrinks. In red blood cells, this shriveled appearance is called crenation.';
    result='The animal cell loses water and shrivels. This is osmotic shrinkage. The scalloped shape of a shrunken red blood cell is called crenation. A shrinking cell can still recover.';
    if(extreme&&!brief){
      outcome='Severe dehydration';
      last='Prolonged water loss damages this cell beyond recovery. It dies.';
      result='In this example, severe osmotic shrinkage disrupts the cell’s chemistry and leads to cell death. Crenation describes the shriveled shape of a red blood cell. It does not by itself mean the cell has died.';
    }
  }
  if(brief&&delta!==0){
    middle=plant&&!into?'The vacuole shrinks. The membrane starts to pull away from the wall.':middle;
    last='The original solution returns in time. The cell recovers its earlier volume.';
    result=plant&&!into?'Reversing early plasmolysis is called deplasmolysis. Water reenters the cell, and the membrane moves back toward the wall.':
      'The cell returns toward its original volume when the starting solution is restored. This shows how a brief change can be reversible.';
    outcome=plant&&!into?'Deplasmolysis':'Recovery';
  }
  const dead=extreme&&!plant&&!brief&&delta!==0;
  return {...trial,outcome,result,dead,rupture:dead&&into,steps:[first,middle,last]};
}

export function waterState(trial,u) {
  const {brief,plant,delta,rupture}=trial;
  const extreme=trial.id==='extremes';
  const recovery=brief?ease((u-.62)/.36):0;
  const amount=delta*ease(u/(extreme?.63:.86))*(1-recovery);
  const tear=rupture?ease((u-.63)/.14):0;
  const leak=rupture?ease((u-.65)/.35):0;
  const dry=Math.max(-amount,0),wet=Math.max(amount,0);
  const shrivel=dry*(extreme&&!brief?1:.58);
  const swell=wet*(rupture?1:.53);
  const width=plant?1+.016*wet-.24*shrivel:1+.13*swell-.24*shrivel-.095*leak;
  const height=plant?width:1+.28*swell-.29*shrivel-.19*leak;
  const vacuole=plant?1+.084*wet-.49*shrivel:1;
  const contents=plant?width:1-.22*shrivel+.032*swell;
  // Water continues moving in both directions. At equilibrium the rates match.
  const flow=brief&&u>.62?-delta*(1-recovery):delta*(1-ease((u-.42)/.55))*(1-tear);
  return {width,height,vacuole,contents,shrivel,swell,flow,tear,leak};
}
