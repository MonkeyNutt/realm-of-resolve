import {complete} from "./divine-weapons.mjs";
import {named,weapons,replacements} from "./weapon-catalog.mjs";

const aliases=["Briar","Bone|Hollow","Viper|Reed","Glacier|Rime","Cinder","Solar|Astral"];
const standard=/^(\S+) (main hand|sabre|blade)$/i;
const oldWorld=name=>aliases.findIndex(group=>group.toLowerCase().split("|").includes(name.toLowerCase()));

export function design(it){
 if(it?.slot!==5)return;
 return it.weaponId?weapons.get(it.weaponId):named.get(it.name);
}
export const label=it=>design(it)?.name??it.name;
export const protectedWeapon=it=>it?.favorite||["legacy","divine","relic"].includes(design(it)?.group);
export const compatible=(it,role)=>{
 const d=design(it);
 return !d||it.previousAccess||d.classes.includes(role);
};
export const canWear=(g,it,role=g.role)=>!!it&&!it.displayed&&!g.run?.fight&&
 (it.slot===5?compatible(it,role):!(it.lv>g.lv));

function convert(it){
 if(it?.slot!==5||it.weaponId)return;
 let d=named.get(it.name);
 if(!d){
   const match=standard.exec(it.name);
   if(!match)return;
   const alias=oldWorld(match[1]);
   if(alias<0)return;
   const world=replacements[it.world]?it.world:alias;
   d=weapons.get(replacements[world][it.tier]);
 }
 if(!d)return;
 // Retain the original name for historical records, sets and old saves.
 it.weaponId=d.id;
 it.previousAccess=true;
}

export function track(g){
 if(!Array.isArray(g.gear)||!g.worn)return;
 complete(g);
 g.gearSequence??=0;
 for(const it of [...Object.values(g.worn),...g.gear]){
   if(!it)continue;
   if(it.weaponId)(g.weaponSeen??={})[it.weaponId]=true;
   if(it.acquiredOrder==null)it.acquiredOrder=++g.gearSequence;
   else g.gearSequence=Math.max(g.gearSequence,it.acquiredOrder);
 }
}
export function migrateWeapons(g){
 if(g.weaponVersion||!Array.isArray(g.gear)||!g.worn)return;
 const gear=[...g.gear,...Object.values(g.worn),...(g.run?.items||[])];
 for(const it of gear)convert(it);
 for(const piece of g.home?.pieces||[]){
   const item=piece.gear;
   if(!item)continue;
   const source=item.uid&&gear.find(it=>it?.uid===item.uid);
   if(source?.weaponId)item.weaponId=source.weaponId;
   else convert(item);
 }
 track(g);
 g.weaponVersion=1;
}

function remember(g){
 const it=g.worn[5];
 const saved=g.classWeapons??={};
 if(it)saved[g.role]=it.uid??=crypto.randomUUID();
 else delete saved[g.role];
}
export function wear(g,i){
 const it=g.gear[i];
 if(!canWear(g,it))return false;
 g.gear.splice(i,1);
 if(g.worn[it.slot])g.gear.push(g.worn[it.slot]);
 g.worn[it.slot]=it;
 if(it.slot===5)remember(g);
 return true;
}
export function remove(g,slot){
 if(!g.worn[slot]||g.run?.fight)return false;
 g.gear.push(g.worn[slot]);delete g.worn[slot];
 if(slot===5)remember(g);
 return true;
}
// Only call after the normal role unlock check.
export function changeClass(g,role){
 if(g.run?.fight||role===g.role)return;
 remember(g);
 g.role=role;
 const uid=g.classWeapons[role];
 const i=uid?g.gear.findIndex(it=>it.slot===5&&it.uid===uid):-1;
 if(i>=0&&wear(g,i))return;
 if(g.worn[5]&&!compatible(g.worn[5],role))remove(g,5);
}
export function groups(g,filter,sort){
 const stacks=new Map(),list=[];
 const assigned=new Set([...Object.values(g.classWeapons||{}),...(g.workshop?.presets||[]).flatMap(p=>p.ids)]);
 g.gear.forEach((it,i)=>{
   const kind=it.slot===5?"Weapons":[7,8,9].includes(it.slot)?"Accessories":"Armor";
   if(filter!=="All equipment"&&filter!==kind&&!(filter==="Favorites"&&it.favorite)&&!(filter==="Equippable"&&canWear(g,it)))return;
   // Keep saved references and meaningful properties separate. Only presentation stacks.
   const {uid,acquiredOrder,favorite,locked,displayed,...values}=it;
   const single=displayed||it.unique||locked||favorite||it.up||uid&&assigned.has(uid);
   const key=single?i:JSON.stringify(Object.keys(values).sort().map(k=>[k,values[k]]));
   const group=stacks.get(key);
   if(group){
     group.count++;
     if((acquiredOrder??i)>group.order){group.order=acquiredOrder??i;group.i=i;group.it=it}
   }else{
     const row={i,it,count:1,order:acquiredOrder??i};
     stacks.set(key,row);list.push(row);
   }
 });
 return list.sort((a,b)=>sort==="Name"?label(a.it).localeCompare(label(b.it)):
   sort==="Rarity"?b.it.tier-a.it.tier||b.order-a.order:b.order-a.order);
}
