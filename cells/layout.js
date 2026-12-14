// Coordinates in the cutaway plane, with +z toward the viewer.
export const layout = {
  animal: {
    nucleus: [-.74,.44,.02], rough: [-1.86,1.52,.13], mitochondria: [2.36,1.49,.12],
    golgi: [1.49,-1.34,.16], membrane: [-4.67,-.69,0], lysosome: [-2.65,-1.57,.13],
    smooth: [-3.16,.38,-.06], ribosomes: [.52,2.09,.22], vacuole: [3.39,-.38,-.05],
    cytoplasm: [-3.27,1.83,-.32],
  },
  plant: {
    nucleus: [-2.75,.32,.06], chloroplast: [2.44,2.29,.1], vacuole: [1.55,.07,-.18],
    wall: [4.93,1.55,0], membrane: [-4.58,-1.17,.02], mitochondria: [-.01,-2.49,.17],
    rough: [-1.96,1.3,.19], smooth: [-3.55,-1.82,.12], golgi: [-1.94,-2.12,.16],
    ribosomes: [.48,2.42,.21],
    cytoplasm: [-4.04,1.53,-.26],
  },
};
export const nuclear = { nucleolus:[.25,.07,.57], envelope:[-.98,.29,.39],
  chromosomes:[-.41,-.39,.49], nucleoplasm:[.07,.68,.41] };
export function partsFor(type) { return [...Object.keys(layout[type]), ...Object.keys(nuclear)]; }
