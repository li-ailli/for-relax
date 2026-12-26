import './memory-reader.css';
import {makeFilm,playFilm} from './live-photos.js';
import tabbyUrl from '../assets/christmas/peeking-tabby.webp';
import {cocktailByName} from './cocktail-cards.js';

const photographs=new Map([
  ['Glass studio',{day:5,title:'金箔上有枚指纹',caption:'rose glass, still warm',note:'我扶着细杆，把玻璃球慢慢转了半圈。金线画歪了，纠正时拇指又碰到了金箔。师傅替我把那枚小小的指纹封进了釉里。'}],
  ['Snow train window',{day:12,title:'再等小火车绕一圈',caption:'the 5:40 to the North',note:'本来只想停一下系鞋带，橱窗里的火车却正好出站。小车厢有五扇亮着的窗。我数了三圈，内尔在旁边说，我们的巴士已经过去两班了。'}],
  ['Evening post',{day:21,title:'赶上末班收信',caption:'before the last collection',note:'出门前把邮票贴反了，索性在旁边又画了一颗星。邮筒上戴着厚厚的雪帽子，信掉进去的声音很轻，我站了一会儿才往家走。'}],
  ['Frosted window',{day:1,title:'水开以前',caption:'ice flowers, before the kettle',note:'七点十分，我把蕾丝帘撩起一角，在霜花上画了一颗星。等我端着热茶回来，星星化了，只剩玻璃下面的一小滴水。'}],
  ['Tree market',{day:8,title:'挑一棵歪歪的小树',caption:'walking the little fir home',note:'红棚子底下有一排长得笔直的冷杉，我偏偏挑中了歪头的那棵。抱它上电车时，松针扎进了我的围巾，回家脱下来还香着。'}],
  ['Wrapping table',{day:16,title:'第三次打好的蝴蝶结',caption:'one last bow',note:'我给内尔包蓝围巾，牛皮纸偏短了一指，只好找块格纹布把角补上。丝带重系了三次，这回两只耳朵终于差不多大了。'}],
  ['Christmas Eve supper',{day:24,title:'盘子先留着',caption:'when we finally sat down',note:'内尔带来的梨子蛋糕只剩几粒碎屑，橘子皮还摊在红格桌布上。我本来起了身要收盘子，见蜡烛还有一截，又坐了回去。'}],
  ['Christmas morning',{day:25,title:'他挑中了包装纸',caption:'he kept the wrapping paper',note:'我拆开礼物去倒茶，回来时，橘猫已经把粉色薄纸踩成了一个窝。我蹲下去拍照，他抬起一只爪子，差点搭到镜头上。'}],
  ['The tree at night',{day:24,title:'留一盏树灯',caption:'after we put the lights on',note:'吃过晚饭，我把客厅的灯一盏盏关掉，只留下树上这串。树梢还是朝着我的椅子歪，我又坐了一会儿，直到窗玻璃里只看得见那颗星。'}]
]);
// Keep the original asset identifiers while presenting the new journal copy.
for(const [name,title,caption,note] of [
  ['Frosted window','水开以前','窗边的清晨','七点十分，我撩起窗帘，在霜花上画了一颗星。等茶泡好，它已经化成玻璃上的一滴水。'],
  ['Glass studio','金箔上的指印','玻璃还暖着','我扶着细杆，慢慢转动玻璃球。金线画歪了，指尖又碰到了金箔。师傅说，就让那枚指印留着吧。'],
  ['Tree market','带回家的小树','集市归途','我挑了那棵有点歪的小树。坐电车回家时，围巾上沾满了松针的清香。'],
  ['Snow train window','再绕一圈','橱窗里的车站','小火车正好出站，车厢里亮着五扇窗。我们数了三圈，才想起要赶车回家。'],
  ['Wrapping table','第三次打结','折纸的下午','蓝围巾叠好放进纸包，包装纸却短了一截。用格纹布补上，重新打了一个结。'],
  ['Evening post','寄信的傍晚','一封窗边来信','邮筒顶上积了一层雪。信落进去的声音很轻，我站了一会儿才往家走。'],
  ['Christmas Eve supper','灯下晚餐','吃饭的时候','内尔带来的梨子蛋糕只剩几粒碎屑。我们聊着天，忘了看钟。'],
  ['The tree at night','留一盏灯','晚饭以后','我把客厅的灯关掉，只留树上那串灯。坐了一会儿，窗玻璃里映着一点暖光。'],
  ['Christmas morning','纸上的小窝','安静的早晨','我去倒茶，回来时橘猫已经把薄纸踩成了一个窝。它抬起爪子，差点碰到镜头。']
]){
  const photo=photographs.get(name);Object.assign(photo,{title,caption,note});
}
const letterName='Letter to next December';
const envelopeName='Sealed pine envelope';
const letter={
  day:25,title:'给明天的自己',salutation:'亲爱的我，',
  paragraphs:[
    '今天留下了一些小东西。窗边的茶、纸包上的结，还有晚饭后没有收起的盘子。',
    '明天如果天气好，就再去走走。路过喜欢的地方，记得停下来看看。'
  ],signature:'明天见，自己'
};

