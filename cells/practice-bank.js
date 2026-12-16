import { ids, terms } from './terms.js';
import { diagramKey } from './diagrams.js';
import { layout, reviewLabels } from './layout.js';

// The 20 definitions and 16 markers from the practice sheet also belong to
// the main bank. A class review reuses them without advancing quiz history.
export const sampleDefinitions = ['organelle','nucleolus','membrane','smooth','cytoplasm','golgi','rough',
  'nucleoplasm','wall','lysosome','ribosomes','prokaryote','nucleus','cell','envelope',
  'eukaryote','mitochondria','chloroplast','vacuole','chromosomes'];
export const labelQuestions = Object.entries(reviewLabels).flatMap(([type,keys])=>
  Object.entries(keys).map(([label,id])=>({format:'label',type,id,label})));

// Each row gives a writing prompt, a true/false clue, and the term to
// propose for a false match. The last clue is for multiple choice outside
// the class sheet. Matching uses the short vocabulary definitions.
const concepts = {
  cell: [
    'What is the general term for the smallest living unit of an organism?',
    'A bacterium consists of just one of these living units.', null],
  organelle: [
    'A nucleus and a chloroplast have different jobs. What general name covers both structures?',
    'A mitochondrion is one example of this kind of working part inside a cell.', 'cell'],
  animal: [
    'Classify a cell from the lining of your cheek as animal, plant, fungal or protist.',
    'A cell from the lining of your mouth belongs to this group.', null,
    'A veterinarian examines a cell from a dog’s skin. Which group does the cell belong to?'],
  plant: [
    'Name the cell type that has a cellulose wall, a large central vacuole and, in a green leaf, chloroplasts.',
    'A cell from the green inside of a leaf is an example of this type.', 'fungus',
    'An onion bulb cell has a cellulose wall even though it lacks green chloroplasts. Which type is it?'],
  fungus: [
    'Which kind of cell has a wall made with chitin and can form a bud in baker’s yeast?',
    'Cells of this kind make up mushrooms and have walls containing chitin.', null,
    'A bread maker uses yeast to raise dough. What kind of cell is doing the work?'],
  prokaryote: [
    'What term groups bacteria and archaea together based on their lack of a membrane-bound nucleus?',
    'A bacterium belongs to this group because it has no nucleus.', 'eukaryote'],
  eukaryote: [
    'What term groups together organisms as different as an oak tree, a cat and a yeast, based on their cells having nuclei?',
    'An amoeba belongs to this group because its cell contains a nucleus.', null],
  protist: [
    'What informal group includes amoebas and paramecia but excludes animals, plants and fungi?',
    'A single Euglena with a nucleus belongs to this group of eukaryotes.', 'prokaryote',
    'A student groups Stentor with Amoeba because both are eukaryotes outside the plant, animal and fungus groups. What is this informal group called?'],
  unicellular: [
    'What term describes an organism that performs every life function within just one cell?',
    'An individual bacterium fits this description because it consists of one cell.', null,
    'A single paramecium moves, feeds and reproduces on its own. Which term describes how many cells it has?'],
  nucleus: [
    'Which compartment contains both the chromosomes and the nucleolus in a cheek cell?',
    'Most of a leaf cell’s genetic instructions are kept inside this compartment.', 'nucleolus'],
  nucleolus: [
    'A dense spot inside the nucleus assembles parts of ribosomes. What is its name?',
    'This small region in the nucleus helps make the two parts of a ribosome.', null],
  nucleoplasm: [
    'What fluid surrounds the nucleolus and chromosomes inside the nuclear membrane?',
    'This material fills the space inside the nuclear envelope around the chromosomes.', 'cytoplasm'],
  envelope: [
    'An RNA message exits the nucleus through a pore. Which double membrane contains that pore?',
    'Pores in this structure connect the inside of the nucleus with the cytoplasm.', null],
  chromosomes: [
    'What packages of DNA become easier to see under a microscope as a cell prepares to divide?',
    'A typical human body cell has 46 of these DNA packages in its nucleus.', 'ribosomes'],
  membrane: [
    'Which flexible barrier must a nutrient cross to enter the cytoplasm from outside a cell?',
    'This thin boundary controls which substances enter both plant and animal cells.', null],
  wall: [
    'What rigid layer keeps a plant cell’s outline in place even when the contents shrink?',
    'Cellulose fibers reinforce this layer outside the plant cell membrane.', 'membrane'],
  cytoplasm: [
    'Name the region inside the cell membrane but outside the nucleus where many chemical reactions take place.',
    'Free ribosomes can be found here between the nucleus and the cell membrane.', null],
  protoplasm: [
    'An old textbook groups the living contents of the nucleus and cytoplasm together. Which term does it use?',
    'This historical word covers living material on both sides of the nuclear membrane.', 'cytoplasm',
    'Which older name would include both the contents of the nucleus and the material around it?'],
  mitochondria: [
    'Which organelles make most of a heart muscle cell’s ATP during aerobic respiration?',
    'These organelles can keep making ATP in a plant cell after sunset.', null],
  rough: [
    'Name the folded membrane network with attached ribosomes that processes proteins for export.',
    'Ribosomes on its surface give these membrane folds a bumpy appearance.', 'smooth'],
  smooth: [
    'Which part of the ER lacks ribosomes and helps liver cells break down some harmful substances?',
    'This part of the ER builds lipids and has a surface free of ribosomes.', null],
  ribosomes: [
    'What structures read an RNA message and link amino acids into a chain?',
    'These protein builders can float free or attach to the endoplasmic reticulum.', 'lysosome'],
  golgi: [
    'A new protein has left the ER. Which stack of sacs sorts and packages it for delivery?',
    'This structure can prepare proteins for shipment out of the cell.', null],
  lysosome: [
    'Which enzyme-filled sac in an animal cell can digest parts of a damaged mitochondrion?',
    'An animal cell uses the digestive enzymes in this sac to recycle worn-out parts.', 'ribosomes'],
  vacuole: [
    'What large storage compartment loses water when a leaf cell starts to wilt?',
    'In a leaf cell, water filling this central sac helps the plant stay firm.', null],
  contractile: [
    'Which structure repeatedly fills and empties to remove excess water from a freshwater paramecium?',
    'This structure pumps extra water out of some single-celled pond organisms.', 'chloroplast',
    'A freshwater protist keeps gaining water. Which part can collect the extra water and expel it?'],
  chloroplast: [
    'Which organelle contains the green pigment that traps light for sugar production?',
    'The light-dependent steps of photosynthesis occur in this organelle.', null],
  stomata: [
    'What are the small openings controlled by pairs of guard cells on the surface of a leaf?',
    'Carbon dioxide enters a leaf through these openings.', 'ribosomes',
    'Closing these leaf openings helps limit water loss on a hot day. What are they?'],
  dna: [
    'What double-stranded molecule carries the instructions that a cell copies before division?',
    'Genes are sections of this molecule.', null,
    'Which molecule forms the double helix in a chromosome?'],
  rna: [
    'Which nucleic acid has a messenger form that carries instructions from the nucleus to a ribosome?',
    'A messenger form of this molecule is read during protein production.', 'atp',
    'A ribosome receives a single-stranded copy of a gene’s instructions. Which molecule is it reading?'],
  atp: [
    'Which three-letter energy carrier powers the sodium-potassium pump in an animal cell?',
    'A cell can use energy transferred by this molecule to move materials.', null,
    'A muscle needs a quick supply of usable chemical energy to contract. Which molecule supplies it?'],
  lipids: [
    'Fats and oils belong to what broad group of molecules that also includes major membrane building blocks?',
    'Fats and the molecules that form the main layers of a membrane belong to this group.', 'protein',
    'What family of molecules includes both energy-storing fats and phospholipids?'],
  bilayer: [
    'Name the double layer of lipids whose water-avoiding tails meet in the middle of a membrane.',
    'Its two sheets of molecules have water-friendly heads on the outer surfaces.', null,
    'A membrane diagram shows two rows of heads with their tails pointing inward. What arrangement is shown?'],
  cholesterol: [
    'Which lipid fits between other membrane lipids and helps regulate the flexibility of an animal cell membrane?',
    'This molecule helps stabilize animal cell membranes as conditions change.', 'cellulose',
    'What substance sits between phospholipids and affects how freely they move in an animal cell?'],
  protein: [
    'What broad class of molecules consists of one or more folded chains of amino acids?',
    'An amino acid chain can fold into this kind of molecule and serve as a channel in a membrane.', null,
    'A ribosome joins amino acids in an order specified by RNA. What is it making?'],
  enzyme: [
    'What is the name for a biological catalyst that makes a chemical reaction run faster?',
    'Digestive molecules that speed the breakdown of food are examples of this kind of catalyst.', 'dna',
    'What do biologists call a catalyst that speeds up a chemical reaction inside a cell?'],
  cellulose: [
    'Name the material made from linked sugars that forms stiff fibers in a plant cell wall.',
    'Plant cell walls gain strength from fibers of this carbohydrate.', null,
    'Which material helps a plant wall resist stretching when water flows into the cell?'],
  chlorophyll: [
    'Name the green light-absorbing pigment found inside chloroplasts.',
    'This pigment absorbs light that powers sugar production in a leaf.', 'cellulose',
    'Which molecule gives leaves their green color and helps them capture light energy?'],
  photosynthesis: [
    'Which process uses light to make sugars from carbon dioxide and water, releasing oxygen?',
    'This process uses light energy to build sugars in a green leaf.', null,
    'A sunlit water plant takes in carbon dioxide and releases oxygen bubbles. Which process explains the bubbles?'],
  respiration: [
    'Which process releases energy from food to make ATP in both a plant root and a muscle?',
    'Cells use this process to transfer energy from food into ATP.', 'photosynthesis',
    'A plant in the dark uses oxygen to release energy from stored sugars. Which process is happening?'],
  osmosis: [
    'At equal pressure, water flows across a membrane toward the higher concentration of trapped solute. What is this net movement called?',
    'This process can cause a cell to swell when placed in a dilute solution.', null,
    'Water crosses a membrane that blocks sugar. What is the net flow toward the more concentrated sugar solution called?'],
  paramecium: [
    'Which slipper-shaped pond swimmer uses rows of tiny hairs to move food into a groove?',
    'A slipper shape, a feeding groove and rows of beating hairs help identify this organism.', 'amoeba',
    'A pond organism has an oral groove and star-shaped structures for removing water. Which swimmer is it?'],
  euglena: [
    'Which green pond organism has an eyespot and swims with a long whiplike tail?',
    'This single-celled swimmer can have both chloroplasts and a red eyespot.', null,
    'Which pond swimmer can use light to make sugars and a long flagellum to move?'],
  stentor: [
    'Which trumpet-shaped protist can anchor its narrow end while feeding at its wide end?',
    'This protist can attach to a surface and fan water into its flared opening.', 'spirostomum',
    'You see a pond organism shaped like a trumpet with beating hairs around its rim. What is it?'],
  spirostomum: [
    'Which very long, slender pond ciliate can suddenly shorten its whole body?',
    'This wormlike swimmer is one long cell capable of rapid contraction.', null,
    'Which single-celled pond organism looks like a thin moving thread and can contract quickly?'],
  amoeba: [
    'Which shape-changing protist surrounds food by extending temporary arms?',
    'This organism uses extensions called pseudopods to move and capture food.', 'paramecium',
    'A pond cell flows around a food particle and changes its outline as it moves. Which organism is it?'],
};

