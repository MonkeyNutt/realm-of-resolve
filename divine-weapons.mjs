import {weapons,named} from "./weapon-catalog.mjs";
export const title="Arsenal of Eternity";
export const designs=[...weapons.values()].filter(d=>d.group==="divine");
export const goals=[
 ["quests","Completed activities",500,1500,3500,7500,15000],
 ["active","Active days",150,300,600,1000,1500],
 ["perfect","Perfect Days",150,300,500,750,1000],
 ["legendary","Legendary activities",150,350,750,1250,2000]
].flatMap(([key,label,...values])=>values.map(n=>({key,label,n,id:key+"-"+n})));
export function owned(g){
 const ids=new Set();
 for(const it of [...g.gear||[],...Object.values(g.worn||{}),...(g.home?.pieces||[]).map(p=>p.gear)]){
   if(it?.slot!==5)continue;
   const d=weapons.get(it.weaponId)||named.get(it.name);
   if(d?.group==="divine")ids.add(d.id);
 }
 return ids;
}
export function complete(g){
 if(!g.eternalArsenal&&owned(g).size===designs.length)g.eternalArsenal=true;
}
export function available(g,i){
 const goal=goals[i];
 return !!goal&&!claimed(g,i)&&g.sanctuary?.progress?.[goal.key]>=goal.n;
}
export function claimed(g,i){
 return i===0?g.workshop?.claims?.includes(0)||owned(g).has("dawnkeeper"):
   !!g.divineWeapons?.[goals[i]?.id];
}
export function claim(g,i,key){
 if(!Number.isInteger(i)||!available(g,i))return false;
 const d=weapons.get(key);
 if(d?.group!=="divine"||(i===0)!==(key==="dawnkeeper")||owned(g).has(key)||
   Object.values(g.divineWeapons||{}).includes(key))return false;
 if(i===0){
   if(!g.workshop?.claims)return false;
   g.workshop.claims.push(0);
 }
 else (g.divineWeapons??={})[goals[i].id]=key;
 g.gear.push({name:d.name,weaponId:key,slot:5,tier:4,world:5,stat:0,power:0,lv:1,up:0,set:"Astral",cosmetic:true,unique:true});
 complete(g);return true;
}
