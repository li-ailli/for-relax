import {faceOrder} from './edition.js';
import {drawPageCopy} from './journal-text.js';
import {drawPageFoil} from './page-foil.js';


const W=1000,H=1356;


const stocks=['#f5e7c8','#f0dfc6','#f4e4cc','#ddc6aa','#e9ddd1','#e8c4c0','#efdbbd','#442639','#f5e7cf','#e6d6c2','#f1daca','#e8c6c6','#d6dcd6','#e8d8c6','#e7cbb6','#e8dac5'];
export const pageColors=faceOrder.map(i=>stocks[i]??'#f5e7c8');
export function pageBase(makeCanvas,art,face){
  const c=makeCanvas(640,872),g=c.getContext('2d');
  g.save();g.beginPath();g.roundRect(0,0,c.width,c.height,.016*c.width/.996);g.clip();
  g.fillStyle=g.createPattern(art.tile,'repeat');g.fillRect(0,0,c.width,c.height);
  g.globalCompositeOperation='multiply';g.fillStyle=pageColors[face];g.fillRect(0,0,c.width,c.height);g.globalCompositeOperation='source-over';
  g.save();g.scale(c.width/W,c.height/H);
  if(faceOrder[face]>=0)drawPageCopy(g,faceOrder[face]);
  drawPageFoil(g,W,H);
  g.restore();
  const left=face%2===0,inside=left?c.width:0,shade=g.createLinearGradient(inside,0,inside+(left?-1:1)*c.width*.145,0);
  shade.addColorStop(0,'#392a1f41');shade.addColorStop(.30,'#43352419');shade.addColorStop(1,'#53391f00');
  g.fillStyle=shade;g.fillRect(0,0,c.width,c.height);
  g.restore();return c;
}
