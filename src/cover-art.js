import * as T from 'three';
import treeUrl from '../assets/life/citrus-glass-blend.webp';

const W=1200,H=1440,center=661;
const surface=(w,h=w)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
function bitmap(image,color=true){
  const map=new T.CanvasTexture(image);
  if(color)map.colorSpace=T.SRGBColorSpace;
  map.anisotropy=8;return map;
}
export async function loadCoverArt(){
  const image=new Image();
  image.src=treeUrl;await image.decode();return image;
}
function generator(seed){
  return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
}
// Seamless, irregular leather grain shared by the color and relief maps.
function weave(){
  const n=256,cell=8,grid=n/cell,base=surface(n),height=surface(n),ctx=base.getContext('2d'),relief=height.getContext('2d');
  const im=ctx.createImageData(n,n),bump=relief.createImageData(n,n),random=generator(1926);
  const sites=Array.from({length:grid*grid},()=>[.12+random()*.76,.12+random()*.76]);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const i=(y*n+x)*4,gx=Math.floor(x/cell),gy=Math.floor(y/cell);
    let first=Infinity,second=Infinity;
    for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
      const [u,v]=sites[((gy+dy+grid)%grid)*grid+(gx+dx+grid)%grid];
      const d=Math.hypot(x/cell-(gx+dx+u),y/cell-(gy+dy+v));
      if(d<first){second=first;first=d}else if(d<second)second=d;
    }
    const ridge=Math.min(1,(second-first)*3.8);
    const grain=ridge*ridge*(3-2*ridge),noise=(random()-.5)*7;
    const bright=(grain-.62)*10+noise;
    im.data[i]=83+bright;im.data[i+1]=24+bright*.67;im.data[i+2]=39+bright*.78;
    bump.data[i]=bump.data[i+1]=bump.data[i+2]=76+grain*112+noise*2;
    im.data[i+3]=bump.data[i+3]=255;
  }
  ctx.putImageData(im,0,0);relief.putImageData(bump,0,0);
  const map=bitmap(height,false);map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(W/n,H/n);
  return {tile:base,bump:map};
}
function textile(tile,front){
  const c=surface(W,H),g=c.getContext('2d');
  g.fillStyle=g.createPattern(tile,'repeat');g.fillRect(0,0,W,H);
  const light=g.createRadialGradient(620,385,18,670,568,1040);
  light.addColorStop(0,'rgba(230,169,135,.09)');light.addColorStop(.7,'rgba(51,13,25,.04)');light.addColorStop(1,'rgba(22,5,13,.32)');
  g.fillStyle=light;g.fillRect(0,0,W,H);
  const shade=g.createLinearGradient(0,0,170,0);
  for(const [x,a] of [[0,.26],[.08,.1],[.62,.025],[.73,.15],[.80,.50],[.84,.1],[.89,0],[.92,.24],[.96,.015],[1,0]])shade.addColorStop(x,'rgba(5,18,13,'+a+')');
  g.fillStyle=shade;g.fillRect(0,0,170,H);
  const rand=generator(front?117:293);
  for(let i=0;i<19000;i++){
    const x=rand()*W,y=rand()*H;
    g.fillStyle=rand()>.5?'rgba(212,145,121,.055)':'rgba(26,5,15,.10)';
    g.fillRect(x,y,.65+rand()*4,.5+rand()*1.1);
  }
  return c;
}
function path(g,points){
  g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();
}
function gleam(g,x,y,r){
  g.beginPath();for(let i=0;i<8;i++){
    const angle=i*Math.PI/4,rr=i%2?r*.17:r;
    const px=x+Math.cos(angle)*rr,py=y+Math.sin(angle)*rr*(i%2?1:1.3);
    if(i===0)g.moveTo(px,py);else g.lineTo(px,py);
  }g.closePath();g.fill();
}
function twig(g,x,y,angle,length){
  g.save();g.translate(x,y);g.rotate(angle);g.lineWidth=1.5;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(length*.54,-length*.055,length,0);g.stroke();
  for(let j=2;j<=9;j++){
    const t=j/10,b=length*(.10+.065*Math.sin(t*Math.PI))*(1-t*.28),px=length*t,py=-length*.025*Math.sin(t*Math.PI);
    for(const side of [-1,1]){
      g.beginPath();g.moveTo(px,py);g.quadraticCurveTo(px-b*.56,py+side*b*.36,px-b*.95,py+side*b);g.stroke();
    }
  }g.restore();
}
function corner(g,x,y,sx,sy){
  g.save();g.translate(x,y);g.scale(sx,sy);g.lineWidth=2;
  path(g,[[0,92],[0,17],[17,17],[17,0],[92,0]]);
  path(g,[[8,74],[8,25],[25,25],[25,8],[74,8]]);
  const ox=24,oy=24;
  for(let j=0;j<=8;j++){
    const a=j*Math.PI/16,r=51-(j%2)*5;
    path(g,[[ox+8*Math.cos(a),oy+8*Math.sin(a)],[ox+r*Math.cos(a),oy+r*Math.sin(a)]]);
  }
  for(const r of [10,56]){g.beginPath();g.arc(ox,oy,r,0,Math.PI/2);g.stroke()}
  gleam(g,69,69,5);g.restore();
}
function foilRails(g){
  g.save();g.lineWidth=1.5;
  for(const [x,sign] of [[205,1],[1109,-1]]){
    for(const [a,b] of [[163,562],[857,1240]]){
      path(g,[[x,a],[x,b]]);path(g,[[x+sign*7,a+13],[x+sign*7,b-13]]);
      for(const y of [a,b]){
        path(g,[[x,y-7],[x+sign*6,y],[x,y+7],[x-sign*6,y],[x,y-7]]);
      }
    }
    for(let y=608;y<=812;y+=34){
      path(g,[[x,y-9],[x+sign*6,y],[x,y+9],[x-sign*6,y],[x,y-9]]);
    }
  }
  for(const y of [367,1190]){
    path(g,[[365,y],[555,y]]);path(g,[[767,y],[957,y]]);
    path(g,[[center-70,y],[center,y-15],[center+70,y],[center,y+15],[center-70,y]]);
    gleam(g,center,y,7);
  }
  g.restore();
}
function typeSpaced(g,string,y,font,spacing){
  g.font=font;g.textBaseline='alphabetic';g.textAlign='left';
  const widths=[...string].map(ch=>g.measureText(ch).width);
  let x=center-(widths.reduce((a,b)=>a+b,0)+(string.length-1)*spacing)/2;
  for(const [i,ch] of [...string].entries()){g.fillText(ch,x,y);x+=widths[i]+spacing}
}
function foilStamp(front){
  const c=surface(W,H),g=c.getContext('2d');
  g.fillStyle=g.strokeStyle='#fff';g.lineCap='round';g.lineJoin='round';
  for(const [x,y,w,h,lw] of [[162,40,990,1360,2.8],[170,48,974,1344,.95]]){
    g.lineWidth=lw;g.beginPath();g.roundRect(x,y,w,h,10);g.stroke();
  }
  corner(g,182,60,1,1);corner(g,1132,60,-1,1);corner(g,182,1380,1,-1);corner(g,1132,1380,-1,-1);
  foilRails(g);
  if(front){
    typeSpaced(g,'NO. 01',126,'500 26px Cormorant, Georgia, serif',7);
    g.textAlign='center';g.font='italic 500 130px Cormorant, Georgia, serif';g.fillText('See You',center-5,268,806);
    typeSpaced(g,'TOMORROW',326,'500 32px Cormorant, Georgia, serif',8);
    g.lineWidth=1.5;path(g,[[454,315],[532,315]]);path(g,[[790,315],[868,315]]);
    gleam(g,447,315,3.4);gleam(g,875,315,3.4);
    const rand=generator(241225);
    for(let i=0;i<113;i++){
      const x=279+rand()*763,y=375+rand()*785;
      // Sparse flecks on the cloth give the solitary tree room to breathe.
      if(Math.abs(x-center)<(y-320)*.31+28)continue;
      if(i%9===0)gleam(g,x,y,2.4+rand()*3);
      else{g.beginPath();g.arc(x,y,.55+rand()*1.5,0,Math.PI*2);g.fill()}
    }
    typeSpaced(g,'明天见',1292,'500 35px "Songti SC", SimSun, serif',9);
    typeSpaced(g,'2026',1340,'500 22px Cormorant, Georgia, serif',4);
    g.lineWidth=1.1;path(g,[[532,1333],[617,1333]]);path(g,[[703,1333],[788,1333]]);
  }else{
    g.lineWidth=2;
    for(const r of [48,62,76]){
      path(g,[[center,710-r],[center+r*.72,710],[center,710+r],[center-r*.72,710],[center,710-r]]);
    }
    gleam(g,center,710,19);
    g.textAlign='center';g.font='italic 500 31px Cormorant, Georgia, serif';g.fillText('See You Tomorrow',center,820);
  }
  // The foil skips a few threads at the edge of each letter.
  g.globalCompositeOperation='destination-out';const rand=generator(1956);
  for(let j=0;j<44000;j++){
    g.fillStyle='rgba(0,0,0,'+(rand()*.4+.06)+')';g.fillRect(rand()*W,rand()*H,.5+rand()*2.3,.55);
  }
  return c;
}
function ephemeraLining(){
  const tile=surface(128),g=tile.getContext('2d');g.fillStyle='#552237';g.fillRect(0,0,128,128);
  g.strokeStyle='rgba(221,180,112,.42)';g.fillStyle='rgba(237,203,143,.65)';g.lineWidth=1.2;
  for(const [x,y] of [[32,32],[96,96]]){
    path(g,[[x,y-25],[x+18,y],[x,y+25],[x-18,y],[x,y-25]]);
    gleam(g,x,y,6);
  }
  const map=bitmap(tile);map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(7,8);
  return new T.MeshStandardMaterial({map,roughness:.92,envMapIntensity:.16});
}
function outside(image,linen,front){
  const c=textile(linen.tile,front),g=c.getContext('2d');
  const foil=foilStamp(front),color=surface(W,H),ink=color.getContext('2d');
  ink.drawImage(foil,0,0);ink.globalCompositeOperation='source-in';
  const gold=ink.createLinearGradient(132,52,998,1395);
  gold.addColorStop(0,'#aa7041');gold.addColorStop(.25,'#f2dba1');gold.addColorStop(.57,'#c69756');gold.addColorStop(.81,'#edcc90');gold.addColorStop(1,'#b08049');
  ink.fillStyle=gold;ink.fillRect(0,0,W,H);
  if(front){
    const rect=treeRect(image);g.drawImage(image,rect.x,rect.y,rect.w,rect.h);
  }
  g.drawImage(color,0,0);
  const mask=surface(W,H),mg=mask.getContext('2d');mg.fillStyle='black';mg.fillRect(0,0,W,H);mg.drawImage(foil,0,0);
  const rough=surface(W,H),rg=rough.getContext('2d'),stamp=surface(W,H),sg=stamp.getContext('2d');
  rg.fillStyle='#fff';rg.fillRect(0,0,W,H);sg.drawImage(foil,0,0);
  sg.globalCompositeOperation='source-in';sg.fillStyle='#575757';sg.fillRect(0,0,W,H);rg.drawImage(stamp,0,0);
  return new T.MeshStandardMaterial({map:bitmap(c),metalnessMap:bitmap(mask,false),metalness:.88,roughnessMap:bitmap(rough,false),roughness:.63,bumpMap:linen.bump,bumpScale:.0016,envMapIntensity:.62});
}
function treeRect(image){
  const h=660,w=h*image.naturalWidth/image.naturalHeight;
  return {x:center-w*.5,y:456,w,h};
}
export function onTree(image,u,v){
  const box=treeRect(image);
  return {x:.5+((box.x+box.w*u)/W-.5)*1.19,y:(.5-(box.y+box.h*v)/H)*1.403};
}
export function makeCoverMaterials(tree){
  const linen=weave();
  return {front:outside(tree,linen,true),back:outside(tree,linen,false),lining:ephemeraLining(),
    edge:new T.MeshStandardMaterial({color:0x571b2a,bumpMap:linen.bump,bumpScale:.0006,roughness:.85})};
}

