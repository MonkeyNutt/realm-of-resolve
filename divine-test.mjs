import assert from "node:assert/strict";
import {qualified,summary,commit,quote} from "./divine.mjs";

const time=Date.parse("2026-04-01T03:59:59Z"),next=time+1000;
const record=i=>({id:"goal-"+i,stat:i%7,name:"Repeated name",diff:i%4,completed:time-10000-i,deadline:time-10000-i,eligible:true});
const g={zone:"America/New_York",total:2500,best:730,
  dailyLog:{history:Object.fromEntries(Array.from({length:365},(_,i)=>[new Date(time-i*86400000).toISOString().slice(0,10),{perfect:true}]))},
  monthly:{history:Array.from({length:48},(_,i)=>record(i))}};
const h=g.monthly.history;
h.push({...h[0]},{...record(70),overdue:1},{...record(71),deadline:1},{...record(72),eligible:false},
  {...record(73),abandoned:true},{...record(74),completed:0},{...record(75),id:null});
assert.equal(qualified(g).length,48);
const legacy={monthly:{history:[{...record(2),id:null,accepted:time-12000}]}};
assert.equal(qualified(legacy)[0].id,qualified(structuredClone(legacy))[0].id);
const write=patch=>Object.assign(g,patch);
assert.equal(commit(g,time,null,write),10);
assert.equal(commit(g,time,null,write),0);
assert.equal(summary(g,time).period,"2026-03");
assert.equal(summary(g,next).period,"2026-04");
g.zone="Asia/Tokyo";
assert.equal(summary(g,time).period,"2026-03");
assert.throws(()=>quote(g,time,1,"goal-0"));
const a=quote(g,time,0,"goal-0"),b=quote(g,time,1,"goal-1");
assert.throws(()=>commit(g,next,a,write));
const before=structuredClone(g);
assert.throws(()=>commit(g,time,a,()=>{throw Error("quota")}));
assert.deepEqual(g,before);
commit(g,time,a,write);
assert.equal(commit(g,time,a,write).request,a.request);
assert.equal(g.divine.debits.length,1);
assert(g.monthly.history.filter(q=>q.id===a.goal).every(q=>q.eligible&&q.redeemed));
assert.throws(()=>commit(g,time,b,write));
assert.equal(summary(g,next).available,true);
assert.equal(summary(g,next).cost,null);
assert.equal(g.divine.active.period,"2026-03");
function finish(){
  g.divine.victories.push(g.divine.active);
  g.divine.active=null;g.divine.revision++;
}
finish();
assert.throws(()=>commit(g,time,b,write));
assert.throws(()=>quote(g,time,0,"goal-0"));
const favor=quote(g,time,0,"goal-7");
assert.equal(favor.rank,1);
assert.equal(favor.cost,"Favor");
commit(g,time,favor,write);finish();
assert.equal(summary(g,time).cost,null);
assert.equal(summary(g,next).cost,"Blessing");
assert.equal(summary(g,next).favor,9);
assert.equal(commit(g,next,null,write),0);
g.divine.victories=Array.from({length:42},(_,i)=>({stat:i%7,rank:Math.floor(i/7)}));
assert.equal(summary(g,next).total,42);
assert.equal(summary(g,next).cost,null);
assert.throws(()=>quote(g,next,1,"goal-1"));
console.log("PASS thresholds, legacy snapshots, calendar, rollback, retry, carryover, caps, 42 wins");

import {missingRecords} from "./quest-sync.mjs";
// Two clients submit against one isolated canonical hero. The caller never supplies its balance or time.
const server={name:"A",zone:"America/New_York",progressGeneration:2,monthly:{history:[record(0),record(1)]}};
const first=structuredClone(server),second=structuredClone(server);
function submit(owner,intent,online=true){
  if(!online||owner!=="A")throw Error("Unavailable");
  return commit(server,time,intent,patch=>Object.assign(server,patch));
}
const intent=quote(first,time,0,"goal-0");
assert.throws(()=>submit("A",intent,false));
assert.throws(()=>submit("B",intent));
assert.throws(()=>submit("A",{...intent,generation:1}));
const saved=submit("A",intent);
assert.equal(submit("A",intent).request,saved.request);
assert.throws(()=>submit("A",quote(second,time,1,"goal-1")));
assert(missingRecords(server,second));
assert(!missingRecords(server,structuredClone(server)));
assert.equal(server.divine.debits.length,1);
console.log("PASS simulated two clients, stale save, owner, generation, offline rejection and lost reply");
