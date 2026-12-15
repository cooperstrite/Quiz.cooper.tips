// Original vector diagrams. Each image has its own gradient definitions and works offline.
const times = (n, fn) => Array.from({length: n}, (_, i) => fn(i)).join('');
const group = (x, y, scale, shape, angle = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})">${shape}</g>`;
const oval = (x, y, rx, ry, color, stroke = 'none', width = 1.6) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${color}" stroke="${stroke}" stroke-width="${width}"/>`;
const dot = (x, y, r, color) => oval(x,y,r,r,color);
const path = (d, stroke, width = 2, fill = 'none') => `<path d="${d}" stroke="${stroke}" stroke-width="${width}" fill="${fill}"/>`;
const gradients = {
  lilac:['#f4deff','#c094f8','#8453ce'], pink:['#ffc4dd','#f15d97','#b52567'],
  aqua:['#f0fcff','#96e4ef','#45b0ce'], green:['#e6ffab','#7cce67','#248d60'],
  orange:['#ffe698','#ffad4b','#ec6336'], blue:['#cbf5ff','#58b4ec','#2464b3'],
  teal:['#96f7de','#41d3af','#0f8979'], yellow:['#fff4c7','#ffdf80','#eca746'],
};
const paint = key => `url(#${key})`;
const defs = Object.entries(gradients).map(([key, colors]) =>
  `<radialGradient id="${key}" cx=".3" cy=".23" r=".84">${colors.map((c,i) => `<stop offset="${i/2}" stop-color="${c}"/>`).join('')}</radialGradient>`).join('');
const purple = '#63369e', blue = '#235baa', rose = '#b5235b', green = '#147454';
const specks = (n, r, color) => times(n, i => {
  const a = 2.4*i, d = Math.sqrt((i+.2)/n)*r;
  return dot(Math.sin(a)*d,Math.cos(a)*d,1+i%3*.48,color);
});
const dna = () => times(15, i => {
  const y = 17*Math.sin(i*Math.PI/5);
  return path(`M${7*i-49} ${y}v${-2*y}`,i%2?'#61b4e6':'#ed9a4e',3);
}) + times(2, i=>group(0,0,1,path('M-52 -6 Q-38 32 -17 0T18 0T53 0',i?purple:rose,5),180*i));
const mito = () => path('M-53 3 C-55-26-24-35-3-22 Q10-13 32-16 C63-18 59 26 24 26 0 27-8 14-25 22-45 31-52 18-53 3Z','#b74524',2.5,paint('orange')) +
  path('M-44 3Q-40-21-35-3T-25-7T-15-6T-4-1T7 4T18 5T28 4T39 2','#be402b',5) +
  path('M-44 1Q-40-23-35-5T-25-9T-15-8T-4-3T7 2T18 3T28 2T39 0','#ffe4a3',2.2);
const chloro = () => oval(0,0,56,30,paint('green'),green,2.6) + oval(0,0,50,25,'none','#d2ffa3') +
  path('M-36 2H34',green,4) + times(3, j=>times(j===1?6:4, i=>oval(28*j-28, (j===1?14:9)-i*5,11,3.6,'#32ac59',green)));
const nucleus = () => dot(0,0,43,paint('lilac')) + oval(0,0,42,42,'none',purple,3) +
  oval(0,0,36,36,'none','#f6dcff',2) + times(12, i=>group(0,0,1,oval(0,39,3,2,'#4d3093'),i*30)) +
  path('M-23 3C-34-14-19-25-18-12S-5-5-9-20 16-31 8-22 21-18 23-10 M-25 12C-11 7-29 27-10 20S-1 31 10 27',purple,2.8) +
  oval(11,5,14,14,paint('pink'),rose,2);
const reticulum = (rough = true, golgi = false) => times(golgi?5:4, i => {
  const w = 38 + 4*Math.sin(i*1.4), y = i*14 - (golgi?34:28);
  const d = `M${-w} ${y}Q0 ${y+18} ${w} ${y}`;
  const color = golgi?rose:(rough?blue:'#068474');
  return path(d,color,13)+path(d,golgi?'#ff96ae':(rough?'#86c5ff':'#63e3bf'),9) +
    path(`M${-w} ${y-2}Q0 ${y+16} ${w} ${y-2}`,'#ffffffa8',2) +
    (rough?times(6, j=>dot(j*13-32,y+1-(j-2.5)**2,2.9,purple)):'');
}) + (golgi?dot(55,14,7,paint('pink'))+dot(-55,-14,5,paint('pink'))+dot(53,-8,4,paint('pink')):'');
const vac = () => oval(0,0,48,35,paint('aqua'),'#1d8abb',3)+path('M-34-11Q-24-26-6-26','#fff',4)+dot(23,14,8,'#bff3ff');
const ribosome = () => path('M-50 7Q-15 1 0 6T50 7',blue,4) +
  path('M-30 2C-38-17-16-42 2-31Q26-29 28-2Q21 6-30 2Z',purple,2,paint('lilac')) +
  oval(-2,19,24,11,paint('pink'),rose);
