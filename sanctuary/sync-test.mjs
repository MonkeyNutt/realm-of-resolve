// Simulate the existing revision protocol without network access.
import {fresh} from "../rules.js";
import assert from "node:assert/strict";
const data=new Map([["owner","fixture"],["resolve.cloud.v1","0".repeat(64)]]);
globalThis.localStorage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
globalThis.window=new EventTarget();
globalThis.location={reload(){}};
globalThis.setInterval=()=>0;
const old={...fresh(),pets:[2,7,24],pet:24,total:15,eggs:12};
data.set("realm.fixture",JSON.stringify({rev:1,stamp:"a",game:old}));
let rev=1,cloud=old;
globalThis.fetch=async(_,options)=>{
 const {action,payload}=JSON.parse(options.body);
 if(action==="save"){
   assert.equal(payload.rev,rev);
   rev++;cloud=payload.game;
 }
 return Response.json({rev,game:cloud},{headers:{date:new Date().toUTCString()}});
};
const save=await import("../save.js");
const settle=()=>new Promise(r=>setTimeout(r,15));
await settle();
assert.equal(save.game.version,3);
assert.equal(save.game.sanctuary.equipped,"17/0");
save.store(save.game);
await settle();
assert.equal(cloud.version,3);
assert.deepEqual(Object.keys(cloud.companion),["variant","background","effect"]);
assert.equal(save.read().dirty,false);
cloud=old;rev++;
await save.sync();
assert.equal(save.status,"Conflict");
assert.equal(save.read().game.version,3);
save.resolve(true);
await save.sync();
assert.equal(cloud.version,3);
assert.equal(cloud.total,15);
assert.equal(JSON.parse(data.get("realm.fixture.pre-sanctuary.1.a")).game.eggs,12);
console.log("PASS mocked sync, profile projection, backup and older-client conflict");
