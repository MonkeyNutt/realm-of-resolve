import assert from "node:assert/strict";
import {fresh} from "./rules.js";
import {start,options,resolveTurn,health,settle} from "./sentinel.mjs";
const g=fresh();
g.stats[0].lv=4;
g.run={hp:12,mp:2};
g.worn={5:{name:"Test bow",tier:3}};
const initial={...start(g,"test"),phase:"turn"};
const saved=structuredClone(initial);
g.stats[0].lv=1;g.worn[5].tier=0;
assert.deepEqual(saved,initial);
const low={...initial,hp:4};
health(low,-3);assert.equal(low.hp,1);assert(!low.assisted);
health(low,-1);assert(low.assisted);assert.equal(low.hp,1);
health(low,-30);health(low,40);assert.equal(low.hp,1);
for(let i=0;i<18;i++){
  const setup={...start({...g,moves:[i]},"test"),phase:"turn"};
  const id=i===3?"brace":"s"+i;
  const {b}=resolveTurn(setup,id);
  assert(Number.isFinite(b.boss+b.hp+b.mp));
  assert.deepEqual(resolveTurn(structuredClone(setup),id).b,b);
}
for(let i=0;i<200;i++){
  let b={...start(g,String(i)),phase:"turn"};
  while(b.boss){
    if(b.phase==="rise")b.phase="turn";
    const actions=options(b).filter(x=>!x[3]);
    const id=i===0&&!b.assisted?"brace":actions[(b.seed+i)%actions.length][0];
    const after=resolveTurn(b,id).b;
    assert(after.hp>=1&&after.hp<=after.p.hp&&after.mp>=0&&after.resolve>=0&&after.resolve<=100);
    assert(after.turn<=21);
    b=JSON.parse(JSON.stringify(after));
  }
  if(i===0)assert(b.assisted);
  if(b.assisted)assert.equal(b.empowered,3);
}
let b={...start(g,"first"),phase:"turn"};
for(const id of ["s1","s1","brace","s1","s1","counter","s1","titan","brace","s1","attack"]){
  if(!b.boss)break;
  b=resolveTurn(b,id).b;
}
assert.equal(b.phase,"victory");assert(!b.assisted);
for(const assisted of [true,false]){
  const a={stat:0,rank:0,request:"r",goal:"q",battle:{...b,assisted}};
  const current={...g,x:47,divine:{revision:2,active:a,victories:[]},monthly:{history:[{id:"q",eligible:true}]}};
  const prev=structuredClone(current);
  const next={...current,...settle(current,a,100)};
  assert.deepEqual(current,prev);
  for(const key of ["run","stats","energy","ether","potions","worn"])assert.deepEqual(next[key],prev[key]);
  assert.equal(next.lv,2);assert.equal(next.x,7);assert.equal(next.gold,prev.gold+5);
  assert.equal(next.monthly.history[0].sealed,"r");assert(next.monthly.history[0].eligible);
  assert.equal(next.divine.titles.includes("Unshaken"),!assisted);
  assert.throws(()=>settle(next,a,101));
}
console.log("PASS all 18 skills, frozen stats, exact lethal boundary, 200 bounded trials, mastery, leveling and one-time payout");
