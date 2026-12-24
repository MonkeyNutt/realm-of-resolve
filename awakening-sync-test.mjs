// Two isolated stores. Only the revision transport is simulated.
import assert from "node:assert/strict";
import {fresh,rollover} from "./rules.js";
import {restore,owned} from "./heirlooms.mjs";
import {setTimeout as wait} from "node:timers/promises";
globalThis.window=new EventTarget();
globalThis.location={reload(){}};
globalThis.setInterval=()=>0;
globalThis.sessionStorage={setItem(){}};
const slot="realm.fixture";
let cloud=fresh(),rev=1,offline=false,lost=false,full=false;
cloud.progressGeneration="one";
globalThis.fetch=async(_,options)=>{
  if(offline)throw Error("offline");
  const {action,payload}=JSON.parse(options.body);
  if(action==="save"){
    if(payload.rev!==rev||payload.game.progressGeneration!==cloud.progressGeneration)
      return Response.json({error:"stale"},{status:409});
    cloud=payload.game;rev++;
    if(lost){lost=false;throw Error("interrupted")}
  }
  return Response.json({owner:"fixture",game:cloud,rev});
};
const device=()=> {
  const m=new Map();
  return {getItem:k=>m.get(k)??null,setItem(k,v){
    if(full&&k===slot)throw Error("quota");
    m.set(k,v);
  }};
};
const a=device(),b=device();
globalThis.localStorage=a;
const guest=fresh();guest.name="Fixture";rollover(guest);
guest.awakening={version:1,status:"active",checkpoint:"restoration",lightStage:"restored",goals:[2]};
a.setItem("realm.guest",JSON.stringify({game:guest}));
const auth=await import("./save.js?guest");
await auth.switchUser("register","","");
const A=await import("./save.js?a");await wait(20);
const imported=A.guestHero();
assert.deepEqual(imported.awakening,guest.awakening);
A.store(imported);await wait(20);
assert.equal(cloud.progressGeneration,"one");
assert.throws(()=>A.guestHero());
for(const key of ["owner","resolve.cloud.v1",slot])b.setItem(key,a.getItem(key));
globalThis.localStorage=b;
const B=await import("./save.js?b");await wait(20);
const gold=cloud.gold;
offline=true;
assert(restore(B.game));B.store(B.game);await wait(20);
assert(B.read().dirty);
globalThis.localStorage=a;
offline=false;
const old=A.read();
assert(restore(A.game));
full=true;assert.throws(()=>A.store(A.game),/quota/);full=false;
assert.deepEqual(A.read(),old);
lost=true;A.store(A.game);await wait(20);
assert(A.read().dirty);assert.equal(cloud.gold,gold+100);
await A.sync();assert(A.conflict);A.resolve(false);
globalThis.localStorage=b;
await B.sync();assert(B.conflict);B.resolve(false);
assert(!restore(B.game));assert.equal(B.game.gold,gold+100);
const claimed=structuredClone(cloud);
cloud=old.game;rev++;
await B.sync();assert(B.choiceBlocked(false));B.resolve(true);await B.sync();
assert(owned(cloud));assert.equal(cloud.gold,claimed.gold);
cloud=fresh();cloud.progressGeneration="two";rev++;
await B.sync();assert(B.choiceBlocked(true));B.resolve(true);assert(B.conflict);
B.resolve(false);assert.equal(B.game.progressGeneration,"two");assert(!owned(B.game));
globalThis.localStorage=device();
delete guest.awakening;
localStorage.setItem("realm.guest",JSON.stringify({game:guest}));
const veteran=await import("./save.js?legacy");
assert.equal(veteran.game.awakening.status,"bypassed");
assert(!restore(veteran.game));
console.log("PASS fixture registration, two finishes, quota, lost acknowledgement, reconnect, stale backup, generation and veteran");
