import assert from "node:assert/strict";
import * as S from "./model.mjs";
import * as D from "../dungeon.js";
import {fresh} from "../rules.js";
import {render,artKey} from "./art.mjs";
const old={...fresh(),pets:[0,6,7,7,24],pet:24,eggs:11,dust:99,total:123,run:{items:[42],pets:[10],eggs:8}};
for(const version of [1,2]){
  const g=S.upgrade({...old,version});
  assert.deepEqual(S.upgrade(g),g);
  assert.equal(g.sanctuary.equipped,"17/0");
  assert.equal(g.sanctuary.progress.quests,0);
  assert.equal(g.total,123);
  assert.deepEqual(g.run.items,[42]);
  assert.equal(g.run.eggs,undefined);
  assert.equal(g.sanctuary.dust,0);
}
assert.equal(old.eggs,11);
for(const [world,row] of S.config.origins.entries()){
  assert.equal(row.reduce((a,b)=>a+b),100);
  const counts=row.map(()=>0);
  for(let i=0;i<100;i++){
    const r={floor:5,world}, s={misses:49,serial:0};
    const rolls=[.99,.999,(i+.5)/100,.99];
    assert.equal(S.defeat(s,r,{kind:2},()=>rolls.shift(),0),3);
    counts[Math.floor(r.finds[0].id/3)]++;
  }
  assert.deepEqual(counts,row);
}
for(const [misses,bound] of [[19,10],[20,12],[30,15],[40,20],[48,20],[49,100]]){
  for(const roll of [bound-.1,Math.min(99.9,bound)]){
    const s={misses,serial:0}, r={floor:5,world:0};
    S.defeat(s,r,{kind:1},()=>0,0);
    assert.equal(s.misses,misses);
    S.defeat(s,r,{kind:2},()=>roll/100,0);
    assert.equal(s.misses,roll<bound?0:misses+1);
  }
}
const g=S.upgrade(fresh()),s=g.sanctuary;
const r={floor:5,world:0,tiles:[..."######.#########"],pos:6};
S.placeWall(s,r,4,()=>0);
assert.equal(S.search(r,r.search.at,4,1),0);
assert.equal(S.search(r,r.search.at,4,1),undefined);
S.defeat(s,r,{kind:2},()=>0,2);
assert.equal(r.finds.length,2);
S.protect(r,2);
S.settle(s,r,"death");S.settle(s,r,"bank");
assert.deepEqual(s.vault.map(e=>e.uid),[2]);
assert.equal(S.start(s,2,1,0),false);
assert(S.start(s,2,0,0));
g.gold=10000;
assert(S.speed(g,0,2,"gold",0));
assert(!S.speed(g,0,0,"gold",0));
for(let i=0;i<4;i++) S.reduce(s,"2026-01-01",i,3,0);
assert.equal(s.used,10800000);
assert.equal(S.claim(s,0,0),"0/0");
assert.equal(S.claim(s,0,0),undefined);
for(const tile of ["?","$"]){
  const game=fresh();D.start(game,0,123);
  const run=game.run;
  run.foes=[];run.tiles[run.pos+1]=tile;
  D.move(game,1);
  assert.equal(run.items.length,1);
  assert.deepEqual(run.finds,[]);
  assert.equal(run.eggs,undefined);
}
for(const size of [48,96]){
  const sprites=new Set();
  for(const name of S.species.map((_,i)=>artKey(i)))for(let i=0;i<5;i++){
    const bytes=render(name,i,size);
    assert.equal(bytes.length,size*size*4);
    assert(bytes.some(v=>v));
    assert.equal(bytes[3],0);
    sprites.add(Buffer.from(bytes).toString("base64"));
    assert.notDeepEqual(bytes,render(name,i,size,1,1));
  }
  assert.equal(sprites.size,90);
}
console.log("PASS: migration fixtures, drop tables, pity, wall, protection, timers, loot and 180 sprite renders");
