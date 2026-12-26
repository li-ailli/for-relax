// Flat, independently movable paper pieces for the collage pages.
const gold='#c49a5c',light='#f3d79c';
const palettes=[
  ['#713447','#4e2435','#a95b68'],
  ['#657b70','#41584f','#91a394'],
  ['#d6ba91','#a58461','#eddbbb']
];
function paper(g,w,h,colors,shape){
  g.save();g.clip(shape);
  const fill=g.createLinearGradient(0,0,w,h);
  fill.addColorStop(0,colors[2]);fill.addColorStop(.32,colors[0]);fill.addColorStop(1,colors[1]);
  g.fillStyle=fill;g.fillRect(0,0,w,h);
  for(let i=0;i<5500;i++){
    g.fillStyle=i%2?'#fff2d325':'#29152122';
    g.fillRect((i*137.37)%w,(i*i*17.71)%h,1.7,1);
  }
  g.restore();g.strokeStyle=gold;g.lineWidth=3;g.stroke(shape);
}
function line(g,points,color=gold,width=2){
  g.strokeStyle=color;g.lineWidth=width;g.beginPath();
  points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();
}
function diamond(g,x,y,r){
  g.fillStyle=light;g.beginPath();g.moveTo(x,y-r);g.lineTo(x+r*.66,y);
  g.lineTo(x,y+r);g.lineTo(x-r*.66,y);g.closePath();g.fill();
}
export function pageMounts(canvas){
  const items=[];
  function add(name,label,category,w,h,draw){
    const cut=canvas(w,h);draw(cut.getContext('2d'),w,h);
    items.push({name,label,category,size:.32,cut});
  }
  palettes.forEach((colors,i)=>{
    add('mount-open-'+i,'展开信封 '+(i+1),'envelopes',680,530,(g,w,h)=>{
      const p=new Path2D('M4 215 L322 8 Q340 -3 358 8 L676 215 L676 526 L4 526 Z');
      paper(g,w,h,colors,p);
      line(g,[[16,218],[340,428],[664,218]],light,2);
      line(g,[[16,510],[270,320]],gold,2);line(g,[[664,510],[410,320]],gold,2);
      line(g,[[25,206],[340,20],[655,206]],gold,2);
      diamond(g,340,42,10);
    });
    add('mount-pocket-'+i,'信封口 '+(i+1),'envelopes',680,190,(g,w,h)=>{
      const p=new Path2D('M4 5 L340 78 L676 5 L676 186 L4 186 Z');
      paper(g,w,h,colors,p);
      line(g,[[12,15],[340,91],[668,15]],light,2);
      line(g,[[12,176],[668,176]],gold,2);
      const wax=g.createRadialGradient(329,108,3,340,118,27);
      wax.addColorStop(0,'#bc7776');wax.addColorStop(.72,'#853e4e');wax.addColorStop(1,'#59283a');
      g.fillStyle=wax;g.beginPath();g.arc(340,118,26,0,Math.PI*2);g.fill();diamond(g,340,118,12);
    });
    add('mount-back-'+i,'信封底纸 '+(i+1),'envelopes',680,420,(g,w,h)=>{
      const p=new Path2D('M4 4 L676 4 L676 416 L4 416 Z');paper(g,w,h,colors,p);
      line(g,[[15,404],[330,197],[665,404]],gold,2);
      line(g,[[15,15],[665,15],[665,404]],light,2);
      diamond(g,340,392,11);
    });
    add('mount-tape-'+i,'烫金纸胶带 '+(i+1),'tapes',380,88,(g,w,h)=>{
      const p=new Path2D('M9 3 L371 3 L364 17 L377 30 L366 44 L376 59 L365 74 L371 85 L8 85 L15 70 L3 55 L14 41 L3 26 L15 12 Z');
      paper(g,w,h,colors,p);
      g.save();g.clip(p);
      for(let x=22;x<w;x+=37)diamond(g,x,44,9);
      line(g,[[12,12],[368,12]],light,1.5);line(g,[[12,76],[368,76]],light,1.5);g.restore();
    });
  });
  add('mount-corner','金色相纸角','stickers',150,150,(g,w,h)=>{
    const p=new Path2D('M3 3 L147 3 L3 147 Z');
    paper(g,w,h,['#a97c45','#755139','#e3bd79'],p);
    line(g,[[12,112],[112,12]],light,2);diamond(g,31,31,12);
  });
  return items;
}
