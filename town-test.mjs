import assert from "node:assert/strict";
import {route} from "./walk.mjs";
import {start} from "./preview.mjs";
import {promisify} from "node:util";
import {once} from "node:events";
import {execFile} from "node:child_process";
import {resolve} from "node:path";
import {tmpdir} from "node:os";

assert.equal(route({x:0,y:0},{x:1,y:1},(x,y)=>x===y&&x>=0&&x<=1),null);
assert.equal(route({x:0,y:0},{x:2,y:2},()=>true).length,2);
const test=async()=>{
 if(sessionStorage.testDone){
   top.document.title=document.title=JSON.parse(localStorage.getItem("realm.guest")).game.gold<250?"PASS":"FAIL reload";
   return;
 }
 const q=s=>document.querySelector(s);
 const click=a=>q('[data-a="'+a+'"]').click();
 const save=()=>JSON.parse(localStorage.getItem("realm.guest")).game;
 let frame=0,pending=new Map();
 window.requestAnimationFrame=fn=>{pending.set(++frame,fn);return frame};
 window.cancelAnimationFrame=id=>pending.delete(id);
 const advance=async(count=240)=>{
   for(let j=0;j<count;j++){
     const batch=[...pending.values()];pending.clear();
     batch.forEach(fn=>fn(frame*42));
     await Promise.resolve();
   }
 };
 await import("./app.js");
 click("go town");await advance();
 for(const width of [320,390,430,1024]){
   window.frameElement.width=width;
   await advance();
   const rects=Array.from(document.querySelectorAll(".post"),b=>b.getBoundingClientRect());
   if(rects.length!==12)throw Error("missing sign");
   rects.forEach((a,i)=>rects.slice(i+1).forEach(b=>{
     if(a.left<b.right&&a.right>b.left&&a.top<b.bottom+15&&a.bottom+15>b.top)
       throw Error("overlapping posts at "+width);
   }));
 }
 for(const [key,axis,sign] of [["ArrowRight","left",-1],["ArrowLeft","left",1],["ArrowDown","top",-1],["ArrowUp","top",1]]){
   const pos=()=>parseFloat(q(".sign").style[axis]);
   const start=pos();
   const event=new KeyboardEvent("keydown",{key,bubbles:true,cancelable:true});
   document.dispatchEvent(event);
   await advance(3);
   document.dispatchEvent(new KeyboardEvent("keyup",{key,bubbles:true}));
   if(!event.defaultPrevented||(pos()-start)*sign<=0)throw Error(key);
   window.dispatchEvent(new Event("blur"));
 }
 window.frameElement.width=320;
 await advance();
 const before=q(".sign").style.left;
 document.dispatchEvent(new KeyboardEvent("keydown",{key:"d",bubbles:true}));
 await advance();
 document.dispatchEvent(new KeyboardEvent("keyup",{key:"d",bubbles:true}));
 if(q(".sign").style.left===before)throw Error("keyboard");

 for(let i=0;i<8;i++){
   document.querySelectorAll(".sign")[i].click();await advance();
   if(i===4){
     if(!q("#estate"))throw Error("residence");
     document.dispatchEvent(new KeyboardEvent("keydown",{key:"ArrowDown",bubbles:true}));await advance();
     window.dispatchEvent(new KeyboardEvent("keyup",{key:"ArrowDown"}));continue;
   }
   if(!q("#leave").hidden||document.body.innerText.includes("Outside"))throw Error("entry "+i);
   q(".sign").click();await advance();
   if(!q(".panel"))throw Error("service "+i);
   if(!i){click("buy 0");await advance();if(save().gold>=250)throw Error("purchase")}
   const doAction=async a=>{click(a);await advance(8)};
   if(i===0){
     await doAction("stock 0");
     if(save().gear.length!==1)throw Error("shop");
   }
   if(i===2){
     await doAction("delivery");
     await doAction("go contracts");
     await doAction(q('[data-a^="life accept "]').dataset.a);
     if(!save().guildLife.boards.daily.rows.some(a=>a.status==="active"))throw Error("contract");
     await doAction("back");
   }
   if(i===6){
     if(q(".inside").scrollWidth>q(".inside").clientWidth+2)throw Error("forge overflow");
     await doAction("crafting 0");
     await doAction("viewItem 1");await doAction("wear 1");
     await doAction("go wardrobe");
     q("#look0").value="Iron";
     await doAction("saveLook 0");
     if(save().worn[5].name!=="Mossguard Saber"||save().workshop.presets[0].name!=="Iron")throw Error("wardrobe");
     await doAction("back");
   }
   if(i===7){
     await doAction("crafting 5");
     await doAction("build");await doAction("yes");
     if(!save().workshop.finish||!save().workshop.owned.includes(5))throw Error("construction");
   }
   click("back");await advance();
   document.dispatchEvent(new KeyboardEvent("keydown",{key:"Escape",bubbles:true}));await advance();
   if(!q("#archiveDoor"))throw Error("door "+i);
 }
 q("#guide").click();await advance();
 click("life find 0");await advance();
 click("life talk");await advance();
 if(!save().guildLife.people[0].xp)throw Error("greeting");
 click("back");await advance();
 q("#leave").click();await advance();
 if(!q('[data-a="go town"]')||save().total!==750)throw Error("return");
 sessionStorage.testDone="1";location.reload();
};
const mobile=async()=>{
  if(window===top){
    const frame=document.createElement("iframe");
    frame.width=320;frame.height=700;frame.src=location.href;
    document.body.replaceChildren(frame);
    frame.onload=()=>{if(frame.contentDocument.title.startsWith("PASS")||frame.contentDocument.title.startsWith("FAIL"))document.title=frame.contentDocument.title};
    return;
  }
  await test();
};
const source=("const test="+test.toString()+";("+mobile.toString()+")().catch(e=>top.document.title=document.title='FAIL '+e.message)");
const server=start(0,source);
await once(server,"listening");
const url="http://127.0.0.1:"+server.address().port+"/realm-of-resolve/";
const {stdout:html}=await promisify(execFile)("C:/Program Files/Google/Chrome/Application/chrome.exe",[
 "--headless","--disable-gpu","--user-data-dir="+resolve(tmpdir(),"eve-"+Date.now()),
 "--dump-dom","--virtual-time-budget=4000",url+"?test"
],{windowsHide:true,encoding:"utf8",timeout:30000}).finally(()=>server.close());
console.log(html.match(/<title>(.*?)<\/title>/)?.[1]);
assert.ok(html.includes("<title>PASS</title>"));
