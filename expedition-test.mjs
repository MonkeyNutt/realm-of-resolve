import assert from "node:assert/strict";
import * as X from "./expedition.mjs";
import * as D from "./dungeon.js";
import * as S from "./sanctuary/model.mjs";
import * as R from "./rules.js";
import * as W from "./workshop.mjs";
function hero(world=0,seed=1){
 const g=S.upgrade(R.fresh());g.won=6;g.total=750;g.potions=12;
 g.lv=1+world*5; // Enter at the suggested level for this dungeon.
 g.stats.forEach(s=>s.lv=3+world*2);
 assert(D.start(g,world,seed,X.floor,X.width));
 assert.equal(g.energy,10);
 assert(!D.start(g,0));assert.equal(g.energy,10);
 return g;
}
const ids=new Set();
for(let world=0;world<6;world++){
 const locations=Array.from({length:5},()=>new Set());
 for(let seed=1;seed<=100;seed++){
   const g=hero(world,seed),r=g.run;
   for(let i=1;i<=5;i++){
     assert.equal(r.floor,i);
     const wall=r.tiles.indexOf("?");
     assert(wall>=0);
     locations[i-1].add(wall);
     assert.equal(r.tiles.filter(t=>t==="$").length,3);
     assert(X.dirs.every(d=>r.tiles[wall+d]!=="$"));
     const copy=structuredClone(g),run=copy.run;
     const approach=X.dirs.find(d=>run.tiles[wall-d]===".");
     assert(approach);
     run.pos=wall-approach;
     run.foes=[];
     X.step(copy,approach);
     assert.equal(run.tiles[wall],".");
     assert.equal(run.tiles.filter(t=>t==="$").length,4);
     assert(X.dirs.some(d=>run.tiles[wall+d]==="$"));
     if(run.search)assert.notEqual(run.tiles[run.search.at],"$");
     assert.equal(r.foes.filter(e=>e.kind===2).length,i===5?1:0);
     if(i===3)assert(r.foes.some(e=>e.mini&&X.required(e)));
     assert(r.foes.every(e=>r.tiles[e.pos]!=="#"));
     r.foes.forEach(e=>ids.add(e.species));
     if(r.foes.some(X.required)){
       r.pos=r.exit;assert(!D.ready(r));assert(!D.finish(g,"bank"));
     }
     r.foes=[];r.pos=r.exit;
     if(i<5)D.descend(g,X.floor,X.width);
   }
 }
 for(const cells of locations)assert(cells.size>20);
}
assert.equal(ids.size,72);
function play(g){
 let r=g.run;
 for(let i=0;i<2000&&g.run;i++){
   if(r.fight){
     const e=D.enemy(r),boss=e.kind===2;
     const move=X.intent(e);
     if(e.pillars)r.part=1;
     if(e.heads.some(Boolean))r.part=e.heads.indexOf(true);
     const record=g.sanctuary.misses;
     const action=r.hp<20&&r.pack.potions?-3:e.shield?-5:move==="Hammer fall"?-6:move==="Twin blades"?-7:
       r.charge===100?-9:r.mp>=3?0:-1;
     assert(X.act(g,action));
     if(!boss)assert.equal(g.sanctuary.misses,record);
     if(boss&&e.hp===0)assert.equal(e.phase,2);
     continue;
   }
   if(D.ready(r)){
     if(r.floor<5)D.descend(g,X.floor,X.width);
     else{
       assert(r.bossRolled);
       assert(r.head);
       assert(D.finish(g,"bank"));assert(X.journal(g).heads.includes(r.world));assert(!D.finish(g,"bank"));return true;
     }
     continue;
   }
   r.sneak=true;
   const goal=r.foes.find(X.required)?.pos??r.exit;
   const queue=[[r.pos,0]],seen=new Set([r.pos]);
   for(const [p,first] of queue){
     if(p===goal){X.step(g,first);break}
     for(const d of X.dirs){
       const next=p+d;
       if(!seen.has(next)&&r.tiles[next]!=="#"){
         seen.add(next);queue.push([next,first||d]);
       }
     }
   }
 }
 return false;
}
for(let w=0;w<6;w++){
 const g=hero(w,3);
 W.act(g,"delivery");
 assert(play(g),"expedition "+w);
 assert.equal(g.energy,10);
 assert.equal(S.upgrade(g).expeditions.heads[0],w);
}
const g=hero(),r=g.run;
r.foes=[0,1,2].map((n,i)=>X.enemy(r,n,r.pos+i+1));
X.encounter(g,r.foes[0]);r.group=r.foes.map(e=>e.pos);
for(const e of r.foes)X.journal(g).book[e.species]={wins:0,tests:[]};
g.moves[0]=4;g.known.push(4);
for(const e of r.foes)e.hp=e.max=120;
X.act(g,4);assert(r.foes.every(e=>e.hp<120));assert.equal(r.cool[4],2);assert(!X.act(g,4));
r.failures=3;assert(X.act(g,-2));assert(!r.fight);
D.finish(g,"retreat");
g.gold=50;const start=g.gold;
assert(X.train(g,"study",10));assert(X.train(g,"writeKit",0,"Moss"));
assert(X.train(g,"resetTree"));assert.equal(g.gold,start);assert(!g.known.includes(10));
assert(X.train(g,"readKit",0));
console.log("PASS 3000 floors, 72 species, six complete campaigns, egg gating, boss phases, cooldowns, area attacks, escape and training");
