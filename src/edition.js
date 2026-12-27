import cards from './cocktail-data.json';

// 00 is the clipped inside cover. Each sheet then has an odd front and even back.
const titles=['酒类风味速览','饮料风味速览',...cards.map(c=>c[1]),
  ...Array.from({length:10},(_,i)=>'空白手记 '+String(i+1).padStart(2,'0'))];
export const faceOrder=[-1,...Array.from({length:titles.length},(_,i)=>i),-2];
export const chapters=Array.from({length:faceOrder.length/2},(_,i)=>({
  day:String(i*2+1).padStart(2,'0'),
  title:titles[Math.max(0,i*2-1)]||'明日留存',
  leaves:faceOrder.slice(i*2,i*2+2)
}));
export const chapterLabel=index=>String(index*2).padStart(2,'0');
// Card i is printed on the face whose content index is i+2; find the spread holding it.
export const cardChapter=index=>Math.floor(faceOrder.indexOf(index+2)/2);
export const tabLabel=number=>String(number).padStart(2,'0');
export const lastSpread=chapters.length-1;
export const backSheet=chapters.length;
export const sheetCount=backSheet+1;
