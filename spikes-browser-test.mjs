import {runBrowser} from "./guardian-browser.mjs";
await runBrowser(false,async({size,visit,ready,js,click,send,wait,shot,assert,errors})=>{
 const open=async name=>{await visit("?rebalance=spikes"+name);await ready("#depth")};
 const read=()=>js("JSON.parse(localStorage.getItem(demoSlot)).game.run");
 const key=(type,repeat=false)=>send("Input.dispatchKeyEvent",{type,key:"ArrowRight",code:"ArrowRight",windowsVirtualKeyCode:39,autoRepeat:repeat});
 const until=async test=>{
  for(let i=0;i<95;i++){if(await test(await read()))return;await wait(85)}
  throw Error("Condition timed out");
 };
 try{
  await size(390,844);await open("");await wait(400);await shot("spikes-flat");
  const start=await read();
  await click('[data-dir="1"]');await until(r=>r.pos===start.pos+1);
  await click("#supplies");await wait(4300);
  assert.equal((await read()).hp,start.hp);
  await click("#close3");await wait(2200);assert.equal((await read()).hp,start.hp);
  await until(r=>r.hp<start.hp);await wait(250);await shot("spikes-up");
  const hit=await read();
  assert.equal(hit.pos,start.pos);assert.equal(hit.turn,1);assert.equal(hit.hp,start.hp-Math.ceil(start.hp/10));
  await open("");await wait(300);assert.equal((await read()).hp,hit.hp);
  await size(1100,800);await open("-keyboard");await wait(3390);await shot("spikes-warning");
  await wait(950);await key("keyDown");await until(r=>r.turn===1);
  await key("keyDown",true);await wait(440);await key("keyUp");
  const k=await read();assert.equal(k.pos,start.pos);assert.equal(k.turn,1);assert.equal(k.hp,hit.hp);
  await size(320,690);await open("-touch");await wait(4300);
  const pt=await js("(()=>{const b=document.querySelector('[data-dir=\"1\"]').getBoundingClientRect();return {x:b.x+b.width/2,y:b.y+b.height/2}})()");
  await send("Emulation.setTouchEmulationEnabled",{enabled:true,maxTouchPoints:1});
  await send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[pt]});await wait(620);
  await send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  const m=await read();assert.equal(m.pos,start.pos);assert.equal(m.turn,1);assert.equal(m.hp,hit.hp);
  await open("-enemy");await until(r=>r.kills.length===1);assert.equal((await read()).turn,0);
  await open("-natural");await shot("spikes-floor");
  assert.deepEqual(errors,[]);console.log("PASS mobile, desktop, stationary, pack pause, reload, keyboard repeat, touch hold, enemy kill");
 }catch(e){console.log(errors,await js("document.body.innerText.slice(0,210)"));throw e}
});