// All 19 visible 3D targets have a location and a function task. Seven
// also have an applied task. The movable letter pins are assigned at play.
export const visible = Object.fromEntries(Object.entries(layout).map(([type,parts])=>
  [type,Object.keys(parts).filter(id=>id!=='cytoplasm')]));
const locate = {
  animal:{
    nucleus:['Find the nucleus of this animal cell.','Find the compartment a new RNA message must leave to reach the cytoplasm.'],
    rough:['Locate the rough ER in this animal cell.'],
    mitochondria:['Point to a mitochondrion.','A muscle contracts many times. Find the part that helps replace the ATP it uses.'],
    golgi:['Locate the Golgi apparatus.','Trace a protein leaving the ER to the stack that prepares it for delivery.'],
    membrane:['Find the cell membrane around this animal cell.'],
    lysosome:['Locate a lysosome.','A worn-out organelle needs to be broken down. Where could that happen?'],
    smooth:['Locate the smooth ER in this model.'],
    ribosomes:['Find a ribosome.'],
    vacuole:['Find the animal cell’s small vacuole.'],
  },
  plant:{
    nucleus:['Find the nucleus near the edge of this leaf cell.'],
    chloroplast:['Locate a chloroplast.','Follow sunlight to the part where it can power the production of sugar.'],
    vacuole:['Locate the large central vacuole.','A wilted plant gets water. Find the compartment that refills as the leaf firms up.'],
    wall:['Point to the cell wall.','Find the layer that resists the expanding contents when the cell gains water.'],
    membrane:['Find the cell membrane just inside the outer support layer.'],
    mitochondria:['Find a mitochondrion in the leaf cell.'],
    rough:['Locate the rough ER in this leaf cell.'],
    smooth:['Point to the smooth ER in this plant cell.'],
    golgi:['Find the Golgi apparatus in this plant cell.'],
    ribosomes:['Find a ribosome in this plant cell.'],
  },
};
const interactive = Object.entries(visible).flatMap(([type,parts])=>parts.flatMap(id=>
  [terms[id].clue,...locate[type][id]].map((clue,index)=>({format:'interactive',type,id,clue,index}))));

