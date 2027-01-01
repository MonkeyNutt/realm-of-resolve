import {bossSets,ready,positions,known,count} from "./armor.mjs";
import {season} from "./weapon-loot.mjs";
import {item,state,affordable} from "./workshop.mjs";

export const tiers=["Common","Uncommon","Rare","Epic"];
const weights=[1,1.5,2,2.5,3,5,1];
const local=d=>Number(d.visual.origin.replace("!",""))||0;
const exclusive=d=>d.visual.origin.startsWith("!");
const pending=(g,p)=>known(g,p)||g.run?.items?.some(it=>it.armorId===p.id);
const pool=(world,tier,dungeon)=>ready.filter(d=>d.group==="standard"&&d.tier===tiers[tier]&&
 (d.visual.origin==="*"||local(d)===world&&(dungeon||!exclusive(d))));
const pick=(list,x)=>list[Math.floor(x*list.length)];
function choosePart(g,d,x){
 const missing=d.parts.filter(p=>!pending(g,p));
 const weight=weights[6-missing.length];
 let v=x*(6+(weight-1)*missing.length);
 return d.parts.find(p=>(v-=missing.includes(p)?weight:1)<0)??d.parts.at(-1);
}
export function outfitItem(p,world=local(p.set)){
 return {...item(p.name,p.slot,tiers.indexOf(p.set.tier),world),armorId:p.id};
}
// Keep the original roll for whether gear is armor. Split an already uniform
// ticket into set and weighted piece, without consuming extra combat RNG.
export function dress(g,it,x,dungeon=false){
 if(!positions.includes(it.slot)||it.tier>3)return it;
 const choices=pool(it.world,it.tier,dungeon);
 if(!choices.length)return it;
 const roll=x*choices.length,d=choices[Math.floor(roll)];
 const p=choosePart(g,d,roll%1);
 return {...it,name:p.name,slot:p.slot,armorId:p.id};
}
export const seasonalSet=(g,tier)=>ready.find(d=>d.group==="seasonal"&&d.family===season(g)&&d.tier===tiers[tier]);
// Completed sets retain one fifth of their weight until the entire pool is complete.
export function bossArmor(g,x,choice,part){
 if(x>=.12)return seasonalDrop(g,x,choice);
 const pool=bossSets[g.run.world];
 const missing=pool.map(d=>d.parts.filter(p=>!pending(g,p)));
 const weights=[35,30,20,15].map((v,i)=>missing[i].length?5*v:v);
 let n=choice*weights.reduce((a,b)=>a+b);
 const i=weights.findIndex(v=>(n-=v)<0);
 return outfitItem(pick(missing[i].length?missing[i]:pool[i].parts,part),g.run.world);
}
export function seasonalDrop(g,x,choice){
 if(x<.12||x>=.17)return;
 const d=seasonalSet(g,3);
 const missing=d.parts.filter(p=>!pending(g,p));
 if(missing.length)return outfitItem(pick(missing,choice),g.run.world);
 return dress(g,item("",0,3,g.run.world),choice);
}
export function arrivals(g){
 const day=Math.floor(Date.parse(g.day+"T00:00:00Z")/86400000);
 const a=g.armor;
 const stock=tiers.slice(0,day%5===0?3:2).map((tier,i)=>{
  const list=ready.filter(d=>d.group==="standard"&&d.tier===tier&&!exclusive(d)&&local(d)<=(g.won||0));
  const partial=list.filter(d=>count(g,d)>0&&count(g,d)<6);
  const target=day%3===0&&partial.length;
  const options=target?partial:list;
  if(!options.length)return null;
  const d=options[(day+i*17)%options.length];
  const parts=d.parts.filter(p=>!target||!known(g,p));
  return {p:parts[(Math.floor(day/options.length)+i)%parts.length],price:[12,24,52][i],key:"standard"+i};
 }).filter(Boolean);
 // Selection must not rotate after buying the featured missing piece.
 if(a&&a.arrivals?.day!==g.day)a.arrivals={day:g.day,ids:stock.map(o=>o.p.id)};
 if(a)for(const [i,o] of stock.entries()){
  const old=ready.find(d=>d.id===a.arrivals.ids[i]?.split(".")[0]);
  const p=old?.parts.find(p=>p.id===a.arrivals.ids[i]);
  if(p&&old.group==="standard"&&!exclusive(old)&&old.tier===tiers[i]&&local(old)<=(g.won||0))o.p=p;
 }
 return stock.concat(seasonalSet(g,1).parts.map(p=>({p,price:24,key:p.id})));
}
export function recipes(g,world){
 const result=[],active=seasonalSet(g,2);
 for(const d of ready){
  const seasonal=d===active;
  if(!seasonal&&(d.group!=="standard"||exclusive(d)||d.tier==="Epic"||local(d)!==world||world>(g.won||0)||!count(g,d)))continue;
  for(const p of d.parts){
   const discount=!seasonal&&count(g,d)===5&&!known(g,p);
   const cost=d.tier==="Rare"?[2,2,1]:d.tier==="Uncommon"?[3,2,0]:[4,1,0];
   if(discount)cost[0]--;
   result.push({world:local(d),p,cost,discount,seasonal});
  }
 }
 return result;
}
export function trade(g,op,id,world){
 if(g.run?.fight||!g.armor)return false;
 const shop=state(g);
 if(op==="purchase"){
  const offer=arrivals(g).find(o=>o.p.id===id);
  if(!offer||g.gold<offer.price)return false;
  if(shop.shopDay!==g.day){shop.sold=[];shop.shopDay=g.day}
  const key="armor."+offer.key;
  if(shop.sold.includes(key))return false;
  shop.sold.push(key);g.gold-=offer.price;
  g.gear.push(outfitItem(offer.p));
 }else if(op==="make"){
  const r=recipes(g,world).find(o=>o.p.id===id);
  if(!r||!affordable(shop,r.world,r.cost))return false;
  r.cost.forEach((v,i)=>{if(v)shop.stock[3*r.world+i]-=v});
  g.gear.push(outfitItem(r.p));
 }else return false;
 return true;
}
