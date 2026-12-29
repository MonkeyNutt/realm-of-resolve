import {start} from "./preview.mjs";
import {execFile} from "node:child_process";
import {tmpdir} from "node:os";
import {promisify} from "node:util";
import assert from "node:assert/strict";
import {once} from "node:events";
const play=async()=>{
 if(top===window){
   const frame=document.createElement("iframe");
   frame.width=320;frame.height=710;frame.src=location.href;
   document.body.replaceChildren(frame);return;
 }
 // Drive walking frames on Chrome's virtual clock, including in the mobile iframe.
 window.requestAnimationFrame=fn=>setTimeout(()=>fn(performance.now()),40);
 window.cancelAnimationFrame=clearTimeout;
 const q=s=>document.querySelector(s);
 const wait=t=>new Promise(r=>setTimeout(r,t));
 const saved=()=>JSON.parse(localStorage.getItem("house.rowan")).game.home;
 const click=async op=>{
   const b=q('[data-home="'+op+'"]');
   if(!b||b.disabled)throw Error(op+" "+q("#notice")?.textContent);
   b.click();await wait(90);
 };
 await import("./app.js");await (await import("./demo.mjs")).enter();
 await wait(80);
 if(sessionStorage.done){
   assert(saved().name==="Cedar Court","reload");top.document.title="PASS";return;
 }
 function assert(value,label){if(!value)throw Error(label)}
 for(const width of [320,390,430,960]){
   window.frameElement.width=width;
   assert(q("#estate").scrollWidth<=innerWidth+2,"overflow");
 }
 window.frameElement.width=320;
 for(let i=0;i<12;i++){
   await click("rooms");await click("room:"+i);
 }
 await click("rooms");await click("room:0");
 await click("settings");q("#homeName").value="Cedar Court";await click("rename");
 await click("settings");await click("pets");await click("pet:0/0");
 assert(saved().pets.length===2,"pets");
 await click("close");await click("chest");await click("star:0");await click("piece:0");await click("turn:0");
 await click("chest");await click("piece:0");await click("move:0");
 const c=q("#estate canvas"),b=c.getBoundingClientRect();
 c.dispatchEvent(new PointerEvent("pointerdown",{clientX:b.left+b.width*66/264,clientY:b.top+b.height*167/236}));
 assert(saved().pieces[0].x===2,"move");
 await click("social");await click("share");await click("visit:iris");
 assert(!q('[data-home="chest"]'),"visitor edit");
 await click("social");await click("note:0");await click("note:1");await click("note:3");
 assert(q('[data-home="note:1"]').disabled,"daily limit");
 await click("close");await click("return");
 for(let i=0;i<20&&!q('[data-home="chest"]');i++)await wait(80);
 assert(q('[data-home="chest"]'),"walk home");
 await click("social");await click("share");assert(!saved().shared,"private");
 sessionStorage.done="1";location.reload();
};
const server=start(0,"globalThis.testFlow=true;void ("+play.toString()+")().catch(e=>top.document.title='FAIL '+e.message);");
await once(server,"listening");
try{
 const url="http://127.0.0.1:"+server.address().port+"/realm-of-resolve/?player=rowan";
 const {stdout}=await promisify(execFile)("C:/Program Files/Google/Chrome/Application/chrome.exe",
 ["--headless","--disable-gpu","--user-data-dir="+tmpdir()+"/estate-"+Date.now(),"--virtual-time-budget=14000","--dump-dom",url],
 {windowsHide:true,timeout:24000});
 const title=stdout.match(/<title>(.*?)<\/title>/)?.[1];console.log(title);assert.equal(title,"PASS");
}finally{server.close()}