// Use every reference marker. For each class marker also ask about its job.
const labels = Object.keys(layout).flatMap(type=>Object.entries(diagramKey(type))
  .map(([id,label])=>({format:'label',type,id,label})));
const pictures = {
  animal:'This cell comes from a mammal. Which kind of cell is it?',
  plant:'Which kind of cell has a rigid wall and green chloroplasts?',
  fungus:'Which kind of cell is shown budding in this yeast sample?',
  protist:'Which informal group includes this single-celled swimmer, a paramecium?',
  eukaryote:'What general term applies to organisms whose cells have a membrane-bound nucleus like this?',
  prokaryote:'How is this bacterium classified based on its lack of a nucleus?',
  organelle:'What general term covers the different working parts shown together here?',
  nucleus:'Name the whole compartment containing the tangled DNA and dense inner spot.',
  nucleolus:'Name the dense spot where ribosome parts are assembled.',
  nucleoplasm:'What is the fluid around the threads inside this nucleus?',
  envelope:'Which boundary around the nucleus contains pores like this one?',
  chromosomes:'Which packages of genetic material are shown in their compact form?',
  membrane:'Which boundary contains the channels shown here and controls entry to the cell?',
  wall:'What rigid layer forms these partitions between plant cells?',
  cytoplasm:'Which region includes the fluid and organelles between the nucleus and the cell membrane?',
  mitochondria:'Which organelles have these inner folds and help produce ATP?',
  rough:'Identify the folded membranes with ribosomes on their surface.',
  smooth:'Identify this network of tubes where lipids are made.',
  ribosomes:'What is the structure building a chain from an RNA message?',
  golgi:'Which stack of sacs is shown packaging materials for transport?',
  lysosome:'What kind of sac is shown digesting fragments inside an animal cell?',
  vacuole:'Which storage structure fills most of this plant cell?',
  contractile:'What structure collects and pumps water out of this freshwater organism?',
  chloroplast:'Which organelle contains these green stacks and captures light?',
  stomata:'What are these openings between pairs of guard cells called?',
  dna:'Identify the molecule with two strands twisted into a helix.',
  rna:'Which nucleic acid carries a single-stranded message to a ribosome?',
  atp:'Name the energy carrier shown with three phosphate groups.',
  lipids:'What broad family of molecules forms these fat droplets?',
  bilayer:'What do we call this double arrangement of membrane lipids?',
  cholesterol:'Which lipid with four linked rings helps regulate the flexibility of animal cell membranes?',
  protein:'What broad class of molecule is this folded chain of amino acids?',
  enzyme:'What name describes this catalyst with a pocket that fits its substrate?',
  cellulose:'Which material forms these supporting fibers in plant cell walls?',
  chlorophyll:'Name the green pigment that captures light in these membranes.',
  photosynthesis:'Which process releases oxygen as this aquatic plant uses light to make sugars?',
  respiration:'Which process uses oxygen to help make ATP in the organelles shown?',
  osmosis:'These onion cells lost water in a concentrated salt solution. Which process moved the water?',
  paramecium:'Which slipper-shaped swimmer uses rows of cilia to move?',
  euglena:'Which swimmer uses a flagellum to move and has a red eyespot?',
  stentor:'Which trumpet-shaped organism can attach by its narrow end?',
  spirostomum:'Which long, slender ciliate can contract in an instant?',
  amoeba:'Which pond organism extends pseudopods to move and catch food?',
  tardigrade:'These tiny animals have four pairs of clawed legs each. What are they called?',
  daphnia:'Which freshwater crustacean swims with large, branching antennae?',
};
const conceptsById = Object.entries(concepts);
export const practiceBank = {
  interactive,
  label:[...labels,...labelQuestions.map(q=>({...q,job:true}))],
  choice:conceptsById.map(([id,row])=>({format:'choice',id,clue:row[3]??terms[id].clue})),
  write:conceptsById.map(([id,row])=>({format:'write',id,clue:row[0]})),
  truth:conceptsById.map(([id,row])=>({format:'truth',id,clue:row[1],test:row[2]??id})),
  match:Object.keys(concepts),
  image:ids.filter(id=>pictures[id]).map(id=>({format:'image',id,prompt:pictures[id]})),
};
