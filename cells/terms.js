import { spellingChecker } from '../spelling.js';
// The short clue is also used on the definition side of a matching round.
export const terms = {};
function add(id, name, group, clue, detail, aliases = []) {
  terms[id] = { id, name, group, clue, detail, aliases };
}

const types = 'Cell types';
add('cell', 'Cell', types, 'The smallest unit of life.', 'Some organisms are just one cell. Your body is made of many cells that work together.');
add('organelle', 'Organelles', types, 'Structures inside a cell that each perform a particular job.', 'For example, a mitochondrion helps supply energy and a ribosome builds proteins.', ['organelle']);
add('animal', 'Animal cell', types, 'A cell like one from your cheek, with a flexible membrane and no cell wall or chloroplasts.', 'Animal cells come in many shapes. Look for a thin boundary and smaller storage sacs. Most animal cells have a nucleus. Mature human red blood cells are an exception.', ['animal']);
add('plant', 'Plant cell', types, 'A cell with a cellulose wall and usually a large central vacuole.', 'Many cells inside a leaf have chloroplasts. Most root cells lack them. Both types use mitochondria.', ['plant']);
add('fungus', 'Fungal cell', types, 'A cell with a nucleus and a wall containing chitin, but no chloroplasts.', 'A yeast cell is an example. The small bump in the drawing is a new cell growing by budding.', ['fungus', 'fungal', 'fungus cell', 'fungi cell', 'fungi', 'yeast', 'yeast cell']);
add('prokaryote', 'Prokaryote', types, 'An organism whose cells lack a membrane-bound nucleus.', 'Bacteria and archaea are prokaryotes. Their DNA is in a region called the nucleoid.', ['prokaryotic cell', 'prokaryotic organism', 'prokaryotic']);
add('eukaryote', 'Eukaryote', types, 'An organism whose cells typically have a nucleus surrounded by a membrane.', 'Plants, animals, fungi and protists are eukaryotes. Some are only one cell.', ['eukaryotic cell', 'eukaryotic organism', 'eukaryotic']);
add('protist', 'Protist', types, 'An informal name for a eukaryote such as an amoeba or paramecium, outside the animal, plant and fungus groups.', 'Many protists are single cells. Some protists make their own food and others take in food.', ['protist cell', 'protista']);
add('unicellular', 'Unicellular organism', types, 'A living thing made of just one cell.', 'That one cell must get energy, remove waste and do all the other jobs needed for life.', ['single-celled organism', 'unicellular', 'single celled']);