const lipids = n => times(n,i=>times(2,j=>group((i-(n-1)/2)*12,0,1,
  path('M-2-22v9l-2 6v4M2-22v12l2 6','#389dbe',2.4)+dot(0,-24,5.6,paint('blue')),j*180)));
const bilayer = () => lipids(10)+oval(-26,1,10,35,paint('lilac'),purple)+oval(33,-4,10,31,paint('pink'),rose);
const fiber = (tube=false) => times(tube?5:2, j=>times(12, i =>
  dot(i*9-50, tube?j*8-16:Math.cos(i*.8)*7*(j?1:-1),5.6,paint(j%2?'blue':'teal'))));
const lysosome = () => oval(0,0,36,36,paint('pink'),rose,3)+specks(30,30,'#ac1653')+specks(10,25,'#ffdb7e');
const contractile = () => times(8,i=>group(0,0,1,path('M0 5Q-7 23 0 40Q7 22 0 5Z',blue,2,paint('aqua')),45*i))+dot(0,0,15,paint('blue'));
const cilia = () => times(30,i=>group(Math.sin(i*Math.PI/15)*52, Math.cos(i*Math.PI/15)*28,1,path('M0 0Q5 4 3 9','#3693ae',1.4),-i*12));
const pond = {
  paramecium: () => cilia()+path('M-54 1C-53-36 52-42 54 0 55 28 25 29 13 20S-8 32-31 25Q-56 20-54 1Z','#2c8d9c',2,paint('aqua'))+
    specks(28,23,'#2a9fb1') + oval(-6,-6,14,8,paint('lilac'),purple)+group(-33,1,.31,contractile())+group(32,-1,.31,contractile()),
  euglena: () => path('M-45-1Q-64-7-53-21T-25-37T0-46',green,2) +
    path('M-42-8Q-17-39 57 7Q-19 28-42 12Q-51 3-42-8Z', green,2,paint('green'))+
    times(5,i=>group(-24+i*12, (i%2)*10-6,1,oval(0,0,9,3.7,'#087f52'),30))+dot(-36,0,4,'#f4513a')+dot(0,0,7,paint('lilac')),
  stentor: () => path('M-45-31Q-16-14 49-15L42 32Q-12-7-53-12Z','#166c87',2,paint('teal'))+
    oval(42,9,11,24,paint('aqua'),'#166c87')+times(11,i=>path(`M48 ${i*4-12}l9 1`,'#166c87',1.6))+
    times(9,i=>dot(23-i*6, 6-i*2.7, 3,purple)),
  spirostomum: () => path('M-60 5Q-35-29 4-5T62-5','#399499',25)+
    path('M-60 5Q-35-29 4-5T62-5','#a0e0d3',21)+
    times(21,i=>group(i*6-60,-11*Math.sin(i*.31),1,path('M0-15v6M0 9v6','#399499',1.4)+dot(0,0,2.4,purple))),
  amoeba: () => path('M-34-15C-53-46-15-43-8-24S26-57 38-32 16-12 42-11 62 17 37 15 29 48 7 36-9 12-30 30-61 20-43 7-59 5-58-10-46 0-34-15Z','#4e7faa',2,paint('aqua'))+
    specks(28,25,'#5395ab')+dot(2,3,12,paint('lilac'))+dot(27,-18,6,paint('teal'))+dot(-20,-5,5,paint('pink')),
  tardigrade: () => times(4,i=>group(30*i-43,0,1,
    oval(-5,17,11,16,'#deb878','#936037')+path('M-14 36l4-7m0 9 4-9','#936037')+
    oval(0,2,21,27,paint('yellow'),'#ae743e')+oval(7,20,9,15,paint('yellow'),'#936037')+path('M7 40l-1-8m6 6-3-6','#936037'),i===3?-15:8))+
    dot(-51,-5,3,'#372938')+oval(-61,2,5,3,'#ac703a'),
  daphnia: () => path('M-18-24C20-47 56-15 45 19L61 36 30 27Q-11 46-23 3Z','#9b5b28',2,paint('yellow'))+
    oval(-27,-11,18,17,paint('orange'),'#9b5b28')+dot(-32,-14,7,'#362448')+dot(-34,-16,2,'white')+
    path('M-16-19Q-21-36-52-41M-25-32l-5-12M-31-35l-16 6M-27-1Q-58 6-48 34M-48 10l-16 2M-50 17l-11 8','#9b5b28',2)+
    times(5,i=>path(`M${-12+i*7} 0q12 12 0 20`,'#bb6d2e',2))+dot(17,-10,9,paint('pink')),
};
const whole = (plant=false) => (plant?
  '<rect x="-65" y="-42" width="130" height="84" rx="13" fill="url(#green)" stroke="#18714e" stroke-width="7"/><rect x="-59" y="-36" width="118" height="72" rx="8" fill="#e5ffc9" stroke="#4a9f48" stroke-width="3"/>':
  oval(0,0,60,44,paint('aqua'),'#258aa3',4)+oval(0,0,55,39,'none','#edffff',1.7)) +
  specks(34,36,plant?'#52a359':'#368ca4') +
  (plant?group(15,3,.78,vac())+group(-36,20,.32,chloro(),18)+group(36,-26,.3,chloro(),8)+group(-31,-5,.46,nucleus()):
  group(-9,-3,.49,nucleus())+group(28,-9,.31,reticulum(false,true),55)+group(-34,4,.27,reticulum(),80)+dot(23,18,6,paint('pink'))+group(3,29,.23,vac()))+
  group(-10,-29,.21,mito(),-12)+group(39,16,.23,mito(),-57)+group(-27,25,.21,mito(),24);
