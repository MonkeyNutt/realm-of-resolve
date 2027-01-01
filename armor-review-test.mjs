import {runBrowser} from "./guardian-browser.mjs";
import {writeFileSync} from "node:fs";
await runBrowser(false,async({assert,visit,size,ready,js,click,wait,errors})=>{
 await size(1190,1050);await visit("armor-review.html");await ready("#save[href]");
 const results=await js(`(async()=>{
  const {designs,slots,icon,render}=await import("./armor-art.mjs");
  const icons=new Set(),frames=new Set(),poses=new Set(),empty=[],edge=[];
  const e=document.createElement("canvas");e.width=e.height=80;
  for(let i=0;i<20;i++){
   for(let j=0;j<6;j++){
    const it=icon(i,j);
    if(!it.getContext("2d").getImageData(0,0,40,40).data.some(v=>v))empty.push([i,j]);
    icons.add(it.toDataURL());
   }
   for(let dir=0;dir<4;dir++){
    render(e,Array(6).fill(i),{dir,fx:false,t:1});frames.add(e.toDataURL());
    const data=e.getContext("2d").getImageData(0,0,80,80).data;
    for(let j=0;j<6400;j++)if((j%80===0||j%80===79||j<80||j>=6320)&&data[j*4+3]){edge.push([i,dir]);break}
    render(e,Array(6).fill(i),{dir,t:.2,safe:true,walking:true,burst:.85});poses.add(e.toDataURL());
   }
  }
  return [icons.size,frames.size,poses.size,empty,edge];
 })()`);
 console.log(results);
 for(let i=0;i<4;i++){
  await click("nav button:nth-child("+(i+1)+")");
  if(process.argv.includes("--shots")){
   const data=await js('document.querySelector("#save").href.split(",")[1]');
   writeFileSync("../armor-"+["sets","equipment","directions","scale"][i]+".png",Buffer.from(data,"base64"));
  }
 }
 assert.deepEqual(results,[120,80,80,[],[]]);
 await click("nav button");await click(".tile");
 for(let i=0;i<20;i++){
  await click("#weapon");await click("#show");await click("#next");
 }
 await size(320,660);await click("#mix");await click("#walk");await click("#soft");await click("#spin");await wait(200);
 assert(await js("document.documentElement.scrollWidth<=innerWidth&&document.querySelector('dialog').scrollWidth<=document.querySelector('dialog').clientWidth"));
 await click("#reset");await click("#close");
 for(let n=1;n<=4;n++){
  await click("nav button:nth-child("+n+")");
  assert(await js("document.documentElement.scrollWidth<=innerWidth"));
 }
 assert.deepEqual(errors,[]);console.log("Armor review passed");
});
