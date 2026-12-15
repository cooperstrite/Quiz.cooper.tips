import { duration, steps, trialSymbols } from './processes.js';
import { waterState } from './osmosis.js';
import { moleculeIds } from './molecules.js';
import { scene } from './scene.js';
import { diagram } from './art.js';
import { icon, iconButton } from './widgets.js';
import { layout, nuclear, partsFor } from './layout.js';
import { shortName } from './terms.js';

const MAX_ZOOM = 5;
export const motionGuide = `<section class="motion-guide" aria-label="Model controls">
  <h3>Moving around the model</h3>
  <p><strong>Rotate</strong> Drag with one finger or the mouse. Use the arrow keys with the model selected.</p>
  <p><strong>Pan</strong> Select Move and drag, hold Shift while dragging or using arrows, or slide two fingers together.</p>
  <p><strong>Zoom</strong> Pinch or use + and − up to 5×. Use Reset or press 0 to return to the whole model.</p>
</section>`;
const limit = (n,min,max) => Math.max(min,Math.min(max,n));
const colors = {
  nucleus:'#9361da', nucleolus:'#ec5693', mitochondria:'#e87227', rough:'#3682de',
  smooth:'#10ac86',golgi:'#fa547c',membrane:'#248aac',wall:'#619d26',
  vacuole:'#2bade6',chloroplast:'#16a555',lysosome:'#d42a69',ribosomes:'#5532b2',
};
export const colorFor = id => colors[id] || (nuclear[id]?'#9c6edd':'#4da6bc');

