import assert from "node:assert/strict";
import {fresh,rollover} from "./rules.js";
import * as H from "./residence.mjs";
import * as W from "./workshop.mjs";
import {upgrade} from "./sanctuary/model.mjs";
import {homes} from "./home-demo.mjs";
const g=upgrade(fresh());rollover(g);
const s=W.state(g),h=H.home(g);
assert.equal(h.shared,false);
for(let i=1;i<=5;i++){
 s.tier=i;
 assert.equal(H.home(g).unlocked,H.limits[i]);
 const n=h.pieces.length;
 assert.equal(H.home(g).pieces.length,n);
}
const p=h.pieces[0];
assert(!H.place(h,p,0,5,7));
assert(!H.place(h,p,0,5,6));
assert(!H.place(h,p,0,1,1));
assert(H.place(h,p,0,4,3));
const blocked={unlocked:1,pieces:[H.position("chair",0,1)]};
assert(!H.place(blocked,p,0,1,0));
for(let i=0;i<4;i++){
 g.sanctuary.owned[i+"/0"]={count:1};
 assert.equal(H.togglePet(g,i+"/0"),i<3);
}
const sword=W.item("Frostblade",5,2,3);
g.gear.push(sword);
const rack=h.pieces.find(a=>a.kind==="rack");
assert(H.display(g,rack,sword));
assert(W.protectedItem(g,sword));
assert(!W.act(g,"salvage",0));
H.unmount(g,rack);
assert(!W.protectedItem(g,sword));
assert.deepEqual(upgrade(JSON.parse(JSON.stringify(g))).home,h);
const {accounts,pairs,handle}=homes();
const token=k=>accounts.get(k).token;
const post=(op,data={})=>handle(token("iris"),op,{friend:"rowan",...data});
assert.throws(()=>post("visit"));
const shared={...h,name:"<X> Hall",activities:"private",secret:"never display"};
handle(token("rowan"),"share",{enabled:true,home:shared});
const view=post("visit").home;
assert(!JSON.stringify(view).includes("private"));assert(!view.name.includes("<"));
assert.throws(()=>handle(token("newcomer"),"visit",{friend:"rowan"}));
assert.throws(()=>handle("bad","visit",{friend:"rowan"}));
for(const type of [0,1,2])post("note",{type});
assert.throws(()=>post("note",{type:1}));
assert.throws(()=>post("note",{type:4}));
assert.throws(()=>post("note",{type:"script"}));
assert.equal(post("book").entries.length,3);
pairs.clear();assert.throws(()=>post("access"));pairs.add("iris:rowan");
handle(token("rowan"),"share",{enabled:false});
assert.throws(()=>post("visit"));assert.throws(()=>post("note",{type:1}));
assert.throws(()=>handle(token("rowan"),"update",{home:shared}));
console.log("PASS tiers, path validation, pet limit, displays, save round trip, private default, denied visits, projection, revocation and daily limits");
// Explicit planning assumptions, not observed player behavior.
const gold=W.construction.reduce((a,b)=>a+b,0),runs=[1,2,3,4].reduce((a,tier)=>{
 const [a1,a2,a3]=W.buildCost({tier});
 return a+Math.ceil(Math.max(a1/4,a2/4,a3));
},0);
const days=Math.max(Math.ceil(gold/130),runs);
assert(days>=90&&days<=183);
console.log({gold,runs,days,assumptions:"One extraction per day, material yield 4/4/1, 130 net gold per day. Excludes progression gates."});
