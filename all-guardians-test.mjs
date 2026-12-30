import assert from "node:assert/strict";
import {fresh} from "./rules.js";
import {start,options,resolveTurn,health} from "./sentinel.mjs";
import {journal,recordTurn,recover,practice} from "./sentinel-record.mjs";
import {commit,quote} from "./divine.mjs";
import {roster,publicHonors,honors} from "./domains.mjs";
import {stage} from "./might.mjs";
const g={...fresh(),zone:"UTC",monthly:{history:[]}};
const save=p=>Object.assign(g,p);
for(const [n,m]of roster.flat().entries()){
  const stat=Math.floor(n/6),rank=n%6,time=Date.UTC(2021,n,15),id=m.id;
  const q={stat,completed:time-1,eligible:true,id};
  g.monthly.history.push(q);
  commit(g,time,quote(g,time,stat,id,id),save);
  const gold=g.gold;
  g.divine.active=journal({...g.divine.active,battle:start(g,id,rank,stat)});
  const seen=new Set();
  for(let i=0;i<65&&g.divine.active;i++){
    const b=g.divine.active.battle;
    seen.add(stage(b));
    const move=b.phase==="turn"?options(b)[0][0]:"begin";
    save(recordTurn(g,"active",id,b,move,time+i).patch);
    const record=g.divine.active||g.divine.victories.at(-1);
    assert.deepEqual(recover(structuredClone(record)),record.battle);
    assert(record.battle.hp>0);
  }
  assert.equal(g.divine.victories[n].seal,m.seal);
  assert.equal(g.gold,gold+m.gold);
  assert.equal(seen.size,m.phases,id);
  g.divine.pending=null;
  save(practice(g,false,"retry-"+id,rank,stat));
  for(let j=0;j<60;j++){
    const a=g.divine.practice,b=a.battle;
    if(b.phase!=="turn")break;
    const available=id=>options(b).some(o=>o[0]===id&&!o[3]);
    const move=b.turn%3===2?available("counter")?"counter":"brace":b.hp<b.p.hp*.55&&available("renew")?"renew":stat===5?"safe":b.twins&&b.turn%2?"shade":"attack";
    save(recordTurn(g,"practice",a.request,b,move,time+j).patch);
  }
  const result=g.divine.practice.battle;
  if(result.phase!=="victory")console.log("needs mastery tuning",id,result.turn,result.boss);
  g.divine.practice=null;
  assert.equal(g.gold,gold+m.gold);
  for(let i=0;i<m.phases;i++){
    let b=start(g,id,rank,stat);b.boss=Math.ceil(b.max*(1-(i+.25)/m.phases));
    health(b,-b.hp);assert.equal(b.hp,1);b.phase="turn";
    for(const move of ["attack","attack","titan"])b=resolveTurn(b,move).b;
    assert.equal(b.phase,"victory");
  }
}
const d=g.divine;
assert.equal(new Set(d.victories.map(v=>v.entitlement.id)).size,42);
assert(d.victories.every(v=>!v.entitlement.claimed));
assert(d.endingPending);
assert.equal(honors(d).auras.length,8);
d.display={seals:[41,41,42,999,2,3,4],title:"unknown"};
assert.equal(publicHonors(d,false),null);
assert.deepEqual(publicHonors(d,true).seals,[41,2,3]);
assert.equal(publicHonors(d,true).title,null);
assert.equal(honors(d).mastered,42);
console.log("PASS 42 first clears and rematches, journal recovery, all intervention stages, seals, mastery, privacy and ending");
