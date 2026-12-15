import * as T from './vendor/three.module.min.js';

import { waterState } from './osmosis.js';
export const duration=12;
const geneticMessage=[
  'A short stretch of DNA holds instructions for making a protein.',
  'The cell copies those instructions into a pink RNA strand.',
  'The RNA leaves through a pore. The original DNA stays in the nucleus.',
];
export const steps={
  nucleus:geneticMessage,chromosomes:geneticMessage,envelope:geneticMessage,
  nucleolus:['The nucleolus makes a kind of RNA.','Proteins and RNA fit together here.','The two ribosome parts leave the nucleus separately.'],
  nucleoplasm:['The fluid inside the nucleus surrounds its DNA.','Small molecules move through this fluid in different directions.','The nuclear membrane separates this fluid from the cytoplasm.'],
  ribosomes:['A ribosome fits around an RNA message.','It reads the instructions and joins amino acids one by one.','The chain folds into a working protein.'],
  rough:['Ribosomes build proteins along these blue folds.','A protein folds inside the rough ER.','A small sac carries the protein to the Golgi apparatus.'],
  golgi:['A sac brings a protein to the Golgi apparatus.','The Golgi modifies and sorts the protein.','A new sac carries this protein to the cell membrane for release.'],
  smooth:['The smooth ER joins building blocks to make lipids.','Each of these membrane lipids has a head and two tails.','The new lipids become part of a membrane.'],
  mitochondria:['Green food fragments and oxygen (red pairs) enter the mitochondrion.','Energy from breaking down food helps join ADP and phosphate to make ATP.','Gold ATP carries energy to the cell. Respiration also produces CO₂ and water.'],
  chloroplast:['Chlorophyll absorbs light. Water (blue) and CO₂ (red–gray–red) enter.','Light powers the splitting of water, releasing oxygen (red pairs).','The chloroplast uses captured energy and carbon from CO₂ to build sugars (green).'],
  lysosome:['A worn-out protein enters a lysosome.','Digestive enzymes cut the protein into smaller pieces.','The small pieces return to the cell for reuse.'],
  membrane:['Water molecules approach the flexible membrane.','Water can cross the membrane in both directions.','A larger molecule cannot pass freely through the membrane.'],
  wall:['Water enters the plant cell.','The central vacuole fills and pushes outward.','The rigid wall limits swelling and supports the cell.'],
  vacuole:['A vacuole stores water and dissolved substances.','Watch water enter the storage compartment.','The vacuole grows as it takes in water.'],
  cytoplasm:['Many different molecules share the fluid outside the nucleus.','Some drift with the fluid. Others travel in small sacs.','Molecules reach places where the cell uses them.'],
};

// Share paths, rates and directions between the 3D and canvas laboratories.
export function trialSymbols(trial,time,state,draw){
  if(trial.id==='photosynthesis'){
    const {light,carbon,rate}=trial;
    for(let i=0;i<10;i++){
      const f=(time*.38+i*.41)%1;
      const fade=Math.min(1,f*10,(1-f)*10);
      if(i<light/10)draw('lightRay',1.4*(f-1)+(i%4)*.3,1.96*(1-f),.57,.037*fade);
      if(i<carbon/10)draw('carbonDioxide',1.78*(1-f),1.29*(f-1)+.25*Math.cos(i),.58,.091*fade);
      if(i<rate/10)draw('oxygen',1.49*f+.24*Math.sin(time+i),1.24*f+.15*Math.cos(i),.68,.091*fade);
    }
    for(let i=0;i<5;i++){
      const f=(i*.21+time*.24)%1;
      draw('water',1.66*(f-1),(f-1)*1.32,.51,.098*Math.min(1,f*10,(1-f)*10));
    }
    return;
  }
  const {width,height,flow,tear}=state;
  // Preserve each molecule's direction as the net flow changes. Particles
  // fade in and out so that water moves both ways even at equilibrium.
  for(let i=0;i<20;i++){
    const dir=i%2?1:-1, amount=Math.min(1,Math.max(0,6-4*dir*flow-Math.floor(i/2)));
    const f=(i*.273+time*.176)%1;
    const side=i%4<2?1:-1, position=Math.sin(i*2.39)*.68;
    const x=side*(trial.plant?4.55:4.8*Math.sqrt(1-position**2))*width+side*dir*(f-.5)*3.59;
    draw('water',x,position*3.45*height,.86,.119*amount*(1-tear)*Math.min(1,f*12,(1-f)*12));
  }
}

