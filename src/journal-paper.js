const ink = '#293e35', red = '#963e42', gold = '#bd9860', navy = '#354954';
const serif = (size, italic = false) => (italic ? 'italic ' : '') + '500 ' + size + 'px Cormorant, Georgia, serif';
const display = size => '700 ' + size + 'px "EB Garamond", Georgia, serif';
const hand = size => size + 'px DecemberHand, cursive';
const mono = size => size + 'px "Courier New", monospace';
export const fonts = { serif, display, hand, mono };

function random(seed) {
  let n = seed | 0;
  return () => ((n = Math.imul(1664525, n) + 1013904223 | 0) >>> 0) / 4294967296;
}
export function write(g, str, x, y, font, color = ink, align = 'left') {
  g.fillStyle = color; g.font = font; g.textAlign = align; g.fillText(str, x, y);
}
export function rule(g, x1, y1, x2, y2, color, width = 1) {
  g.strokeStyle = color; g.lineWidth = width; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
}
export function ellipse(g, x, y, rx, ry, color) {
  g.fillStyle = color; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fill();
}
export function star(g, x, y, r, color, rotation = -.5 * Math.PI) {
  g.fillStyle = color; g.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = rotation + i * Math.PI / 5, d = i % 2 ? r * .41 : r;
    g.lineTo(x + d * Math.cos(a), y + d * Math.sin(a));
  }
  g.closePath(); g.fill();
}
function border(g, x, y, w, h, col, size = 1) {
  g.lineWidth = size; g.strokeStyle = col; g.strokeRect(x, y, w, h);
}
function rndPaper(g,w,h,base,seed=1,torn=2) {
  const r = random(seed), pad = Math.max(2,torn);
  const p = new Path2D(); p.moveTo(pad,pad);
  for (let x = 0; x <= w; x += 5) p.lineTo(Math.min(w-pad,x+pad), pad + r() * torn);
  for (let y = 0; y <= h; y += 5) p.lineTo(w-pad-r()*torn, Math.min(h-pad,y+pad));
  for (let x = w; x >= 0; x -= 5) p.lineTo(Math.max(pad,x-pad),h-pad-r()*torn);
  for (let y = h; y >= 0; y -= 5) p.lineTo(pad+r()*torn,Math.max(pad,y-pad));
  p.closePath();g.clip(p);g.fillStyle=base;g.fillRect(0,0,w,h);
  const edge=g.createLinearGradient(0,0,w*.95,h);
  edge.addColorStop(0,'#fff4ce38');edge.addColorStop(.25,'#fff6e100');edge.addColorStop(.74,'#8a6c3b08');edge.addColorStop(1,'#854d2527');
  g.fillStyle=edge;g.fillRect(0,0,w,h);
}
function printTexture(g,w,h,tile) {
  g.save();g.globalCompositeOperation='multiply';g.globalAlpha=.46;
  g.fillStyle=g.createPattern(tile,'repeat');g.fillRect(0,0,w,h);g.restore();
}
export function pine(g,x,y,w,h,col) {
  g.fillStyle=col;g.beginPath();g.moveTo(x,y-h);
  for(const [xx,yy] of [[.22,-.63],[.12,-.65],[.36,-.40],[.21,-.43],[.50,-.12],[.05,-.17],[.045,0],[-.045,0],[-.05,-.17],[-.50,-.12],[-.21,-.44],[-.35,-.40],[-.12,-.65],[-.22,-.63]])g.lineTo(x+w*xx,y+h*yy);
  g.closePath();g.fill();
}
export function sprig(g,x,y,size,color) {
  g.save();g.translate(x,y);g.scale(size,size);g.lineCap='round';
  rule(g,-1,22,3,-23,color,1.5);
  for(let i=0;i<8;i++){
    const v=13-i*4, len=12-i*.8;
    rule(g,1,v,1-len,v-7,color,1.2);
    rule(g,1,v+2,1+len,v-7,color,1.2);
  }g.restore();
}
function fold(g,x,w,h) {
  const grad=g.createLinearGradient(x-w,0,x+w,0);
  grad.addColorStop(0,'#4b3a2800');grad.addColorStop(.49,'#705e4021');
  grad.addColorStop(.51,'#fffdef98');grad.addColorStop(1,'#fffdef00');
  g.fillStyle=grad;g.fillRect(x-w,0,2*w,h);
}
function snowflake(g,x,y,r,color) {
  g.save();g.translate(x,y);g.lineCap='round';
  for(let i=0;i<6;i++) {
    g.rotate(Math.PI/3);rule(g,0,0,0,-r,color,1.4);
    for(const q of [.47,.72]){rule(g,0,-r*q,-r*.18,-r*(q+.15),color,1);rule(g,0,-r*q,r*.18,-r*(q+.15),color,1)}
  }g.restore();
}
function paperTape(g,w,h,key) {
  const palette={check:['#e9d6b6','#a7414a'],pine:['#c1cbb0','#334f41'],star:['#d8b78b','#694d35'],rose:['#dfb4ad','#fcf0dd'],mask:['#ece1b4','#bfac73']};
  const [base,col]=palette[key];rndPaper(g,w,h,base,25,3);const r=random(354);
  if(key==='check'||key==='pine'){
    const step=key==='check'?29:42;g.globalAlpha=.65;g.fillStyle=col;
    for(let x=-10;x<w;x+=step){g.fillRect(x,0,step*.32,h);g.fillRect(x+step*.46,0,1.4,h)}
    for(let y=-7;y<h;y+=step){g.fillRect(0,y,w,step*.27);g.fillRect(0,y+step*.49,w,1.3)}
    g.globalAlpha=1;
  } else if(key==='mask'){
    for(let i=0;i<140;i++){g.strokeStyle='#947a4e30';g.beginPath();const x=r()*w,y=r()*h;g.moveTo(x,y);g.lineTo(x+3+r()*7,y+r()*2-1);g.stroke()}
  } else for(let x=10;x<w;x+=30){
    const y=x%60<30?h*.35:h*.68;
    if(key==='star')star(g,x,y,6+r()*4,col);else snowflake(g,x,y,8,col);
  }
  for(let y=5;y<h;y+=4)rule(g,0,y,w,y,'#fff6de33',.7);
}
function tartan(g,w,h) {
  rndPaper(g,w,h,'#6f3039',7,4);
  for(const [col,step,thick,off] of [['#233d3599',82,30,12],['#131d236f',82,10,2],['#c7a673b0',82,2,53],['#edd8a479',82,2,56]]){
    g.fillStyle=col;for(let x=off-82;x<w;x+=step)g.fillRect(x,0,thick,h);
    for(let y=off-82;y<h;y+=step)g.fillRect(0,y,w,thick);
  }
  for(let y=0;y<h;y+=3)rule(g,0,y,w,y,'#e7d8be34',.7);
  for(let x=0;x<w;x+=3)rule(g,x,0,x,h,'#160d122c',.8);
  g.setLineDash([6,5]);border(g,10,10,w-20,h-20,'#e0c5a580',2);g.setLineDash([]);
}
function laceTrim(g,w,h){
  const thread='#fff3d9',shade='#c0ad8d',light='#fffbed',pitch=36,edge=h*.48;
  g.fillStyle=thread;g.fillRect(2,3,w-4,edge);
  for(let x=3;x<w;x+=pitch){
    ellipse(g,x+pitch/2,edge,pitch*.56,h*.45,thread);
  }
  g.globalCompositeOperation='destination-out';
  for(let x=3;x<w;x+=pitch){
    const cx=x+pitch/2,cy=h*.53;
    for(let j=0;j<5;j++){
      const a=(j/5)*2*Math.PI;
      g.save();g.translate(cx+7*Math.cos(a),cy+7*Math.sin(a));g.rotate(a);ellipse(g,0,0,3.1,1.9,'black');g.restore();
    }
    for(let k=0;k<4;k++)ellipse(g,x+4+k*8,11,1.8,3,'black');
    ellipse(g,cx,cy,2.6,2.6,'black');
  }
  g.globalCompositeOperation='source-atop';
  for(let y=3;y<h;y+=3)rule(g,0,y,w,y,'#b9a07e23',.6);
  for(let x=3;x<w;x+=pitch){
    g.save();g.translate(x+pitch/2,edge);g.strokeStyle=shade;g.lineWidth=1.4;g.beginPath();g.ellipse(0,0,pitch*.49,h*.39,0,0,Math.PI);g.stroke();
    g.strokeStyle=light;g.lineWidth=1.6;g.beginPath();g.ellipse(0,-1,pitch*.44,h*.35,0,0,Math.PI);g.stroke();g.restore();
  }
  rule(g,0,19,w,19,shade,1);rule(g,0,21,w,21,light,2);g.globalCompositeOperation='source-over';
}
function stripePaper(g,w,h){
  rndPaper(g,w,h,'#caa67d',19,5);
  for(let x=-h;x<w;x+=45){rule(g,x,0,x+h,h,'#8e3e3c',10);rule(g,x-7,0,x+h-7,h,'#ab5750',2)}
  fold(g,w*.38,10,h);
}
function packingList(g,w,h){
  rndPaper(g,w,h,'#ece5cf',5,4);g.fillStyle='#4e6955';g.fillRect(0,0,w,58);
  write(g,'ORNAMENT BOX   /   ATTIC',w/2,39,mono(20),'#f5efd5','center');
  write(g,'What came out',34,142,serif(65,true),ink);rule(g,35,156,w-33,156,'#58715e',2);
  ['paper stars','the pink bauble','one long red ribbon','the tiny brass bells'].forEach((s,i)=>{
    const y=214+i*55;border(g,43,y-18,17,17,'#60705e',2);
    rule(g,45,y-9,50,y-2,red,2.5);rule(g,50,y-2,66,y-22,red,2.5);
    write(g,s,82,y,hand(39),ink);rule(g,38,y+12,w-35,y+12,'#82917b49');
  });
  write(g,'box no. 3',w-32,h-30,hand(32),red,'right');fold(g,w*.57,10,h);
}
function marketStub(g,w,h){
  rndPaper(g,w,h,'#cbd3b4',4,1.3);const c='#304b40';
  border(g,13,13,w-26,h-26,c,2);border(g,19,19,w-38,h-38,c,.7);
  rule(g,w*.72,17,w*.72,h-17,c,1);g.save();g.setLineDash([5,5]);rule(g,w*.705,1,w*.705,h-1,c,.8);g.restore();
  write(g,'NORTH STREET',w*.37,44,mono(21),c,'center');
  write(g,'Tree Market',w*.37,105,display(65),c,'center');
  write(g,'CUT FIR  ·  ADMIT ONE',w*.37,139,mono(16),c,'center');
  write(g,'08',w*.85,102,display(67),red,'center');write(g,'DEC',w*.85,133,mono(20),red,'center');
  g.globalCompositeOperation='destination-out';for(const x of [0,w])ellipse(g,x,h/2,8,8,'black');g.globalCompositeOperation='source-over';
}
function receipt(g,w,h){
  rndPaper(g,w,h,'#f2ead5',55,5);
  pine(g,w/2,74,50,50,ink);
  write(g,'MOSS LANE',w/2,117,display(40),ink,'center');write(g,'TREE YARD',w/2,145,mono(17),ink,'center');
  rule(g,19,166,w-19,166,ink,1.5);write(g,'8 DEC   ·   STALL 6',w/2,193,mono(17),ink,'center');
  for(const [i,s] of ['NORDMANN FIR','4 ft       24.00','NETTING     0.00','TWINE       0.00'].entries())write(g,s,23,240+i*33,mono(i===0?20:18),ink);
  g.setLineDash([5,4]);rule(g,21,367,w-21,367,ink);g.setLineDash([]);
  write(g,'PAID',w*.5,439,display(61),red,'center');
  border(g,w*.21,386,w*.58,64,'#9b4b4577',2);
  write(g,'keep it watered!',w/2,497,hand(32),ink,'center');
  fold(g,w*.70,12,h);
}
function ticket(g,w,h){
  rndPaper(g,w,h,'#bc6a66',12,2);
  const c='#f9e6c8';border(g,10,10,w-20,h-20,c,1.4);
  write(g,'TOWN TRAM',21,36,mono(17),c);
  write(g,'Return ticket',21,86,serif(47,true),c);
  write(g,'NORTH ST. → HOME',21,h-20,mono(15),c);
  g.setLineDash([4,4]);rule(g,w*.73,4,w*.73,h-4,c,1);g.setLineDash([]);
  write(g,'2',w*.86,83,display(70),c,'center');write(g,'RIDERS',w*.86,h-20,mono(12),c,'center');
  g.globalCompositeOperation='destination-out';for(const y of [0,h])ellipse(g,w*.73,y,7,7,'#000');g.globalCompositeOperation='source-over';
}
function postage(g,w,h,theme){
  const colors={robin:['#9c4547','#f2dfbd'],tree:['#315849','#eadab5'],star:['#455b74','#f1dec4']};
  const [c,p]=colors[theme];g.fillStyle=p;g.fillRect(2,2,w-4,h-4);g.fillStyle=c;g.fillRect(14,14,w-28,h-28);
  border(g,22,22,w-44,h-44,p,1.5);g.save();g.beginPath();g.rect(24,26,w-48,h-66);g.clip();
  const r=random(2);for(let i=0;i<190;i++)ellipse(g,26+r()*(w-52),26+r()*(h-68),.8,.8,p);
  if(theme==='robin'){
    rule(g,w*.2,h*.66,w*.86,h*.53,p,3);
    ellipse(g,w*.49,h*.47,w*.17,h*.12,p);ellipse(g,w*.59,h*.39,w*.10,w*.10,p);
    g.fillStyle=p;g.beginPath();g.moveTo(w*.38,h*.44);g.lineTo(w*.20,h*.39);g.lineTo(w*.35,h*.53);g.fill();
    g.beginPath();g.moveTo(w*.65,h*.375);g.lineTo(w*.76,h*.39);g.lineTo(w*.66,h*.41);g.fill();
    ellipse(g,w*.614,h*.366,2.8,2.8,c);
    for(let i=0;i<5;i++)rule(g,w*.40,h*(.46+i*.012),w*.52,h*(.49+i*.009),c,1);
  }else if(theme==='tree'){
    pine(g,w*.48,h*.69,w*.5,h*.50,p);
    for(let i=0;i<8;i++)rule(g,w*.43,h*(.3+i*.04),w*.52,h*(.31+i*.04),c,1.3);
  }else{star(g,w*.5,h*.46,w*.235,p);for(let i=0;i<20;i++){const a=i*Math.PI/10;rule(g,w*.5+Math.cos(a)*w*.27,h*.46+Math.sin(a)*w*.27,w*.5+Math.cos(a)*w*.35,h*.46+Math.sin(a)*w*.35,p,1)}}
  g.restore();
  write(g,theme==='robin'?'WINTER POST':theme==='tree'?'FOREST POST':'NOËL POST',w/2,h-31,mono(15),p,'center');
  write(g,'25',w-28,47,display(24),p,'right');
  g.globalCompositeOperation='destination-out';
  for(let x=5;x<w;x+=17){ellipse(g,x,1,5,5,'black');ellipse(g,x,h-1,5,5,'black')}
  for(let y=7;y<h;y+=17){ellipse(g,1,y,5,5,'black');ellipse(g,w-1,y,5,5,'black')}
  g.globalCompositeOperation='source-over';
}
function giftTag(g,w,h,small){
  const c=small?'#b95859':'#dab68a';g.fillStyle=c;g.beginPath();g.moveTo(3,h*.21);g.lineTo(w*.12,4);g.lineTo(w-4,4);g.lineTo(w-4,h-4);g.lineTo(w*.12,h-4);g.lineTo(3,h*.77);g.closePath();g.fill();g.clip();
  const col=small?'#f3dfc2':'#643c31';ellipse(g,w*.085,h*.5,12,12,small?'#cfaa78':'#aa8559');
  g.globalCompositeOperation='destination-out';ellipse(g,w*.085,h*.5,6.5,6.5,'#000');g.globalCompositeOperation='source-over';
  write(g,small?'TIED BY HAND':'FOR',w*.20,h*.31,mono(17),col);
  write(g,small?'with love':'Nell',w*.19,h*.77,hand(small?54:69),col);
  if(!small)sprig(g,w*.84,h*.52,1.4,col);
}
function envelope(g,w,h,green){
  const base=green?'#6e8371':'#d4ae81',shadow=green?'#405c50':'#956e4d';
  rndPaper(g,w,h,base,21,2);g.fillStyle=green?'#84967e':'#dfbc8e';
  g.beginPath();g.moveTo(3,3);g.lineTo(w-3,3);g.lineTo(w*.515,h*.59);g.quadraticCurveTo(w*.50,h*.62,w*.485,h*.59);g.closePath();g.fill();
  rule(g,3,4,w*.50,h*.61,shadow,2);rule(g,w*.50,h*.61,w-3,4,shadow,2);
  rule(g,3,2,w*.50,h*.60,'#fff0c255',1.4);rule(g,w*.50,h*.60,w-3,2,'#fff0c255',1.4);
  rule(g,1,h-2,w*.34,h*.43,shadow,1);rule(g,w-2,h-2,w*.66,h*.43,shadow,1);
  if(green){
    const x=w*.5,y=h*.58,r=w*.077,rr=random(31);
    const wax=g.createRadialGradient(x-r*.45,y-r*.58,2,x,y,r*1.07);
    wax.addColorStop(0,'#d27b6e');wax.addColorStop(.26,'#b85c56');wax.addColorStop(.61,'#9a3e41');
    wax.addColorStop(.78,'#9f4647');wax.addColorStop(.89,'#b85b50');wax.addColorStop(1,'#772c32');
    g.save();g.shadowColor='#34271982';g.shadowBlur=4;g.shadowOffsetX=2;g.shadowOffsetY=3;g.fillStyle=wax;g.beginPath();
    for(let i=0;i<50;i++){const a=i*Math.PI/25,d=r*(.86+rr()*.15);g.lineTo(x+Math.cos(a)*d,y+Math.sin(a)*d)}g.closePath();g.fill();
    g.restore();g.strokeStyle='#7e3437';g.lineWidth=3;g.beginPath();g.ellipse(x,y,r*.76,r*.71,-.12,0,Math.PI*2);g.stroke();
    g.strokeStyle='#e1987d';g.lineWidth=1.3;g.beginPath();g.ellipse(x-1,y-1,r*.78,r*.72,-.12,Math.PI*.92,Math.PI*1.68);g.stroke();
    star(g,x+1,y+1,r*.54,'#7c343b');star(g,x-1,y-1,r*.49,'#c66d5e');
  }else{
    const x=w*.66;
    for(const dx of [-3,2]){rule(g,x+dx,-2,x+dx,h+2,'#815b3d',3);rule(g,x+dx-1,-2,x+dx-1,h+2,'#faf0c8',1.5)}
    rule(g,0,h*.55,w,h*.55+1,'#f0dfb5',3);g.strokeStyle='#f2e1b6';g.lineWidth=3;
    g.beginPath();g.moveTo(x,h*.55);g.bezierCurveTo(x-54,h*.42,x-49,h*.76,x,h*.55);g.bezierCurveTo(x+48,h*.30,x+58,h*.62,x,h*.55);g.stroke();
    rule(g,x+1,h*.55,x+39,h*.72,'#98754e',2.8);rule(g,x+1,h*.55-1,x+39,h*.72-1,'#efdfb3',1.5);
    rule(g,x,h*.55,x-22,h*.70,'#a37b4f',2.7);rule(g,x,h*.55-1,x-22,h*.70-1,'#efdfb3',1.4);
    for(let k=5;k<h;k+=7)rule(g,x-3,k,x+2,k+2,'#a27e575c',1.4);
  }
}
function foldingGuide(g,w,h){
  rndPaper(g,w,h,'#ede1cc',32,3);write(g,'A tidy corner',w/2,66,serif(54,true),red,'center');
  rule(g,24,86,w-24,86,'#945c55',1);
  const col='#53685d';
  for(let i=0;i<3;i++){const x=30+i*(w-38)/3,y=118,b=(w-85)/3;
    border(g,x,y,b,b*.72,col,2);rule(g,x,y+b*.72,x+b*.52,y+b*.31,col,1.4);
    rule(g,x+b,y+b*.72,x+b*.52,y+b*.31,col,1.4);
    if(i>0){g.setLineDash([4,3]);rule(g,x+2,y+b*.31,x+b-2,y+b*.31,col);g.setLineDash([])}
    if(i===2){g.fillStyle='#b49c76';g.fillRect(x+b*.3,y+b*.25,b*.42,b*.12)}
    write(g,['crease','fold','tape'][i],x+b*.5,y+b*.72+34,hand(29),col,'center');
  }
}
function menu(g,w,h){
  rndPaper(g,w,h,'#f2e3c5',14,2);
  border(g,12,12,w-24,h-24,red,2);border(g,18,18,w-36,h-36,red,.8);
  sprig(g,w*.5,48,.7,red);write(g,'Christmas Eve',w/2,106,serif(49,true),red,'center');
  write(g,'SUPPER AT SIX',w/2,139,mono(16),ink,'center');
  for(const [i,s] of ['roast potatoes','cranberry sauce','pear & ginger cake'].entries())write(g,s,w/2,187+i*43,hand(35),ink,'center');
  star(g,w/2,h-34,8,gold);
}
function placeCard(g,w,h) {
  rndPaper(g,w,h,'#e0c7b0',37,1.2);border(g,10,10,w-20,h-20,red,1.5);
  write(g,'Nell',w*.49,h*.69,hand(70),red,'center');sprig(g,w*.82,h*.52,.64,ink);
}
function snowyCard(g,w,h) {
  rndPaper(g,w,h,'#b5c5c5',7,2);border(g,11,11,w-22,h-22,'#eadab4',2.5);
  const colors=['#525f71','#71888a','#795969','#a27081','#b98094','#dcabb4','#e4c3c8','#f2e2d1'],rng=random(176);
  const cx=w*.50,top=h*.16,ht=h*.53;
  rule(g,cx,top+ht*.58,cx+2,top+ht*1.03,'#74554d',7);
  for(let tier=4;tier>=0;tier--){
    const y=top+ht*(tier+1)*.19,reach=w*(.080+tier*.052);
    g.fillStyle=['#ad8293','#ae92a1','#b299a6','#aa8e9e','#9d8295'][tier];g.beginPath();
    g.moveTo(cx,y-ht*.30);
    for(let k=0;k<=54;k++){const n=-1+k/27;g.lineTo(cx+n*reach,y-ht*.12*(1-Math.abs(n))+Math.sin(k*2.7)*2+rng()*4)}
    g.closePath();g.fill();
    for(let i=0;i<610;i++){
      const n=rng()*2-1,abs=Math.abs(n),base=y+(abs*.08+rng()*.06)*ht;
      const xx=cx+n*reach,yy=base-(1-abs)*ht*.14;
      const depth=rng();
      g.strokeStyle=colors[Math.min(7,Math.floor(depth*6)+(i>465?2:0))];g.lineWidth=1+rng()*3.4;
      g.beginPath();g.moveTo(xx,yy);g.quadraticCurveTo(xx+n*4,yy+6,xx+n*(4+rng()*8),yy+7+rng()*6);g.stroke();
    }
  }
  const halo=g.createRadialGradient(cx,top-1,1,cx,top-1,w*.13);
  halo.addColorStop(0,'#fff3becc');halo.addColorStop(.32,'#f8e3a64d');halo.addColorStop(1,'#f8e3a600');
  g.fillStyle=halo;g.fillRect(cx-w*.13,top-w*.13,w*.26,w*.26);
  star(g,cx,top-1,w*.043,'#d9ac62');star(g,cx-.8,top-2,w*.036,'#f6df95');
  for(let k=0;k<3;k++){
    g.strokeStyle='#efd7a1';g.lineWidth=2;g.beginPath();const spread=w*(.085+.06*k),y=top+ht*(.29+k*.235);
    g.moveTo(cx-spread,y+8);g.quadraticCurveTo(cx,y+ht*.08,cx+spread,y-5);g.stroke();
  }
  for(let i=0;i<90;i++){const x=24+rng()*(w-48),y=20+rng()*h*.73;ellipse(g,x,y,1+rng()*1.3,1+rng()*1.3,'#f3eddbb0')}
  write(g,'Joyeux Noël',w/2,h*.88,serif(w*.14,true),'#273e43','center');
  write(g,'A LITTLE WINTER POST',w/2,h*.95,mono(w*.032),'#3c5256','center');
}
function film(g,w,h,photos){
  g.fillStyle='#47372e';g.fillRect(0,0,w,h);
  for(let i=0;i<3;i++){const x=8+i*(w-14)/3,ww=(w-30)/3;
    const cut=photos[i].cut;
    const sw=cut.width*.81,sh=Math.min(cut.height*.72,sw*h*.64/ww);
    g.drawImage(cut,(cut.width-sw)*.5,(cut.height-sh)*.40,sw,sh,x,h*.18,ww,h*.64);
    write(g,String(18+i),x+2,h-4,mono(10),'#e8c787');
  }
  g.globalCompositeOperation='destination-out';for(let x=6;x<w;x+=22){g.fillRect(x,3,11,6);g.fillRect(x,h-10,11,6)}g.globalCompositeOperation='source-over';
}
function letter(g,w,h){
  rndPaper(g,w,h,'#f4e9cd',91,3);const x=34;
  write(g,'For next December,',x,70,hand(51),red);
  ['I hope you find the pink bauble','in its little sock. Buy the tree','with the crooked top again.','And make too many potatoes.'].forEach((s,i)=>write(g,s,x,134+i*45,hand(36),ink));
  write(g,'love, me',w-45,h-37,hand(50),red,'right');fold(g,w*.53,12,h);
}
export function paperKeepsakes(makeCanvas,tile,photos) {
  const items=[];
  function add(name,category,size,w,h,draw,grain=true){
    const cut=makeCanvas(w,h),g=cut.getContext('2d',{willReadFrequently:true});g.save();draw(g,w,h);g.restore();
    if(grain){const mask=makeCanvas(w,h);mask.getContext('2d').drawImage(cut,0,0);printTexture(g,w,h,tile);g.globalCompositeOperation='destination-in';g.drawImage(mask,0,0);g.globalCompositeOperation='source-over'}
    items.push({name,category,size,cut});
  }
  for(const [name,key,cat] of [['Cranberry gingham','check','tapes'],['Pine plaid tape','pine','tapes'],['Gilded star washi','star','tapes'],['Pink snow washi','rose','tapes'],['Butter masking tape','mask','tapes']]){
    add(name,cat,.28,380,84,(g,w,h)=>paperTape(g,w,h,key));
  }
  add('Wool tartan swatch','fabric',.36,360,286,tartan);
  add('Ivory eyelet lace','fabric',.35,442,77,laceTrim);
  add('Peppermint wrapping paper','prints',.39,380,268,stripePaper);
  add('Ornament inventory','prints',.61,500,472,packingList);
  add('Market gate ticket','tickets & receipts',.57,490,166,marketStub);
  add('Fir tree receipt','tickets & receipts',.40,304,530,receipt);
  add('Homeward tram ticket','tickets & receipts',.46,400,137,ticket);
  for(const [name,theme] of [['Robin postage','robin'],['Fir postage','tree'],['Midnight postage','star']])
    add(name,'stickers',.17,168,200,(g,w,h)=>postage(g,w,h,theme));
  add('Gift tag for Nell','prints',.40,360,152,(g,w,h)=>giftTag(g,w,h,false));
  add('With love tag','prints',.37,348,142,(g,w,h)=>giftTag(g,w,h,true));
  add('Twine parcel','envelopes',.72,620,370,(g,w,h)=>envelope(g,w,h,false));
  add('Sealed pine envelope','envelopes',.71,620,372,(g,w,h)=>envelope(g,w,h,true));
  add('Folding diagram','prints',.64,560,296,foldingGuide);
  add('Supper menu','prints',.50,390,352,menu);
  add('Table place card','prints',.29,270,126,placeCard);
  add('Snow rose postcard','prints',.49,406,535,snowyCard);
  const lastFrames=['Christmas Eve supper','The tree at night','Christmas morning'].map(name=>photos.find(p=>p.name===name));
  add('Christmas negatives','films',.55,570,170,(g,w,h)=>film(g,w,h,lastFrames),false);
  add('Letter to next December','prints',.77,570,384,letter);
  specialKeepsakes(add);
  return items;
}

