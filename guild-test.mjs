import assert from "node:assert/strict";
import {fresh,price} from "./rules.js";
import * as L from "./guild-life.mjs";
import {schedule} from "./villagers.mjs";
const g=Object.assign(fresh(),{day:"2026-12-21",depth:30,total:1000,herbs:8});
const partial={guildLife:{rank:3,people:[{xp:15}]}};
const restored=L.state(partial);
assert.equal(restored.people.length,12);assert.equal(restored.people[0].xp,15);
assert.deepEqual(L.state(partial),structuredClone(restored));
const s=L.state(g),guild=(op,id)=>L.act(g,op,id,true);
for(const k of ["daily","weekly"]){
 const b=L.boards(g)[k],rows=b.rows,first=rows[0].id;
 assert.equal(rows.length,5);
 assert(!L.act(g,"accept",first));
 assert(guild("reroll",first));
 assert(!guild("accept",first));
 assert(!guild("reroll",rows[1].id));
 for(const a of rows.slice(0,3))assert(guild("accept",a.id));
 const a=rows[0];
 L.progress(g,a.metric,a.goal);
 assert(!L.act(g,"turnin",a.id,false,(a.npc+1)%12));
 assert(L.act(g,"turnin",a.id,false,a.npc));
 assert(!guild("turnin",a.id));
 assert(!guild("accept",rows[4].id));
 assert.deepEqual(L.boards(structuredClone(g))[k],b);
}
const week=s.boards.weekly,old=s.boards.daily;
g.day="2026-12-22";assert.notEqual(L.boards(g).daily,old);assert.equal(s.boards.weekly,week);
assert(!guild("turnin",old.rows[1].id));
g.day="2026-12-28";assert.notEqual(L.boards(g).weekly,week);
const date=new Date(2026,11,28,12),spots=schedule(g,date),event=s.boards.event;
s.south=true;s.clock=3;
assert.equal(L.weather(g,date).season,2);assert.deepEqual(schedule(g,date),spots);assert.equal(L.boards(g).event,event);
const a=s.boards.permanent.rows[0];assert(guild("accept",a.id));
L.extraction(g,{floor:5,kills:[0,1,2]});assert(guild("turnin",a.id));
s.rep=2000;
for(let i=1;i<=9;i++){
 assert(guild("trial"));assert(!guild("trial"));
 if(i===1){
   for(const n of [0,1])assert(L.act(g,"talk",undefined,false,n));
   assert(!L.act(g,"talk",undefined,false,0));
 }else L.progress(g,s.trial.metric,100);
 assert(guild("trial"));assert.equal(s.rank,i);
}
assert(!guild("trial"));
const meet=op=>L.act(g,op,undefined,false,0);
assert(meet("gift"));assert(!meet("gift"));assert(meet("personal"));
L.extraction(g,{floor:1,kills:[]});assert(meet("personal"));assert(!meet("personal"));
const p=price(g,100);s.people[4].xp=9;assert(price(g,100)<p);
console.log("PASS boards, limits, stale postings, payouts, visual clock, all ranks, requests and discounts");
