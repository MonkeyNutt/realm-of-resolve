import assert from "node:assert/strict";
import {fresh,today,fill,rollover,reroll,claim,shift,boardCount} from "./rules.js";
const g=fresh();
g.zone="America/New_York";
for(const [stamp,date] of [
  ["2026-12-07T07:59Z","2026-12-06"],["2026-12-07T08:00Z","2026-12-07"],
  ["2026-03-08T06:59Z","2026-03-07"],["2026-03-08T07:00Z","2026-03-08"],
  ["2026-11-01T05:30Z","2026-10-31"],["2026-11-01T06:30Z","2026-10-31"],
  ["2026-11-01T08:00Z","2026-11-01"]
])assert.equal(today(g,new Date(stamp)),date);
rollover(g,"2026-12-07");
assert.equal(today(g,new Date("2026-12-07T06:00Z")),g.day);
assert(!rollover(g,g.day));
g.templates[1].on=false;
g.templates[2].days="0";
g.templates[3].once="2026-12-06";
g.templates[11].custom=true;
for(const value of [0,.999,.4]){
  g.board=[];fill(g,()=>value);
  assert.equal(new Set(g.board.map(q=>q.id)).size,5);
  assert(g.board.every(q=>![1,2,3].includes(q.id)));
  if(value===0)assert(!g.board.some(q=>q.custom));
  if(value===.999)assert.equal(g.board[0].id,11);
}
const fixed=structuredClone(g.board);
g.templates[fixed[0].id].name="Edited";fill(g);
assert.deepEqual(g.board,fixed);
assert(reroll(g,fixed[0].id));assert(!g.board.some(q=>q.id===fixed[0].id));
for(const q of g.board)assert(claim(g,q.id,g.day,()=>.99));
assert.equal(g.streak,1);assert.equal(g.gear.length,1);assert.equal(g.gear[0].tier,2);
assert.equal(boardCount(g),5);assert.equal(g.chest,"");
assert(!claim(g,g.board[0].id,g.day));
rollover(g,shift(g.day,1));
assert(g.dailyLog.history["2026-12-07"].perfect);
assert(!g.dailyLog.chest);assert.equal(g.streak,1);
rollover(g,shift(g.day,1));assert.equal(g.streak,1);
rollover(g,shift(g.day,1));assert.equal(g.streak,0);assert(g.curse);
g.templates.forEach(q=>q.on=q.id<2);
rollover(g,shift(g.day,1));assert.equal(g.board.length,2);
console.log("PASS 3 AM, DST, existing days, random draws, schedules, fixed assignments, rerolls, Perfect Day, grace and curse");
