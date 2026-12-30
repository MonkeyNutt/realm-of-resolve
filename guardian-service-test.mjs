import {DatabaseSync} from "node:sqlite";
import {fresh} from "./rules.js";
import {quote} from "./divine.mjs";
import {transition,project} from "./guardian-service.mjs";
import {missingRecords} from "./quest-sync.mjs";
import assert from "node:assert/strict";
const db=new DatabaseSync(":memory:"),time=Date.UTC(2026,11,28);
db.exec("create table heroes(owner text primary key,rev integer,record text);create table backups(owner text,record text)");
for(const owner of ["A","B"]){
  const game={...fresh(),name:owner,progressGeneration:4,zone:"UTC",share:[false,false,true],
    monthly:{history:[{id:"walk",name:"Private daily routine",eligible:true,completed:time-1,stat:1}]}};
  db.prepare("insert into heroes values (?,0,?)").run(owner,JSON.stringify({game,actions:[],rev:0}));
}
const load=owner=>JSON.parse(db.prepare("select record from heroes where owner=?").get(owner).record);
function mutate(owner,body,online=true){
  if(!online)throw Error("Offline");
  db.exec("begin immediate");
  try{
    const old=load(owner),next=transition(old,body,time);
    if(next!==old){
      db.prepare("insert into backups values (?,?)").run(owner,JSON.stringify(old));
      const u=db.prepare("update heroes set record=?,rev=? where owner=? and rev=?").run(JSON.stringify(next),next.rev,owner,old.rev);
      assert.equal(u.changes,1);
    }
    db.exec("commit");return load(owner);
  }catch(e){db.exec("rollback");throw e}
}
const first=load("A"),other=load("B");
const cmd={op:"start",generation:4,id:"test",rev:0,offer:quote(first.game,time,1,"walk","test")};
assert.throws(()=>mutate("A",cmd,false),/Offline/);
assert.throws(()=>mutate("A",{...cmd,generation:3}));
assert.throws(()=>mutate("A",{...cmd,offer:{...cmd.offer,cost:"Favor"}}));
const active=mutate("A",cmd);
assert.deepEqual(mutate("A",cmd),active);
assert.throws(()=>mutate("A",{...cmd,id:"duplicate"}));
assert.equal(active.game.divine.debits.length,1);
const action={op:"turns",rev:1,id:"one",request:"test",generation:4,slot:"active",actions:["begin","attack"]};
mutate("A",action);
assert.throws(()=>mutate("A",{...action,id:"other-device"}));
let device2=load("A");
assert.throws(()=>mutate("A",{...action,rev:2,id:"conflict",actions:["begin","brace","attack"]}),/Divergent/);
assert(missingRecords(device2.game,active.game));
for(let i=0;i<50&&device2.game.divine.active;i++){
  const a=device2.game.divine.active,b=a.battle;
  const next={...action,rev:device2.rev,id:"move-"+i,actions:[...a.log.actions,b.phase==="rise"?"begin":b.empowered===2?"titan":"attack"]};
  device2=mutate("A",next);
  assert.deepEqual(mutate("A",next),device2);
}
const reward=device2.game;
assert.equal(reward.gold,first.game.gold+5);
assert.equal(reward.divine.victories.length,1);
assert.deepEqual(load("B"),other);
assert.throws(()=>mutate("B",action));
const display=mutate("A",{op:"display",id:"slots",generation:4,rev:device2.rev,display:{seals:[6,5,6],title:"The Ascendant"},aura:"equilibrium"}).game;
const profile=project(display,"friend");
assert.deepEqual(profile.seals,[6]);assert.equal(profile.aura,null);assert.equal(profile.title,null);
assert(!JSON.stringify(profile).includes("Private"));
for(const relation of ["block","received","stranger","removed"])assert.equal(project(display,relation),null);
display.share[2]=false;assert.equal(project(display,"friend"),null);
const backup=db.prepare("select record from backups where owner=? order by rowid limit 1").get("A");
assert.deepEqual(JSON.parse(backup.record),first);
db.close();
console.log("PASS isolated SQLite accounts, stale and offline clients, rollback, duplicate delivery, mastery-safe handoff, Friends permissions");