function specialKeepsakes(add){
  function counterfoil(name,size,base,desk,detail,date,serial){
    add(name,'tickets & receipts',size,556,158,(g,w,h)=>{
      rndPaper(g,w,h,base,61,2);border(g,9,9,w-18,h-18,ink,2);
      rule(g,427,10,427,h-10,'#9b7862');write(g,desk,23,45,mono(18),red);
      write(g,detail,23,93,serif(36,true),ink);write(g,date,24,132,mono(15),red);
      write(g,serial,482,97,display(39),ink,'center');
      g.globalCompositeOperation='destination-out';for(let y=3;y<h;y+=12)ellipse(g,428,y,1.5,2,'black');
    });
  }
  counterfoil('Glass studio claim',.48,'#edd1af','MOSS LANE GLASS','One hand-blown ornament','COLLECTION   /   05 DEC','Nº 37');
  counterfoil('Night train ticket',.65,'#bdcfc1','MOSS LANE   ·   WINTER LINE','Northbound express','SINGLE   /   12 DEC   /   17:40','04');
  counterfoil('Postal counterfoil',.59,'#ddcdac','POST OFFICE','One letter, by evening post','21 XII   /   COUNTER THREE','4d');
  add('Enamel recipe','prints',.59,508,398,(g,w,h)=>{
    rndPaper(g,w,h,'#f3e6cb',31,3);write(g,'Enamel notebook',28,56,serif(44,true),ink);write(g,'GLAZE TEST    05.XII',30,90,mono(16),red);
    for(let i=0;i<5;i++)rule(g,28,131+i*48,w-27,131+i*48,'#a99b805f');
    ['1. warm rose','2. a twist of copper','3. a dusting of gold'].forEach((v,i)=>write(g,v,36,148+48*i,hand(34),ink));
    write(g,'turn while drying',37,352,hand(36),red);
  });
  add('Pigment strip','prints',.54,530,125,(g,w,h)=>{
    rndPaper(g,w,h,'#f1dfc4',43);const rng=random(211);
    for(const [i,c] of ['#804650','#b75766','#c6827e','#c5a065','#728f88'].entries()){
      for(let j=0;j<22;j++){g.globalAlpha=.19+rng()*.29;ellipse(g,52+i*105+rng()*14,40+rng()*17,27+rng()*8,15+rng()*8,c)}
      g.globalAlpha=1;write(g,['PLUM','ROSE','BLUSH','GILT','FIR'][i],57+i*105,103,mono(13),ink,'center');
    }
  });
  add('Mercury ornament','stickers',.34,312,390,(g)=>{
    const grad=g.createRadialGradient(104,142,2,159,217,144);grad.addColorStop(0,'#fff1c7');grad.addColorStop(.24,'#d7a08f');grad.addColorStop(.61,'#ba5969');grad.addColorStop(1,'#592f48');
    ellipse(g,156,228,143,146,grad);g.strokeStyle='#e2bf83';g.lineWidth=6;
    g.beginPath();g.ellipse(156,48,15,32,0,0,Math.PI*2);g.stroke();g.fillStyle='#c9a060';g.fillRect(130,73,52,20);
    for(let i=-2;i<3;i++){g.beginPath();g.moveTo(156,90);g.bezierCurveTo(174+i*63,138,141+i*65,328,156,373);g.stroke()}star(g,93,188,14,'#fff0bb');
  },false);
  add('Railway map','prints',.76,640,327,(g,w,h)=>{
    rndPaper(g,w,h,'#e9ddbd',97);border(g,9,9,w-18,h-18,'#8a9076');write(g,'The winter branch',25,55,serif(41,true),ink);write(g,'PASSENGER MAP  /  1926',27,82,mono(13),red);
    const stations=[[48,229],[151,173],[257,192],[379,126],[472,144],[582,104]];
    g.beginPath();for(const [x,y] of stations)g.lineTo(x,y);g.strokeStyle='#9b5451';g.lineWidth=7;g.lineJoin='round';g.stroke();
    for(const [i,[x,y]] of stations.entries()){ellipse(g,x,y,10,10,'#8d4144');ellipse(g,x,y,5,5,'#f8e6bd');write(g,['Town','Mill','Firs','Lake','Hill','North'][i],x,y+32,mono(16),ink,'center')}
    for(let i=0;i<9;i++)pine(g,289+i*28,274+Math.sin(i)*10,16+i%3*6,34+i%3*6,'#7f927c');fold(g,319,11,h);
  });
  add('Frosted timetable','prints',.46,372,278,(g,w,h)=>{
    rndPaper(g,w,h,'#d1d8c8',61);write(g,'Departures',23,50,serif(41,true),'#425658');
    for(const [i,v] of ['16:55    Hill End','17:15    The Firs','17:40    North','18:10    Home'].entries()){
      rule(g,21,73+i*43,w-21,73+i*43,'#657d7255');write(g,v,22,102+i*43,mono(19),i===2?red:ink);
    }
  });
  add('Platform clock','stickers',.23,240,240,(g)=>{
    ellipse(g,120,120,108,108,'#af9471');ellipse(g,120,120,100,100,'#465959');ellipse(g,120,120,91,91,'#eedfc4');
    for(let i=0;i<12;i++){const a=i*Math.PI/6;rule(g,120+Math.sin(a)*75,120-Math.cos(a)*75,120+Math.sin(a)*85,120-Math.cos(a)*85,ink,3)}
    write(g,'MOSS LANE',120,94,mono(12),ink,'center');ellipse(g,120,120,4,4,red);rule(g,120,120,98,94,ink,4);
  },false);
  add('Winter airmail','envelopes',.74,620,357,(g,w,h)=>{
    rndPaper(g,w,h,'#dfceb1',52,2);
    for(let x=-40;x<w+10;x+=51){g.fillStyle=x%2?'#9b5260':'#67817b';g.save();g.translate(x,0);g.transform(1,0,-.42,1,0,0);g.fillRect(0,0,24,13);g.restore()}
    rule(g,4,7,w/2,h*.65,'#926e57',2);rule(g,w-4,7,w/2,h*.65,'#926e57',2);rule(g,4,h-4,w*.37,h*.5,'#b19877',2);rule(g,w-4,h-4,w*.63,h*.5,'#b19877',2);
    ellipse(g,w*.50,h*.64,23,21,'#90454d');star(g,w*.5,h*.64,11,'#d4a269');
  });
  add('Winter postage','stickers',.16,168,200,(g,w,h)=>{postage(g,w,h,'star');snowflake(g,w*.50,h*.46,34,'#f1ddb5')});
  add('Post office seals','prints',.44,416,155,(g,w,h)=>{
    rndPaper(g,w,h,'#e8d4b9',75,4);
    for(let i=0;i<3;i++){const x=76+i*133;g.strokeStyle=i===1?red:ink;g.lineWidth=2.6;for(const r of [51,46]){g.beginPath();g.arc(x,78,r,0,Math.PI*2);g.stroke()}write(g,['NORTH','AIR MAIL','POST'][i],x,65,mono(13),g.strokeStyle,'center');star(g,x,83,8,g.strokeStyle);write(g,'21 XII',x,105,mono(13),g.strokeStyle,'center')}
  });
}
