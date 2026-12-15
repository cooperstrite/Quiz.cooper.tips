import { sectionView } from './section-view.js';
import { createProcesses } from './processes.js';
import { addMolecules } from './molecules.js';
import { surfaceFactory, patch } from './surfaces.js';
import * as T from './vendor/three.module.min.js';
import { layout, nuclear, mitochondrialBend as bend, stackProfile, smoothProfile } from './layout.js';

const v = (x,y,z=0) => new T.Vector3(x,y,z);
const tau = 2*Math.PI;
const curve = points => new T.CatmullRomCurve3(points.map(p=>v(...p)));
const turn = (n, f) => { for (let i=0;i<n;i++) f(i*tau/n,i); };
const violet = 0x6935b8;
const look = { shininess:38, specular:0x393349 };

// The rim of a plant cell is a rounded rectangle. A slightly irregular ellipse
// gives the animal cell a flexible edge. Both have a real curved back surface.
function outline(plant, t, size=1, z=0) {
  const power = a => Math.sign(a)*Math.abs(a)**.32;
  if (plant) return v(4.94*size*power(Math.cos(t)), 3.25*size*power(Math.sin(t)), z);
  const r = size*(1 + .036*Math.sin(3*t+.6) + .024*Math.cos(5*t) + .012*Math.sin(11*t) + .009*Math.cos(19*t));
  return v(4.78*r*Math.cos(t), 3.53*r*Math.sin(t), z);
}

