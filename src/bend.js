import {lastSpread,backSheet,sheetCount} from './edition.js';
import * as THREE from 'three';

export const clamp=(v,lo=0,hi=1)=>Math.max(lo,Math.min(hi,v));
export const smooth=v=>(v=clamp(v),v*v*(3-2*v));
const samples=65, length=1.1, step=length/(samples-1);
export class Spring {
  constructor(value,speed){this.value=value;this.target=value;this.velocity=0;this.speed=speed}
  set(v){this.value=this.target=v;this.velocity=0}
  advance(dt,instant=false){
    const delta=this.value-this.target;
    if(instant || (Math.abs(delta)<.000035 && Math.abs(this.velocity)<.0004)){this.set(this.target);return false}
    const k=this.speed,b=this.velocity+k*delta,e=Math.exp(-k*dt);
    this.value=this.target+(delta+b*dt)*e;
    this.velocity=(this.velocity-k*b*dt)*e;
    if(delta && (this.value-this.target)*delta<=0){this.set(this.target);return false}
    return true;
  }
}
export function leafAngle(p,s){return Math.PI*smooth(1.45*p-.45*(1-clamp(s)))}
// All sheets share one punched-hole axis (x=0) so the rings thread cleanly.
// Stack thickness stays well inside the ring's z-span while keeping layers distinct.
const stackOffset=i=>((lastSpread+1)/2-i)*.0023;
export function hingeX(i,p){
  return 0;
}
export function heightAtHinge(i,p){
  if(i===0)return .052+.032*Math.cos(Math.PI*p);
  if(i===backSheet)return -.006;
  // Right stack (closed leaf) keeps its original gentle slope; once a leaf has
  // turned left it must rest ABOVE the thick cover board's inner lining (~.032),
  // and the stack grows upward in turn order so later pages sit on earlier ones.
  const e=smooth(p);
  const right=.052+stackOffset(i);
  const left=.036+(i-1)*.0023;
  return right+(left-right)*e+.010*Math.sin(Math.PI*p);
}
export class Curves {
  constructor(){
    this.data=new Float32Array(samples*sheetCount*4);
    this.texture=new THREE.DataTexture(this.data,samples,sheetCount,THREE.RGBAFormat,THREE.FloatType);
    this.texture.magFilter=this.texture.minFilter=THREE.NearestFilter;
    this.texture.needsUpdate=true;
  }
  update(progress,fan,spread){
    this.progress=progress;
    for(let i=0;i<sheetCount;i++){
      const p=progress[i],left=i<=spread,n=left?spread:lastSpread-spread;
      const rank=left?i-1:lastSpread-i;
      const elevation=n<=1?54:34+38*rank/(n-1);
      const fanAngle=THREE.MathUtils.degToRad(left?180-elevation:elevation);
      let x=hingeX(i,p),z=heightAtHinge(i,p),last=0;
      for(let j=0;j<samples;j++){
        const s=j*step;
        let a=i===0?Math.PI*p:i===backSheet?0:leafAngle(p,s);
        if(i>0 && i<backSheet)a+=(fanAngle+Math.sin(s*2.7)*.09-a)*fan;
        if(j){const mid=(a+last)*.5;x+=Math.cos(mid)*step;z+=Math.sin(mid)*step}
        const k=(i*samples+j)*4;
        this.data[k]=x;this.data[k+1]=z;this.data[k+2]=Math.cos(a);this.data[k+3]=Math.sin(a);
        last=a;
      }
    }
    this.texture.needsUpdate=true;
  }
  point(i,x,y,z=0,out=new THREE.Vector3()){
    const s=clamp(x/step,0,64),a=Math.floor(s),k=(i*samples+a)*4,k2=a===64?k:k+4,d=this.data;
    const at=n=>d[k+n]+(d[k2+n]-d[k+n])*(s-a);
    const extra=x-clamp(x,0,length);
    return out.set(at(0)+extra*at(2)-z*at(3),y,at(1)+extra*at(3)+z*at(2));
  }
}
const glsl=`
uniform sampler2D binderCurves;
uniform int binderSheet;
vec4 curveAt(float x){
  float t=clamp(x*(64.0/1.1),0.0,64.0);
  int k=int(floor(t));
  return mix(texelFetch(binderCurves,ivec2(k,binderSheet),0),texelFetch(binderCurves,ivec2(min(k+1,64),binderSheet),0),fract(t));
}
vec3 bent(vec3 p,vec4 c){
  float e=p.x-clamp(p.x,0.0,1.1);
  return vec3(c.x+e*c.z-p.z*c.w,p.y,c.y+e*c.w+p.z*c.z);
}`;
export function bendMaterial(mat,curves,sheet){
  mat.onBeforeCompile=shader=>{
    shader.uniforms.binderCurves={value:curves.texture};shader.uniforms.binderSheet={value:sheet};
    shader.vertexShader=glsl+'\n'+shader.vertexShader
      .replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\n vec4 cn=curveAt(position.x);objectNormal=vec3(cn.z*objectNormal.x-cn.w*objectNormal.z,objectNormal.y,cn.w*objectNormal.x+cn.z*objectNormal.z);')
      .replace('#include <begin_vertex>','vec3 transformed=bent(position,curveAt(position.x));');
  };
  mat.customProgramCacheKey=()=>'binder-deform-v1';
  return mat;
}
// The mesh carries page-local positions. An image on the reverse is authored
// in reading coordinates, so it becomes upright when its leaf reaches the left.
export function sheetGeometry(x,y,w,h,angle,z,side,segments=24,rows=2){
  const g=new THREE.PlaneGeometry(w,h,segments,rows),p=g.attributes.position,n=g.attributes.normal;
  const co=Math.cos(angle),si=Math.sin(angle);
  for(let i=0;i<p.count;i++){
    const u=p.getX(i),v=p.getY(i);
    p.setXYZ(i,x+side*(u*co-v*si),y+u*si+v*co,z);
    n.setXYZ(i,0,0,side);
  }
  return g;
}
