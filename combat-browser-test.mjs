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
 const mode=location.hash.slice(6);
 if(mode==="finish")matchMedia("(prefers-reduced-motion: reduce)").matches||localStorage.setItem("sound",JSON.stringify({fx:0,music:0,still:true}));
 await import("./app.js");await (await import("./demo.mjs")).enter();await wait(120);
 const saved=()=>JSON.parse(localStorage.getItem(globalThis.demoSlot)).game;
 if(location.hash==="#boss3"){
   if(sessionStorage.turn){
     if(JSON.stringify(saved().run)!==sessionStorage.turn||!q("#duel"))throw Error("reload state");
     top.document.title="PASS";return;
   }
   await click("cast fight");await click("act -1");
   if(!q("#duel").inert||!saved().run.foes.find(e=>e.kind===2).turn)throw Error("unsaved attack");
   sessionStorage.turn=JSON.stringify(saved().run);location.reload();return;
 }
 await click("cast fight");
 const scene=q("#duel"),hp=q(".playerHP").textContent,enemy=q(".enemyHP").textContent;
 const labels=[];
 new MutationObserver(()=>labels.push(q("output")?.textContent)).observe(q("output"),{childList:true});
 const button=q('[data-a="act -1"]');
 button.click();button.click();await wait(60);
 if(!scene.inert||q(".enemyHP").textContent!==enemy)throw Error("early change or no lock");
 const snapshot=JSON.stringify(saved());
 await wait(550);
 if(q(".enemyHP").textContent===enemy||q(".playerHP").textContent!==hp)throw Error("impact order");
 await wait(1100);
 if(mode==="party"||mode==="finish")await wait(1500);
 if(JSON.stringify(saved())!==snapshot)throw Error("double resolve");
 if(scene.isConnected)throw Error("turn stuck");
 if(mode==="loss"){
   if(saved().run)throw Error("expected death");
 }else{
   const run=saved().run;
   if(mode==="boss"&&run.foes.find(e=>e.kind===2).phase!==2)throw Error("phase");
   if(mode==="finish"&&run.group.length!==2)throw Error("kill");
   if(mode==="party"&&!labels.join().match(/Spear Scout.*Powder Goblin.*Mushroom Hexer/))throw Error("order "+labels.join());
   if(mode==="solo"){
     await click("cast skills");await click("act 1");await wait(1800);
     if(!labels.includes("Attack")||!saved().run.mp)throw Error("skill");
   }
 }
 top.document.title="PASS";
};
const server=start(0,"globalThis.testFlow=true;void ("+check.toString()+")().catch(e=>top.document.title='FAIL '+e.message);");
await once(server,"listening");
try{
 for(const hash of ["boss3","duel-solo","duel-party","duel-finish","duel-loss","duel-boss"]){
   const url="http://127.0.0.1:"+server.address().port+"/realm-of-resolve/#"+hash;
   const {stdout}=await promisify(execFile)("C:/Program Files/Google/Chrome/Application/chrome.exe",
     ["--headless","--no-first-run","--disable-background-networking","--disable-gpu","--user-data-dir="+tmpdir()+"/depth-"+Date.now(),"--virtual-time-budget=6500","--dump-dom",url],
     {windowsHide:true,timeout:45000});
   const title=stdout.match(/<title>(.*?)<\/title>/)?.[1];
   console.log(hash,title);assert.equal(title,"PASS");
 }
}finally{server.close()}
