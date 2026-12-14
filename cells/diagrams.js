import { diagram } from './art.js';
import { shortName } from './terms.js';

const jobs={
  nucleus:'Directs cell activities',rough:'Processes new proteins',smooth:'Makes lipids',
  mitochondria:'Supply energy as ATP',golgi:'Sorts and packages cargo',
  membrane:'Controls what crosses',wall:'Gives the cell support',
  vacuole:'Stores water and solutes',lysosome:'Digests worn-out parts',ribosomes:'Builds proteins',
  cytoplasm:'Surrounds the nucleus',envelope:'Controls nuclear traffic',
  nucleolus:'Makes ribosome parts',nucleoplasm:'Fluid inside the nucleus',
  chromosomes:'Carry DNA instructions',chloroplast:'Uses light to make sugars',
};
// Keep the reference points independent of the live model's orientation.
const labelRows=plant=>[
  [['rough',438,150],['smooth',364,218],['envelope',390,288],['chromosomes',437,316],
    ['nucleolus',499,316],plant?['mitochondria',401,413]:['lysosome',401,413],['cytoplasm',425,474]],
  [plant?['chloroplast',658,123]:['mitochondria',658,123],['ribosomes',584,189],['nucleoplasm',502,266],
    ['nucleus',532,287],['vacuole',688,311],['golgi',612,444],
    ['membrane',plant?812:695,plant?434:508],...(plant?[['wall',713,525]]:[])],
];
const draw=(id,x,y,k,angle=0)=>`<image href="${diagram(id)}" x="-80" y="-55" width="160" height="110" transform="translate(${x} ${y}) rotate(${angle}) scale(${k})"/>`;
const line=(id,x,y,side,position,n)=>{
  const x0=side?890:230,elbow=side?851:269,y0=position;
  const tx=side?903:217, align=side?'start':'end';
  return `<g role="button" class="part-label" data-label="${id}" tabindex="0">
    <path d="M${x0} ${y0}H${elbow}L${x} ${y}" fill="none"/>
    <circle cx="${x}" cy="${y}" r="5"/>
    <g text-anchor="${align}" transform="translate(${tx} ${y0})">
      <rect x="${side?-7:-208}" y="-31" width="215" height="62" rx="12"/>
      <text class="answer" y="-3">${shortName(id)}</text>
      <text class="job answer" y="18">${jobs[id]}</text>
      <text class="guess" y="7">${n} · Reveal</text>
    </g></g>`;
};
function illustration(plant){
  let n=0;
  const rows=labelRows(plant);
  const labels=rows.map((side,s)=>side.map(([id,x,y],i)=>line(id,x,y,s,40+516*i/(side.length-1),++n)).join('')).join('');
  const cell=plant?`<rect x="294" y="71" width="532" height="454" rx="57" fill="url(#plant-fluid)" stroke="#6fa642" stroke-width="17"/>
    <rect x="308" y="85" width="504" height="426" rx="42" stroke="#27806b" stroke-width="5" fill="url(#grain)"/>`:
    `<path id="animal-edge" d="M552 58 C691 52 824 126 824 290 S739 530 562 537 C400 545 289 439 294 287 S426 67 552 58Z" fill="url(#animal-fluid)" stroke="#267ba9" stroke-width="9"/>
    <path d="M552 58 C691 52 824 126 824 290 S739 530 562 537 C400 545 289 439 294 287 S426 67 552 58Z" stroke="#d8fdff" stroke-width="2" fill="url(#grain)"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" class="atlas" viewBox="0 0 1120 596" aria-label="${plant?'Plant':'Animal'} cell diagram">
    <defs>
      <radialGradient id="plant-fluid"><stop stop-color="#f5ffe4"/><stop offset="1" stop-color="#c6ebaf"/></radialGradient>
      <radialGradient id="animal-fluid"><stop stop-color="#f2fbff"/><stop offset="1" stop-color="#9eddeb"/></radialGradient>
      <pattern id="grain" width="47" height="37" patternUnits="userSpaceOnUse"><g fill="#216899" opacity=".18">
        <circle cx="19" cy="25" r="2"/><circle cx="41" cy="4" r="3"/><circle cx="4" cy="12" r="1.6"/></g></pattern>
    </defs>
    ${cell}
    <g stroke="#4280a1" stroke-width="2" fill="none" opacity=".16">
    ${Array.from({length:13},(_,i)=>`<path d="M${346+i*14} ${230+i*11} Q${437+i*31} ${415-i*18} ${723-i*18} ${449-i*18}"/>`).join('')}
    </g>
    ${draw('rough',460,156,1.33,-13)}
    ${draw('smooth',362,224,.87,67)}
    ${draw('nucleus',477,304,1.97)}
    ${draw('golgi',602,443,1.22,7)}
    ${draw(plant?'mitochondria':'lysosome',407,416,plant?.91:.87)}
    ${draw(plant?'chloroplast':'mitochondria',655,136,1.12,18)}
    ${draw('vacuole',686,302,plant?2.26:1.17)}
    ${draw('mitochondria',734,plant?426:399,plant?.72:.8,61)}
    ${plant?draw('chloroplast',357,141,.71,-17)+draw('chloroplast',486,477,.75,32):
      draw('mitochondria',486,476,.78,39)+draw('lysosome',736,213,.52)}
    ${Array.from({length:9},(_,i)=>draw('ribosomes',584+28*Math.sin(i*2.4)*Math.sqrt(i),189+19*Math.cos(i*2.4)*Math.sqrt(i),.205,i*31)).join('')}
    ${labels}
    </svg>`;
}

export function showDiagram(root,type) {
  root.innerHTML=`<section class="panel atlas-panel">
    <div class="line"><h2>${type==='plant'?'Plant':'Animal'} cell diagram</h2>
      <button class="btn secondary test-labels" aria-pressed="false">Hide labels</button></div>
    <p>${type==='plant'?'Find the green chloroplasts, rigid outer wall and large central vacuole.':'Notice the flexible membrane and small storage sacs. Look inside the purple nucleus.'} Select a label for its vocabulary entry.</p>
    <p class="scroll-note">Swipe across the diagram to see both sides.</p>
    <div class="atlas-frame" tabindex="0">${illustration(type==='plant')}</div>
    <p class="scale-note">Structures are enlarged for study. Thin lines connect each part to its main job.</p>
  </section>`;
  const toggle=root.querySelector('.test-labels');
  const text=root.querySelector('p'),initial=text.textContent;
  const labels=root.querySelectorAll('[data-label]');
  let testing=false;
  function update(label,hidden) {
    label.classList.toggle('hide-answer',hidden);
    label.setAttribute('aria-label',hidden?label.querySelector('.guess').textContent:'Study '+shortName(label.dataset.label));
  }
  toggle.onclick=()=>{
    testing=!testing;
    toggle.setAttribute('aria-pressed',testing);
    toggle.textContent=testing?'Show all labels':'Hide labels';
    text.textContent=testing?'Name each numbered part, then select its number to check your answer. Select it again to hide the answer.':initial;
    labels.forEach(label=>update(label,testing));
  };
  labels.forEach(label=>{
    update(label,false);
    label.onclick=()=>{
      if(testing)update(label,!label.classList.contains('hide-answer'));
      else location.hash='vocabulary/'+label.dataset.label;
    };
    label.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();label.onclick();}};
  });
}
