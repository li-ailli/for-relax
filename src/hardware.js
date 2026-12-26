import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {rings,canvas,texture} from './art.js';
import {makeCoverMaterials,onTree} from './cover-art.js';

const metal=(color,roughness)=>new T.MeshStandardMaterial({color,metalness:1,roughness});
const steel=metal(0xd6b678,.29),patina=metal(0xb58955,.37),clipMetal=metal(0xb69965,.34);
const dark=new T.MeshStandardMaterial({color:0x42352c,metalness:.76,roughness:.43});
function mesh(group,geometry,material,x=0,y=0,z=0){
  const obj=new T.Mesh(geometry,material);obj.position.set(x,y,z);obj.castShadow=obj.receiveShadow=true;group.add(obj);return obj;
}
const vec=(x,y,z)=>new T.Vector3(x,y,z);
function oval(group,x,y,z,rx,ry,rz,material){
  const obj=mesh(group,new T.SphereGeometry(1,24,12),material,x,y,z);obj.scale.set(rx,ry,rz);return obj;
}
function rod(group,a,b,r,material,r2=r){
  const d=b.clone().sub(a),o=mesh(group,new T.CylinderGeometry(r2,r,d.length(),16),material);
  o.position.copy(a).lerp(b,.5);o.quaternion.setFromUnitVectors(vec(0,1,0),d.normalize());return o;
}
function tube(group,points,r,material,n=40,sides=8){
  return mesh(group,new T.TubeGeometry(new T.CatmullRomCurve3(points),n,r,sides,false),material);
}
function rounded(w,h,r){
  const s=new T.Shape(),x=-w/2,y=-h/2;
  s.moveTo(x+r,y);s.lineTo(-x-r,y);s.quadraticCurveTo(-x,y,-x,y+r);s.lineTo(-x,-y-r);
  s.quadraticCurveTo(-x,-y,-x-r,-y);s.lineTo(x+r,-y);s.quadraticCurveTo(x,-y,x,-y-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s;
}
function slab(group,w,h,r,t,bevel,material,x,y,z,remap=false){
  const g=new T.ExtrudeGeometry(rounded(w,h,r),{depth:t,bevelEnabled:true,bevelSegments:3,steps:1,bevelSize:bevel,bevelThickness:bevel,curveSegments:9});
  if(remap){
    const pos=g.attributes.position,uv=g.attributes.uv;
    for(let i=0;i<pos.count;i++)uv.setXY(i,pos.getX(i)/w+.5,pos.getY(i)/h+.5);
  }
  return mesh(group,g,material,x,y,z);
}
function screw(group,x,y,z,r,cross=true){
  oval(group,x,y,z,r,r,r*.49,steel);
  if(cross){
    for(const a of [.18,.18+Math.PI/2]){
      const o=mesh(group,new T.BoxGeometry(r*1.08,r*.135,r*.04),dark,x,y,z+r*.47);o.rotation.z=a;
    }
  }
}
const thread=[0xa97839,0xe4c783].map(color=>new T.MeshStandardMaterial({color,roughness:.95}));
function twine(group,points,r=.0033){
  const path=new T.CatmullRomCurve3(points),n=Math.max(36,Math.ceil(path.getLength()*330));
  const frames=path.computeFrenetFrames(n,false),turns=path.getLength()/(r*6.8);
  for(let strand=0;strand<2;strand++){
    const p=[];
    for(let i=0;i<=n;i++){
      const a=2*Math.PI*turns*i/n+strand*Math.PI;
      p.push(path.getPointAt(i/n).addScaledVector(frames.normals[i],Math.cos(a)*r*.64).addScaledVector(frames.binormals[i],Math.sin(a)*r*.64));
    }
    tube(group,p,r*.76,thread[strand],n,6);
  }
}
function loop(group,center,rx,ry,rz,r,mat){
  const p=Array.from({length:41},(_,j)=>{const a=j/40*Math.PI*2;return center.clone().add(vec(rx*Math.cos(a),ry*Math.sin(a),rz*Math.sin(a)))});
  tube(group,p,r,mat,48);
}
function flatten(group){
  // Static fittings sharing a finish can be drawn together, including the fine bookmark chains.
  group.updateMatrixWorld(true);
  const inverse=group.matrixWorld.clone().invert(),buckets=new Map(),remove=[];
  group.traverse(o=>{
    if(!o.isMesh || Array.isArray(o.material))return;
    const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();
    g.applyMatrix4(inverse.clone().multiply(o.matrixWorld));if(!buckets.has(o.material))buckets.set(o.material,[]);
    buckets.get(o.material).push(g);remove.push(o);
  });
  for(const o of remove){o.removeFromParent();o.geometry.dispose()}
  for(const [m,gs] of buckets){mesh(group,mergeGeometries(gs),m);gs.forEach(g=>g.dispose())}
}
function clip(group){
  const root=new T.Group();group.add(root);root.position.set(.56,.677,-.015);root.rotation.y=Math.PI;
  slab(root,.258,.066,.013,.016,.004,clipMetal,0,-.012,.003);
  rod(root,vec(-.127,.011,.024),vec(.127,.011,.024),.012,steel);
  const handle=rounded(.11,.092,.034);
  const hole=new T.Path();hole.absarc(0,.012,.022,0,2*Math.PI,true);handle.holes.push(hole);
  const g=new T.ExtrudeGeometry(handle,{depth:.008,bevelSize:.002,bevelThickness:.002,bevelSegments:2});
  const o=mesh(root,g,clipMetal,0,.042,.019);o.rotation.x=-.28;
  return root;
}

const velvet=new T.MeshPhysicalMaterial({color:0x922d39,roughness:.68,sheen:1,sheenColor:0xc99788,sheenRoughness:.75,side:T.DoubleSide});
const leather=new T.MeshStandardMaterial({color:0x76303b,roughness:.71});

function board(group,materials,isFront){
  const object=slab(group,1.19,1.403,.041,.012,.004,
    [isFront?materials.front:materials.back,materials.edge,materials.lining],.5,0,-.008,true);
  const geometry=object.geometry,normal=geometry.attributes.normal;
  geometry.clearGroups();
  let first=0,last=-1;
  for(let i=0;i<normal.count;i+=3){
    const nz=normal.getZ(i);
    const next=Math.abs(nz)>.999?((nz>0)===isFront?0:2):1;
    if(next!==last){
      if(i>first)geometry.addGroup(first,i-first,last);
      first=i;last=next;
    }
  }
  geometry.addGroup(first,normal.count-first,last);
}
function cornerGuard(group,x,y,sx,sy){
  const cap=new T.Group();group.add(cap);cap.position.set(x,y,.009);
  cap.rotation.z=sx>0?(sy>0?0:-Math.PI/2):(sy>0?Math.PI/2:Math.PI);
  const outline=new T.Shape();
  outline.moveTo(0,.028);outline.quadraticCurveTo(0,0,.028,0);
  outline.lineTo(.105,0);outline.lineTo(.102,.006);outline.quadraticCurveTo(.064,.009,.051,.018);
  outline.lineTo(.036,.030);outline.lineTo(.030,.036);outline.quadraticCurveTo(.012,.051,.007,.098);
  outline.lineTo(0,.101);outline.closePath();
  mesh(cap,new T.ExtrudeGeometry(outline,{depth:.003,bevelSize:.0012,bevelThickness:.001,bevelSegments:2}),patina);
  tube(cap,[vec(.005,.077,.004),vec(.010,.041,.004),vec(.023,.022,.006),vec(.042,.010,.004),vec(.077,.005,.004)],.0016,steel,26,5);
  oval(cap,.018,.018,.005,.005,.005,.0027,steel);
}
function foldedStar(group,x,y,z,r,material){
  const outer=[],positions=[],uv=[];
  for(let i=0;i<10;i++){
    const a=Math.PI/2+i*Math.PI/5,rr=i%2?r*.425:r;
    outer.push([rr*Math.cos(a),rr*Math.sin(a),0]);
  }
  for(let i=0;i<10;i++){
    positions.push(0,0,r*.32,...outer[i],...outer[(i+1)%10]);
    uv.push(.5,.5,.5+outer[i][0]/(2*r),.5+outer[i][1]/(2*r),.5+outer[(i+1)%10][0]/(2*r),.5+outer[(i+1)%10][1]/(2*r));
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();
  return mesh(group,g,material,x,y,z);
}
function bell(parent,x,y,z,scale){
  const bell=new T.Group();parent.add(bell);bell.position.set(x,y,z);bell.rotation.set(-.24,.25,-.19);bell.scale.setScalar(scale);
  loop(bell,vec(0,.012,0),.008,.013,0,.0026,steel);
  const profile=[[.003,.004],[.012,.001],[.020,-.007],[.023,-.020],[.026,-.040],[.031,-.052],[.037,-.056],[.038,-.061],[.035,-.063],[.031,-.058],[.026,-.054]];
  mesh(bell,new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),40),patina);
  loop(bell,vec(0,-.056,0),.036,0,.036,.0019,steel);
  rod(bell,vec(0,-.023,0),vec(0,-.062,0),.0028,dark);
  oval(bell,0,-.064,0,.009,.009,.009,steel);
}
function ribbon(group,points,width,material=velvet,notch=false){
  const path=new T.CatmullRomCurve3(points),count=32,coords=[],uv=[],faces=[];
  for(let i=0;i<=count;i++){
    const t=i/count,p=path.getPointAt(t),tangent=path.getTangentAt(t);
    const side=vec(-tangent.y,tangent.x,0).normalize();
    const w=width*(.83+.17*Math.sin(Math.PI*t));
    for(let j=-1;j<=1;j++){
      const v=p.clone().addScaledVector(side,j*w*.5);
      v.z+=(1-j*j)*w*.10;
      if(notch&&i===count&&j===0)v.addScaledVector(tangent,-w*.4);
      coords.push(v.x,v.y,v.z);uv.push((j+1)/2,t);
    }
    if(i<count)for(let j=0;j<2;j++){const a=i*3+j;faces.push(a,a+3,a+1,a+1,a+3,a+4)}
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(coords,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(faces);g.computeVertexNormals();return mesh(group,g,material);
}
function bow(parent,x,y,z,s=1){
  const knot=new T.Group();knot.position.set(x,y,z);knot.scale.setScalar(s);parent.add(knot);
  ribbon(knot,[vec(0,0,.004),vec(-.029,.008,.018),vec(-.067,.029,.013),vec(-.070,.009,.004),vec(-.052,-.006,.004),vec(-.018,-.003,.004),vec(0,0,.006)],.031);
  ribbon(knot,[vec(0,0,.006),vec(.030,.016,.018),vec(.060,.034,.014),vec(.066,.021,.005),vec(.043,.001,.002),vec(.016,-.002,.004),vec(0,0,.006)],.033);
  ribbon(knot,[vec(-.004,0,.004),vec(-.016,-.033,.010),vec(-.034,-.072,.004),vec(-.042,-.102,.005)],.025,velvet,true);
  ribbon(knot,[vec(.006,0,.003),vec(.021,-.026,.009),vec(.023,-.057,.004),vec(.043,-.079,.005)],.022,velvet,true);
  const center=oval(knot,0,.001,.012,.015,.012,.010,velvet);center.rotation.z=.28;
}
function bindingHardware(front){
  const slots=canvas(80),g=slots.getContext('2d');
  g.fillStyle='#8b6337';g.beginPath();g.ellipse(40,40,35,29,0,0,Math.PI*2);g.fill();
  g.fillStyle='#281f16';g.beginPath();g.ellipse(40,40,29,23,0,0,Math.PI*2);g.fill();
  const slotMat=new T.MeshStandardMaterial({map:texture(slots),alphaTest:.38,roughness:.68});
  const holes=[.28,.49,.73].map(f=>(.5-f)*1.413);
  for(const y of holes){
    for(const x of [-.048,.049])mesh(front,new T.PlaneGeometry(.044,.052),slotMat,x,y,.010);
    tube(front,[vec(-.049,y,.007),vec(-.054,y+.001,.025),vec(-.030,y+.004,.039),vec(.031,y+.004,.039),vec(.049,y+.001,.026),vec(.049,y,.007)],.0077,steel,36,9);
  }
  for(const y of [.17,.82].map(f=>(.5-f)*1.413)){
    slab(front,.044,.107,.006,.005,.0018,patina,-.085,y,.011);
    for(let i=-1;i<=1;i++)rod(front,vec(-.106,y+i*.034-.016,.014),vec(-.106,y+i*.034+.016,.014),.0078,steel);
    for(const dy of [-.032,.032])screw(front,-.079,y+dy,.018,.0068);
  }
  const y=holes[0];
  loop(front,vec(.036,y,.041),.019,.014,.003,.003,steel);
}
function starLamps(front,tree){
  const lamps=new T.Group();front.add(lamps);
  const star=new T.MeshStandardMaterial({color:0xf0ce79,metalness:.64,roughness:.24,emissive:0xffbb4e,envMapIntensity:.6});
  const bulb=new T.MeshStandardMaterial({color:0xffcf80,roughness:.3,metalness:.15,emissive:0xffbb54});
  // A warm penumbra printed in the plane of the cloth stays with the cover through a turn.
  const halo=canvas(96),g=halo.getContext('2d'),r=g.createRadialGradient(48,48,0,48,48,47);
  r.addColorStop(0,'rgba(255,223,145,.98)');r.addColorStop(.12,'rgba(255,202,103,.73)');r.addColorStop(.36,'rgba(248,180,67,.26)');r.addColorStop(.69,'rgba(239,161,41,.075)');r.addColorStop(1,'rgba(228,152,35,0)');
  g.fillStyle=r;g.fillRect(0,0,96,96);
  const glow=new T.MeshBasicMaterial({map:texture(halo),transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:.53,toneMapped:false});
  const rays=[],positions=[[.507,.053],[.597,.259],[.419,.329],[.440,.413],[.597,.533],[.294,.558],[.645,.657],[.422,.717],[.251,.795],[.583,.862],[.797,.838]];
  for(const [i,[u,v]] of positions.entries()){
    const {x,y}=onTree(tree,u,v),size=i===0?.145:.071;
    if(i===0)foldedStar(lamps,x,y,.012,.032,star);
    else oval(lamps,x,y,.011,.0034,.0038,.0028,bulb);
    const light=new T.Mesh(new T.PlaneGeometry(size,size),glow);
    light.position.set(x,y,.014);light.renderOrder=60;rays.push(light);
  }
  flatten(lamps);lamps.add(...rays);
  function setLights(level,time=0){
    const amount=T.MathUtils.clamp(level,0,1);
    star.emissiveIntensity=amount*(1.1+.52*Math.sin(time*1.9));bulb.emissiveIntensity=amount*2.1;glow.opacity=amount*(.78+.18*Math.sin(time*1.9));
    for(const [i,ray] of rays.entries()){
      ray.visible=amount>.001;
      const size=(i===0?1.53:1.18)+.25*Math.sin(time*1.6+i*1.7);
      ray.scale.setScalar(size);
    }
  }
  setLights(1);return setLights;
}
function makeGoldChain(front){
  const gold=metal(0xe3b568,.24),rim=metal(0xbb8645,.32);
  const ends=[vec(.105,-.29,.020),vec(.945,-.27,.020)];
  for(const p of ends){
    oval(front,p.x,p.y,.014,.025,.025,.007,rim);
    const ring=mesh(front,new T.TorusGeometry(.017,.0035,10,28),gold,p.x,p.y,.023);
    ring.rotation.x=.20;
  }
  const count=43,link=new T.TorusGeometry(.012,.0025,8,18);
  const chain=new T.InstancedMesh(link,gold,count);
  chain.castShadow=chain.receiveShadow=true;chain.frustumCulled=false;front.add(chain);
  const dummy=new T.Object3D(),axis=vec(1,0,0),twist=new T.Quaternion();
  function pose(turn){
    const swing=Math.sin(Math.PI*turn),lag=Math.sin(2*Math.PI*turn)*.035;
    const curve=new T.CatmullRomCurve3([
      ends[0],vec(.28+lag,-.41-.045*swing,.028),
      vec(.53+lag,-.50-.125*swing,.032+.045*swing),
      vec(.77+lag,-.40-.055*swing,.028),ends[1]
    ]);
    for(let i=0;i<count;i++){
      const t=i/(count-1),p=curve.getPointAt(t),tangent=curve.getTangentAt(t).normalize();
      dummy.position.copy(p);
      dummy.quaternion.setFromUnitVectors(axis,tangent);
      twist.setFromAxisAngle(axis,i%2?Math.PI*.34:-Math.PI*.10);
      dummy.quaternion.multiply(twist);dummy.scale.set(1.46,.83,1);dummy.updateMatrix();
      chain.setMatrixAt(i,dummy.matrix);
    }
    chain.instanceMatrix.needsUpdate=true;
  }
  pose(0);return pose;
}
function engravedFittings(front){
  const gild=metal(0xf1cd86,.23),etched=metal(0x956239,.42);
  // Raised brass scrollwork extends the four corner guards.
  for(const [x,sx] of [[-.085,1],[1.085,-1]])for(const [y,sy] of [[-.691,1],[.691,-1]]){
    const corner=new T.Group();front.add(corner);corner.position.set(x,y,.013);
    corner.rotation.z=sx>0?(sy>0?0:-Math.PI/2):(sy>0?Math.PI/2:Math.PI);
    tube(corner,[vec(.012,.095,0),vec(.018,.074,.002),vec(.034,.060,.003),vec(.048,.066,.003),vec(.046,.080,.002),vec(.036,.080,.002)],.0018,gild,30,6);
    tube(corner,[vec(.095,.012,0),vec(.074,.018,.002),vec(.060,.034,.003),vec(.066,.048,.003),vec(.080,.046,.002),vec(.080,.036,.002)],.0018,gild,30,6);
    for(const [u,v] of [[.024,.024],[.083,.012],[.012,.083]]){
      oval(corner,u,v,.002,.006,.006,.003,etched);
      oval(corner,u,v,.004,.0042,.0042,.0028,gild);
    }
  }
  // Narrow engraved rails and inset rivets along the cover edges.
  for(const y of [-.675,.675]){
    tube(front,[vec(.13,y,.012),vec(.5,y,.012),vec(.87,y,.012)],.0016,steel,30,6);
    for(const x of [.15,.85]){
      oval(front,x,y,.014,.006,.006,.003,gild);
    }
  }
  for(const y of [-.48,-.20,.12,.43]){
    slab(front,.038,.075,.009,.003,.0015,patina,-.045,y,.012);
    oval(front,-.045,y,.018,.009,.014,.003,gild);
    for(const dy of [-.025,.025])oval(front,-.045,y+dy,.018,.004,.004,.002,gild);
  }
  // A small faceted escutcheon beside the fore-edge clasp.
  oval(front,1.005,-.046,.023,.024,.027,.004,patina);
  loop(front,vec(1.005,-.046,.028),.019,.022,0,.0018,gild);
  const jewel=mesh(front,new T.OctahedronGeometry(.011),gild,1.005,-.046,.029);
  jewel.scale.set(.7,1,.35);
}
export function makeHardware(scene,art){
  const front=new T.Group(),back=new T.Group();scene.add(front,back);
  const materials=makeCoverMaterials(art.coverTree);
  board(front,materials,true);board(back,materials,false);
  for(const [x,sx] of [[-.090,1],[1.09,-1]])for(const [y,sy] of [[-.696,1],[.696,-1]])cornerGuard(front,x,y,sx,sy);
  bindingHardware(front);
  engravedFittings(front);
  // A leather stud keeps the wrap tidy without covering the central illustration.
  slab(front,.107,.064,.027,.004,.0018,leather,1.042,-.046,.009);
  oval(front,1.012,-.046,.015,.020,.020,.007,patina);
  oval(front,1.012,-.046,.021,.014,.014,.003,steel);
  foldedStar(front,1.012,-.046,.024,.008,patina);
  const insideClip=clip(front);insideClip.removeFromParent();
  ribbon(back,[vec(.250,-.645,.006),vec(.245,-.700,.003),vec(.247,-.753,.002),vec(.221,-.813,.005)],.042,velvet,true);
  const binding=new T.Group();scene.add(binding);
  const spine=new T.Group();binding.add(spine);
  // The spine sits behind the rings; the ring arcs pass through the punched holes
  // at x=±.073 and clear the whole page stack in z (front .120, back -.016).
  slab(spine,.058,1.31,.018,.012,.004,patina,0,.013,-.017);
  for(const y of [-.642,.67]){
    oval(spine,0,y,.023,.027,.019,.011,steel);
    tube(spine,[vec(-.048,y,-.009),vec(0,y,-.004),vec(.048,y,-.009)],.0042,steel,18,8);
  }
  for(const y of rings){
    const pts=Array.from({length:65},(_,i)=>{const a=i/64*Math.PI*2;return vec(.073*Math.cos(a),y,.052+.068*Math.sin(a))});
    tube(binding,pts,.0088,steel,64,12);
  }
  // A brass bookmark charm swings gently from the upper ring.
  const bookmark=new T.Group();scene.add(bookmark);
  const bookmarkPivot=new T.Group();bookmarkPivot.position.set(.058,rings[0],.112);bookmark.add(bookmarkPivot);
  loop(bookmarkPivot,vec(0,0,0),.010,.013,0,.0024,steel);
  tube(bookmarkPivot,[vec(0,-.012,0),vec(0,-.042,.006),vec(0,-.068,.008)],.0022,steel,18,7);
  ribbon(bookmarkPivot,[vec(0,-.064,.008),vec(-.006,-.116,.012),vec(.004,-.176,.010),vec(-.002,-.218,.008)],.022,velvet,true);
  foldedStar(bookmarkPivot,0,-.052,.011,.015,steel);
  oval(bookmarkPivot,0,-.220,.010,.008,.008,.0055,steel);
  const charm=new T.Group();scene.add(charm);
  loop(charm,vec(.921,.653,.022),.020,.035,.004,.003,patina);
  tube(charm,[vec(.928,.619,.020),vec(.943,.573,.024),vec(.932,.537,.022)],.002,steel,22,8);
  const pendant=mesh(charm,new T.OctahedronGeometry(.019),steel,.932,.518,.023);
  pendant.scale.set(.75,1.25,.34);
  for(const group of [front,back,binding,bookmarkPivot,charm,insideClip])flatten(group);
  front.add(insideClip);
  const poseChain=makeGoldChain(front);
  return {front,back,binding,bookmark,bookmarkPivot,charm,insideClip,poseChain,setLights:()=>{}};
}

