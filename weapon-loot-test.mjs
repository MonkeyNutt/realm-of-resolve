import assert from "node:assert/strict";
import {pools,choose,drop,rates,season,weight} from "./weapon-loot.mjs";
import {weapons} from "./weapon-catalog.mjs";
import * as W from "./workshop.mjs";
import {track} from "./arsenal.mjs";
import {normalChest} from "./rules.js";
import {loot,equipmentDrop} from "./dungeon.js";

const g={role:0,gear:[],worn:{},run:{items:[]},day:"2026-12-21"};
const seen=new Set();
for(let world=0;world<6;world++){
 g.run.world=world;
 for(let tier=0;tier<4;tier++){
   const pool=pools[world][tier];
   assert(pool.length);
   for(let n=0;n<1024;n++)seen.add(choose(g,world,tier,n/1024).id);
   for(const d of pool)assert(seen.has(d.id),d.id);
 }
 for(const [type,rate] of Object.entries(rates)){
   const pick=x=>drop(g,type,x,.99,.3,W.relics[world]);
   assert(!pick(rate));assert(pick(rate-.00001));
   if(type==="boss"){
     assert.equal(pick(.049999).name,W.relics[world]);
     assert.equal(pick(.05).group,"Winter");
     assert.equal(pick(.07).group,"standard");
   }
   assert.equal(pick(rate-.00001).tier,type==="chest"?3:2);
 }
 const recipe=W.recipe(g,world*12);
 assert.equal(recipe.product.world,world);assert.equal(recipe.tier,1);
}
assert.equal(seen.size,140);
for(const type of Object.keys(rates)){
 let hits=0;
 for(let seed=0;seed<50000;seed++){
   const r=g.run={world:seed%6,items:[],seed};
   if(type==="boss")equipmentDrop(g,type,seed/50000);
   else loot(g,type,1);
   const main=r.items.filter(it=>it.slot===5);
   assert(main.length<2);
   if(main.length){
     const d=weapons.get(main[0].weaponId);assert(d);
     if(!d.seasonal)assert.equal(d.world,r.world);
     if(type!=="boss")assert.equal(d.group,"standard");
     hits++;
   }
 }
 assert(Math.abs(hits/50000-rates[type])<.005);
}
delete g.run;
for(let i=0;i<12;i++){
 g.day="2026-"+String(i+1).padStart(2,"0")+"-01";
 const north=season(g);g.guildLife={south:true};
 assert.notEqual(north,season(g));g.guildLife.south=false;
 const shop=W.offers(g.day,g);assert.equal(shop[2].slot,10);
 for(const it of [shop[5],W.recipe(g,78).product]){
   const d=weapons.get(it.weaponId);assert.equal(d.group,north);assert(d.unrestricted);
 }
}
const rolls=[0,.49,0];
normalChest(g,()=>rolls.shift());const d=weapons.get(g.gear[0].weaponId);
assert.equal(d.tier,0);track(g);g.gear=[];assert.equal(weight(g,d)*3,weight({...g,weaponSeen:{}},d));
g.gold=500;W.act(g,"stock",5);W.act(g,"stock",5);assert.equal(g.gear.length,1);
console.log("PASS 140 reachable designs, 250k events, world and tier limits, seasons, recipes, sold flags and discovery");
