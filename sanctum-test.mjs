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
  await size(390,844);
  await visit("?archive=sanctum");
  await click("#sanctum");
  await ready("#passage");await wait(450);await shot("film");
  await click("#passage button");await wait(600);await shot("sanctum");
  if(process.argv.includes("--controls")){
    await size(320,568);
    await send("Emulation.setTouchEmulationEnabled",{enabled:true});
    async function tap(selector){
      const pt=await js(`(()=>{const b=document.querySelector('${selector}').getBoundingClientRect();return {x:b.x+b.width/2,y:b.y+b.height/2}})()`);
      await send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[pt]});
      await send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
      await wait(250);
    }
    const position=()=>js("document.querySelector('#eve .sign').style.left");
    const start=await position();
    await send("Input.dispatchKeyEvent",{type:"keyDown",key:"ArrowRight",code:"ArrowRight"});
    await wait(420);
    await send("Input.dispatchKeyEvent",{type:"keyUp",key:"ArrowRight",code:"ArrowRight"});
    assert.notEqual(await position(),start);
    await tap("#guide");await ready(".bridges");await shot("bridges");
    await tap(".bridges button:nth-child(9)");
    await ready("#celestial canvas");
    await tap("#celestial > button");
    console.log("PASS arrow travel, touch map, Vaelis on 320px");
    process.exitCode=0;
  }else{
  const travel=async name=>{
    await click("#guide");
    await js(`[...document.querySelectorAll('#celestial button')].find(b=>b.textContent===${JSON.stringify(name)}).click()`);
  };
  await travel("Vaelis");await ready("#celestial canvas");await wait(400);await shot("keeper");
  await click("#celestial > button");
  await travel("Life");await ready("#celestial");await click("#celestial > button:last-child");await wait(300);await shot("life");
  await size(1100,760);await wait(300);await shot("island");
  for(const name of ["Fate","Order","Wisdom","Might","Tempest","Harmony","Scales"]){
    await travel(name);await ready("#celestial");
    assert.equal(await js("document.querySelector('#celestial h2').textContent"),name==="Scales"?"Celestial Scales":name);
    await click("#celestial > button:last-child");await wait(200);await shot("isle-"+name);
  }
  await travel("Chronicle");await ready("#sanctum");
  await click("#sanctum");await ready("#passage");await wait(1900);
  assert(!await js("!!document.querySelector('#passage')"));
  await size(320,568);
  await travel("Replay first crossing");await ready("#passage");await wait(1900);
  assert(await js("!!document.querySelector('#passage')"));
  if(process.argv.includes("--full")){
    for(let i=0;i<6;i++){
      await wait(i?9000:2700);
      console.log(await js("document.querySelector('#passage p').textContent"));
      await shot("cross-"+i);
    }
    await wait(5200);
    assert(!await js("!!document.querySelector('#passage')"));
  }else await click("#passage button");
  console.log("PASS Sanctum entry, keeper, Life, return, repeat crossing and replay");
  }
}finally{chrome.kill();server.closeAllConnections();server.close()}
