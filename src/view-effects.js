import * as T from 'three';
import {lastSpread} from './edition.js';
import {rings} from './art.js';
export function makeViewEffects(scene,curves){
  const fanGroup=new T.Group();scene.add(fanGroup);
  const clock={value:0},pixels={value:400},fanWeight={value:0},orbitWeight={value:0};
  let seed=358;const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  function seeds(n){const array=new Float32Array(n*3);for(let i=0;i<array.length;i++)array[i]=random();const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(array,3));return geo}
  const foil=seeds(43);
  const fragment=`varying vec3 hue;varying float fade;void main(){vec2 p=abs(gl_PointCoord*2.-1.);
    float k=exp(-7.*dot(p,p))+.68*max(exp(-20.*p.x-4.2*p.y),exp(-20.*p.y-4.2*p.x));gl_FragColor=vec4(hue,k*fade);}`;
  for(let sheet=1;sheet<=lastSpread;sheet++){
    const material=new T.ShaderMaterial({uniforms:{curves:{value:curves.texture},sheet:{value:sheet},clock,pixels,weight:fanWeight},
      transparent:true,depthWrite:false,blending:T.AdditiveBlending,
      vertexShader:`uniform sampler2D curves;uniform int sheet;uniform float clock,pixels,weight;varying float fade;varying vec3 hue;
      void main(){float q=fract(position.x+clock*.132+float(sheet)*.1);float f=(.14+.878*q)*(64./1.1);int k=int(floor(f));
        vec4 c=mix(texelFetch(curves,ivec2(k,sheet),0),texelFetch(curves,ivec2(k+1,sheet),0),fract(f));
        float z=.012+.021*position.y;vec3 pt=vec3(c.x-z*c.w,.675+sin(q*3.14)*.022+.032*position.z,c.y+z*c.z);
        hue=mix(vec3(1.,.79,.42),vec3(.79,.96,1.),position.y);
        fade=sin(q*3.14159)*weight*(.32+.68*pow(.5+.5*sin(q*9.-clock+position.y*10.),2.));
        gl_Position=projectionMatrix*modelViewMatrix*vec4(pt,1.);gl_PointSize=clamp(pixels*(.009+.024*position.y),2.,19.);}`,fragmentShader:fragment});
    const flecks=new T.Points(foil,material);flecks.frustumCulled=false;flecks.renderOrder=51;fanGroup.add(flecks);
  }
  const orb=new T.ShaderMaterial({uniforms:{clock,pixels,weight:orbitWeight},
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`uniform float clock,pixels,weight;varying float fade;varying vec3 hue;
    void main(){float a=position.x*6.283+clock*.19;float r=1.03+position.z*.12;
      vec3 pt=vec3(r*cos(a),.67*sin(a)+.055*sin(2.*a),.13+.17*sin(a+1.)+.09*position.y);
      hue=mix(vec3(1.,.80,.42),vec3(.71,.88,1.),position.z);fade=weight*(.25+.7*pow(.5+.5*sin(4.*a-clock+position.z*7.),3.));
      gl_Position=projectionMatrix*modelViewMatrix*vec4(pt,1.);gl_PointSize=clamp(pixels*(.009+.035*position.y*position.y),2.,18.);}`,fragmentShader:fragment});
  const orbit=new T.Points(seeds(100),orb);orbit.frustumCulled=false;orbit.renderOrder=50;scene.add(orbit);
  // Living brass glints travelling along the binding rings and cover corners.
  const ringSparks=[],ringPhases=[];
  for(const y of rings)for(let k=0;k<22;k++){
    const a=k/22*Math.PI*2;
    ringSparks.push(.073*Math.cos(a),y,.052+.068*Math.sin(a));ringPhases.push(k/22+y);
  }
  for(const [x,y] of [[-.085,-.691],[1.085,-.691],[-.085,.691],[1.085,.691],[1.005,-.046]]){
    for(let k=0;k<6;k++){
      ringSparks.push(x+(random()-.5)*.05,y+(random()-.5)*.05,.014);ringPhases.push(k*.17+random());
    }
  }
  const rg=new T.BufferGeometry();
  rg.setAttribute('position',new T.Float32BufferAttribute(ringSparks,3));
  rg.setAttribute('aPhase',new T.Float32BufferAttribute(ringPhases,1));
  const ru={clock,pixels,level:{value:1},cover:{value:0}};
  const rm=new T.ShaderMaterial({uniforms:ru,transparent:true,depthWrite:false,depthTest:false,blending:T.AdditiveBlending,
    vertexShader:`attribute float aPhase;uniform float clock,pixels,level,cover;varying float fade;
      void main(){float phase=aPhase;float pulse=pow(.5+.5*sin(clock*2.05-phase*11.3),7.);
        float travel=pow(.5+.5*sin(clock*1.05-phase*6.283),4.);
        vec3 pt=vec3(position.x+(1.-cover)*.5,position.y,position.z);
        fade=level*(.10+.90*pulse)*(.30+.70*travel);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(pt,1.);
        gl_PointSize=clamp(pixels*(.008+.019*pulse),2.,15.);}`,
    fragmentShader:`varying float fade;void main(){vec2 p=abs(gl_PointCoord*2.-1.);
      float cross=max(exp(-16.*p.x-3.2*p.y),exp(-16.*p.y-3.2*p.x));
      float core=exp(-13.*dot(p,p));
      gl_FragColor=vec4(1.,.84,.53,(core+.78*cross)*fade);}`
  });
  const glints=new T.Points(rg,rm);glints.frustumCulled=false;glints.renderOrder=80;scene.add(glints);
  return (t,scale,fan,whole,cover,level=1)=>{
    clock.value=t;pixels.value=scale;fanWeight.value=fan;orbitWeight.value=Math.max(0,whole-fan);
    ru.level.value=level;ru.cover.value=cover;
    fanGroup.visible=fan>.003;orbit.visible=orbitWeight.value>.003;orbit.position.x=.51*(1-cover);orbit.scale.x=.61+.39*cover;
  };
}

