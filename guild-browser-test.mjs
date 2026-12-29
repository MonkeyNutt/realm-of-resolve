import {start} from "./preview.mjs";
import {once} from "node:events";
import {execFile} from "node:child_process";
import {promisify} from "node:util";
import {tmpdir} from "node:os";
import {resolve} from "node:path";
import assert from "node:assert/strict";
const flow=async enter=>{
 globalThis.testFlow=true;
 let f=0,pending=new Map();
 window.requestAnimationFrame=fn=>{pending.set(++f,fn);return f};
 window.cancelAnimationFrame=id=>pending.delete(id);
 async function step(selector){
   if(selector){
     const el=typeof selector==="number"?document.querySelectorAll(".sign")[selector]:document.querySelector(selector);
     if(!el||el.disabled)throw Error("Unavailable "+selector+" "+document.body.innerText.slice(0,90));
     el.click();
   }
   for(let i=0;i<140;i++){
     const frames=[...pending.values()];pending.clear();frames.forEach(fn=>fn(f*42));await Promise.resolve();
   }
 }
 const leave=async()=>{document.dispatchEvent(new KeyboardEvent("keydown",{key:"Escape",bubbles:true}));await step()};
 const act=a=>step('[data-a="'+a+'"]');
 await import("./app.js");await enter();await step();
 if(location.search.includes("trainee")){
   await step(".sign");await act("life trial");await act("back");await leave();
   for(const i of [0,1]){
     await step("#guide");await act("life find "+i);await act("life talk");await act("back");
   }
   await step(2);await step(".sign");await act("life trial");
   if(!document.body.innerText.includes("E Wayfarer")||!JSON.parse(localStorage.getItem("guild.trainee")).game.gear.some(it=>it.name==="Wayfarer cape"))throw Error("promotion");
 }else{
   await step(4);await step(".sign");await act("life loft");
   if(!document.body.innerText.includes("Council loft"))throw Error("loft");
   await leave();await leave();await step("#guide");await act("life find 3");await act("life invite");
   if(!document.body.innerText.includes("cottage"))throw Error("invitation");
 }
 document.title="PASS";
};
const server=start(0,"await ("+flow.toString()+")(enter).catch(e=>document.title='FAIL '+e.message)");
await once(server,"listening");
try{
 for(const user of ["trainee","veteran"]){
   const {stdout}=await promisify(execFile)("C:/Program Files/Google/Chrome/Application/chrome.exe",[
    "--headless","--disable-gpu","--user-data-dir="+resolve(tmpdir(),"guild-"+Date.now()),
    "--dump-dom","--virtual-time-budget=5000","http://127.0.0.1:"+server.address().port+"/realm-of-resolve/?guild="+user+"#hall"
   ],{windowsHide:true,timeout:30000});
   console.log(user,stdout.match(/<title>(.*?)<\/title>/)?.[1]);assert(stdout.includes("<title>PASS</title>"));
 }
}finally{server.close()}
