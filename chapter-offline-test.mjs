// Exercise the real worker under the Pages subpath. After installation, the
// origin refuses every asset request, including the HTML navigation.
import http from "node:http";
import fs from "node:fs";
import {spawn} from "node:child_process";
import {tmpdir} from "node:os";
import {resolve} from "node:path";
import {once} from "node:events";
import {fresh,rollover} from "./rules.js";
import assert from "node:assert/strict";
const game=fresh();game.name="Local";rollover(game);
let offline=false,complete;
const result=new Promise(r=>complete=r);
const prefix="/realm-of-resolve/";
const server=http.createServer((req,res)=>{
 const f=req.url.slice(prefix.length)||"index.html";
 if(f==="disconnect"){offline=true;return res.end("OK")}
 if(f.startsWith("result?")){complete(decodeURIComponent(f.slice(7)));return res.end("OK")}
 if(offline||!req.url.startsWith(prefix)||!/^(sanctuary\/)?[\w.-]+$/.test(f)||!fs.statSync(f,{throwIfNoEntry:false})?.isFile())return res.writeHead(503).end();
 const type={html:"text/html",js:"text/javascript",mjs:"text/javascript",woff2:"font/woff2",css:"text/css",png:"image/png"};
 res.setHeader("Content-Type",type[f.split(".").pop()]||"application/json");
 res.setHeader("Cache-Control","no-store");
 if(f==="config.js")return res.end('export const endpoint="/disabled",publishable="",homeVisits=false');
 if(f!=="index.html")return res.end(fs.readFileSync(f));
 res.end(fs.readFileSync(f,"utf8").replace('>import "./reset.js"; import "./app.js";</script>',`>
 const check=async()=>{
   if(!sessionStorage.test)localStorage.setItem("realm.guest",JSON.stringify({game:${JSON.stringify(game)},rev:1}));
   const old="resolve-"+new URL("./",location.href).href+"::weapon-combat-6";
   if(!sessionStorage.test)await caches.open(old);
   await import("./app.js");
   const click=async a=>{
     document.querySelector('[data-a="'+a+'"]').click();
     await new Promise(r=>setTimeout(r,80));
   };
   await click("go journal");
   if(!sessionStorage.test){
     await click("book read 0");await click("book continue");await click("book choose 0");
     await navigator.serviceWorker.ready;
     sessionStorage.test="warm";location.reload();
   }else if(sessionStorage.test==="warm"){
     const clip=await fetch("./story-awakening.wav");
     if(!clip.ok)throw Error("cold audio");
     sessionStorage.bytes=(await clip.arrayBuffer()).byteLength;
     sessionStorage.test="yes";await fetch("./disconnect");location.reload();
   }else{
     const clip=await fetch("./story-awakening.wav");
     if((await clip.arrayBuffer()).byteLength!==Number(sessionStorage.bytes))throw Error("offline audio");
     await Promise.all([import("./awakening.mjs"),import("./shrine-ui.mjs"),import("./restoration.mjs"),import("./guide.mjs")]);
     const {samples,sprite}=await import("./weapon-samples.mjs");
     const tile=document.createElement("canvas");tile.width=tile.height=32;
     if(samples.length!==209)throw Error("Incomplete offline armory");
     for(const i of samples.keys())sprite(tile,i,810);
     const keys=await caches.keys(),active=keys.find(key=>key.endsWith("weapon-integration-7"));
     if(!active||keys.includes(old))throw Error("Cache upgrade failed");
     const cache=await caches.open(active);
     for(const path of ["weapon-effects.mjs","weapon-stage.mjs","weapon-catalog.mjs","relic-ui.mjs","divine-weapons.mjs"]){
       if(!await cache.match("./"+path))throw Error("Uncached "+path);
     }
     await click("go chronicle");
     if(!navigator.serviceWorker.controller||!document.body.innerText.includes("Patch the roof"))throw Error("missing errand");
     await fetch("./result?PASS");
   }
 };
 check().catch(e=>fetch("./result?"+encodeURIComponent(e.message)));
 </script>`));
}).listen(0,"127.0.0.1");
await once(server,"listening");
const chrome=spawn("C:/Program Files/Google/Chrome/Application/chrome.exe",["--headless","--disable-gpu","--user-data-dir="+resolve(tmpdir(),"chapter-offline-"+Date.now()),"http://127.0.0.1:"+server.address().port+prefix],{windowsHide:true,stdio:"ignore"});
const timeout=setTimeout(()=>complete("timeout"),18000);
try{
 const report=await result;assert.equal(report,"PASS");assert(offline);console.log("PASS cached offline navigation, legacy save upgrade and persistent errand");
}finally{clearTimeout(timeout);chrome.kill();server.closeAllConnections();server.close()}