// The actors sit in the cell coordinate system, so rotating or zooming keeps
// the paths, membranes and camera target together. Reuse one pool across clips.
export function createProcesses(root,nodes,type,anchor) {
  const actors=new T.Group();
  root.add(actors);
  const vec=(x,y,z=0)=>new T.Vector3(x,y,z);
  const point=(p,x=0,y=0,z=0)=>p.clone().add(vec(x,y,z));
  const at=id=>root.worldToLocal(anchor(id));
  const clamp=t=>Math.min(1,Math.max(0,t));
  const smooth=t=>clamp(t)**2*(3-2*clamp(t));
  const mix=(a,b,t)=>a.clone().lerp(b,smooth(t));
  const {sin,cos,PI}=Math;
  const geometry=new T.SphereGeometry(1,16,12);
  const colors={gold:0xffbb19,pearl:0xffefb6,pink:0xff347f,green:0x23f6a2,
    aqua:0x31caff,red:0xfd4f39,carbon:0x575568,violet:0xb264fc,blue:0x576eff};
  const materials=Object.fromEntries(Object.entries(colors).map(([key,color])=>
    [key,new T.MeshPhongMaterial({color,emissive:color,emissiveIntensity:.26,specular:0xeee6ce,shininess:43})]));
  const shell=new T.MeshPhongMaterial({color:0x6edffe,opacity:.31,transparent:true,
    shininess:72,specular:0xaaffff,depthWrite:false});
  const pool=Array.from({length:96},(_,i)=>{
    const m=new T.Mesh(geometry,i===0?shell:materials.gold);
    m.userData.decorative=true;
    actors.add(m);
    return m;
  });
  const plant=type==='plant';
  const restingSize=nodes.cytoplasm.scale.clone();
  let next;
  function dot(p,r,color) {
    const obj=pool[next++];
    obj.visible=r>.001;
    obj.position.copy(p);
    obj.scale.setScalar(Math.max(.001,r));
    obj.material=color==='shell'?shell:materials[color];
    obj.rotation.set(0,0,0);
    return obj;
  }
  function water(p,r){
    dot(p,r,'aqua');
    for(const sign of [1,-1])dot(point(p,sign*r*.84,r*.65,.01),r*.51,'pearl');
  }
  function oxygen(p,r){
    dot(p,r,'red');
    dot(point(p,1.43*r,.42*r),r,'red');
  }
  function carbonDioxide(p,r){
    dot(p,r,'carbon');
    for(const sign of [-1,1])dot(point(p,sign*r*1.43,sign*r*.34),r*.86,'red');
  }
  function lightRay(p,r){
    const beam=dot(p,r,'gold');
    beam.scale.y*=6;
    beam.rotation.z=.57;
  }
  const symbol={water,lightRay,oxygen,carbonDioxide};
  function pack(p,time,size=1) {
    for(let j=0;j<10;j++){
      const a=j*.76+time;
      dot(point(p,.14*size*cos(a),.12*size*sin(a),.105*size*sin(a*2)),.095*size,j%4?'green':'aqua');
    }
  }
  function update(action) {
    actors.visible=!!action;
    nodes.traffic.visible=!action;
    nodes.vacuole.scale.setScalar(1);
    nodes.contents.scale.setScalar(1);
    nodes.cytoplasm.scale.copy(restingSize);
    nodes.membrane.scale.setScalar(1);
    nodes.stress.setScalar(0);
    for(const child of nodes.membrane.children)if(child.isInstancedMesh)child.visible=true;
    if(!action)return;
    const {id,time}=action;
    const u=time/duration;
    next=0;
    if(action.trial){
      const chloroplast=id==='photosynthesis';
      const origin=chloroplast?at('chloroplast'):vec(0,0);
      const state=chloroplast?null:waterState(action.trial,u);
      trialSymbols(action.trial,time,state,(key,x,y,z,r)=>symbol[key](point(origin,x,y,z),r));
      if(state){
        const {width,height,vacuole,contents,shrivel,swell,tear,leak}=state;
        nodes.membrane.scale.set(width,height,1);
        nodes.cytoplasm.scale.set(width*restingSize.x,height*restingSize.y,1);
        nodes.contents.scale.setScalar(contents);
        nodes.vacuole.scale.setScalar(vacuole);
        nodes.stress.set(shrivel,tear,swell);
        for(const child of nodes.membrane.children)if(child.isInstancedMesh)child.visible=plant||(!tear&&!shrivel);
        if(tear){
          // Soluble contents escape locally through a tear. The whole cell
          // does not fly apart, and plant cells retain their rigid wall.
          for(let i=0;i<36;i++){
            const f=clamp((u-.64-(i%7)*.016)*3.9),a=i*2.39996;
            const reach=f*(1.67+1.71*(.5+.5*sin(i*7)));
            const p=vec(3.88+reach,.24+sin(a)*(.28+reach*.63),.21+cos(a)*reach*.38);
            dot(p,(.076+.046*cos(3*a))*smooth(f*8)*(1-.27*leak),['aqua','green','gold','pink'][i%4]);
          }
        }
      }
      for(let i=next;i<pool.length;i++)pool[i].visible=false;
      root.updateMatrixWorld();
      return root.localToWorld(origin);
    }
    let center=at(id);
    const nucleus=at('nucleus'),radius=nodes.nucleus.scale.x;
    if(steps[id]===geneticMessage || id==='nucleolus' || id==='nucleoplasm'){
      const origin=id==='nucleolus'?at('nucleolus'):point(nucleus,-.48,.04,.78);
      const angle=plant?Math.PI/3.5:Math.PI/7;
      const gate=point(nucleus,radius*.984*cos(angle),radius*.984*sin(angle),radius*.535);
      const outside=point(gate,1.21,plant?.84:.69,.22);
      center=mix(point(nucleus,0,0,.34),point(gate,.32,0,.12),(u-.55)*2.5);
      if(id==='nucleoplasm'){
        for(let i=0;i<26;i++){
          const a=i*5.29+time*.31+sin(i*13+time*.9)*.34, r=(.69+.093*sin(i*2+time))*radius;
          dot(point(nucleus,cos(a)*r,sin(a)*r,.72+.084*sin(a+time)),.045,i%3?'aqua':'gold');
        }
      } else if(id==='nucleolus'){
        for(let i=0;i<16;i++){
          const a=i*2.4,d=.93-.76*smooth(u*2);
          const p=point(origin,d*cos(a),d*sin(a),.48);
          const exit=mix(gate,outside,(u-.73-i%2*.14)*7);
          dot(mix(p,point(exit,.097*cos(a),.097*sin(a),.13), (u-.4-i%2*.11)*3.3),.091,i%2?'violet':'pink');
        }
      } else {
        for(let i=0;i<14;i++){
          const a=i*.55, y=(i-7)*.079;
          for(const side of [-1,1])dot(point(origin,side*.12*sin(a),y,side*.12*cos(a)),.049,side===1?'aqua':'gold');
          const start=point(origin,.2,y,.25);
          const segment=mix(mix(start,point(gate,0,0,.13),(u-.46-i*.014)*4.2),point(outside,.078*sin(a+time),y,.1*cos(a)),(u-.68-i*.012)*5.6);
          dot(segment,.062*smooth(u*6-i*.106-.66),'pink');
        }
      }
    } else if(id==='ribosomes'){
      const p=point(center,0,0,.48);
      for(let i=0;i<19;i++)dot(point(p,i*.107-1+.36*sin(time*.6),-.13+.059*sin(i*.73),-.12),.068,'pink');
      for(let i=0;i<14;i++){
        const f=clamp((u-.13)*1.7-i*.047);
        const chain=point(p,Math.max(0,f)*1.33,.21*sin(f*6+.62*time),.13);
        const a=i*1.1+time*.66;
        const folded=point(p,1.29+.19*cos(a),.37+.18*sin(a),.14+.11*cos(2*a));
        dot(mix(chain,folded,(u-.72)*4),.084*smooth(f*8),i%3?'green':'gold');
      }
      center.x+=.39;
    } else if(id==='rough'||id==='golgi'||id==='cytoplasm'){
      const start=point(at('rough'),.11,.27,.89);
      const middle=point(at('golgi'),0,.06,.72);
      const edge=vec(plant?-1.86:1.21,plant?-2.92:-3.28,.1);
      const first=smooth(id==='rough'?(u-.54)*2.4:id==='cytoplasm'?u*2:u*2.97);
      const second=smooth(id==='rough'?0:id==='cytoplasm'?(u-.5)*2:(u-.63)*3.22);
      const via=plant?vec(-1.16,.09,.98):vec(.84,1.41,1.13);
      const parcel=new T.QuadraticBezierCurve3(start,via,middle).getPoint(first).lerp(edge,second);
      // Route a carrier around the nucleus, then merge with the plasma
      // membrane. In a plant the released cargo stays inside the cell wall.
      parcel.x+=(plant?.55:1.04)*sin(first*PI);
      parcel.z+=.51*sin(first*PI)+.19*sin(second*PI);
      const size=id==='rough'?smooth(.12+u*1.99):1;
      dot(parcel,(.21+.12*size)*smooth(size*1.4)*(1-.91*second**8),'shell');
      pack(point(parcel,0,-(plant?.21:.69)*smooth((u-.92)*12)*second,0),time*.51,plant?size*(1-.52*second):size);
      center=parcel.clone();
      if(id==='cytoplasm'){
        for(let i=0;i<22;i++)dot(point(parcel,1.52*sin(i*11+time*.46),.97*cos(i*5+time*.36),.16*sin(time+i)),.061,i%2?'gold':'aqua');
      }
    } else if(id==='smooth'){
      const dest=at('membrane');
      for(let i=0;i<8;i++){
        const target=point(dest,.04,(i-3.5)*.16,.33);
        const origin=point(center,.38*sin(i*2),.6*cos(i*2),.54);
        const p=mix(origin,target,(u-.47-i*.027)*2.9);
        dot(p,.085,'aqua');
        for(const sign of [-1,1])for(let j=1;j<4;j++)
          dot(point(p,j*.071,.035*sign*(1.9-smooth(u*3)),0),.035,'blue');
      }
      center=mix(center,dest,u);
    } else if(id==='chloroplast'||id==='mitochondria'){
      const green=id==='chloroplast';
      // Symbols distinguish roles. Neither their counts nor their positions
      // represent individual atoms being converted into another element.
      for(let i=0;i<6;i++){
        const angle=i*1.04+.28;
        const p=point(center,.56*cos(angle),.22*sin(angle),.56);
        const f=clamp((u-.02*i)*2.66);
        const arriving=mix(point(p,1.35*cos(angle),1.26*sin(angle),.29),p,f);
        const size=1-smooth((u-.38-i*.018)*9);
        if(green){
          lightRay(mix(point(p,-1.12,1.96,.44),p,f),.043*size);
          if(i%2)water(arriving,.114*size);
          else carbonDioxide(arriving,.11*size);
        } else if(i%2)oxygen(arriving,.106*size);
        else for(let j=-1;j<=1;j++)dot(point(arriving,.12*j,.05*j*j),.095*size,'green');
        if(!green&&i%3===0){
          // Two phosphate groups on ADP and a separate phosphate join.
          const radius=.085*smooth((u-.28)*10)*(1-smooth((u-.58)*10));
          for(let j=0;j<3;j++)dot(point(p,(j-1)*.14+(j===2?.51*(1-smooth((u-.36)*4)):0),0,.11),radius,'gold');
        }
        const progress=clamp((u-(green?(i%2?.45:.65):.59)-i*.008)*3.02);
        const output=point(p,progress*1.35*cos(angle),progress*1.14*sin(angle),.11);
        const r=.1*smooth(progress*7);
        if(green){
          if(i%2)oxygen(output,r);
          else for(let j=0;j<6;j++)dot(point(output,.135*cos(j*PI/3),.135*sin(j*PI/3),.05*sin(time+j)),r*.83,'green');
        } else if(i%3===1)water(output,r);
        else if(i%3===2)carbonDioxide(output,r);
        else {
          for(let j=-1;j<=1;j++)dot(point(output,.14*j,0),r,'gold');
          dot(point(output,-.232,-.068),r*.77,'pearl');
        }
      }
    } else if(id==='lysosome'){
      const p=point(center,0,0,.54);
      for(let i=0;i<15;i++){
        const a=i*2.41,d=.15+.052*sin(time*2+i)+1.2*smooth((u-.5-i*.015)*3.3);
        const incoming=mix(point(p,-1.53,.55,.08),p,u*3);
        dot(point(incoming,d*cos(a),d*sin(a),.09*sin(i)),.092,i%3?'green':'aqua');
      }
      for(let i=0;i<6;i++)dot(point(p,.23*cos(i+time),.23*sin(i+time),.07),.085*smooth(u*4)*smooth((1-u)*3),'violet');
    } else if(id==='membrane') {
      for(let i=0;i<12;i++){
        const f=(time*.2+i*.29)%1,dir=i%2?-1:1;
        const p=point(center,(f-.5)*3.43*dir,.69*sin(i*2.4)+.11*cos(time+i),.35);
        water(p,.081);
      }
      const blocked=point(center,-.34-1.4*Math.abs(cos(PI*u*1.6)),.16,.37);
      pack(blocked,time*.36);
    } else {
      const vac=at('vacuole');
      const size=plant?2.08:.63;
      nodes.vacuole.scale.setScalar(.79+.31*smooth((u-.21)*1.72));
      center=id==='wall'?mix(vac,point(center,-1,-.59,0),u):vac;
      for(let i=0;i<16;i++){
        const a=i*2.4;
        const f=(time*.23+i*.39)%1;
        const radius=size*(1.51-f);
        const p=point(vac,radius*cos(a),radius*.84*sin(a),.46+.18*sin(time+i));
        water(p,.082*(1-smooth((f-.74)*4)));
      }
    }
    for(let i=next;i<pool.length;i++)pool[i].visible=false;
    return root.localToWorld(center);
  }
  return update;
}
