import assert from "node:assert/strict";
import {weapons} from "./weapon-catalog.mjs";
import {configure,current,strike,level} from "./weapon-effects.mjs";
import {claimId,names} from "./heirlooms.mjs";
import {fresh} from "./rules.js";
import {upgrade} from "./sanctuary/model.mjs";
import * as X from "./expedition.mjs";
import * as D from "./dungeon.js";
import {stages} from "./combat.mjs";

const start=upgrade(fresh());
D.start(start,0,73,X.floor,X.width);
const foe=X.enemy(start.run,4,start.run.foes[0].pos);
foe.hp=foe.max=500;start.run.foes=[foe];X.encounter(start,foe);
const hit=g=>{
 const turn={};X.act(g,-1,turn);
 return {turn,run:g.run,steps:stages(turn,g.run.foes)};
};
const baseline=hit(structuredClone(start));
for(const d of weapons.values()){
 const g=structuredClone(start);
 if(d.group==="legacy")g.awakening={claim:{id:claimId,role:names.indexOf(d.name)},showLegacy:true};
 else g.worn[5]={name:d.name,slot:5,weaponId:d.id,tier:d.tier,power:0,stat:0,cosmetic:true};
 assert.equal(current(g),d);
 assert.deepEqual(hit(g),baseline,d.name);
 const before=structuredClone(g);
 for(const mode of [0,1,2]){
   configure({weaponEffects:mode},()=>{});
   let count=0,depth=0;
   const c={save(){depth++},restore(){depth--},translate(){},fillRect(...args){assert(args.every(Number.isFinite));count++}};
   for(const impact of [false,true])for(const t of [0,.4,.8,1])strike(c,d,{x:51,y:112},{x:163,y:64},t,impact);
   assert.equal(depth,0);assert.equal(count>0,mode!==2,d.name);
 }
 assert.deepEqual(g,before);
}
configure({low:true},()=>{});assert.equal(level(),1);
configure({still:true},()=>{});assert.equal(level(),1);
console.log("PASS 209 identical attack outcomes and timings, draw isolation, finite coordinates, three effect levels and low-motion overrides");
