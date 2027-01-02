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
  for(let j=0;j<130;j++){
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
  await size(390,844);
  await visit("?monthly=1");
  await click('[data-a="trialLog 0"]');
  await js("document.querySelector('#trialAmount').value=8");
  await click('[data-a="trialSubmit"]');
  await ready(".questReceipt");
  assert(await js("!!document.querySelector('.questReceipt:modal small')"));
  assert(!await js("!!document.querySelector('#calling')"));
  await click('[data-a="dismissReceipt"]');
  await ready("#calling");
  await click("#calling > button");
  await click("#calling div button:last-child");
  await visit("?archive=late");await ready("#archivist, #eve .sign:not(.post)");
  assert(!await js("!!document.querySelector('#calling,#sanctum,#archivist')"));
  const url="?archive=calling";
  await visit(url);
  await wait(3800);
  await shot("invite");
  await click("#calling div button");
  await ready("#sageLine");
  await wait(400);await shot("sage");
  await click("#archivist button");
  const line=await js("document.querySelector('#sageLine').textContent");
  await visit(url);await ready("#sageLine");
  assert.equal(await js("document.querySelector('#sageLine').textContent"),line);
  await click("#archivist button:last-child");
  await ready("#skipGlass");await visit(url);
  await ready("#skipGlass");
  await ready("#sanctum");
  await wait(240);await shot("gate");
  await click("#sanctum");await wait(2200);
  await ready("#passage");await click("#passage button");
  await shot("door");
  await size(320,568);await wait(220);await shot("narrow");
  await size(1040,720);await wait(200);await shot("gatewide");
  await visit(url);await ready("#sanctum");
  await click("#eve .sign");await wait(1200);
  assert.equal(await js("document.querySelector('dialog[open]')?.id"),"resolveBook");
  await visit("?archive=middle");
  await ready("#eve .sign:not(.post)");
  await js("document.querySelector('#guide').click()");
  assert(!await js("!!document.querySelector('#sanctum')"));
  console.log("PASS completion, receipt, late result, invitation, resume, skip, doorway, revisit and book");
}finally{chrome.kill();server.closeAllConnections();server.close()}
