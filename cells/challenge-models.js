// Coordinates for labels are local to their own meshes, including moving cargo.
// Each cutaway has a distinct scale. Only the optional explorer imports these models.
import * as T from './vendor/three.module.min.js';
import { extension } from './extension.js';
import { patch } from './surfaces.js';

const tau=Math.PI*2;
const {cos,sin}=Math;
const sequence=(n,fn)=>Array.from({length:n},(_,i)=>fn(i/n,i));
function model(name,parts,captions,build) {
  return {name,parts,captions,build,
    label:id=>extension[id].name,
    color:id=>'#'+parts[id][3].toString(16).padStart(6,'0')};
}

// A curved, open shell with a lit rim and suspended granules.
function cutaway(ctx,owner,[rx,ry,rz],color,accent) {
  const {mesh,surface,tube,bead,rand}=ctx;
  mesh(owner,patch(100,32,(u,v)=>{
    const a=u*tau,b=v*Math.PI*.53;
    return [rx*sin(b)*cos(a),ry*sin(b)*sin(a),-rz*cos(b)];
  }),surface(color,.82));
  tube(owner,sequence(86,t=>[rx*cos(t*tau),ry*sin(t*tau),.11]),.095,accent,true);
  sequence(880,()=>{
    const r=Math.sqrt(rand())*.995,a=rand()*tau;
    bead(owner,[rx*r*cos(a),ry*r*sin(a),-rz*Math.sqrt(1-r*r)+rand()*.28],.01+.055*rand()**2,accent);
  });
}
const animal=model('Animal cell',{
  cytoskeleton:[-.2,-1.85,.24,0x169bc1],centrioles:[0,0,.15,0xf7b945],
  centrosome:[-.66,.82,.05,0xd5732e],tubules:[2.9,1.29,.12,0x20c4cf],
  filaments:[-2.26,2.48,.25,0xfa6190],intermediate:[2.8,-1.64,.08,0x9566ec],
  vesicle:[0,0,0,0x3990df],peroxisomes:[0,0,0,0x26ae74],endosomes:[0,0,0,0xec508c],
  proteasomes:[0,0,0,0xdb7937],droplets:[0,0,0,0xf4b113],
},[['filaments',0,.2],['centrioles',0,.4],['endosomes',0,.73],['tubules',1,.24],['peroxisomes',1,.51],['droplets',1,.8]],ctx=>{
  const {group,root,egg,tube,surface,bead,movers,floating,rand}=ctx;
  cutaway(ctx,root,[4.8,3.31,1.9],0x105783,0x58bed7);
  const nucleus=group(root,[-2.08,.38,-.52]);
  egg(nucleus,[0,0,0],[1.25,1.26,.88],surface(0x733eb6,.82));
  sequence(280,t=>bead(nucleus,[1.18*cos(t*tau),1.2*sin(t*tau),.22+rand()*.11],.032+rand()*.052,0xb58ae4));
  const network=group(root,[0,0,0],'cytoskeleton');
  const rails=group(network,[0,0,0],'tubules');
  const tracks=[];
  sequence(22,(t,i)=>{
    const a=t*tau, x=4.44*cos(a),y=3.04*sin(a);
    const knots=[[-.54,.41,.02],[x*.3-.41,y*.33+.37,.11],[x*.72-.21,y*.76+.26,.13],[x,y,.02]];
    const track=tube(rails,knots,.045,i%2?0x12abbc:0x32dccc).geometry.parameters.path;
    tracks.push(track);
    sequence(44,(u,j)=>bead(rails,track.getPoint(u).toArray(),.052,j%2?0x2bbfcd:0x69fbdf));
  });
  const cords=group(network,[0,0,0],'intermediate');
  sequence(12,(t,i)=>{
    const a=t*tau,b=a+2.55;
    sequence(3,(u,j)=>tube(cords,sequence(47,s=>{
      const x=4.45*(cos(a)*(1-s)+cos(b)*s),y=3*(sin(a)*(1-s)+sin(b)*s);
      return [x+.18*sin(11*s+i),y+.2*cos(11*s+i)+.033*cos(s*69+u*tau),-.14+.033*sin(s*69+u*tau)];
    }),.021,j?0xaa6bed:0xe5aff4));
  });
  const cortex=group(network,[0,0,0],'filaments');
  for(let j=0;j<5;j++){
    const r=.92+j*.011;
    tube(cortex,sequence(160,t=>[4.8*r*cos(t*tau),3.3*r*sin(t*tau),.04+.07*sin(t*64+j)]),.026,j%2?0xff5683:0xd22e65,true);
    sequence(260,t=>bead(cortex,[4.8*r*cos(t*tau),3.3*r*sin(t*tau),.04+.07*sin(t*64+j)],.036,0xfb739b));
  }
  const region=group(root,[0,0,0],'centrosome');
  egg(region,[-.55,.41,.12],[.9,.72,.34],surface(0xe28136,.52,.36));
  for (const j of [0,1]) {
    const barrel=group(root,j?[-.22,.4,.52]:[-.89,.43,.59],'centrioles');
    barrel.rotation.set(.42,.46,.53+j*Math.PI/2);
    sequence(9,u=>sequence(3,(v,k)=>{
      const angle=u*tau+v*.51;
      const x=.22*cos(angle),z=.22*sin(angle);
      tube(barrel,[[x,-.41,z],[x,0,z],[x,.41,z]],.035,k?0xffc243:0xff8e2e);
    }));
  }
  const cargo=group(root,[0,0,0],'vesicle');
  egg(cargo,[0,0,0],.32,surface(0x52a9ff,.23,.47));
  sequence(16,()=>bead(cargo,[rand()*.3-.15,rand()*.3-.15,rand()*.28-.1],.068,0xfee491));
  movers.push(t=>{ cargo.position.copy(tracks[3].getPoint(.55-.32*cos(t*.83)));cargo.position.z+=.54; });
  function organelle(id,pos,r,color,inner) {
    const obj=group(root,pos,id);
    egg(obj,[0,0,0],r,surface(color,.34,.51));
    sequence(52,()=>{
      const angle=tau*rand(),d=r*Math.sqrt(rand())*.8;
      bead(obj,[d*cos(angle),d*sin(angle),rand()*r*.43],r*rand()*.19+.016,inner);
    });
    floating(obj,.075);
    return obj;
  }
  const peroxide=organelle('peroxisomes',[2.74,.15,.37],.61,0x3ed68e,0xc9f54b);
  for(let i=-2;i<=2;i++)tube(peroxide,[[i*.08,-.27,.2],[i*.08,.27,.2]],.045,0x13846a);
  const endosome=organelle('endosomes',[-2.86,-1.52,.39],.62,0xef387c,0xff90b0);
  sequence(6,t=>egg(endosome,[.32*cos(t*tau),.32*sin(t*tau),.19],.14,0x9b2572));
  const store=group(root,[1.6,-1.68,.21],'droplets');
  egg(store,[0,0,0],.55,surface(0xffac19,.22));
  egg(store,[.64,.24,.12],.28,0xffcc41);
  egg(store,[-.32,-.56,.07],.19,0xfda316);
  floating(store,.06);
  const shred=group(root,[.53,1.98,.34],'proteasomes');
  shred.rotation.set(.48,.14,-.67);
  sequence(4,(u,i)=>sequence(7,t=>egg(shred,[.24*cos(t*tau),i*.19-.27,.24*sin(t*tau)],[.13,.14,.13],i===0||i===3?0xff9d45:0xe84724)));
  tube(shred,sequence(16,t=>[.11*sin(13*t),.25+t*.75,.11*cos(13*t)]),.042,0xff7493);
});

