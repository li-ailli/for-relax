// Interface marks are drawn at display density and tinted with the surrounding text.
const paths={
  inspect:'M16.5 15.5 L21 20 M18 10.5 A7 7 0 1 1 4 10.5 A7 7 0 0 1 18 10.5 M8 10.5 L14 10.5 M11 7.5 L11 13.5',
  spark:'M12 2 Q12.4 10.4 19.4 12 Q12.4 12.5 12 21.8 Q11.3 13.1 4.2 12 Q11 10.8 12 2 Z M20 3 L20 7 M18 5 L22 5',
  list:'M4 6 L7 6 M10 6 L21 6 M4 12 L7 12 M10 12 L21 12 M4 18 L7 18 M10 18 L21 18',
  arrow:'M3 12 L20 12 M14 6 L20 12 L14 18',x:'M5 5 L19 19 M19 5 L5 19',
  book:'M12 6 Q7 3 2.7 5 L2.7 18 Q7.5 16.5 12 20 Q16.5 16.5 21.3 18 L21.3 5 Q17 3 12 6 L12 20',
  scrap:'M5 3 L20 5 L18.3 15 L12.8 20 L2.8 18 Z M18.1 15 L13.3 14.3 L12.8 20 M7 8 L11 8.6',
  orbit:'M4 16 C1 12 7 6 14 5 C22 4 24 8 20 13 C15 20 5 21 4 16 Z M6 5 C11 1 19 9 19 16 C19 21 15 23 11 18 M5.3 5.1 L5.4 9 L9 8',
  fan:'M3 18 L6.5 3 L10 3.8 L9 15 M4.5 18.9 L12 4.6 L15.2 6.2 L10.6 16 M6 19.6 L17 7.4 L20.2 10.5 L10 19 M7 20 L21 12 L22.5 16 L9 21 Z',
  more:'M4 12 L5.6 12 M11 12 L12.6 12 M18 12 L19.6 12',
  dice:'M5.5 4 L18.5 4 Q20 4 20 5.5 L20 18.5 Q20 20 18.5 20 L5.5 20 Q4 20 4 18.5 L4 5.5 Q4 4 5.5 4 Z M8.5 8.5 L9.4 8.5 M14.6 8.5 L15.5 8.5 M11.6 12 L12.5 12 M8.5 15.5 L9.4 15.5 M14.6 15.5 L15.5 15.5',
  front:'M4 9 L4 4 L9 4 M15 4 L20 4 L20 9 M20 15 L20 20 L15 20 M9 20 L4 20 L4 15 M10 12 L14 12',
  closebook:'M5 3 L19 3 L19 20 L5 20 Q3 19 4 17 L4 5 Q4 3 5 3 Z M7 3 L7 17 M5 17 L19 17',
  ccw:'M4 11 A8 8 0 1 1 8 19 M4 4 L4 11 L10 11',
  cw:'M20 11 A8 8 0 1 0 16 19 M20 4 L20 11 L14 11'
};
export {chapters} from './edition.js';
export function drawMarks(){
  const marks=new Map();
  for(const el of document.querySelectorAll('i[data-icon]')){
    const name=el.dataset.icon;
    if(!paths[name])continue;
    if(!marks.has(name)){
      const c=document.createElement('canvas');c.width=c.height=72;
      const g=c.getContext('2d');g.scale(3,3);g.lineWidth=name==='more'?2.8:1.4;g.strokeStyle='#fff';g.lineJoin=g.lineCap='round';g.stroke(new Path2D(paths[name]));marks.set(name,c.toDataURL());
    }
    el.style.mask='url('+marks.get(name)+') center / contain no-repeat';
    el.style.backgroundColor='currentColor';el.setAttribute('aria-hidden','true');
  }
  const c=document.querySelector('.botanical'),g=c.getContext('2d');g.clearRect(0,0,c.width,c.height);
  g.scale(c.width/65,c.height/55);
  g.lineWidth=1.4;g.strokeStyle='#dec396';g.lineJoin='round';
  for(const r of [12,18,24]){
    g.beginPath();g.moveTo(32.5,27-r);g.lineTo(32.5+r*.75,27);g.lineTo(32.5,27+r);g.lineTo(32.5-r*.75,27);g.closePath();g.stroke();
  }
  g.fillStyle='#f5d59a';g.beginPath();g.moveTo(32.5,16);g.lineTo(35,24);g.lineTo(43,27);g.lineTo(35,30);g.lineTo(32.5,38);g.lineTo(30,30);g.lineTo(22,27);g.lineTo(30,24);g.closePath();g.fill();
  g.setTransform(1,0,0,1,0,0);
}

