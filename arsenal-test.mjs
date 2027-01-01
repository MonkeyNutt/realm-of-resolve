import assert from "node:assert/strict";
import {weapons,named,replacements,roles,seasons} from "./weapon-catalog.mjs";
import {sampleIndex,samples} from "./weapon-samples.mjs";
import {classes,fresh} from "./rules.js";
import {item,state,act,protectedItem,bank,relics} from "./workshop.mjs";
import {migrateWeapons,design,groups,canWear,changeClass,wear,remove} from "./arsenal.mjs";
import {names,claimId} from "./heirlooms.mjs";
for(const d of weapons.values())assert(d.lore,d.id);
assert.equal(weapons.size,209);assert.equal(named.size,209);
assert.deepEqual(roles.map(x=>x[0]),classes.map(x=>x[0]));
assert.equal(new Set(roles.flatMap(x=>x.slice(1))).size,20);
for(const [i,[name,family,tier]] of samples.entries()){
 const d=named.get(name);
 assert.equal(sampleIndex(d.id),i);assert.equal(d.family,family);assert.equal(d.tier,tier);
}
const all=[...weapons.values()];
for(const family of new Set(roles.flatMap(x=>x.slice(1)))){
 assert.deepEqual(all.filter(d=>d.family===family&&["standard","divine"].includes(d.group)).map(d=>d.tier),[0,0,1,1,2,2,3,4]);
}
for(const season of seasons)assert.deepEqual(all.filter(d=>d.group===season).map(d=>d.tier),[1,2,3]);
assert.deepEqual(all.filter(d=>d.group==="legacy").map(d=>d.name),names);
for(const d of all)assert(d.source&&d.id&&d.classes.length&&d.notes,d.name);
const g=fresh();
const w=state(g);
g.awakening={claim:{id:claimId,role:3},showLegacy:true};
const worlds=[["Briar"],["Bone","Hollow"],["Viper","Reed"],["Glacier","Rime"],["Cinder"],["Solar","Astral"]];
for(const [i,aliases] of worlds.entries()){
 assert.equal(all.filter(d=>d.group==="relic"&&d.world===i).length,4);
 for(const alias of aliases)for(const tier of [0,1,2,3]){
   const it=item(alias+" Main hand",5,tier,i);
   g.gear.push(it);
   const d=weapons.get(replacements[i][tier]);assert.equal(d.world,i);assert.equal(d.tier,tier);
 }
 g.gear.push(item(aliases.at(-1)+" sabre",5,1,i));
}
g.gear.push(item("Old family axe",5,3,2),item("Dawnkeeper",5,4,5));
g.worn[5]={...item("Hellglass",5,1,4),uid:"existing",locked:true,up:3,lv:42};
w.presets.push({ids:["existing"]});
g.home={pieces:[{gear:{uid:"existing",slot:5,name:"Hellglass"}}]};
g.run={items:[item("Bone Main hand",5,2,1)]};
const before=structuredClone(g);
migrateWeapons(g);
assert.equal(g.gear.length,before.gear.length);
assert.deepEqual(g.awakening,before.awakening);
for(const [i,it] of g.gear.entries()){
 for(const [k,v] of Object.entries(before.gear[i]))assert.equal(it[k],v);
 if(i<g.gear.length-2)assert.equal(design(it).tier,it.tier);
}
assert(!design(g.gear.at(-2)));
assert.equal(design(g.gear.at(-1)).id,"dawnkeeper");
assert.equal(g.home.pieces[0].gear.weaponId,"hellglass");
assert.equal(g.run.items[0].weaponId,"soulhook");
assert(canWear(g,g.worn[5],3));
assert.equal(g.worn[5].tier,1);
const copy=structuredClone(g);migrateWeapons(g);assert.deepEqual(g,copy);
for(const name of relics)assert(protectedItem(g,item(name,5,3,0)));
const h=fresh(),ws=state(h);
const gear=name=>{const d=named.get(name);return {...item(name,5,d.tier,d.world),weaponId:d.id}};
h.gear=[gear("Frostveil"),gear("Frostveil"),gear("Singularity"),gear("Hellglass")];
migrateWeapons(h);
assert.equal(groups(h,"All equipment","Name").length,3);
assert(!wear(h,3));
assert(wear(h,0));const first=h.worn[5];
changeClass(h,3);assert(!h.worn[5]);
assert(wear(h,1));const second=h.worn[5];
assert(act(h,"saveLook",0,0,"Mage"));
changeClass(h,0);assert.equal(h.worn[5],first);
assert(!act(h,"applyLook",0));
changeClass(h,3);assert.equal(h.worn[5],second);
assert(remove(h,5));assert(act(h,"applyLook",0));
changeClass(h,0);assert.equal(h.worn[5],first);
remove(h,5);
assert.equal(groups(h,"All equipment","Rarity").length,3);
h.gear[0].favorite=true;
for(const op of ["sale","smithSale","salvage"])assert(!act(h,op,0));
ws.rule="salvage";
bank(h,{items:[{...gear("Frostveil"),favorite:true}]});
assert(h.gear.at(-1).favorite);
assert.equal(groups(h,"Favorites","Name").length,2);
console.log("PASS catalog, compatibility, protected rewards, migration twice, class memory, presets, stack and favorite safeguards");
