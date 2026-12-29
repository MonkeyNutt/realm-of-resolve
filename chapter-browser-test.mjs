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
 const act=a=>step('[data-a="'+a+'"]');
 await import("./app.js");await enter();await step();

 const guest=new URLSearchParams(location.search).get("chapter");
 const save=()=>JSON.parse(localStorage.getItem("chapter."+guest)).game;
 const verify=()=>{
   const panel=document.querySelector(".inside");
   if(!panel||panel.scrollWidth>panel.clientWidth+2)throw Error("panel overflow "+innerWidth);
 };
 verify();
 if(guest==="arrival"){
   await act("book skip");await act("back");await act("book continue");verify();
   await act("book choose 0");await act("go chronicle");await act("book read 0");await act("book continue");
   if(document.querySelector('[data-a="book choose 0"]')||save().chapter.pages.length!==1)throw Error("replay");
   await act("back");await act("back");await act("back");await act("go town");await step("#guide");
   await act("life find 3");await act("book help 0");if(!save().chapter.pages[0].done)throw Error("errand");
 }else if(guest==="builder"){
   await act("book fund 0");await act("yes");if(save().gold!==1775)throw Error("cost");
   await act("book festival");await act("book light");if(save().chapter.fairs.length!==1)throw Error("fair");
 }else{
   await act("book continue");await act("book choose 1");await act("go atlas");verify();
   for(let i=0;i<3;i++){
     await act("book road "+i);verify();await act("book survey "+i);await act("back");
   }
   await act("back");await act("back");await act("go town");await step(Array.from(document.querySelectorAll(".post")).findIndex(b=>b.textContent==="Forest Trail"));
   if(!document.body.innerText.includes("Western Forest Trail"))throw Error("road");
   await act("back");await step(5);await step();await step(".sign");await act("go chronicle");
   if(!document.body.innerText.includes("Chapter complete"))throw Error("history");
 }
 if(!localStorage.getItem("chapter."+guest+".pre-chapter")&&guest==="arrival")throw Error("backup");
 document.title="PASS";
};
const server=start(0,`
globalThis.testFlow=true;
if(window===top){
 const frame=document.createElement("iframe");
 frame.width=({arrival:320,builder:820,keeper:430})[new URLSearchParams(location.search).get("chapter")];
 frame.height=frame.width==="820"?430:760;
 frame.src=location.href;
 document.body.replaceChildren(frame);
}else{
 window.addEventListener("error",event=>window.problem=event.message);
 await (${flow.toString()})(enter).catch(e=>document.title="FAIL "+e.message);
 top.document.title=window.problem?"FAIL "+window.problem:document.title;
}`);
await once(server,"listening");
try{
 for(const user of ["arrival","builder","keeper"]){
   const {stdout}=await promisify(execFile)("C:/Program Files/Google/Chrome/Application/chrome.exe",[
    "--headless","--window-size="+({arrival:"390,800",builder:"820,430",keeper:"430,840"})[user],"--disable-gpu","--user-data-dir="+resolve(tmpdir(),"chapter-"+Date.now()),
    "--dump-dom","--virtual-time-budget=5000","http://127.0.0.1:"+server.address().port+"/realm-of-resolve/?chapter="+user
   ],{windowsHide:true,timeout:30000});
   console.log(user,stdout.match(/<title>(.*?)<\/title>/s)?.[1]);assert(stdout.includes("<title>PASS</title>"));
 }
}finally{server.close()}