const nucleus=model('Nucleus',{
  pores:[-1.53,2.6,.23,0xfbc151],lamina:[-2.7,-1.04,.13,0x42c7d8],
  chromatin:[.99,1.32,.45,0x9663dc],nucleosomes:[1.58,-1.38,.69,0xf44d87],
},[['pores',0,.22],['lamina',0,.72],['chromatin',1,.29],['nucleosomes',1,.72]],ctx=>{
  const {root,group,bead,egg,tube,loop,movers}=ctx;
  cutaway(ctx,root,[3.17,3.17,2.7],0x592392,0xc685fc);
  loop(root,2.9,.08,.105,0xae64f5);
  const gates=group(root,[0,0,0],'pores');
  sequence(18,t=>{
    const p=group(gates,[3*cos(t*tau),3*sin(t*tau),.23]);
    loop(p,.186,0,.052,0xea874a);
    sequence(8,u=>egg(p,[.193*cos(u*tau),.193*sin(u*tau),.06],.08,0xffcd68));
  });
  const lamina=group(root,[0,0,0],'lamina');
  sequence(20,t=>tube(lamina,sequence(26,u=>{
    const a=t*tau+u*.61,r=2.6+.21*cos(u*9);
    return [r*cos(a),r*sin(a),.1*sin(13*u)];
  }),.034,0x4bcadd));
  const genome=group(root,[0,0,0],'chromatin');
  sequence(7,(u,i)=>{
    const strand=sequence(80,t=>{
      const a=u*tau+t*1.16, r=1.68+.44*sin(t*16+i)+.18*cos(t*47);
      return [r*cos(a),r*sin(a),.09+.18*sin(t*23+i)];
    });
    tube(genome,strand,.064,i%2?0xac64f0:0x7c40c9);
    strand.forEach((p,j)=>bead(genome,p,.087,j%2?0xc592ff:0x963de5));
  });
  // Enlarged DNA winding around histone bundles across the cut surface.
  const spool=group(root,[0,0,0],'nucleosomes');
  const chain=[];
  for(let i=-2;i<=2;i++) {
    const p=group(spool,[i*.85,-i*.53-.32,.61]);
    sequence(8,(t,j)=>egg(p,[.19*cos(t*tau*2),j>3?.11:-.11,.19*sin(t*tau*2)],.159,0xe9458e));
    sequence(42,t=>{const a=1.76*t*tau;chain.push([p.position.x+.36*cos(a),p.position.y+.26-t*.52,.61+.36*sin(a)]);});
  }
  tube(spool,chain,.043,0xffc081);
  movers.push(t=>spool.rotation.z=.042*sin(t*.62));
  const msg=group(gates,[-1.5,2.59,.08]);
  sequence(7,t=>bead(msg,[.04*sin(11*t),.04*cos(11*t),t*.68],.069,0x9afad6));
  movers.push(t=>msg.position.z=1.55*sin(t*1.05));
});

