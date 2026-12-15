// This optional collection is never part of the regular question or vocabulary pool.
export const extension = {};
function add(id, name, clue, detail, singular) {
  extension[id] = { id, name, clue, detail, group: 'Optional challenge', extra: true, aliases: singular ? [singular] : [] };
}
add('cytoskeleton','Cytoskeleton','A network of protein fibers that supports a cell and helps its parts move.','Different fibers act like ropes, tracks and supports inside the cell.');
add('centrioles','Centrioles','Short cylinders made of microtubules, often found in pairs near the animal cell nucleus.','One pair usually sits at right angles inside a centrosome.','centriole');
add('centrosome','Centrosome','The main region that organizes microtubules in a typical animal cell.','It includes a pair of centrioles and the material around them. It helps organize fibers during cell division.');
add('vesicle','Vesicles','Small membrane pouches that carry cargo inside a cell.','A pouch can join the outer membrane and release its cargo.','vesicle');
add('peroxisomes','Peroxisomes','Compartments that break down certain fats and safely process hydrogen peroxide.','One of their enzymes changes hydrogen peroxide into water and oxygen.','peroxisome');
add('tubules','Microtubules','Hollow protein tubes that act as tracks for moving cargo.','Motor proteins walk along these tracks. They also help separate chromosomes.','microtubule');
add('filaments','Microfilaments','Thin actin strands that help a cell move and change shape.','Growing strands can push the edge of a crawling cell forward.','microfilament');
add('intermediate','Intermediate filaments','Rope-like fibers that resist stretching and give cells strength.','They are wider than microfilaments but narrower than microtubules.','intermediate filament');
add('pores','Nuclear pores','Gated openings that control traffic in and out of the nucleus.','A message copied from DNA can pass out through one of these gates.','nuclear pore');
add('lamina','Nuclear lamina','A supporting mesh just inside the nuclear envelope.','This layer of protein fibers helps the nucleus keep its shape.');
add('cilia','Cilia','Short, hairlike structures that can beat together to move a cell or nearby fluid.','A paramecium uses many of these like tiny oars.','cilium');
add('flagellum','Flagella','Long, whiplike structures that help some cells swim.','A euglena bends its long flagellum. A bacterium can spin a spiral flagellum like a propeller.','flagellum');
add('plasmodesmata','Plasmodesmata','Tiny channels that connect neighboring plant cells through their walls.','They let small molecules and signals travel between cells.','plasmodesma');
add('thylakoids','Thylakoids','Flattened sacs in chloroplasts whose membranes capture light energy.','Their membranes hold chlorophyll. Picture one disk in a stack.','thylakoid');
add('grana','Grana','Stacks of flattened light-catching sacs in chloroplasts.','Each stack is a granum. Each disk in the stack is a thylakoid.','granum');
add('stroma','Stroma','Fluid surrounding the stacks of disks inside a chloroplast.','Here the cell uses carbon dioxide to make molecules that can become sugars.');
add('cristae','Cristae','Folds in the inner membrane of a mitochondrion.','More folds mean more surface for the machinery that makes ATP.','crista');
add('matrix','Mitochondrial matrix','The space filled with fluid inside the inner membrane of a mitochondrion.','Many reactions that release energy from food happen in this fluid.');
add('chromatin','Chromatin','The DNA and protein material that makes up chromosomes.','The material can be loosely spread out or tightly packed.');
add('nucleosomes','Nucleosomes','Units of DNA wrapped around small bundles of proteins called histones.','They look like beads on a string and help long DNA strands fit in a nucleus.','nucleosome');
add('extracellular','Extracellular matrix','A network of materials outside animal cells that supports and connects them.','Collagen fibers are one part of this network.','ECM');
add('glycocalyx','Glycocalyx','A sugar-rich coat on the outside of a cell.','This coating can protect the surface and help cells recognize each other.');
add('junctions','Cell junctions','Special connections that hold neighboring animal cells together or let them communicate.','Some seal gaps and others form small passageways.','cell junction');
add('plasmids','Plasmids','Small extra pieces of DNA, often rings, separate from a bacterial chromosome.','They can carry additional genetic instructions.','plasmid');
add('pili','Pili','Thin protein projections on many bacteria that can help them attach to surfaces.','Some of these structures can also connect two bacterial cells.','pilus');
add('capsule','Capsule','An organized outer coat tightly attached to certain bacteria.','This protective layer is one type of glycocalyx.');
add('mesosomes','Mesosomes','Apparent folds seen in older bacterial images that were created during sample preparation.','Scientists once thought these were cell parts. Better imaging showed they were artifacts, not working organelles.','mesosome');
add('endosomes','Endosomes','Compartments that sort material brought in from outside the cell.','They can send items back to the surface or on for digestion.','endosome');
add('proteasomes','Proteasomes','Barrel-shaped protein machines that cut marked proteins into small pieces.','Breaking apart damaged proteins lets a cell recycle the building blocks.','proteasome');
add('droplets','Lipid droplets','Tiny stores of fats and oils with a single surface layer of lipids.','A cell can draw on this stored fuel when it needs energy.','lipid droplet');
