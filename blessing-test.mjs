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
  const saved=()=>js("JSON.parse(localStorage.getItem('preview.library.blessing')).game");
  const journey=async name=>{
    await click("#guide");
    await js(`[...document.querySelectorAll('.bridges button')].find(b=>b.textContent===${JSON.stringify(name)}).click()`);
    await ready(".monument");
  };
  const enter=async()=>{
    await visit("?archive=blessing");await click("#sanctum");await ready("#passage");await click("#passage button");
  };
  await size(320,568);await enter();
  await journey("Scales");await shot("resources");
  assert.equal((await saved()).divine.grants.length,1);
  await click(".domains button:nth-child(3)");await ready(".offering");
  await wait(300);await shot("monument");
  await click(".offering");await shot("offer");
  await click(".confirm + button");
  assert.equal((await saved()).divine.debits.length,0);
  await click(".offering");await click(".confirm");await ready(".resume");
  assert.equal((await saved()).divine.active.cost,"Blessing");
  await enter();await journey("Scales");
  await click(".resume");await click(".simulate");
  await size(1000,760);
  await click(".domains button:nth-child(2)");await ready(".offering");
  await click(".offering");await shot("favor");
  await click(".confirm");await click(".resume");await click(".simulate");
  const g=await saved();
  assert.deepEqual(g.divine.debits.map(x=>x.cost),["Blessing","Favor"]);
  assert.equal(g.divine.victories.length,2);
  assert.equal(g.divine.grants.length,1);
  assert.equal(await js("document.querySelector('.offering').disabled"),true);
  console.log("PASS mobile cancellation, reload, resume, two simulated wins, monthly cap");
}finally{chrome.kill();server.closeAllConnections();server.close()}
