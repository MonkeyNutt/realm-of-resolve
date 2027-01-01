import assert from "node:assert/strict";
import {fresh} from "./rules.js";
import {upgrade} from "./sanctuary/model.mjs";
import * as X from "./expedition.mjs";
import * as D from "./dungeon.js";
import {collection} from "./relic-ui.mjs";
import {bossArmor} from "./armor-loot.mjs";
import {bossSets,piece,migrateArmor,recognition,titles} from "./armor.mjs";
const g=upgrade(fresh());Object.assign(g,{won:6,energy:100});
migrateArmor(g);
for(const [world,pool] of bossSets.entries()){
 const h=structuredClone(g);
 assert(!collection(h,world).includes("Boss armor"));
 X.journal(h).book[12*world+11]={wins:1};
 assert.equal(collection(h,world).split("Unknown set").length,5);
 D.start(h,world,73,X.floor,X.width);h.run.floor=5;
 const weights=()=>pool.map(d=>Array.from({length:100},(_,j)=>piece(bossArmor(h,.119,(j+.5)/100,.1)).set===d).filter(Boolean).length);
 assert.deepEqual(weights(),[35,30,20,15]);
 assert(!bossArmor(h,.17,0,0));assert.equal(piece(bossArmor(h,.12,0,0)).set.group,"seasonal");
 for(let j=0;j<6;j++)h.run.items.push(bossArmor(h,.01,0,.5));
 assert.equal(new Set(h.run.items.map(it=>it.armorId)).size,6);
 assert(weights()[0]<11);
 for(const result of ["death","bank","retreat"]){
  const a=structuredClone(h);a.run.foes=[];a.run.pos=a.run.exit;a.run.fight=null;
  D.finish(a,result);migrateArmor(a);
  assert.equal(collection(a,world).includes(pool[0].name),result!=="death");
 }
 for(const d of pool){
  assert.equal(d.visual.parts.length,6);
  for(const p of d.parts){g.armor.seen[p.id]=true;g.armor.look[p.slot]=p.id}
  assert.equal(!!recognition(g,world),d.family==="Sovereign");
  assert(!recognition(g,(world+1)%6));
 }
}
assert.equal(titles(g).length,7);
g.armor.seen={};g.run={world:0,floor:5,items:[]};
let boss=0,season=0,weapon=0,both=0;
for(let i=0;i<50000;i++){
 g.run.items=[];delete g.run.armorRolled;
 D.equipmentDrop(g,"boss",i/50000);
 const armor=g.run.items.map(piece).find(Boolean),hand=g.run.items.some(it=>it.weaponId);
 if(armor?.set.group==="boss")boss++;
 if(armor?.set.group==="seasonal")season++;
 if(hand)weapon++;if(hand&&armor)both++;
 D.equipmentDrop(g,"boss",i/50000);
 assert(g.run.items.filter(it=>it.armorId).length<=1);
}
console.log({boss,season,weapon,both,total:50000});
assert(Math.abs(boss/50000-.12)<.006&&Math.abs(season/50000-.05)<.005&&Math.abs(weapon/50000-.15)<.007&&both);