const pictures = {
  ...pond, cell: whole, animal: whole, plant: ()=>whole(true), protist:pond.paramecium,
  unicellular: pond.amoeba,
  eukaryote: ()=>group(-29,5,.62,whole())+group(35,-10,.51,whole(true)),
  fungus: ()=>oval(26,-23,20,18,paint('yellow'),'#976c3f',5)+oval(-8,7,38,34,paint('yellow'),'#976c3f',6)+dot(5,-2,12,paint('lilac'))+dot(-21,14,14,paint('aqua'))+dot(29,-24,5,paint('lilac')),
  prokaryote: ()=>path('M35 0Q56-6 56 16T72 31',green,3)+'<rect x="-59" y="-28" width="102" height="56" rx="28" fill="url(#teal)" stroke="#147454" stroke-width="5"/>'+
    specks(19,24,green)+path('M-35-4C-20-27 22 8-6 11S-25-12-4-4 6 22 20 5-18-12-26 1Z',purple,3),
  organelle: ()=>group(-25,-12,.64,nucleus())+group(28,15,.52,mito(),-25)+group(-18,27,.4,reticulum(false,true),12),
  nucleus, nucleolus: ()=>group(-28,0,.75,nucleus())+path('M-20 5L27-16M-20 5L28 23',rose,1.5)+dot(37,3,23,paint('pink'))+group(37,4,.5,specks(30,35,rose)),
  nucleoplasm: ()=>dot(0,0,41,paint('lilac'))+specks(42,36,purple)+dot(-16,-5,14,paint('pink'))+path('M58-25 19 0 24-10M19 0l12 1',purple,3),
  envelope: ()=>nucleus()+path('M-60-40l29 14m-9 3 9-3-3-10',purple,4),
  chromosomes: ()=>times(2,i=>group((i?1:-1)*26,0,.9,path('M-15-32 15 32M15-32-15 32',i?rose:purple,17)+path('M-17-33-7-13M12-32 6-21','#fff8',4)+dot(0,0,5,'#fbd651'),i?10:-10)),
  dna, rna:()=>path('M-57 0Q-46 30-23 0T16 0T54 0',purple,5)+times(13,i=>path(`M${i*8-50} ${Math.cos((i-1)*.63)*14}l6 12`,i%2?rose:blue,3)),
  mitochondria:mito, chloroplast:chloro, rough:reticulum, smooth:()=>reticulum(false), golgi:()=>reticulum(false,true),
  ribosomes:ribosome, vacuole:vac, contractile, lysosome, vesicle:()=>dot(0,0,33,paint('aqua'))+times(5,i=>dot(i*9-18,Math.sin(i*2)*10,7,paint('orange'))),
  membrane:bilayer, bilayer:()=>lipids(10), lipids:()=>group(0,0,1.38,lipids(3)),
  cholesterol:()=>lipids(9)+path('M-5 17l8-6-5-11 7-9-7-8','#cc5a20',9),
  wall:()=>group(-7,0,.9,whole(true))+path('M68 0H48l6-7m-6 7 7 7','#034639',4),
  cytoplasm:()=>whole()+path('M62-31 14 12 21 0M14 12l13-3','#14547e',3),
  protoplasm:()=>whole()+path('M-65-30-10-6l-12 2m12-2-7-9M60 36 9 10l6 10m-6-10 10-1','#174a70',3),
  atp:()=>path('M-59-12l16-9L-27-12V6l-16 9L-59 6Z',purple,3,paint('lilac'))+path('M-25 0H54',purple,4)+times(3,i=>dot(i*26-4,0,12,paint('orange'))+`<text x="${i*26-4}" y="5" text-anchor="middle" fill="#753816" font-family="sans-serif" font-weight="bold" font-size="13">P</text>`),
  protein:()=>times(28,i=>dot(Math.sin(.76*i)*39,Math.sin(.54*i)*27,8,paint(['blue','pink','yellow','teal'][Math.floor(i/7)]))),
  enzyme:()=>path('M-45-24Q-17-34-13-20L1-6 17-20Q29-37 44-16C74 53-69 62-45-24Z',purple,3,paint('lilac'))+path('M-17-32 0-16 17-32Z',rose,2,paint('pink')),
  cellulose:()=>times(4,j=>group(0,j*15-22,1,times(9,i=>dot(i*13-52,0,6.2,paint(j%2?'teal':'green'))))),
  chlorophyll:()=>group(-15,0,.8,chloro())+path('M-12 0L34-28M-12 0L37 23',green,2)+dot(39,-3,22,'#20963d')+specks(6,4,'#b9da4b'),
  cytoskeleton:()=>whole()+times(6,i=>group(0,0,1,path('M-37 0Q0-12 37 0',i%2?rose:purple,2),30*i)),
  tubules:()=>fiber(true), filaments:()=>fiber(), cilia:()=>cilia()+oval(0,0,52,28,paint('aqua'),'#39879a'),
  flagellum:()=>oval(-28,0,24,17,paint('teal'),green)+path('M-4 0C23-52 40 54 65-7',green,3),
  stomata:()=>'<rect x="-65" y="-40" width="130" height="80" rx="20" fill="#c7eeac"/>'+times(2,i=>group(0,0,1,
    path('M0-29C-42-50-56 40 0 29Q9 24-3 13Q-11 0-3-14Q9-24 0-29Z',green,2,paint('green'))+
    times(5,j=>dot(-21+Math.cos(j*1.6)*5,j*10-20,3.4,green)),i*180)),
  photosynthesis:()=>dot(-42,-24,15,paint('orange'))+path('M-23-15-8-3M-37-4-28 8','#e89128',4)+group(12,14,.77,chloro())+dot(35,-13,7,paint('blue'))+dot(48,-31,10,paint('blue')),
  respiration:()=>group(-10,-7,.85,mito())+group(25,24,.6,pictures.atp()),
  osmosis:()=>group(0,0,.72,lipids(9),90)+times(10,i=>dot(i<8?-50+9*(i%3):37,i<8?-29+9*i:i*38-320,4,paint('pink')))+path('M41 0H-32l9 9m-9-9 9-9',blue,4),
};
const cache = new Map();
export function diagram(id) {
  if (!cache.has(id)) {
    const angle = ['euglena','stentor','spirostomum','mitochondria','chloroplast','dna','filaments','tubules','paramecium'].includes(id) ? -20 : 0;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 110" stroke-linecap="round" stroke-linejoin="round"><defs>${defs}</defs>${group(80,55,1,pictures[id](),angle)}</svg>`;
    cache.set(id, 'data:image/svg+xml,' + encodeURIComponent(svg));
  }
  return cache.get(id);
}