const tissue=model('Cell surface',{
  cilia:[-2.21,2.44,.29,0x4fcbeb],glycocalyx:[2.43,1.75,.45,0x82d677],
  junctions:[0,.25,.24,0xef5985],extracellular:[.88,-2.43,0,0xa787dc],
},[['cilia',0,.23],['glycocalyx',1,.23],['junctions',0,.58],['extracellular',1,.78]],ctx=>{
  const {root,group,tube,bead,egg,movers,surface,rand}=ctx;
  const hairs=group(root,[0,0,0],'cilia');
  const coat=group(root,[0,0,0],'glycocalyx');
  const joins=group(root,[0,0,0],'junctions');
  const mat=group(root,[0,0,0],'extracellular');
  for(const sign of [-1,1]){
    const cell=group(root,[2.32*sign,-.22,-.28]);
    const corners=sequence(86,t=>{
      const edge=v=>Math.sign(v)*Math.abs(v)**.27;
      return [1.98*edge(cos(t*tau)),1.64*edge(sin(t*tau)),.15];
    });
    for(let j=0;j<4;j++)tube(cell,corners.map(([x,y,z])=>[x,y,z-j*.22]),.134,0x3899b4,true);
    egg(cell,[0,0,-.4],[2.12,1.81,.91],surface(0x164986,.65));
    egg(cell,[0,-.18,.3],[.83,.79,.29],0x7c59c8);
    sequence(300,()=>bead(cell,[rand()*3.4-1.7,rand()*2.88-1.44,.43],.023+rand()*.045,0x6cb9d5));
    sequence(35,(t,i)=>{
      const x=sign*(.56+t*3.55);
      const hair=group(hairs,[x,1.39,-.25+(i%2)*.44]);
      const h=1.27+rand()*.49;
      tube(hair,[[0,0,0],[.14,.5,.01],[.02,h*.84,.09],[-.19,h,.16]],.039,0x72dafe);
      movers.push(time=>hair.rotation.z=.26*sin(time*3.24+x*2.4));
      const glycan=group(coat,[x,1.41,.35]);
      tube(glycan,[[0,0,0],[0,.21,0],[.04,.4,.12]],.024,0x74bf55);
      sequence(4,a=>bead(glycan,[.09*cos(a*tau),.29+.13*sin(a*tau),.12],.058,0xbcfa79));
    });
  }
  sequence(8,(t,i)=>{
    const y=t*2.41-1.21;
    tube(joins,[[-.43,y,.05],[0,y,.05],[.43,y,.05]],.085,0xef5985);
    for(const x of [-.28,.28])egg(joins,[x,y,.05],[.14,.16,.22],i%2?0xff84aa:0xeb5889);
  });
  sequence(25,(t,i)=>tube(mat,sequence(28,s=>[s*9.2-4.45,-2.6+.43*sin(s*12+i*2)+.16*sin(s*17+t*14),.51*cos(s*11+i)]),
    .047,i%2?0x8663cd:0xc18fed));
});

