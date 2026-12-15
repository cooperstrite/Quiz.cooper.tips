import * as T from './vendor/three.module.min.js';

const ease=x=>{const t=Math.max(0,Math.min(1,x));return t*t*(3-2*t);};

// Local units per unit of the magnified view, depth of the cut, and the
// aspect ratio of the exposed face. Repeated objects have their own pose and
// scale. For extended structures we magnify the patch at the label instead.
const faces={
  nucleus:[.36,.38,1,1.045], nucleoplasm:[.308,.25,1,1.06],
  nucleolus:[.12,0,1,1.08], mitochondria:[.232,.17,1,.88],
  chloroplast:[.247,.05,1,.79], lysosome:[.146,0,1,1.21],
  rough:[.365,.05,1,.76], golgi:[.265,.03,1,.97], smooth:[.25,.12,1,.8],
  ribosomes:[.046,0,1,1], vesicle:[.106,0,1,1.16],
  peroxisomes:[.2,0,1,1.16], endosomes:[.206,0,1,1.16],
  droplets:[.18,0,1,1.16], proteasomes:[.18,0,.94,1],
  centrioles:[.19,0,.83,1.05], centrosome:[.29,.12,1,1],
  cristae:[1.14,-.08,1,1.02], matrix:[1.14,-.08,1,1.02],
  grana:[.83,-.23,1,1.17], thylakoids:[.83,-.23,1,1.17], stroma:[.83,-.23,1,1.17],
};

function frameFor(target,origin,id,type,size){
  const frame=new T.Group();
  target.updateWorldMatrix(true,true);
  const face=id==='vacuole'?(type==='plant'?[.665,0,1,1]:[.172,0,1,1.08]):faces[id];
  const [unit,depth,sx,sy]=face||[size,0,1,1];
  const focus=face?new T.Vector3(0,0,depth):target.worldToLocal(origin.clone());
  if(id==='rough')focus.y=-.32;
  if(id==='centrosome')focus.set(-.55,.41,.12);
  if(['grana','thylakoids','stroma'].includes(id))focus.x=-1.36;
  frame.position.copy(target.localToWorld(focus));
  target.getWorldQuaternion(frame.quaternion);
  if(['wall','membrane','envelope'].includes(id))frame.rotateZ(Math.PI/2);
  frame.scale.setScalar(unit*target.getWorldScale(new T.Vector3()).x);
  frame.updateMatrixWorld();
  return {frame,sx,sy};
}

// Both passes use the selected object's actual vertices. The moving side is
// restricted to the half removed from the stationary side. Local material
// copies keep clipping off other objects that share the same cell materials.
function bisect(target,frame) {
  const near=new T.Plane(),far=new T.Plane();
  const front=new T.Group();
  const moving=target.clone(true);
  front.add(moving);
  frame.add(front);
  const originals=new Map();
  const materials=new Map();
  function clipped(source,plane){
    const key=source.uuid+(plane===near?'front':'back');
    if(!materials.has(key)){
      const mat=source.clone();
      if(source.isShaderMaterial){
        mat.uniforms=source.uniforms;
        mat.clipping=true;
      }
      mat.clippingPlanes=[plane];
      mat.side=T.DoubleSide;
      materials.set(key,mat);
    }
    return materials.get(key);
  }
  moving.traverse(mesh=>{
    if(mesh.userData.decorative)mesh.visible=false;
    else if(mesh.isMesh)mesh.material=clipped(mesh.material,near);
  });
  target.traverse(mesh=>{
    if(mesh.isMesh&&!mesh.userData.decorative)originals.set(mesh,mesh.material);
  });
  let open=false;
  return {
    draw(amount,span) {
      if(open!==(amount>0)){
        open=amount>0;
        for(const [mesh,mat] of originals)mesh.material=open?clipped(mat,far):mat;
      }
      front.visible=open&&amount<1;
      if(!open)return;
      front.position.set(amount*span,1.45*amount,1.3*amount);
      front.rotation.y=.83*amount;
      front.updateMatrixWorld(true);
      far.setComponents(0,0,-1,0).applyMatrix4(frame.matrixWorld);
      near.setComponents(0,0,1,0).applyMatrix4(front.matrixWorld);
    },
    destroy(){
      for(const [mesh,mat] of originals)mesh.material=mat;
      moving.traverse(mesh=>{if(mesh.isInstancedMesh)mesh.dispose();});
      materials.forEach(mat=>mat.dispose());
      frame.remove(front);
    },
  };
}

// Blend the two live passes once per pixel. Fading materials individually
// leaves overlapping fibers and transparent membranes visible for too long.
function dissolve(){
  const layers=new T.Scene();
  const viewport=new T.Vector2();
  const uniforms={outer:{value:null},inner:{value:null},amount:{value:0}};
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms,depthTest:false,depthWrite:false,
    vertexShader:`
      varying vec2 sampleAt;
      void main(){sampleAt=uv;gl_Position=vec4(position.xy,0.,1.);}
    `,
    fragmentShader:`
      uniform sampler2D outer,inner;
      uniform float amount;
      varying vec2 sampleAt;
      void main(){
        gl_FragColor=mix(texture2D(outer,sampleAt),texture2D(inner,sampleAt),amount);
      }
    `,
  }));
  quad.frustumCulled=false;
  layers.add(quad);
  function capture(renderer,slot){
    const {width,height}=renderer.getDrawingBufferSize(viewport);
    if(slot.value?.image.width!==width||slot.value.image.height!==height){
      slot.value?.dispose();
      slot.value=new T.FramebufferTexture(width,height);
    }
    renderer.copyFramebufferToTexture(slot.value);
  }
  return {
    draw(renderer,world,camera,outside,inside,amount){
      // These are live renders with the same camera and transform, including
      // any rotation or zoom made while the cut slider is partway open.
      inside.visible=false;
      renderer.render(world,camera);
      capture(renderer,uniforms.outer);
      outside.visible=false;
      inside.visible=true;
      renderer.render(world,camera);
      capture(renderer,uniforms.inner);
      outside.visible=true;
      uniforms.amount.value=amount;
      renderer.render(layers,camera);
    },
    destroy(){
      uniforms.outer.value?.dispose();
      uniforms.inner.value?.dispose();
      quad.geometry.dispose();
      quad.material.dispose();
    },
  };
}

