import {runBrowser} from "./guardian-browser.mjs";
import {followPose} from "./sanctuary/display.mjs";
import assert from "node:assert/strict";
const actor={};
for(const [x,y,face] of [[1,0,"right"],[-1,0,"left"],[0,-1,"up"],[0,1,"down"]]){
 assert.deepEqual(followPose(actor,x,y,0),{face,step:1});
 assert.deepEqual(followPose(actor,0,0,0),{face,step:0});
 assert.equal(followPose(actor,x,y,190,true).step,0);
}
await runBrowser(false,async({visit,size,js,shot,wait,ready,errors,send})=>{
 await size(600,690);await visit("?follower=0");await ready(".dailyBox");
 const failures=await js(`(async()=>{
 const {drawPet}=await import("./sanctuary/display.mjs");
 const board=document.createElement("canvas");board.width=600;board.height=690;
 const ctx=board.getContext("2d");ctx.fillStyle="#273345";ctx.fillRect(0,0,600,690);
 const c=document.createElement("canvas");c.width=c.height=48;
 const failures=[];
 for(let i=0;i<18;i++)for(let t=0;t<5;t++){
   const seen=new Set();
   for(const [j,face] of ["down","left","right","up"].entries()){
     drawPet(c,i+"/"+t,0,{face,quiet:true,step:0});
     seen.add(c.toDataURL());
     if(t===2)ctx.drawImage(c,Math.floor(i/9)*300+j*72,Math.floor(i%9)*76,72,72);
   }
   if(seen.size<4)failures.push(i+"/"+t);
 }
 board.style.cssText="position:fixed;inset:0;z-index:99999;image-rendering:pixelated";
 document.body.append(board);
 return failures;
 })()`);
 await shot("petviews");console.log("Duplicate directions",failures);
 await size(390,844);await visit("?follower=2#town");await ready(".post");
 for(const key of ["ArrowUp","ArrowRight","ArrowDown","ArrowLeft"]){
   await send("Input.dispatchKeyEvent",{type:"keyDown",key});await wait(850);
   await send("Input.dispatchKeyEvent",{type:"keyUp",key});await wait(90);
   await shot("pet"+key);
 }
 await visit("?follower=17#explore");await ready("#pad3 button");
 const pos=()=>js("JSON.parse(localStorage.getItem(demoSlot)).game.run.pos");
 const at=await pos();
 await send("Input.dispatchKeyEvent",{type:"keyDown",key:"ArrowRight"});await wait(420);
 await send("Input.dispatchKeyEvent",{type:"keyUp",key:"ArrowRight"});await wait(220);
 assert((await pos())>at);await shot("petDungeon");
 assert.deepEqual(errors,[]);assert.deepEqual(failures,[]);
 console.log("PASS four views for all 90 variants and town movement");
});
