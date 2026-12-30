import assert from "node:assert/strict";
import {randomBytes} from "node:crypto";
import {fresh,rollover,today} from "./rules.js";
import {upgrade} from "./sanctuary/model.mjs";
import {roll} from "./daily-chest.mjs";
import {replica} from "./supabase-local.mjs";
import {missingRecords} from "./quest-sync.mjs";

const g=upgrade(fresh());g.zone="UTC";g.name="Rowan";rollover(g,"2026-10-01");
const time=Date.parse("2026-10-02T03:00:00Z");
const counts=[0,0,0,0,0];
for(const won of [0,3,6]){
 const original={...g,won},before=structuredClone(original);
 for(let i=0;i<1000;i++){
   for(const rest of [0,.99999]){
     let first=true;
     const next=roll(original,time,()=>first?(first=false,(i+.5)/1000):rest);
     const {tier,loot}=next.dailySupply;
     counts[tier]++;
     assert.equal(loot.length,(rest?[3,4,5,5,6]:[2,3,3,4,5])[tier]);
     assert.equal(loot.length,new Set(loot.map(x=>x.kind)).size);
     for(const p of loot){
       if(p.kind==="gear")assert(p.world<won&&p.grade<4&&tier>=2);
       if(p.kind==="material")assert(p.id<Math.min(6,won+1)*3);
       if(p.kind==="egg")assert(tier>=2&&p.grade<4&&next.sanctuary.vault.at(-1).origin<=won);
     }
     if(tier===4&&won)assert.equal(next.gear.length,g.gear.length+1);
     assert.equal(next.xp,g.xp);assert.deepEqual(next.dailyLog,g.dailyLog);
     assert.equal(roll(next,time),null);
   }
 }
 assert.deepEqual(original,before);
}
assert.deepEqual(counts,[5100,600,240,54,6]);
const old={...g,chest:g.day};
assert.equal(today(old,new Date(time-1)),old.day);
assert.equal(roll(old,time-1),null);
rollover(old,today(old,new Date(time)));
assert.equal(roll(old,time).chest,"2026-10-02");
console.log("Odds, quantities, eligibility, existing claims and 3 AM passed");
const {db,request}=await replica();
try{
 const token=randomBytes(32).toString("hex");
 const {owner}=await request({action:"register",token,payload:{}});
 const call=(action,payload={})=>request({action,token,payload:{owner,...payload}});
 const start=await call("save",{game:g,rev:0});
 assert.equal(start.rev,1,start.error);
 const results=await Promise.all([0,.9999].map(n=>call("save",{game:roll(g,time,()=>n),rev:1})));
 assert.equal(results.filter(x=>x.rev===2&&!x.error).length,1,JSON.stringify(results).slice(0,250));
 const loaded=await call("load");
 assert.equal(loaded.rev,2);
 assert(missingRecords(loaded.game,g));
 assert.equal(roll(loaded.game,time),null);
 console.log("Simultaneous claims on isolated database passed");
}finally{await db.close()}
