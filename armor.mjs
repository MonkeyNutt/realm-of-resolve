import {catalog} from "./armor-catalog.mjs";
import {designs} from "./armor-art.mjs";
import {wear,canWear} from "./arsenal.mjs";
import {owned as hasLegacy} from "./heirlooms.mjs";

export const positions=[0,1,2,3,4,10];
const keys=["head","chest","legs","boots","hands","back"];
const artKeys=["gatekeepers-attire","village-sentinel","wandering-ronin","apprentices-attire","mushroom-sage","spartan","frostbound-sentinel","nine-tailed-trickster","the-crimson-count","the-fallen-seraph","the-wendigo","the-singularity","the-drowned-admiral","the-ossuary","vythrassas-brood","orionis-reborn","the-first-light","the-thing-beyond","the-headless-horseman","the-dawnbreaker"];
artKeys.push(...designs.slice(20).map(d=>d.key));
const nouns={
 Knight:"Helm Cuirass Greaves Sabatons Gauntlets Mantle",
 Samurai:"Hat Lamellar Hakama Sandals Bracers Scarf",
 Mage:"Hat Robes Vestments Boots Gloves Cloak",
 Druid:"Cap Tunic Trousers Boots Mitts Mantle",
 Gladiator:"Helm Breastplate Skirt Greaves Bracers Cape",
 Shinobi:"Mask Robes Legwraps Sandals Wraps Tails",
 Royal:"Mask Coat Breeches Boots Gloves Cloak",
 Paladin:"Helm Cuirass Greaves Sabatons Gauntlets Wings",
 Necromancer:"Skull Ribcage Legwraps Boots Claws Shroud",
 Pirate:"Tricorn Coat Breeches Boots Claws Mantle",
 Dragonplate:"Visage Scales Scaleguards Talons Claws Wings",
 Warrior:"Helm Breastplate Greaves Boots Gauntlets Cape"
};
export const sets=new Map(),pieces=new Map();
for(const [id,name,tier,group,family,source,weapon] of catalog){
 const art=artKeys.indexOf(id);
 const set={id,name,tier,group,family,source,weapon,art,visual:designs[art]};
 if(group==="standard"&&set.visual){
  const origin=set.visual.origin;
  const world=["Goblin Caves","Forgotten Crypt","Poison Swamp","Frozen Ruins","Infernal Fortress","Dragon’s Keep"][Number(origin.replace("!",""))];
  set.source=origin.startsWith("!")?world+" only":(world||"All dungeons")+(tier==="Epic"?" · Chests":" · Shop & Blacksmith");
 }
 const words=(nouns[family]||"Hood Tunic Leggings Boots Gloves Cape").split(" ");
 const stem=name==="Frostbound Sentinel"?"Frostbound":name.replace(/^The /,"").replace(/ Attire$/,"");
 set.parts=keys.map((key,index)=>{
  const p={id:id+"."+key,index,slot:positions[index],name:stem+" "+words[index],description:set.visual?.parts?.[index],set};
  pieces.set(p.id,p);return p;
 });
 sets.set(id,set);
}
const bosses=[...sets.values()].filter(d=>d.group==="boss");
export const bossSets=Array.from({length:6},(_,i)=>bosses.slice(i*4,i*4+4));
export const defeated=(g,w)=>!!(g.expeditions?.book?.[12*w+11]?.wins||g.kills?.[w*3+2]);
export const lines=["HEY! That’s MY crown!","You wear the bones of a king. Shall I add yours?","Our blood flows within you, little hunter.","You carry my winter, mortal.","You dare march beneath my banner?","I have seen this form among the stars. Have you come to replace me?"];
export function matching(g,w){
 const pool=bossSets[w];
 const worn=positions.map((_,i)=>current(g,i)?.set);
 return worn.filter(d=>pool.includes(d));
}
export function recognition(g,w){
 const a=matching(g,w);
 return a.length===6&&a.every(d=>d===bossSets[w][3])?lines[w]:null;
}
export const ready=artKeys.map(id=>sets.get(id));
export function piece(it){
 const p=pieces.get(it?.armorId);
 return p?.set.art>=0&&it.slot===p.slot?p:null;
}
export const known=(g,p)=>!!p&&p.set.art>=0&&g.armor?.seen?.[p.id]===true;
export const count=(g,d)=>d.parts.filter(p=>known(g,p)).length;
export const visible=(g,d)=>d.art>=0&&(d.group==="standard"||d.group==="seasonal"||count(g,d)>0);
export function migrateArmor(g){
 if(!g?.gear||!g.worn||g.armor?.version>1)return;
 const state=g.armor??={version:1,seen:{},look:{},favorites:[],outfits:{},effects:true};
 // Only confirmed inventory is evidence. Never infer from pending dungeon loot.
 for(const it of [...g.gear,...Object.values(g.worn)]){
  if(!it)continue;
  if(!it.armorId&&it.world===3&&it.tier===2&&positions.includes(it.slot)){
   const i=positions.indexOf(it.slot);
   if(new RegExp("^(Glacier|Rime) "+["(helmet|helm)","(chest|cuirass)","legs","boots","gloves","cape"][i]+"$","i").test(it.name))
    it.armorId=sets.get("frostbound-sentinel").parts[i].id;
  }
  const p=piece(it);
  if(p&&!known(g,p)){
   state.seen[p.id]=true;
   if(count(g,p.set)===6)state.latest=p.set.id;
  }
 }
}
export const seasons=["Spring","Summer","Autumn","Winter"];
const awards=["Herald of Rebirth","Child of the Sun","Lord of the Harvest","Keeper of the Hearth"];
const seasonal=ready.filter(d=>d.group==="seasonal");
export function progress(g){
 return seasons.map(s=>seasonal.filter(d=>d.family===s).reduce((n,d)=>n+count(g,d),0));
}
export function seasonalTitles(g){
 const earned=progress(g).flatMap((n,i)=>n===18?[awards[i]]:[]);
 if(earned.length===4)earned.push("The Eternal Cycle");
 return earned;
}
const honors=["Usurper of the Underground","Heir to the Crypt","The Many-Headed","Winter Incarnate","Hell’s Successor","Heir of Orionis"];
export function titles(g){
 const earned=honors.filter((_,i)=>bossSets[i].every(d=>count(g,d)===6));
 if(earned.length===6)earned.push("The Sovereign of Six");
 return [...seasonalTitles(g),...earned];
}
export function current(g,i){
 const p=pieces.get(g.armor?.look?.[positions[i]]);
 return p?.index===i&&known(g,p)?p:piece(g.worn?.[positions[i]]);
}
export function assign(g,p){
 if(g.run?.fight||!known(g,p))return false;
 g.armor.look[p.slot]=p.id;return true;
}
export function applySet(g,d){
 if(g.run?.fight||count(g,d)!==6)return false;
 for(const p of d.parts)assign(g,p);
 return true;
}
export function equipOwned(g,d){
 for(const p of d.parts){
  if(piece(g.worn[p.slot])===p)continue;
  const i=g.gear.findIndex(it=>piece(it)===p&&canWear(g,it));
  if(i>=0)wear(g,i);
 }
}
export function favorite(g,d){
 const list=g.armor.favorites,i=list.indexOf(d.id);
 if(i>=0)list.splice(i,1);
 else if(list.length<3&&visible(g,d))list.push(d.id);
 else return false;
 return true;
}
export function saveOutfit(g,i,name){
 if(![0,1,2].includes(i)||!name.trim())return false;
 const a=g.armor;
 const look={};
 positions.forEach((slot,j)=>{const p=current(g,j);if(known(g,p))look[slot]=p.id});
 a.outfits[i]={name:name.trim().slice(0,24),look,helmet:!!a.helmet,cape:!!a.cape,effects:a.effects!==false,
  legacy:hasLegacy(g)?!!g.awakening.showLegacy:null};
 return true;
}
export function useOutfit(g,i){
 const a=g.armor,p=a.outfits[i];
 if(!p||g.run?.fight)return false;
 if(Object.entries(p.look).some(([slot,key])=>pieces.get(key)?.slot!==Number(slot)||!known(g,pieces.get(key))))return false;
 if(p.legacy===true&&!hasLegacy(g))return false;
 a.look={...p.look};a.helmet=p.helmet;a.cape=p.cape;a.effects=p.effects;
 if(p.legacy!=null&&hasLegacy(g))g.awakening.showLegacy=p.legacy;
 return true;
}
