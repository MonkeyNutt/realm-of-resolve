import {arrivals,recipes as armorPlans,trade,tiers as armorTiers} from "./armor-loot.mjs";
import {known,count,pieces} from "./armor.mjs";
import {season} from "./weapon-loot.mjs";
import {armorStamp} from "./items.mjs";
import * as Gifts from "./divine-weapons.mjs";
import {roles} from "./weapon-catalog.mjs";
import {item,material,equipment} from "./items.mjs";
import * as W from "./workshop.mjs";
import {worlds} from "./dungeon.js";
import {rarity,colors,slots} from "./rules.js";
import {now} from "./sanctuary/time.mjs";

const esc=x=>String(x).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll('"',"&quot;");
const btn=(a,label,disabled=false)=>`<button data-a="${a}" ${disabled?"disabled":""}>${label}</button>`;
const nav=(a,label)=>btn("go "+a,label);
const list=(a,fn)=>a.map(fn).join("");
const grid=html=>'<div class="benchGrid">'+html+'</div>';
const row=html=>'<div class="benchRow">'+html+'</div>';
const hero=i=>`<canvas width="48" height="48" data-type="fitting" data-id="${i}"></canvas>`;
const tag=t=>`<small style="color:${colors[t]}">${rarity[t]}</small>`;
let world=0;
export function region(i){if(Number.isInteger(i)&&W.pools[i])world=i}
export function preview(g,id){
 let it;
 if(id<=-10){
   const [name,slot]=W.milestones[-id-10];
   it=W.item(name,slot,4,5);
 }else it=id<0?W.offers(g.day,g)[-id-1]:W.recipe(g,id).product;
 return it?{...g,worn:{...g.worn,[it.slot]:it}}:g;
}
function stock(s,w,cost){
 return row(list(W.pools[w],(mat,i)=>{
   const n=s.stock[w*3+i]||0;
   return cost&&!cost[i]?"":`<small class="matCount" style="color:${n<cost?.[i]?"#ff9982":W.hues[w]}">${material(w*3+i)}<span>${mat}</span><b>${n}${cost?"/"+cost[i]:""}</b></small>`;
 }));
}
function select(s){
 return grid(list(worlds,([name],i)=>btn("region "+i,name,i===world)))+
   '<h3>'+worlds[world][0]+'</h3>'+stock(s,world);
}
export function armorTrade(g,op,id){
 const p=pieces.get(id);
 if(!p||!trade(g,op,id,world))return;
 return count(g,p.set)===5&&!known(g,p)?p.set.name+" complete! · "+p.set.visual.effect:p.name+(op==="make"?" crafted":" purchased");
}
function armorList(g,shop){
 const s=W.state(g),list=shop?arrivals(g):armorPlans(g,world);
 const card=({p,price,key,cost,discount,world:w})=>{
  const sold=shop&&s.shopDay===g.day&&s.sold.includes("armor."+key);
  return '<article class="benchCard"><div class="line">'+armorStamp(p)+'<div>'+tag(armorTiers.indexOf(p.set.tier))+
    '<br>'+p.name+'<small> · '+(known(g,p)?"Collected":"Missing")+' · '+count(g,p.set)+'/6</small></div></div>'+
    (shop?btn("purchase "+p.id,sold?"Sold":price+" gold",sold||g.gold<price):
     (discount?"<small>Final piece · 20% fewer materials</small>":"")+stock(s,w,cost)+btn("make "+p.id,"Craft",!W.affordable(s,w,cost)))+'</article>';
 };
 const render=seasonal=>list.filter(o=>(o.p.set.group==="seasonal")===seasonal).map(card).join("");
 const regular=render(false);
 return '<details class="arStock" data-stock="seasonal"><summary>'+season(g)+' armor · '+(shop?"Item Shop":"Blacksmith")+'</summary>'+render(true)+'</details>'+
 '<details class="arStock" data-stock="regular"><summary>'+(shop?"Armor arrivals":"Discovered armor · "+worlds[world][0])+'</summary>'+
 (regular||"<small>Discover a craftable piece from this region to reveal its recipes.</small>")+'</details>';
}
function recipes(g,station){
 const s=W.state(g);
 return select(s)+(["forge","studio"].includes(station)?armorList(g,false):"")+list(W.recipeIds(world),id=>{
   const r=W.recipe(g,id);
   if(station!=="studio"&&station!==r.station)return "";
   const owned=s.owned.includes(id);
   return `<article class="benchCard"><div class="line">${r.product?hero(id):'<canvas width="48" height="48" data-type="design" data-id="'+id+'"></canvas>'}<div class="grow"><b>${r.product?equipment(r.product):item(r.kind==="potions"?"potion":r.kind)}${r.name}${r.seasonal?" · Seasonal":""}</b><br>${tag(r.tier)} · ${r.product?slots[r.kind]:r.kind}</div></div>
    ${owned?g.home&&["chair","nest","lamp","banner"].includes(r.kind)?nav("residence","Place from storage"):btn("place "+id,s.placed[r.kind]===id?"Put away":"Display"):r.need?"<small>"+r.need+"</small>":
     stock(s,world,r.cost)+btn("crafting "+id,"Craft",!W.affordable(s,world,r.cost))}</article>`;
 });
}
export function market(g){
 const s=W.state(g);
 return armorList(g,true)+`<h3>Today's arrivals</h3><small>One of each per day · ${item("gold")}${g.gold} gold</small>`+
 list(W.offers(g.day,g),(it,i)=>{
   const sold=s.shopDay===g.day&&s.sold.includes(i);
   return '<article class="benchCard"><div class="line">'+hero(-i-1)+'<div>'+tag(it.tier)+'<br>'+equipment(it)+it.name+(i===2||i===5?" · Seasonal":"")+'</div></div>'+
    btn("stock "+i,sold?"Sold":item("gold")+W.prices[i]+" gold",sold||g.gold<W.prices[i])+'</article>';
 })+(s.plans.includes("tool")?"":btn("plan","Pick finish recipe · 15 gold",g.gold<15));
}
export function delivery(g){
 const s=W.state(g);
 return '<h3>First Delivery</h3><small>Extract from Goblin Caves after accepting. Earn 35 gold and blade glow recipes.</small>'+
 btn("delivery",s.paid?"Delivered":s.returned?"Turn in":s.accepted?"Awaiting extraction":"Accept contract",s.paid||(s.accepted&&!s.returned));
}
export function goods(g){
 const s=W.state(g);
 return '<h3>Furnishings & effects</h3>'+ (list(s.owned,id=>{
   const r=W.recipe(g,id);
   if(g.home&&["chair","nest","lamp","banner"].includes(r.kind))return nav("residence",r.name+" · House");
   return btn("place "+id,r.name+" · "+(s.placed[r.kind]===id?"Put away":"Display"));
 })||"<small>Craft furnishings at the Carpenter and finishes at the Blacksmith.</small>")+
 (s.tier>=2?nav("studio","Home workshop"):nav("wood","Restore house to open workshop"));
}
function build(g,s){
 if(s.tier===5)return "<b>Estate of Resolve</b>";
 const w=s.tier-1,left=s.finish-now();
 if(s.finish)return left>0?btn("checkBuild","Refresh · "+Math.ceil(left/60000)+" min remaining"):btn("complete","Finish construction");
 const price=W.construction[w],cost=W.buildCost(s);
 return '<h3>'+["Restored Cottage","Adventurer’s Home","Hero’s Manor","Estate of Resolve"][w]+'</h3>'+
 stock(s,w,cost)+btn("build","Build · "+price+" gold · "+[2,8,24,48][w]+"h",g.gold<price||!W.affordable(s,w,cost));
}
function arsenal(g){
 const have=Gifts.owned(g),remaining=Gifts.designs.filter(d=>d.id!=="dawnkeeper"&&!have.has(d.id));
 const choice=Gifts.goals.findIndex((_,i)=>i>0&&Gifts.available(g,i));
 const prize=g.eternalArsenal?'<article class="benchCard"><canvas data-type="hero" width="48" height="48"></canvas><b>'+Gifts.title+'</b><small>Title unlocked in the Hall · Spectral aura replaces your visible Guardian aura until removed.</small>'+
 btn("eternalAura",g.eternalAura?"Remove spectral aura":"Wear spectral aura")+'</article>':"";
 const options=choice>0&&remaining.length?'<details class="benchCard"><summary>Choose a weapon · '+Gifts.goals.filter((_,i)=>i>0&&Gifts.available(g,i)).length+' available</summary>'+
 remaining.map(d=>'<article class="benchCard"><b>'+equipment({slot:5,weaponId:d.id,tier:4})+d.name+'</b><small>'+d.family+' · '+d.classes.map(i=>roles[i][0]).join(" / ")+'</small>'+
 btn("divinePick "+choice+" "+d.id,d.classes.includes(g.role)?"Review":"Review · Class change needed")+'</article>').join("")+'</details>':"";
 return '<h3>Divine weapons · '+have.size+'/20</h3>'+prize+options+
 '<details class="benchCard"><summary>Real-life milestones</summary>'+Gifts.goals.map(({key,label,n},i)=>
 '<p>'+label+' · '+Math.min(n,g.sanctuary.progress[key]||0)+' / '+n+'<br><small>'+
 (Gifts.claimed(g,i)?"Claimed":Gifts.available(g,i)?i?"Choice ready":"Claim Dawnkeeper below":"Locked")+'</small></p>').join("")+'</details>';
}
export function page(g,screen){
 const s=W.state(g);
 const head='<div class="benchRow supplyNav">'+nav("wardrobe","Wardrobe")+nav("stores","Materials")+nav("inventory","Bag")+"</div>";
 if(screen==="stores")return head+"<small>Permanent pick and sickle · Walk beside a deposit to gather. Extract to keep materials.</small>"+
 list(worlds,([name],w)=>'<div class="benchCard"><b>'+name+'</b>'+stock(s,w)+'</div>')+goods(g);
 if(screen==="divine")return head+'<small>Earned through real-life progress only.</small>'+arsenal(g)+
 list(W.milestones,([name,slot,key,n],i)=>{
   const p=g.sanctuary.progress[key],claimed=i===0?Gifts.claimed(g,0):s.claims.includes(i);
   return '<article class="benchCard">'+hero(-10-i)+'<b>'+name+' · '+slots[slot]+'</b><small>'+({quests:"Completed activities",active:"Active days",streak:"Day streak"})[key]+' · '+Math.min(p,n)+'/'+n+'</small>'+
     btn("divine "+i,claimed?"Claimed":"Claim",claimed||p<n)+'</article>';
 })+'<h3>Owned Divine gear</h3>'+list([...g.gear,...Object.values(g.worn)].filter(it=>it.tier===4),it=>'<b>'+esc(it.name)+'</b>');
 if(screen==="wardrobe")return head+'<div class="line"><canvas width="48" height="48" class="sprite big" data-type="hero"></canvas><div>'+list(Object.values(g.worn),it=>tag(it.tier)+" "+esc(it.name)+"<br>")+'</div></div>'+
 nav("divine","Divine collection")+nav("character","Change colors")+
 '<h3>Saved looks</h3><small>Saving protects the equipment in your look. Edit its name and update to replace it with your current gear.</small>'+
 list(s.presets,(p,i)=>'<input aria-label="Look name" maxlength="24" id="look'+i+'" value="'+esc(p.name)+'">'+row(btn("wearPreset "+i,"Wear")+btn("saveLook "+i,"Update")+btn("deleteLook "+i,"Delete")))+
 (s.presets.length<6?'<input id="look'+s.presets.length+'" aria-label="New look" maxlength="24" placeholder="Name this look">'+btn("saveLook "+s.presets.length,"Save current look"):"")+
 '<h3>Duplicates on extraction</h3>'+row(["keep","sell","salvage"].map(k=>btn("policy "+k,k,s.rule===k)).join(""))+goods(g);
 if(screen==="studio"&&s.tier<2)return nav("wood","Restore your cottage");
 return head+'<small>'+g.gold+' gold · Crafting is instant</small>'+
 (screen==="wood"?btn("visit","Greet Fenwick · "+s.visits.length+"/3 days",s.visits.includes(g.day)||s.visits.length>=3)+build(g,s):"")+
 recipes(g,screen);
}
