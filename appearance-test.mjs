import {start} from "./preview.mjs";
import {promisify} from "node:util";
import {once} from "node:events";
import {execFile} from "node:child_process";
import {tmpdir} from "node:os";
import assert from "node:assert/strict";
const check=async()=>{
 const wait=ms=>new Promise(done=>setTimeout(done,ms));
 if(window===top){
   const frame=document.createElement("iframe");
   frame.style.border="0";frame.width=320;frame.height=640;frame.src=location.href;
   document.body.replaceChildren(frame);
   return;
 }
 const q=s=>document.querySelector(s);
 const require=(ok,what)=>{if(!ok)throw Error(what+" "+innerWidth+"x"+innerHeight)};
 window.addEventListener("error",e=>top.document.title="FAIL "+e.message);
 await import("./app.js");

 const click=async a=>{
   const button=q('[data-a="'+a+'"]');
   require(button&&!button.disabled,a);button.click();await wait(60);
 };
 const input=(id,value)=>{
   const el=q("#"+id);el.value=value;el.dispatchEvent(new Event("input",{bubbles:true}));
 };
 const saved=()=>JSON.parse(localStorage.getItem(demoSlot)).game;
 if(sessionStorage.done){
   await click("go character");await click("go appearance");
   require(q('[data-a="pickLook hair 6"]').getAttribute("aria-pressed")==="true","reload hair");
   require(q('[data-a="pickLook expression 2"]').getAttribute("aria-pressed")==="true","reload face");
   top.document.title="PASS";return;
 }
 if(location.search.includes("new")){
   require(q("#hair").length===7&&q("#expression").length===5,"options");
   require(q(".create").scrollWidth<=q(".create").clientWidth+1,"creation overflow");
   input("heroName","Sky");input("hair","5");input("expression","1");
   await click("begin");await click("launch");
   require(saved().hair===5&&saved().expression===1,"new hero");
   await click("back");await click("yes");
 }
 const initial=saved();
 await click("go character");await click("go appearance");
 require(q(".inside").scrollWidth<=q(".inside").clientWidth+1,"editor overflow");
 await click("pickLook hair 4");await click("pickLook expression 3");await click("back");
 require(saved().hair===initial.hair&&saved().expression===initial.expression,"cancel");
 await click("go appearance");await click("pickLook hair 6");await click("pickLook expression 2");await click("hairTint 4");await click("applyLook");
 const g=saved();
 require(g.hair===6&&g.expression===2&&g.dye===4&&g.total===initial.total&&g.gold===initial.gold,"save");
 const A=await import("./art.js"),el=document.createElement("canvas"),seen=new Set();
 el.width=el.height=48;
 for(let hair=0;hair<7;hair++)for(let expression=0;expression<5;expression++){
   const hero={...g,hair,expression};
   A.hero(el,hero,1200);seen.add(el.toDataURL());
   for(const direction of [-1,1])A.hero(el,hero,1200,false,direction);
   A.hero(el,hero,1200,true);
 }
 require(seen.size===35,"unique combinations");
 sessionStorage.done="1";location.reload();
};
const server=start(0,"globalThis.testFlow=true;void ("+check.toString()+")().catch(e=>top.document.title='FAIL '+e.message)");
await once(server,"listening");
try{
 for(const style of ['new','edit']){
 const {stdout}=await promisify(execFile)("C:/Program Files/Google/Chrome/Application/chrome.exe",[
   "--headless","--disable-gpu","--user-data-dir="+tmpdir()+"/valley-"+Date.now(),"--dump-dom","--virtual-time-budget=11000",
   "http://127.0.0.1:"+server.address().port+"/realm-of-resolve/?style="+style
 ],{windowsHide:true,timeout:30000});
 const title=stdout.match(/<title>(.*?)<\/title>/)?.[1];console.log(title);assert.equal(title,"PASS");
}}finally{server.close()}