const leaf=model('Leaf cell',{
  thylakoids:[-2.89,1.18,.35,0x8bdf42],grana:[.26,.12,.48,0x17914a],
  stroma:[-1.44,-1.19,.05,0xc1db65],plasmodesmata:[3.23,.17,0,0x2aa1ac],
},[['thylakoids',0,.22],['stroma',0,.7],['grana',1,.23],['plasmodesmata',1,.7]],ctx=>{
  const {root,group,egg,bead,tube,mesh,surface,movers,rand}=ctx;
  const plastid=group(root,[0,0,0]);
  plastid.userData.compartment=true;
  const fluid=group(plastid,[0,0,0],'stroma');
  const organelle=group(fluid,[-1.36,0,-.19]);
  cutaway(ctx,organelle,[3.29,2.35,1.34],0x468e37,0xceeb72);
  egg(organelle,[0,0,-.41],[3.1,2.14,.4],surface(0x94ca3d,.63));
  const stacks=group(plastid,[0,0,0],'grana');
  const single=group(plastid,[0,0,0],'thylakoids');
  const rows=[[-2.89,.13,8],[-1.32,.43,6],[.26,.12,9]];
  for (const [x,y,n] of rows){
    for(let i=0;i<n;i++){
      const h=y+i*.26-.89;
      const disk=group(i===n-1 && x===-2.89?single:stacks,[x,h,.17]);
      egg(disk,[0,0,0],[.68,.125,.55],i%2?0x148e45:0x26b54d);
      sequence(50,t=>bead(disk,[.65*cos(t*tau),.043,.52*sin(t*tau)],.032,0xc4e855));
    }
  }
  for(let i=0;i<3;i++)tube(stacks,[[-2.86,i*.48-.61,.02],[-1.45,i*.48-.41,-.13],[.23,i*.48-.6,.08]],.062,0x4bd680);
  const bridge=group(root,[0,0,0],'plasmodesmata');
  // An adjoining wall section is shown beside the chloroplast.
  for(const x of [2.9,3.46]){
    mesh(root,new T.BoxGeometry(.49,5.29,1.06),surface(0x7b9b3c,.9),[x,0,-.65]);
    sequence(24,t=>tube(root,sequence(10,u=>[x+t*.5-.24+.035*cos(u*21+t*5),u*5.82-2.64,-.09]),.031,t>.5?0x99cc56:0xbee667));
  }
  for(const y of [-1.67,.17,1.65]){
    tube(bridge,[[2.38,y,.06],[3.2,y,.07],[4.15,y,.06]],.22,surface(0x2eac92,.37,.66));
    tube(bridge,[[2.3,y,.15],[3.2,y,.15],[4.11,y,.15]],.045,0x1f7374);
    const particle=egg(bridge,[2.35,y,.28],.092,0xffd373);
    movers.push(t=>particle.position.x=3.21+sin(t*1.3+y)*1.12);
  }
  sequence(220,()=>bead(fluid,[-3+rand()*3.46,rand()*2.72-1.38,-.05],.026+rand()*.025,0xf8ee8b));
});