// Diagrams for the optional list. Arrows distinguish nearby structures.
const arrow = (x,y,angle=0) => group(x,y,1,path('M0 0h32M8-7 0 0l8 7','#15253c',3),angle);
const barrel = () => times(6,j=>path(`M-27 ${j*5-14}h54`,j%2?'#488cbd':'#79c8f7',6))+
  oval(27,-2,7,15,'#204570','#72c9f9',4);
const pair = () => group(-20,-8,.87,barrel(),35)+group(17,10,.87,barrel(),-55);
const net = (r, color) => times(8,i=>group(0,0,1,path(`M${-r} 0Q-12 -24 0 0T${r} 0`,color,2.2),i*25));
const stack = () => times(5,i=>oval(0,15-i*9,25,8,paint('green'),green,2));
const neighbor = (color, stroke) => times(2,i=>group(i?32:-32,0,1,`<rect x="-27" y="-34" width="54" height="68" rx="9" stroke="${stroke}" fill="${paint(color)}" stroke-width="5"/>`+dot(0,0,12,paint('lilac'))));
Object.assign(pictures,{
  centrioles:pair,
  centrosome:()=>times(16,i=>group(0,0,1,path('M0 0L0 46','#4cafaa',2.6),22.5*i))+oval(0,0,36,33,'#abebda','#4cafaa')+group(0,0,.68,pair()),
  peroxisomes:()=>oval(0,0,37,37,paint('teal'),green,3)+specks(37,32,green)+group(0,0,.5,barrel(),35),
  intermediate:()=>times(4,i=>path(`M-50 ${i*6-14}q12 14 25 0t25 0t25 0t25 0`,i%2?purple:'#ac70ea',4.8)),
  pores:()=>nucleus()+times(3,i=>group(0,0,1,oval(0,39,5,4,paint('yellow'),purple),30*i))+arrow(-1,39,-18),
  lamina:()=>dot(0,0,43,paint('lilac'))+net(36,purple)+oval(0,0,37,37,'none',purple,3)+arrow(33,-16,-22),
  plasmodesmata:()=>neighbor('green',green)+times(3,i=>path(`M-12 ${i*16-16}h24`,'#006555',7)+path(`M-12 ${i*16-16}h24`,'#d6f39e',3)),
  thylakoids:()=>group(-13,7,1,stack())+oval(-13,-31,25,8,paint('green'),green,2)+arrow(14,-31),
  grana:()=>group(-25,0,.85,stack())+group(25,7,.85,stack()),
  stroma:()=>chloro()+arrow(15,-15,-41),
  cristae:()=>mito()+arrow(6,-4,-68),
  matrix:()=>mito()+arrow(-29,10,110),
  chromatin:()=>dot(0,0,42,paint('lilac'))+times(4,i=>group(0,0,1,path('M-15-27C-6-44 15-5 25-18S-4-24-5-11-25-13-23-5',purple,3),90*i)),
  nucleosomes:()=>path('M-66 0Q-48-23-27 0T12 0T51 0L65 2',rose,3)+times(4,i=>group(i*31-46,i%2?8:-9,1,dot(0,0,12,paint('lilac'))+path('M-11-6Q3 1 11-5M-11 1Q1 9 11 2',rose,3),25)),
  extracellular:()=>net(47,'#64bde5')+times(3,i=>group(0,0,1,dot(30,-6,16,paint('pink')),120*i)),
  glycocalyx:()=>group(0,16,.9,bilayer())+times(9,i=>group(i*12-48,-5,1,path('M0 0v-28m0 14-6-6m6 2 5-9',green,2)+dot(0,-28,3,paint('green')))),
  junctions:()=>neighbor('aqua',blue)+times(4,i=>group(0,i*12-18,1,path('M-10 0H10',purple,7)+dot(0,0,4,paint('pink')))),
  plasmids:()=>pictures.prokaryote()+oval(21,10,10,6,'none',rose,3)+arrow(28,15,26),
  pili:()=>pictures.prokaryote()+times(10,i=>path(`M${i*7-44} -27l5 -14M${i*7-44} 27l-6 13`,green,2.5)),
  capsule:()=>'<rect x="-69" y="-40" width="123" height="80" rx="39" fill="url(#yellow)" stroke="#bd7825" stroke-width="2"/>'+pictures.prokaryote()+arrow(29,-29,-27),
  mesosomes:()=>pictures.prokaryote()+path('M-39-26C-15-17-51 23-29 10S-15-10-26-25',green,4)+arrow(-32,-11,-125),
  endosomes:()=>oval(0,0,33,27,paint('aqua'),blue)+dot(-9,-2,11,paint('orange'))+dot(15,4,8,paint('pink'))+dot(-44,-23,11,paint('orange'))+dot(42,28,10,paint('pink')),
  proteasomes:()=>group(0,0,1.1,barrel(),-40)+times(11,i=>dot(i*3-52,36-i*1.9+3*Math.sin(i),3,paint('pink')))+times(6,i=>dot(i*6+30,-29+i%3*7,3,paint('pink'))),
  droplets:()=>dot(-13,4,35,paint('yellow'))+dot(28,-24,16,paint('orange'))+dot(40,12,12,paint('yellow'))+path('M-38-5q4-12 16-15','white',4),
});
