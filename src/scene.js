import {makeViewEffects} from './view-effects.js';
import {makeCoverMagic} from './cover-magic.js';
import {PaperMagic} from './popup-objects.js';
import {bindScrapMotion} from './paper-effects.js';
import {chapters,backSheet,sheetCount,faceOrder} from './edition.js';
import * as T from 'three';
import {Curves,bendMaterial,clamp,smooth,heightAtHinge,sheetGeometry} from './bend.js';
import {sources,pageArt,tabArt,canvas,texture} from './art.js';
import {makeHardware} from './hardware.js';
import {makeGoldFlecks} from './gold-flecks.js';

// Index tabs protrude past the paper edge (top .697, right 1.052, bottom -.697)
// with a .022 anchor tucked under the page so they stay visibly attached and clickable.
// As new recipes add sheets, tabs flow from the top edge to the fore-edge, then the
// bottom edge, tightening spacing only as far as needed to stay clear of each other.
const tabCount=chapters.length-1;
const topTabs=Math.min(10,tabCount);
// Prefer the fore-edge: 23 slim tabs fit there, so the bottom row only appears
// if the journal grows beyond 33 chapters.
const rightTabs=Math.min(23,Math.max(0,tabCount-topTabs));
const bottomTabs=Math.max(0,tabCount-topTabs-rightTabs);
const rightPitch=rightTabs>1?Math.min(.078,1.135/(rightTabs-1)):.078;
const rightH=Math.min(.068,rightPitch*.86);
const rightW=rightH*320/228;
const bottomPitch=bottomTabs>1?Math.min(.105,.78/(bottomTabs-1)):.105;
const bottomStart=(.996-((bottomTabs-1)*bottomPitch+.088))/2+.044;
const tabBounds=i=>i<=topTabs?
  {x:.135+(i-1)*.086,y:.697,w:.072,h:.068,edge:false,bottom:false}:
  i<=topTabs+rightTabs?
  {x:1.052,y:.575-(i-topTabs-1)*rightPitch,w:rightW,h:rightH,edge:true,bottom:false}:
  {x:bottomStart+(i-topTabs-rightTabs-1)*bottomPitch,y:-.697,w:.072,h:.068,edge:false,bottom:true};
