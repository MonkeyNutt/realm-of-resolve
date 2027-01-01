import {piece,count as collected,ready,visible as revealed} from "./armor.mjs";
import {facts} from "./armor-ui.mjs";
import {equipment} from "./items.mjs";
import {classes,colors,slots,rarity} from "./rules.js";
import {protectedItem,value} from "./workshop.mjs";
import {design,groups,label,canWear,compatible} from "./arsenal.mjs";
import {samples,sprite,sampleIndex} from "./weapon-samples.mjs";
import {level as weaponLevel} from "./weapon-effects.mjs";
import {training} from "./weapon-stage.mjs";
import {bosses} from "./weapon-catalog.mjs";
import {weapon as heirloom} from "./heirlooms.mjs";

const filterNames=["All equipment","Weapons","Armor","Accessories","Equippable","Favorites"];
const sortNames=["Newest","Rarity","Name"];
let filter=0,sort=0;
const extras={armorSlot:"",armorTier:"",armorFamily:"",armorSet:"",armorCopies:""};
function field(id,title,options){
 return '<select id="'+id+'" aria-label="'+title+'"><option value="">'+title+'</option>'+
 options.map(x=>'<option '+(extras[id]===x?'selected':'')+'>'+escape(x)+'</option>').join("")+'</select>';
}
export function change(el){
 if(Object.hasOwn(extras,el.id))extras[el.id]=el.value;
 else if(el.id==="gearFilter"){filter=el.selectedIndex;for(const k in extras)extras[k]=""}
 else if(el.id==="gearSort")sort=el.selectedIndex;
 else return false;
 return true;
}
const escape=s=>String(s).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
const btn=(a,text,off=false)=>'<button data-a="'+a+'" '+(off?'disabled':'')+'>'+text+'</button>';
const select=(id,aria,names,i)=>'<select id="'+id+'" aria-label="'+aria+'">'+names.map((s,j)=>'<option '+(i===j?"selected":"")+'>'+s+'</option>').join("")+'</select>';
const indexOf=it=>sampleIndex(design(it)?.id);
const tint=it=>colors[it.tier]||colors[0];
const mark=it=>it.favorite?'<span class="favMark" aria-label="Favorite">★</span>':"";
const family=it=>design(it)?.family||piece(it)?.set.family||slots[it.slot];
function icon(it,large=false){
 const i=indexOf(it);
 if(i<0&&design(it)?.group!=="tutorial")return equipment(it);
 const size=large&&i>=0&&samples[i][2]>=3?64:32;
 return '<canvas aria-hidden="true" data-weapon="'+i+'" width="'+size+'" height="'+size+'"></canvas>';
}
function badge(it){
 const d=design(it);
 return d?.group==="relic"?" · ♛ Boss Relic":d?.seasonal?" · "+d.group:"";
}
function entry(g,it,i,count,worn=false){
 const info=[it.displayed?"Displayed":"",!compatible(it,g.role)?"Class restricted":"",it.locked?"Locked":""].filter(Boolean);
 return '<button class="gearEntry" data-a="'+(worn?"viewWorn ":"viewItem ")+i+'"><span class="gearIcon">'+icon(it)+'</span>'+
   '<span><b style="color:'+tint(it)+'">'+escape(label(it))+ (count>1?" ×"+count:"")+mark(it)+'</b>'+
   '<small>'+rarity[it.tier]+' · '+family(it)+badge(it)+'</small>'+
   (piece(it)?'<small>'+slots[it.slot]+' · '+collected(g,piece(it).set)+'/6</small>':"")+
   (info.length?'<small class="restriction">'+info.join(" · ")+'</small>':"")+'</span><span aria-hidden="true">›</span></button>';
}
export function worn(g){
 return '<details class="wornList"><summary>Equipment · '+Object.keys(g.worn).length+'/11</summary>'+
 slots.map((slot,i)=>g.worn[i]?entry(g,g.worn[i],i,1,true):'<small>'+slot+' · Empty</small>').join("")+'</details>';
}
export function bag(g){
 const armor=filterNames[filter]==="Armor";
 const choices=ready.filter(d=>revealed(g,d));
 const rows=groups(g,filterNames[filter],sortNames[sort]).filter(({it,count})=>!armor||
  ((!extras.armorSlot||slots[it.slot]===extras.armorSlot)&&(!extras.armorTier||rarity[it.tier]===extras.armorTier)&&
   (!extras.armorFamily||family(it)===extras.armorFamily)&&(!extras.armorSet||piece(it)?.set.name===extras.armorSet)&&
   (!extras.armorCopies||count>1)));
 return '<div class="bagHead"><h3>Bag · '+g.gear.length+'</h3>'+btn("go guild",classes[g.role][0]+" · Classes")+'</div>'+
 '<div class="bagControls">'+select("gearFilter","Filter equipment",filterNames,filter)+select("gearSort","Sort equipment",sortNames,sort)+'</div>'+
 (armor?'<div class="bagControls">'+field("armorSlot","All slots",slots.filter((_,i)=>[0,1,2,3,4,10].includes(i)))+field("armorTier","All rarities",rarity)+
 field("armorFamily","All families",[...new Set(choices.map(d=>d.family))])+field("armorSet","All sets",choices.map(d=>d.name))+field("armorCopies","All copies",["Duplicates"])+'</div>':"")+
 '<section class="bagRows">'+(rows.map(({it,i,count})=>entry(g,it,i,count)).join("")||
 '<small>'+(g.gear.length?'No matches. Try All equipment.':'Craft gear or bring it home from a dungeon.')+'</small>')+'</section>';
}

