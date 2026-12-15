// Run with a local preview server and Playwright for Node. The published site
// can show these fixed Three.js views even on devices without WebGL.
const {chromium}=require('playwright');
const {writeFileSync}=require('node:fs');
const {join}=require('node:path');

async function main(){
  const browser=await chromium.launch();
  const dir=join(__dirname,'..','cells','diagrams');
  try {
    const page=await browser.newPage();
    await page.goto(process.argv[2]||'http://127.0.0.1:8052/');
    const points={};
    for(const view of ['animal','plant','nucleus']){
      const result=await page.evaluate(async view=>{
        const T=await import('./cells/vendor/three.module.min.js');
        const {build,release}=await import('./cells/scene.js');
        const {layout,nuclear}=await import('./cells/layout.js');
        const closeup=view==='nucleus',plant=view==='plant';
        const type=plant?'plant':'animal';
        const model=build(type,null,true);
        const {root,nodes}=model;
        nodes.traffic.visible=false;
        const world=new T.Scene();
        const sun=new T.DirectionalLight(0xffebdf,2.6);
        sun.position.set(-5,8,4);
        const fill=new T.DirectionalLight(0x9eefff,1.7);
        fill.position.set(5,2,-2);
        world.add(root,sun,fill,new T.HemisphereLight(0xfffaff,0xb0acd9,1.48));
        const width=closeup?1200:2160, height=closeup?1200:1620;
        const camera=new T.PerspectiveCamera(24,width/height,.1,80);
        camera.position.z=(closeup?3.14:8.37)/(2*Math.tan(Math.PI/15));
        const nucleus=nodes.nucleus;
        if(closeup){
          root.add(nucleus);
          for(const obj of root.children)obj.visible=obj===nucleus;
          nucleus.position.set(0,0,0);
          root.rotation.set(-.24,.15,-.1);
        }else{
          // Turn the cut face toward the viewer. Keep the outlines clear of labels.
          root.rotation.set(plant?-.31:-.34,plant?-.09:.12,plant?-.032:.04);
        }
        const renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});
        renderer.setSize(width,height,false);
        renderer.render(world,camera);
        const markers={};
        const parts=closeup?nuclear:layout[type];
        for(const id in parts){
          const p=model.anchor(id).project(camera);
          markers[id]=[(1+p.x)*50,(1-p.y)*50].map(n=>Number(n.toFixed(2)));
        }
        const url=renderer.domElement.toDataURL('image/webp',.95);
        if(!url.startsWith('data:image/webp'))throw Error('Failed to render '+view);
        release(model);renderer.dispose();renderer.forceContextLoss();
        return {markers,image:url.split(',')[1]};
      },view);
      writeFileSync(join(dir,view+'.webp'),Buffer.from(result.image,'base64'));
      points[view]=result.markers;
    }
    const source=Object.entries(points).map(([name,markers])=>
      '  '+name+': {\n'+Object.entries(markers).map(([id,point])=>'    '+id+': ['+point.join(', ')+'],').join('\n')+'\n  },').join('\n');
    writeFileSync(join(dir,'points.js'),'// Projected from the three-dimensional models by scripts/render-diagrams.cjs\nexport const points = {\n'+source+'\n};\n');
  }finally{await browser.close();}
}
main().catch(error=>{console.error(error);process.exitCode=1;});