const parts = 'Cell structures';
add('nucleus', 'Nucleus', parts, 'The compartment that holds most of the cell’s DNA and directs cell activities.', 'A cell uses instructions in its DNA to make proteins. Copies of the instructions can leave through pores.', ['nuclei']);
add('nucleolus', 'Nucleolus', parts, 'A dense region inside the nucleus where parts of ribosomes are made.', 'RNA and proteins come together here. The parts leave the nucleus and join to form working ribosomes.', ['nucleoli']);
add('nucleoplasm', 'Nucleoplasm', parts, 'The fluid inside the nucleus that surrounds the chromosomes and nucleolus.', 'Small molecules move through it. The nuclear membrane separates it from the cytoplasm.', ['nuclear sap']);
add('envelope', 'Nuclear membrane', parts, 'Two membranes around the nucleus with pores that control what passes through.', 'Each membrane has its own lipid bilayer. An RNA copy of a DNA instruction can leave through a pore.', ['nuclear envelope']);
add('chromosomes', 'Chromosomes', parts, 'Packages of DNA and protein that carry genetic instructions.', 'Most human body cells with a nucleus have 46, with 23 from each parent. Before a cell divides, copied chromosomes coil up tightly.', ['chromosome', 'chromosome/DNA', 'chromosomes/DNA']);
add('membrane', 'Cell membrane', parts, 'The flexible boundary of the whole cell that controls what enters and leaves it.', 'Every cell has one. In plants and animals, a lipid bilayer and embedded proteins regulate which substances can pass through.', ['plasma membrane', 'cell surface membrane']);
add('wall', 'Cell wall', parts, 'A rigid layer outside the membrane that supports and protects a plant cell.', 'Plant cell walls contain cellulose. Water and many small substances can pass through the wall.');
add('cytoplasm', 'Cytoplasm', parts, 'Everything inside the cell membrane except the nucleus, including the fluid and organelles.', 'The fluid portion is called cytosol. Many chemical reactions take place in it.');
add('protoplasm', 'Protoplasm', parts, 'An older term for all the living contents of a cell, including the nucleus.', 'In a cell with a nucleus, this includes both the cytoplasm and the contents of the nucleus.');
add('mitochondria', 'Mitochondria', parts, 'Organelles with folded inner membranes that release energy from food to make ATP.', 'Both plant and animal cells need ATP. The folds provide more room for the machinery that makes it.', ['mitochondrion']);
add('rough', 'Rough endoplasmic reticulum', parts, 'A network of folded membranes covered with ribosomes that helps process proteins.', 'Some newly built proteins enter these folds. Small sacs carry them toward the Golgi apparatus.', ['rough ER', 'RER', 'rough endoplasmic reticulum (rough ER)']);
add('smooth', 'Smooth endoplasmic reticulum', parts, 'A network of tubes without attached ribosomes that makes lipids.', 'It also helps break down some harmful substances. Look for smooth tubes without dots.', ['smooth ER', 'SER', 'smooth endoplasmic reticulum (smooth ER)']);
add('ribosomes', 'Ribosome', parts, 'A tiny structure that reads RNA instructions and builds proteins.', 'Ribosomes join amino acids into chains. They can float in the cytoplasm or sit on rough ER.', ['ribosomes']);
add('golgi', 'Golgi apparatus', parts, 'A stack of flat sacs that modifies, sorts and packages proteins and lipids.', 'Think of a shipping center. Small sacs carry the packages to their destinations.', ['Golgi', 'Golgi complex', 'Golgi body', 'Golgi bodies', 'Golgi apparatus/bodies']);
add('lysosome', 'Lysosome', parts, 'A sac of digestive enzymes that breaks down waste and worn-out parts in an animal cell.', 'An animal cell can reuse the smaller pieces. Plant vacuoles can perform similar jobs.');
add('vacuole', 'Vacuole', parts, 'A storage sac for water and dissolved substances, often much larger in plant cells than in animal cells.', 'As a plant’s central vacuole fills, the cell contents press against the wall, helping the plant stay upright.', ['central vacuole', 'large central vacuole']);
add('contractile', 'Contractile vacuole', parts, 'A compartment that fills with extra water and squeezes it out of some freshwater protists.', 'Water keeps entering a paramecium by osmosis. This pump helps keep the organism from bursting. It is not a typical animal cell structure.');
add('chloroplast', 'Chloroplast', parts, 'An organelle containing chlorophyll that captures light energy to make sugars.', 'Look for green stacks of membranes inside it. Photosynthesis also releases oxygen.');

add('stomata', 'Stomata', parts, 'Tiny openings in a leaf’s surface that let gases and water vapor pass through.', 'Two guard cells control each opening, called a stoma. Opening lets carbon dioxide in but also lets water vapor escape.', ['stoma']);

const molecules = 'Molecules & processes';
add('dna', 'DNA', molecules, 'The molecule that stores genetic instructions in a double helix.', 'Sections called genes hold instructions. DNA is packaged with proteins into chromosomes.', ['deoxyribonucleic acid']);
add('rna', 'RNA', molecules, 'The nucleic acid whose messenger form carries genetic instructions to a ribosome.', 'Messenger RNA (mRNA) carries the message. Transfer RNA (tRNA) brings amino acids. Ribosomal RNA (rRNA) forms part of the ribosome.', ['ribonucleic acid', 'messenger RNA', 'messenger ribonucleic acid', 'mRNA']);
add('atp', 'ATP', molecules, 'A molecule that transfers usable energy to cell activities.', 'A cell can use it to power movement, build molecules and pump substances across a membrane.', ['adenosine triphosphate']);
add('lipids', 'Lipids', molecules, 'A group of molecules that includes fats, oils and phospholipids.', 'Some store energy. Others form the flexible boundary of a cell.', ['lipid']);
add('bilayer', 'Lipid bilayer', molecules, 'Two layers of lipid molecules that form the basic structure of a cell membrane.', 'Water-friendly heads face out on both sides. Water-avoiding tails point inward.', ['phospholipid bilayer', 'lipid bi-layer']);
add('cholesterol', 'Cholesterol', molecules, 'A lipid that helps keep animal cell membranes stable and flexible.', 'It fits between other membrane lipids and helps control how freely they move.');
add('protein', 'Protein', molecules, 'One or more chains of amino acids that fold into a shape suited to a particular job.', 'Some form structures. Others carry substances, send signals or work as enzymes.');
add('enzyme', 'Enzyme', molecules, 'A molecule, usually a protein, that speeds up a chemical reaction.', 'For example, digestive enzymes in a lysosome break large molecules into smaller pieces.');
add('cellulose', 'Cellulose', molecules, 'A tough material made of linked sugars that forms fibers in plant cell walls.', 'The fibers help the wall resist pressure when water enters the cell.');
add('chlorophyll', 'Chlorophyll', molecules, 'The green pigment that absorbs light energy for photosynthesis.', 'It is found in membranes inside chloroplasts. Leaves look green because much of the green light is reflected or transmitted.');
add('photosynthesis', 'Photosynthesis', molecules, 'The process of using light energy, water and carbon dioxide to build sugars.', 'In plants, this takes place in chloroplasts. Oxygen is released in the process.');
add('respiration', 'Cellular respiration', molecules, 'The process of breaking down food molecules to transfer energy to ATP.', 'In plant and animal cells, most ATP from respiration with oxygen is made in mitochondria.', ['respiration', 'aerobic respiration']);
add('osmosis', 'Osmosis', molecules, 'The net movement of water across a selectively permeable membrane from higher to lower water potential.', 'Pressure and dissolved particles affect water potential. At equal pressure, more water moves toward the side with a higher concentration of particles that cannot cross.');

