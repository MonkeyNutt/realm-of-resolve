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
  const smart=process.argv.includes("--smart");
  const saved=()=>js("JSON.parse(localStorage.getItem('preview.library.valthor')).game");
  const enter=async()=>{await visit("?archive=valthor");await ready(".monument")};
  const act=id=>click('[data-move="'+id+'"]');
  await size(390,844);await enter();await click(".offering");await click(".confirm");
  await ready("#sentinel");await wait(3800);await shot("gilded");
  await click("#sentinel .skip");await wait(350);await shot("round");
  await click("#sentinel .tools button:last-child");await click("#sentinel .tools button:last-child");
  if(smart){
    await size(812,375);await wait(200);await shot("landscape");
    for(const id of ["s1","s1","brace","s1","s1","counter","s1","titan","brace","s1","attack"]){
      await ready("#sentinel[data-mode=turn],#sentinel[data-mode=victory]");
      const state=(await saved()).divine;
      if(!state.active)break;
      if(id==="s1")await click("#sentinel .moves button:nth-child(3)");
      if(id==="counter"||id==="titan")await click("#sentinel .moves button:last-child");
      await act(id);
    }
    await ready("#sentinel[data-mode=victory]");
    const d=(await saved()).divine;
    assert(d.victories[0].unassisted);assert(d.titles.includes("Unshaken"));
    console.log("PASS unassisted Valthor, skills, counter, mastery");
  }else{
  await act("attack");await wait(1600);await ready("[data-move]");await size(320,568);await wait(350);await shot("round2");
  await click("#sentinel .moves button:last-child");await wait(200);await shot("moves");
  await click("#sentinel .tools button");await click("#sentinel section button:last-child");
  await enter();await click(".resume");await ready("[data-move]");
  const before=await saved();assert.equal(before.divine.active.battle.turn,1);
  await size(1060,720);await wait(400);await shot("wideduel");
  for(let i=0;i<12;i++){
    await ready("#sentinel[data-mode=turn],#sentinel[data-mode=rise],#sentinel[data-mode=victory]");
    const mode=await js("document.querySelector('#sentinel').dataset.mode");
    if(mode==="victory")break;
    if(mode==="rise"){await shot("rise");await click("#sentinel .skip");continue}
    await click("[data-move]");
  }
  await ready("#sentinel[data-mode=victory]");await click("#sentinel .skip");await ready(".medal");
  await size(320,568);await wait(2000);await shot("reward");
  const after=await saved();
  assert.equal(after.gold,before.gold+5);
  assert.equal(after.divine.victories.length,1);
  assert.equal(after.divine.victories[0].unassisted,false);
  assert.equal(after.divine.debits.length,1);
  await click("#sentinel section button");await wait(400);await shot("rune");
  console.log("PASS resume, intervention, guaranteed victory, seal, one debit and return");
  }
}finally{chrome.kill();server.closeAllConnections();server.close()}
