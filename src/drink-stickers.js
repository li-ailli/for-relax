const files=import.meta.glob('../assets/life/stickers/*.webp',{eager:true,query:'?url',import:'default'});
const stickers=[
  ['spoon','吧勺',.34],['mint','薄荷叶',.32],['ice','冰块',.25],
  ['rocks-glass','古典杯',.38],['jigger','量酒器',.31],['stem-glass','马天尼杯',.38],
  ['lemon','柠檬片',.27],['shaker','摇酒壶',.37],['cherry','樱桃签',.32],
  ['orange-peel','橙皮',.29],['bottle','琥珀瓶',.38],['cork','软木塞',.25],
  ['straw','条纹吸管',.30],['tongs','夹子',.30],['umbrella','纸伞',.31],
  ['lime','青柠片',.26],['ornate-label','复古瓶饰',.43]
];
export const stickerReplacements=new Map([
  ['Pressed fir sprig','mint'],['Velvet bow','orange-peel'],['Brass sleigh bells','jigger'],
  ['Rose glass bauble','rocks-glass'],['Gingerbread friend','cherry'],['Knitted mittens','shaker'],
  ['Dried orange wheel','lemon'],['Candy cane','straw'],['Mercury ornament','stem-glass'],
  ['Platform clock','ice'],['Robin postage','lime'],['Fir postage','mint'],
  ['Midnight postage','ornate-label'],['Winter postage','cork']
].map(([old,id])=>[old,'sticker-'+id]));

export async function loadDrinkStickers(canvas){
  return Promise.all(stickers.map(async ([id,label,size])=>{
    const image=new Image();image.src=files[`../assets/life/stickers/${id}.webp`];await image.decode();
    const cut=canvas(image.naturalWidth,image.naturalHeight);
    cut.getContext('2d').drawImage(image,0,0);
    return {name:'sticker-'+id,label,category:'stickers',size,cut};
  }));
}
