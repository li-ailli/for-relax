const TAU=Math.PI*2;
function random(seed){return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)}
export function makeWeather(canvas){
  const g=canvas.getContext('2d'),rand=random(319);
  const snow=Array.from({length:152},()=>({x:rand(),y:rand(),r:.7+rand()**2*3.4,v:.035+rand()*.095,p:rand()*TAU}));
  const motes=Array.from({length:66},()=>({x:rand(),y:rand(),r:.55+rand()**2*2.4,p:rand()*TAU}));
  const bulbs=[[.847,.103],[.88,.18],[.912,.125],[.941,.059],[.96,.227],[.989,.268],[.785,.069],[.738,.091],[.631,.055],[.880,.049],[.973,.025]];
  let width=0,height=0;
  function glow(x,y,r,color,strength){
    const glow=g.createRadialGradient(x,y,0,x,y,r);
    glow.addColorStop(0,'rgba('+color+','+strength+')');glow.addColorStop(.27,'rgba('+color+','+strength*.44+')');glow.addColorStop(1,'rgba('+color+',0)');
    g.fillStyle=glow;g.fillRect(x-r,y-r,r*2,r*2);
  }
  function aurora(t,w,h){
    g.save();g.globalCompositeOperation='screen';
    for(let k=0;k<3;k++){
      const color=['85,236,172','90,201,218','190,139,233'][k];
      for(let j=0;j<94;j++){
        const x=(j-.4)*w/92,u=j/93,phase=u*7.4+k*.28;
        const y=h*(.12+.23*Math.sin(phase+t*.20)+.097*Math.cos(u*14-t*.32)+.075*k);
        const tall=h*(.12+.066*Math.sin(u*27+k+t*.48));
        const tint=g.createLinearGradient(0,y-tall,0,y+tall*.36);tint.addColorStop(0,'rgba('+color+',0)');tint.addColorStop(.67,'rgba('+color+',.095)');tint.addColorStop(.77,'rgba('+color+',.17)');tint.addColorStop(1,'rgba('+color+',0)');
        g.fillStyle=tint;g.beginPath();g.moveTo(x-w*.05,y-tall);g.lineTo(x+w/86-w*.05,y-tall);g.lineTo(x+w/86,y+tall*.36);g.lineTo(x,y+tall*.36);g.fill();
      }
    }
    for(const s of snow){
      const x=((s.x+.018*Math.sin(t*.47+s.p)+t*s.v*.099)%1.04+1.04)%1.04*w;
      const y=((s.y+t*s.v)%1.06-.03)*h;
      g.fillStyle='rgba(228,243,250,'+(.38+s.r*.10)+')';g.beginPath();g.arc(x,y,s.r,0,TAU);g.fill();
    }
    g.restore();
  }
  function hearth(t,w,h){
    // Match the same cover crop as the photograph, including the full-width mobile mantel.
    const mobile=innerWidth/innerHeight<.95;
    const scale=mobile?w/1536:Math.max(w/1536,h/1024);
    const iw=1536*scale,ih=1024*scale,ox=(w-iw)/2,oy=mobile?0:(h-ih)/2;
    const X=u=>ox+u*iw,Y=v=>oy+v*ih;
    const opacity=g.globalAlpha,pulse=.55+.21*Math.sin(t*3.1)+.12*Math.sin(t*4.5);
    g.save();g.globalCompositeOperation='screen';
    glow(X(.139),Y(.212),iw*.067,'255,127,33',.22+pulse*.18);
    for(let j=0;j<5;j++){
      const x=X(.103+j*.015),y=Y(.239),f=.64+.22*Math.sin(t*(2.3+j*.12)+j*3.7)+.11*Math.sin(t*4.9+j);
      const tall=ih*(.025+.032*f),r=iw*.0055;const tint=g.createLinearGradient(0,y,0,y-tall);
      tint.addColorStop(0,'rgba(255,183,62,0)');tint.addColorStop(.36,'rgba(255,191,73,.77)');tint.addColorStop(1,'rgba(255,142,41,.12)');
      g.fillStyle=tint;g.beginPath();g.moveTo(x-r,y);g.quadraticCurveTo(x-r,y-tall*.55,x+r*Math.sin(t*1.9+j),y-tall);g.quadraticCurveTo(x+r,y-tall*.36,x+r,y);g.fill();
    }
    for(const [j,[u,v]] of bulbs.entries())glow(X(u),Y(v),iw*.025,'255,186,89',.28+.22*Math.sin(t*1.24+j*1.9));
    glow(X(.015),Y(.704),iw*.054,'255,170,68',.28+pulse*.15);
    for(const m of motes){
      const x=(m.x+.017*Math.sin(t*.22+m.p))*w,y=((m.y-t*(.009+m.r*.003))%1+1)%1*h;
      g.globalAlpha=opacity*(.28+.42*(.5+.5*Math.sin(t*.91+m.p)));
      g.fillStyle='#f5ca82';g.beginPath();g.arc(x,y,m.r,0,TAU);g.fill();
    }
    g.restore();
  }
  return function paint(time,light){
    const cssW=canvas.clientWidth,cssH=canvas.clientHeight;
    const ratio=Math.min(1,1000/Math.max(cssW,cssH)),w=Math.max(1,Math.round(cssW*ratio)),h=Math.max(1,Math.round(cssH*ratio));
    if(w!==width||h!==height){canvas.width=width=w;canvas.height=height=h}
    g.clearRect(0,0,w,h);
    if(light<.998){g.globalAlpha=1-light;aurora(time,w,h)}
    if(light>.002){g.globalAlpha=light;hearth(time,w,h)}
    g.globalAlpha=1;
  };
}

