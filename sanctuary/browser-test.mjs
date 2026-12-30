// Windows smoke test. Isolated ephemeral origin and browser profile, guest data only.
import http from "node:http";
import fs from "node:fs";
import {execFile} from "node:child_process";
import {promisify} from "node:util";
import {tmpdir} from "node:os";
import {fresh,rollover} from "../rules.js";
import assert from "node:assert/strict";
const old=fresh();
Object.assign(old,{name:"Smoke",pets:[0,7,9,24],pet:9,eggs:12,dust:24,won:6,total:750});
rollover(old);
const js=`
try {
const check=(ok,reason)=>{if(!ok)throw Error(reason)};
const a=document.querySelector.bind(document);
const click=x=>{const b=a('[data-a="'+x+'"]');check(b,x);b.click()};
const key="realm.guest";
const game=()=>JSON.parse(localStorage.getItem(key)).game;
if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({game:${JSON.stringify(old)},rev:9}));
await import("./app.js");
check(game().version===3,"migration");
check(game().total===750&&game().sanctuary.progress.quests===0,"progress");
check(game().sanctuary.equipped==="2/0","equipped");
const backup=Object.keys(localStorage).find(k=>k.includes("pre-sanctuary"));
check(JSON.parse(localStorage.getItem(backup)).game.eggs===12,"backup");
const tap=async x=>{click(x);await new Promise(r=>setTimeout(r,45))};
// Exercise the migration fixture independently of town walking (covered in daily-chest-browser-test).
const shortcut=document.createElement("button");
shortcut.dataset.a="go pets";a(".valley").append(shortcut);
await tap("go pets");await tap("san view:0/0");await tap("san equip:0/0");
check(game().sanctuary.equipped==="0/0","saved equip");
await tap("back");await tap("go dungeons");
check(document.body.innerText.includes("Goblin Caves"),"dungeons");
localStorage.setItem("restore.fixture",localStorage.getItem(backup));
check(JSON.parse(localStorage.getItem("restore.fixture")).game.pet===9,"restore");
document.title="PASS game";
}catch(e){document.title="FAIL "+e.message}
`;
const server=http.createServer((req,res)=>{
 const file=req.url==="/"? "index.html":req.url.slice(1);
 if(!/^(sanctuary\/)?[A-Za-z0-9.-]+$/.test(file)||!fs.existsSync(file)||!fs.statSync(file).isFile())return res.writeHead(404).end();
 const ext=file.split(".").pop();
 res.setHeader("Content-Type",({html:"text/html",mjs:"text/javascript",js:"text/javascript",css:"text/css",woff2:"font/woff2",png:"image/png"})[ext]||"application/json");
 if(file==="index.html")return res.end(fs.readFileSync(file,"utf8").replace('import "./reset.js"; import "./app.js";',()=>js));
 res.end(fs.readFileSync(file));
});
server.listen(0,"127.0.0.1",async()=>{
 try{
 const {stdout}=await promisify(execFile)("C:/Program Files/Google/Chrome/Application/chrome.exe",
 ["--headless","--disable-gpu","--no-first-run","--user-data-dir="+tmpdir()+"/sanctuary-"+Date.now(),"--virtual-time-budget=4200","--dump-dom","http://127.0.0.1:"+server.address().port],{windowsHide:true,timeout:18000});
 const title=stdout.match(/<title>([^<]+)/)?.[1];console.log(title);assert.equal(title,"PASS game");
 }finally{server.close()}
});
