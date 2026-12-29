// Run with Node and Chrome. Only connects to the local fixture server.
import {start} from "./preview.mjs";
import {spawn} from "node:child_process";
import {once} from "node:events";
import {writeFileSync,mkdtempSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {setTimeout as wait} from "node:timers/promises";
import assert from "node:assert/strict";
const server=start(0);
await once(server,"listening");
const chrome=spawn(process.env.CHROME||"C:/Program Files/Google/Chrome/Application/chrome.exe",[
  "--no-first-run","--headless","--disable-gpu","--remote-debugging-pipe",
  "--user-data-dir="+mkdtempSync(join(tmpdir(),"awakening-")),"about:blank"
],{stdio:["ignore","ignore","ignore","pipe","pipe"],windowsHide:true});
let count=0,sessionId,partial="";
const pending=new Map();
chrome.stdio[4].setEncoding("utf8").on("data",data=>{
  const messages=(partial+data).split("\0");
  partial=messages.pop();
  for(const msg of messages){
    const {id,result,error}=JSON.parse(msg);
    if(id)pending.get(id)?.(result,error);
  }
});
function send(method,params={}){
  const id=++count;
  return new Promise((resolve,reject)=>{
    const timeout=setTimeout(()=>reject(Error(method)),6000);
    pending.set(id,(result,error)=>{
      clearTimeout(timeout);pending.delete(id);
      if(error)reject(Error(error.message));else resolve(result);
    });
    chrome.stdio[3].write(JSON.stringify({id,method,params,sessionId})+"\0");
  });
}
async function js(expression){
  const r=await send("Runtime.evaluate",{expression,returnByValue:true,awaitPromise:true});
  if(r.exceptionDetails)throw Error(r.exceptionDetails.exception.description);
  return r.result.value;
}
const size=(width,height)=>send("Emulation.setDeviceMetricsOverride",{width,height,deviceScaleFactor:1,mobile:width<600});
const ready=async selector=>{
  for(let j=0;j<300;j++){
    if(await js("!!document.querySelector('"+selector+"')"))return;
    await wait(60);
  }
  throw Error("Missing "+selector);
};
async function visit(query){
  await send("Page.navigate",{url:"http://127.0.0.1:"+server.address().port+"/realm-of-resolve/"+query});
  await wait(250);
}
const click=async selector=>{
  await ready(selector);await js("document.querySelector('"+selector+"').click()");await wait(60);
};
async function shot(name){
  if(process.argv.includes("--shots"))writeFileSync("../awakening-"+name+".png",Buffer.from((await send("Page.captureScreenshot")).data,"base64"));
}
try{
  const {targetId}=await send("Target.createTarget",{url:"about:blank"});
  sessionId=(await send("Target.attachToTarget",{targetId,flatten:true})).sessionId;
  let scenario="rematch";
  const saved=()=>js("JSON.parse(localStorage.getItem('preview.library."+scenario+"')).game");
  const enter=async()=>{await visit("?archive="+scenario);await ready(".monument")};
  const act=id=>click('[data-move="'+id+'"]');
  await size(320,568);await enter();await wait(300);await shot("practice");
  const before=await saved();
  assert(!before.divine.victories[0].unassisted);
  await click(".replayIntro");await click("#sentinel .skip");
  await js("document.querySelector('#eve .sign').click()");
  await ready(".rematch");await click(".replayWin");await click("#sentinel .skip");await click("#sentinel .skip");
  await click("#sentinel section button");
  assert.deepEqual((await saved()).divine,before.divine);
  await js("document.querySelector('#eve .sign').click()");
  await click(".rematch");await ready("[data-move]");
  await click("#sentinel .tools button:last-child");await click("#sentinel .tools button:last-child");
  let count=0;
  for(const id of ["s1","s1","brace","s1","s1","counter","s1","titan","brace","s1","attack"]){
    await ready("#sentinel[data-mode=turn],#sentinel[data-mode=victory]");
    if((await saved()).divine.practice.battle.phase==="victory")break;
    if(id==="s1")await click("#sentinel .moves button:nth-child(3)");
    if(id==="counter"||id==="titan")await click("#sentinel .moves button:last-child");
    await act(id);
    if(!count++){await enter();await click(".rematch");assert.equal((await saved()).divine.practice.battle.turn,1)}
  }
  await ready("#sentinel[data-mode=victory]");await click("#sentinel .skip");await shot("mastery");
  await click("#sentinel section button");
  const after=await saved();
  assert.equal(after.gold,before.gold);assert.equal(after.x,before.x);
  assert.deepEqual(after.divine.debits,before.divine.debits);assert.equal(after.divine.victories.length,1);
  assert(after.divine.victories[0].unassisted);assert(!after.divine.practice);
  console.log("PASS free rematch, replays, interrupted turn, Unshaken, no duplicate reward");
  scenario="intervention";
  await size(1040,720);await enter();await shot("carry");
  await click(".resume");await act("brace");
  await enter();await click(".recover");await ready("#sentinel[data-mode=rise]");
  await click("#sentinel .skip");
  for(const id of ["attack","attack","titan"])await act(id);
  await ready("#sentinel[data-mode=victory]");await enter();
  assert.equal((await saved()).divine.debits.length,1);
  await click(".monument button");await ready("#sentinel[data-mode=victory]");
  console.log("PASS carryover, intervention recovery and interrupted victory");
}finally{chrome.kill();server.closeAllConnections();server.close()}
