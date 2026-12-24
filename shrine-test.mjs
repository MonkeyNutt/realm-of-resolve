import assert from "node:assert/strict";
import {classes} from "./rules.js";
import * as L from "./shrine.mjs";
import * as X from "./expedition.mjs";
import * as D from "./dungeon.js";
for(const [role] of classes.entries()){
  const hero={role,skin:1,hair:6,expression:3,dye:1,outfit:4,gender:2,gold:452,
    energy:0,potions:0,sanctuary:{equipped:"0/0",vault:[{type:1}]},run:{floor:4,hp:2,finds:[2]}};
  const before=structuredClone(hero);
  const g=L.trainingHero(hero),r=g.run;
  const walk=(d,n=1)=>{for(let j=0;j<n;j++)L.walk(g,d)};
  for(const key of ["role","skin","hair","expression","dye","outfit","gender"])assert.equal(g[key],hero[key]);
  walk(-27,2);
  assert.equal(D.enemy(r).lessonName,"Pale Wisp");
  L.lessonTurn(g,-1);
  assert.ok(L.lessonTurn(g,1).hits[0].strong);
  assert.equal(r.checkpoint,"armory");
  walk(-27,7);walk(-27);
  assert.equal(r.pos,X.index(13,11));
  walk(27);walk(-1,3);
  assert(r.discovered);
  walk(1,7);
  assert(r.opened);assert.equal(g.worn[5].name,"Gatekeeper’s practice blade");
  L.drink(g);assert.equal(r.checkpoint,"path");
  walk(-1,4);walk(-27,3);walk(1);walk(-27,2);walk(-1);walk(-27,2);
  assert.equal(D.enemy(r).lessonName,"Aurel");
  assert.equal(L.lessonTurn(g,-5).phase,true);
  const hp=r.hp;
  for(let attempt=0;attempt<3;attempt++){
    L.lessonTurn(g,-1);assert.equal(r.hp,hp);assert(r.rescued);
  }
  assert(L.lessonTurn(g,-6).replies[0].block);
  assert(r.hp>0);
  L.lessonTurn(g,-7);
  assert.equal(r.checkpoint,"restored");
  walk(-27,3);assert.equal(r.pos,r.exit);
  assert.deepEqual(r.kills??[],[]);assert.deepEqual(r.finds,[]);
  assert.equal(r.gold,0);assert.equal(r.xp,0);
  for(const cp of L.checkpoints){
    const training=L.trainingHero(hero,cp);
    assert.equal(training.run.tiles[training.run.pos],".");
    if(cp==="restored")assert.equal(training.run.foes.length,0);
  }
  assert.deepEqual(hero,before);
}
console.log("PASS",classes.length,"classes, secret, trap detour, repeated rescue, block, extraction and active-run isolation");
