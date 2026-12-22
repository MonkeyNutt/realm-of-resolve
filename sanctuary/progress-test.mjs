import assert from "node:assert/strict";
import * as S from "./model.mjs";
import {fresh,shift} from "../rules.js";
const game=S.upgrade(fresh()),s=game.sanctuary;
game.board=[{id:1},{id:2},{id:3}];game.templates=[];
for(let day=0;day<100;day++){
 game.day=shift("2026-01-01",day);
 for(let i=1;i<=3;i++)S.completed(game,3,i,0);
 if(day===98)assert(!S.divine(s,S.rewards[0][0],0));
}
assert.equal(s.progress.active,100);
assert.equal(s.progress.streak,100);
assert.equal(s.progress.perfect,100);
assert.equal(s.progress.quests,300);
assert.equal(S.divine(s,S.rewards[0][0],0),"Divine egg");
assert(!S.divine(s,S.rewards[0][0],0));
s.progress.quests=65000;
for(let i=0;i<12;i++)assert.equal(S.divine(s,S.goals(s)[12][0],0,()=>0),"Divine egg");
assert(s.vault.some(e=>e.id===2));
s.progress.streak=730;
assert.equal(S.divine(s,S.rewards[2][0],0),"Divine egg");
assert.notEqual(s.vault.at(-1).id,2);
while(s.vault.length<18)assert.equal(S.divine(s,S.goals(s)[12][0],0),"Divine egg");
assert.equal(new Set(s.vault.map(e=>e.id)).size,18);
assert.equal(S.divine(s,S.goals(s)[12][0],0),"Held for future cosmetics");
assert.equal(s.held.length,1);
const week=604800000;
while(s.vault.length){
 const e=s.vault[0];assert(S.start(s,e.uid,0,0));assert(!S.speed(game,0,0,"gold",0));
 assert(!S.claim(s,0,week-1));assert(S.claim(s,0,week));
}
assert(s.titles.includes("Keeper of the Celestials"));
assert(!S.equip(game,"17/4"));
game.won=5;assert(S.equip(game,"17/4"));
assert.deepEqual(Object.keys(S.showcase(game)),["variant","background","effect"]);
for(let tier=0;tier<4;tier++)for(let id=0;id<18;id++){
 for(let attempt=1;attempt<=2;attempt++){
  const uid=++s.serial;
  s.vault.push({uid,tier,id,origin:Math.floor(id/3)});
  assert(S.start(s,uid,0,0));assert(S.claim(s,0,week));
  assert.equal(s.reveals.at(-1).duplicate,attempt===2);
  assert.equal(s.reveals.at(-1).count,attempt);
 }
}
assert.equal(s.dust,18*270);
assert.equal(s.titles.length,5);
assert(s.cosmetics.includes(27));
assert.deepEqual(S.upgrade(JSON.parse(JSON.stringify(game))).sanctuary,s);
console.log("PASS milestones, overlap, reservations, held rewards, all 90 claims, duplicates and reload");
