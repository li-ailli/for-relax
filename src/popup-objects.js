import * as T from 'three';
import {canvas,texture,sources} from './art.js';
import {makeFall,paperClock} from './paper-effects.js';
import {smooth} from './bend.js';
import {PageFilms} from './live-photos.js';

const tau=Math.PI*2,up=new T.Vector3(0,1,0);
function surface(w,h,paint){
  const c=canvas(w,h),g=c.getContext('2d');paint(g,w,h);return texture(c);
}
function stock(color,map){return new T.MeshStandardMaterial({color,map:map||null,roughness:.86,side:T.DoubleSide,envMapIntensity:.22})}
function mesh(parent,geometry,material,x=0,y=0,z=0){
  const m=new T.Mesh(geometry,material);m.position.set(x,y,z);parent.add(m);return m;
}
function gilt(){return new T.MeshStandardMaterial({color:0xdcb36c,metalness:.81,roughness:.23})}
function bauble(rose){
  const group=new T.Group(),hanger=new T.Group(),body=new T.Group();group.add(hanger);hanger.add(body);
  const coat=surface(512,256,(g,w,h)=>{
    const base=g.createLinearGradient(0,0,0,h);
    base.addColorStop(0,rose?'#fff0d9':'#ffe1b3');base.addColorStop(.25,rose?'#e6a4a5':'#c96675');base.addColorStop(.51,rose?'#d8849f':'#953c57');base.addColorStop(.82,rose?'#cb9cab':'#bd5269');base.addColorStop(1,'#efbe97');
    g.fillStyle=base;g.fillRect(0,0,w,h);
    for(let i=-2;i<12;i++){
      g.beginPath();
      for(let y=0;y<=h;y+=2)g.lineTo(i*64+22*Math.sin(y/h*Math.PI*1.4)+y*.24,y);
      g.lineWidth=8;g.strokeStyle='#87583d';g.stroke();g.lineWidth=4;g.strokeStyle='#ebc87e';g.stroke();
      g.lineWidth=1.1;g.strokeStyle='#fff2cd';g.stroke();
      const x=i*64+24;
      g.save();g.translate(x,129+8*Math.cos(i*Math.PI));g.strokeStyle='#f6dfad';g.lineWidth=1.3;
      for(let j=0;j<6;j++){g.rotate(Math.PI/3);g.beginPath();g.moveTo(0,0);g.lineTo(0,-9);g.moveTo(-3,-7);g.lineTo(0,-4);g.lineTo(3,-7);g.stroke()}g.restore();
    }
  });
  coat.wrapS=T.RepeatWrapping;
  const enamel=new T.MeshPhysicalMaterial({map:coat,color:0xffe4dd,metalness:.58,roughness:.235,clearcoat:1,clearcoatRoughness:.13,iridescence:.65,iridescenceIOR:1.32,envMapIntensity:1.26});
  const globe=mesh(body,new T.SphereGeometry(.445,44,30),enamel,0,-.12,.433);globe.scale.y=1.035;
  const gold=gilt();
  mesh(body,new T.CylinderGeometry(.077,.106,.099,16),gold,0,.355,.435);
  mesh(body,new T.TorusGeometry(.080,.011,8,32),gold,0,.475,.432);
  const ring=new T.MeshBasicMaterial({color:0xffe8b3,transparent:true,opacity:.72,depthWrite:false});
  const gleam=mesh(body,new T.PlaneGeometry(.105,.105),new T.MeshBasicMaterial({map:starMap(),color:0xfff4c6,transparent:true,blending:T.AdditiveBlending,depthWrite:false}),-.19,.04,.815);
  const dot=mesh(body,new T.SphereGeometry(.018,10,7),ring,-.21,.035,.807);
  return {group,replace:true,tick(t){
    globe.rotation.y=t*.78;hanger.rotation.z=.065*Math.sin(t*1.32);body.rotation.y=.095*Math.sin(t*.89);
    enamel.emissive.setHSL((.94+t*.066)%1,.70,.085);enamel.emissiveIntensity=.65+.30*Math.cos(t*1.6);
    gleam.scale.setScalar(1.1+.72*Math.sin(t*1.9));dot.material.opacity=.47+.32*Math.cos(t*1.9);
  }};
}
let spark;
function starMap(){
  if(spark)return spark;
  spark=surface(96,96,(g)=>{
    const a=g.createRadialGradient(48,48,0,48,48,47);a.addColorStop(0,'#fffffd');a.addColorStop(.13,'#fff3cfdf');a.addColorStop(.42,'#ffe9c143');a.addColorStop(1,'#fff0b000');g.fillStyle=a;g.fillRect(0,0,96,96);
    g.fillStyle='#fff9db';g.beginPath();for(let i=0;i<8;i++){const v=i*Math.PI/4,r=i%2?4:43;g.lineTo(48+r*Math.cos(v),48+r*Math.sin(v))}g.closePath();g.fill();
  });return spark;
}
function polygon(coords,uvFor){
  const outline=new T.Shape();coords.forEach(([x,y],i)=>i?outline.lineTo(x,y):outline.moveTo(x,y));outline.closePath();
  const geom=new T.ShapeGeometry(outline),p=geom.attributes.position,uv=geom.attributes.uv;
  for(let i=0;i<p.count;i++)uv.setXY(i,...uvFor(p.getX(i),p.getY(i)));
  return geom;
}
function envelope(winter,aspect){
  const group=new T.Group(),hinge=new T.Group();group.add(hinge);
  const h=aspect*.96;
  const outer=winter?'#e2cfaf':'#61283a',inner=winter?'#b88a77':'#432235',ink=winter?'#8b5360':'#e1c18a';
  const paper=surface(600,340,(g,w,ht)=>{
    g.fillStyle=outer;g.fillRect(0,0,w,ht);
    for(let i=0;i<1500;i++){g.fillStyle=i%2?'#462d2613':'#fff5d72b';g.fillRect((i*187.13)%w,(i*283.73)%ht,2,1)}
    g.strokeStyle=winter?'#9e7964':'#b99462';g.lineWidth=2;g.beginPath();g.moveTo(3,ht-3);g.lineTo(w*.39,ht*.5);g.moveTo(w-3,ht-3);g.lineTo(w*.61,ht*.5);g.stroke();
    for(const inset of [5,11]){g.strokeStyle=winter?'#a67c62':'#c49a5e';g.lineWidth=1.5;g.strokeRect(inset,inset,w-2*inset,ht-2*inset)}
  });
  mesh(group,new T.PlaneGeometry(.986,h),stock(inner),0,0,.009);
  const written=surface(576,326,(g,w,ht)=>{
    g.fillStyle='#f5e8c9';g.fillRect(0,0,w,ht);g.strokeStyle='#b3a188';g.lineWidth=1;g.strokeRect(8,8,w-16,ht-16);
    g.fillStyle='#94434d';g.font='500 36px "KaiTi", "SimSun", serif';g.fillText(winter?'给内尔，':'给明天的自己，',29,62);
    g.fillStyle='#51504a';g.font='400 28px "KaiTi", "SimSun", serif';
    const words=winter?['靠窗的位置给你留着。','明天见，米娅。']:['酒红、暖金和灰绿。','把今天的色卡留在这里。','下次再写新的风味笔记。'];
    words.forEach((v,i)=>g.fillText(v,31,115+i*50,w-62));
    g.strokeStyle='#a36c63';g.beginPath();g.arc(w-49,49,26,0,tau);g.stroke();g.fillStyle='#985d56';g.font='12px monospace';g.fillText('DEC',w-59,46);g.fillText(winter?'21':'25',w-55,61);
  });
  const note=mesh(group,new T.PlaneGeometry(.858,h*.79,2,12),stock(0xd2c8b8,written),0,.01,.019);
  const curl={value:0};
  note.material.onBeforeCompile=shader=>{
    shader.uniforms.letterCurl=curl;
    shader.vertexShader='uniform float letterCurl;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed.z+=letterCurl*pow(uv.y,1.7);');
  };
  const frontUV=(x,y)=>[x+.5,y/h+.5];
  mesh(group,polygon([[-.493,h*.50],[-.493,-h*.5],[.493,-h*.5],[.493,h*.50],[0,-h*.16]],frontUV),stock(0xc9bbae,paper),0,0,.027);
  hinge.position.set(0,h*.50,.031);
  const tri=polygon([[-.491,0],[0,-h*.69],[.491,0]],(x,y)=>[x+.5,y/(h*.69)+1]);
  const flap=surface(520,228,(g,w,ht)=>{
    const a=g.createLinearGradient(0,0,0,ht);a.addColorStop(0,outer);a.addColorStop(.93,winter?'#e6d5b9':'#79384d');a.addColorStop(1,inner);g.fillStyle=a;g.fillRect(0,0,w,ht);
    g.strokeStyle=ink;g.lineWidth=3;g.beginPath();g.moveTo(6,2);g.lineTo(w*.5,ht-8);g.lineTo(w-6,2);g.stroke();
    g.fillStyle='#944650';g.beginPath();g.ellipse(w*.50,ht*.71,19,21,-.1,0,tau);g.fill();g.fillStyle='#e7c780';g.font='21px Georgia';g.textAlign='center';g.fillText('✦',w*.50,ht*.74);
  });
  const exterior=stock(0xcbbcb0,flap);exterior.side=T.FrontSide;mesh(hinge,tri,exterior);
  const lining=surface(320,160,(g,w,ht)=>{
    g.fillStyle=inner;g.fillRect(0,0,w,ht);g.strokeStyle=winter?'#f0c5b150':'#cbd1aa55';g.lineWidth=2;
    for(let i=-ht;i<w;i+=17){g.beginPath();g.moveTo(i,ht);g.lineTo(i+ht,0);g.stroke()}
  });
  const interior=stock(0xcfbeb4,lining);interior.side=T.BackSide;mesh(hinge,tri,interior);
  return {group,replace:true,tick(t){
    const q=(t%8)/8,opening=smooth((q-.03)/.20)*(1-smooth((q-.73)/.22));
    const lift=smooth((q-.22)/.17)*(1-smooth((q-.59)/.16));
    hinge.rotation.x=-opening*3.10;hinge.position.z=.031-.025*opening;curl.value=h*.22*lift;note.position.y=h*(.011+.78*lift);note.rotation.z=.052*lift;
  }};
}
function paperClockFace(){
  const group=new T.Group(),pivot=new T.Group();group.add(pivot);
  const hand=mesh(pivot,new T.PlaneGeometry(.018,.354),stock('#913343'),0,.154,.018);
  mesh(group,new T.CircleGeometry(.025,16),gilt(),0,0,.023);
  return {group,tick(t){pivot.rotation.z=-t*.76;hand.material.roughness=.5}};
}
function catPopup(image,ar){
  const group=new T.Group(),map=new T.Texture(image);map.colorSpace=T.SRGBColorSpace;map.needsUpdate=true;map.anisotropy=4;
  const ratio=image.height/image.width;
  const uniform={value:0};
  const material=new T.MeshBasicMaterial({map,transparent:true,alphaTest:.022,depthWrite:false,side:T.FrontSide,toneMapped:false});
  material.onBeforeCompile=shader=>{
    shader.uniforms.catTime=uniform;
    shader.vertexShader='uniform float catTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      float paw=pow(1.-uv.y,3.);
      transformed.y+=.043*paw*sin(catTime*2.35+uv.x*4.);
      transformed.z+=.071*paw*(1.+sin(catTime*2.35+uv.x*4.));`);
  };
  const cat=mesh(group,new T.PlaneGeometry(1,ratio,16,20),material);
  cat.name='peeking-tabby';cat.renderOrder=29;
  const shadow=surface(144,96,(g,w,h)=>{
    g.scale(1,h/w);const r=g.createRadialGradient(w/2,w/2,1,w/2,w/2,w*.5);r.addColorStop(0,'#341720a5');r.addColorStop(.48,'#30132456');r.addColorStop(1,'#30132400');g.fillStyle=r;g.fillRect(0,0,w,w);
  });
  const shade=mesh(group,new T.PlaneGeometry(.75,.31),new T.MeshBasicMaterial({map:shadow,transparent:true,depthWrite:false}),.12,-.22,.011);shade.renderOrder=18;
  return {group,hit:cat,tick(t){
    const phase=(t%7.8)/7.8,reach=smooth((phase-.09)/.30)*(1-smooth((phase-.67)/.24));
    const size=.35+.31*reach;uniform.value=t;cat.scale.setScalar(size);
    cat.rotation.z=.06+.09*Math.sin(t*1.26)-.17*reach;
    cat.position.set(.045+.26*reach,-ar*.032-.30*ar*reach+.012*Math.sin(t*2.1),.042+.27*reach);
    shade.position.x=.05+.23*reach;shade.position.y=cat.position.y-.15;shade.scale.setScalar(.65+.43*reach);
  }};
}
const kinds=new Map([['Rose glass bauble','pink'],['Mercury ornament','glass'],['Sealed pine envelope','envelope'],['Winter airmail','mail'],['Platform clock','clock'],['Pressed fir sprig','pine']]);

export class PaperMagic{
  constructor(scene){
    this.scene=scene;this.items=new Map();this.live=new PageFilms();this.previous=new Set();
    this.origin=new T.Vector3();this.right=new T.Vector3();this.normal=new T.Vector3();this.basis=new T.Matrix4();
  }
  create(kind,r){
    if(kind==='glass'||kind==='pink')return bauble(kind==='pink');
    if(kind==='mail'||kind==='envelope')return envelope(kind==='mail',r.h/r.w);
    if(kind==='cat')return catPopup(this.scene.art.cat,r.h/r.w);
    if(kind==='clock')return paperClockFace();
    return makeFall('pine');
  }
  clean(){
    for(const [id,rig] of this.items){
      if(this.scene.scrapMeshes.has(id))continue;
      rig.group.removeFromParent();
      const disposed=new Set();
      rig.group.traverse(obj=>{
        if(obj.geometry&&!disposed.has(obj.geometry)){obj.geometry.dispose();disposed.add(obj.geometry)}
        if(obj.material){if(obj.material.map&&obj.material.map!==spark)obj.material.map.dispose();obj.material.dispose()}
      });
      this.items.delete(id);
    }
  }
  sync(progress,spread,fan,edit,time,playing){
    paperClock.value=time;
    const focus=smooth((Math.min(progress[spread],1-progress[spread+1])-.82)/.17)*(1-smooth(fan/.32));
    const next=new Set(),media=new Set(),scene=this.scene;
    if(focus>.001){
      for(const index of [spread*2,spread*2+1]){
        const face=scene.faces[index];
        for(const obj of face.meshes){
          const {row,id,layer}=obj.userData,source=sources.get(row.name);
          next.add(obj);
          const m=obj.material.userData.paperMotion;
          if(m){m.magicGain.value=focus*(1-edit*.74);m.magicWidth.value=row.w}
          if(source.live?.url&&playing&&focus>.6){
            const center=scene.project(scene.curves.point(face.sheet,Math.abs(row.x),row.y,face.z,this.origin));
            const margin=scene.pixels*Math.hypot(row.w,row.h)*.55;
            if(center.x+margin>0&&center.x-margin<scene.width&&center.y+margin>0&&center.y-margin<scene.height)media.add(source);
          }
          const kind=kinds.get(row.name);if(!kind)continue;
          let rig=this.items.get(id);
          if(!rig){rig=this.create(kind,row);scene.scene.add(rig.group);this.items.set(id,rig)}
          const z=face.z+face.side*(.004+.00046*layer);
          const pos=scene.curves.point(face.sheet,Math.abs(row.x),row.y,z,this.origin);
          scene.curves.point(face.sheet,Math.abs(row.x)+.0008,row.y,z,this.right).sub(pos).normalize().multiplyScalar(face.side);
          this.normal.crossVectors(this.right,up).normalize();this.basis.makeBasis(this.right,up,this.normal);
          rig.group.position.copy(pos);rig.group.quaternion.setFromRotationMatrix(this.basis);rig.group.rotateZ(row.angle*Math.PI/180);
          rig.group.scale.set(row.w,row.w,row.w*(.14+.86*focus)*(1-.42*edit));rig.group.visible=focus>.55;
          if(rig.replace)obj.visible=!rig.group.visible&&face.page.visible;
          rig.tick(time,row.w,scene.pixels*scene.renderer.getPixelRatio());
        }
      }
    }
    for(const obj of this.previous){
      if(next.has(obj))continue;
      const m=obj.material.userData.paperMotion;if(m)m.magicGain.value=0;
      const rig=this.items.get(obj.userData.id);
      if(rig&&!next.has(scene.scrapMeshes.get(obj.userData.id)))rig.group.visible=false;
      const face=scene.faces[obj.userData.face];obj.visible=face.page.visible||obj.userData.overhang;
    }
    this.previous=next;this.live.sync(media);
  }
  pickCat(x,y){
    const scene=this.scene;scene.ray.setFromCamera(new T.Vector2(2*x/scene.width-1,1-2*y/scene.height),scene.camera);
    for(const [id,rig] of this.items)if(rig.hit&&rig.group.visible){
      const h=scene.ray.intersectObject(rig.hit,false)[0];
      if(h&&h.uv.x>.12&&h.uv.x<.90&&h.uv.y>.11&&h.uv.y<.93)return scene.scrapMeshes.get(id)?.userData;
    }
    return null;
  }
}

