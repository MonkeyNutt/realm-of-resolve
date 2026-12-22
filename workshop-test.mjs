import assert from "node:assert/strict";
import * as W from "./workshop.mjs";
import * as D from "./dungeon.js";
import * as R from "./rules.js";
import {upgrade} from "./sanctuary/model.mjs";
function guest(){
 const g=upgrade(R.fresh());
 R.rollover(g);
 return g;
}
assert.equal(new Set(W.materials).size,18);
for(let world=0;world<6;world++){
 const g=guest();g.won=6;
 assert(D.start(g,world,87));
 const r=g.run;
 assert([1,2].includes(Object.keys(r.nodes).length));
 for(const pos of Object.keys(r.nodes)){
   r.pos=Number(pos);
   W.gather(r,D.dist);
   assert.equal(W.gather(r,D.dist),"");
 }
 assert(Object.keys(r.cargo).every(i=>Math.floor(i/3)===world));
 for(let i=0;i<2000;i++)assert(D.gear(r,90,i%2===0).tier<4);
 D.finish(g,"retreat");
 assert.equal(W.count(W.state(g).stock),0);
}
const g=guest(),s=W.state(g);
g.gold=200;
const act=(op,id,ms=10,label)=>W.act(g,op,id,ms,label);
assert(!act("crafting",0));
assert(act("stock",0));assert(!act("stock",0));
assert(act("lock",0));assert(!act("sale",0));assert(!act("salvage",0));
assert(act("lock",0));assert(act("salvage",0));
assert(!act("divine",0));
g.sanctuary.progress.quests=500;
assert(act("divine",0));assert(!act("divine",0));assert(!act("sale",0));
const before=R.derived(g);
g.worn[5]=g.gear.pop();
assert.deepEqual(R.derived(g),before);
for(let id=0;id<18;id++)s.stock[id]=100;
s.visits=["a","b","c"];s.paid=true;s.plans=[0,1,2,3,4,5,"tool"];g.total=50;
for(let id=0;id<72;id++){
 assert(act("crafting",id),"recipe "+id);
 if(s.owned.includes(id)){
   assert(!act("crafting",id));assert(act("place",id));
 }
}
assert(act("build"));assert(!act("build"));assert(!act("complete",0,s.finish-1));
assert(act("complete",0,s.finish));assert(!act("complete",0,s.finish));assert.equal(s.tier,2);
assert.deepEqual(upgrade(JSON.parse(JSON.stringify(g))).workshop,s);
for(const rule of ["keep","sell","salvage"]){
 const h=guest();W.state(h).rule=rule;
 const a=W.item("Sample",0,1,0);
 W.bank(h,{items:[a,{...a}]});
 assert.equal(h.gear.length,rule==="keep"?2:1);
 if(rule==="salvage")assert.equal(W.count(h.workshop.stock),1);
 if(rule==="sell")assert(h.gold>25);
}
// Walk to the exit using real turns and ordinary attacks, no stat or tile overrides.
function direction(r){
 const q=[[r.pos,0]],seen=new Set([r.pos]);
 for(const [p,first] of q){
   if(p===r.exit)return first;
   for(const d of [1,-1,D.W,-D.W]){
     const dest=p+d;
     if(!seen.has(dest)&&r.tiles[dest]&&r.tiles[dest]!=="#"){
       seen.add(dest);q.push([dest,first||d]);
     }
   }
 }
 throw Error("no path");
}
function expedition(seed){
 const h=guest();
 W.act(h,"delivery");
 const price=R.price(h,10);
 while(h.gold>=price){h.gold-=price;h.potions++}
 D.start(h,0,seed);
 for(let i=0;i<500&&h.run;i++){
   const r=h.run;
   if(r.fight){D.act(h,r.hp<28&&h.potions?-3:r.mp>=R.skills[0][1]?0:-1);continue}
   if(!D.ready(r)){D.move(h,direction(r));continue}
   if(r.floor<5){D.descend(h);continue}
   D.finish(h,"bank");
   assert.equal(h.won,1);
   assert(W.count(h.workshop.stock)>0);
   const gold=h.gold;
   assert(W.act(h,"delivery"));assert(!W.act(h,"delivery"));
   assert.equal(h.gold,gold+35);
   assert(!D.finish(h,"bank"));
   return true;
 }
 return false;
}
const seed=1;
assert(expedition(seed));
console.log("PASS 72 recipes, 12,000 normal/boss gear rolls, locks, duplicates, milestones, construction, reload and five-floor Guild delivery, seed",seed);