// Keep the same controls and markers usable on devices without WebGL.
function flatScene(canvas,type,blueprint,assembly) {
  const ctx=canvas.getContext('2d');
  const parts=blueprint?Object.fromEntries(Object.keys(blueprint.parts).map((id,i,list)=>{
    const cols=Math.min(4, Math.ceil(Math.sqrt(list.length*1.3)));
    const x=(i%cols-(cols-1)*.5)*2.4;
    const y=((Math.ceil(list.length/cols)-1)*.5-Math.floor(i/cols))*1.85;
    return [id,[x,y,0]];
  })):layout[type], pictures={};

  let current;
  function drawSymbol(kind,x,y,z,r) {
    if(r<.001)return;
    const circle=(dx,dy,size,color)=>{
      ctx.fillStyle=color;
      ctx.beginPath();ctx.arc(x+dx*r,-y-dy*r,size*r,0,Math.PI*2);ctx.fill();ctx.stroke();
    };
    ctx.strokeStyle='#0d244f99';ctx.lineWidth=.017;
    if(kind==='lightRay'){
      ctx.fillStyle='#ffc81d';ctx.beginPath();ctx.ellipse(x,-y,r,6*r,-.57,0,Math.PI*2);ctx.fill();ctx.stroke();
    }else if(kind==='oxygen'){
      circle(0,0,1,'#ed3a30');circle(1.43,.42,1,'#ed3a30');
    }else if(kind==='carbonDioxide'){
      circle(0,0,1,'#575568');
      for(const side of [-1,1])circle(side*1.43,side*.34,.86,'#ed3a30');
    }else{
      circle(0,0,1,'#109dfa');
      for(const side of [-1,1])circle(side*.84,.65,.51,'#fff6d9');
    }
  }
  for (const id of Object.keys(parts)) {
    pictures[id]=new Image();
    pictures[id].src=diagram(id);
    pictures[id].onload=()=>{if(current)draw(current);};
  }
  const anchor=id=>nuclear[id]?nuclear[id].map((v,i)=>v+parts.nucleus[i]):parts[id]||[0,0];
  const project=id=>{
    const {w,h,yaw,scale,zoom,focus}=current;
    const [x,y]=anchor(id),[cx,cy]=focus?anchor(focus):[0,0];
    const f=limit((zoom-1)*1.25,0,1);
    const dx=(x-cx*f)*zoom*scale,dy=(y-cy*f)*zoom*scale;
    return [.5+(dx*Math.cos(yaw)-dy*Math.sin(yaw)+current.panX*zoom*scale)/w,
      .5-(dy*Math.cos(yaw)+dx*Math.sin(yaw)-current.panY*zoom*scale)/h];
  };
  function draw(state) {
    current=state;
    const {w,h,yaw,scale,zoom,focus}=state;
    const [cx,cy]=focus?anchor(focus):[0,0];
    ctx.clearRect(0,0,w,h);
    const trial=state.action?.trial;
    const phase=state.action?.time/duration;
    const stress=trial?.delta!==undefined?waterState(trial,phase):null;
    ctx.save();ctx.translate(w/2+state.panX*scale*zoom,h/2+state.panY*scale*zoom-(trial||state.waterLab?28:0));ctx.rotate(-yaw);ctx.scale(scale*zoom,scale*zoom);
    const focusScale=limit((zoom-1)*1.25,0,1);
    ctx.translate(-cx*focusScale,cy*focusScale);
    ctx.save();
    ctx.lineWidth=.19;ctx.strokeStyle='#3294ae';ctx.fillStyle=type==='plant'?'#cdeba6':'#b0edf8';
    ctx.beginPath();
    if(assembly&&!assembly.has(type==='plant'?'wall':'membrane'))ctx.setLineDash([.18,.12]);
    if(type==='plant'){
      ctx.strokeStyle=assembly&&!assembly.has('wall')?'#b4eaff':'#86be45';ctx.lineWidth=assembly&&!assembly.has('wall')?.06:.34;
      ctx.strokeRect(-4.85,-3.2,9.7,6.4);
      ctx.setLineDash([]);
      ctx.strokeStyle='#3294ae';ctx.lineWidth=.15;ctx.fillStyle='#d7efa4';
      if(stress)ctx.scale(stress.width,stress.height);
      ctx.rect(-4.63,-3.02,9.26,6.04);
    }else if(stress){
      const {tear,width,height,shrivel}=stress;
      for(let i=0;i<=150;i++) {
        const a=tear*.34+i/150*(2*Math.PI-.68*tear);
        const r=1+.09*shrivel*Math.sin(a*16);
        ctx.lineTo(4.8*width*r*Math.cos(a),3.5*height*r*Math.sin(a));
      }
    }else ctx.ellipse(0,0,4.8,3.5,0,0,2*Math.PI);
    if(!assembly||assembly.has('cytoplasm'))ctx.fill();
    if(!assembly||assembly.has('membrane')||type==='animal')ctx.stroke();
    ctx.setLineDash([]);
    if(stress&&type==='animal'){
      if(stress.tear)for(let i=0;i<27;i++){
        ctx.fillStyle=i%2?'#50e1e5':'#ffc141';
        ctx.beginPath();
        ctx.arc(4.4+stress.leak*(1+Math.sin(i*9)),Math.sin(i)*stress.leak*1.49,.081*stress.tear,0,Math.PI*2);
        ctx.fill();
      }
      ctx.scale(stress.contents,stress.contents);
    }
    for(const [id,[x,y]] of Object.entries(parts)){
      if((assembly&&!assembly.has(id))||['wall','membrane','cytoplasm'].includes(id)||!pictures[id].naturalWidth)continue;
      const r=blueprint ? .99 : id==='nucleus'?1.42:id==='vacuole'&&type==='plant'?2.38*(stress?.vacuole??1):.9;
      ctx.drawImage(pictures[id],x-r*1.45,-y-r,r*2.9,r*2);
    }
    ctx.restore();
    if(trial){
      if(trial.id==='photosynthesis')ctx.translate(parts.chloroplast[0],-parts.chloroplast[1]);
      trialSymbols(trial,state.action.time,stress,drawSymbol);
    }
    ctx.restore();
  }
  return {draw,project,resize(w,h){canvas.width=w;canvas.height=h;},destroy(){current=null;},
    pick(x,y){
      const distance=id=>Math.hypot(project(id)[0]-x,project(id)[1]-y);
      const nearest=(blueprint?Object.keys(parts):partsFor(type)).sort((a,b)=>distance(a)-distance(b))[0];
      return distance(nearest)<.105?nearest:null;
    }};
}

