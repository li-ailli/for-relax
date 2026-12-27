import data from './cocktail-data.json';
import recipes from './recipe-data.json';

const files=import.meta.glob('../assets/life/cocktail-cards/*.webp',{eager:true,query:'?url',import:'default'});
// Keep the old print IDs readable in layouts already saved in this browser.
const legacy=['Frosted window','Tree market','Wrapping table','Christmas Eve supper',
  'Christmas morning','The tree at night','Glass studio','Snow train window','Evening post'];
const ibaSlugs={3:'mojito',5:'old-fashioned',8:'dry-martini',9:'negroni',10:'manhattan',11:'whiskey-sour',
  12:'daiquiri',13:'moscow-mule',15:'singapore-sling',19:'bloody-mary',26:'sidecar',
  29:'rusty-nail',33:'bees-knees'};
const liquorSlugs={5:'bourbon-old-fashioned',14:'gin-and-tonic',16:'aperol-spritz',17:'bellini',
  18:'mimosa',20:'screwdriver',21:'white-russian',22:'gin-fizz',23:'tom-collins-2',
  24:'tequila-sunrise',25:'paloma',27:'french-75-2',28:'godfather',30:'penicillin',
  31:'the-last-word',32:'the-paper-plane',34:'blue-hawaii',35:'pimms-cup',36:'pink-lady',37:'grasshopper'};
const ibaNewSlugs={38:'black-russian',39:'cuba-libre',40:'sea-breeze',43:'hanky-panky',
  44:'clover-club',49:'champagne-cocktail',51:'sazerac',52:'vieux-carre',
  53:'corpse-reviver-2',55:'mary-pickford',56:'hemingway-special'};
function referenceFor(number){
  if(number===7)return 'https://polmoswarszawa.pl/strona/index.php/produkty/spirytusy';
  if(number===36)return 'https://www.liquor.com/pink-lady-cocktail-recipe-5217012';
  if(ibaSlugs[number])return 'https://iba-world.com/iba-cocktail/'+ibaSlugs[number]+'/';
  if(ibaNewSlugs[number])return 'https://iba-world.com/iba-cocktail/'+ibaNewSlugs[number]+'/';
  if(liquorSlugs[number])return 'https://www.liquor.com/recipes/'+liquorSlugs[number]+'/';
  return null;
}
export const cocktailCards=data.map(([number,title,english,note],i)=>({
  number,name:legacy[i]??'cocktail-'+String(number).padStart(2,'0'),
  reading:{day:number,title,caption:english,note,card:true,recipe:recipes[number],
    url:referenceFor(number),reference:number===7?'参考 · Polmos':(ibaSlugs[number]||ibaNewSlugs[number])?'参考 · IBA':liquorSlugs[number]?'参考 · Liquor.com':''}
}));
export const cocktailByName=new Map(cocktailCards.map(c=>[c.name,c]));

export async function loadCocktailCards(canvas){
  return Promise.all(cocktailCards.map(async ({number,name,reading})=>{
    const file='card-'+String(number).padStart(2,'0')+'.webp';
    const image=new Image();
    image.src=files['../assets/life/cocktail-cards/'+file];
    await image.decode();
    const cut=canvas(image.naturalWidth,image.naturalHeight);
    cut.getContext('2d').drawImage(image,0,0);
    return {name,label:reading.title,category:'photos',size:.46,cut,reading};
  }));
}
