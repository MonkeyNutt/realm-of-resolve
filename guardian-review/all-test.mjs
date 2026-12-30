import {roster,forms} from "../domains.mjs";
import {existsSync} from "node:fs";
// Run with Node and Chrome. Only connects to the local fixture server.
import {start} from "./server.mjs";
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
  for(let j=0;j<50;j++){
    if(await js("!!document.querySelector('"+selector+"')"))return;
    await wait(60);
  }
  throw Error("Missing "+selector);
};
async function visit(query){
  await send("Page.navigate",{url:"http://127.0.0.1:"+server.address().port+"/guardian-review/"+query});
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
  await size(1100,800);
  await visit("");
  if(process.argv.includes("--bake")){
    for(const [id,n] of [...roster.slice(1).flat().filter(m=>!["thornmaw","raikora","malachar","kronvek","nihlyx","equinox"].includes(m.id)).map(m=>[m.id,m.phases===3?256:192]),...forms.slice(1).flat().map(id=>[id,320])]){
      assert(existsSync('guardian-review/art/'+id+'.png'),id);
      const images=await js(`import('./bake.mjs').then(m=>m.bake('${id}',${n}))`);
      images.forEach((data,i)=>writeFileSync("divine/"+id+(i?"-portrait":"")+".png",Buffer.from(data,"base64")));
      images.forEach((data,i)=>writeFileSync("guardian-review/sprites/"+id+(i?"-portrait":"")+".png",Buffer.from(data,"base64")));
    }
  }
  for(const name of process.argv.includes("--partial")?["life","seasons"]:["life","tempest","wisdom","order","fate","harmony","primordials"]){
    await visit("?"+name+"#compare");await ready("article");await wait(400);await shot(name);
    assert.equal(await js("document.querySelectorAll('article').length"),name==="primordials"?21:name==="seasons"?3:6);
  }
  console.log("PASS domain and transformation sheets");
}finally{chrome.kill();server.closeAllConnections();server.close()}
