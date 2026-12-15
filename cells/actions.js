// Small process diagrams use the same colors as the cutaway. Timing is illustrative.
import { diagram } from './art.js';
const base = id=>`<image href="${diagram(id)}" x="58" y="8" width="184" height="124"/>`;
const item = (color, path, start=0, r=6, label='') =>
  `<g><circle fill="${color}" r="${r}" stroke="#fff" stroke-width="1.6"/>
    ${label?`<text text-anchor="middle" font-size="10" y="3.5" font-weight="bold" fill="#38243b">${label}</text>`:''}
    <animateMotion path="${path}" dur="4s" begin="${-start}s" repeatCount="indefinite"/>
    <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.1;0.9;1" dur="4s" begin="${-start}s" repeatCount="indefinite"/></g>`;
const repeat = (n,fn) => Array.from({length:n},(_,i)=>fn(i)).join('');
const transfer = (id, incoming, outgoing, label) => base(id)+
  repeat(3,i=> item(incoming,'M15 44Q67 35 143 70',i*1.3,8))+
  repeat(3,i=> item(outgoing,'M153 70Q222 120 282 72',i*1.3, label?16:7,label));
const water = dir => repeat(4,i=>item('#2caff5',`M${dir?20:280} ${30+i*22}H${dir?280:20}`,i*.75));
const exit = id=>base(id)+repeat(5,i=>item('#f25d88', 'M135 80Q167 35 197 67T283 70',i*.15,4.7));
const demos={
  nucleus:()=>exit('nucleus'),
  chromosomes:()=>exit('chromosomes'),
  envelope:()=>exit('envelope'),
  nucleolus:()=>transfer('nucleolus','#f25d88','#9161da'),
  nucleoplasm:()=>base('nucleoplasm')+repeat(7,i=>item('#6332aa', 'M139 47Q172 24 184 66T130 92Z',i*.55,3)),
  mitochondria:()=>transfer('mitochondria','#eb9b33','#ffd04d','ATP'),
  chloroplast:()=>transfer('chloroplast','#fbc633','#81e28b','Sugar'),
  rough:()=>transfer('rough','#ae73da','#ff869d'),
  smooth:()=>transfer('smooth','#ed9955','#ffb934'),
  golgi:()=>transfer('golgi','#7d73ed','#e25591'),
  lysosome:()=>base('lysosome')+item('#8b50d8','M10 35L150 70',0,13)+
    repeat(6,i=>item('#8b50d8',`M150 70L260 ${12+21*i}`,0,3)),
  membrane:()=>'<g transform="rotate(90 150 70)">'+base('membrane')+'</g>'+water(true)+water(false)+item('#d97fc3','M12 60L112 60L14 88',.3,11),
  wall:()=>'<rect x="56" y="10" width="188" height="120" rx="26" fill="none" stroke="#418f49" stroke-width="9"/>'+
    '<rect x="62" y="16" width="176" height="108" rx="20" fill="#9ace61"><animate attributeName="rx" values="52;17;17;52" dur="5s" repeatCount="indefinite"/></rect>'+water(true),
  vacuole:()=>'<ellipse cx="150" cy="70" ry="50" fill="#85d8ff" stroke="#3896c3" stroke-width="4"><animate attributeName="rx" values="34;94;94;34" dur="5s" repeatCount="indefinite"/></ellipse>'+
    repeat(6,i=>item('#2e90ea',`M${i%2?20:280} ${18+20*i}L150 70`,i*.52)),
  ribosomes:()=>base('ribosomes')+repeat(10,i=>item(i%2?'#ea6680':'#32bea2','M151 60Q177 19 209 39T285 24',i*.33,5)),
  cytoplasm:()=>base('cell')+repeat(6,i=>item('#ff9927','M112 55Q157 10 200 59T130 100T112 55',i*.62,4)),
};
export const actions = {
  nucleus:'An RNA copy carries instructions out. The original DNA stays inside.',
  chromosomes:'A section of DNA is copied into an RNA message.',
  envelope:'An RNA message passes through an opening in the nuclear membrane.',
  nucleolus:'RNA and proteins join together to make ribosome parts.',
  nucleoplasm:'Small molecules move through the fluid around the nucleolus.',
  mitochondria:'With oxygen, mitochondria use energy from food to make ATP. Carbon dioxide and water are also produced.',
  chloroplast:'Light powers the process that builds sugars from carbon dioxide and water. Splitting water releases oxygen.',
  rough:'Proteins enter the folds and leave in tiny transport sacs.',
  smooth:'The smooth tubes make lipids for new membranes.',
  golgi:'The stack sorts incoming proteins and sends them out in packages.',
  lysosome:'Enzymes break large pieces of waste into smaller, reusable parts.',
  membrane:'Water passes through. A larger particle needs help to cross.',
  wall:'The cell pushes outward as water enters. The strong wall limits swelling.',
  vacuole:'A vacuole can expand as water moves into it. Plant cells often have one large central vacuole.',
  ribosomes:'The ribosome links amino acids into a growing protein chain.',
  cytoplasm:'Small structures move through the fluid around the nucleus.',
};
export function demonstration(id){
  return `<svg class="demo" role="img" aria-label="${actions[id]}" viewBox="0 0 300 140">${demos[id]()}</svg>`;
}
