import assert from "node:assert/strict";
import * as G from "./divine-weapons.mjs";
import * as W from "./workshop.mjs";
import {track} from "./arsenal.mjs";
import {samples,sampleIndex} from "./weapon-samples.mjs";
import {weapons} from "./weapon-catalog.mjs";
const fresh=()=>{
 const g={gear:[],worn:{},sanctuary:{progress:{}}};W.state(g);return g;
};
assert.equal(samples.length,209);
for(const d of weapons.values())assert(sampleIndex(d.id)>=0);
const g=fresh();
assert.equal(G.designs.length,20);
for(const [i,{key,n}]of G.goals.entries()){
 const d=G.designs[i];
 assert(d.lore?.length>40);
 const h=fresh();
 h.sanctuary.progress[key]=n-1;assert(!G.claim(h,i,d.id));
 h.sanctuary.progress[key]=n;
 assert(!G.claim(h,i,i?"dawnkeeper":"singularity"));
 assert(G.claim(h,i,d.id));assert(!G.claim(h,i,d.id));
 g.sanctuary.progress[key]=n;
 assert(!G.claim(g,i,"briarheart"));
 if(i>1)assert(!G.claim(g,i,G.designs[i-1].id));
 assert(G.claim(g,i,d.id));assert.equal(!!g.eternalArsenal,i===19);
}
track(g);track(g);assert.equal(g.gear.length,20);
const old=fresh();old.sanctuary.progress.quests=500;
old.workshop.claims=[0];assert(!G.claim(old,0,"dawnkeeper"));
old.workshop.claims=[];const sword=W.item("Dawnkeeper",5,4,5);
old.home={pieces:[{gear:sword}]};assert(!W.act(old,"divine",0));
delete old.home;old.worn[5]=sword;assert(!W.act(old,"divine",0));
delete old.worn[5];assert(W.act(old,"divine",0));assert(!G.claim(old,0,"dawnkeeper"));
console.log("PASS 209 render keys, 20 threshold boundaries, Dawnkeeper reservation and historic ownership, duplicate and completion checks");
