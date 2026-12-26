import {write,rule,ellipse,fonts} from './journal-paper.js';

// Stable asset IDs keep existing collages and catalog placements intact.
const palette={wine:'#61283a',plum:'#382330',gold:'#c49a5e',cream:'#f2e4c9',ink:'#493632',sage:'#668076',rose:'#b76c73'};
const tapes=[
  ['Cranberry gingham','酒红格纹',0],['Pine plaid tape','墨绿细格',1],
  ['Gilded star washi','金色星芒',2],['Pink snow washi','玫瑰菱纹',3],['Butter masking tape','暖米素纸',4]
];
const cards=[
  ['Peppermint wrapping paper','酒红条纹纸','pattern','prints',.39,380,268],
  ['Ornament inventory','风味索引','index','prints',.61,500,472],
  ['Market gate ticket','风味观察票','ticket','tickets & receipts',.57,490,166],
  ['Fir tree receipt','素材清单','receipt','tickets & receipts',.40,304,530],
  ['Homeward tram ticket','杯型编号卡','ticket','tickets & receipts',.46,400,137],
  ['Gift tag for Nell','酒红吊牌','tag','prints',.40,360,152],
  ['With love tag','金边吊牌','tag','prints',.37,348,142],
  ['Twine parcel','纹理纸封套','envelope','envelopes',.72,620,370],
  ['Sealed pine envelope','酒红封蜡信封','envelope','envelopes',.71,620,372],
  ['Folding diagram','柑橘切面图','diagram','prints',.64,560,296],
  ['Supper menu','风味目录卡','menu','prints',.50,390,352],
  ['Table place card','桌面铭牌','tag','prints',.29,270,126],
  ['Snow rose postcard','暮色明信片','postcard','prints',.49,406,535],
  ['Letter to next December','写给明天的信','letter','prints',.77,570,384],
  ['Glass studio claim','杯具取用票','ticket','tickets & receipts',.48,556,158],
  ['Night train ticket','夜间风味票','ticket','tickets & receipts',.65,556,158],
  ['Postal counterfoil','手记存根','ticket','tickets & receipts',.59,556,158],
  ['Enamel recipe','色彩观察卡','index','prints',.59,508,398],
  ['Pigment strip','暮色配色条','swatch','prints',.54,530,125],
  ['Railway map','风味色谱','diagram','prints',.76,640,327],
  ['Frosted timetable','风味速查表','receipt','prints',.46,372,278],
  ['Winter airmail','金线信封','envelope','envelopes',.74,620,357],
  ['Post office seals','金色印章组','seals','prints',.44,416,155]
];
const rows=['柑橘 · 清亮','草本 · 清新','花香 · 柔和','焙烤 · 醇厚','果香 · 酸甜'];
const sans=n=>`500 ${n}px "Microsoft YaHei", "SimSun", sans-serif`;
function diamond(g,x,y,r,color){
  g.fillStyle=color;g.beginPath();g.moveTo(x,y-r);g.lineTo(x+r*.65,y);g.lineTo(x,y+r);g.lineTo(x-r*.65,y);g.closePath();g.fill();
}
function frame(g,w,h,col){g.strokeStyle=col;g.lineWidth=2;g.strokeRect(12,12,w-24,h-24);g.lineWidth=1;g.strokeRect(18,18,w-36,h-36)}
function base(g,w,h,color){
  g.fillStyle=color;g.beginPath();g.roundRect(2,2,w-4,h-4,5);g.fill();
  const shine=g.createLinearGradient(0,0,w,h);shine.addColorStop(0,'#fff4d32b');shine.addColorStop(1,'#35212c18');g.fillStyle=shine;g.fillRect(3,3,w-6,h-6);
}
function tape(g,w,h,index){
  const colors=[palette.wine,palette.sage,palette.plum,palette.rose,palette.cream];
  base(g,w,h,colors[index]);g.save();g.beginPath();g.rect(3,3,w-6,h-6);g.clip();
  if(index===0||index===1){
    for(let x=0;x<w;x+=22)rule(g,x,0,x,h,'#ead0a14d',2);
    for(let y=0;y<h;y+=22)rule(g,0,y,w,y,'#ead0a14d',2);
  }else if(index===2||index===3){
    for(let x=14;x<w;x+=30)diamond(g,x,h/2,index===2?9:6,'#e4c285');
  }else for(let y=9;y<h;y+=9)rule(g,0,y,w,y,'#8e714d29');
  g.restore();
}
function drawCard(g,w,h,kind,label,serial){
  const dark=kind==='envelope'||kind==='tag'||kind==='postcard';
  base(g,w,h,dark?palette.wine:palette.cream);frame(g,w,h,dark?palette.gold:'#b99564');
  const col=dark?'#f2d9ab':palette.ink,accent=dark?'#d8b77b':palette.wine;
  if(kind==='envelope'){
    rule(g,20,23,w/2,h*.62,palette.gold,2);rule(g,w-20,23,w/2,h*.62,palette.gold,2);
    rule(g,20,h-20,w*.37,h*.48,palette.gold,1.5);rule(g,w-20,h-20,w*.63,h*.48,palette.gold,1.5);
    ellipse(g,w/2,h*.62,22,22,'#a87942');diamond(g,w/2,h*.62,12,'#efd197');
    write(g,label,w/2,h-31,sans(20),col,'center');return;
  }
  if(kind==='swatch'){
    for(const [i,c] of [palette.wine,palette.plum,palette.rose,palette.gold,palette.sage].entries()){
      g.fillStyle=c;g.fillRect(24+i*(w-48)/5,25,(w-48)/5-4,h-63);
    }write(g,label,w/2,h-22,sans(17),col,'center');return;
  }
  if(kind==='seals'){
    for(let i=0;i<3;i++){
      const x=w*(i+.5)/3,y=h/2;g.strokeStyle=palette.wine;g.lineWidth=2;
      for(const r of [43,37]){g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.stroke()}
      diamond(g,x,y,18,palette.gold);
    }return;
  }
  if(kind==='diagram'){
    write(g,label,30,52,sans(30),col);rule(g,30,67,w-30,67,accent,2);
    const cy=h*.59,r=Math.min(w*.16,h*.27);
    for(const x of [w*.27,w*.73]){
      ellipse(g,x,cy,r,r,'#d4a34f');ellipse(g,x,cy,r*.86,r*.86,'#edd18a');
      for(let j=0;j<8;j++){const a=j*Math.PI/4;rule(g,x,cy,x+Math.cos(a)*r*.82,cy+Math.sin(a)*r*.82,'#b88742',2)}
      ellipse(g,x,cy,5,5,'#f7e6b7');
    }return;
  }
  if(kind==='ticket'||kind==='tag'){
    write(g,label,28,h*.49,sans(Math.min(29,h*.24)),col);
    write(g,`NO. ${String(serial).padStart(2,'0')}  /  明天见`,29,h*.76,sans(15),accent);
    diamond(g,w-43,h/2,13,palette.gold);return;
  }
  write(g,label,30,53,sans(Math.min(33,w/12)),col);
  rule(g,30,69,w-30,69,accent,2);
  if(kind==='letter'){
    ['给明天的自己，','把今天的色彩与气味记下来。','明天见。'].forEach((s,i)=>write(g,s,34,119+i*53,sans(24),col));
  }else{
    const count=Math.min(5,Math.floor((h-102)/42));
    for(let i=0;i<count;i++){
      const y=112+i*42;write(g,rows[i],32,y,sans(21),col);rule(g,30,y+11,w-30,y+11,'#ad936d68');
    }
  }
  write(g,'明天见  /  风味手记',30,h-23,sans(15),accent);
}
export function themedKeepsakes(canvas,photos){
  const items=[];
  function add(name,label,category,size,w,h,draw){
    const cut=canvas(w,h);draw(cut.getContext('2d'),w,h);
    items.push({name,label,category,size,cut});
  }
  tapes.forEach(([name,label,i])=>add(name,label,'tapes',.28,380,84,(g,w,h)=>tape(g,w,h,i)));
  add('Wool tartan swatch','酒红织纹','fabric',.36,360,286,(g,w,h)=>{
    base(g,w,h,palette.wine);
    for(let x=5;x<w;x+=5)rule(g,x,3,x,h-3,'#e4b97b35',1);
    for(let y=5;y<h;y+=5)rule(g,3,y,w-3,y,'#24192645',1);
  });
  add('Ivory eyelet lace','金线饰带','fabric',.35,442,77,(g,w,h)=>tape(g,w,h,2));
  cards.forEach(([name,label,kind,category,size,w,h],i)=>add(name,label,category,size,w,h,(g,w,h)=>drawCard(g,w,h,kind,label,i+1)));
  const frames=['Christmas Eve supper','The tree at night','Christmas morning'].map(n=>photos.find(p=>p.name===n));
  add('Christmas negatives','照片底片','films',.55,570,170,(g,w,h)=>{
    base(g,w,h,palette.plum);
    frames.forEach((p,i)=>{if(p)g.drawImage(p.cut,20+i*179,22,166,124)});
    for(let x=12;x<w-8;x+=18){g.fillStyle=palette.cream;g.fillRect(x,7,8,7);g.fillRect(x,h-14,8,7)}
  });
  return items;
}
