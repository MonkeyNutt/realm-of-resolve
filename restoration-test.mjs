import assert from "node:assert/strict";
import * as R from "./rules.js";
import * as X from "./expedition.mjs";
import * as D from "./dungeon.js";
import {upgrade} from "./sanctuary/model.mjs";
import {restore,equipped,names,owned} from "./heirlooms.mjs";
assert.equal(new Set(names).size,R.classes.length);
for(const [role] of R.classes.entries()){
  const g=upgrade(R.fresh());
  Object.assign(g,{role,gold:12,title:"Wayfarer",gear:Array.from({length:100},(_,id)=>({id})),
    awakening:{status:"active",checkpoint:"firstLight",lightStage:"restored"}});
  g.worn[5]={slot:5,world:2,tier:1};
  assert(!restore(g));g.awakening.checkpoint="restoration";
  const expected=structuredClone(g);
  assert(restore(g));assert(owned(g));assert.equal(equipped(g),null);
  assert.equal(g.gold,112);assert(g.story.awakening.tower);assert.equal(g.awakening.claim.role,role);
  for(const key of Object.keys(expected))if(!["gold","awakening","story"].includes(key))assert.deepEqual(g[key],expected[key]);
  const loaded=upgrade(JSON.parse(JSON.stringify(g)));
  assert(!restore(loaded));assert.equal(loaded.gold,112);
  loaded.awakening.checkpoint="restoration";loaded.awakening.status="active";
  assert(!restore(loaded));assert.equal(loaded.gold,112);
  D.start(g,0,role+100,X.floor,X.width);
  X.encounter(g,g.run.foes[0]);
  const control=structuredClone(g);
  g.awakening.showLegacy=true;
  assert.equal(equipped(g),role);assert.deepEqual(R.derived(g),R.derived(control));
  const a={},b={};assert.deepEqual(X.act(g,-1,a),X.act(control,-1,b));
  assert.deepEqual(a,b);
}
console.log("PASS all class grants, full bags, claims, migration, combat and stats");
