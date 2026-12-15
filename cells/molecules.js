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
  // Keep traffic in the cytoplasm. For example, a carrier going to the
  // Golgi skirts the nucleus and stays outside the central vacuole.
  const paths=plant?{
    atp:[parts.mitochondria,[-.52,-1.43,.58],[-1.09,-.12,.56],[-.69,1.57,.69],parts.ribosomes],
    protein:[parts.rough,[-1.13,1.02,.75],[-1.03,-.2,.71],[-1.37,-1.32,.53],parts.golgi,[-1.71,-2.91,.17]],
    rna:[[-2.82,1.01,.77],[-2.28,1.26,.81],[-1.61,1.91,.88],[-.56,2.23,.62],parts.ribosomes],
    lipids:[parts.smooth,[-3.99,-1.3,.44],[-4.16,.05,.41],[-4.51,.91,.12]],
    enzyme:[parts.golgi,[-1.32,-1.59,.72],[-.72,-1.07,.42],[-.34,-.57,.11]],
  }:{
    atp:[parts.mitochondria,[1.54,.44,.73],[.89,-.74,.62],[.33,-1.82,.52],[.04,-3.28,.12]],
    protein:[parts.rough,[-.48,2.03,.63],[.87,1.04,.7],[1.05,-.19,.62],parts.golgi,[1.22,-3.28,.16]],
    rna:[[-.94,1.03,.81],[-.47,1.63,.72],[.09,1.78,.89],parts.ribosomes],
    lipids:[parts.smooth,[-3.49,-.26,.51],[-4.18,.16,.37],[-4.39,.77,.11]],
    enzyme:[parts.golgi,[.41,-1.48,.61],[-1.26,-1.22,.75],parts.lysosome],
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
        egg(obj,[0,0,0],.257,surface(0x92d6ee,.19,.22));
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
