import * as T from './vendor/three.module.min.js';

// Seeded noise in local coordinates stays attached to the mesh as it turns.
// The red channel contains fine grain and green contains a softer folded texture.
export function surfaceFactory(random) {
  const n=256;
  const samples=Float32Array.from({length:n*n},random);
  const field=new Uint8Array(n*n*4);
  for(let y=0;y<n;y++) for(let x=0;x<n;x++){
    const idx=y*n+x;
    let value=0;
    for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++)
      value+=samples[((y+j+n)%n)*n+(x+i+n)%n];
    field[4*idx]=Math.round(samples[idx]*255);
    field[4*idx+1]=Math.round(Math.max(0,Math.min(1,(value/25-.5)*4+.5))*255);
    field[4*idx+3]=255;
  }
  const grain=new T.DataTexture(field,n,n,T.RGBAFormat);
  grain.wrapS=grain.wrapT=T.RepeatWrapping;
  grain.magFilter=T.LinearFilter;
  grain.minFilter=T.LinearMipMapLinearFilter;
  grain.generateMipmaps=true;
  grain.needsUpdate=true;
  const cache=new Map();
  function surface(color,roughness=.55,opacity=1,back=false) {
    const key=[color,roughness,opacity,back].join('-');
    if(cache.has(key))return cache.get(key);
    const mat = new T.ShaderMaterial({
      uniforms:{ pigment:{value:new T.Color(color)}, grain:{value:grain}, amount:{value:roughness}, alpha:{value:opacity}, inside:{value:back} },
      transparent:opacity<1, depthWrite:opacity===1, side:T.DoubleSide,
      vertexShader:`
        #include <clipping_planes_pars_vertex>
        varying vec3 local, n, eye;
        #ifdef OSMOTIC_OUTLINE
          uniform vec3 cellStress;
        #endif
        void main(){
          local=position;
          vec3 displaced=position;
          #ifdef OSMOTIC_OUTLINE
            float a=atan(position.y*1.35,position.x);
            float wrinkle=.07*sin(13.*a)+.046*cos(21.*a+.4)+.027*sin(36.*a);
            displaced.xy*=1.+cellStress.x*wrinkle*smoothstep(1.,3.,length(position.xy));
            displaced.z+=cellStress.x*.17*cos(17.*a);
            displaced.z*=1.+cellStress.z*.38;
          #endif
          vec4 mvPosition=modelViewMatrix*vec4(displaced,1.);
          #include <clipping_planes_vertex>
          n=normalMatrix*normal;
          eye=mvPosition.xyz;
          gl_Position=projectionMatrix*mvPosition;
        }`,
      fragmentShader:`
        #include <clipping_planes_pars_fragment>
        uniform vec3 pigment;
        uniform sampler2D grain;
        uniform float amount,alpha;
        uniform bool inside;
        varying vec3 local,n,eye;
        #ifdef OSMOTIC_OUTLINE
          uniform vec3 cellStress;
        #endif
        vec2 sampleGrain(vec3 v){
          return texture2D(grain, v.xy + v.z * vec2(.47,.61)).rg;
        }
        void main(){
          #include <clipping_planes_fragment>
          #ifdef OSMOTIC_OUTLINE
            // Open one irregular tear at the rim, leaving the rest intact.
            float slit=abs(local.y-.24-.11*sin(local.x*22.)-.055*sin(local.z*14.));
            if(cellStress.y>0. && local.x>4.91-1.41*cellStress.y && slit<1.24*cellStress.y)discard;
          #endif
          vec3 normal=normalize(n);
          if(normal.z<0.) normal=-normal;
          vec2 folds=sampleGrain(local*.086);
          vec2 pores=sampleGrain(local*.38+folds.y*.008);
          vec2 fine=sampleGrain(local*1.62);
          vec2 ridges=sampleGrain(local*.17+folds.x*.004);
          vec2 ripple=(folds.yx-.5)*.57+(pores-.5)*.51+(fine-.5)*.38;
          normal=normalize(normal+vec3(ripple*amount,0.));
          vec3 light=normalize(vec3(-.42,.79,.46));
          vec3 rimLight=normalize(vec3(.63,.52,-.68));
          float rim=pow(1.-max(normal.z,0.),2.6);
          float key=max(0.,dot(light,normal));
          float edge=max(0.,dot(rimLight,normal));
          float glint=pow(max(0.,dot(normal,normalize(light+vec3(0.,0.,1.)))),45.);
          float side=pow(max(0.,dot(normal,normalize(rimLight+vec3(0.,0.,1.)))),30.);
          float fleck=(.54*pores.y+.37*folds.y+.38*fine.x+.47*ridges.y-.88)*amount;
          vec3 base=pigment*(1.+fleck);
          vec3 shaded=base*(vec3(.18,.15,.25)+key*vec3(1.02,.99,.94)+edge*vec3(.35,.57,.82));
          shaded+=sqrt(base)*vec3(.06,.09,.14)*(.4+normal.y*.5);
          shaded+=sqrt(base)*rim*vec3(.42,.66,.85);
          shaded+=(glint*vec3(.87,.91,.98)+side*vec3(.55,.89,1.))*(.78-.48*amount);
          float opacity=alpha;
          if(inside){
            float radius=length(local.xy/vec2(4.84,3.65));
            float mist=pow(folds.y+.28,2.)*.33+pores.y*.14;
            shaded=base*(.32+.85*radius+mist)*(.65+key*.48)+rim*vec3(.02,.17,.2);
            opacity*=.72+.28*radius;
          } else if(alpha<1.) {
            opacity=mix(alpha,1.,min(1.,rim*1.6+glint+side));
          }
          gl_FragColor=vec4(shaded,opacity);
          #include <colorspace_fragment>
        }`,
    });
    cache.set(key,mat);
    return mat;
  }
  return {surface,dispose(){grain.dispose();cache.forEach(mat=>mat.dispose());}};
}

// Generate a wrinkled membrane between two curves, rather than a flat ribbon.
export function patch(across,along,point) {
  const vertices=[],faces=[];
  for(let i=0;i<=across;i++) for(let j=0;j<=along;j++){
    vertices.push(...point(i/across,j/along));
    const a=i*(along+1)+j;
    if(i&&j)faces.push(a-along-2,a-1,a,a-along-2,a,a-along-1);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geo.setIndex(faces);
  geo.computeVertexNormals();
  return geo;
}
