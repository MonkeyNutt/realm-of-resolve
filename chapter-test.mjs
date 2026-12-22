import assert from "node:assert/strict";
import * as C from "./chapter.mjs";
import {fresh} from "./rules.js";
import {upgrade} from "./sanctuary/model.mjs";
import {state} from "./workshop.mjs";
import {archive} from "./chronicle.mjs";
import fs from "node:fs";
import vm from "node:vm";
const g=upgrade({...fresh(),day:"2026-12-21",gold:1700,herbs:12,total:15});
const stock=state(g).stock;
for(let i=0;i<18;i++)stock[i]=15;
assert.equal(C.next(g),0);assert(!C.build(g,0));
assert(!C.decision(g,1,0));assert(C.decision(g,0,0));assert(!C.decision(g,0,1));
assert(!C.help(g,0,4));assert(C.help(g,0,3));assert(!C.help(g,0,3));
assert(!C.build(g,10));assert.equal(C.next(g),-1);
for(let i=1;i<=6;i++){
 g.won=i;
 assert.equal(C.next(g),i);assert(C.decision(g,i,i%3));
 assert(!C.decision(g,i,i%3));C.record(g);
}
assert.equal(C.next(g),-1);
for(let i=0;i<11;i++){
 const {id,n,gold}=C.cost(g,i),a=g.gold,b=stock[id];
 assert(C.build(g,i));assert(!C.build(g,i));assert.equal(g.gold,a-gold);assert.equal(stock[id],b-n);
}
assert(C.fair(g));g.guildLife.south=true;assert(!C.fair(g));
for(let i=0;i<3;i++){assert(C.report(g,i));assert(!C.report(g,i))}
const copy=JSON.parse(JSON.stringify(g));C.record(copy);assert.deepEqual(copy.chapter,g.chapter);
assert(archive(g,String).includes("Chapter complete"));
assert.equal(C.state({chapter:{pages:[{}]}}).pages.length,1);
const legacy={won:6};assert.equal(C.next(legacy),0);assert(!C.routeKnown(legacy,1));
let cache;
vm.runInNewContext(fs.readFileSync("sw.js","utf8")+";cacheList(shell)",{self:{registration:{scope:"/"},addEventListener(){}},cacheList:s=>cache=s});
for(const f of cache)assert(fs.existsSync(f),f);
for(const f of ["./chapter.mjs","./atlas.mjs","./chronicle.mjs"])assert(cache.includes(f));
console.log("PASS story gates, choices, restored saves, ledger, seasonal limits, 11 projects and cache files");
