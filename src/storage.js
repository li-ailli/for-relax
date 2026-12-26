import {faceOrder} from './edition.js';
import {defaults,sources,register,photoCut} from './art.js';
import {stickerReplacements} from './drink-stickers.js';
import {cocktailByName} from './cocktail-cards.js';
const photoLibrary='night-kitchen';
const layoutKey='december-book-layout-v1';
let opening;
function database(){
  if(!opening)opening=new Promise((resolve,reject)=>{
    const req=indexedDB.open(photoLibrary,1);
    req.onupgradeneeded=()=>req.result.createObjectStore('photos',{keyPath:'name'});
    req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);
  });
  return opening;
}
export async function loadPhotos(){
  const db=await database();
  const photos=await new Promise((resolve,reject)=>{
    const req=db.transaction('photos').objectStore('photos').getAll();req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);
  });
  for(const p of photos.sort((a,b)=>b.time-a.time)){
    try{register(p.name,{category:'photos',label:p.label,size:.54,time:p.time,own:true},await photoCut(p.blob))}catch{/* A damaged image must not prevent the other pages from opening. */}
  }
}
export async function storePhoto(name,label,blob,time){
  const db=await database();
  await new Promise((resolve,reject)=>{
    const tx=db.transaction('photos','readwrite');tx.objectStore('photos').put({name,label,blob,time});
    tx.oncomplete=resolve;tx.onerror=tx.onabort=()=>reject(tx.error);
  });
}
const legacyDays=['01','08','16','24','25'];
const oldLeaves={'01':[0,1],'05':[10,11],'08':[2,3],'12':[12,13],'16':[4,5],'21':[14,15],'24':[6,7],'25':[8,9]};
export function readLayout(){
  const layout=defaults();
  try{
    const value=JSON.parse(localStorage.getItem(layoutKey));
    if(!Array.isArray(value?.faces))return layout;
    const leaves=(value.version>=3)?value.leaves:
      value.version===1?legacyDays.flatMap(day=>oldLeaves[day]):
      value.version===2&&Array.isArray(value.days)?value.days.flatMap(day=>oldLeaves[day]||[]):null;
    if(!Array.isArray(leaves)||leaves.length!==value.faces.length)return layout;
    for(const [index,leaf] of faceOrder.entries()){
      const saved=leaves.indexOf(leaf),rows=value.faces[saved];
      if(saved>=0&&Array.isArray(rows))layout[index]=rows.flatMap(r=>{
        if(!r||typeof r.id!=='string'||!['x','y','w','h','angle'].every(k=>Number.isFinite(r[k]))||r.w<=0||r.h<=0)return [];
        const name=stickerReplacements.get(r.name)||r.name,source=sources.get(name);
        if(!source)return [];
        if(cocktailByName.has(name))return [{...r,name,h:r.w*source.cut.height/source.cut.width}];
        if(name===r.name)return [r];
        const w=Math.min(r.w,.43,.43*source.cut.width/source.cut.height);
        return [{...r,name,w,h:w*source.cut.height/source.cut.width}];
      });
    }
    if(value.version<7){
      const printed=defaults();
      const migrated=printed.map((cards,index)=>{
        if(faceOrder[index]<2)return layout[index];
        // Keep personal uploads and any decorations that fit outside the cards.
        const extras=layout[index].filter(row=>{
          const source=sources.get(row.name);
          if(cocktailByName.has(row.name)||row.id.startsWith('cocktail-')||row.id.startsWith('december-')||row.id.startsWith('mount-'))return false;
          if(source?.own)return true;
          return !cards.some(card=>Math.abs(card.x-row.x)<(card.w+row.w)/2+.025&&
            Math.abs(card.y-row.y)<(card.h+row.h)/2+.025);
        });
        return [...cards,...extras];
      });
      try{saveLayout(migrated)}catch{/* Storage may be unavailable. */}
      return migrated;
    }
    return layout;
  }catch{/* The printed edition is available without browser storage. */}
  return defaults();
}
export function saveLayout(faces){localStorage.setItem(layoutKey,JSON.stringify({version:7,leaves:faceOrder,faces}))}
