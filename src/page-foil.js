// Gold foil rules and engraved corner fans, shared by every sheet.
export function drawPageFoil(g,w,h){
  g.save();
  const foil=g.createLinearGradient(0,0,w,h);
  for(const [p,c] of [[0,'#936632'],[.14,'#e9c986'],[.28,'#ae7e3e'],[.43,'#f4d99b'],
    [.58,'#a6783f'],[.75,'#e7c27e'],[.90,'#ad7b3b'],[1,'#e8c98c']])foil.addColorStop(p,c);
  g.strokeStyle=foil;g.fillStyle=foil;g.lineJoin='round';
  function path(points,width=2){
    g.lineWidth=width;g.beginPath();
    points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();
  }
  function diamond(x,y,r){
    g.beginPath();g.moveTo(x,y-r);g.lineTo(x+r*.65,y);g.lineTo(x,y+r);
    g.lineTo(x-r*.65,y);g.closePath();g.fill();
  }
  g.lineWidth=2.8;g.strokeRect(29,29,w-58,h-58);
  g.lineWidth=1.3;g.strokeRect(39,39,w-78,h-78);
  for(const [x,y,sx,sy] of [[45,45,1,1],[w-45,45,-1,1],[45,h-45,1,-1],[w-45,h-45,-1,-1]]){
    g.save();g.translate(x,y);g.scale(sx,sy);
    path([[0,51],[0,0],[51,0]],2.4);
    path([[6,38],[6,6],[38,6]],1.2);
    for(let i=0;i<=6;i++){
      const a=i*Math.PI/12;
      path([[10+5*Math.cos(a),10+5*Math.sin(a)],[10+27*Math.cos(a),10+27*Math.sin(a)]],1.4);
    }
    g.lineWidth=1.4;g.beginPath();g.arc(10,10,29,0,Math.PI/2);g.stroke();
    diamond(36,36,5);g.restore();
  }
  diamond(w/2,29,6);diamond(w/2,h-29,6);
  g.restore();
}
