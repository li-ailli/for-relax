import * as T from 'three';
import {lastSpread,sheetCount,faceOrder,backSheet,chapterLabel,cardChapter} from './edition.js';
import {createLuckyDraw} from './lucky-drink.js';
import {makeWeather} from './weather.js';
import {KitchenScene} from './scene.js';
import {Spring,clamp,leafAngle,heightAtHinge,hingeX} from './bend.js';
import {loadArt,sources,defaults,photoCut,register} from './art.js';
import {loadPhotos,storePhoto,readLayout,saveLayout} from './storage.js';
import {chapters,drawMarks} from './desk.js';
import {createMemoryReader} from './memory-reader.js';
import {createNoteEditor} from './personal-notes.js';
import {canvas as paperCanvas} from './art.js';

const $=s=>document.querySelector(s);
const kitchen=$('#kitchen'),canvas=$('#stage'),hint=$('#hint'),tray=$('#tray'),edits=$('#edits'),status=$('#status');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let scene,faces,noteEditor,memoryReader,luckyDraw,frame=0,lastTime=0,gesture=null,selected=null,category='all',notice='',noticeTimer;
let mode='turn',spread=0,opened=false,fanned=false,mobileSide=-1,swiped=false,timers=[];
const springs=Object.fromEntries(Object.entries({light:[1,10],zoom:[1,14],yaw:[0,11],pitch:[0,11],panX:[0,13],panY:[0,13],fan:[0,11],stick:[0,13],side:[-1,13],whole:[0,13]}).map(([k,v])=>[k,new Spring(...v)]));
const sheets=Array.from({length:sheetCount},()=>new Spring(0,13)),history=[];
const val=key=>springs[key].value;
let motionChoice=null,dirty=true,effectTime=2.7,lastVisual=0,wasMoving=false;
const weather=makeWeather($('#weather'));
try{motionChoice=localStorage.getItem('christmas-motion')}catch{}
const motionOn=()=>motionChoice===null?!reduced.matches:motionChoice==='on';
function motionUI(){
  const b=$('[data-action="motion"]');b.setAttribute('aria-pressed',String(motionOn()));
  b.querySelector('span').textContent=motionOn()?'暂停动态特效':'播放动态特效';
  document.documentElement.classList.toggle('motion-running',motionOn());
  if(!motionOn())scene?.magic.live.sync(new Set());
  memoryReader?.syncMotion();
}
function invalidate(){
  dirty=true;
  if(!scene||frame||document.hidden)return;
  lastTime=performance.now();frame=requestAnimationFrame(draw);
}
function draw(now){
  frame=0;if(!scene||document.hidden)return;
  const playing=motionOn()&&!memoryReader.isOpen()&&!$('#note-dialog').open;
  if(!dirty&&!wasMoving&&playing&&now-lastVisual<32){frame=requestAnimationFrame(draw);return}
  const dt=lastTime?Math.min(1,Math.max(0,(now-lastTime)/1000)):0;
  lastTime=lastVisual=now;if(playing)effectTime+=dt;
  let moving=false;
  for(const s of [...sheets,...Object.values(springs)])if(s.advance(dt,reduced.matches))moving=true;
  const progress=sheets.map(s=>clamp(s.value));
  for(let i=1;i<sheetCount;i++)progress[i]=Math.min(progress[i-1],progress[i]);
  if(dirty||moving||wasMoving){
    scene.pose(progress,val('fan'),spread);
    scene.view({cover:progress[0],...Object.fromEntries(Object.keys(springs).map(k=>[k,val(k)]))});
    scene.select(mode==='stick'?selectedEntry():null);
  }
  const sparks=scene.flecks.tick(now,!playing);
  scene.enchant(progress,spread,val('fan'),val('whole'),val('stick'),effectTime,val('light'),playing);
  weather(effectTime,val('light'));scene.render();dirty=false;wasMoving=moving;
  if(moving||playing||sparks)frame=requestAnimationFrame(draw);
}
function refresh(){
  const stick=mode==='stick';
  canvas.style.cursor='';
  tray.hidden=!stick;edits.hidden=!(stick&&selectedEntry());
  kitchen.classList.toggle('sticking',stick);
  kitchen.classList.toggle('opened',opened);
  kitchen.classList.toggle('orbiting',mode==='orbit');
  $('#intro').inert=opened||mode==='orbit';
  const message=notice||(fanned?'拖动环视 · 再点扇展收起':mode==='orbit'?'拖动书本，看看它的侧面':stick?'拖入一张纸片，或写下今天的小事':opened?(scene?.mobile?'左右轻扫翻页 · 轻点照片细看':'拖动页角翻页 · 轻点照片细看'):(scene?.mobile?'轻点封面，或向左轻扫':'拖动封面，也可以按 → 翻开'));
  if(hint.textContent!==message)hint.textContent=message;
  $('#reading').hidden=!opened;
  $('#inspect').hidden=!featuredMemory()||mode!=='turn'||fanned;
  $('#reading-day').textContent='标签 '+chapterLabel(spread);
  $('#reading-name').textContent=chapters[spread].title;
  for(const b of document.querySelectorAll('[data-chapter]')){
    if(opened&&Number(b.dataset.chapter)===spread)b.setAttribute('aria-current','date');
    else b.removeAttribute('aria-current');
  }
  for(const b of document.querySelectorAll('#modes [data-action][aria-pressed]'))b.setAttribute('aria-pressed',String(b.dataset.action==='fan'?fanned:b.dataset.action===mode));
  $('#zoom-value').textContent=Math.round(springs.zoom.target*100)+'%';
  const undo=$('[data-tray="undo"]');if(undo)undo.disabled=history.length===0;
  if(stick&&scene){
    const top=tray.getBoundingClientRect().bottom+6;
    const bottom=$('#desk-footer').getBoundingClientRect().top-(scene.mobile?42:46);
    scene.editArea={height:Math.max(95,bottom-top),center:(bottom+top)*.5};
  }
  invalidate();
}
function announce(message){notice=message;refresh();clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>{notice='';refresh()},3200)}
function selectedEntry(){
  if(!selected||!faces)return null;
  for(const [face,rows] of faces.entries()){
    const index=rows.findIndex(r=>r.id===selected);if(index>=0)return {face,index,row:rows[index]};
  }
  return null;
}
function commit(){try{saveLayout(faces)}catch{announce('浏览器未能保存这次拼贴，可以继续本次编辑')}refresh()}
function checkpoint(){history.push(structuredClone(faces));if(history.length>60)history.shift()}
function updateFaces(...indices){for(const i of new Set(indices))scene.updateFace(i,faces[i]);scene.magic.clean();invalidate()}
function undo(){if(!history.length)return;faces=history.pop();selected=null;updateFaces(...faces.keys());commit()}
function reset(){checkpoint();faces=defaults();selected=null;updateFaces(...faces.keys());commit()}
function cancelTimers(){for(const t of timers)clearTimeout(t);timers=[]}
function later(fn,delay){if(reduced.matches||!delay)fn();else timers.push(setTimeout(fn,delay))}
function centerView(){
  springs.yaw.speed=springs.pitch.speed=11;
  for(const k of ['yaw','pitch','panX','panY'])springs[k].target=0;
  springs.zoom.target=1;
}
function goTo(n,open=true,side=mobileSide){
  if(scene&&open&&!opened&&springs.light.target&&motionOn())scene.flecks.lift(.47,.15,true);
  cancelTimers();selected=null;spread=clamp(n,0,lastSpread);opened=open;mobileSide=side;springs.side.target=side;
  const order=Array.from({length:backSheet},(_,i)=>i);
  if(!open||sheets[spread].target>=1)order.reverse();
  let delay=0;
  for(const i of order){
    const target=open&&i<=spread?1:0;sheets[i].speed=13;
    if(sheets[i].target===target)continue;
    later(()=>{sheets[i].target=target;invalidate()},open?delay:0);delay+=70;
  }
  refresh();
}
function stopFan(){fanned=false;springs.fan.target=0;springs.whole.target=mode==='orbit'?1:0}
function setMode(next){
  mode=next;stopFan();centerView();selected=null;springs.stick.target=next==='stick'?1:0;
  if(next==='stick'&&!opened)goTo(0,true,1);
  refresh();
}
function action(id){
  if(id==='motion'){
    motionChoice=motionOn()?'off':'on';
    try{localStorage.setItem('christmas-motion',motionChoice)}catch{}
    motionUI();invalidate();return;
  }
  if(['turn','stick','orbit'].includes(id)){setMode(id);return}
  if(id==='in'||id==='out'){springs.zoom.target=clamp(springs.zoom.target*(id==='in'?1.13:1/1.13),.42,3.8);refresh();return}
  if(id==='close'){setMode('turn');goTo(0,false,-1);return}
  if(id==='front'){stopFan();centerView();refresh();return}
  if(id==='fan'){
    if(fanned){stopFan();centerView();refresh();return}
    if(mode==='stick')setMode('turn');
    const closed=!opened;if(closed)goTo(0,true,-1);
    fanned=true;selected=null;centerView();
    later(()=>{if(!fanned)return;springs.fan.target=1;springs.whole.target=1;springs.yaw.target=.05;springs.pitch.target=-.13;invalidate()},closed?340:0);
    refresh();
  }
}
function step(direction){
  if(fanned){stopFan();centerView()}
  if(!opened){if(direction>0)goTo(0,true,-1);return}
  if(scene.mobile && mode==='turn'){
    const index=spread*2+(mobileSide===1?1:0)+direction;
    if(index<0)goTo(0,false,-1);
    else if(index<faceOrder.length)goTo(Math.floor(index/2),true,index%2?1:-1);
  }else if(spread+direction<0)goTo(0,false,-1);
  else goTo(clamp(spread+direction,0,lastSpread),true,mobileSide);
}
function landAt(x,y){
  const probe=scene.onPlane(x,y,.027);if(!probe)return null;
  const side=probe.x<0?-1:1,face=spread*2+(side===1?1:0);
  const surface=scene.faces[face],p=scene.onPlane(x,y,heightAtHinge(surface.sheet,side===1?0:1)+surface.side*surface.z);
  if(!p||Math.abs(p.x)<.027||Math.abs(p.x)>1.043||Math.abs(p.y)>.687)return null;
  return {face,x:p.x,y:p.y};
}
function pickScrap(x,y){
  const cat=scene.magic.pickCat(x,y);
  if(cat){const point=scene.onPlane(x,y,.035);if(point)return {face:cat.face,row:cat.row,point}}
  const page=scene.onPlane(x,y,.035);if(!page)return null;
  for(const face of [spread*2+(page.x<0?0:1),spread*2+(page.x<0?1:0)]){
    const rows=faces[face];
    for(let i=rows.length-1;i>=0;i--){
      const r=rows[i],src=sources.get(r.name),f=scene.faces[face];
      const z=heightAtHinge(f.sheet,f.side===1?0:1)+Math.abs(f.z)+.0024+.00046*i;
      const point=scene.onPlane(x,y,z);if(!point)continue;
      const dx=point.x-r.x,dy=point.y-r.y,a=-r.angle*Math.PI/180;
      const u=(dx*Math.cos(a)-dy*Math.sin(a))/r.w+.5,v=.5-(dx*Math.sin(a)+dy*Math.cos(a))/r.h;
      if(u<0||u>=1||v<0||v>=1)continue;
      const {width,height}=src.cut;
      if(Math.min(r.w,r.h)<.085||src.pixels[(Math.floor(v*height)*width+Math.floor(u*width))*4+3]>55)return {face,row:r,point};
    }
  }
  return null;
}
function place(name,landing){
  const source=sources.get(name);if(!source)return;
  const face=landing?.face??(spread*2+1),right=face%2===1,w=source.size;
  checkpoint();
  const row={id:crypto.randomUUID(),name,x:landing?.x??(right?.532:-.532),y:landing?.y??0,w,h:w*source.cut.height/source.cut.width,angle:0};
  faces[face].push(row);selected=row.id;
  if(motionOn())scene.flecks.lift(row.x,row.y,'paper');
  if(!landing&&scene.mobile){mobileSide=1;springs.side.target=1}
  updateFaces(face);commit();
}
function edit(cmd){
  const entry=selectedEntry();if(!entry)return;
  const {face,index,row}=entry,rows=faces[face];
  if((cmd==='backward'&&index===0)||(cmd==='forward'&&index===rows.length-1))return;
  checkpoint();
  if(cmd==='remove'){rows.splice(index,1);selected=null}
  if(cmd==='ccw'||cmd==='cw')row.angle+=(cmd==='ccw'?15:-15);
  if(cmd==='smaller'||cmd==='larger'){const w=clamp(row.w*(cmd==='smaller'?1/1.1:1.1),.06,1.3);row.h*=w/row.w;row.w=w}
  if(cmd==='forward'||cmd==='backward'){const next=index+(cmd==='forward'?1:-1);[rows[index],rows[next]]=[rows[next],row]}
  updateFaces(face);commit();
}
function bindEditControls(){
  let touchStart=null,lastTouch=null;
  edits.addEventListener('pointerdown',event=>{
    const button=event.target.closest('[data-edit]');
    if(event.pointerType!=='touch')lastTouch=null;
    if(event.pointerType==='touch'&&button){
      touchStart={button,id:event.pointerId,x:event.clientX,y:event.clientY};
    }
  });
  edits.addEventListener('pointercancel',()=>{touchStart=null});
  edits.addEventListener('pointerup',event=>{
    const start=touchStart;
    touchStart=null;
    if(!start||start.id!==event.pointerId||Math.hypot(event.clientX-start.x,event.clientY-start.y)>10)return;
    if(!start.button.contains(document.elementFromPoint(event.clientX,event.clientY)))return;
    // Some touch browsers withhold a compatibility click just after a tray drag.
    lastTouch={button:start.button,time:event.timeStamp};
    edit(start.button.dataset.edit);
  });
  edits.addEventListener('click',event=>{
    const button=event.target.closest('[data-edit]');
    if(!button)return;
    if(event.detail&&button===lastTouch?.button&&event.timeStamp-lastTouch.time<800)return;
    edit(button.dataset.edit);
  });
}
const trayLabels={all:'全部',photos:'照片',prints:'纸品',films:'胶片',tapes:'胶带','tickets & receipts':'票根',envelopes:'信封',stickers:'贴纸',fabric:'布样',note:'写便笺','+ add':'加照片',undo:'撤销',reset:'复原'};
function buildTray(){
  const available=new Set([...sources.values()].map(item=>item.category));
  const categories=['all',...Object.keys(trayLabels).filter(key=>available.has(key))];
  const bar=$('#categories');bar.replaceChildren();
  for(const label of [...categories,'note','+ add','undo','reset']){
    const b=document.createElement('button');b.textContent=trayLabels[label];b.dataset.tray=label;
    if(categories.includes(label)){b.setAttribute('aria-pressed',String(label===category));b.onclick=()=>{category=label;buildTray()}}
    else if(label==='note'){b.className='add start-tools';b.onclick=()=>noteEditor.open(chapters[spread].day)}
    else if(label==='+ add'){b.className='add';b.onclick=()=>$('#upload').click()}
    else b.onclick=label==='undo'?undo:reset;
    bar.append(b);
  }
  const strip=$('#scraps');strip.replaceChildren();
  const items=[...sources.values()].filter(s=>s.category!=='crumbs'&&(category==='all'||category===s.category)).sort((a,b)=>(b.time||0)-(a.time||0));
  for(const s of items){
    const b=document.createElement('button'),img=new Image();b.setAttribute('aria-label','贴上 '+(s.label||s.name));b.title=s.label||s.name;b.dataset.name=s.name;
    img.src=s.thumb;img.alt='';img.draggable=false;b.append(img);strip.append(b);
    b.onclick=e=>{if(!e.detail)place(s.name,null)};
    b.onpointerdown=e=>startTrayDrag(e,s);
  }
  refresh();
}
function startTrayDrag(e,source){
  if(e.button!==0||gesture)return;
  const button=e.currentTarget,sx=e.clientX,sy=e.clientY;
  button.setPointerCapture(e.pointerId);
  let moved=false,scrolling=false,ghost=null;
  function move(ev){
    const dx=ev.clientX-sx,dy=ev.clientY-sy;
    if(!moved&&Math.hypot(dx,dy)>5){
      if(ev.pointerType==='touch'&&Math.abs(dx)>Math.abs(dy)*1.15){scrolling=true;return}
      if(scrolling)return;
      moved=true;ghost=new Image();ghost.src=source.thumb;ghost.className='ghost';ghost.alt='';document.body.append(ghost);
    }
    if(ghost){ghost.style.left=ev.clientX+'px';ghost.style.top=ev.clientY+'px'}
  }
  function end(ev){
    button.removeEventListener('pointermove',move);button.removeEventListener('pointerup',end);button.removeEventListener('pointercancel',end);
    ghost?.remove();
    if(ev.type==='pointercancel'||scrolling)return;
    if(!moved)place(source.name,null);
    else if(document.elementFromPoint(ev.clientX,ev.clientY)===canvas){const p=landAt(ev.clientX,ev.clientY);if(p)place(source.name,p)}
  }
  button.addEventListener('pointermove',move);button.addEventListener('pointerup',end);button.addEventListener('pointercancel',end);
}
async function upload(){
  const files=[...$('#upload').files];$('#upload').value='';
  for(const blob of files){
    let cut;try{cut=await photoCut(blob)}catch{announce('这份文件无法读成图片');continue}
    const time=Date.now(),name='photo-'+crypto.randomUUID(),label=blob.name.replace(/\.[^.]+$/,'');
    let stored=true;
    try{await storePhoto(name,label,blob,time)}catch{stored=false}
    register(name,{category:'photos',label,size:.54,own:true,time},cut);
    category='all';buildTray();place(name,null);
    if(!stored)announce('这张照片仅保留在本次浏览中');
  }
}