export function build(type, blueprint, detailed=false) {
  const plant = type==='plant';
  const root = new T.Group();
  const nodes = {}, movers = [], parts = layout[type];

  const beads = new Map();
  // Deterministic detail, so a student's reference points don't jump between visits.
  let seed = 48;
  const rand = () => (seed=seed*16807%2147483647)/2147483647;
  const surfaces=surfaceFactory(rand);
  const {surface}=surfaces;
  function group(parent, pos, id) {
    const node = new T.Group();
    node.position.set(...pos);
    if (id) {
      node.userData.id=id;
      nodes[id] ??= node;
    }
    parent.add(node);
    return node;
  }
  function material(color) {
    if (typeof color !== 'number') return color;
    return surface(color);
  }
  function mesh(parent, geometry, color, pos=[0,0,0]) {
    const m = new T.Mesh(geometry,material(color));
    m.position.set(...pos);
    parent.add(m);
    return m;
  }
  const sphere = new T.SphereGeometry(1,32,20);
  const smallSphere = new T.SphereGeometry(1,14,10);
  function egg(parent,pos,r,color) {
    const m = mesh(parent,r<.22?smallSphere:sphere,color,pos);
    if (Array.isArray(r)) m.scale.set(...r);
    else m.scale.setScalar(r);
    return m;
  }
  function tube(parent,points,r,color,closed=false) {
    const line = curve(points);
    line.closed=closed;
    return mesh(parent,new T.TubeGeometry(line,Math.max(points.length*2,20),r,9,closed),color);
  }
  // Small surface details share geometry and draw calls.
  function bead(parent,pos,r,color) {
    if (!beads.has(parent)) beads.set(parent,[]);
    beads.get(parent).push({pos,r,color});
  }
  function loop(parent,radius,z,r,color,outer=false) {
    const points = [];
    turn(72,t=>points.push(outer?outline(plant,t,radius,z).toArray():[radius*Math.cos(t),radius*Math.sin(t),z]));
    return tube(parent,points,r,color,true);
  }
  function floating(obj, distance=.085, speed=.7) {
    const home = obj.position.clone(), tilt=obj.rotation.z, phase=rand()*tau;
    movers.push(t=>{
      const f=t*speed+phase;
      obj.position.set(home.x+Math.cos(f)*distance,home.y+Math.sin(f*1.25)*distance,home.z+.12*Math.sin(f*.8));
      obj.rotation.z = tilt+.09*Math.sin(f);
    });
  }
  function shadow(parent, x,y,z,w,h) {
    const geometry = new T.PlaneGeometry(2*w,2*h);
    const s = mesh(parent,geometry,new T.ShaderMaterial({
      transparent:true, depthWrite:false, side:T.DoubleSide,
      vertexShader:'varying vec2 st; void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:'varying vec2 st; void main(){float a=smoothstep(.0,1.,1.-length(st-.5)*2.);gl_FragColor=vec4(.07,.10,.25,.32*a);}',
    }),[x+.04,y-.12,z]);
    s.renderOrder=-1;
    s.userData.decorative=true;
  }

  function finish(anchor) {
    // Native instancing applies the position, radius and tint of each granule.
    const granule = new T.IcosahedronGeometry(1,detailed || (blueprint && !blueprint.parts) ? 1 : 0);
    const coating = new T.MeshPhongMaterial({color:0xffffff,...look});
    for (const [parent,list] of beads) {
      const instances = new T.InstancedMesh(granule,coating,list.length);
      list.forEach(({pos,r,color},i)=>{
        instances.setMatrixAt(i,new T.Matrix4().makeScale(r,r,r).setPosition(...pos));
        instances.setColorAt(i,new T.Color(color));
      });
      parent.add(instances);
    }
    return {root,anchor,movers,surfaces,nodes};
  }

  if (blueprint) {
    blueprint.build({root,nodes,movers,rand,group,mesh,egg,tube,bead,loop,floating,shadow,surface});
    return finish(id => {
      const point=blueprint.parts[id];
      return nodes[id].localToWorld(v(...point));
    });
  }

  const body = group(root,[0,0,0],'cytoplasm');
  if(plant)body.scale.set(.92,.92,1);
  const vertices=[], faces=[];
  const slices=128, rings=26;
  for(let i=0;i<=rings;i++) {
    const ratio=i/rings, a = Math.PI/2*ratio;
    turn(slices,(t,j)=>{
      const pos = outline(plant,t,Math.sin(a)**(plant?.37:1), -Math.cos(a)*(plant?1.6:2.35));
      vertices.push(...pos.toArray());

      if(i>0) {
        const n = i*slices+j, next=i*slices+(j+1)%slices;
        faces.push(n-slices,n,next,next,next-slices,n-slices);
      }
    });
  }
  const shell = new T.BufferGeometry();
  shell.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  shell.setIndex(faces);
  shell.computeVertexNormals();
  const cellBack=mesh(body,shell,surface(plant?0x145638:0x0e4f79,1,.94,true));
  cellBack.renderOrder=-5;
  // Loose inner membrane folds at the cut edge.
  const rimGeometry=patch(250,22,(u,f)=>{
    const a = u*tau;
    const wave=.025*Math.cos(a*16+f*3)+.013*Math.sin(a*39+f*5)+.004*Math.sin(a*83+f*7);
    const radius=plant?.923:.995;
    const r=radius-(.05+wave)*Math.sin(f*Math.PI)-.04*f;
    return outline(plant,a,r,.04-1.05*f+.08*Math.sin(a*8)*f).toArray();
  });
  const boundary = group(root,[0,0,0],'membrane');
  if (plant) {
    const wall = group(root,[0,0,0],'wall');
    for(let i=0;i<5;i++) loop(wall,1,-.26*i,.22,i%2?0x41935c:0x86c655,true);
    loop(wall,.981,.13,.086,0xc3ef67,true);
    // Bundles of cellulose run in different directions through the wall.
    for(let i=0;i<16;i++){
      const path=[];
      turn(196,t=>path.push(outline(true,t,1+.029*Math.sin(i*2.4+9*t),.18+.033*Math.cos(i+17*t)).toArray()));
      tube(wall,path,.009,i%3?0x8bce52:0xd4eb91,true);
    }
  }
  const radius = plant?.92:1;
  mesh(boundary,rimGeometry,surface(plant?0x369557:0x1678a8,.86,.81)).renderOrder=-2;
  loop(boundary,radius,-.08,.105,plant?0x16b798:0x1c83b4,true);
  loop(boundary,radius-.021,.015,.042,plant?0x8fdfad:0x53cef3,true);
  loop(boundary,radius+.009,.025,.025,plant?0x08605b:0x2b9fbe,true);
  if (!plant) {
    for(let i=0;i<4;i++){
      const line=[];
      turn(140,t=>line.push(outline(false,t,.989+.019*Math.sin(16*t+i),.05+.045*Math.cos(20*t+i)).toArray()));
      tube(boundary,line,.018,0x98dfee,true);
    }
  }
  turn(970,t=>bead(boundary,outline(plant,t,radius+(rand()-.5)*.05,rand()*.18-.06).toArray(),.012+rand()**3*.047,plant?0x73cab7:0x59c5e7));
  turn(1460,t=>{
    const p=outline(plant,t,Math.sqrt(rand())*.89,-.19-rand()*.83);
    bead(body,p.toArray(),.009+rand()**4*.04,rand()<.21?0xd6e3ff:(plant?0x469562:0x257cab));
  });
  for(let i=0;i<57;i++){
    const a=rand()*tau,b=a+.65+rand()*2.65;
    const p=outline(plant,a,.88,-.45),q=outline(plant,b,.88,-.28);
    const c=curve([p.toArray(),[(p.x+q.x)*.33,(p.y+q.y)*.5,-.9],q.toArray()]);
    const strand=c.getPoints(14).map((pt,j)=>[pt.x+.13*Math.sin(j*.9),pt.y+.09*Math.cos(j*.87),pt.z]);
    tube(body,strand,.008+rand()*.012,plant?0x337546:(i%2?0x23527a:0x1c6587));
  }
  // Smaller organelles in the cytoplasm, with several different depths.
  for(let i=0;i<63;i++){
    const pos=outline(plant,rand()*tau,.46+.39*rand(),-.28-rand()*.27);
    const s=rand()**3*.18+.05;
    const bodyColor=[0x7892c2,0xedad65,0xc4569e,0x318dbc,0x6355ba][i%5];
    egg(body,pos.toArray(),s,surface(bodyColor,.38,.78));
    for(let j=0;j<8;j++)bead(body,[pos.x+(.5-rand())*s,pos.y+(.5-rand())*s,pos.z+.83*s],.015,bodyColor);
  }
  const core = group(root,parts.nucleus,'nucleus');
  core.scale.setScalar(plant?1.06:1.24);
  shadow(core,0,0,-.69,1.95,1.7);
  const casing = group(core,[0,0,0],'envelope');
  const back = new T.SphereGeometry(1.09,48,26,0,tau,.34*Math.PI,.66*Math.PI);
  mesh(casing,back,surface(0x6f46ae,.92)).rotation.x=Math.PI/2;
  loop(casing,.98,.43,.102,0x9860dc);
  loop(casing,.89,.45,.036,0xe1c4ff);
  turn(28,t=>{
    const p=[Math.cos(t)*.984,Math.sin(t)*.984,.535];
    bead(casing,p,.041,0x361350);
    turn(8,a=>bead(casing,[p[0]+Math.cos(a)*.048,p[1]+Math.sin(a)*.048,p[2]],.019,0xdaa3f4));
  });
  turn(450,t=>bead(casing,[Math.cos(t)*(.947+rand()*.1),Math.sin(t)*(.947+rand()*.1),.49+rand()*.07],.012+rand()*.017,0x8856ba));
  const liquid=group(core,[0,0,0],'nucleoplasm');
  egg(liquid,[0,0,.25],[.92,.92,.27],surface(0x925bc7,.98));
  const coiled=group(core,[0,0,0],'chromosomes');
  // Between divisions, chromosomes occupy irregular territories of loose
  // chromatin. Leave the nucleolus and the central nucleoplasm visible.
  for (let i=0;i<7;i++){
    const points=[];
    for (let j=0;j<52;j++) {
      const a=.56+i*.795+j*.015+.13*Math.sin(.39*j+i)+.052*Math.cos(.83*j+3*i);
      const r=.625+.114*Math.sin(j*.31+i*2)+.087*Math.cos(j*.66+i);
      const pt=[r*Math.cos(a),r*Math.sin(a),.493+.059*Math.cos(j*.36+i)];
      points.push(pt);
      bead(coiled,pt,.03+rand()*.018,i%2?0x6943a9:0xb87de1);
    }
    tube(coiled,points,.029,i%2?0x7045a1:0x6032a0);
  }
  const center=group(core,nuclear.nucleolus,'nucleolus');
  egg(center,[0,0,0],.346,surface(0xb42966,.97));
  turn(540,(t,i)=>{
    const z=rand()*2-1,r=(.335+.029*rand())*Math.sqrt(1-z*z);
    bead(center,[Math.cos(t)*r,Math.sin(t)*r,z*.35],.013+rand()*.03,i%3?0xca3476:0x7f205d);
  });
  function mitochondrion(pos,angle,scale=1) {
    const obj=group(root,pos,'mitochondria');
    obj.rotation.z=angle;obj.scale.setScalar(scale);
    shadow(obj,0,0,-.4,1.26,.68);
    const point=(t,s,h)=>{
      const x=.94*s*Math.cos(t), y=.453*s*Math.sin(t);
      return [x,y+bend(x),h-.06*x*x];
    };
    mesh(obj,patch(84,28,(u,s)=>point(tau*u,Math.sin(s*1.84),.27-.56*Math.cos(s*1.84))),surface(0xf36523,.7));
    mesh(obj,patch(84,12,(u,s)=>point(tau*u,s,.19+.09*s*s)),surface(0x993213,.69));
    const lip=[];turn(70,t=>lip.push(point(t,.971,.395)));
    tube(obj,lip,.048,0xff9b43,true);
    const inner=[];turn(70,t=>inner.push(point(t,.897,.377)));
    tube(obj,inner,.022,0xffce72,true);
    for(let j=0;j<12;j++){
      const offset=(j-5.5)/7.3, sign=j%2?1:-1;
      const points=[];
      for(let k=0;k<=14;k++){
        const f=k/14;
        const x=offset+.05*Math.sin(4*f+.45*j);
        const y=sign*(.94-1.49*f)*.42*Math.sqrt(1-x*x);
        points.push([x,y+bend(x),.377-.06*x*x-.028*Math.sin(f*5)]);
      }
      const fold=patch(14,6,(s,f)=>{
        const [x,y,z]=points[Math.round(s*14)];
        return [x+.027*Math.sin(f*4+s*2),y,z-.154*f];
      });
      mesh(obj,fold,surface(0xfc6d19,.74));
      tube(obj,points,.031,0xffb341);
    }
    floating(obj,.092);
  }
  mitochondrion(parts.mitochondria,plant?.19:-.45,plant?.88:1.18);
  mitochondrion(plant?[-2.4,2.52,.11]:[-.86,-1.7,.06],plant?-.16:.29,.84);
  if (!plant) { mitochondrion([3.15,-1.48,.05],.87,.62); mitochondrion([-.7,-2.52,.15],-.12,.67); }
  function chloroplast(pos,angle,size) {
    const obj=group(root,pos,'chloroplast');
    obj.rotation.z=angle; obj.scale.setScalar(size);
    shadow(obj,0,0,-.51,1.32,.78);
    egg(obj,[0,0,0],[.98,.47,.36],0x139850);
    egg(obj,[0,0,.1],[.91,.421,.31],0x91dc38);
    for(const r of [.94,.89]){
      const rim=loop(obj,r,.184,.015,r>.9?0x42c460:0xb8e858);
      rim.scale.y=.48;
    }
    tube(obj,[[-.64,0,.36],[0,0,.4],[.64,0,.36]],.026,0x21743c);
    for(let j=-1;j<=1;j++)
      for(let i=0;i<5;i++) egg(obj,[j*.47,(i-2)*.084,.41-.06*j*j],[.173,.054,.092],i%2?0x11824c:0x36ac44);
    floating(obj,.063);
  }
  if (plant) {
    chloroplast(parts.chloroplast,.1,1);
    chloroplast([3.91,-1.24,.2],1.38,.85);
    chloroplast([-3.94,1.85,.08],-.93,.7);
    chloroplast([2.28,-2.31,.16],-.2,.84);
  }
  const water = group(root,parts.vacuole,'vacuole');
  const size = plant?[2.14,1.73,.58]:[.55,.48,.44];
  shadow(water,0,0,-.64,size[0]*1.3,size[1]*1.36);
  // Draw the front of the translucent water sac once to avoid overlapping bands.
  const film=surface(0x48c5f5,.31,.83);
  film.side=T.FrontSide;
  egg(water,[0,0,0],size,film);
  const border = loop(water,1,.04,.018,0x379fda);
  border.scale.set(size[0],size[1],1);
  for (let i=0;i<5;i++) {
    const x = -.6+i*.09,y=.42+.085*Math.sin(i*.44);
    bead(water,[size[0]*x,size[1]*y,size[2]*Math.sqrt(1-x*x-y*y)],.038,0xc0f6ff);
  }
  if(!plant) {
    floating(water);
    const digest=group(root,parts.lysosome,'lysosome');
    egg(digest,[0,0,0],.46,surface(0xf35383,.68,.78));
    turn(87,(t,i)=>{
      const r=.4*Math.sqrt(i/87);
      bead(digest,[Math.sin(t*7)*r,Math.cos(t*7)*r,Math.sqrt(.1849-r*r)],.05,i%2?0xffb342:0xb72257);
    });
    floating(digest,.12);
  }

  function foldStack(parent, count, rough) {
    for (let i=0;i<count;i++) {
      const point=(s,f)=>{
        const [x,y]=stackProfile(rough,i,s);
        const ripple=.045*Math.sin(x*7+i*.72+f*4)+.025*Math.cos(f*11+x*5);
        const edge=Math.pow(Math.abs(2*s-1),3);
        return [x*(1+.033*Math.sin(f*10+i)),y+.08*f+ripple,
          f*.62-.29+.16*Math.cos(x*3)+.11*edge+.04*Math.sin(7*x+i)];
      };
      const color=rough?(i%2?0x346ccb:0x315bb0):(i%2?0xd1386b:0xf85a86);
      mesh(parent,patch(42,10,point),surface(color,.57));
      const edge=Array.from({length:40},(_,j)=>point(j/39,1));
      tube(parent,edge,rough?.085:.091,rough?0x4789ed:0xf7608c);
      for (let j=0;j<(rough?46:13);j++){
        const p=point(rand(),1);
        p[2]+=.075;
        p[1]+=rand()*.125-.062;
        bead(parent,p,.023+rand()*.043,rough?(j%3?0x321770:0x8c51c9):0xf988a1);
      }
      for (const side of [0,1]) {
        const [x,y,z]=point(side,1);
        bead(parent,[x,y,z],.09+rand()*.06,color);
        for(let j=0;j<7;j++)bead(parent,[x+(side?1:-1)*rand()*.28,y+.24*rand()-.12,z+rand()*.26-.13],.027+rand()**2*.061,color);
      }
    }
  }
  const golgi=group(root,parts.golgi,'golgi');
  golgi.rotation.z=plant?.34:-.48;
  golgi.scale.setScalar(plant?.77:1.03);
  shadow(golgi,0,0,-.43,1.34,1);
  foldStack(golgi,6,false);
  const er = group(root,parts.rough,'rough');
  er.rotation.z=plant?-.61:.66;
  er.scale.setScalar(plant?.68:1.03);
  er.position.y+=plant?.21:.24;
  er.position.x+=plant?.19:-.14;
  foldStack(er,5,true);
  const smooth=group(root,parts.smooth,'smooth');
  smooth.rotation.z=plant?-.74:1.31;
  if(plant) smooth.scale.setScalar(.72);
  for(let i=0;i<5;i++){
    const y=(i-2)*.21;
    const path=Array.from({length:12},(_,j)=>[...smoothProfile(i,j/11),.12+.16*Math.sin(i+j*.98)]);
    tube(smooth,path,.077,i%2?0x1eb196:0x098a83);
    if(i<4)for(let j=2;j<=10;j+=4){
      const [x,h,z]=path[j];
      tube(smooth,[[x,h,z],[x+.02,y+.02,.22],[x+.1,y+.26,.13]],.07,0x25c79d);
    }
  }
  // The two regions of the ER are continuous with one another and with
  // the outer nuclear membrane. Show a connecting tubule in the cut plane.
  const bridges=group(root,[0,0,0],'smooth');
  const path=plant?
    [[-1.43,.92,.11],[-1.54,.57,.03],[-1.74,-.33,-.17],[-2.32,-.84,-.2],[-3.04,-.89,-.11],[-3.78,-1.25,.13],[-3.76,-1.55,.16]]:
    [[-1.63,1.41,.16],[-1.95,1.08,.16],[-2.38,.88,.2],[-2.72,.62,.07],[-3.04,.37,.05]];
  tube(bridges,path,.063,0x2298a3);
  tube(bridges,path.map(([x,y,z],i)=>[x-.09*Math.sin(i),y-.14,z-.14]),.045,0x187594);
  const ribosomes=group(root,parts.ribosomes);
  turn(8,(a,i)=>{
    const x=.48*Math.sin(2.4*i)*Math.sqrt(i/8), y=.36*Math.cos(2.4*i)*Math.sqrt(i/8);
    const ribosome=group(ribosomes,[x,y,0],'ribosomes');
    egg(ribosome,[0,.042,0],[.116,.066,.079],violet);
    egg(ribosome,[0,-.05,0],[.089,.048,.068],0xb487ff);
  });
  floating(ribosomes,.075);
  // The wall, boundary, cell contents and vacuole respond independently.
  const contents=new T.Group();
  for(const child of [...root.children]){
    if(child!==nodes.wall && child!==boundary && child!==body)contents.add(child);
  }
  root.add(contents);
  nodes.contents=contents;
  nodes.stress=new T.Vector3();
  if(!plant){
    for(const layer of [cellBack,...boundary.children]){
      if(!layer.material?.isShaderMaterial)continue;
      layer.material.defines.OSMOTIC_OUTLINE=1;
      layer.material.uniforms.cellStress={value:nodes.stress};
    }
  }
  const traffic=addMolecules({root,group,surface,egg,tube,movers,plant,parts,curve});
  nodes.traffic=traffic;
  function anchor(id) {
    if (nuclear[id]) return core.localToWorld(v(...nuclear[id]));
    if (['membrane','wall','cytoplasm'].includes(id)) return root.localToWorld(v(...parts[id]));
    return nodes[id].getWorldPosition(v(0,0));
  }
  return finish(anchor);
}

