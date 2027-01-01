import {runBrowser} from "./guardian-browser.mjs";
await runBrowser(false,async({assert,size,visit,js,shot,click,ready,wait,send,errors})=>{
 const save=()=>js("JSON.parse(localStorage.getItem(demoSlot)).game");
 const tap=a=>click('[data-a="'+a+'"]');
 try{
 await size(1100,810);await visit("weapon-review.html?final");await wait(800);
 assert.equal(await js("document.querySelectorAll('.tile').length"),209);await shot("weapon-final");
 await click("header .bar button");await ready(".dailyBox");await wait(500);
 const g=await save();assert.equal(g.gear.length,175);assert.equal(g.worn[5].weaponId,"frostveil");assert.equal(g.worn[6].slot,6);
 await shot("weapon-final-hub");await size(320,700);await tap("go inventory");await ready("#gearFilter");
 await wait(350);await shot("weapon-final-bag");
 assert.equal(await js("document.querySelectorAll('.bagRows .gearEntry').length"),175);
 await js("document.querySelector('.bagRows button').focus()");
 await send("Input.dispatchKeyEvent",{type:"keyDown",text:"\r",key:"Enter",code:"Enter",windowsVirtualKeyCode:13});
 await send("Input.dispatchKeyEvent",{type:"keyUp",key:"Enter",code:"Enter",windowsVirtualKeyCode:13});
 await wait(300);assert(await js("!!document.querySelector('#inspectGear')"),await js("document.activeElement.outerHTML.slice(0,130)"));
 await tap("dummy");await wait(640);await tap("close");
 await js("document.querySelector('.bagRows .gearEntry:last-child').scrollIntoView({block:'end'})");
 await wait(350);
 assert(await js("[...document.querySelectorAll('.inside,.bagRows')].every(e=>e.scrollWidth<=e.clientWidth+1)"));
 await shot("weapon-final-scroll");
 const {x,y}=await js("(()=>{const r=document.querySelector('.bagRows .gearEntry:last-child').getBoundingClientRect();return {x:r.left+20,y:r.top+r.height/2}})()");
 await send("Emulation.setTouchEmulationEnabled",{enabled:true});
 await send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x,y}]});
 await send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
 await ready("#inspectGear");await tap("close");
 await tap("back");await visit("?arsenal=final");await ready(".dailyBox");
 assert.equal((await save()).gear.length,175);
 assert.deepEqual(errors,[]);console.log("PASS final preview, hub, off-hand, 175-item bag, keyboard, dummy and reload");
 }catch(e){console.log(errors,await js("document.body.innerText.slice(0,370)"));throw e}
});
