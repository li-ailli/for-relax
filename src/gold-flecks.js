import * as T from 'three';

// A three-second spray travels out from the lamp across the spread.
export function makeGoldFlecks(scene){
  const count=365;
  const anchors=new Float32Array(count*3),directions=new Float32Array(count*3),phases=new Float32Array(count);
  let seed=1467;
  const next=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
  for(let i=0;i<count;i++){
    const k=i*3;
    anchors[k]=next()-.5;anchors[k+1]=next()-.5;anchors[k+2]=next()*.06;
    directions[k]=(next()-.5)*1.56;directions[k+1]=(next()-.28)*1.14;directions[k+2]=.12+next()*.54;phases[i]=next();
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.BufferAttribute(anchors,3));
  geo.setAttribute('drift',new T.BufferAttribute(directions,3));geo.setAttribute('phase',new T.BufferAttribute(phases,1));
  const uniforms={age:{value:0},area:{value:new T.Vector2(.6,.36)},pixel:{value:1},reach:{value:1}};
  const mat=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,
    vertexShader:`attribute vec3 drift;attribute float phase;uniform float age,pixel,reach;uniform vec2 area;varying float opacity;varying vec3 hue;
      void main(){float life=clamp((age-phase*.51)/2.28,0.,1.);
      vec3 spot=vec3(position.xy*area,position.z)+drift*life*reach;
      spot.x+=.15*sin(life*5.+phase*17.)*life*reach;spot.y-=.43*life*life*reach;hue=mix(vec3(1.,.76,.40),.68+.32*cos(6.283*(phase+vec3(0.,.36,.7))),.59);
      opacity=smoothstep(0.,.07,life)*(1.-smoothstep(.52,1.,life))*(.45+.55*pow(sin(phase*22.+life*4.),2.));
      if(reach<.5 && phase>.29)opacity=0.;gl_Position=projectionMatrix*modelViewMatrix*vec4(spot,1.);
      gl_PointSize=(4.5+13.*phase)*pixel;}`,
    fragmentShader:`varying float opacity;varying vec3 hue;void main(){vec2 p=abs(gl_PointCoord*2.-1.);float core=exp(-11.*dot(p,p));
      float rays=max(exp(-17.*p.x-3.6*p.y),exp(-17.*p.y-3.6*p.x));
      gl_FragColor=vec4(hue,(core+.86*rays+.28*exp(-3.*dot(p,p)))*opacity);}`
  });
  const flecks=new T.Points(geo,mat);flecks.frustumCulled=false;flecks.visible=false;flecks.renderOrder=20;scene.add(flecks);
  let start=0;
  return {
    lift(x,y,wide){const paper=wide==='paper';flecks.position.set(x,y,.125);uniforms.reach.value=paper?.26:1;uniforms.area.value.set(paper?.22:wide?1.38:1.08,paper?.13:wide?.88:.68);start=performance.now();flecks.visible=true},
    tick(now,reduced){
      if(!flecks.visible)return false;
      const age=(now-start)/1000;
      if(reduced||age>2.84){flecks.visible=false;return false}
      uniforms.age.value=age;uniforms.pixel.value=Math.min(devicePixelRatio,1.75);
      return true;
    }
  };
}
