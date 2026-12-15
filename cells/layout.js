// Coordinates in the cutaway plane, with +z toward the viewer.
export const layout = {
  animal: {
    nucleus: [-.74,.44,.02], rough: [-1.86,1.52,.13], mitochondria: [2.36,1.49,.12],
    golgi: [1.49,-1.34,.16], membrane: [-4.405,-.69,0], lysosome: [-2.65,-1.57,.13],
    smooth: [-3.16,.38,-.06], ribosomes: [.52,2.09,.22], vacuole: [3.39,-.38,-.05],
    cytoplasm: [-1.94,-2.34,-.32],
  },
  plant: {
    nucleus: [-2.75,.32,.06], chloroplast: [2.44,2.29,.1], vacuole: [1.55,.07,-.18],
    wall: [4.93,1.55,0], membrane: [-4.58,-1.17,.02], mitochondria: [-.01,-2.49,.17],
    rough: [-1.96,1.3,.19], smooth: [-3.55,-1.82,.12], golgi: [-1.94,-2.12,.16],
    ribosomes: [.48,2.42,.21],
    cytoplasm: [3.1,-1.74,-.26],
  },
};
export const nuclear = { nucleolus:[.25,.07,.57], envelope:[-.98,.29,.39],
  chromosomes:[-.41,-.39,.49], nucleoplasm:[-.3,.09,.54] };
export function partsFor(type) { return [...Object.keys(layout[type]), ...Object.keys(nuclear)]; }

// Shared profiles keep a cut face aligned with the exterior as it opens.
export const mitochondrialBend=x=>.136*Math.cos(3*x+.68);
export function stackProfile(rough,i,s){
  const x=(2*s-1)*((rough?1.27:.89)-.04*Math.abs(i-2));
  const y=(i-(rough?2.5:3))*.2+(rough?-.47:.37)*x*x;
  return [x,y];
}
export const smoothProfile=(i,s)=>[-.9+s*1.65,(i-2)*.21+.115*Math.sin(.89*s*11+i*.51)];

// The reference plates and the class review use the same marker for each
// structure. The interactive "Find in 3D" questions randomize their choices.
export const reviewLabels = {
  animal:{ A:'membrane', B:'rough', C:'nucleus', D:'mitochondria', E:'golgi',
    G:'nucleolus', I:'ribosomes', K:'smooth', L:'lysosome' },
  plant:{ 1:'wall', 2:'chloroplast', 3:'vacuole', 4:'mitochondria', 8:'nucleus', 9:'golgi', 10:'rough' },
};