// Only paint visible samples. Cache a frame per design for identical copies.
const visible=new Set(),frames=new Map();
const observer=new IntersectionObserver(entries=>{
 for(const e of entries)if(e.target.isConnected&&e.isIntersecting)visible.add(e.target);else visible.delete(e.target);
});
export function bind(){
 observer.disconnect();visible.clear();
 for(const el of document.querySelectorAll("#app [data-weapon]")){
   if(Number(el.dataset.weapon)<0){heirloom(el.getContext("2d"),-1);continue}
   observer.observe(el);
 }
}
export function paint(t){
 for(const el of visible){
   const i=Number(el.dataset.weapon),tick=weaponLevel()||samples[i][2]<2?0:Math.floor(t/110);
   if(el.tick===tick)continue;
   el.tick=tick;
   let frame=frames.get(i);
   if(!frame){
     frame=Object.assign(document.createElement("canvas"),{width:32,height:32});frames.set(i,frame);
   }
   if(frame.tick!==tick){sprite(frame,i,t);frame.tick=tick}
   const ctx=el.getContext("2d");ctx.clearRect(0,0,32,32);ctx.drawImage(frame,0,0);
 }
}

export function inspect(g,it,{screen,run,still}){
 if(!it||document.querySelector("#inspectGear"))return;
 const slot=it.slot,worn=g.worn[slot]===it,i=worn?slot:g.gear.indexOf(it);
 if(i<0)return;
 const d=design(it),id=indexOf(it),shop=screen==="shop",smith=screen==="forge";
 const safe=protectedItem(g,it);
 const dialog=document.createElement("dialog");
 dialog.id="inspectGear";dialog.setAttribute("aria-labelledby","gearName");
 dialog.style.setProperty("--tier",tint(it));
 const source=it.previousAccess&&it.name!==label(it)?d.source+" · Previously "+it.name:
   d?.source||bosses[it.world]?.split(" · ")[0]||it.set||"Equipment";
 const eligible=compatible(it,g.role);
 const allowed=d?(it.previousAccess?"All classes · Existing owner":d.unrestricted?"All classes":d.classes.map(k=>classes[k][0]).join(", ")):"All classes";
 const reason=!eligible?"Switch to a compatible class to equip.":it.displayed?"Remove from display to equip.":g.run?.fight?"Equipment is locked in battle.":slot!==5&&it.lv>g.lv?"Requires level "+it.lv:"";
 const lore=d?.lore||d?.notes||"Cosmetic equipment";
 dialog.innerHTML='<div class="inspectHead"><small>'+rarity[it.tier]+' · '+family(it)+badge(it)+'</small>'+btn("close","Close")+'</div>'+
   '<h2 id="gearName">'+escape(label(it))+'</h2><div class="gearArt">'+icon(it,true)+'</div>'+
   (piece(it)?facts(g,piece(it))+'<small>'+slots[slot]+' · Lv. '+(it.lv||1)+' · '+(it.cosmetic?'Cosmetic':'Power '+Number(it.power||0))+'</small>':'<p>'+escape(lore)+'</p><div class="gearFacts"><small>Compatible classes</small>'+allowed+
   '<small>Source</small>'+escape(source)+'</div>')+
   (reason?'<p class="restriction">'+reason+'</p>':"")+
   (id>=0?'<canvas width="282" height="70" id="bagTarget" hidden></canvas>'+btn("dummy","Preview attack"):"")+
   '<div class="row">'+(worn?btn("removeGear "+slot,"Unequip",g.run?.fight):shop?"":btn("wear "+i,"Equip",!canWear(g,it)))+
   btn((worn?"starWorn ":"starGear ")+i,it.favorite?"Unfavorite":"Favorite")+'</div>'+
   (worn?"":'<div class="row">'+btn("lock "+i,it.locked?"Unlock":"Lock")+
   ((shop||smith)?btn((smith?"smithSale ":"sale ")+i,"Sell · "+value(it,smith&&it.slot<=6),safe):"")+
   btn("salvage "+i,"Dismantle",safe)+'</div>')+
   (safe?'<small>Protected from sale and dismantling</small>':"");
 document.body.append(dialog);
 const art=dialog.querySelector("[data-weapon]"),target=dialog.querySelector("#bagTarget");
 let frame,started=null,stage,last=-200;
 function animate(now){
   if(!dialog.open)return;
   const t=still?0:now;
   if(art&&id>=0&&now-last>=110){
     sprite(art,id,t);last=now;
   }
   if(stage){
     const p=(now-started)/550;
     stage.draw(t);stage.stage(t,p>=1?-1:still?.64:p,still);
     if(p>=1){stage=null;dialog.querySelector('[data-a="dummy"]').disabled=false}
   }
   if(stage||!still&&!weaponLevel()&&id>=0&&samples[id][2]>=2)frame=requestAnimationFrame(animate);
 }
 const close=()=>{cancelAnimationFrame(frame);dialog.close();dialog.remove()};
 dialog.oncancel=e=>{e.preventDefault();close()};
 dialog.onclick=async e=>{
   const button=e.target.closest("button");
   if(!button)return;
   const action=button.dataset.a;
   if(action==="dummy"){
     button.disabled=true;target.hidden=false;stage=training(target,id,g);
     started=performance.now();cancelAnimationFrame(frame);animate(started);
     button.scrollIntoView({block:"nearest"});return;
   }
   close();
   if(action==="close"||(worn?g.worn[slot]:g.gear[i])!==it)return;
   await run(action);
   if(/^(starGear|starWorn|lock) /.test(action))inspect(g,it,{screen,run,still});
 };
 dialog.showModal();
 if(art&&id<0)heirloom(art.getContext("2d"),-1);
 animate(performance.now());
}
