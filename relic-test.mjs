import assert from "node:assert/strict";
import {fresh} from "./rules.js";
import {upgrade} from "./sanctuary/model.mjs";
import * as X from "./expedition.mjs";
import * as D from "./dungeon.js";
import {weapon} from "./workshop.mjs";
import {relicPools,drop,discovered} from "./weapon-loot.mjs";
import {collection,firstFind} from "./relic-ui.mjs";
import {track} from "./arsenal.mjs";
for(const [world,pool] of relicPools.entries()){
 const g=upgrade(fresh());Object.assign(g,{won:6,energy:100});
 const j=X.journal(g);
 assert.equal(collection(g,world),"");
 j.book[12*world+11]={wins:1};
 assert.equal(collection(g,world).split("Unknown relic").length,5);
 D.start(g,world,73,X.floor,X.width);
 const results=new Set();
 for(let i=0;i<1000;i++)results.add(drop(g,"boss",.049999,.1,i/1000));
 assert.deepEqual(results,new Set(pool));assert.equal(results.size,4);
 for(const d of pool){
   const h=structuredClone(g);
   h.run.items=[{...weapon(d),unique:true}];track(h);
   assert.equal(firstFind(h,0),d);assert(!firstFind(h,1));assert(!discovered(h,d));
   assert(!collection(h,world).includes(d.name));
   for(const result of ["death","bank","retreat"]){
     const a=structuredClone(h);a.run.pos=a.run.exit;a.run.foes=[];a.run.fight=null;
     D.finish(a,result);assert(!a.run);
     assert.equal(discovered(a,d),result!=="death");
     assert.equal(collection(a,world).includes(d.name),result!=="death");
     if(result!=="death"){
       a.gear=[];a.run=h.run;assert(!firstFind(a,0));
     }
   }
 }
}
console.log("PASS 24 exclusive relics, hidden records, death, extraction, retreat and previous discoveries");
