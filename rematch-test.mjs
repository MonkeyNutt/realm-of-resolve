import assert from "node:assert/strict";
import {fresh} from "./rules.js";
import {start,health} from "./sentinel.mjs";
import {journal,practice,recover,recordTurn} from "./sentinel-record.mjs";
import {commit,quote,summary} from "./divine.mjs";
import {missingRecords} from "./quest-sync.mjs";

const prev=Date.parse("2026-01-31T23:59:59Z"),time=prev+5000;
const g={...fresh(),name:"Player",zone:"UTC",monthly:{history:[{id:"q",eligible:true,stat:0,completed:prev-1}]}};
const write=patch=>Object.assign(g,patch);
commit(g,prev,quote(g,prev,0,"q","original"),write);
g.divine.active=journal({...g.divine.active,battle:start(g,"original")});
const advance=(slot,action)=>{
  const r=g.divine[slot];
  const step=()=>recordTurn(g,slot,r.request,r.battle,action,time);
  const result=step();
  write(result.patch);
  assert.throws(step);
  const saved=g.divine[slot]||g.divine.victories[0];
  const clone=JSON.parse(JSON.stringify(saved));
  const battle=clone.battle;delete clone.battle;
  assert.deepEqual(recover(clone),battle);
};
assert(summary(g,time).available);
assert(!summary(g,time).cost);
advance("active","begin");
for(let i=0;i<18;i++)advance("active","brace");
const checkpoint=structuredClone(g.divine.active);
assert.equal(checkpoint.battle.phase,"rise");
assert.equal(checkpoint.battle.hp,1);
assert.equal(checkpoint.period,"2026-01");
assert.throws(()=>recover({...checkpoint,request:"other"}));
assert.throws(()=>recover({...checkpoint,log:{...checkpoint.log,actions:["begin"]}}));
advance("active","begin");
for(const action of ["attack","attack","titan"])advance("active",action);
assert.equal(summary(g,time).cost,"Blessing");
assert.equal(g.divine.victories.length,1);
const previous=structuredClone(g);
g.divine.active={request:"different",stat:1,rank:0,period:"2026-02",battle:{turn:6}};
const concurrent=structuredClone(g.divine.active);
for(let attempt=1;attempt<=3;attempt++){
  write(practice(g,attempt===1,"practice"+attempt));
  assert.throws(()=>practice(g,true));
  if(attempt===1)advance("practice","begin");
  const moves=["s1","s1","brace","s1","s1","counter","s1","titan","brace","s1","attack"];
  while(g.divine.practice.battle.phase!=="victory"){
    const b=g.divine.practice.battle;
    const id=b.phase==="rise"?"begin":b.assisted?b.empowered===2?"titan":"attack":attempt===2?"brace":moves.shift();
    advance("practice",id);
  }
  assert.equal(g.divine.practice.newMastery,attempt===1);
  assert.equal(g.divine.victories[0].masteryRequest,"practice1");
  assert.equal(g.divine.victories[0].date,previous.divine.victories[0].date);
  assert.deepEqual(g.divine.victories[0].entitlement,previous.divine.victories[0].entitlement);
  assert.deepEqual(concurrent,g.divine.active);
  assert.deepEqual(previous.divine.debits,g.divine.debits);
  assert.deepEqual(previous.monthly,g.monthly);
  assert.equal(g.divine.victories.length,1);
  assert.equal(g.gold,previous.gold);assert.equal(g.x,previous.x);
  g.divine.practice=null;
}
const stale=structuredClone(g);stale.divine.victories[0].unassisted=false;
assert(missingRecords(g,stale));
for(const chain of [[-5],[-4,-1],[-2,-7,6,-3],[4,-15,3],[-99,100]]){
  const b={hp:5,p:{hp:10},phase:"turn"};
  for(const delta of chain)health(b,delta);
  assert.equal(b.phase,"rise");assert.equal(b.hp,1);assert.equal(b.resolve,100);
}
console.log("PASS deterministic recovery, carryover, lethal chains, stale actions, parallel reservation and permanent mastery");
