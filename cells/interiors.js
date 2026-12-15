import * as T from './vendor/three.module.min.js';
import { patch } from './surfaces.js';
import { makeLayerInterior } from './layers.js';

const {cos,sin,PI}=Math;
export const series=(n,fn)=>Array.from({length:n},(_,i)=>fn(i/n,i));
const tau=2*PI;

// The size here is the ratio between a teaching close-up and its tiny counterpart.
// A split surface is parameterized by its outline, shared by both halves.
export function makeSection(kit,id,type) {
  const {root,group,mesh,surface,egg,bead,tube,rand,movers}=kit;
  const cap=group(root,[0,0,0]);
  const landmarks=[];
  const mark=(at,label,text,owner=root)=>landmarks.push({at,label,text,owner});
  let size=.23;
  function shell(width,height,depth,color,lip,options={}){
    const {bend=0,grain=1,inside=color,open=1}=options;
    const shape=(angle,ratio,z)=>{
      const x=width*ratio*cos(angle);
      const ripple=.02*sin(7*angle)+.012*cos(angle*13);
      return [x*(1+ripple*.5),height*ratio*sin(angle)*(1+ripple)+bend*cos(x*1.15),z];
    };
    for(const face of [1,-1]){
      const parent=face>0?cap:root;
      const bowl=patch(106,36,(u,v)=>shape(u*tau,sin(v*PI/2),face*depth*cos(v*PI/2)));
      mesh(parent,bowl,surface(face>0?color:inside,.71));
      tube(parent,series(104,t=>shape(t*tau,1,.01*face)),.097,lip,true);
      series(Math.round(1050*grain),()=>{
        const a=rand()*tau, z=rand(),r=Math.sqrt(1-z*z);
        bead(parent,shape(a,r,face*z*depth),.012+.066*rand()**3,rand()>.3?color:lip);
      });
    }
    if(open)tube(root,series(104,t=>shape(t*tau,.951,.018)),.045,lip,true);
  }
  function speckle(n,width,height,color,z=-.14,parent=root) {
    series(n,()=>{
      const a=rand()*tau,r=Math.sqrt(rand());
      bead(parent,[width*r*cos(a),height*r*sin(a),z-rand()*.44],.014+rand()**3*.069,color);
    });
  }
  function chain(parent,path,color,r=.076) {
    const line=tube(parent,path,r*.69,color);
    for(const p of path)bead(parent,p,r,color);
    return line;
  }
  function traveler(path,r,color,speed=.27,phase=0) {
    const route=new T.CatmullRomCurve3(path.map(p=>new T.Vector3(...p)));
    const particle=egg(root,[0,0,0],r,surface(color,.27));
    movers.push(t=>{
      const f=(t*speed+phase)%1;
      particle.position.copy(route.getPoint(f));
      particle.scale.setScalar(r*Math.min(1,9*f,9*(1-f)));
    });
  }
  function cluster(parent,pos,r,color,other) {
    const obj=group(parent,pos);
    series(28,(t,i)=>{
      const a=i*2.4,z=t*2-1,d=.73*r*Math.sqrt(1-z*z);
      egg(obj,[d*cos(a),d*sin(a),z*r*.7],.29*r,i%5?color:other);
    });
    return obj;
  }
  const detail={...kit,cap,mark,shell,chain,cluster,traveler,speckle,series};
  if(['mitochondria','matrix','cristae'].includes(id)){
    size=id==='mitochondria'?.26:.12;
    shell(3.97,2.12,1.7,0xe86221,0xffcc6e,{bend:.33,inside:0x952b19});
    const fold=(t,v,i)=>{
      const x=(i-5)*.65+.107*sin(t*6+i*.5)+.05*sin(8*v), dy=.33*cos(x*1.15);
      const y=(i%2?-1:1)*(1-1.57*t)*1.95*Math.sqrt(1-(x/3.91)**2);
      return [x,y+dy,.14+.13*cos(i+t*4)-v*(1.4-.07*x*x)];
    };
    series(11,(_,i)=>{
      mesh(root,patch(42,10,(u,v)=>fold(u,v,i)),surface(0xfd622b,.5));
      tube(root,series(32,t=>fold(t,0,i)),.093,0xffb342);
      series(9,t=>{
        const [x,y,z]=fold(t,0,i);
        tube(root,[[x,y,z],[x+.06,y,z+.19]],.025,0xefa84c);
        bead(root,[x+.06,y,z+.19],.072,0xffdb73);
      });
    });
    speckle(570,3.59,1.7,0xe39049,-.44);
    for(let i=0;i<9;i++)traveler([[-.65,.73,.06],[-.36,.69,.5],[.25,.12,.68],[1.77,-.45,.55]],.085,0xffe579,.25,i/9);
    mark([-3.57,.5,.11],'Outer membrane','The outer layer surrounds this mitochondrion and lets many small molecules pass.');
    mark([-.59,1.33,.27],id==='mitochondria'?'Inner folds':'Cristae','Folding creates more room for the tiny machines that use flowing hydrogen ions to make ATP.');
    mark([2.24,-.53,-.18],id==='mitochondria'?'Inner fluid':'Mitochondrial matrix','Enzymes here break down molecules from food. They transfer energy to carriers that feed the inner membrane.');
  }else if(['chloroplast','grana','thylakoids','stroma'].includes(id)){
    size=id==='chloroplast'?.25:.17;
    shell(3.91,2.35,1.64,0x36a34b,0xb9ee70,{inside:0x529030});
    speckle(780,3.42,1.92,0xdbea56,-.33);
    for(let i=-2;i<=2;i++){
      const n=Math.abs(i)===2?5:i===0?9:7;
      for(let j=0;j<n;j++){
        const x=i*1.33,y=(j-(n-1)*.5)*.282+.28*cos(i*2);
        egg(root,[x,y,-.16],[.662,.16,.76],j%2?0x15aa4a:0x238744);
        series(32,t=>bead(root,[x+.623*cos(t*tau),y+.043,-.16+.714*sin(t*tau)],.043,0xbde845));
      }
    }
    series(3,(t,i)=>tube(root,[[-2.67,i*.33-.27,-.34],[-.02,i*.33-.46,-.52],[2.62,i*.33-.41,-.41]],.078,0x6ada52));
    mark([-2.68,.37,.33],id==='chloroplast'?'Light-catching disk':'Thylakoid','Chlorophyll in the disk membrane absorbs light. The cell uses this energy to split water and releases oxygen.');
    mark([0,.75,.49],id==='chloroplast'?'Stack of disks':'Granum','Several disks fit into one stack. Their large surface holds many groups of light-absorbing pigments.');
    mark([1.83,-1.28,-.38],id==='chloroplast'?'Surrounding fluid':'Stroma','Enzymes in this fluid use carbon dioxide and captured energy to build the starting materials for sugars.');
  }else if(['nucleus','nucleoplasm','nucleolus'].includes(id)){
    const small=id==='nucleolus';
    size=small?.14:id==='nucleus'?.465:.21;
    if(small){
      // The nucleolus has no surrounding membrane. These overlapping granules
      // represent dense regions of RNA and protein within the nucleus.
      series(3700,(_,i)=>{
        const a=rand()*tau,d=Math.cbrt(rand()),z=rand()*2-1;
        const radius=d*Math.sqrt(1-z*z)*(1+.05*cos(5*a));
        bead(z>0?cap:root,[2.82*radius*cos(a),2.47*radius*sin(a),2.37*d*z],
          .046+.13*rand(),[0x9d225c,0xe53b76,0xb62d6a,0xff8b9b][i%4]);
      });
      speckle(2200,2.72,2.45,0xf774a0,0);
      cluster(root,[-1.08,.51,.12],.78,0x8e224b,0xc34269);
      chain(root,series(39,t=>[-1.38+3.45*t,.46+.46*cos(t*12),.56+.18*sin(t*23)]),0x73ddea,.11);
      cluster(root,[1.31,-.39,.1],.73,0xae7cfd,0xfa94ab);
      cluster(root,[1.54,-1.34,.1],.37,0x8b5ed4,0xf8a9c3);
      mark([-1.16,.46,.59],'Dense region','In this region, the cell reads DNA instructions for making ribosomal RNA. The nucleolus has no membrane of its own.');
      mark([0,.8,.47],'Ribosomal RNA','This strand folds into a shape that helps a ribosome put amino acids together.');
      mark([1.31,-.57,.51],'Ribosome parts','Proteins join the RNA here. The large and small parts leave the nucleus separately.');
    }else{
      shell(2.96,2.78,2.46,0x7135ac,0xc091f2,{inside:0x462477});
      speckle(1050,2.54,2.29,0xc278e2,-.37);
      series(21,t=>{
        const p=group(root,[2.9*cos(t*tau),2.7*sin(t*tau),.07]);
        kit.loop(p,.165,.08,.055,0xefbc7f);
        series(8,u=>bead(p,[.16*cos(u*tau),.16*sin(u*tau),.12],.062,0xffedbc));
      });
      series(8,(u,i)=>{
        const path=series(60,t=>{
          const a=u*tau+t*.92,r=1.92+.36*sin(14*t+i)+.12*cos(36*t);
          return [r*cos(a),r*sin(a),.09+.16*sin(13*t+i)];
        });
        chain(root,path,i%2?0x9466dc:0xe0a3fb,.087);
      });
      cluster(root,[.43,.01,.05],.92,0xb62966,0xff6092);
      for(let i=0;i<8;i++)traveler([[-1.06,.56,.31],[-1.3,1.13,.27],[-.66,1.27,.26],[.35,1.02,.33]],.069,0x5cd8f9,.117,i/8);
      mark([-1.51,1.66,.26],'DNA threads','Each long chromosome holds DNA wrapped around proteins. These threads fit inside the nucleus.');
      mark([.43,.02,.72],'Nucleolus','This dense area makes RNA and assembles parts of ribosomes.');
      mark([-.92,-.65,-.22],'Nucleoplasm','The fluid around these structures lets small molecules move between them.');
    }
  }else if(['chromosomes','chromatin','nucleosomes','plasmids'].includes(id)){
    size=.134;
    // Peel away surrounding material without inventing a membrane around DNA.
    speckle(490,3.6,2.05,0xae6ed2,1.53,cap);
    speckle(650,3.46,1.87,0x8140be,-.41);
    if(id==='plasmids'){
      for(const side of [1,-1]){
        const path=series(176,t=>{
          const r=1.42+.13*side*sin(t*8*tau);
          return [1.77*r*cos(t*tau),r*sin(t*tau),side*.19*cos(t*8*tau)];
        });
        chain(root,[...path,path[0]],side>0?0x68e1fa:0xf4479e,.093);
      }
      mark([-2.48,0,.16],'DNA ring','The ends join into a circle. A plasmid is separate from the main bacterial chromosome.');
      mark([0,1.37,.16],'Two strands','A plasmid usually has two matching DNA strands twisted around each other.');
      mark([1.59,-1.06,.23],'Genes','A section of this DNA can hold instructions for making a protein.');
    }else{
      const path=[];
      for(let i=-2;i<=2;i++){
        const x=i*1.25,y=.56*sin(i*1.77);
        cluster(root,[x,y,0],.54,0xff8b52,0xf84f72);
        series(54,t=>{
          const a=t*1.74*tau;
          path.push([x+.56*cos(a),y+.44-.88*t,.57*sin(a)]);
        });
      }
      for(const sign of [-1,1])chain(root,path.map(([x,y,z],i)=>[x+.05*sin(i)*sign,y+.053*cos(i)*sign,z+.032*sign]),sign>0?0x43d2e4:0xd4f8ff,.045);
      mark([-2.36,.13,.5],'DNA strand','The sequence of chemical letters in DNA stores instructions. The two strands twist around each other.');
      mark([0,0,.49],'Protein core','Long DNA wraps around groups of proteins called histones. This helps it fit in the nucleus.');
      mark([2.06,.21,.5],'Connecting DNA','Short stretches of DNA link the groups together. The chain can fold further to pack a chromosome.');
    }
  }else if(['rough','smooth','golgi'].includes(id)){
    const rough=id==='rough',smooth=id==='smooth',golgi=id==='golgi';
    const color=rough?0x3f67dc:golgi?0xef497a:0x138c80;
    const edge=rough?0x78bafa:golgi?0xff89a4:0x62e6c2;
    const count=smooth?3:5;
    size=.26;
    for(let j=0;j<count;j++){
      const y=(j-(count-1)/2)*(smooth?1.24:.73);
      const radius=smooth?.463:.28;
      const line=(u,a)=>{
        const x=(u-.5)*(7.24-.35*Math.abs(y));
        const bend=smooth?.28*sin(x*1.44+j*.52):.07*x*x-.28;
        const r=radius*(1+.11*cos(x*3+j))*(.99-.87*Math.abs(u*2-1)**12);
        return [x,y+bend+r*cos(a),r*sin(a)*1.64];
      };
      for(const side of [1,-1])mesh(side===1?cap:root,patch(86,22,(u,v)=>line(u,side*v*PI)),surface(side<0?color:edge,.55));
      for(const a of [0,PI])tube(root,series(70,u=>line(u,a)),.055,edge);
      if(rough)series(21,t=>{
        const [x,h,z]=line(.04+t*.93,0);
        bead(cap,[x,h+.04,z+.26],.124,0x622a9f);
        bead(root,[x,h+.036,z+.025],.097,0x512d8c);
      });
      if(smooth){
        series(15,(t,i)=>{
          const p=line(.05+t*.9,PI);
          bead(root,p,.094,0x9fd8fb);
          for(const dx of [-.04,.04])tube(root,[p,[p[0]+dx,p[1]+.22,p[2]-.16]],.022,0xffefa3);
        });
      }
      const route=series(16,t=>line(.09+t*.9,PI*.5).map((v,k)=>k===2?.01:v));
      series(6,t=>traveler(route,.094,smooth?0xffc250:0x65efc4,.115,t));
    }
    if(golgi)for(const [x,y] of [[3.51,-1.11],[3.32,-1.79],[-3.42,1.62]]){
      egg(root,[x,y,0],.31,surface(edge,.33,.49));bead(root,[x,y,.06],.13,0x6deec4);
    }
    if(golgi){
      mark([-3.34,1.58,.05],'Receiving side','Small transport sacs from the ER deliver proteins and lipids to this side.');
      mark([0,-.24,0],'Middle sacs','Enzymes can add or change sugar groups on a protein as it moves through the stack.');
      mark([3.32,-1.79,.14],'Shipping side','The Golgi sorts finished cargo and wraps it in membrane for delivery.');
    }else if(rough){
      mark([-2.62,1.81,.18],'Attached ribosomes','The dark dots are ribosomes. They make protein chains that can enter the ER.');
      mark([0,-.26,.01],'Inner space','Inside the ER, new proteins fold into shapes that help them do their jobs.');
      mark([2.59,-1.24,0],'Exit region','Proteins ready to travel leave in tiny membrane bags headed for the Golgi.');
    }else{
      mark([-2.53,1.19,.01],'Smooth tubes','These connected tubes have no ribosomes on their surface.');
      mark([.14,-.34,.03],'Membrane lipids','Enzymes build lipids that the cell uses to form and repair membranes.');
      mark([2.42,-1.6,.02],'Calcium storage','In some cells, the tubes store calcium ions. Releasing them can signal a muscle to contract.');
    }
  }else if(id==='ribosomes'){
    size=.087;
    for(const [y,w,h,color] of [[.94,2.49,1.42,0x9649c8],[-1.03,1.93,1.04,0xc072df]]){
      for(const side of [1,-1]){
        const parent=side>0?cap:root;
        mesh(parent,patch(84,32,(u,v)=>{
          const a=tau*u,b=v*PI/2,r=1+.06*sin(7*a+v*2)+.058*sin(14*a);
          return [w*sin(b)*cos(a)*r,y+h*sin(b)*sin(a)*r,side*1.33*cos(b)];
        }),surface(color,.86));
        series(320,t=>bead(parent,[w*cos(t*tau),y+h*sin(t*tau),rand()*.24*side],.065+rand()*.11,color));
      }
    }
    chain(root,series(62,u=>[8*u-4,-.35+.13*sin(13*u),.24]),0xff6796,.083);
    for(let i=-14;i<=14;i++)bead(root,[i*.245,-.48+.13*sin(i*.41),.22],.083,0xfcca50);
    tube(root,[[-.73,1.17,.01],[-.72,.23,.01],[-.35,-.18,.18]],.15,0x62d1ff);
    tube(root,[[.57,1.13,.01],[.47,.26,.01],[.19,-.12,.18]],.15,0x51cffe);
    chain(root,series(22,u=>[.56+u*2.41,1.2+u*1.14+.18*sin(13*u),.32+.22*cos(11*u)]),0x6df6b3,.139);
    mark([-2.95,-.19,.26],'RNA message','The small part of the ribosome reads groups of three letters on this strand.');
    mark([-.68,.77,.25],'Amino acid carriers','Small folded RNA molecules match the message and deliver specific amino acids.');
    mark([2.18,2.12,.18],'Growing protein','The large part links the amino acids. The chain leaves through a narrow tunnel.');
  }else if(['vacuole','lysosome'].includes(id)){
    const vac=id==='vacuole';
    size=vac&&type==='plant'?.54:.16;
    shell(3.19,2.57,2.08,vac?0x2a98d9:0xe43d81,vac?0x93eafa:0xf897ae,{inside:vac?0x1a77a9:0x95235e});
    speckle(740,2.98,2.26,vac?0x6bd2ef:0xf0678f);
    if(vac){
      series(13,(t,i)=>{
        const x=2.4*cos(t*tau),y=1.53*sin(t*tau);
        const obj=group(root,[x,y,-.23]);
        egg(obj,[0,0,0],.17,0x29adff);
        for(const sign of [1,-1])egg(obj,[.14*sign,.11,.05],.099,0xe8fff7);
        kit.floating(obj,.12);
      });
      series(16,t=>bead(root,[1.64*cos(t*21),1.22*sin(t*17),.06],.114,t>.5?0xffb526:0x65249e));
      mark([-2.91,.71,.06],'Storage membrane','Proteins in this boundary control which substances enter or leave.');
      mark([0,1.49,0],'Water',type==='plant'?'Water in the large central vacuole helps press the cell against its wall, keeping the plant firm.':'Small storage compartments can hold water and move materials inside an animal cell.');
      mark([1.43,-.72,.06],'Dissolved substances','The fluid may hold salts, sugars or waste products, depending on the cell.');
    }else{
      cluster(root,[-1.48,.63,0],.78,0xaa7efe,0xf5a5ce);
      series(7,(t,i)=>egg(root,[.49*cos(t*4.93),.51*sin(t*4.93),.04],.248,0xffb344));
      for(let i=0;i<8;i++)traveler([[.18,-.1,0],[.74,-.46,.37],[1.52,-.9,.12],[2.18,-.33,.02]],.126,0xbff58c,.18,i/8);
      mark([-1.48,.61,.43],'Incoming waste','A worn-out protein is too large to reuse as it is.');
      mark([0,.34,.14],'Digestive enzymes','The acidic fluid helps these enzymes cut large molecules into smaller pieces.');
      mark([1.63,-.88,.11],'Reusable pieces','Small molecules such as amino acids leave through the membrane and can become parts of new proteins.');
    }
  }else size=makeLayerInterior(detail,id);
  return {cap,landmarks,size};
}
