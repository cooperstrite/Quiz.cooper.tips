// Visual keys are deliberately enlarged. The silhouettes distinguish roles,
// and do not represent the atomic structure of each molecule.
export const molecules = {
  atp: { color:0xffb71e, text:'ATP (adenosine triphosphate) transfers energy. When ATP reacts with water and loses a phosphate group, the cell can use the released energy to pump substances across its membrane.' },
  rna: { color:0xff69a7, text:'RNA (ribonucleic acid) has several roles. Messenger RNA carries a copy of a gene’s instructions to a ribosome, where the sequence guides the order of amino acids in a protein.' },
  protein: { color:0x49efbc, text:'A protein is made of one or more chains of amino acids. Its folded shape helps it do a specific job, like forming a channel that lets certain particles cross the cell membrane.' },
  lipids: { color:0x7ab6ff, text:'Lipids include fats and phospholipids. Fats store energy. Phospholipids have heads that face water and tails that avoid it, so they arrange themselves into two layers in a cell membrane.' },
  enzyme: { color:0xda94ff, text:'An enzyme speeds up a chemical reaction without being used up. A molecule fits into a region called the active site. In a lysosome, enzymes break large molecules into reusable pieces.' },
};
export const moleculeIds=Object.keys(molecules);
export const moleculeColor=id=>'#'+molecules[id].color.toString(16).padStart(6,'0');

export function addMolecules({root,group,surface,egg,tube,movers,plant,parts,curve}) {
  const paths={
    atp:[parts.mitochondria,[1.7,.24,1.05],[.41,-1.58,1],[-.92,-2.49,.9]],
    protein:[parts.rough,[plant?-.64:.42,.58,1.28],parts.golgi,[plant?-1.71:-.1,plant?-2.94:-3.41,.27]],
    rna:[parts.nucleus,[parts.nucleus[0]+.82,1.32,1.32],[-.4,1.68,1],parts.ribosomes],
    lipids:[parts.smooth,[-3.48,-.36,.9],[-4.08,.72,.81],[-4.35,1.14,.25]],
    enzyme: [parts.golgi,[-.31,-1.82,.85],[-1.81,-1.15,.91],plant?parts.vacuole:parts.lysosome],
  };
  const set=group(root,[0,0,0]);
  for (const [index,id] of moleculeIds.entries()) {
    const path=curve(paths[id]);
    const pigment=molecules[id].color;
    const mat=surface(pigment,.22);
    for(let k=0;k<3;k++) {
      const obj=group(set,[0,0,0],id);
      obj.userData.molecule=true;
      if(id==='atp'){
        for(let j=0;j<3;j++)egg(obj,[j*.125-.125,.04*Math.sin(j*2),0],.09,mat);
        egg(obj,[-.216,-.06,.03],.07,0xffed8f);
      } else if(id==='rna'){
        tube(obj,Array.from({length:10},(_,j)=>[(j-4.5)*.064,.069*Math.sin(j*.85),.05*Math.cos(j*.9)]),.047,mat);
      } else if(id==='lipids'){
        egg(obj,[0,.116,0],.102,mat);
        for(const x of [-.05,.05])tube(obj,[[x,.1,0],[x,-.03,0],[x+.05,-.14,.03]],.031,mat);
      } else {
        const n=id==='enzyme'?6:9;
        for(let i=0;i<n;i++)egg(obj,[.109*Math.cos(i*.77),.103*Math.sin(i*.77),.06*Math.sin(i*2.4)],.084,mat);
      }
      movers.push(t=>{
        const f=(t*(.062+.005*index)+k/3+.19*index+.12)%1;
        obj.position.copy(path.getPoint(f));
        obj.position.z+=.28;
        obj.position.y+=.056*Math.sin(t*2+k);
        obj.rotation.set(.48*Math.cos(t+index+k),.28*Math.sin(t+k),t*.68+index+k);
        obj.scale.setScalar(.55+.45*Math.min(1,10*f,10*(1-f)));
      });
    }
  }
  return set;
}