function start(e){
  if(!scene||gesture||e.button!==0)return;
  canvas.style.cursor='';
  const x=e.clientX,y=e.clientY;
  canvas.setPointerCapture(e.pointerId);canvas.focus({preventScroll:true});
  const g={id:e.pointerId,x,y,lastX:x,lastY:y,time:e.timeStamp,vx:0,moved:false,kind:'empty'};
  gesture=g;
  const tab=scene.pickTab(x,y);
  if(fanned||mode==='orbit'){g.kind='orbit';g.tab=tab;g.yaw=val('yaw');g.pitch=val('pitch');return}
  if(tab!==null){g.kind='tab';g.tab=tab;return}
  if(mode==='stick'){
    const hit=pickScrap(x,y);
    if(hit){selected=hit.row.id;g.kind='scrap';g.dx=hit.row.x-hit.point.x;g.dy=hit.row.y-hit.point.y;g.before=structuredClone(faces)}
    else{selected=null;g.kind='pan';g.px=val('panX');g.py=val('panY')}
    refresh();return;
  }
  if(opened){const hit=pickScrap(x,y);if(hit&&memoryReader.canRead(hit.row.name))g.memory=hit.row.name}
  const point=scene.onPlane(x,y,opened?.033:.079);
  if(!point || Math.abs(point.y)>.723||point.x>(opened?1.12:1.11)||point.x<(opened?-1.12:-.105))return;
  g.kind=scene.mobile?'swipe':'turn';
  g.direction=opened&&point.x<0?-1:1;g.wasOpen=opened;g.startSpread=spread;g.startSide=mobileSide;
  g.sheet=!opened?0:g.direction===1?spread+1:spread;
  if(g.sheet===backSheet&&!scene.mobile){g.kind='empty';return}
  g.p0=g.sheet<backSheet?sheets[g.sheet].value:0;g.grab=clamp(Math.abs(point.x),.035,1.10);g.py=point.y;g.sign=g.direction;
}
function grabbedX(g,p){
  const i=g.sheet,s=g.grab,y=g.py;let x=hingeX(i,p),z=heightAtHinge(i,p);
  if(!i){x=s*Math.cos(Math.PI*p);z+=s*Math.sin(Math.PI*p)}
  else for(let j=0;j<36;j++){const a=leafAngle(p,(j+.5)*s/36);x+=Math.cos(a)*s/36;z+=Math.sin(a)*s/36}
  if(i===0)x+=.5*(p-valCover());
  return scene.project(new T.Vector3(x,y,z)).x-(i===0?scene.closedOffset*(p-valCover()):0);
}
const valCover=()=>sheets[0].value;
function solveGrab(g,x){
  let guess=clamp(g.p0+(g.x-x)/(2*scene.pixels*g.grab));
  if(g.grab<.18)return clamp(g.p0+(g.x-x)/(scene.pixels*.64));
  let best=Infinity,bestP=guess;
  for(let j=0;j<=48;j++){const p=j/48,d=Math.abs(grabbedX(g,p)-x)+Math.abs(p-guess)*.6;if(d<best){best=d;bestP=p}}
  for(let j=-6;j<=6;j++){const p=clamp(bestP+j/288),d=Math.abs(grabbedX(g,p)-x);if(d<best){best=d;guess=p}}
  return Math.abs(grabbedX(g,guess)-x)<=best+1?guess:bestP;
}
function swipePreview(g,dx){
  const dir=dx<0?1:-1,f=clamp(Math.abs(dx)/(.82*scene.width));
  g.sign=dir;g.f=f;
  if(!g.wasOpen){sheets[0].target=dir===1?f:0;return}
  const idx=g.startSpread*2+(g.startSide===1?1:0),next=idx+dir;
  if(next<0){sheets[0].target=1-f;return}
  if(next>=faceOrder.length)return;
  const ns=next%2?1:-1,nsp=Math.floor(next/2);
  springs.side.target=g.startSide+(ns-g.startSide)*f;
  if(nsp!==g.startSpread){const i=Math.max(nsp,g.startSpread);sheets[i].target=dir===1?f:1-f;sheets[i].speed=28}
}
function move(e){
  const g=gesture;
  if(!g){
    if(e.pointerType==='mouse'&&opened&&!fanned&&mode==='turn'){
      const hit=pickScrap(e.clientX,e.clientY);
      canvas.style.cursor=hit&&memoryReader.canRead(hit.row.name)?'zoom-in':'';
    }
    return;
  }
  if(g.id!==e.pointerId)return;
  const x=e.clientX,y=e.clientY,dx=x-g.x,dy=y-g.y,dt=e.timeStamp-g.time;
  if(!g.moved&&Math.hypot(dx,dy)<4)return;
  if(dt>0&&x!==g.lastX)g.vx=(x-g.lastX)/dt;
  g.time=e.timeStamp;g.lastX=x;g.lastY=y;g.moved=true;
  if(g.kind==='orbit'){
    springs.yaw.speed=springs.pitch.speed=26;springs.yaw.target=clamp(g.yaw-dx*.006,-1.35,1.35);springs.pitch.target=clamp(g.pitch+dy*.006,-1.2,1.2);
  }else if(g.kind==='pan'){
    springs.panX.target=clamp(g.px+dx/scene.pixels,-1.1,1.1);springs.panY.target=clamp(g.py-dy/scene.pixels,-.8,.8);
  }else if(g.kind==='turn'){
    sheets[g.sheet].speed=28;sheets[g.sheet].target=solveGrab(g,x);g.preview=sheets[g.sheet].target;
  }else if(g.kind==='swipe'){
    if(!swiped){swiped=true;refresh()}swipePreview(g,dx);
  }else if(g.kind==='scrap'){
    const entry=selectedEntry(),p=scene.onPlane(x,y,.037);if(!entry||!p)return;
    const xx=clamp(p.x+g.dx,-1.13,1.13),yy=clamp(p.y+g.dy,-.72,.72),next=spread*2+(xx>=0?1:0);
    entry.row.x=xx;entry.row.y=yy;
    if(next!==entry.face){faces[entry.face].splice(entry.index,1);faces[next].push(entry.row)}
    updateFaces(entry.face,next);
  }
  invalidate();
}
function finish(e){
  const g=gesture;if(!g||g.id!==e.pointerId)return;gesture=null;
  canvas.style.cursor='';
  const canceled=e.type==='pointercancel';
  if(canvas.hasPointerCapture(e.pointerId))canvas.releasePointerCapture(e.pointerId);
  const flick=e.timeStamp-g.time<130?g.vx:0;
  if(g.memory&&!g.moved&&!canceled){memoryReader.open(sources.get(g.memory));return}
  if((g.kind==='tab'||g.kind==='orbit'&&g.tab!==null)&&!g.moved&&!canceled){
    if(fanned){stopFan();centerView()}goTo(g.tab,true,1);return;
  }
  if(g.kind==='scrap'&&g.moved){
    if(canceled){faces=g.before;updateFaces(...faces.keys())}
    else{history.push(g.before);if(history.length>60)history.shift();commit()}
  }
  if(g.kind==='turn'){
    let p=g.p0;
    if(!canceled){if(!g.moved&&!g.wasOpen)p=1;else if(g.moved)p=Math.abs(flick)>.7?(flick<0?1:0):(g.preview>.5?1:0)}
    sheets[g.sheet].speed=13;
    if(!g.moved&&g.wasOpen)return;
    if(g.sheet===0)goTo(0,p>=.5,-1);else goTo(p>=.5?g.sheet:g.sheet-1,true,mobileSide);
  }
  if(g.kind==='swipe'){
    if(!g.moved&&!g.wasOpen&&!canceled){goTo(0,true,-1);return}
    const valid=!canceled&&g.moved&&(g.f>.5||Math.abs(flick)>.45);
    if(valid){step(Math.abs(flick)>.45?(flick<0?1:-1):g.sign)}
    goTo(spread,opened,mobileSide);
  }
  if(g.kind==='orbit')springs.yaw.speed=springs.pitch.speed=11;
  invalidate();
}
function keys(e){
  if(e.target.matches('input,textarea')||$('#note-dialog').open||memoryReader?.isOpen()||!scene)return;
  if(e.key==='Escape')closeMenus(true);
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'&&mode==='stick'){e.preventDefault();undo();return}
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();step(e.key==='ArrowRight'?1:-1)}
  if(e.key==='Escape'){selected=null;refresh()}
  if(e.key==='Delete'&&selected){e.preventDefault();edit('remove')}
}
function closeMenus(restoreFocus=false){
  for(const [panelId,triggerId] of [['#contents','#contents-button'],['#lucky-draw','#lucky-button'],['#view-options','#view-menu']]){
    const panel=$(panelId),trigger=$(triggerId);
    if(restoreFocus&&!panel.hidden&&panel.contains(document.activeElement))trigger.focus();
    if(panelId==='#lucky-draw'&&!panel.hidden)luckyDraw?.pause();
    panel.hidden=true;trigger.setAttribute('aria-expanded','false');
  }
}
function toggleMenu(panelId,triggerId){
  const show=$(panelId).hidden;
  closeMenus();$(panelId).hidden=!show;$(triggerId).setAttribute('aria-expanded',String(show));
  if(show&&panelId==='#lucky-draw')luckyDraw?.reveal();
}
function openChapter(index){
  closeMenus();
  if(mode!=='turn')setMode('turn');
  stopFan();centerView();goTo(index,true,-1);
}
function spreadMemories(){
  if(!faces||!memoryReader)return [];
  const names=new Set([...faces[spread*2],...faces[spread*2+1]].map(r=>r.name).filter(n=>memoryReader.canRead(n)));
  return [...names].map(name=>sources.get(name));
}
function featuredMemory(){
  if(!opened||!faces||!memoryReader)return null;
  const page=spread*2;
  const first=scene?.mobile&&mobileSide===1?page+1:page;
  const other=first===page?page+1:page;
  const rows=scene?.mobile?faces[first]:[...faces[first],...faces[other]];
  const name=rows.find(r=>r.name==='Letter to next December')?.name||rows.find(r=>memoryReader.canRead(r.name))?.name;
  return sources.get(name);
}
function setupDesk(){
  drawMarks();
  const edgeDates=document.createElement('nav');
  edgeDates.id='edge-dates';edgeDates.setAttribute('aria-label','右侧标签');
  document.body.append(edgeDates);
  for(const [i,ch] of chapters.entries()){
    const date=document.createElement('button');date.type='button';date.dataset.chapter=i;date.textContent=chapterLabel(i);
    date.setAttribute('aria-label','标签 '+chapterLabel(i)+'，'+ch.title);date.title=ch.title;date.onclick=()=>openChapter(i);
    (i<=8?$('#dates'):edgeDates).append(date);
    const entry=date.cloneNode(false),time=document.createElement('time'),name=document.createElement('span');
    time.textContent=chapterLabel(i);name.textContent=ch.title;entry.append(time,name);entry.onclick=()=>{openChapter(i);$('#contents-button').focus({preventScroll:true})};
    $('#chapter-list').append(entry);
  }
  $('#open-book').onclick=()=>openChapter(0);
  $('#inspect').onclick=()=>{const source=featuredMemory();if(source)memoryReader.open(source)};
  $('#contents-button').onclick=()=>toggleMenu('#contents','#contents-button');
  $('#lucky-button').onclick=()=>toggleMenu('#lucky-draw','#lucky-button');
  luckyDraw=createLuckyDraw({onOpen:index=>openChapter(cardChapter(index)),onAnnounce:announce});
  $('#view-menu').onclick=()=>toggleMenu('#view-options','#view-menu');
  for(const button of document.querySelectorAll('[data-dismiss]'))button.onclick=()=>closeMenus(true);
  $('#view-options').onclick=e=>{const button=e.target.closest('[data-action]');if(!button)return;action(button.dataset.action);
    if(['front','close'].includes(button.dataset.action))closeMenus(true)};
  $('#lights').onclick=()=>{
    const lit=!springs.light.target;springs.light.target=Number(lit);
    if(lit&&scene&&motionOn())scene.flecks.lift(opened?.25:.58,.29,false);
    $('#lights').setAttribute('aria-pressed',String(lit));$('#lights').setAttribute('aria-label',lit?'暖灯已点亮，切换到夜间模式':'夜间模式，点亮暖灯');$('#lights').title=lit?'暖灯 · 点击切换夜间模式':'夜间模式 · 点击点亮暖灯';kitchen.classList.toggle('lit',lit);invalidate();
  };
  document.addEventListener('pointerdown',e=>{
    if(!e.target.closest('.popover,#view-menu,#contents-button,#lucky-button'))closeMenus();
  },true);
}
async function boot(){
  setupDesk();memoryReader=createMemoryReader(motionOn,invalidate,spreadMemories);motionUI();
  const art=await loadArt();try{await loadPhotos()}catch{/* The book can still be edited for this visit. */}
  noteEditor=createNoteEditor({register,canvas:paperCanvas,onPlace:name=>{category='all';buildTray();place(name,null)},onError:announce});
  noteEditor.restore();
  faces=readLayout();scene=new KitchenScene(canvas,art,faces);buildTray();
  scene.warm();invalidate();status.hidden=true;kitchen.classList.add('ready');
  $('#modes').onclick=e=>{const b=e.target.closest('[data-action]');if(b)action(b.dataset.action)};
  bindEditControls();
  $('#upload').onchange=upload;canvas.onpointerdown=start;canvas.onpointermove=move;canvas.onpointerup=canvas.onpointercancel=finish;
  window.addEventListener('keydown',keys);window.addEventListener('resize',()=>{scene.resize();refresh()});
  window.addEventListener('keydown',()=>kitchen.classList.add('keyboard'),true);
  window.addEventListener('pointerdown',()=>kitchen.classList.remove('keyboard'),true);
  reduced.addEventListener('change',()=>{motionUI();invalidate()});
  $('#note-dialog').addEventListener('toggle',invalidate);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){cancelAnimationFrame(frame);frame=0;lastTime=0;scene.magic.live.sync(new Set())}
    else invalidate();
    memoryReader.syncMotion();
  });
  window.addEventListener('pointerdown',()=>scene.magic.live.retry(),{passive:true});
}
boot().catch(error=>{console.error(error);status.textContent='书页未能展开，请开启浏览器的图形加速后重新载入。';status.hidden=false});


