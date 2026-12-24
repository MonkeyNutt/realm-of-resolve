// Headless guest-only smoke tests. Force deterministic frames inside narrow viewports.
import {start} from "./preview.mjs";
import {execFile} from "node:child_process";
import {tmpdir} from "node:os";
import {promisify} from "node:util";
import assert from "node:assert/strict";
import {once} from "node:events";
const check=async()=>{
 const wait=ms=>new Promise(done=>setTimeout(done,ms));
 if(top===window){
   const frame=document.createElement("iframe");
   frame.width=320;frame.height=640;
   frame.src=location.href;
   document.body.replaceChildren(frame);
   return;
 }
 window.onerror=msg=>top.document.title="FAIL "+msg;
 const q=s=>document.querySelector(s);
 const click=async a=>{
   const b=q('[data-a="'+a+'"]');
   if(!b||b.disabled)throw Error(a);
   b.click();await wait(30);
 };
 let tick;
 window.requestAnimationFrame=f=>{tick=f;return 1};
 window.cancelAnimationFrame=()=>{tick=null};
 await import("./app.js");
 await (await import("./demo.mjs")).enter();
 await wait(180);
 const save=()=>JSON.parse(localStorage.getItem(globalThis.demoSlot)).game;
 if(location.hash==="#explore"){
   const {monster}=await import("./monsters.mjs");
   for(const large of [false,true]){
     const art=document.createElement("canvas");art.width=96;art.height=96;
     const c=art.getContext("2d"),seen=new Map();
     for(let id=0;id<72;id++){
       c.clearRect(0,0,96,96);monster(c,id,48,84,1200,large);
       const data=art.toDataURL();
       if(seen.has(data))throw Error("identical "+large+" "+id+" and "+seen.get(data));
       seen.set(data,id);
     }
   }
   tick(220);
   const p=save().run.pos;
   window.dispatchEvent(new KeyboardEvent("keydown",{key:"ArrowRight"}));tick(430);
   window.dispatchEvent(new KeyboardEvent("keyup",{key:"ArrowRight"}));
   if(save().run.pos!==p+1)throw Error("arrow");
   q("#sneak").click();q("#supplies").click();q("#close3").click();
   for(const width of [320,390,430,1000]){
     window.frameElement.width=width;
     const pad=q("#pad3").getBoundingClientRect(),actions=q("#depth footer").getBoundingClientRect();
     if(width<=600 ? pad.left<actions.right : pad.right>actions.left)throw Error("control layout "+width);
   }
   window.frameElement.width=320;
   await click("back");await click("go dungeons");await click("resume");
   if(!q("#depth")||save().energy!==90||!save().run.sneak)throw Error("resume");
 }else{
   if(!q("#duel")||!q('[data-a="act -2"]').disabled)throw Error("boss");
   for(const width of [320,390,430,1000]){
     window.frameElement.width=width;
     if(q("#duel").scrollWidth>innerWidth+1)throw Error("overflow "+width);
   }
   window.frameElement.width=320;
   await click("cast skills");await click("cast");await click("cast items");await click("cast");
   await click("cast fight");await click("act -5");await wait(2150);
   const game=save(),boss=game.run.foes.find(e=>e.kind===2);
   if(!boss.turn||boss.hp===boss.max)throw Error("attack");
   await click("back");await click("go dungeons");await click("resume");
   if(!q("#duel"))throw Error("battle resume");
 }
 top.document.title="PASS";
};
const server=start(0,"globalThis.testFlow=true;void ("+check.toString()+")().catch(e=>top.document.title='FAIL '+e.message);");
await once(server,"listening");
try{
 for(const hash of ["explore","boss0","boss1","boss2","boss3","boss4","boss5"]){
   const url="http://127.0.0.1:"+server.address().port+"/realm-of-resolve/#"+hash;
   const {stdout}=await promisify(execFile)("C:/Program Files/Google/Chrome/Application/chrome.exe",
     ["--headless","--disable-gpu","--user-data-dir="+tmpdir()+"/depth-"+Date.now(),"--virtual-time-budget=6000","--dump-dom",url],
     {windowsHide:true,timeout:18000});
   const title=stdout.match(/<title>(.*?)<\/title>/)?.[1];
   console.log(hash,title);assert.equal(title,"PASS");
 }
}finally{server.close()}
