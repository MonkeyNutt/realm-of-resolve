import {dress} from "./armor-loot.mjs";
import {claim} from "./divine-weapons.mjs";
import {canWear,protectedWeapon} from "./arsenal.mjs";
import {bond} from "./guild-life.mjs";
// Additive save data. Run cargo is only transferred on a successful extraction.
export const pools=[
 ["Mosswood","Goblin iron","Cave quartz"],["Grave ash","Ancient bone","Spectral silk"],
 ["Venomroot","Bog resin","Marsh opal"],["Glacial fur","Froststeel","Eternal ice"],
 ["Ashbloom","Obsidian","Embercore"],["Sky reed","Starsteel","Dragon scale"]
];
export const hues=["#8ce396","#cca4ff","#d9ef61","#7cdfff","#ff7440","#ffd563"];
export const relics=["Briarheart","Dirge","Serpent’s Kiss","Winterstar","Hellglass","Dawnsplitter"];
export const themes=["Briar","Hollow","Reed","Rime","Cinder","Astral"];
export const materials=pools.flat();
export const milestones=[
 ["Dawnkeeper",5,"quests",500],["Solar mantle",10,"active",180],["Crown of Resolve",0,"streak",365]
];
export function state(g){
 return g.workshop??={version:1,stock:{},owned:[],placed:{},presets:[],claims:[],rule:"keep",visits:[],plans:[],tier:1};
}
export function add(store,id,n=1){store[id]=(store[id]||0)+n}
export const count=store=>Object.values(store||{}).reduce((a,b)=>a+b,0);
export function cargo(r,type,n=1){
 const id=r.world*3+type;
 add(r.cargo??={},id,n);
 return materials[id]+" ×"+n;
}
export function sites(r,open){
 // Separate seed so gathering does not consume Sanctuary rolls.
 let seed=r.seed;
 const pick=n=>Math.floor(((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)*n);
 r.nodes={};
 const limit=r.pack?Number(pick(100)<65):1+pick(2);
 for(let i=0;i<limit&&open.length;i++)
   r.nodes[open.splice(pick(open.length),1)[0]]=pick(100)<8?2:pick(2);
}
export function gather(r,dist){
 const found=[];
 for(const [pos,type] of Object.entries(r.nodes||{})){
   if(dist(Number(pos),r.pos)>1)continue;
   found.push(cargo(r,type,r.pack||type===2?1:2));
   delete r.nodes[pos];
 }
 return found.join(" · ");
}
export function item(name,slot,tier,world){
 return {name,slot,tier,world,stat:0,power:0,lv:1,up:0,set:themes[world],cosmetic:true};
}
export const protectedItem=(g,it)=>!it||protectedWeapon(it)||relics.includes(it.name)||it.tier===4||it.locked||it.unique||it.achievement||it.displayed||
 Object.values(g.worn).includes(it)||state(g).presets.some(p=>p.ids.includes(it.uid)&&it.uid);
export const value=(it,special=false)=>[2,4,7,12,0][it.tier]+(special?1:0);
function recycle(g,it){
 const s=state(g);
 add(s.stock,(it.world??0)*3+(it.tier>=3?2:it.slot%2));
}
export function bank(g,r,cleared=true){
 const s=state(g);
 for(const [id,n] of Object.entries(r.cargo||{}))add(s.stock,id,n);
 for(let w=0;w<6;w++)if(s.stock[w*3+2]&&!s.plans.includes(w))s.plans.push(w);
 if(cleared&&s.accepted&&r.world===0)s.returned=true;
 for(const it of r.items){
   const duplicate=[...g.gear,...Object.values(g.worn)].some(a=>a&&a.tier===it.tier&&a.slot===it.slot&&
     (it.weaponId?a.weaponId===it.weaponId:it.armorId?a.armorId===it.armorId:a.name===it.name));
   if(!duplicate||protectedItem(g,it)||s.rule==="keep")g.gear.push(it);
   else if(s.rule==="sell")g.gold+=value(it);
   else recycle(g,it);
 }
}
import {weapons,shopStock,smith,otherPlans} from "./weapon-catalog.mjs";
import {choose,seasonal} from "./weapon-loot.mjs";
export function weapon(d,world=d.world??0){
 return {...item(d.name,5,d.tier,world),weaponId:d.id};
}
export function rewardItem(g,name,slot,tier,world,random){
 return slot===5?weapon(choose(g,world,tier,random())):dress(g,item(name,slot,tier,world),random());
}
export function offers(day,g={day}){
 const date=new Date(day+"T00:00:00Z"),index=Math.floor(date.getTime()/86400000);
 const world=index%6;
 const list=[item(themes[world]+" guard",6,1,world),item(themes[(world+1)%6]+" cowl",0,2,(world+1)%6)];
 if(date.getUTCDate()<=7){
   const season=Math.floor(date.getUTCMonth()/3);
   list.push(item(["Frostfall","Blossom","Sunwake","Harvest"][season]+" cape",10,3,[3,0,5,4][season]));
 }
 // Slot two stays reserved even when the cape is absent.
 shopStock.forEach((ids,i)=>list[3+i]=weapon(weapons.get(ids[index%ids.length])));
 list[5]=weapon(seasonal(g,1));
 return list;
}
export const prices=[24,52,95,12,24,32];
// station, design, gear slot or use, material cost, rarity, unlock
export const patterns=[
 ["forge","sabre",5,[1,1,0],1],
 ["forge","cuirass",1,[1,2,0],2],
 ["forge","pendant",7,[0,1,1],2],
 ["forge","blade glow","effect",[2,2,1],3,"contract"],
 ["forge","pick finish","tool",[2,1,0],1,"merchant"],
 ["wood","reading chair","chair",[2,0,0],1],
 ["wood","nest","nest",[2,1,0],1,"friend"],
 ["wood","garden lantern","lamp",[1,1,0],2],
 ["wood","pennant","banner",[2,0,1],3,"discovery"],
 ["brew","tonic","potions",[1,0,0],0],
 ["brew","ether","ether",[1,1,0],1],
 ["forge","circlet",0,[1,2,1],3,"activity"]
];
const extra=6*patterns.length;
export function recipeIds(world){
 return [...patterns.map((_,i)=>world*patterns.length+i),...otherPlans.flatMap((key,i)=>
   weapons.get(key).world===world?[extra+i]:[]),...(world===0?[extra+otherPlans.length]:[])];
}
export function recipe(g,id){
 if(id>=extra){
   const key=otherPlans[id-extra],d=key?weapons.get(key):seasonal(g,2);
   return {station:"forge",name:d.name,seasonal:d.seasonal,world:d.world??0,kind:5,cost:d.tier?[1,2,0]:[1,0,0],tier:d.tier,product:weapon(d)};
 }
 const s=state(g),world=Math.floor(id/patterns.length);
 const [station,label,kind,cost,tier,gate]=patterns[id%patterns.length];
 if(kind===5){
   const product=weapon(weapons.get(smith[world]));
   return {station,name:product.name,world,kind,cost,tier,product};
 }
 const name=themes[world]+" "+label;
 const need={contract:!s.paid&&"Complete First Delivery",merchant:!s.plans.includes("tool")&&"Buy the tool plan at the Item Shop",
 friend:s.visits.length<3&&bond(g,3)<2&&"Visit Fenwick on three different days",discovery:!s.plans.includes(world)&&"Extract a rare material",
 activity:g.total<25&&"Complete 25 activities"}[gate];
 return {station,name,world,kind,cost,tier,need,product:typeof kind==="number"?item(name,kind,tier,world):null};
}
export function affordable(s,world,cost){
 return cost.every((n,i)=>(s.stock[world*3+i]||0)>=n);
}
export const construction=[100,800,3500,12000];
export function buildCost(s){return [4,24,100,300].map(n=>[n,n,Math.floor(n/4)])[s.tier-1]}
export function act(g,op,id,now,label=""){
 const s=state(g),it=g.gear[id],day=g.day;
 if(op==="crafting"){
   if(!Number.isInteger(id)||id<0||id>extra+otherPlans.length)return;
   const {world,cost,need,kind,product}=recipe(g,id);
   if(need||!affordable(s,world,cost)||s.owned.includes(id))return;
   cost.forEach((n,i)=>{if(n)s.stock[world*3+i]-=n});
   if(product)g.gear.push(product);
   else if(["potions","ether"].includes(kind))g[kind]++;
   else s.owned.push(id);
 }else if(op==="place"){
   if(!s.owned.includes(id))return;
   const {kind}=recipe(g,id);
   if(s.placed[kind]===id)delete s.placed[kind];else s.placed[kind]=id;
 }else if(op==="stock"){
   const offer=offers(day,g)[id];
   if(!offer||g.gold<prices[id])return;
   if(s.shopDay!==day){s.sold=[];s.shopDay=day}
   if(s.sold.includes(id))return;
   g.gold-=prices[id];s.sold.push(id);g.gear.push(offer);
 }else if(op==="plan"){
   if(s.plans.includes("tool")||g.gold<15)return;
   g.gold-=15;s.plans.push("tool");
 }else if(op==="visit"){
   if(s.visits.includes(day))return;
   s.visits.push(day);
 }else if(op==="delivery"){
   if(s.paid)return;
   if(!s.accepted)s.accepted=true;
   else if(s.returned){s.paid=true;g.gold+=35}else return;
 }else if(op==="divine"){
   if(id===0)return claim(g,0,"dawnkeeper");
   if(!milestones[id]||s.claims.includes(id))return;
   const [name,slot,key,n]=milestones[id];
   if(!(g.sanctuary.progress[key]>=n))return;
   s.claims.push(id);g.gear.push({...item(name,slot,4,5),unique:true});
 }else if(op==="lock"){
   if(!it)return;
   it.locked=!it.locked;
 }else if(["salvage","sale","smithSale"].includes(op)){
   if(protectedItem(g,it))return;
   if(op==="salvage")recycle(g,it);
   else g.gold+=value(it,op==="smithSale"&&it.slot<=6);
   g.gear.splice(id,1);
 }else if(op==="policy"){
   if(!["keep","sell","salvage"].includes(id))return;
   s.rule=id;
 }else if(op==="saveLook"){
   if(!label.trim()||id<0||id>s.presets.length||id>=6)return;
   const ids=Object.values(g.worn).map(i=>i.uid??=crypto.randomUUID());
   s.presets[id]={name:label.trim().slice(0,24),ids,dye:g.dye,skin:g.skin,outfit:g.outfit};
 }else if(op==="deleteLook"){
   if(!s.presets[id])return;
   s.presets.splice(id,1);
 }else if(op==="applyLook"){
   const p=s.presets[id];
   if(!p||g.run?.fight)return;
   const bag=[...g.gear,...Object.values(g.worn)],items=p.ids.map(uid=>bag.find(a=>a.uid===uid));
   if(items.some(a=>!canWear(g,a)))return;
   g.worn=Object.fromEntries(items.map(a=>[a.slot,a]));g.gear=bag.filter(a=>!items.includes(a));
   Object.assign(g,{skin:p.skin,dye:p.dye,outfit:p.outfit});
 }else if(op==="build"){
   const w=s.tier-1,price=construction[w],cost=buildCost(s);
   if(!cost||s.finish||g.gold<price||!affordable(s,w,cost))return;
   cost.forEach((n,i)=>s.stock[w*3+i]-=n);
   g.gold-=price;s.finish=now+[2,8,24,48][w]*3600000;
 }else if(op==="complete"){
   if(!s.finish||now<s.finish)return;
   s.tier++;delete s.finish;
 }else return;
 return true;
}
