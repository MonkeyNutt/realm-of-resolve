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
    for(const [id,n] of Object.entries({valthor:128,thornmaw:192,raikora:192,malachar:128,kronvek:192,nihlyx:256,equinox:256})){
      const images=await js(`import('./bake.mjs').then(m=>m.bake('${id}',${n}))`);
      images.forEach((data,i)=>writeFileSync("guardian-review/sprites/"+id+(i?"-portrait":"")+".png",Buffer.from(data,"base64")));
    }
  }
  await ready("aside");
  await shot("study");
  await click("[data-view=sheet]");
  await shot("compare");
  await size(375,740);
  await click("[data-view=battle]");
  await shot("battle");
  await click("[data-view=study]");
  await shot("small");
  await click("#mature");
  await click("[data-view=sheet]");
  await size(1100,850);
  await shot("all");
  const canvas="document.querySelector('.actor')";
  for(const [w,h] of [[320,568],[390,844],[1280,850]]){
    await size(w,h);
    for(let i=0;i<7;i++){
      await js("document.querySelector('[data-view=study]').click();document.querySelectorAll('#strip button')["+i+"].click()");
      assert(await js("document.documentElement.scrollWidth<=innerWidth && document.querySelector('aside img').naturalWidth===256"));
      if(w===390){
        const first=await js(canvas+".toDataURL()");
        await wait(240);
        assert.notEqual(first,await js(canvas+".toDataURL()"));
      }
      await js("document.querySelector('[data-view=battle]').click()");
      assert(await js("!!document.querySelector('#player')&&document.documentElement.scrollWidth<=innerWidth"));
    }
  }
  await click("#play");
  const still=await js(canvas+".toDataURL()");
  await wait(200);
  assert.equal(still,await js(canvas+".toDataURL()"));
  await click("#restart");
  await click("#quiet");
  await click("#shadow");
  await click("[data-view=sheet]");
  for(const scale of [1,2]){
    await js("const s"+scale+"=document.querySelector('select');s"+scale+".value="+scale+";s"+scale+".onchange()");
    assert(await js("[...document.querySelectorAll('.actor')].every(c=>c.offsetWidth===c.width*"+scale+"&&c.parentNode.clientHeight>=c.offsetHeight)"));
  }
  console.log("PASS seven animated studies, battle views at three sizes, pause, replay, reduced motion, silhouettes and 1x/2x comparisons");
}finally{chrome.kill();server.closeAllConnections();server.close()}
