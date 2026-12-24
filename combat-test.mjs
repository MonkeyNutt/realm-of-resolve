import assert from "node:assert/strict";
import * as X from "./expedition.mjs";
import * as D from "./dungeon.js";
import * as S from "./sanctuary/model.mjs";
import * as R from "./rules.js";
import {stages,snapshot} from "./combat.mjs";

function encounter(seed,count=1){
 const g=S.upgrade(R.fresh());g.total=1000;
 D.start(g,0,seed,X.floor,X.width);
 const r=g.run;
 const foes=[5,6,7].slice(0,count).map((id,i)=>X.enemy(r,id,r.foes[i].pos));
 r.foes=foes;X.encounter(g,foes[0]);r.group=foes.map(e=>e.pos);
 for(const e of foes){
   e.hp=e.max=120;
   X.journal(g).book[e.species]={wins:0,tests:[]};
 }
 return g;
}
const seen=new Set();
for(let i=1;i<=120;i++){
 const g=encounter(i,3),r=g.run;
 const id=[-1,-5,-6,1,4,13,2,-3,-4,-9,5,-7][i%12];
 g.moves=[1,4,13,id];r.charge=100;g.ether=2;r.hp-=6;
 const copy=structuredClone(g),view=snapshot(g),turn={};
 const result=X.act(g,id,turn);
 assert(result);
 assert.deepEqual(result,X.act(copy,id));assert.deepEqual(g,copy);
 assert.equal(turn.replies.reduce((a,b)=>a+b.damage,0),result.hurt);
 assert.equal(turn.hits.reduce((a,b)=>a+b.damage,0),result.hit);
 const steps=stages(turn,view.run.foes);
 assert.deepEqual(steps.filter(a=>a.reply&&a.impact).map(a=>a.type),["melee","ranged","magic"]);
 for(const hit of turn.hits){
   if(hit.critical)seen.add("crit");if(hit.strong)seen.add("weak");
 }
 for(const reply of turn.replies){
   if(reply.dodge)seen.add("dodge");if(reply.block)seen.add("block");
 }
 if(turn.after>turn.hp)seen.add("heal");
}
for(const tag of ["crit","weak","block","heal","dodge"])assert(seen.has(tag),tag);
for(const count of [1,3]){
 const g=encounter(1,count),turn={};
 g.run.foes[0].hp=1;
 const view=snapshot(g);
 X.act(g,-1,turn);
 assert.equal(turn.replies.length,count-1);
 assert(!turn.replies.some(a=>a.pos===turn.hits[0].pos));
 assert.equal(view.run.foes[0].hp,1);
 if(count===1)assert(!stages(turn,view.run.foes).some(a=>a.reply));
}
const g=encounter(73),turn={};g.run.hp=1;
const view=snapshot(g);
X.act(g,-1,turn);
assert(!g.run);assert(view.run.fight);
assert.deepEqual(stages(turn,view.run.foes).map(a=>a.ms),[300,250,400,300,250,150]);
console.log("PASS 120 deterministic turns, damage, order, labels, healing, timing, defeated targets and death");
