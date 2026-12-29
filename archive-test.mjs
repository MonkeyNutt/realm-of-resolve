import assert from "node:assert/strict";
import {records,objective} from "./resolve-book.mjs";
import {fresh,rollover,today} from "./rules.js";
const g=fresh();
g.zone="America/New_York";
assert.equal(records({total:55}).daily,55);
assert.equal(records(g).days,0);
const on=date=>today(g,new Date(date));
rollover(g,on("2026-12-07T07:59Z"));
g.done=[1,3,5];g.dailyLog.history[g.day]={completed:3};
assert.equal(records(g).days,1);
rollover(g,on("2026-12-07T08:00Z"));
assert.equal(records(g).days,1);
g.done=[4];assert.equal(records(g).days,2);
const history=[];
g.monthly={history};
const sample={name:"New",original:{name:"Old",activity:"Save",target:200,unit:"dollars"},eligible:false};
assert.equal(objective(sample),"Save · 200 dollars");
for(let i=1;i<=13;i++){
  history.push({...sample,id:String(i),completed:i});
  const snapshot=JSON.stringify(g);
  const r=records(g);
  assert.equal(r.entries[0].completed,i);
  assert.equal(r.stage,[1,3,6,12].filter(n=>n<=i).length);
  assert.equal(JSON.stringify(g),snapshot);
}
history.push(history[0],{},null,{completed:0});
assert.equal(records(g).entries.length,13);
console.log("PASS day counts, 3 AM rollover, original objectives, old saves, repeated and late completions, all stages");

// Check the score's layers without using the host sound device.
let tick,voices=0,time=0;
globalThis.document={hidden:false,addEventListener(){}};
globalThis.localStorage={getItem:()=>null};
globalThis.setInterval=fn=>{tick=fn};
globalThis.AudioContext=class{
  get currentTime(){return time}
  createGain(){return {connect(){},gain:{setValueAtTime(){},exponentialRampToValueAtTime(){}}}}
  createOscillator(){return {connect:v=>v,frequency:{},start(){voices++},stop(){}}}
};
const audio=await import("./audio.js");
audio.unlock();
for(let i=0;i<5;i++){
  voices=0;audio.libraryMusic(i);
  for(let j=0;j<6;j++){time+=.33;tick()}
  assert.equal(voices,6+i);
}
audio.prefs.music=0;voices=0;time++;tick();assert.equal(voices,0);
audio.prefs.music=25;audio.libraryMusic();tick();assert(voices>0);
console.log("PASS five music layers, mute and exit");