const temp=new T.Vector3();
function paperEdgeMaterial(){
  const c=canvas(32,256),g=c.getContext('2d');
  g.fillStyle='#e9d9bd';g.fillRect(0,0,32,256);
  for(let y=0;y<256;y+=3){g.fillStyle=y%6?'#cdb68f66':'#fff4e0aa';g.fillRect(0,y,32,1)}
  const grad=g.createLinearGradient(0,0,32,0);
  grad.addColorStop(0,'#d2ae74');grad.addColorStop(.32,'#f8ebd0');grad.addColorStop(1,'#e4caa0');
  g.globalAlpha=.45;g.fillStyle=grad;g.fillRect(0,0,32,256);
  return new T.MeshStandardMaterial({map:texture(c),roughness:.78,envMapIntensity:.30,side:T.DoubleSide});
}
function studio(renderer){
  const w=256,h=128,buf=new Float32Array(w*h*4);
  const panels=[
    [-1.28,.68,.60,.26,4.8,4.5,4.0],[1.08,.16,.23,.77,4.1,4.1,4.0],
    [-2.5,-.12,.36,.55,1.25,.86,.60],[.42,-.91,.68,.15,2.2,1.72,1.28]
  ];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const u=(x/w-.5)*Math.PI*2,v=(y/h-.5)*Math.PI,k=(y*w+x)*4;
    const base=new T.Color('#66564a');buf[k]=base.r;buf[k+1]=base.g;buf[k+2]=base.b;buf[k+3]=1;
    for(const [cx,cy,sw,sh,r,g,b] of panels){
      const dx=Math.atan2(Math.sin(u-cx),Math.cos(u-cx))/sw,dy=(v-cy)/sh;
      const f=Math.exp(-(.7*dx**6+.7*dy**6));buf[k]+=r*f;buf[k+1]+=g*f;buf[k+2]+=b*f;
    }
  }
  const eq=new T.DataTexture(buf,w,h,T.RGBAFormat,T.FloatType);eq.mapping=T.EquirectangularReflectionMapping;eq.needsUpdate=true;
  const pmrem=new T.PMREMGenerator(renderer),rt=pmrem.fromEquirectangular(eq);pmrem.dispose();eq.dispose();return rt.texture;
}
function eightShadowSamples(){
  // Eight rotated disc taps distribute a small penumbra around contact shadows.
  const chunk=T.ShaderChunk.shadowmap_pars_fragment;
  const start=chunk.indexOf('#if defined( SHADOWMAP_TYPE_PCF )',chunk.indexOf('float getShadow('));
  const end=chunk.indexOf('#elif defined( SHADOWMAP_TYPE_PCF_SOFT )',start);
  if(start<0||end<0)return;
  const taps=Array.from({length:8},(_,i)=>{
    const a=2.399963*i,r=Math.sqrt((i+.5)/8);
    return `texture2DCompare(shadowMap, shadowCoord.xy + vec2(${(Math.cos(a)*r).toFixed(5)},${(Math.sin(a)*r).toFixed(5)}) * shadowRadius / shadowMapSize, shadowCoord.z)`;
  });
  T.ShaderChunk.shadowmap_pars_fragment=chunk.slice(0,start)+'#if defined( SHADOWMAP_TYPE_PCF )\nshadow = ('+taps.join('+')+') * 0.125;\n'+chunk.slice(end);
}
function outside(row){
  const a=row.angle*Math.PI/180,bx=(Math.abs(Math.cos(a))*row.w+Math.abs(Math.sin(a))*row.h)*.5,by=(Math.abs(Math.sin(a))*row.w+Math.abs(Math.cos(a))*row.h)*.5;
  return Math.abs(row.x)+bx>1.03 || Math.abs(row.x)-bx<.034 || Math.abs(row.y)+by>.678;
}
export class KitchenScene{
  constructor(canvas,art,layout){
    this.canvas=canvas;this.art=art;this.scene=new T.Scene();
    eightShadowSamples();
    this.renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'});
    this.renderer.setClearColor(0x230d16,0);this.renderer.outputColorSpace=T.SRGBColorSpace;
    this.renderer.toneMapping=T.NoToneMapping;this.renderer.shadowMap.enabled=true;this.renderer.shadowMap.type=T.PCFShadowMap;
    this.renderer.shadowMap.autoUpdate=false;
    this.camera=new T.PerspectiveCamera(37,1,.1,12);
    this.scene.environment=studio(this.renderer);
    this.ambient=new T.AmbientLight(0xfffaf4,1.12);this.scene.add(this.ambient);
    const sun=new T.DirectionalLight(0xfffaf3,1.95);sun.position.set(-1.7,2.3,4);sun.castShadow=true;
    Object.assign(sun.shadow.camera,{left:-1.85,right:1.85,top:1.65,bottom:-1.65,near:.5,far:9});
    sun.shadow.mapSize.set(1536,1536);sun.shadow.bias=-.00012;sun.shadow.normalBias=.00066;sun.shadow.radius=2.4;
    this.sun=sun;this.scene.add(sun);
    const stage=new T.Mesh(new T.PlaneGeometry(30,30),new T.ShadowMaterial({color:0x080200,opacity:.62}));
    stage.position.z=-.075;stage.receiveShadow=true;this.scene.add(stage);
    // Broad contact shadow from the cloth-bound board resting on brushed felt.
    const contact=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({
      transparent:true,depthWrite:false,
      vertexShader:'varying vec2 p; void main(){p=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:'varying vec2 p; void main(){vec2 q=abs(p-.5)*2.; float edge=pow(pow(q.x,6.)+pow(q.y,6.),1./6.); gl_FragColor=vec4(.036,.016,.024,.40*(1.-smoothstep(.61,1.,edge)));}'
    }));
    contact.position.z=-.073;this.contact=contact;this.scene.add(contact);
    this.flecks=makeGoldFlecks(this.scene);this.curves=new Curves();this.hardware=makeHardware(this.scene,art);
    this.edgeMaterial=paperEdgeMaterial();
    // Rings are drawn after the paper so the front arc always threads visibly
    // through the punched holes while the back arc is hidden by depth test.
    this.hardware.binding.traverse(o=>{if(o.isMesh)o.renderOrder=70});
    this.glint=new T.PointLight(0xffd68a,0,1.1);this.scene.add(this.glint);
    this.scene.traverse(obj=>{
      if(obj.isMesh)for(const mat of [].concat(obj.material))if(mat.isMeshStandardMaterial)mat.envMap=this.scene.environment;
    });
    this.viewEffects=makeViewEffects(this.scene,this.curves);this.coverMagic=makeCoverMagic(this.hardware.front,art.coverTree);
    this.magic=new PaperMagic(this);this.faces=[];this.tabs=[];this.scrapMeshes=new Map();
    this.ray=new T.Raycaster();
    for(let f=0;f<faceOrder.length;f++)this.makeFace(f,layout[f]);
    for(let t=1;t<chapters.length;t++)this.makeTab(t);
    this.mark=new T.LineLoop(new T.BufferGeometry(),new T.LineBasicMaterial({color:0xc22f1a,depthTest:false}));
    this.mark.renderOrder=500;this.mark.visible=false;this.scene.add(this.mark);
    this.resize();
  }
  resize(){
    const w=this.canvas.clientWidth,h=this.canvas.clientHeight;
    this.width=w;this.height=h;this.unit=Math.min(w/1440,h/956);this.mobile=w<.95*h;
    this.renderer.setPixelRatio(clamp(devicePixelRatio,1,1.75));this.renderer.setSize(w,h,false);
  }
  bentMesh(g,m,sheet,backPaper=false){
    m.envMap=this.scene.environment;
    bendMaterial(m,this.curves,sheet);
    if(backPaper){
      const previous=m.onBeforeCompile;
      m.onBeforeCompile=shader=>{
        previous(shader);
        shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\nif (!gl_FrontFacing) diffuseColor.rgb = vec3(0.430,0.321,0.189);');
      };
      m.customProgramCacheKey=()=>'binder-scrap-v1';
    }
    const o=new T.Mesh(g,m);
    o.customDepthMaterial=bendMaterial(new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:m.map,alphaTest:.35,side:T.DoubleSide}),this.curves,sheet);
    o.castShadow=o.receiveShadow=true;o.frustumCulled=false;this.scene.add(o);return o;
  }
  makeFace(index,rows){
    const sheet=Math.ceil(index/2),side=index%2?1:-1,z=side*(sheet===0||sheet===backSheet?.014:.00045);
    const map=pageArt(this.art,index,rows);
    const material=new T.MeshStandardMaterial({map,roughness:.92,alphaTest:.31,alphaToCoverage:true,envMapIntensity:.21});
    const page=this.bentMesh(sheetGeometry(.532,0,.996,1.356,0,z,side,64,2),material,sheet);
    // Solid paper thickness from just past the punched holes to the fore-edge,
    // so side / orbit views show a real stack of gilded page edges instead of a gap.
    const edgeGeo=new T.BoxGeometry(.938,1.356,.0022,48,1,1);
    edgeGeo.translate(.561,0,z-side*.0014);
    const edge=this.bentMesh(edgeGeo,this.edgeMaterial,sheet);
    this.faces[index]={sheet,side,z,map,page,edge,meshes:[]};this.updateFace(index,rows,false);
  }
  makeTab(i){
    const sheet=i;
    for(const side of [1,-1]){
      const box=tabBounds(i),map=tabArt(i,side,box.edge,box.bottom);
      const m=new T.MeshStandardMaterial({map,roughness:.80,alphaTest:.30,alphaToCoverage:true,envMapIntensity:.22});
      const z=side*(sheet===0?.015:.0065);
      const o=this.bentMesh(sheetGeometry(box.x,box.y,box.w,box.h,0,z,side,10),m,sheet);
      o.userData.tabSheet=i;
      this.tabs.push(o);
    }
  }
  updateFace(f,rows,updatePaper=true){
    const face=this.faces[f];
    this.renderer.shadowMap.needsUpdate=true;this.poseKey=null;
    if(updatePaper)pageArt(this.art,f,rows,face.map);
    const keep=new Set(rows.map(r=>r.id));
    for(const o of face.meshes)if(!keep.has(o.userData.id)){
      o.removeFromParent();o.geometry.dispose();o.material.dispose();o.customDepthMaterial.dispose();
      if(this.scrapMeshes.get(o.userData.id)===o)this.scrapMeshes.delete(o.userData.id);
    }
    face.meshes=[];
    for(const [layer,row] of rows.entries()){
      const source=sources.get(row.name);if(!source)continue;
      const d=face.z+face.side*(.0020+.00105*layer);
      let o=this.scrapMeshes.get(row.id);
      const signature=[f,row.x,row.y,row.w,row.h,row.angle,layer].join(',');
      if(o?.userData.signature===signature){o.userData.row=row;face.meshes.push(o);continue}
      const g=sheetGeometry(Math.abs(row.x),row.y,row.w,row.h,T.MathUtils.degToRad(row.angle),d,face.side,Math.max(16,Math.ceil(row.w*100)),Math.max(4,Math.ceil(row.h*Math.abs(Math.sin(row.angle*Math.PI/180))*80)));
      if(o?.userData.face===f){o.geometry.dispose();o.geometry=g}
      else{
        const shiny=['photos','tapes','stickers','films'].includes(source.category);
        const m=new T.MeshStandardMaterial({map:source.map,color:0xe6e6e6,roughness:shiny?.36:.86,envMapIntensity:shiny?.33:.19,alphaTest:.32,alphaToCoverage:true,side:T.DoubleSide});
        o=this.bentMesh(g,m,face.sheet,true);bindScrapMotion(m,source,row,face.side);this.scrapMeshes.set(row.id,o);
      }
      o.userData={face:f,id:row.id,row,overhang:outside(row),layer,signature};face.meshes.push(o);
    }
  }
  select(entry){
    if(!entry){this.mark.visible=false;return}
    const {face:f,row}=entry,face=this.faces[f],a=row.angle*Math.PI/180,w=row.w/2+.012,h=row.h/2+.012;
    const pts=[[-w,-h],[w,-h],[w,h],[-w,h]].map(([u,v])=>this.curves.point(face.sheet,Math.abs(row.x)+face.side*(u*Math.cos(a)-v*Math.sin(a)),row.y+u*Math.sin(a)+v*Math.cos(a),face.z+face.side*.012));
    this.mark.geometry.dispose();this.mark.geometry=new T.BufferGeometry().setFromPoints(pts);this.mark.visible=true;
  }
  pose(progress,fan,spread){
    const poseKey=[...progress,fan,spread].join(',');
    if(this.poseKey===poseKey)return;
    this.poseKey=poseKey;this.renderer.shadowMap.needsUpdate=true;
    const {front,back,binding,bookmark,charm,insideClip}=this.hardware;
    this.curves.update(progress,fan,spread);
    this.contact.position.set(.54*(1-progress[0])+.019,-.031,-.073);
    this.contact.scale.set(1.58+.99*progress[0],1.85,1);
    front.rotation.y=-Math.PI*progress[0];front.position.z=heightAtHinge(0,progress[0]);back.position.z=heightAtHinge(backSheet,0);
    this.hardware.poseChain(progress[0]);
    // Tabs emerge with the open binder, avoiding detached-looking tabs
    // when the closed cover is viewed edge-on.
    for(const tab of this.tabs)tab.visible=progress[0]>.94;
    const grow=smooth((progress[0]-.34)/.22);binding.scale.set(grow,grow===0?.00001:1,grow);binding.visible=grow>.00001;
    const clipLift=smooth((progress[0]-.16)/.22);
    insideClip.visible=clipLift>0;insideClip.scale.y=clipLift;
    bookmark.visible=progress[0]>.94;
    charm.visible=progress[0]>.14&&progress[1]<.996;
    const end=this.curves.point(1,.92,0,0);
    const j=(65+Math.round(.92/1.1*64))*4,angle=Math.atan2(this.curves.data[j+3],this.curves.data[j+2]);
    charm.rotation.y=-angle;charm.position.set(end.x-.92*Math.cos(angle),0,end.z-.92*Math.sin(angle));
    for(let f=0;f<faceOrder.length;f++){
      const face=this.faces[f],s=face.sheet,neighbor=s+face.side*-1;
      const packed=neighbor>=0&&neighbor<sheetCount&&Math.abs(progress[s]-progress[neighbor])<.0002&&(progress[s]<.0002||progress[s]>.9998)&&fan<.0001;
      face.page.visible=!packed;
      face.edge.visible=!packed;
      for(const o of face.meshes)o.visible=!packed||o.userData.overhang;
    }
  }
  view({cover,zoom,panX,panY,yaw,pitch,fan,stick,side,whole}){
    const w=this.width,h=this.height;
    const short=h<=520;
    const baseRoom=h-(short?72:Math.max(128,h*.16));
    const closedPx=this.mobile ? Math.min((w-38)/1.30,(h-201)/1.70) : Math.min(w*.41/1.29,baseRoom/1.76);
    const openPx=this.mobile ? Math.min(w/1.16,(h-153)/1.72) : Math.min((w-70)/2.42,baseRoom/1.77);
    const fullSpreadPx=Math.min((w-24)/2.42,(h-142)/1.79);
    const singlePx=closedPx+(openPx-closedPx)*cover;
    const basePx=this.mobile?singlePx+(fullSpreadPx-singlePx)*whole:singlePx;
    const editPx=this.editArea?Math.min(basePx*.89,this.editArea.height/1.70):basePx*.82;
    const px=(basePx+(editPx-basePx)*stick)*zoom*(1-.23*fan);
    const cx=.5*(1-cover)+(this.mobile?.553*side*cover*(1-whole):0)-panX;
    const cy=-panY;
    const target=new T.Vector3(cx,cy,.026),dist=2.9;
    const perspective=(1-cover)*(1-whole)*(this.mobile?.5:1);
    const horizontal=yaw-.09*perspective,vertical=pitch-.11*perspective;
    this.camera.position.set(cx+Math.sin(horizontal)*Math.cos(vertical)*dist,cy+Math.sin(vertical)*dist,.026+Math.cos(horizontal)*Math.cos(vertical)*dist);
    this.camera.up.set(0,1,0);this.camera.lookAt(target);this.camera.rotateZ(-.061*perspective);
    this.camera.aspect=w/h;
    this.camera.fov=2*Math.atan(h/(2*px*dist))*180/Math.PI;this.camera.updateProjectionMatrix();
    this.closedOffset=this.mobile?0:w*.175;
    const dx=this.closedOffset*(1-cover);
    const defaultDy=this.mobile?(1-cover)*13+cover*7:-2;
    const dy=defaultDy+stick*((this.editArea?.center??h*.56)-h*.5-defaultDy);
    this.camera.projectionMatrix.elements[8]=-2*dx/w;this.camera.projectionMatrix.elements[9]=2*dy/h;
    this.camera.projectionMatrixInverse.copy(this.camera.projectionMatrix).invert();this.camera.updateMatrixWorld();this.pixels=px;
    for(const face of this.faces){
      const center=this.curves.point(face.sheet,.532,0,face.z,temp);
      const depth=-center.applyMatrix4(this.camera.matrixWorldInverse).z;
      face.page.renderOrder=depth;
      face.edge.renderOrder=depth-.00005;
      for(const mesh of face.meshes)mesh.renderOrder=depth-.0001*(1+mesh.userData.layer);
    }
  }
  enchant(progress,spread,fan,whole,edit,time,level,playing){
    this.hardware.setLights(level,time);
    const pivot=this.hardware.bookmarkPivot;
    pivot.rotation.z=.09*Math.sin(time*1.25)+.03*Math.sin(time*2.3);
    pivot.rotation.x=.06*Math.cos(time*.95);
    this.glint.intensity=level*(.22+.12*Math.sin(time*1.35));
    this.glint.position.set(.52+.44*Math.sin(time*.52),.42*Math.cos(time*.41),.34+.10*Math.cos(time*.67));
    this.coverMagic(time,level,this.pixels*this.renderer.getPixelRatio(),progress[0]<.54);
    if(level!==this.roomLight){
      this.roomLight=level;this.ambient.color.setRGB(.70+.30*level,.81+.16*level,1.-.08*level);
      this.sun.color.setRGB(.78+.22*level,.85+.11*level,1.-.08*level);
    }
    this.viewEffects(time,this.pixels*this.renderer.getPixelRatio(),fan,whole,progress[0],level);
    this.magic.sync(progress,spread,fan,edit,time,playing);
  }
  render(){this.renderer.render(this.scene,this.camera)}
  project(p){const v=p.clone().project(this.camera);return {x:(v.x+1)*this.width/2,y:(1-v.y)*this.height/2}}
  onPlane(x,y,z){
    this.ray.setFromCamera(new T.Vector2(2*x/this.width-1,1-2*y/this.height),this.camera);
    return this.ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,0,1),-z),new T.Vector3());
  }
  pickTab(x,y){
    if(this.curves.progress[0]<=.94)return null;
    this.ray.setFromCamera(new T.Vector2(2*x/this.width-1,1-2*y/this.height),this.camera);
    let best=null,d=Infinity;
    for(let i=1;i<chapters.length;i++){
      const {x:cx,y:cy,w,h}=tabBounds(i);
      const corners=[[cx-w/2,cy-h/2],[cx+w/2,cy-h/2],[cx+w/2,cy+h/2],[cx-w/2,cy+h/2]];
      for(const side of [1,-1]){
        const q=corners.map(([a,b])=>this.curves.point(i,a,b,side*.0065));
        for(const [a,b,c] of [[0,1,2],[0,2,3]]){
          const p=this.ray.ray.intersectTriangle(q[a],q[b],q[c],false,temp);if(!p)continue;
          const distance=p.distanceTo(this.ray.ray.origin);
          if(distance<d){d=distance;best=Math.min(chapters.length-1,this.curves.progress[i]>.5?i:i-1)}
        }
      }
    }
    return best;
  }
  warm(){
    const target=new T.WebGLRenderTarget(128,96);
    for(const s of sources.values())this.renderer.initTexture(s.map);
    this.renderer.setRenderTarget(target);
    for(const [p,fan,spread] of [[[0,0,0,0,0,0],0,0],[[.58,0,0,0,0,0],0,0],[[1,0,0,0,0,0],0,0],[[1,1,1,0,0,0],1,2]]){
      this.pose(Array.from({length:sheetCount},(_,i)=>p[i]||0),fan,spread);this.view({cover:p[0],zoom:1,panX:0,panY:0,yaw:0,pitch:0,fan,stick:0,side:-1,whole:0});this.render();
    }
    this.renderer.setRenderTarget(null);target.dispose();
  }
}