const energy=model('Mitochondrion',{
  cristae:[-1.46,.47,.49,0xff9a32],matrix:[2.3,-.36,-.31,0xdd5329],
},[['cristae',0,.27],['matrix',1,.71]],ctx=>{
  const {root,group,mesh,tube,bead,movers,surface,egg,rand}=ctx;
  const organelle=group(root,[0,0,0]);
  organelle.userData.compartment=true;
  const folds=group(organelle,[0,0,0],'cristae');
  const fluid=group(organelle,[0,0,0],'matrix');
  cutaway(ctx,organelle,[4.56,2.47,1.78],0xcb401c,0xff8d45);
  cutaway(ctx,fluid,[4.27,2.17,1.55],0x932416,0xffb63d);
  for(let i=0;i<12;i++){
    const step=i%2?-1:1;
    const x=(i-5.5)*.68,h=2.11*Math.sqrt(1-(x/4.27)**2);
    const pt=(t,u)=>{
      const w=.13*sin(t*7+.63*i)+.09*sin(12*t+3*u);
      return [x+w+.11*cos(u*4),step*h*(1-t*1.54),.4-u*(1.57-.69*(x/4)**2)+.11*sin(t*4+i)];
    };
    mesh(folds,patch(53,14,pt),surface(0xf76419,.63));
    tube(folds,sequence(36,t=>pt(t,0)),.093,0xffb244);
    sequence(20,t=>bead(folds,pt(t,0),.075,0xffd77e));
  }
  sequence(40,t=>{
    const a=t*tau,x=3.73*cos(a)*rand(),y=1.75*sin(a)*rand();
    const protein=egg(fluid,[x,y,-.47],.05+rand()*.082,0xf58239);
    movers.push(s=>protein.position.y=y+.13*sin(s*1.3+t*54));
  });
});

const bacteria=model('Bacterium',{
  plasmids:[-2.76,.35,.16,0xf35b91],pili:[-2.61,2.32,-.14,0x49c3bf],
  capsule:[1.54,1.69,.04,0xedb84c],flagellum:[1.48,.465*sin(5),.465*cos(5),0x51d4d3],
  mesosomes:[-1.41,-1.09,.25,0xd55234],
},[['pili',0,.2],['plasmids',0,.66],['capsule',1,.25],['flagellum',1,.68]],ctx=>{
  const {root,group,tube,bead,movers,rand,mesh,surface}=ctx;
  const coat=group(root,[0,0,0],'capsule');
  const boundary=(t,r)=>[3.51*Math.sign(cos(t))*Math.abs(cos(t))**.61*r-.84,1.86*r*sin(t),.04];
  mesh(root,patch(112,30,(t,r)=>{
    const p=boundary(t*tau,.9*sin(r*1.6));
    p[2]=-1.66*cos(r*1.6);
    return p;
  }),surface(0x0c6974,.88));
  for(const [size,color,r] of [[1.04,0xf4b745,.24],[.936,0xf0883e,.075],[.86,0x48c7c4,.12]]){
    tube(coat,sequence(86,t=>boundary(t*tau,size)),r,surface(color,.55,.71),true);
  }
  sequence(1500,t=>bead(coat,boundary(t*tau,.93+rand()*.165),.015+rand()*.052,0xffd285));
  sequence(580,()=>{
    const [x,y]=boundary(rand()*tau,Math.sqrt(rand())*.87);
    bead(root,[x,y,-rand()*.63],.025+rand()*.049,0x7ad7e4);
  });
  const strands=group(root,[0,0,0],'pili');
  sequence(41,t=>{
    const [x,y]=boundary(t*tau,.94);
    const len=.5+rand()*.74;
    tube(strands,sequence(12,s=>[x+s*len*cos(t*tau)+.1*sin(s*5),y+s*len*sin(t*tau),-.1+s*.25]),.038,0x55c6b9);
  });
  tube(root,sequence(225,t=>[-.77+1.47*cos(t*12)+.45*cos(121*t),.49*sin(t*37)+.51*sin(t*93),.04+.23*sin(t*85)]),.065,0x916ffe,true);
  const rings=group(root,[0,0,0],'plasmids');
  for(const [x,y] of [[-2.76,.35],[1.37,-.61],[.46,.99]]){
    tube(rings,sequence(48,t=>[x+.37*cos(t*tau),y+.26*sin(t*tau),.15+.11*sin(t*11)]),.06,0xff5693,true);
  }
  const helix=group(root,[2.37,0,0],'flagellum');
  tube(helix,sequence(98,t=>[t*3.1-.07,t*.93*sin(t*10),t*.93*cos(t*10)]),.067,0x68dfd4);
  movers.push(t=>helix.rotation.x=t*2.42);
  // A historical preparation artifact is only drawn in its comparison view.
  const artifact=group(root,[0,0,0],'mesosomes');
  tube(artifact,sequence(50,t=>[-1.41+.43*cos(23*t),-1.56+.71*t,.23+.07*sin(23*t)]),.092,0xff7545);
  movers.push((t,active)=>artifact.visible=active==='mesosomes');
});
export const specimens=[animal,nucleus,tissue,leaf,energy,bacteria];
