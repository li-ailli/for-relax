import * as T from 'three';
import {onTree} from './cover-art.js';

export function makeCoverMagic(front,cover){
  const uniforms={clock:{value:0},light:{value:1},scalePx:{value:420}};
  const positions=[],phases=[];
  const glints=[
    [.31,.37],[.32,.40],[.34,.44],[.36,.48],[.39,.52],
    [.67,.38],[.66,.41],[.64,.45],[.61,.49],[.58,.53],
    [.49,.60],[.49,.66],[.49,.72],[.43,.79],[.54,.79]
  ];
  for(const [i,[u,v]] of glints.entries()){
    const p=onTree(cover,u,v);
    positions.push(p.x,p.y,.024);
    phases.push(i*1.73);
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geometry.setAttribute('phase',new T.Float32BufferAttribute(phases,1));
  const material=new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
      attribute float phase;
      uniform float clock,light,scalePx;
      varying float strength;
      void main(){
        strength=light*(.16+.20*pow(.5+.5*sin(clock*.8+phase),3.));
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        gl_PointSize=clamp(scalePx*.009,1.5,8.);
      }`,
    fragmentShader:`
      varying float strength;
      void main(){
        vec2 q=gl_PointCoord*2.-1.;
        float a=exp(-7.*dot(q,q));
        gl_FragColor=vec4(1.,.77,.39,a*strength);
      }`
  });
  const points=new T.Points(geometry,material);
  points.frustumCulled=false;points.renderOrder=56;front.add(points);
  return (time,level,pixels,exposed)=>{
    points.visible=exposed;
    uniforms.clock.value=time;uniforms.light.value=level;uniforms.scalePx.value=pixels;
  };
}
