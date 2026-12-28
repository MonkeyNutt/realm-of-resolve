import assert from "node:assert/strict";
import * as M from "./monthly.mjs";
import * as W from "./weekly.mjs";
import {fresh,rollover} from "./rules.js";

const d=M.day,t=Date.parse("2026-03-07T12:00Z");
function hero(){
  const g=fresh();
  g.zone="America/New_York";
  rollover(g,"2026-03-07");
  return g;
}
const config={...M.templates[0],diff:0};
function log(g,amount,time,id=crypto.randomUUID()){
  const q=g.monthly.slots[0];
  return M.record(g,{id,activity:W.key(q),trial:q.id,amount,kind:q.kind,unit:q.unit},time);
}
const g=hero();
M.configure(g,0,{...config,renew:true},t);
assert.throws(()=>M.configure(g,1,config,t));
M.configure(g,1,{...M.templates[6],diff:2},t+d);
W.configure(g,0,config,t);
const daily={name:config.activity,stat:0,id:111};
assert.equal(M.daily(g,daily,t).length,2);
assert.equal(M.daily(g,daily,t).length,0);
const q=g.monthly.slots[0],gold=g.gold;
log(g,7,t+d);
assert.equal(q.claims,3);
assert.throws(()=>M.configure(g,0,{...q,diff:3},t+d,q.id));
M.configure(g,0,{...q,target:32},t+d,q.id);
assert.equal(q.deadline,t+30*d);
assert(M.configure(g,0,{...q,target:8},t+d,q.id));
log(g,24,q.deadline);
assert.equal(q.eligible,true);
assert.equal(g.gold,gold+44);
assert.equal(g.gear.length,1);
assert.equal(g.monthly.slots[0].accepted,q.deadline);
assert.equal(g.monthly.slots[1].deadline,t+31*d);
assert.equal(M.blessing(g,t+60*d).eligible.length,1);
assert.equal(M.blessing(g,Date.parse("2026-04-01T03:59Z")).period,"2026-03");
assert.equal(M.blessing(g,Date.parse("2026-04-01T04:00Z")).period,"2026-04");
for(const [delay,rate] of [[1,95],[d,95],[d+1,90],[5*d,75],[15*d,25],[200*d,25]]){
  const h=hero();
  M.configure(h,0,config,t);
  const end=t+30*d;
  M.sync(h,end+delay);
  M.sync(h,end-1);
  const restored=JSON.parse(JSON.stringify(h));
  log(restored,16,end+delay);
  const receipt=restored.monthly.history[0];
  assert.equal(receipt.paid.xp,160*rate/100);
  assert.equal(receipt.eligible,false);
  assert.equal(restored.monthly.slots[0],null);
}
const h=hero();
M.configure(h,0,config,t);
log(h,12,t);
const before=h.gold;
M.abandon(h,0,h.monthly.slots[0].id,t);
assert.throws(()=>M.configure(h,0,config,t+d-1));
M.sync(h,t+d);
M.configure(h,0,{...M.templates[8],diff:3,renew:true},t+d);
log(h,1,t+d);
assert.equal(h.gold,before+120);
assert.equal(h.gear.length,1);
const done=h.monthly.slots[0];
assert.throws(()=>M.abandon(h,0,done.id,t+d));
assert.throws(()=>M.configure(h,0,config,t+d));
M.sync(h,t+31*d);
assert.notEqual(h.monthly.slots[0].id,done.id);
log(h,1,t+31*d);
assert.equal(h.gear.length,2);
console.log("PASS monthly deadlines, late floor, sharing, edits, checkpoint protection, cooldown, renewal and eligibility");
