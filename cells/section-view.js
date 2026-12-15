import * as T from './vendor/three.module.min.js';

const ease=x=>{ const t=Math.max(0,Math.min(1,x));return t*t*(3-2*t); };

// Use the live camera and the exact projected location of the selected organelle.
// The magnified model replaces its small counterpart during one uninterrupted move.
export function sectionView({world,camera,cell,origin,build,makeSection,type,id,dispose}){
  const start=camera.position.clone();
  const initialWidth=2*camera.right;
  let part;
  const resource=build(type,{build:kit=>{part=makeSection(kit,id,type);}});
  const {root}=resource;
  const {cap,landmarks,size}=part;
  const veil=new T.Mesh(new T.PlaneGeometry(200,200),new T.MeshBasicMaterial({
    transparent:true,color:type==='plant'?0x092f36:0x0b2443,depthWrite:false,
  }));
  veil.renderOrder=3;
  veil.position.z=6;
  root.position.set(origin.x,origin.y,11);
  root.renderOrder=5;
  root.traverse(obj=>{
    if(obj.isMesh&&obj.material.transparent)obj.renderOrder=6;
    if(obj.isGroup)obj.renderOrder=5;
  });
  world.add(veil,root);
  const marker=i=>landmarks[i].owner.localToWorld(new T.Vector3(...landmarks[i].at)).project(camera);
  return {
    landmarks,
    project(i) {
      const p=marker(i);
      return [(p.x+1)*.5,(1-p.y)*.5];
    },
    draw({dive,zoom,w,h,panX,panY,pitch,yaw}){
      const travel=ease(dive.progress/.93);
      const split=ease((dive.progress-.38)/.6)*dive.cut;
      const fade=ease((dive.progress-.17)/.48);
      const unit=Math.min(w/10,(h-78)/6.7);
      const fit=unit*zoom/size;
      const density=(w/initialWidth)*Math.pow(fit*initialWidth/w,travel);
      camera.position.x=start.x+(origin.x-start.x)*travel-panX*size;
      camera.position.y=start.y+(origin.y-start.y)*travel+panY*size;
      camera.right=w/(density*2);camera.left=-camera.right;
      camera.top=h/(density*2);camera.bottom=-camera.top;
      camera.updateProjectionMatrix();
      cell.visible=fade<1;
      veil.material.opacity=fade;
      root.rotation.set(pitch+.24*(1-travel),yaw-.32*(1-travel),0,'YXZ');
      root.scale.setScalar(Math.max(.0001,size*ease(dive.progress*3.5)));
      // The front shell and cut face are separate meshes. Moving the front half
      // away leaves the back wall and the objects inside visible at every angle.
      cap.position.set(11.4*split,1.8*split,1.65*split);
      cap.rotation.y=split*1.1;
      cap.visible=split<.999;
      for(const step of resource.movers)step(dive.elapsed);
      root.updateMatrixWorld();
    },
    destroy(){
      cell.visible=true;
      world.remove(veil,root);
      veil.geometry.dispose();veil.material.dispose();
      dispose(resource);
    },
  };
}