export function release({root,surfaces}){
  const geometries=new Set(), materials=new Set();
  root.traverse(o=>{
    if(o.isInstancedMesh)o.dispose();
    if(o.isMesh||o.isLine){geometries.add(o.geometry);materials.add(o.material);}
  });
  geometries.forEach(g=>g.dispose());
  materials.forEach(m=>m.dispose());
  surfaces.dispose();
}

// Keep repeated bodies (for example all four chloroplasts) in one build step.
// The nucleus includes its contents. The dashed guide rotates with the cell.
export function assemblyLayers({root,nodes},type){
  const layers=[];
  root.traverse(obj=>{
    if(Object.hasOwn(layout[type],obj.userData.id))layers.push(obj);
  });
  const path=[];
  turn(240,t=>path.push(outline(type==='plant',t)));
  path.push(path[0]);
  const guide=new T.Line(new T.BufferGeometry().setFromPoints(path),
    new T.LineDashedMaterial({color:0xb4eaff,dashSize:.16,gapSize:.1}));
  guide.computeLineDistances();
  root.add(guide);
  return placed=>{
    for(const obj of layers)obj.visible=placed.has(obj.userData.id);
    guide.visible=!placed.has(type==='plant'?'wall':'membrane');
    nodes.traffic.visible=placed.size===Object.keys(layout[type]).length;
  };
}

