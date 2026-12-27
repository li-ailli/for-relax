import {write,rule,star} from './journal-paper.js';
import {drawDrinkReference} from './drink-reference.js';
import cards from './cocktail-data.json';
import recipes from './recipe-data.json';

function paragraph(g,text,x,y,maxWidth,font,color,lineHeight){
  g.font=font;
  let line='',baseline=y;
  for(const char of text){
    if(line&&g.measureText(line+char).width>maxWidth){
      write(g,line,x,baseline,font,color);baseline+=lineHeight;line='';
    }
    line+=char;
  }
  if(line)write(g,line,x,baseline,font,color);
  return baseline+lineHeight;
}
export function drawPageCopy(g,index){
  if(index===0||index===1){drawDrinkReference(g,index);return}
  if(index>=2+cards.length){
    write(g,'名字：',96,145,'500 46px "KaiTi", "Microsoft YaHei", serif','#654334');
    write(g,String(index+1).padStart(2,'0'),910,1306,'700 38px Georgia, serif','#98703b','right');
    return;
  }
  const [number,title,english,note]=cards[index-2],recipe=recipes[number];
  const ink='#493632',accent='#944449',gold='#ad8a57';
  write(g,'风味图鉴',88,78,'500 26px "Microsoft YaHei", sans-serif',accent);
  write(g,title,84,165,'500 70px "KaiTi", "STKaiti", "SimSun", serif',ink);
  write(g,english+'  ·  No. '+String(number).padStart(2,'0'),88,220,'italic 500 36px Georgia, serif',gold);
  rule(g,86,239,910,239,gold,2);star(g,900,78,10,gold);
  write(g,'配方',88,830,'600 39px "Microsoft YaHei", sans-serif',accent);
  const body='400 37px "KaiTi", "STKaiti", "SimSun", serif';
  const next=paragraph(g,recipe[0],88,886,820,body,ink,48);
  write(g,'制作记录',88,next+14,'600 36px "Microsoft YaHei", sans-serif',accent);
  paragraph(g,recipe[1],88,next+64,820,body,ink,48);
  rule(g,88,1252,908,1252,gold,1);
  write(g,'风味笔记可点击卡片查看',88,1306,'400 28px "KaiTi", serif',ink);
  write(g,String(index+1).padStart(2,'0'),910,1306,'700 38px Georgia, serif',accent,'right');
}
