import assert from "node:assert/strict";
import {migrateArmor,sets,ready,titles,pieces,count} from "./armor.mjs";
import {dress,tiers,arrivals,recipes,trade,seasonalDrop,seasonalSet} from "./armor-loot.mjs";
import {equipmentDrop} from "./dungeon.js";
import {bank,state} from "./workshop.mjs";
const g={day:"2028-02-29",gear:[],worn:{},role:0,won:6,gold:500,run:{floor:5,items:[],world:0}};
migrateArmor(g);
const reached=new Set();
for(let world=0;world<6;world++)for(let tier=0;tier<4;tier++){
 const raw={slot:1,tier,world};
 for(let n=0;n<600;n++){
  const x=(n+.5)/600;
  const p=pieces.get(dress(g,raw,x,true).armorId);
  assert.equal(p.set.tier,tiers[tier]);
  assert(["*",String(world),"!"+world].includes(p.set.visual.origin));
  reached.add(p.id);
  assert(!pieces.get(dress(g,raw,x).armorId).set.visual.origin.startsWith("!"));
 }
 for(const slot of [5,6,7,8,9]){
  const it={...raw,slot};assert.equal(dress(g,it,.5,true),it);
 }
}
assert.equal(reached.size,840);
const first=pieces.get(dress(g,{slot:0,tier:0,world:0},0).armorId).set;
let last=0,total=0;
for(const p of first.parts.slice(0,5))g.armor.seen[p.id]=true;
for(let i=0;i<10000;i++){
 const p=pieces.get(dress(g,{slot:0,tier:0,world:0},i/10000).armorId);
 if(p.set!==first)break;
 total++;if(p.index===5)last++;
}
assert(Math.abs(last/total-.5)<.01);
const plan=recipes(g,0).find(r=>r.p===first.parts[5]);
assert(plan.discount&&plan.cost.reduce((a,b)=>a+b)===4);
state(g).stock={0:4,1:2};assert(trade(g,"make",plan.p.id,0));migrateArmor(g);
assert.equal(count(g,first),6);
const offer=arrivals(g).at(-1);
assert(trade(g,"purchase",offer.p.id));assert(!trade(g,"purchase",offer.p.id));
assert.equal(g.gold,476);
for(const south of [true,false])for(let month=1;month<=12;month++){
 g.guildLife={south};g.day="2028-"+String(month).padStart(2,"0")+"-01";
 const expected=["Winter","Spring","Summer","Autumn"][(Math.floor(month%12/3)+(south?2:0))%4];
 for(const i of [1,2,3])assert.equal(seasonalSet(g,i).family,expected);
 assert.equal(arrivals(g).filter(o=>o.p.set===seasonalSet(g,1)).length,6);
 assert.equal(recipes(g,0).filter(o=>o.seasonal).length,6);
}
assert(!seasonalDrop(g,.119,.3)&&!seasonalDrop(g,.17,.3));
for(let i=0;i<6;i++)g.run.items.push(seasonalDrop(g,.12,.3));
assert.equal(new Set(g.run.items.map(it=>it.armorId)).size,6);
assert.equal(pieces.get(seasonalDrop(g,.13,.4).armorId).set.group,"standard");
migrateArmor(g);assert.equal(count(g,seasonalSet(g,3)),0);
bank(g,g.run);migrateArmor(g);assert.equal(count(g,seasonalSet(g,3)),6);
for(const d of ready)if(d.group==="seasonal")for(const p of d.parts)g.armor.seen[p.id]=true;
assert.equal(titles(g).length,5);
let armor=0,weapon=0;
for(let i=0;i<20000;i++){
 g.run.items=[];delete g.run.armorRolled;equipmentDrop(g,"boss",i/20000);
 for(const it of g.run.items){if(it.weaponId)weapon++;if(it.armorId&&pieces.get(it.armorId).set.group==='standard')armor++}
}
console.log({armor,weapon,rolls:20000,reachable:reached.size});
assert(Math.abs(armor/20000-.05)<.006&&Math.abs(weapon/20000-.15)<.01);
