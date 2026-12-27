import {chapters,faceOrder,tabLabel} from './edition.js';
import * as THREE from 'three';
import paperUrl from '../assets/source/paper.webp';
import catUrl from '../assets/christmas/peeking-tabby.webp';
import handFontUrl from '../assets/christmas/paper-hand.woff2';
import {loadKeepsakes} from './keepsakes.js';
import {loadCoverArt} from './cover-art.js';
import {themedKeepsakes} from './themed-paper.js';
import {pageBase,pageColors} from './journal-pages.js';
import {stickerReplacements} from './drink-stickers.js';
import {cocktailCards} from './cocktail-cards.js';
import {pageMounts} from './page-mounts.js';

export const colors=pageColors;
export const rings=[.483,.338,.192,-.158,-.304,-.45];
export const sources=new Map();

export function defaults(){
  return faceOrder.map((sourceFace,face)=>{
    if(sourceFace<2||sourceFace>=2+cocktailCards.length)return [];
    const card=cocktailCards[sourceFace-2],left=face%2?.034:-1.03;
    const n=sourceFace-2,style=(n*7+Math.floor(n/3))%5,tone=(n*11+1)%3;
    const rows=[];
    function place(name,across,down,w,angle,id,h){
      const cut=sources.get(name).cut;
      rows.push({name,x:left+across*.996,y:.678-down,w,h:h??w*cut.height/cut.width,angle,id:'mount-'+card.number+'-'+id});
    }
    function print(down,w,angle=0){
      rows.push({name:card.name,x:left+.498,y:.678-down,w,h:w,angle,id:'cocktail-print-'+card.number});
    }
    if(style===0){
      place('mount-open-'+tone,.50,.535,.68,0,'back');
      print(.465,.42);
      place('mount-pocket-'+tone,.50,.705,.68,0,'pocket');
    }else if(style===1){
      place('mount-back-'+tone,.50,.56,.65,0,'back');
      print(.475,.45,n%2?2:-2);
      place('mount-tape-'+tone,.50,.278,.23,n%2?2:-2,'tape');
    }else if(style===2){
      print(.51,.49,n%2?1.5:-1.5);
      place('mount-tape-'+tone,.29,.30,.20,-18,'tape-a');
      place('mount-tape-'+tone,.71,.72,.20,-18,'tape-b');
    }else if(style===3){
      print(.51,.49);
      for(const [i,[x,y,angle]] of [[.265,.275,0],[.735,.275,-90],[.735,.745,180],[.265,.745,90]].entries())
        place('mount-corner',x,y,.095,angle,'corner-'+i);
    }else{
      place('mount-back-'+tone,.50,.56,.65,0,'back');
      print(.485,.46);
      place('mount-tape-'+tone,.50,.70,.22,3,'tape');
    }
    const ornaments=['lemon','mint','orange-peel','cork','cherry','lime','ice','spoon','jigger'];
    const ornament='sticker-'+ornaments[n%ornaments.length];
    const cut=sources.get(ornament).cut,w=.095*Math.min(1,cut.width/cut.height);
    place(ornament,.085,.51,w,0,'ornament-a');
    place(ornament,.915,.51,w,0,'ornament-b');
    return rows;
  });
}
export function canvas(w,h=w){
  return Object.assign(document.createElement('canvas'),{width:w,height:h});
}
export function texture(surface){
  const map=new THREE.CanvasTexture(surface);
  map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=8;
  return map;
}
function readImage(url){
  const image=new Image();image.crossOrigin='anonymous';image.src=url;
  return image.decode().then(()=>image);
}
export function register(name,info,cut){
  const ctx=cut.getContext('2d',{willReadFrequently:true});
  const pixels=ctx.getImageData(0,0,cut.width,cut.height).data;
  const thumb=canvas(112),scale=100/Math.max(cut.width,cut.height);
  thumb.getContext('2d').drawImage(cut,(112-cut.width*scale)/2,(112-cut.height*scale)/2,cut.width*scale,cut.height*scale);
  const source={...info,name,cut,pixels,thumb:thumb.toDataURL(),map:texture(cut)};
  sources.set(name,source);return source;
}
function neutralPaper(image){
  const tile=canvas(768),g=tile.getContext('2d',{willReadFrequently:true});
  g.drawImage(image,0,0,image.width/2,image.height/2,0,0,768,768);
  const data=g.getImageData(0,0,768,768),d=data.data,mean=[0,0,0];
  for(let i=0;i<d.length;i+=4)for(let ch=0;ch<3;ch++)mean[ch]+=d[i+ch]/(768*768);
  for(let i=0;i<d.length;i+=4)for(let ch=0;ch<3;ch++)d[i+ch]=244+(d[i+ch]-mean[ch])*1.48;
  g.putImageData(data,0,0);return tile;
}
async function loadHand(){
  const face=new FontFace('DecemberHand','url('+handFontUrl+')');
  await face.load();document.fonts.add(face);
}
export async function loadArt(){
  const [paper,keepsakes,coverTree,cat]=await Promise.all([
    readImage(paperUrl),loadKeepsakes(canvas),loadCoverArt(),readImage(catUrl),loadHand(),
    document.fonts.load('700 48px "EB Garamond"'),document.fonts.load('500 24px Cormorant'),document.fonts.load('italic 500 32px Cormorant')
  ]);
  const tile=neutralPaper(paper);
  const paperItems=[...themedKeepsakes(canvas,keepsakes),...pageMounts(canvas)];
  for(const {name,cut,...info} of [...keepsakes,...paperItems])register(name,info,cut);
  const art={tile,coverTree,cat};
  art.bases=colors.map((_,face)=>pageBase(canvas,art,face));
  return art;
}
export function pageArt(art,face,rows,previous){
  const c=previous?.image||canvas(640,872),g=c.getContext('2d');
  const left=face%2===0,W=c.width,H=c.height,scale=W/.996;
  const px=x=>left?(x+1.03)*scale:(x-.034)*scale;
  const py=y=>(.678-y)*H/1.356;
  g.clearRect(0,0,W,H);g.drawImage(art.bases[face],0,0);g.save();
  g.beginPath();g.roundRect(0,0,W,H,.016*scale);g.clip();
  for(const y of rings){
    const x=px(left?-.073:.073),cy=py(y),radius=.0125*scale;
    g.globalCompositeOperation='source-over';g.strokeStyle='#8d795e';g.lineWidth=1.45;
    g.beginPath();g.arc(x,cy,radius+.7,0,2*Math.PI);g.stroke();
    g.globalCompositeOperation='destination-out';g.fillStyle='#000';
    g.beginPath();g.arc(x,cy,radius,0,2*Math.PI);g.fill();
  }
  g.restore();
  if(previous){previous.needsUpdate=true;return previous}
  return texture(c);
}
export function tabArt(i,side=1,edge=false,bottom=false){
  const c=canvas(320,228),g=c.getContext('2d');
  const shape=new Path2D(edge?'M0 0 L245 8 Q309 12 313 52 L320 114 L313 176 Q309 216 245 220 L0 228 Z':
    bottom?'M0 0 Q12 26 16 154 Q18 215 68 218 Q160 223 252 218 Q302 215 304 154 Q308 26 320 0 Z':
    'M0 228 Q12 202 16 74 Q18 13 68 10 Q160 5 252 10 Q302 13 304 74 Q308 202 320 228 Z');
  const papers=['#61283a','#e8d6b6','#b9787c','#61766d','#d4ad77','#49303e','#d6b7a2','#6f3546','#e4d1af'];
  const inks=['#fff0d0','#563e32','#442636','#fff0d0','#493632','#f5ddb0','#59362f','#fff0d0','#493632'];
  g.save();g.clip(shape);g.fillStyle=papers[i%papers.length];g.fillRect(0,0,320,228);
  for(let j=0;j<4200;j++){
    g.fillStyle=j%2?'#301d151a':'#fff6df39';g.fillRect((j*131.71)%320,(j*j*13.135)%228,1.25,1.25);
  }
  g.strokeStyle='#fff5df8a';g.lineWidth=5;g.stroke(shape);g.textAlign='center';g.textBaseline='middle';
  const number=i===0?0:2*i-(side===1?1:0);
  g.fillStyle=inks[i%inks.length];g.font=('700 '+(edge?118:96)+'px "EB Garamond"');g.fillText(tabLabel(number),edge?180:160,edge?114:bottom?141:87);
  if(!edge){
    const y=bottom?146:82;
    g.strokeStyle=inks[i%inks.length];g.globalAlpha=.42;g.lineWidth=2;g.beginPath();g.moveTo(50,y);g.lineTo(78,y);g.moveTo(242,y);g.lineTo(270,y);g.stroke();
  }
  g.restore();return texture(c);
}
export async function photoCut(blob){
  const url=URL.createObjectURL(blob);
  try{
    const im=await readImage(url),scale=Math.min(1,1100/Math.max(im.width,im.height));
    const w=Math.round(im.width*scale),h=Math.round(im.height*scale),border=Math.ceil(Math.max(w,h)*.045);
    const c=canvas(w+2*border,h+2*border),g=c.getContext('2d');
    g.fillStyle='#f5eddc';g.fillRect(0,0,c.width,c.height);g.drawImage(im,border,border,w,h);return c;
  }finally{URL.revokeObjectURL(url)}
}
