// Run with Node and Chrome. Only connects to the local fixture server.
import {start} from "./preview.mjs";
import {spawn} from "node:child_process";
import {once} from "node:events";
import {writeFileSync,mkdtempSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {setTimeout as wait} from "node:timers/promises";
import assert from "node:assert/strict";
export async function runBrowser(direct,run,isolated=null){
const server=isolated||start(0,direct?"globalThis.testFlow=true;\nconst {monument}=await import(\"./monuments.mjs\"),{islands}=await import(\"./sanctum-art.mjs\");\nconst board=document.createElement(\"div\");board.id=\"eve\";document.body.append(board);\nconst hero=JSON.parse(localStorage.getItem(globalThis.demoSlot)).game;\nconst id=new URLSearchParams(location.search).get(\"archive\");\nconst {roster}=await import(\"./domains.mjs\");\nmonument(board,islands[roster.findIndex(row=>row.some(m=>m.id===id))],false,hero,()=>{},()=>{});":undefined);
if(!server.listening)await once(server,"listening");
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
  const errors=[];
  await send("Runtime.enable");
  chrome.stdio[4].on("data",s=>{if(s.includes("Runtime.exceptionThrown"))errors.push(s.slice(0,520))});
  async function device(){
    const prior=sessionId;
    sessionId=undefined;
    const {browserContextId}=await send("Target.createBrowserContext");
    const {targetId}=await send("Target.createTarget",{url:"about:blank",browserContextId});
    const next=(await send("Target.attachToTarget",{targetId,flatten:true})).sessionId;
    sessionId=next;await send("Runtime.enable");
    sessionId=prior;
    return ()=>{sessionId=next};
  }
  await run({assert,size,visit,send,click,ready,wait,js,shot,errors,device});
}finally{chrome.kill();server.closeAllConnections();server.close()}
}
