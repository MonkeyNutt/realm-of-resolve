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
 for(const [w,h] of [[320,568],[390,800],[430,932],[768,1024],[820,375],[1024,960],[1280,720],[1366,768],[1920,1080],[2560,1080]]){
   frameElement.width=w;frameElement.height=h;
   await wait(450);
   const river=q("#river");
   require(river?.getContext("2d").getImageData(50,50,1,1).data[3]===255,"canvas");
   const frame=q(".valleyFrame");
   if(frame.clientWidth>=frame.clientHeight){
     const box=river.getBoundingClientRect();
     require(Math.abs(box.width-box.height*1672/941)<1,"landscape aspect ratio");
     require(Math.abs(box.left+box.right-w)<1,"centered scenery");
   }
   const labels=[...document.querySelectorAll(".valley .sign,.valley .name")];
   require(labels.length===5&&q(".petHere"),"landmarks");
   const rects=[];
   for(const label of labels){
     const a=label.getBoundingClientRect();
     require(a.left>=0&&a.right<=w&&a.bottom<=q(".tabs").getBoundingClientRect().top,label.textContent+" bounds");
     require(document.elementFromPoint(a.x+a.width/2,a.y+a.height/2)?.closest("button")===label.parentElement,label.textContent+" hit "+document.elementFromPoint(a.x+a.width/2,a.y+a.height/2)?.outerHTML.slice(0,95));
     require(!rects.some(b=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top),"overlap "+label.textContent);
     rects.push(a);
   }
 }
 for(const page of ["town","board","pets","character","dungeons"]){
   q('.valley [data-a="go '+page+'"]').click();await wait(150);
   require(!q("#river")&&q(page==="town"?"#eve":".panel"),page);
   q(page==="town"?"#leave":'[data-a="back"]').click();await wait(150);
   require(q("#river"),"return "+page);
 }
 if(!top.document.title.startsWith("FAIL"))top.document.title="PASS";
};
const server=start(0,"globalThis.testFlow=true;void ("+check.toString()+")().catch(e=>top.document.title='FAIL '+e.message)");
await once(server,"listening");
try{
 const {stdout}=await promisify(execFile)("C:/Program Files/Google/Chrome/Application/chrome.exe",[
   "--headless","--disable-gpu","--user-data-dir="+tmpdir()+"/valley-"+Date.now(),"--dump-dom","--virtual-time-budget=11000",
   "http://127.0.0.1:"+server.address().port+"/realm-of-resolve/?valley=auto"
 ],{windowsHide:true,timeout:30000});
 const title=stdout.match(/<title>(.*?)<\/title>/)?.[1];console.log(title);assert.equal(title,"PASS");
}finally{server.close()}
