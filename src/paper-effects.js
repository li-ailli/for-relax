import * as T from 'three';

export const paperClock={value:0};
export function bindScrapMotion(material,source,row,side){
  const compile=material.onBeforeCompile;
  const seed=[...row.id].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,1);
  const isFir=source.name==='Pressed fir sprig';
  const cloth=source.category==='fabric'||/bow|mittens|bells/i.test(source.name);
  // Mounted pieces share the page curvature. Independent flutter would make
  // the envelope pocket cross its card and the tape cross the paper.
  const mounted=row.id.startsWith('mount-')||row.id.startsWith('cocktail-print-');
  const paper=mounted?0:source.category==='photos'?0:isFir?3:cloth?2:1;
  const u={magicTime:paperClock,magicGain:{value:0},magicWidth:{value:row.w},magicSide:{value:side},
    magicSeed:{value:(seed%1000)*.019},magicKind:{value:paper}};
  material.userData.paperMotion=u;
  material.onBeforeCompile=shader=>{
    compile(shader);Object.assign(shader.uniforms,u);
    const declarations='uniform float magicTime,magicGain,magicWidth,magicSide,magicSeed,magicKind;\n';
    shader.vertexShader=declarations+shader.vertexShader.replace('vec3 transformed=bent(position,curveAt(position.x));',`
      vec3 paperP=position;
      float phase=magicTime*1.74+magicSeed;
      float tip=uv.y*uv.y;
      float wave=sin(phase+uv.y*3.+uv.x*1.65);
      if(magicKind>2.5){
        paperP.x+=magicSide*magicWidth*magicGain*tip*(.071*sin(phase)+.023*wave);
        paperP.z+=magicSide*magicWidth*magicGain*tip*(.031+.023*cos(phase));
      }else if(magicKind>1.5){
        paperP.x+=magicSide*magicGain*magicWidth*.026*wave*(1.-uv.y);
        paperP.z+=magicSide*magicGain*magicWidth*(.018+.014*wave)*abs(2.*uv.x-1.);
      }else if(magicKind>.5){
        paperP.z+=magicSide*magicGain*magicWidth*.019*(1.+wave)*pow(uv.x*(1.-uv.y),2.);
      }
      vec3 transformed=bent(paperP,curveAt(paperP.x));`);
    shader.fragmentShader=declarations+shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
      float sweep=cos((vMapUv.x+.31*vMapUv.y)*4.-magicTime*.99+magicSeed);
      float shine=pow(max(0.,sweep),32.)*magicGain;
      if(gl_FrontFacing && magicKind>.5)diffuseColor.rgb+=vec3(.078,.053,.028)*shine;
    `);
  };
  material.customProgramCacheKey=()=>'christmas-moving-scrap-2';
}
export function makeFall(kind){
  const count=kind==='pine'?56:35,geo=new T.BufferGeometry(),p=new Float32Array(count*3);
  let seed=341;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  for(let i=0;i<p.length;i++)p[i]=rand();
  geo.setAttribute('position',new T.BufferAttribute(p,3));
  const uni={time:paperClock,sizePx:{value:200}};
  const mat=new T.ShaderMaterial({uniforms:uni,transparent:true,depthWrite:false,
    vertexShader:`uniform float time,sizePx;varying float fade,kind;void main(){
      float age=fract(time*(.17+.21*position.y)+position.x);kind=step(.57,position.z);
      float x=(position.z-.5)*.79+.13*sin(age*6.+position.y*19.)+.14*age;
      float y=.32+position.z*.32-age*(.75+.44*position.y);
      vec3 pt=vec3(x,y,.049+.16*age+.045*sin(3.14*age));
      fade=smoothstep(0.,.14,age)*(1.-smoothstep(.74,1.,age));
      gl_Position=projectionMatrix*modelViewMatrix*vec4(pt,1.);
      gl_PointSize=clamp(sizePx*(.012+.029*position.y),1.8,12.);}`,
    fragmentShader:`varying float fade,kind;void main(){vec2 q=gl_PointCoord*2.-1.;
      float snow=1.-smoothstep(.08,1.,dot(q,q));
      float needle=(1.-smoothstep(.07,.30,abs(q.y-.7*q.x)))*(1.-smoothstep(.52,1.,abs(q.x)));
      gl_FragColor=vec4(mix(vec3(.99,.97,.89),vec3(.24,.38,.23),kind),mix(snow,needle,kind)*fade);}`
  });
  const points=new T.Points(geo,mat);points.frustumCulled=false;points.renderOrder=26;
  return {group:points,tick(t,w,pixels){uni.sizePx.value=w*pixels}};
}