export function sectionView({world,camera,cell,target,origin,build,makeSection,type,id,dispose}){
  // In the challenge explorer several labels point into one organelle.
  if(target.parent.userData.compartment)target=target.parent;
  const start=camera.position.clone();
  const initialWidth=2*camera.right,initialTop=camera.top;
  const parent=target.parent,index=parent.children.indexOf(target);
  target.updateMatrix();
  const initial=target.matrix.clone();
  const originalVisible=cell.visible;
  let part;
  const resource=build(type,{build:kit=>{part=makeSection(kit,id,type);}});
  const {landmarks,size}=part;
  const {frame,sx,sy}=frameFor(target,origin,id,type,size);
  const focus=frame.position.clone(),pose=frame.quaternion.clone(),end=new T.Quaternion();
  const unit=frame.scale.x;
  // Preserve the exact world transform at the handoff, including a rotating
  // or floating ancestor. The original node stays in the shot until exit.
  world.add(frame);
  const outside=new T.Group();
  frame.add(outside);
  outside.attach(target);
  const order=new Map(),shadows=[];
  target.traverse(obj=>{
    if(obj.isGroup){order.set(obj,obj.renderOrder);obj.renderOrder=5;}
    if(obj.userData.decorative&&obj.visible)shadows.push(obj);
  });
  // A long wall or a network has no detachable front shell. Keep the
  // selected patch aligned throughout its change in magnification.
  const halves=(faces[id]||id==='vacuole')?bisect(target,outside):null;
  const blend=dissolve();
  let split=0;

  // A transparent mask removes the backdrop in one pass. It sits behind
  // the isolated specimen and never touches its material or texture.
  const veil=new T.Mesh(new T.PlaneGeometry(300,300),new T.MeshBasicMaterial({
    transparent:true,depthWrite:false,blending:T.CustomBlending,
    blendSrc:T.ZeroFactor,blendDst:T.OneMinusSrcAlphaFactor,
  }));
  veil.renderOrder=3;
  veil.position.z=5.4;
  world.add(veil);
  const inside=resource.root;
  inside.scale.set(sx,sy,Math.min(sx,sy));
  frame.add(inside);
  return {
    landmarks,
    project(i) {
      const point=landmarks[i];
      const p=point.owner.localToWorld(new T.Vector3(...point.at)).project(camera);
      return [(p.x+1)*.5,(1-p.y)*.5];
    },
    draw({dive,zoom,w,h,panX,panY,pitch,yaw}){
      const t=dive.progress;
      const track=ease(t/.47),travel=ease(t/.68);
      const fade=ease((t-.08)/.35);
      split=ease((t-.55)/.45)*dive.cut;
      const fit=Math.min(w/10,(h-78)/6.7)*zoom/unit;
      const density=(w/initialWidth)*Math.pow(fit*initialWidth/w,travel);
      camera.position.x=start.x+(focus.x-start.x)*track-panX*unit*travel;
      camera.position.y=start.y+(focus.y-start.y)*track+panY*unit*travel;
      camera.right=w/(density*2);camera.left=-camera.right;
      camera.top=h/(density*2);camera.bottom=-camera.top;
      camera.updateProjectionMatrix();
      cell.visible=originalVisible&&fade<1;
      veil.visible=fade>0&&fade<1;
      veil.material.opacity=fade;
      // An orthographic lens lets the selected piece clear the rest of the
      // scene in depth without changing its size or its screen position.
      frame.position.z=focus.z+(10-focus.z)*ease(t/.08);
      end.setFromEuler(new T.Euler(pitch,yaw,0,'YXZ'));
      frame.quaternion.slerpQuaternions(pose,end,ease((t-.16)/.5));
      for(const shadow of shadows)shadow.visible=t<.08;
      outside.visible=split<1;
      inside.visible=split>0;
      if(inside.visible)for(const step of resource.movers)step(dive.elapsed);
      frame.updateMatrixWorld(true);
      const span=Math.max(10.6,5.8+camera.right/unit);
      halves?.draw(split*split,span);
    },
    render(renderer){
      if(split>0&&split<1)blend.draw(renderer,world,camera,outside,inside,split);
      else renderer.render(world,camera);
    },
    destroy(){
      blend.destroy();
      halves?.destroy();
      for(const [group,n] of order)group.renderOrder=n;
      for(const shadow of shadows)shadow.visible=true;
      parent.add(target);
      parent.children.splice(parent.children.indexOf(target),1);
      parent.children.splice(index,0,target);
      initial.decompose(target.position,target.quaternion,target.scale);
      target.updateWorldMatrix(true,true);
      cell.visible=originalVisible;
      camera.position.copy(start);
      camera.right=initialWidth/2;camera.left=-camera.right;
      camera.top=initialTop;camera.bottom=-initialTop;
      camera.updateProjectionMatrix();
      world.remove(veil,frame);
      veil.geometry.dispose();veil.material.dispose();
      dispose(resource);
    },
  };
}
