// Run with Node and Chrome. Only connects to the local fixture server.
import {migrateArmor} from "./armor.mjs";
import {migrateWeapons,track} from "./arsenal.mjs";
import {start} from "./preview.mjs";
import {spawn} from "node:child_process";
import {once} from "node:events";
import {writeFileSync,mkdtempSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {setTimeout as wait} from "node:timers/promises";
import assert from "node:assert/strict";
const server=start(0);
await once(server,"listening");
const chrome=spawn(process.env.CHROME||"C:/Program Files/Google/Chrome/Application/chrome.exe",[
  "--no-first-run","--headless","--disable-gpu","--remote-debugging-pipe",
  "--user-data-dir="+mkdtempSync(join(tmpdir(),"awakening-")),"about:blank"
],{stdio:["ignore","ignore","ignore","pipe","pipe"],windowsHide:true});
let count=0,sessionId,partial="";
const pending=new Map();
chrome.stdio[4].setEncoding("utf8").on("data",data=>{
  const messages=(partial+data).split("\0");
  partial=messages.pop();
  for(const msg of messages){
    const {id,result,error}=JSON.parse(msg);
    if(id)pending.get(id)?.(result,error);
  }
});
function send(method,params={}){
  const id=++count;
  return new Promise((resolve,reject)=>{
    const timeout=setTimeout(()=>reject(Error(method)),6000);
    pending.set(id,(result,error)=>{
      clearTimeout(timeout);pending.delete(id);
      if(error)reject(Error(error.message));else resolve(result);
    });
    chrome.stdio[3].write(JSON.stringify({id,method,params,sessionId})+"\0");
  });
}
async function js(expression){
  const r=await send("Runtime.evaluate",{expression,returnByValue:true});
  if(r.exceptionDetails)throw Error(r.exceptionDetails.exception.description);
  return r.result.value;
}
const size=(width,height)=>send("Emulation.setDeviceMetricsOverride",{width,height,deviceScaleFactor:1,mobile:width<600});
const ready=async selector=>{
  for(let j=0;j<50;j++){
    if(await js("!!document.querySelector('"+selector+"')"))return;
    await wait(60);
  }
  throw Error("Missing "+selector);
};
async function visit(query){
  await send("Page.navigate",{url:"http://127.0.0.1:"+server.address().port+"/realm-of-resolve/"+query});
  await wait(250);
}
const click=async selector=>{
  await ready(selector);await js("document.querySelector('"+selector+"').click()");await wait(60);
};
const aw=id=>click('[data-aw="'+id+'"]');
const game=id=>click('[data-a="'+id+'"]');
async function shot(name){
  if(process.argv.includes("--shots"))writeFileSync("../awakening-"+name+".png",Buffer.from((await send("Page.captureScreenshot")).data,"base64"));
}
async function fits(){
  assert(await js("document.querySelector('#awakening').scrollWidth<=innerWidth && document.querySelector('#awakening').scrollHeight<=innerHeight"),"overflow "+await js("[innerWidth,innerHeight,document.querySelector('#awakening').scrollWidth,document.querySelector('#awakening').scrollHeight]"));
}
try{
  const {targetId}=await send("Target.createTarget",{url:"about:blank"});
  sessionId=(await send("Target.attachToTarget",{targetId,flatten:true})).sessionId;
  const release=process.argv.includes("--release"),started=Date.now();
  const mark=label=>console.log(label,Math.round((Date.now()-started)/1000),"seconds elapsed");
  if(release){
    await send("Page.enable");
    await send("Page.addScriptToEvaluateOnNewDocument",{source:`
      globalThis.loops=0;globalThis.peakLoops=0;
      for(const method of ["start","stop"]){
        const proto=AudioBufferSourceNode.prototype,original=proto[method];
        proto[method]=function(...args){
          if(this.loop){loops+=method==="start"?1:-1;peakLoops=Math.max(peakLoops,loops)}
          return original.apply(this,args);
        };
      }`});
    await size(430,932);await visit("?awakening=new");await ready(".speak");
    for(const type of ["keyDown","keyUp"])await send("Input.dispatchKeyEvent",{type,key:"Shift"});
    for(let i=0;i<11;i++){
      await wait(3500);await fits();
      if(i===1){assert.equal(await js("loops"),1);await shot("release")}
      if(i===4)await size(768,1024);
      if(i===7)await size(390,844);
      await aw("next");
    }
    mark("Opening");
    await wait(9000);
    await js("const n=document.querySelector('#heroName');n.value='Rowan';n.dispatchEvent(new Event('input',{bubbles:true}))");
    await game("begin");await game("launch");
    for(const id of ["reply 1","board","pick 0","confirmGoals","custom","review","saveQuest","complete","honor","departure","enter"]){
      await wait(id==="review"?9500:4200);await click('[data-step="'+id+'"]');
    }
    mark("First Steps");
  }
  if(process.argv.includes("--archive")){
    const next=()=>click("#resolveBook footer button:nth-of-type(2)");
    const act=async name=>{await js(`Array.from(document.querySelectorAll(".sign")).find(b=>b.textContent===${JSON.stringify(name)}).click()`);await wait(1250)};
    const saved=()=>js("JSON.parse(localStorage.getItem(demoSlot)).game");
    await size(390,844);await visit("?archive=full");await wait(4900);await shot("archive");
    const before=await saved();
    await act("Read book");await ready("#resolveBook");await shot("book");
    await click("#resolveBook footer button:nth-of-type(2)");await wait(350);await shot("entry");
    await size(320,568);await next();await next();await wait(300);
    assert(await js("document.querySelector('.record').scrollWidth<=document.querySelector('.record').clientWidth+1"));
    await click("#resolveBook footer button:last-child");await act("Archivist");
    await ready("#archivist");await wait(300);await shot("wizard");
    for(const [w,h] of [[320,568],[844,390],[1200,820]]){
      await size(w,h);await wait(180);
      assert(await js("document.querySelector('#archivist').scrollHeight<=document.querySelector('#archivist').clientHeight+1"));
    }
    await shot("wizard-wide");await click("#archivist button");
    await size(390,844);await wait(180);
    await js("document.querySelector('#eve canvas').dispatchEvent(new PointerEvent('pointerdown',{clientX:innerWidth/2-50*innerWidth/191,clientY:innerHeight/2+99*innerWidth/191}))");
    await ready("#archiveDoor");await wait(300);await shot("outside");
    await size(1200,820);await click("#archiveDoor");await wait(600);await shot("archive-wide");
    await act("Read book");await wait(350);await shot("book-wide");
    assert.deepEqual((await saved()).monthly,before.monthly);
    await size(390,844);
    for(const mode of ["middle","first"]){
      await visit("?archive="+mode);await wait(4900);await shot("archive-"+mode);
      await act("Read book");await next();await wait(300);
      if(mode==="first")assert((await js("document.querySelector('.record').innerText")).includes("Your first"));
    }
    console.log("PASS archive interactions, exit, reentry and monthly save");
  }else if(process.argv.includes("--receipts")){
    for(const [url,w,h] of [["?daily=1",320,568],["?activity=final",390,844]]){
      await size(w,h);await visit(url);await ready(".dailyPrize");
      const id=await js("JSON.parse(localStorage.getItem(demoSlot)).game.board[0].id");
      await game("claim "+id);await game("yes");await ready(".questReceipt:modal small");
      assert(await js("(()=>{const el=document.querySelector('.questReceipt');return el.scrollWidth<=el.clientWidth+1&&el.offsetHeight<=innerHeight})()"));
      await game("dismissReceipt");
      assert(await js("!document.querySelector('.questReceipt')"));
    }
    console.log("PASS daily and combined reward dialogs, mobile fit and dismissal");
  }else if(process.argv.includes("--quest-final")){
    const saved=()=>js("JSON.parse(localStorage.getItem(demoSlot)).game");
    const fits=async()=>assert(await js("document.querySelector('.inside').scrollWidth<=document.querySelector('.inside').clientWidth+1"));
    await size(390,844);await visit("?activity=final");await ready(".dailyPrize");await fits();
    const before=await saved();
    await game("claim 4");await game("yes");await ready(".questReceipt");await fits();await wait(600);await shot("quest-final");
    const end=await saved();
    assert.equal(end.gear.length,before.gear.length+3);
    assert(end.monthly.history[0].eligible&&end.weekly.bonus&&end.dailyLog.chest);
    assert.equal(end.monthly.history[0].claims,7);
    await size(320,568);await wait(200);await fits();await game("dismissReceipt");await game("tabMonthly");await fits();
    await game("guide endeavors");await ready(".gb-cover");assert((await js("document.querySelector('.gb-cover').innerText")).includes("Monthly Endeavors"));
    await size(1280,840);await visit("?activity=final");await ready(".dailyPrize");await game("tabWeekly");await fits();
    await game("guide trials");await ready(".gb-cover");
    assert.deepEqual((await saved()).gear,end.gear);
    console.log("PASS full board finish, combined rewards, guide articles, narrow and wide layouts, reload");
  }else if(process.argv.includes("--quest-sync")){
    const saved=()=>js("JSON.parse(localStorage.getItem(demoSlot))");
    await size(390,844);await visit("?activity=run&device=A");await ready("#toggleNetwork");
    await wait(650);await shot("sync");await click("#toggleNetwork");await game("claim 0");
    await js("document.querySelector('#weeklyQuantity').value='25'");await game("yes");
    await wait(600);assert((await saved()).dirty);
    await click("#switchDevice");await ready("#toggleNetwork");assert(!(await saved()).game.done.includes(0));
    await click("#switchDevice");await ready("#toggleNetwork");assert((await saved()).dirty);
    await click("#toggleNetwork");await wait(500);assert(!(await saved()).dirty);
    const first=(await saved()).game;
    await size(320,568);await click("#switchDevice");await wait(900);await ready("#toggleNetwork");
    const second=(await saved()).game;
    assert.deepEqual(second.gear,first.gear);assert.equal(second.monthly.slots[0].claims,3);
    assert.equal(second.weekly.slots[0].value,1);assert.deepEqual(second.chronicle,first.chronicle);
    await game("tabMonthly");await wait(600);await shot("sync-monthly");
    assert(await js("document.querySelector('.inside').scrollWidth<=document.querySelector('.inside').clientWidth+1"));
    console.log("PASS offline reload, reconnect, device switch, checkpoint, inventory and history");
  }else if(process.argv.includes("--activity")){
    const saved=()=>js("JSON.parse(localStorage.getItem(demoSlot)).game");
    const fits=async()=>assert(await js("document.querySelector('.inside').scrollWidth<=document.querySelector('.inside').clientWidth+1"));
    await size(390,844);await visit("?activity=run");await ready(".dailyPrize");
    await game("claim 0");await ready("#weeklyQuantity");await fits();await shot("shared");
    await js("document.querySelector('#weeklyQuantity').value='3'");
    await game("yes");await wait(300);await shot("receipt");
    assert((await js("document.querySelector('.questReceipt').textContent")).includes("Monthly"));
    await visit("?activity=run");await ready(".dailyPrize");
    let hero=await saved();
    assert.equal(hero.monthly.slots[0].value,3);assert.equal(hero.weekly.slots[0].value,1);
    assert.equal(Object.keys(hero.chronicle.events).length,1);
    await size(320,568);await game("tabWeekly");await game("trialLog 0");await fits();
    await game("trialSubmit");hero=await saved();
    assert.equal(hero.monthly.slots[0].value,3);assert.equal(hero.weekly.slots[0].value,2);
    await size(1280,840);await visit("?activity=strength");await ready(".dailyPrize");
    await game("tabMonthly");await game("trialLog 0");await fits();await click("#alsoDaily");await game("trialSubmit");
    hero=await saved();assert(hero.done.includes(4));assert.equal(hero.monthly.slots[0].value,10);
    assert.equal(hero.weekly.slots[0].value,3);assert.equal(hero.dailyLog.history[hero.day].quests.length,1);
    console.log("PASS shared activity, daily and monthly entry, optional quantities, receipt, reload and widths");
  }else if(process.argv.includes("--monthly")){
    const saved=()=>js("JSON.parse(localStorage.getItem(demoSlot)).game");
    const input=(id,v)=>js(`(()=>{const el=document.getElementById("trial"+${JSON.stringify(id)});el.value=${JSON.stringify(String(v))};el.dispatchEvent(new Event("input",{bubbles:true}))})()`);
    const fits=async()=>assert(await js("document.querySelector('.inside').scrollWidth<=document.querySelector('.inside').clientWidth+1"));
    await size(390,844);await visit("?monthly=1");await ready(".blessing");await fits();await wait(600);await shot("monthly");
    const start=await saved();
    await game("trialNew 1");await game("trialTemplate 6");await game("trialSave");
    await game("trialLog 1");await input("Amount",300);await game("trialSubmit");
    await ready(".won");await fits();await shot("monthly-done");
    const end=await saved();assert.equal(end.gear.length,start.gear.length+1);
    assert(end.monthly.history[0].eligible);
    await visit("?monthly=1");await ready(".won");await size(320,568);await wait(200);await fits();
    assert.deepEqual((await saved()).gear,end.gear);
    await js("document.querySelector('.trial details').open=true");
    await game("trialDrop 0");await game("yes");assert((await saved()).monthly.cooldowns[0]);
    await size(1280,840);await visit("?monthly=late");await ready(".late");await fits();await shot("monthly-late");
    await game("trialLog 0");await input("Amount",8);await game("trialSubmit");
    assert.equal((await saved()).monthly.history[0].eligible,false);
    console.log("PASS monthly board, rewards, reload, cooldown and overdue completion");
  }else if(process.argv.includes("--weekly")){
    const saved=()=>js("JSON.parse(localStorage.getItem(demoSlot)).game");
    const input=(id,v)=>js(`(()=>{const el=document.getElementById("trial"+${JSON.stringify(id)});el.value=${JSON.stringify(String(v))};el.dispatchEvent(new Event("input",{bubbles:true}))})()`);
    const fits=async()=>assert(await js("document.querySelector('.inside').scrollWidth<=document.querySelector('.inside').clientWidth+1"));
    await size(390,844);await visit("?weekly=1");await ready(".trialBanner");await fits();await shot("weekly-empty");
    const start=await saved();
    const daily=start.board[0];
    await game("trialNew 0");await game("trialCustom");
    await input("Name","Daily link");await input("Activity",daily.name);await input("Stat",daily.stat);
    await input("Kind",0);await input("Target",20);await game("trialSave");
    await game("trialLog 0");await ready("#alsoDaily");await game("back");
    await game("tabDaily");await game("claim "+daily.id);
    await js("document.querySelector('#weeklyQuantity').value='2.5'");await game("yes");
    assert.equal((await saved()).weekly.slots[0].value,2.5);
    await game("tabWeekly");
    await js("document.querySelector('.trial details').open=true");
    await game("trialDrop 0");await game("yes");
    await game("trialNew 0");await game("trialTemplate 0");await fits();await shot("weekly-edit");await click("#trialRepeat");await game("trialSave");
    await game("trialLog 0");await game("trialSubmit");
    await game("trialEdit 0");await input("Target",3);await game("trialSave");
    await game("trialNew 1");await game("trialTemplate 6");await game("trialSave");
    await game("trialNew 2");await game("trialCustom");
    await input("Name","Play a new piece");await input("Kind",2);await input("Difficulty",3);await game("trialSave");
    await ready('[data-a="trialLog 2"]');await fits();await shot("weekly");
    await size(1280,840);await wait(200);await fits();await shot("weekly-wide");
    await size(320,568);await wait(180);await fits();
    await game("trialLog 0");await input("Amount",2);await game("trialSubmit");
    await game("trialLog 1");await input("Amount",100);await game("trialSubmit");
    await game("trialLog 2");await game("trialSubmit");
    const end=await saved();assert.equal(end.gear.length,start.gear.length+4);
    assert(end.weekly.bonus);assert.equal(end.weekly.history.length,3);
    assert.deepEqual(start.board,end.board);assert.equal(start.streak,end.streak);
    await visit("?weekly=1");await ready(".won");await fits();await shot("weekly-done");
    assert.deepEqual((await saved()).gear,end.gear);
    await game("tabDaily");await ready(".dailyPrize");await game("tabWeekly");await ready(".won");
    await game("go inventory");assert((await js("document.body.innerText")).includes(end.weekly.bonus.name));
    console.log("PASS weekly creation, editing, progress, four chests, reload, daily isolation and Bag");
  }else if(process.argv.includes("--daily")){
    const saved=()=>js("JSON.parse(localStorage.getItem(demoSlot)).game");
    const fitsBoard=async()=>assert(await js("document.querySelector('.inside').scrollWidth<=document.querySelector('.inside').clientWidth+1"));
    await size(390,844);await visit("?daily=1");await ready(".dailyPrize");
    const initial=await saved();assert.equal(initial.board.length,5);
    await fitsBoard();await shot("daily");
    await game("go library");await game("new");
    await js("document.querySelector('#activity').value='Play the piano';document.querySelector('#target').value='10 min';document.querySelector('#repeat').value='0'");
    await game("write");await game("back");await ready(".dailyPrize");
    const custom=(await saved()).templates.at(-1);
    assert.equal(custom.name,"Play the piano");
    assert.deepEqual((await saved()).board,initial.board);
    const finish=async q=>{await game("claim "+q.id);await game("yes")};
    await finish(custom);
    for(const q of initial.board.slice(0,4))await finish(q);
    assert.equal((await saved()).streak,initial.streak+1);
    assert.equal((await saved()).gear.length,initial.gear.length);
    await finish(initial.board[4]);
    const won=await saved();
    assert.equal(won.gear.length,initial.gear.length+1);
    assert.equal(won.gear.at(-1).name,won.dailyLog.chest.name);
    await visit("?daily=1");await ready(".dailyPrize");
    assert.deepEqual((await saved()).gear,won.gear);
    await size(320,568);await wait(180);await fitsBoard();await shot("perfect");
    await size(1280,800);await wait(200);await fitsBoard();await shot("daily-wide");
    await game("go inventory");assert((await js("document.body.innerText")).includes(won.dailyLog.chest.name));
    await visit("?daily=draw");await ready(".dailyPrize");
    assert.equal((await saved()).templates.at(-1).name,custom.name);
    assert.equal((await saved()).done.length,0);
    await visit("?daily=1");await ready(".dailyPrize");
    assert.deepEqual((await saved()).gear,won.gear);
    console.log("PASS daily board, library, custom extra, streak, chest, reload, Bag and separate sample draw");
  }else if(process.argv.includes("--polish")){
    await size(1440,900);await visit("");await game("go settings");
    await game("textSound");
    assert(await js("JSON.parse(localStorage.sound).muteText"));
    await js("document.querySelector('[data-a=awakening]').focus()");
    await game("awakening");await ready(".speak");
    await wait(550);await fits();
    assert(!await js("performance.getEntriesByType('resource').some(e=>e.name.includes('story-text'))"));
    await aw("leave");
    assert(await js("document.activeElement.dataset.a==='awakening'"));
    await game("textSound");
    await send("Network.enable");
    await send("Network.setBlockedURLs",{urls:["*story-*.wav"]});
    await game("awakening");await ready(".speak");await wait(500);await aw("leave");
    assert(!await js("!!document.querySelector('#awakening')"));
    await send("Network.setBlockedURLs",{urls:[]});
    const result=await send("Runtime.evaluate",{awaitPromise:true,returnByValue:true,expression:`(async()=>{
      const ac=new OfflineAudioContext(1,1,24000);
      for(const id of ["awakening","ruins","aurel","finale","text1","text2","elowen","corruption","purify","transition","tower"]){
        const data=await (await fetch('./story-'+id+'.wav')).arrayBuffer();
        const clip=await ac.decodeAudioData(data);
        if(!clip.duration||!clip.getChannelData(0).some(x=>Math.abs(x)>.01))return id;
      }
      return "pass"
    })()`});
    assert.equal(result.result.value,"pass");
    await size(390,844);await visit("?restoration=ending");await ready(".talk");
    await js("const put=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k===demoSlot)throw Error('quota');return put.call(this,k,v)}");
    await click('[data-end="skip"]');await ready('#restoration [role=alert]');
    await js("Storage.prototype.setItem=put");
    await click('[data-end="skip"]');await ready('[data-end="continue"]');
    console.log("PASS focus, mute, unavailable audio, all eleven decoded samples and quota retry");
  }else if(process.argv.includes("--guide")){
    const book=id=>click('[data-book="'+id+'"]');
    const query=async text=>js(`(()=>{const input=document.querySelector('#guidebook input');input.value=${JSON.stringify(text)};input.dispatchEvent(new Event('input'))})()`);
    const saved=()=>js("JSON.parse(localStorage.getItem(demoSlot)).game");
    const measure=async()=>{
      await wait(210);
      const bad=await js("Array.from(document.querySelectorAll('#guidebook,.binding,.gb-page,#guidebook nav')).filter(n=>n.scrollWidth>n.clientWidth+2).map(n=>[n.className,n.scrollWidth,n.clientWidth])");
      assert.deepEqual(bad,[]);
    };
    await size(390,844);await visit("?guide=book");await ready("#guidebook input");
    const before=await saved();
    await measure();await shot("guide");
    await book("advice");await measure();
    assert.match(await js("document.querySelector('#guidebook').innerText"),/Riverside Valley|Welcome back/);
    await book("back");
    await query("incubation");await book("read eggs");await book("mark");await book("demo");
    await measure();await shot("show-me");
    const demoBefore=await saved();
    for(let n=0;n<5;n++)await click(".gb-active");
    assert.deepEqual(await saved(),demoBefore);
    await book("tab 1");await ready('[data-book="read eggs"]');
    await book("tab 2");await ready('[data-book="read eggs"]');
    await book("tab 3");await size(1024,720);await measure();await shot("archive");
    await book("read ending");await book("play");await click('[data-end="skip"]');await book("back");
    await book("read opening");await book("play");await aw("leave");await book("back");
    await book("recover");await ready('[data-book="read alcove"]');
    await book("tab 4");await book("tip hatch");await book("forget hatch");
    assert(!(await saved()).guide.seen.hatch);assert((await saved()).guide.seen.quest);
    assert.deepEqual((await saved()).awakening,before.awakening);assert.equal((await saved()).gold,before.gold);
    await book("toggle");await book("reset");await book("confirm");
    assert((await saved()).guide.disabled);
    await book("close");await game("go board");await game("new");
    await js("document.querySelector('#activity').value='Keep this draft'");
    await game("guide quests");await book("demo");await book("close");
    assert.equal(await js("document.querySelector('#activity').value"),"Keep this draft");
    await size(320,568);await visit("?guide=new");await ready("#guidebook input");await measure();
    await query("Aurel");assert(!await js("!!document.querySelector('.gb-row')"));
    await book("tab 3");assert(!await js("!!document.querySelector('.gb-row')"));
    await book("tab 0");await book("read cloud");await measure();await shot("guide-small");
    await size(740,360);await measure();
    await size(390,844);await visit("?guide=tips");await wait(5000);await ready("#guideTip");await shot("tip");
    assert.equal(await js("document.querySelectorAll('#guideTip').length"),1);
    assert.equal((await saved()).guide.queue.length,1);
    await click("#guideTip button");await ready("#guidebook");await book("close");
    await visit("?guide=quest");await game("go board");
    const quest=(await saved()).board[0];
    await game("claim "+quest.id);await game("yes");
    const event=(await saved()).guide;
    assert(event.seen.quest&&event.seen.level);
    assert.deepEqual(event.queue.map(item=>item.id),["level"]);
    await wait(1100);assert(!await js("!!document.querySelector('#guideTip')"));
    await game("back");await wait(4500);await ready("#guideTip");
    await click("#guideTip button:last-child");
    await game("go settings");await game("guide");await book("tab 4");await book("tip quest");await book("back");
    await book("close");
    console.log("PASS search, bookmarks, history, Show Me isolation, cinematic replay, reset, draft, spoilers, queue, narrow and desktop");
  }else if(process.argv.includes("--restoration")){
    const end=id=>click('[data-end="'+id+'"]');
    const saved=()=>js("JSON.parse(localStorage.getItem(demoSlot)).game");
    await size(390,844);await visit("?restoration=ending");await ready(".talk");
    const start=await saved();
    await wait(850);await shot("ending");
    for(let i=0;i<15;i++){
      if(i===7){await size(1060,680);await wait(400);await shot("promise")}
      if(i===11){await size(390,844);await wait(1900);await shot("shadow")}
      if(await js("document.querySelector('.talk small').innerText.includes('Reveal')"))await end("next");
      await end("next");await wait(80);
    }
    await ready(".finalTitle");await end("skip");await ready(".prize");await shot("reward");
    const claimed=await saved();assert.equal(claimed.gold,start.gold+100);
    for(const key of ["title","stats","gear","worn","energy","total","x","potions"])assert.deepEqual(claimed[key],start[key]);
    await end("weapon");await size(320,568);await visit("?restoration=ending");await ready(".prize");
    assert.equal((await saved()).gold,claimed.gold);assert((await saved()).awakening.showLegacy);
    await end("title");await end("continue");
    await end("skip");await ready(".goals");await end("close");
    await size(1100,710);await wait(450);await shot("night");
    assert.equal((await saved()).title,"Keeper of the First Light");
    await game("go inventory");await ready("[data-heirloom]");await game("legacy");await game("back");
    await game("go settings");await game("ending");await end("skip");
    assert.equal((await saved()).gold,claimed.gold);
    await size(390,844);await visit("?restoration=gallery");await ready(".collection");
    for(let role=1;role<12;role++)await end("role "+role);
    await wait(220);await shot("heirlooms");
    console.log("PASS cinematic, one-time gold, equip, reload, objectives, replay and gallery");
  }else if(release||process.argv.includes("--shrine")){
    const move=async(key,count)=>{
      for(let i=0;i<count;i++){
        for(const type of ["keyDown","keyUp"])await send("Input.dispatchKeyEvent",{type,key});
        await wait(208);
      }
    };
    const act=async id=>{await click('#duel [data-a="act '+id+'"]');await wait(1770)};
    const compare=async()=>await js(`(()=>{const {awakening,guide,sanctuary,...other}=JSON.parse(localStorage.getItem(demoSlot)).game;delete sanctuary.lastSeen;return JSON.stringify({...other,sanctuary})})()`);
    await size(390,844);if(!release)await visit("?light=floor");await ready("#pad3");
    const initial=await compare();
    await wait(450);await shot("gate");
    await send("Emulation.setTouchEmulationEnabled",{enabled:true});
    const touches=async (type,x,y)=>send("Input.dispatchTouchEvent",{type,touchPoints:type==="touchStart"?[{x,y}]:[]});
    const point=await js("(()=>{const b=document.querySelector('#pad3').getBoundingClientRect();return [b.left+b.width/2,b.top+8]})()");
    assert(point[0]>195);
    await touches("touchStart",...point);await ready("#duel");await touches("touchEnd");
    await wait(200);await shot("wisp");
    await act(-1);await act(1);await ready("#pad3");
    if(release){
      await visit("?awakening=new");
      await click('#shrine [data-a="return"]');
    }else await visit("?light=floor");
    await ready("#pad3");await wait(200);
    await touches("touchStart",355,414);await touches("touchEnd");await wait(1200);
    await click("#supplies");
    await ready(".practiceItem canvas");await shot("training-bag");
    assert(await js("document.querySelector('.practiceItem canvas').getBoundingClientRect().width===84"));
    await click('#shrine [data-a="drink"]');
    await size(320,568);await wait(150);
    await move("ArrowLeft",7);
    assert.match(await js("document.querySelector('.shrine-note').textContent"),/hidden/i);
    await size(390,844);await move("ArrowRight",3);await move("ArrowUp",6);
    await wait(600);await shot("statue");await move("ArrowUp",1);
    await ready("#duel");await shot("knight");
    await act(-5);await shot("enraged");
    await act(-1);await ready('#shrine [data-a="return"]');await shot("rescue");
    await click('#shrine [data-a="return"]');await act(-6);await act(-7);
    await ready('#shrine [data-a="return"]');await shot("purified");
    await click('#shrine [data-a="return"]');await move("ArrowUp",3);
    await click('#shrine [data-a="depart"]');await ready(".talk");
    assert.equal(await compare(),initial);
    assert.deepEqual(await js("JSON.parse(localStorage.getItem(demoSlot)).game.guide.lore"),{gate:true,alcove:true,oath:true});
    assert.equal(await js("JSON.parse(localStorage.getItem(demoSlot)).game.awakening.checkpoint"),"restoration");
    if(release){
      mark("Training");
      for(let i=0;i<15;i++){await wait(3100);await click('[data-end="next"]')}
      await ready(".finalTitle");
      const before=await js("JSON.parse(localStorage.getItem(demoSlot)).game.gold");
      await js("const write=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k===demoSlot)throw Error('quota');return write.call(this,k,v)}");
      await click('[data-end="skip"]');await ready("#restoration [role=alert]");
      await js("Storage.prototype.setItem=write");
      await click('[data-end="skip"]');await ready('[data-end="continue"]');
      assert.equal(await js("JSON.parse(localStorage.getItem(demoSlot)).game.gold"),before+100);
      await click('[data-end="continue"]');await wait(3000);await click('[data-end="skip"]');await click('[data-end="close"]');
      assert.deepEqual(await js("[loops,peakLoops]"),[0,1]);
      mark("Finale and recovery");
    }
    await size(1000,660);await visit("?light=gallery");await ready('#shrine [data-a="form 2"]');
    await click('#shrine [data-a="form 2"]');await shot("gallery");
    console.log("PASS shrine, rescue, counter, extraction, isolation, gallery");
  }else{
  await size(390,844);await visit("?awakening=new");await ready(".speak");
  await wait(2300);await shot("phone");await fits();
  await send("Emulation.setTouchEmulationEnabled",{enabled:true});
  for(const type of ["touchStart","touchEnd"])
    await send("Input.dispatchTouchEvent",{type,touchPoints:type==="touchStart"?[{x:180,y:740}]:[]});
  await wait(160);
  assert.match(await js("document.querySelector('.speak').getAttribute('aria-label')"),/Can you hear/);
  await size(1024,640);await wait(240);await shot("wide");
  await size(320,568);await aw("access");await fits();await shot("reading");
  await click("#muteText");assert(await js("JSON.parse(localStorage.sound).muteText"));
  await js("document.querySelector('#pace').value='Instant';document.querySelector('#pace').dispatchEvent(new Event('change',{bubbles:true}))");
  await click("#still");await click("#few");
  await aw("return");
  for(const key of ["Enter"," "]){
    for(const type of ["keyDown","keyUp"])await send("Input.dispatchKeyEvent",{type,key});
  }
  assert.match(await js("document.querySelector('.words').textContent"),/filled with life/);
  await visit("?awakening=new");await aw("resume");
  assert.match(await js("document.querySelector('.words').textContent"),/filled with life/);
  for(let i=3;i<11;i++){
    await fits();
    if(i===8){
      await size(740,360);await wait(120);await fits();await size(320,568);
    }
    await aw("next");
  }
  assert(!await js("!!document.querySelector('#awakening')"));
  await js("const n=document.querySelector('#heroName');n.value='Test';n.dispatchEvent(new Event('input',{bubbles:true}))");
  await game("begin");await game("launch");
  assert(await js("JSON.parse(localStorage.getItem(demoSlot)).game.awakening.openingSeen"));
  console.log("PASS opening, keyboard, resume, creation and viewport checks");
  const step=id=>click('[data-step="'+id+'"]');
  const snapshot=async()=>await js(`(()=>{const {awakening,sanctuary,...other}=JSON.parse(localStorage.getItem(demoSlot)).game;
    delete sanctuary.lastSeen;return JSON.stringify({...other,sanctuary})})()`);
  async function guide(){
    await step("reply 1");
    await wait(180);await shot("steps-board");
    await click(".beacon");
    await step("pick 0");await step("pick 3");await step("pick 4");
    await size(390,844);await wait(120);await shot("steps-goals");
    assert(await js("document.querySelectorAll('.interests button')[2].disabled"));
    await step("another");
    assert.match(await js("document.querySelector('#suggest').innerText"),/Physical fitness/);
    await step("confirmGoals");await wait(120);await shot("steps-custom");
  }
  await guide();await click(".beacon");
  await step("review");await step("edit");await step("review");
  const countBefore=await js("JSON.parse(localStorage.getItem(demoSlot)).game.templates.length");
  await step("saveQuest");await visit("?awakening=new");await step("continue");
  assert.equal(await js("JSON.parse(localStorage.getItem(demoSlot)).game.templates.length"),countBefore+1);
  const pre=await snapshot();
  await step("complete");await wait(100);await shot("steps-results");
  assert.match(await js("document.querySelector('#steps').innerText"),/10 XP/);
  await step("honor");await step("departure");await step("finish");
  assert.equal(await snapshot(),pre);
  console.log("PASS interruption, one real quest, isolated practice");
  await game("go settings");await game("goals");await step("pick 4");await step("confirmGoals");
  assert.deepEqual(await js("JSON.parse(localStorage.getItem(demoSlot)).game.awakening.goals"),[0,3]);
  await game("steps");
  await step("reply");await step("board");await step("confirmGoals");await step("custom");
  await step("review");await step("saveQuest");await step("pause");
  assert.equal(await snapshot(),pre);
  await visit("?steps=1");await step("continue");
  const first=await snapshot();
  await size(1100,690);await step("reply 0");await wait(180);await shot("steps-wide");
  await step("board");await step("pick 1");await step("confirmGoals");await step("postpone");
  await step("complete");await step("pause");await step("later");
  const original=JSON.parse(first),after=JSON.parse(await snapshot());
  migrateArmor(original);migrateWeapons(original);track(original);
  assert.deepEqual(Object.keys({...original,...after}).filter(k=>JSON.stringify(original[k])!==JSON.stringify(after[k])),[]);
  console.log("PASS replay, postponement and fixture");
  await visit("");await ready('[data-a="go settings"]');
  assert(!await js("!!document.querySelector('#awakening')"));
  const before=await js("localStorage.getItem(demoSlot)");
  await game("go settings");await game("awakening");await aw("leave");
  assert.equal(await js("localStorage.getItem(demoSlot)=== "+JSON.stringify(before)),true);
  console.log("PASS veteran bypass and read-only replay");
  await size(390,844);await visit("?studio=1#elowen");await ready("#face");await wait(300);await shot("studio");
  await js("localStorage.removeItem('awakening.preview')");
  for(const action of ["skip","scene","cloud"]){
    await visit("?awakening=new");await ready(".speak");await aw(action);await ready(action==="cloud"?"#syncKey":"#heroName");
    assert(!await js("!!document.querySelector('#awakening')"));
  }
  console.log("PASS studio, both skip paths and cloud entry");
  }
}finally{chrome.kill();server.closeAllConnections();server.close()}
