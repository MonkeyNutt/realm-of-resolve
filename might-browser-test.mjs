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
  for(const id of process.argv.includes("--final")?["azhurak"]:["ghoruun","seraphyne","mordrakk","solkaris","azhurak"]){
    await size(id==="mordrakk"?320:390,id==="mordrakk"?568:844);
    await visit("?archive="+id);await click(".monument .offering");await click(".confirm");
    await ready("#sentinel");await wait(650);await click("#sentinel .skip");
    const attack='[data-move="attack"]';
    await ready(attack);await wait(320);await shot(id);await click(attack);
    const saved=()=>js("JSON.parse(localStorage.getItem('preview.library."+id+"')).game.divine");
    await ready(attack);assert.equal((await saved()).active.battle.turn,1);
    console.log("PASS",id);
    if(id!=="azhurak")continue;
    await click("#sentinel .tools button:last-child");await click("#sentinel .tools button:last-child");
    for(let i=0;i<50;i++){
      await ready("[data-move],#sentinel .skip");
      if(!(await saved()).active)break;
      await click(await js("!!document.querySelector('#sentinel .skip')")?"#sentinel .skip":"[data-move]");
    }
    assert.equal((await saved()).victories.length,6);
    await ready("#sentinel[data-mode=victory]");await click("#sentinel .skip");
    await ready("#sentinel[data-mode=seal]");await click("#sentinel .skip");
    await ready("canvas.medal");await wait(450);await shot("forge");
    await ready("#sentinel[data-mode=reward]");
    assert((await saved()).volcanic);
    console.log("PASS final seal and forge");
  }
}finally{chrome.kill();server.closeAllConnections();server.close()}
