// Exercise the real save queue against an isolated revision transport.
import assert from "node:assert/strict";
import {setTimeout as wait} from "node:timers/promises";
import {fresh,rollover} from "./rules.js";
import {upgrade} from "./sanctuary/model.mjs";
import * as M from "./monthly.mjs";
import * as A from "./activity.mjs";
import {missingRecords} from "./quest-sync.mjs";

globalThis.window=new EventTarget();
globalThis.location={reload(){}};
globalThis.setInterval=()=>0;
globalThis.sessionStorage={setItem(){}};
const slot="realm.fixture";
const g=upgrade(fresh());
g.name="Test";rollover(g);
g.awakening={version:1,status:"bypassed"};
const time=Date.now();
M.configure(g,0,{...M.templates[0],diff:1},time);
let cloud={rev:1,game:g},lose=false,offline=false,writes=0;
const data=new Map([["owner","fixture"],["resolve.cloud.v1","a".repeat(64)],[slot,JSON.stringify(cloud)]]);
globalThis.localStorage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};
globalThis.fetch=async(_,options)=>{
  if(offline)throw Error("offline");
  const {action,payload}=JSON.parse(options.body);
  if(action==="save"){
    if(payload.rev!==cloud.rev)return Response.json({error:"stale"},{status:409});
    cloud={game:payload.game,rev:cloud.rev+1};writes++;
    if(lose){lose=false;throw Error("lost response")}
  }
  return Response.json({...cloud,owner:"fixture"});
};
const S=await import("./save.js?quests");await wait(20);
const log=(id,n)=>A.submit(S.game,S.game.monthly.slots[0],id,n,[],time+1);
log("half",8);lose=true;
S.store(S.game);await wait(20);
assert(S.read().dirty);assert.equal(cloud.game.gear.length,1);
await S.sync();
assert(!S.read().dirty&&!S.conflict);assert.equal(writes,1);
assert.equal(log("half",8),undefined);
offline=true;log("final",8);S.store(S.game);await wait(20);
assert(S.read().dirty);assert.equal(S.game.monthly.history.length,1);
offline=false;await S.logout();await S.switchUser("login","","a".repeat(64));
assert(S.read().dirty);
await S.sync();assert.equal(cloud.game.monthly.history.length,1);
assert.equal(cloud.game.gear.length,1);
assert.equal(cloud.game.monthly.history[0].eligible,true);
assert(missingRecords(cloud.game,g));
const snapshot=structuredClone(cloud);
cloud={game:g,rev:cloud.rev+1};
await S.sync();assert(S.conflict);
const backup=slot+".cloud-before-conflict."+S.read().stamp;
S.resolve(true);assert.equal(JSON.parse(data.get(backup)).rev,cloud.rev);
await S.sync();assert.equal(cloud.game.gold,snapshot.game.gold);
cloud.rev++;cloud.game.questWrite="other-device";
S.store(S.game);await wait(20);assert(S.conflict);
const local=slot+".before-conflict."+S.read().stamp;
S.resolve(false);assert(data.has(local));
data.set(slot,JSON.stringify({...S.read(),stamp:"new-tab"}));
assert.throws(()=>S.store(S.game),/another tab/);
console.log("PASS lost acknowledgement, offline sign-in, eligibility, two-sided backups, stale tabs and reward deduplication");