const pond = 'Pond life';
add('paramecium', 'Paramecium', pond, 'A slipper-shaped, single-celled swimmer covered in tiny beating hairs called cilia.', 'Look for the groove on one side and star-shaped contractile vacuoles that collect water.', ['paramecia']);
add('euglena', 'Euglena', pond, 'A single-celled swimmer that can have a red eyespot, green chloroplasts and a long, whiplike flagellum.', 'The eyespot helps it sense the direction of light. Many species can make sugars by photosynthesis.');
add('stentor', 'Stentor', pond, 'A trumpet-shaped protist with a wide rim of beating hairs at one end.', 'It can attach by its narrow end. The hairs sweep food toward the wide opening.');
add('spirostomum', 'Spirostomum', pond, 'A very long, slender ciliated protist that can suddenly shorten its body.', 'Although it can look like a thin worm, the whole organism is just one cell.');
add('amoeba', 'Amoeba', pond, 'A single cell that changes shape and extends temporary arms to move and surround food.', 'The extensions are called pseudopods, meaning false feet.', ['ameba', 'amoebae']);
add('tardigrade', 'Water bear', pond, 'A tiny, plump animal with four pairs of short, clawed legs.', 'Also called a tardigrade. Despite its tiny size, this animal is made of many cells.', ['tardigrade', 'water bear (tardigrade)']);
add('daphnia', 'Water flea', pond, 'A tiny freshwater crustacean with a large eye and branching antennae for swimming.', 'Also called Daphnia. Its see-through shell can reveal a beating heart. It is a multicellular animal.', ['daphnia', 'water flea (daphnia)']);

export const keyTerms = [
  'rough', 'chloroplast', 'eukaryote', 'chromosomes', 'atp', 'golgi',
  'smooth', 'vacuole', 'dna', 'lysosome', 'membrane', 'organelle',
  'chlorophyll', 'nucleolus', 'nucleoplasm', 'cell', 'stomata',
  'cytoplasm', 'protoplasm', 'envelope', 'mitochondria', 'wall',
  'prokaryote', 'nucleus', 'ribosomes',
];
export const displayName = id => ({
  rough: 'Rough endoplasmic reticulum (Rough ER)',
  smooth: 'Smooth endoplasmic reticulum (Smooth ER)',
  golgi: 'Golgi apparatus/bodies',
  daphnia: 'Water flea (Daphnia)',
  tardigrade: 'Water bear (tardigrade)',
}[id] || terms[id].name);
export const ids = Object.keys(terms);
export const shortName = id => ({ rough: 'Rough ER', smooth: 'Smooth ER' }[id] || terms[id].name);
export { shuffle as shuffled } from '../shuffle.js';

export const { accepts, gradeSpelling } = spellingChecker(
  term => [term.name, ...term.aliases, ...(term.extra ? [] : [displayName(term.id)])],
  {
    allowPlurals: true,
    exactWords: [
      'nucleoid', 'cytoplast', 'protoplast', 'ribose', 'lysozyme', 'chromoplast',
      'stroma', 'stromata', 'cellulase', 'mRNA', 'messenger DNA',
      'adenosine diphosphate', 'guanosine triphosphate', 'adenine triphosphate',
    ],
  }
);