const winterLetter={day:21,title:'寄给内尔的窗边座位',salutation:'内尔，',
  paragraphs:['明天来早一点吧。靠窗的座位给你留着。','我把今天的色卡夹在手记里，见面时一起看看。'],signature:'等你的，米娅'};
const atticCard={day:25,title:'留给明天的色卡',salutation:'给明天的自己，',
  paragraphs:['酒红、暖金和灰绿已经排好。把喜欢的颜色夹在这一页。','下次翻开时，再记下新的风味与灵感。'],signature:'今天先收好了。'};
const isEnvelope=name=>name===envelopeName||name==='Winter airmail';
function element(tag,cls,text){
  const el=document.createElement(tag);
  if(cls)el.className=cls;
  if(text)el.textContent=text;
  return el;
}
function action(label,cls){
  const button=element('button',cls,label);button.type='button';return button;
}
export function createMemoryReader(motionOn,invalidate,neighbors){
  const dialog=element('dialog','memory-reader');
  const panel=element('div','memory-reader-panel'),header=element('div','memory-reader-header');
  const heading=element('h2','memory-reader-title'),date=element('time','memory-reader-date');
  heading.id='memory-reader-title';dialog.setAttribute('aria-labelledby',heading.id);
  header.append(date,heading);
  const frame=element('div','memory-reader-frame'),card=element('div','memory-reader-card');
  const front=element('div','memory-reader-face memory-reader-front'),back=element('article','memory-reader-face memory-reader-back');
  const print=element('canvas','memory-reader-print');
  print.setAttribute('role','img');front.append(print);card.append(front,back);frame.append(card);
  const footer=element('div','memory-reader-actions'),flip=action('翻到背面','memory-reader-flip'),putAway=action('放回手记','memory-reader-return');
  const next=action('同页下一件','memory-reader-next');next.hidden=true;
  footer.append(flip,next,putAway);panel.append(header,frame,footer);dialog.append(panel);document.body.append(dialog);
  let active=null,reverse=false,opener=null,backdropDown=false,video=null,filmSource=null,cat=null,unfold=0;
  function syncMotion(){
    const run=dialog.open&&!reverse&&motionOn()&&!document.hidden;
    if(video){if(run)playFilm(video);else video.pause()}
    if(cat)cat.style.animationPlayState=run?'running':'paused';
  }
  function removeFilm(){
    if(video){
      if(filmSource&&video.readyState>=2)filmSource.live.playhead=video.currentTime;
      video.pause();video.removeAttribute('src');video.load();video.remove();video=null;filmSource=null;
    }
    cat?.remove();cat=null;clearTimeout(unfold);
  }
  function canRead(name){return cocktailByName.has(name)||photographs.has(name)||name===letterName||isEnvelope(name)}
  function turn(over){
    reverse=over;
    frame.dataset.reverse=String(over);
    front.setAttribute('aria-hidden',String(over));back.setAttribute('aria-hidden',String(!over));
    back.inert=!over;
    flip.setAttribute('aria-pressed',String(over));
    if(isEnvelope(active))flip.textContent=over?'收回信封':'拆开信封';
    else if(active===letterName)flip.textContent=over?'看原信':'读这封信';
    else flip.textContent=over?'看照片正面':'翻到背面';
    if(over)back.scrollTop=0;
    syncMotion();
  }
  function fillBack(memory,isLetter){
    const mark=element('div','memory-reader-mark');
    const day=String(memory.day).padStart(2,'0');
    mark.append(element('span','memory-reader-mark-month',memory.card?'NO.':'DEC'),element('strong','',day));
    mark.setAttribute('aria-hidden','true');
    const writing=element('div','memory-reader-writing');
    if(isLetter){
      writing.append(element('p','memory-reader-salutation',memory.salutation));
      for(const paragraph of memory.paragraphs)writing.append(element('p','',paragraph));
      writing.append(element('p','memory-reader-signature',memory.signature));
    }else{
      writing.append(element('p','',memory.note),element('p','memory-reader-inscription',memory.caption));
      if(memory.recipe){
        writing.append(element('h3','memory-reader-recipe-title','配方'),
          element('p','',memory.recipe[0]),
          element('h3','memory-reader-recipe-title','制作记录'),
          element('p','',memory.recipe[1]));
      }
      if(memory.url){
        const link=element('a','memory-reader-inscription',memory.reference||'风味参考');
        link.href=memory.url;link.target='_blank';link.rel='noopener noreferrer';writing.append(link);
      }
    }
    back.replaceChildren(mark,writing);
    back.setAttribute('aria-label',isLetter?memory.title:'照片背面的手记');
    back.tabIndex=isLetter?0:-1;
  }
  function open(source){
    if(!canRead(source?.name)||!source.cut)return false;
    removeFilm();active=source.name;
    next.hidden=neighbors().length<2;
    const isLetter=isEnvelope(active)||active===letterName,memory=source.reading??(active==='Winter airmail'?winterLetter:active===envelopeName?atticCard:isLetter?letter:photographs.get(active));
    const stamp=String(memory.day).padStart(2,'0');
    heading.textContent=memory.title;
    date.textContent=memory.card?'风味笔记  ·  No. '+stamp:'DEC '+stamp+'  ·  2026';
    if(memory.card)date.removeAttribute('datetime');else date.dateTime='2026-12-'+stamp;
    dialog.dataset.kind=isLetter?'letter':memory.card?'card':'photo';
    print.width=source.cut.width;print.height=source.cut.height;
    print.getContext('2d').drawImage(source.cut,0,0);
    print.setAttribute('aria-label',active===envelopeName?'酒红色信封，封口上压着金色蜡印。':isLetter?memory.title:memory.title+'。'+memory.caption);
    if(source.live?.url){
      filmSource=source;video=makeFilm(source);video.className='memory-reader-film';
      if(!source.live.poster){
        const [x,y,w,h]=source.live.rect,c=document.createElement('canvas');c.width=w;c.height=h;
        c.getContext('2d').drawImage(source.cut,x,y,w,h,0,0,w,h);source.live.poster=c.toDataURL('image/webp',.86);
      }
      video.poster=source.live.poster;
      const [x,y,w,h]=source.live.rect;
      Object.assign(video.style,{left:100*x/print.width+'%',top:100*y/print.height+'%',width:100*w/print.width+'%',height:100*h/print.height+'%'});
      front.append(video);
      if(active==='Christmas morning'){
        cat=new Image();cat.src=tabbyUrl;cat.alt='踩出相纸边缘的橘猫';cat.className='memory-reader-cat';front.append(cat);
      }
    }
    frame.style.setProperty('--mr-ratio',String(print.width/print.height));
    frame.style.setProperty('--mr-width',print.width+'px');
    fillBack(memory,isLetter);turn(active===letterName);
    if(!dialog.open){opener=document.activeElement;dialog.showModal()}
    syncMotion();invalidate();
    if(isEnvelope(active)&&motionOn())unfold=setTimeout(()=>{if(dialog.open&&!reverse)turn(true)},1750);
    flip.focus({preventScroll:true});
    return true;
  }
  next.addEventListener('click',()=>{
    const items=neighbors(),i=items.findIndex(item=>item.name===active);
    if(items.length){open(items[(i+1)%items.length]);next.focus({preventScroll:true})}
  });
  flip.addEventListener('click',()=>{clearTimeout(unfold);turn(!reverse)});
  putAway.addEventListener('click',()=>dialog.close());
  dialog.addEventListener('pointerdown',event=>{backdropDown=event.target===dialog});
  dialog.addEventListener('click',event=>{if(backdropDown&&event.target===dialog)dialog.close();backdropDown=false});
  dialog.addEventListener('keydown',event=>{
    // Keep shortcuts on the underlying binder from also acting on a lifted print.
    event.stopPropagation();
    if(event.key==='Escape'){event.preventDefault();dialog.close()}
  });
  dialog.addEventListener('close',()=>{
    removeFilm();active=null;invalidate();
    if(opener?.isConnected)opener.focus({preventScroll:true});
    opener=null;
  });
  return {canRead,open,syncMotion,isOpen:()=>dialog.open};
}
