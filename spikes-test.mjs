import assert from "node:assert/strict";
import * as X from "./expedition.mjs";
import * as D from "./dungeon.js";
import * as S from "./spikes.mjs";
import {fresh,derived} from "./rules.js";
const counts=[0,0,0,0,0,0];
for(const [layout,w] of [[X.floor,X.width],[D.floor,D.W]]){
 for(let seed=1;seed<=500;seed++){
  const r={seed,world:seed%6,floor:seed%5+1};layout(r);
  const ids=r.tiles.flatMap((t,i)=>S.plate(t)?[i]:[]);
  assert(ids.length>=2&&ids.length<=5);counts[ids.length]++;
  const reach=new Set([r.pos]);
  for(const i of reach)for(const d of [-1,1,w,-w]){
   const j=i+d;
   if([".","$","1","2",">"].includes(r.tiles[j]))reach.add(j);
  }
  assert(reach.has(r.exit));
  for(const i of ids){
   assert(!r.foes.some(e=>e.pos===i));assert(r.nodes[i]==null);
   assert(![-1,1,w,-w].some(d=>r.tiles[i+d]==="?"));
  }
 }
}
assert(counts.slice(2).every(n=>n>0));
console.log("Safe floors by tile count",counts.slice(2));
function fixture(legacy=false){
 const g=fresh();g.energy=100;
 assert(D.start(g,0,73,...(legacy?[]:[X.floor,X.width])));
 const r=g.run;delete r.spikes;r.foes=[];r.nodes={};r.tiles[r.pos+1]="!";
 r.tiles[r.pos]=".";S.state(r).time=4000;return g;
}
for(const legacy of [true,false]){
 const g=fixture(legacy),r=g.run,p=r.pos,hp=r.hp;
 const step=legacy?D.move:X.step,tick=legacy?D.spikeTick:X.spikeTick;
 for(const [ms,warn,danger] of [[0,false,false],[2999,false,false],[3000,true,false],[3999,true,false],[4000,false,true],[6499,false,true],[6500,false,false]]){
  r.spikes.time=ms;const v=S.phase(r,p+1);assert.equal(v.warning,warn);assert.equal(v.danger,danger);
 }
 r.spikes.time=4000;
 step(g,1);assert.equal(r.hp,hp-Math.ceil(derived(g).hp/10));assert.equal(r.pos,p);assert.equal(r.turn,1);assert.equal(r.tiles[p+1],"!");
 const h=r.hp;r.tiles[p-1]="!";step(g,-1);assert.equal(r.hp,h);
 r.spikes.time=5499;tick(g,1);assert.equal(r.pos,p);assert(r.hp<h);
 const after=r.hp;step(g,1);assert.equal(r.hp,after);
 r.spikes.time=10499;r.hp=1;r.fight=p+4;tick(g,1);assert.equal(r.spikes.time,10499);r.fight=null;
 tick(g,1);assert.equal(r.pos,p);assert.equal(r.hp,1);assert.equal(r.spikes.lost,0);
 const copy=structuredClone(g);tick(copy,100000);assert.deepEqual(copy,g);
}
{
 const g=fixture(),r=g.run,p=r.pos,w=X.width;
 r.tiles[p]="!";r.tiles[p+1]="$";r.tiles[p-1]=">";r.tiles[p-w]="#";r.tiles[p+w]=".";
 r.foes=[X.enemy(r,0,p+w)];r.trail=p-1;
 X.spikeTick(g,1);assert.equal(r.pos,p);assert.equal(r.turn,0);
 const hp=r.hp;r.spikes.time=6000;X.spikeTick(g,1);assert.equal(r.hp,hp);
 const edge={floor:1,pos:w,trail:w-1,hp:15,tiles:Array(3*w).fill("#"),foes:[]};
 edge.tiles[w]="!";edge.tiles[w-1]=".";S.state(edge).time=4200;S.player(edge,w,100);assert.equal(edge.pos,w);
}
{
 const g=fixture(),r=g.run,p=r.pos;
 const e=X.enemy(r,0,p+2);r.foes=[e];r.tiles[p+2]=".";
 X.step(g,0);assert.equal(e.pos,p+1);assert.equal(e.hp,e.max-Math.ceil(e.max/10));
 X.step(g,1);assert.equal(D.enemy(r).hp,e.hp);r.fight=null;r.group=[];
 e.hp=1;r.spikes.time=10499;X.spikeTick(g,1);
 assert.equal(r.kills.length,1);assert.equal(X.journal(g).book[0].wins,1);assert(!r.foes.length);
 const gold=r.gold;X.spikeTick(g,1);assert.equal(r.gold,gold);assert(r.xp>0);
 for(const id of [2,11]){
  const f=X.enemy(r,id,p+1);r.foes=[f];X.spikeTick(g,100);assert.equal(f.hp,f.max);
 }
}
const dt=S.clock();
assert.equal(dt(50),0);assert.equal(dt(150),100);assert.equal(dt(300,true),0);assert.equal(dt(100000),0);
console.log("PASS old layouts, exact phases, damage, blocked knockback, immunity, combat, kills and pause");