const captions = {
  animal:[['rough',0,.20],['nucleus',0,.39],['lysosome',0,.74],['mitochondria',1,.24],['vacuole',1,.52],['golgi',1,.78]],
  plant:[['nucleus',0,.31],['smooth',0,.71],['chloroplast',1,.23],['vacuole',1,.48],['wall',1,.73]],
};

// Explorer uses names. Questions supply anonymous markers instead.
export function mountModel(host, {type,onPick,pins,initial,marked,locked=false,blueprint,experiment,compact=false,assembly}) {
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lab=!!experiment;
  const waterLab=experiment==='osmosis'||experiment==='extremes';
  // Reserve space for swelling and the trial captions before the run starts.
  // At 1× the camera stays fixed so students can judge the change in size.
  const fit=experiment==='extremes'?.77:waterLab?.9:1;
  const pitch=waterLab?-.12:-.18;
  const state={panX:0,panY:0,w:1,h:1,scale:1,t:0,yaw:0,pitch,waterLab,zoom:1,focus:null};
  let moving=false,active=initial, showLabels=!lab&&!compact&&!assembly, paused=reduced, last=0, frame, overlayOpen=false;
  host.classList.toggle('plant',type==='plant');
  host.innerHTML=`<canvas tabindex="0" aria-label="${blueprint?.name||type+' cell'} model. Use arrow keys to rotate, plus and minus to zoom."></canvas>
    <svg aria-hidden="true" class="leaders"></svg><div class="model-markers"></div>
    <div class="model-top">${pins?'':iconButton('labels','tag','Show or hide labels')}
      ${iconButton('pause',paused?'play':'pause',paused?'Play motion':'Pause motion')}
      ${iconButton('expand','expand','Expand model')}</div>
    <div class="film-caption" hidden><strong></strong> <span></span></div>
    <div class="model-bottom">
      <div class="move-tools">
          <button data-action="rotate" aria-label="Rotate" aria-pressed="true" title="Rotate">${icon('rotate')} Rotate</button>
          <button data-action="move" aria-label="Move" aria-pressed="false" title="Pan the model">${icon('move')} Move</button>
        </div>
      <div class="zoom-buttons">
        ${iconButton('out','minus','Zoom out')}<output>1×</output>${iconButton('in','plus','Zoom in')}
        ${iconButton('reset','reset','Reset view')}
      </div>
    </div>`;
  let canvas=host.querySelector('canvas'), view;
  try { view=scene(canvas,type,blueprint,assembly); }
  catch (error) {
    console.warn('Using the 2D cell diagram.',error.message);
    const replaced=canvas.cloneNode();
    canvas.replaceWith(replaced);canvas=replaced;
    view=flatScene(canvas,type,blueprint,assembly);
    if(!lab)host.querySelector('[data-action=pause]').hidden=true;
    host.insertAdjacentHTML('beforeend','<span class="fallback-tag">2D diagram</span>');
    paused=true;
  }
  const marks=host.querySelector('.model-markers'), lines=host.querySelector('.leaders');
  const info=host.querySelector('output');
  const caption=host.querySelector('.film-caption');
  const markerNodes=[];
  const mainDot=document.createElement('span');
  mainDot.className='focus-dot';
  marks.append(mainDot);
  const entries=pins?Object.entries(pins):blueprint?.captions||captions[type];
  entries.forEach(([id,labelOrSide,pos])=>{
    const button=document.createElement('button');
    button.type='button';
    button.className=pins?'pin':'caption';
    button.style.setProperty('--color',blueprint?.color(id)||colorFor(id));
    button.textContent=pins?labelOrSide:blueprint?.label(id)||shortName(id);
    button.setAttribute('aria-label',pins?'Marker '+labelOrSide:button.textContent);
    const path=document.createElementNS('http://www.w3.org/2000/svg','path');
    const point=document.createElementNS('http://www.w3.org/2000/svg','circle');
    point.setAttribute('r',pins?4:3.5);
    point.setAttribute('fill',pins?'#34225e':blueprint?.color(id)||colorFor(id));
    if (!pins) {
      button.style[labelOrSide?'right':'left']='3%';
      button.style.top=pos*100+'%';
    } else if(locked) {
      button.disabled=true;
    }
    button.onclick=()=>onPick?.(id);
    marks.append(button);lines.append(path,point);
    markerNodes.push({button,path,point,id,right:labelOrSide});
  });
  function render() {
    const {w,h,zoom}=state;
    state.active=active;
    view.draw(state);
    info.value=Number(zoom.toFixed(2))+'×';
    host.querySelector('[data-action=out]').disabled=zoom<=.75;
    host.querySelector('[data-action=in]').disabled=zoom>=MAX_ZOOM;
    const {action,dive}=state;
    if(dive){
      dive.markers.forEach((pin,i)=>{
        const [x,y]=view.point(i);
        pin.hidden=dive.progress<.91||dive.cut<.55||x<.025||x>.975||y<.045||y>.94;
        pin.style.left=x*100+'%';
        pin.style.top=y*100+'%';
      });
    }
    caption.hidden=!action;
    host.classList.toggle('lost-function',!!action?.trial?.dead && action.time/duration>.86);
    if(action) {
      const step=Math.min(2,Math.floor(3*action.time/duration));
      if(step!==action.step) {
        action.step=step;
        caption.querySelector('strong').textContent=(step+1)+' / 3';
        caption.querySelector('span').textContent=(action.trial?.steps||steps[action.id])[step];
        action.onStep(step);
      }
    }
    const labelsVisible=!action && !dive && showLabels && (w>=510 || !!pins);
    if(!pins)button('labels').hidden=!!assembly || compact || w<510 || !!action || !!dive;
    for(const {button,path,point,id,right} of markerNodes) {
      const [u,v]=view.project(id);
      const x=w*u,y=h*v;
      const visible=labelsVisible && u>.01 && u<.99 && v>.025 && v<.965;
      button.hidden=!visible;
      path.style.display=point.style.display=visible?'':'none';
      if(!visible)continue;
      button.classList.toggle('selected',active===id);
      button.classList.toggle('marked',marked===id);
      let endX,endY;
      if(pins){
        const sign = u>.5?1:-1;
        endX=limit(x+sign*24,20,w-20);
        endY=limit(y+(v>.5?30:-30),22,h-54);
        button.style.left=endX+'px';button.style.top=endY+'px';
      }else{
        endX=right?w*.97-button.offsetWidth:w*.03+button.offsetWidth;
        endY=button.offsetTop;
      }
      path.setAttribute('d',`M${x.toFixed(1)} ${y.toFixed(1)} L${endX} ${endY}`);
      point.setAttribute('cx',x);point.setAttribute('cy',y);
    }
    mainDot.hidden=!!dive||!!action||!active||!!pins||(!view.is3D && moleculeIds.includes(active));
    if(!mainDot.hidden){
      const [x,y]=view.project(active);
      mainDot.style.left=x*100+'%';mainDot.style.top=y*100+'%';
    }
  }
  function resize() {
    state.w=host.clientWidth;state.h=host.clientHeight;
    const margin=compact&&!overlayOpen?38:90;
    state.scale=fit*Math.min(state.w/(compact||assembly||pins?11.6:state.w>=510?13.35:10.95),(state.h-margin)/8.1);
    view.resize(state.w,state.h);render();
  }
  const observer=new ResizeObserver(resize);
  observer.observe(host);
  const button=name=>host.querySelector('[data-action='+name+']');
  function animate(time) {
    if(!paused && time-last>=32){
      const dt=Math.min((time-last)*.001,.25);
      if(state.dive) {
        const dive=state.dive;
        dive.elapsed+=dt;
        dive.progress=limit(dive.progress+dt*(dive.reverse?-1:1)/3.3,0,1);
        if(dive.reverse && dive.progress<=0)leaveSection();
      }else state.t+=dt;
      if(state.action){
        state.action.time=Math.min(duration,state.action.time+dt*(state.action.trial?2:1));
        if(state.action.time>=duration) {
          setPaused(true);
          state.action.finish?.();
          state.action.finish=null;
        }
      }
      last=time;
      render();
    }
    if(!paused)frame=requestAnimationFrame(animate);
  }
  function zoomBy(delta) {
    state.zoom=limit(state.zoom+delta,.75,MAX_ZOOM);
    state.focus=state.zoom>1 ? active||marked||null : null;
    render();
  }
  function pan(dx,dy) {
    const scale=(state.dive?Math.min(state.w/10,(state.h-78)/6.7):state.scale)*state.zoom;
    state.panX=limit(state.panX+dx/scale,-10,10);
    state.panY=limit(state.panY+dy/scale,-10,10);
  }
  function mode(move) {
    moving=move;
    button('move').setAttribute('aria-pressed',move);
    button('rotate').setAttribute('aria-pressed',!move);
    canvas.style.cursor=move?'move':'';
  }
  button('move').onclick=()=>mode(true);
  button('rotate').onclick=()=>mode(false);
  function reset(){
    mode(false);
    if(lab)active=null;
    Object.assign(state,{yaw:0,pitch,zoom:1,focus:null,panX:0,panY:0});
    render();
  }
  function expand() {
    overlayOpen=!overlayOpen;
    host.classList.toggle('is-expanded',overlayOpen);
    const control=button('expand');
    control.title=overlayOpen?'Close expanded view':'Expand model';
    control.setAttribute('aria-label',control.title);
    control.innerHTML=icon(overlayOpen?'close':'expand');
    resize();
  }
  function escape(e){if(e.key==='Escape' && overlayOpen)expand();}
  document.addEventListener('keydown',escape);
  button('expand').onclick=expand;
  button('out').onclick=()=>zoomBy(-.25);
  button('in').onclick=()=>zoomBy(.25);
  button('reset').onclick=reset;
  function setPaused(value) {
    if(paused===value)return;
    paused=value;
    const control=button('pause');
    control.title=paused?'Play motion':'Pause motion';
    control.setAttribute('aria-label',control.title);
    control.innerHTML=icon(paused?'play':'pause');
    if(!paused){
      last=performance.now();
      frame=requestAnimationFrame(animate);
    } else cancelAnimationFrame(frame);
  }
  button('pause').onclick=()=>{
    if(paused && state.action?.time===duration)state.action.time=0;
    setPaused(!paused);
  };
  function stop() {
    if(!state.action)return;
    setPaused(state.action.wasPaused);
    state.action=null;
    state.zoom=1;
    state.focus=null;
    state.panX=state.panY=0;
  }
  if (!pins) {
    button('labels').setAttribute('aria-pressed',showLabels);
    button('labels').onclick=()=>{
      showLabels=!showLabels;
      button('labels').setAttribute('aria-pressed',showLabels);
      render();
    };
  }
  canvas.onkeydown=e=>{
    if(e.key==='+'||e.key==='=')zoomBy(.25);
    else if(e.key==='-')zoomBy(-.25);
    else if(e.key==='0')reset();
    else if(e.key.startsWith('Arrow')) {
      const x=({ArrowLeft:-1,ArrowRight:1}[e.key]||0),y=({ArrowUp:-1,ArrowDown:1}[e.key]||0);
      if(e.shiftKey || moving)pan(x*32,y*32);
      else {
        state.yaw+=x*.16;
        state.pitch=limit(state.pitch+y*.16,-1.4,1.4);
      }
      render();
    }else return;
    e.preventDefault();
  };
  canvas.onwheel=e=>{
    if(e.ctrlKey || e.metaKey || document.activeElement===canvas || overlayOpen) {
      e.preventDefault();
      zoomBy(Math.sign(-e.deltaY)*.1);
    }
  };
  const pointers=new Map();
  let moved=0;
  const distance=()=>{const [a,b]=pointers.values();return Math.hypot(a.x-b.x,a.y-b.y);};
  canvas.oncontextmenu=e=>e.preventDefault();
  canvas.onpointerdown=e=>{
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    moved=pointers.size>1?10:0;
  };
  canvas.onpointermove=e=>{
    const prev=pointers.get(e.pointerId);
    if(!prev)return;
    const dx=e.clientX-prev.x,dy=e.clientY-prev.y;
    moved+=Math.abs(dx)+Math.abs(dy);
    const gap=pointers.size>1?distance():0;
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(gap) {
      pan(dx/2,dy/2);
      zoomBy((distance()-gap)*.006);
    }
    else if(moved>=5 && (moving || e.shiftKey || e.buttons===2)){
      pan(dx,dy);
      render();
    }
    else if(moved>=5){
      state.yaw+=dx*.011;
      state.pitch=limit(state.pitch+dy*.009,-1.4,1.4);
      render();
    }
  };
  canvas.onpointercancel=e=>pointers.delete(e.pointerId);
  canvas.onpointerup=e=>{
    pointers.delete(e.pointerId);
    if(moved>=5||locked)return;
    const bounds=canvas.getBoundingClientRect();
    if(state.dive||state.action?.trial)return;
    const id=view.pick((e.clientX-bounds.left)/bounds.width,(e.clientY-bounds.top)/bounds.height);
    if(id && (!pins || pins[id]))onPick?.(id);
  };
  function leaveSection(){
    const dive=state.dive;
    if(!dive)return;
    dive.markers.forEach(pin=>pin.remove());
    view.leave();
    state.dive=null;
    Object.assign(state,dive.start);
    setPaused(dive.wasPaused);
    dive.onExit();
  }
  resize();
  if(!paused)frame=requestAnimationFrame(animate);
  return {
    is3D:view.is3D,
    enterSection(id,makeSection,onPickPart,onExit) {
      const {yaw,pitch,panX,panY,zoom,focus}=state;
      const landmarks=view.dive(id,makeSection);
      const markers=landmarks.map((item,i)=>{
        const pin=document.createElement('button');
        pin.className='pin inside-point';
        pin.textContent=i+1;
        pin.setAttribute('aria-label','Locate '+item.label);
        pin.onclick=()=>onPickPart(i);
        marks.append(pin);
        return pin;
      });
      state.dive={progress:reduced?1:0,elapsed:0,cut:1,markers,wasPaused:paused,onExit,
        start:{yaw,pitch,panX,panY,zoom,focus}};
      Object.assign(state,{yaw:0,pitch:-.18,panX:0,panY:0,zoom:1,focus:null});
      setPaused(reduced);
      last=performance.now();
      render();
      return landmarks;
    },
    highlight(i){
      state.dive.markers.forEach((pin,j)=>pin.classList.toggle('selected',i===j));
    },
    slice(value) {
      state.dive.cut=value;
      state.dive.progress=1;
      render();
    },
    replaySection(){
      Object.assign(state.dive,{progress:0,reverse:false,cut:1});
      setPaused(false);
      last=performance.now();
      reset();
    },
    closeSection(){
      if(reduced){leaveSection();render();return;}
      state.dive.reverse=true;
      setPaused(false);
      last=performance.now();
    },
    runTrial(trial,onStep,finish) {
      active=null;
      state.action={trial,id:trial.id,time:0,wasPaused:state.action?.wasPaused??paused,onStep,finish};
      const photo=trial.id==='photosynthesis';
      Object.assign(state,{panX:0,panY:0,yaw:0,pitch:-.12,focus:photo?'chloroplast':null,
        zoom:photo?2.25:1});
      setPaused(false);
      last=performance.now();
      render();
    },
    play(id,onStep,step=0) {
      if(!view.is3D || !steps[id])return;
      const wasPaused=state.action?.wasPaused ?? paused;
      state.action={id,time:duration*step/3,onStep,wasPaused};
      Object.assign(state,{panX:0,panY:0,yaw:0,pitch:-.12,focus:id,
        zoom:['wall','vacuole','cytoplasm'].includes(id)?1.65:2.5});
      setPaused(false);
      last=performance.now();
      render();
    },
    stop(){stop();render();},
    reset,
    select(id,zoom) {
      // Another item may have already replaced the detail panel.
      if(state.dive){state.dive.onExit=()=>{};leaveSection();}
      stop();
      active=id;
      state.panX=state.panY=0;
      if(zoom)state.zoom=zoom;
      state.focus=state.zoom>1?id:null;
      render();
    },
    reveal(id) {marked=id;reset();},
    destroy() {
      cancelAnimationFrame(frame);observer.disconnect();
      document.removeEventListener('keydown',escape);
      view.destroy();host.classList.remove('is-expanded');host.replaceChildren();
    }
  };
}
