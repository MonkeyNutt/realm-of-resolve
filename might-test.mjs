import assert from "node:assert/strict";
import {fresh} from "./rules.js";
import {start,resolveTurn,options} from "./sentinel.mjs";
import {journal,recordTurn,recover} from "./sentinel-record.mjs";
import {quote,commit} from "./divine.mjs";
import {might,stage} from "./might.mjs";

const g={...fresh(),name:"Player",zone:"UTC",monthly:{history:[]}};
const write=p=>Object.assign(g,p);
for(const [i,m] of might.entries()){
  const t=Date.UTC(2026,i,15),id=m.id;
  g.monthly.history.push({id,stat:0,completed:t-1,eligible:true});
  commit(g,t,quote(g,t,0,id,id),write);
  const gold=g.gold;
  g.divine.active=journal({...g.divine.active,battle:start(g,id,i)});
  const phases=new Set();
  for(let j=0;j<60&&g.divine.active;j++){
    const b=g.divine.active.battle;
    phases.add(stage(b));
    const move=b.phase==="turn"?options(b)[0][0]:"begin";
    write(recordTurn(g,"active",id,b,move,t+j).patch);
    const saved=JSON.parse(JSON.stringify(g.divine.active||g.divine.victories.at(-1)));
    const battle=saved.battle;delete saved.battle;
    assert.deepEqual(recover(saved),battle);
    assert(battle.hp>0);
  }
  assert.equal(phases.size,m.phases);
  assert.equal(g.gold,gold+m.gold);
  assert.equal(g.divine.victories[i].seal,m.seal);
  g.divine.pending=null;
  let b={...start(g,id,i),phase:"turn"};
  while(b.phase==="turn"){
    const hit=b.turn%3===2;
    const move=options(b).find(o=>o[0]==="counter"&&!o[3]);
    const renew=b.hp<b.p.hp*.55&&options(b).some(o=>o[0]==="renew"&&!o[3]);
    b=resolveTurn(b,hit?move?"counter":"brace":renew?"renew":"attack").b;
  }
  assert.equal(b.phase,"victory",id+" mastery route");
}
assert(g.divine.volcanic&&g.divine.titles.includes("Worldshaker"));
console.log("PASS six sequential seals, recovery, phases, rewards, aura");
