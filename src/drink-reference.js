import {write,rule,star} from './journal-paper.js';

const alcohol=[
  ['啤酒','2.5–8%','麦芽香、酒花苦味，有气泡'],
  ['葡萄酒','8.5–15%','红葡萄酒有单宁，白葡萄酒酸爽'],
  ['起泡酒','8–13%','细密气泡，酸度清爽'],
  ['黄酒','8–20%','米香、焦糖香，口感醇厚'],
  ['清酒','12–17%','米香与果香，口感干净'],
  ['梅酒／果酒','6–15%','果香酸甜，糖感明显'],
  ['白酒','35–68%','浓香、酱香、清香各具特色'],
  ['威士忌','40–60%','橡木、香草、焦糖，或带烟熏味'],
  ['白兰地','35–43%','葡萄、干果与橡木香，圆润'],
  ['伏特加','37.5–50%','风味相对中性、纯净'],
  ['金酒','37.5–47%','杜松子与草本香'],
  ['朗姆酒','37.5–55%','甘蔗、青草或焦糖香'],
  ['龙舌兰酒','38–55%','植物、青椒香，部分带烟熏味'],
  ['利口酒','15–35%','甜香浓，常见水果与草本风味'],
  ['鸡尾酒','约 5–35%','风味和酒精度随配方变化'],
  ['预调酒','3–8%','常见果味或茶味，偏甜、有气泡']
];
const drinks=[
  ['绿茶','75–85°C','清香鲜爽，微涩；不宜久闷'],
  ['红茶','90–95°C','甜香醇和，可搭配牛奶'],
  ['乌龙茶','85–95°C','花果香或焙火香，可多次冲泡'],
  ['普洱／黑茶','95–100°C','陈香醇厚，注意储存条件'],
  ['花草茶／凉茶','草本类','通常无咖啡因，留意添加糖'],
  ['咖啡','90–96°C','浅烘偏花果酸香，深烘偏坚果香'],
  ['瓶装水','补水','无糖、无能量'],
  ['气泡水／苏打水','气泡类','清爽有气泡，留意钠含量'],
  ['碳酸饮料','气泡类','酸甜有气泡，留意糖与咖啡因'],
  ['果汁','果香类','酸甜；即使纯果汁也含糖'],
  ['奶茶','奶茶类','奶香、茶香，留意添加糖'],
  ['牛奶／酸奶','乳制品','含蛋白质、钙和乳糖'],
  ['植物奶','植物类','豆香、谷物或坚果香，留意过敏原']
];

export function drawDrinkReference(g,page){
  const rows=page===0?alcohol:drinks,title=page===0?'酒类风味速览':'饮料风味速览';
  const ink='#33463b',body='#514c43',accent='#944449';
  write(g,'风味笔记',84,65,'500 24px "Microsoft YaHei", sans-serif',accent);
  write(g,title,80,151,'500 72px "KaiTi", "STKaiti", "SimSun", serif',ink);
  rule(g,84,176,905,176,accent,2);star(g,916,151,10,'#ad8a57');
  const step=page===0?68:83,start=200;
  for(const [i,[name,detail,description]] of rows.entries()){
    const y=start+i*step;
    write(g,name,84,y+26,'500 32px "Microsoft YaHei", "SimSun", serif',ink);
    write(g,detail,85,y+52,'400 23px "Microsoft YaHei", sans-serif',accent);
    g.font='400 30px "KaiTi", "STKaiti", "SimSun", serif';
    const size=g.measureText(description).width>590?27:30;
    write(g,description,322,y+34,`400 ${size}px "KaiTi", "STKaiti", "SimSun", serif`,body);
    rule(g,84,y+step-4,914,y+step-4,'#8f775536',1.4);
  }
  write(g,`风味笔记  ·  ${page+1}`,86,1326,'400 21px "Microsoft YaHei", sans-serif',accent);
}