export function scene(canvas,type,blueprint,assembly) {
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));
  const world=new T.Scene();
  const camera=new T.OrthographicCamera(-6,6,4,-4,.1,80);
  camera.position.z=20;
  const cell=build(type,blueprint);
  const assemble=assembly&&assemblyLayers(cell,type);
  const { root,anchor,movers,nodes }=cell;
  let section;
  const play=blueprint?null:createProcesses(root,nodes,type,anchor);
  const key=new T.DirectionalLight(0xfff3db,2.07);
  key.position.set(-4,7,6);
  const rim=new T.DirectionalLight(0x9beaff,1.48);
  rim.position.set(4,1,-3);
  world.add(root,key,rim,new T.HemisphereLight(0xfffaff,0xb0acd9,1.78));
  const ray = new T.Raycaster();

  return {
    is3D:true,
    resize(w,h){ renderer.setSize(w,h,false); },
    dive(id,makeSection) {
      renderer.localClippingEnabled=true;
      section=sectionView({world,camera,cell:root,target:nodes[id],origin:anchor(id),build,makeSection,type,id,dispose:release});
      return section.landmarks;
    },
    point(i){return section.project(i);},
    leave(){section?.destroy();section=null;renderer.localClippingEnabled=false;},
    draw(state) {
      if(section) {
        section.draw(state);
        section.render(renderer);
        return;
      }
      const {t,yaw,pitch,zoom,focus,w,h,scale,active,panX,panY,action}=state;
      for (const step of movers) step(t,active);
      root.rotation.set(pitch,yaw,0,'YXZ');
      root.updateMatrixWorld();
      const target=play?.(action);
      assemble?.(assembly);
      const center=target || (focus ? anchor(focus).multiplyScalar(Math.min(1,(zoom-1)*1.25)) : v(0,0));
      if(state.waterLab||action?.trial)center.y-=28/(scale*zoom);
      else if(action)center.y-=.33;
      camera.position.set(center.x-panX,center.y+panY,20);
      camera.right=w/(scale*zoom*2);camera.left=-camera.right;
      camera.top=h/(scale*zoom*2);camera.bottom=-camera.top;
      camera.updateProjectionMatrix();
      renderer.render(world,camera);
    },
    project(id) {
      const p=anchor(id).project(camera);
      return [(p.x+1)*.5,(1-p.y)*.5];
    },
    pick(x,y) {
      ray.setFromCamera(new T.Vector2(x*2-1,1-y*2),camera);
      // A small screen-space target makes moving molecules easier to select.
      if(nodes.traffic?.visible) {
        let distance=14,best;
        for(const child of nodes.traffic.children){
          const p=child.getWorldPosition(v(0,0)).project(camera);
          const d=Math.hypot(((1+p.x)/2-x)*canvas.clientWidth,((1-p.y)/2-y)*canvas.clientHeight);
          if(d<distance){distance=d;best=child;}
        }
        if(best){
          nodes[best.userData.id]=best;
          return best.userData.id;
        }
      }
      for (const hit of ray.intersectObject(root,true)){
        let obj=hit.object;
        if(obj.userData.decorative || (!nodes.traffic?.visible && obj.parent.userData.molecule))continue;
        while(obj && obj.visible && !obj.userData.id)obj=obj.parent;
        if(obj?.visible && obj.userData.id) {
          const id=obj.userData.id;
          // Follow the copy that was clicked when several are visible.
          if(obj.userData.molecule || ['mitochondria','chloroplast','ribosomes','centrioles'].includes(id))nodes[id]=obj;
          return id;
        }
      }
    },
    destroy() {
      section?.destroy();
      release(cell);renderer.dispose();
      renderer.forceContextLoss();
    }
  };
}
