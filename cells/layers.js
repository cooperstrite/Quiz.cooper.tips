const {cos,sin,PI}=Math;
const tau=2*PI;

// Sections through sheets, fibers and smaller compartments share primitives
// with the cell models. The data below stays outside both quiz banks.
export function makeLayerInterior(kit,id) {
  const {root,cap,mark,group,surface,tube,egg,bead,rand,shell,series,
    chain,cluster,traveler,speckle,movers,floating}=kit;
  function membrane(y,color,outer=root,offset=0) {
    for(const sign of [1,-1]){
      series(28,(t,i)=>{
        const x=t*7.84-3.78,dy=.09*cos(x*1.96);
        const head=y+dy+sign*.46;
        for(let z=-3;z<=3;z++){
          const side=z>0?cap:outer;
          bead(side,[x,head,z*.292+offset],.164,color);
        }
        for(const s of [-1,1]){
          const lip=x+.065*s;
          tube(outer,[[lip,head,offset],[lip+.034*s,head-sign*.19,offset],[lip+.06*sin(i),head-sign*.41,offset]],.039,0xf7bb63);
        }
      });
    }
  }
  function channel(x,y,h,color,count=9){
    series(count,t=>egg(sin(t*tau)>.15?cap:root,[x+.42*cos(t*tau),y,.43*sin(t*tau)],[.19,h,.21],color));
    series(5,u=>traveler([[x,y+h+.48,.07],[x,y,.06],[x,y-h-.53,.07]],.097,0xfdd753,.21,u));
  }
  if(['membrane','envelope','pores','junctions','glycocalyx','capsule','mesosomes','flagellum','pili'].includes(id)){
    const inner=['envelope','pores','junctions'].includes(id);
    const y=inner?.95:id==='membrane'?0:-.78;
    membrane(y,inner?0xc77bea:0x27bddd);
    if(inner){
      membrane(-y,0x946fff);
      channel(0,0,2.03,id==='junctions'?0xff74a2:0x45b399,id==='junctions'?6:8);
      if(id==='junctions'){
        mark([-2.7,.9,.08],'First cell','This layer is the membrane of one cell. Some of its proteins join with a neighbor’s proteins.');
        mark([0,0,.28],'Gap junction','The matching channels form a narrow passage for ions and small signals.');
        mark([2.63,-1.02,.08],'Neighboring cell','Signals enter the next cell through the passage. Other kinds of junctions hold cells together or seal gaps.');
      }else{
        mark([-2.36,1.37,.19],'Outer layer','The outer membrane connects with the rough ER and can have ribosomes attached to it.');
        mark([0,.15,.48],'Controlled opening','A group of proteins controls the passage of large molecules. An RNA message can travel out through this opening.');
        mark([2.41,-1.33,.11],'Inner layer','The second membrane faces the nuclear fluid. Together the layers separate the DNA from the cytoplasm.');
      }
    }else if(id==='flagellum'){
      channel(-1.8,y,1.03,0xf7a33c);
      tube(root,[[-1.8,-.4,0],[-1.8,.64,0],[-1.52,1.12,0],[-.93,1.18,0]],.17,0x80dab8);
      const motor=group(root,[-.94,1.18,0]);
      tube(motor,series(60,t=>[t*4.67,.54*sin(t*13),.54*cos(t*13)]),.119,0x54c7ee);
      movers.push(t=>motor.rotation.x=2.4*t);
      mark([-1.82,-.86,.5],'Motor','In this bacterium, a motor anchored in the cell boundary turns the flagellum.');
      mark([-1.4,1.11,0],'Hook','This curved connector transfers the turning motion to the filament.');
      mark([3.347,.54*sin(13*43/60),.54*cos(13*43/60)],'Filament','The long, spiral-shaped protein filament spins like a propeller. A eukaryotic flagellum bends instead.',motor);
    }else if(['glycocalyx','capsule','pili'].includes(id)){
      const hair=id==='pili';
      series(21,(t,i)=>{
        if(hair&&i%4)return;
        const x=t*7.4-3.61,h=hair?2.94:1.25+rand()*1.76;
        const path=series(21,s=>[x+.17*sin(8*s+i),y+.46+s*h,.18*sin(11*s)]);
        chain(root,path,hair?0x6bddcb:0x77c860,hair?.124:.083);
        if(!hair)for(let j=4;j<20;j+=4){
          const [x1,y1,z]=path[j];
          tube(root,[[x1,y1,z],[x1+.22,y1+.26,z+.05]],.047,0x8bdcab);
          bead(root,[x1+.22,y1+.26,z+.05],.114,0xfcc959);
        }
      });
      mark([-2.86,-.85,.13],'Cell boundary','The coat or projections extend outside the membrane.');
      mark([0,.69,.14],hair?'Protein shaft':'Surface chains',hair?'Many repeating protein units form each pilus.':'Chains of sugar molecules hold water near the surface and form a protective layer.');
      mark([2.27,1.64,.21],hair?'Attachment tip':id==='capsule'?'Capsule surface':'Outer tips',
        hair?'The tip can attach to a surface.':'The outer surface is the first part that nearby cells and molecules encounter.');
    }else if(id==='mesosomes'){
      tube(root,[[-1.2,-.78,.5],[-1.01,1.12,.2],[.24,1.49,.22],[1.07,.25,.12],[0,.22,.14],[.46,.79,.26],[1.75,-.77,.38]],.172,0xf06f36);
      mark([-2.78,-.68,.26],'Membrane','This represents the original cell boundary.');
      mark([.31,1.44,.32],'Historical artifact','The orange fold represents a misleading appearance in older images of prepared samples.');
      mark([2.67,-.8,.19],'Living cell','The regular boundary continues along the cell. There is no functioning mesosome inside to explore.');
    }else{
      channel(.13,y,1.31,0xb675ef);
      series(6,t=>bead(root,[1.55+1.87*t,y,.14],.147,0xffcf64));
      mark([-2.64,.53,.18],'Water-facing heads','The heads of membrane lipids face watery fluid on both sides of the cell boundary.');
      mark([2.59,.03,.14],'Water-avoiding tails','The tails point toward each other. They create a barrier that charged particles cannot easily cross.');
      mark([.12,.17,.46],'Protein channel','A protein forms a passage for particular particles. Its size and chemical properties determine what fits.');
    }
    return .183;
  }
  if(['wall','plasmodesmata','extracellular','lamina'].includes(id)){
    const wall=id==='wall'||id==='plasmodesmata';
    const colors=wall?[0x90c63b,0xdadc69]:[0x9466dc,0x52acc8];
    for(let j=-3;j<=3;j++){
      const layer=group(j>0?cap:root,[0,0,j*.33]);
      layer.rotation.z=j%2?.35:-.35;
      series(13,(t,i)=>{
        const y=3.46*t-1.52;
        for(let k=0;k<3;k++)
          tube(layer,series(45,u=>[u*7.28-3.52,y+.07*cos(u*37+k*2.1+i),.07*sin(u*37+k*2.1+i)]),.061,colors[(i+k+1)%2]);
      });
    }
    if(id==='plasmodesmata'){
      tube(root,[[-.44,-2.32,.41],[.12,.05,.19],[-.02,2.54,.37]],.34,surface(0x15ab96,.28,.57));
      series(5,t=>traveler([[-.43,-2.28,.62],[.05,.05,.58],[-.02,2.54,.6]],.133,0xff8d45,.24,t));
      mark([-.46,-2.18,.56],'First cell','A channel starts in the fluid inside one plant cell.');
      mark([.12,.16,.45],'Through the wall','The cell membrane lines this narrow route through the wall.');
      mark([-.07,2.29,.63],'Second cell','Small molecules pass between neighbors, helping cells share materials and signals.');
    }else{
      const names=wall?['Cellulose chains','Fiber bundles','Crossed layers']:id==='lamina'?['Protein strands','Support mesh','Inner surface']:['Collagen','Fiber network','Material between cells'];
      const jobs=wall?['Long chains of linked sugars give cellulose its strength.','Many chains fit side by side to form strong fibers.','Fibers run in different directions. This helps the wall resist pressure from a full vacuole.']:
        id==='lamina'?['Proteins join into long strands just inside the nucleus.','Overlapping strands form a mesh that helps keep the nucleus in shape.','The mesh rests against the inner nuclear membrane and helps organize DNA.']:
          ['Collagen proteins twist together to form strong fibers.','Overlapping fibers provide support that cells can attach to.','Water and other molecules occupy spaces between the fibers.'];
      names.forEach((name,i)=>mark([[ -2.05,.93,.26],[.04,-.1,.2],[2.27,-.63,.19]][i],name,jobs[i]));
    }
    return .15;
  }
  if(['cytoplasm','cytoskeleton','tubules','filaments','intermediate'].includes(id)){
    const basic=id==='cytoplasm';
    const fiber=id==='filaments'||id==='intermediate';
    if(!fiber)speckle(550,3.7,2.29,0x447dbe,1.4,cap);
    speckle(800,3.21,1.95,0x5db2df,-.57);
    if(fiber){
      series(id==='filaments'?2:7,(t,i)=>{
        const path=series(90,u=>[u*7.86-3.89,.75*cos(18*u+t*tau),.75*sin(18*u+t*tau)]);
        chain(i>=(id==='filaments'?1:4)?cap:root,path,i%2?0xa358cf:0xe2739a,id==='filaments'?.15:.108);
      });
      mark([-2.71,-.55,.18],'Protein units','Many protein building blocks connect into long strands.');
      mark([.24,.67,.37],'Twisted strands',id==='filaments'?'Two strands of actin twist around each other.':'Several strands wrap together like a rope.');
      mark([2.6,-.27,.42],'Fiber strength',id==='filaments'?'These fibers can grow or shorten and help the cell change shape.':'The bundle helps a cell resist being stretched.');
    }else{
      series(8,(t,i)=>{
        const path=series(36,u=>[u*6.76-3.29,.26*sin(u*5+i)+.38*(i-3.5),-.6+sin(u*5+i)*.13]);
        tube(root,path,.03,i%2?0xbb5fd7:0x18cbdf);
      });
      const route=series(64,u=>[u*6.24-3.04,.62*sin(6*u),.2]);
      series(13,t=>{
        const a=t*tau;
        chain(sin(a)>.15?cap:root,route.map(([x,y,z])=>[x,y+.27*cos(a),z+.27*sin(a)]),0x34becc,.082);
      });
      const cargo=group(root,[0,0,0]);
      egg(cargo,[0,0,0],.43,surface(0x8ad7fa,.24,.51));
      series(16,()=>bead(cargo,[rand()*.49-.25,rand()*.49-.25,rand()*.48-.24],.089,0xffbe4b));
      // Leave room for the motor between the track and the moving vesicle.
      tube(cargo,[[0,-.36,0],[.07,-.49,-.08],[0,-.62,-.14]],.063,0xf1ac42);
      movers.push(t=>{const f=.51+.39*sin(t*.56);cargo.position.set(f*6.24-3.04,.62*sin(6*f)+.95,.34);});
      mark([-2.41,-.46,-.11],basic?'Cell fluid':'Fiber network',basic?'Water, salts, proteins and other substances fill the spaces between organelles.':'Several kinds of supporting fibers cross the cell in different directions.');
      mark([.03,.01,.14],basic?'Transport track':'Hollow track','Motor proteins carry cargo along a track made of repeating protein units.');
      mark([0,0,.34],basic?'Moving cargo':'Transport sac','A small sac keeps its cargo together as a motor protein carries it along a track.',cargo);
    }
    return .18;
  }
  if(['centrioles','centrosome','cilia','proteasomes'].includes(id)){
    const shred=id==='proteasomes',hair=id==='cilia';
    const n=shred?7:9;
    const barrel=group(root,[0,0,0]);
    const front=group(cap,[0,0,0]);
    for(const obj of [barrel,front])obj.rotation.set(.54,.11,-.58);
    if(hair)for(const x of [-.19,.19])tube(barrel,[[x,-2.2,0],[x,2.24,0]],.14,0x86d2e9);
    series(n,(t,i)=>{
      const a=t*tau,o=sin(a)>.03?front:barrel;
      if(shred){
        series(4,(u,j)=>egg(o,[1.19*cos(a),u*4-1.51,1.19*sin(a)],[.56,.54,.56],j%3?0xf3613f:0xffbe5b));
      }else{
        series(hair?2:3,(v,k)=>{
          const x=1.46*cos(a+v*.42),z=1.46*sin(a+v*.42);
          tube(o,[[x,-2.02,z],[x,2.02,z]],.135,k?0xffad4b:0x4cdee2);
          series(22,s=>bead(o,[x,s*4.11-1.98,z],.141,k?0xffbd6f:0x8fe7fc));
        });
      }
    });
    if(shred)chain(root,series(46,t=>[-1.6+3.3*t+.31*sin(t*36),-2.5+5*t,.13*sin(t*52)]),0xa8f48e,.107);
    if(id==='centrosome')series(16,t=>tube(root,[[0,0,-.88],[2.09*cos(t*tau),1.55*sin(t*tau),-.52],[3.87*cos(t*tau),2.61*sin(t*tau),-.21]],.056,0x3ae3d4));
    const items=shred?[['Entry','A marked protein unfolds and enters the barrel.'],['Cutting chamber','Enzymes inside the barrel cut the protein chain into short pieces.'],['Exit','The pieces leave and can be broken down into amino acids.']]:
      hair?[['Outer pairs','Nine pairs of tiny tubes form a ring inside this moving cilium.'],['Central pair','Two tubes in the middle help organize the beat.'],['Bending motion','Motor proteins make neighboring tubes slide against each other. The cilium bends.']]:
      [['Nine groups','A typical centriole has nine groups arranged around a hollow center.'],['Triplets','Each group contains three connected microtubules.'],['Organization',id==='centrosome'?'This enlarged centriole sits inside material that starts new microtubules.':'A second centriole usually sits at right angles to this one.']];
    items.forEach(([title,text],i)=>mark([[-1.26,-1.55,.01],[.34,.24,.32],[1.42,1.48,.12]][i],title,text));
    return .16;
  }
  const storage={
    vesicle:['Cargo','Proteins and other substances travel inside the sac.','Delivery','A sac can fuse with a matching membrane and release what it carries.'],
    peroxisomes:['Fat breakdown','Enzymes break down certain fats. Some reactions produce hydrogen peroxide.','Catalase','This enzyme converts hydrogen peroxide into water and oxygen.'],
    endosomes:['Incoming material','Small compartments carry material in from the cell surface.','Sorting','Some items return to the surface. Others go to a compartment for digestion.'],
    droplets:['Stored fat','The center holds molecules that store energy.','Surface proteins','Proteins help the cell add or remove fat as needed.'],
  };
  const [title,text,second,explanation]=storage[id];
  const fat=id==='droplets';
  shell(3.06,2.55,2.16,fat?0xf2ab36:0x278fc4,fat?0xffec98:0x89e5fa,{inside:fat?0x9b5116:0x18466e,open:!fat});
  speckle(630,2.73,2.34,fat?0xf8c642:0x6bd2ef);
  series(6,t=>floating(cluster(root,[1.87*cos(t*tau),1.5*sin(t*tau),-.08],.4,fat?0xffbd54:0x76e489,0xf4df63),.08));
  cluster(root,[0,0,0],.72,fat?0xfaa211:0xd470cb,0xff9769);
  if(fat)series(8,t=>cluster(root,[3.03*cos(t*tau),2.5*sin(t*tau),.06],.22,0xda7098,0x99265f));
  if(id==='endosomes')for(const side of [-1,1]){
    const out=[3.35*side,1.19,.14];
    egg(root,out,.38,surface(0x86d7ff,.32,.52));
    traveler([[0,.01,.1],[1.63*side,.77,.05],out],.117,side>0?0xafe462:0xff9769,.27);
  }
  mark([-2.85,.62,.21],fat?'Surface layer':'Outer membrane',fat?'One layer of lipids covers this store of fats.':'A flexible membrane separates the contents from the cytoplasm.');
  mark([0,.01,.65],title,text);
  const target={vesicle:[3.01,.23,.16],droplets:[3.03,0,.12],endosomes:[3.35,1.19,.23],peroxisomes:[1.87,0,.15]};
  mark(target[id],second,explanation);
  return .146;
}
