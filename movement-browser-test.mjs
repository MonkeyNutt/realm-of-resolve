import {runBrowser} from "./guardian-browser.mjs";
await runBrowser(false,async({assert,size,visit,click,ready,wait,js,shot,send,errors})=>{
 await size(970,850);await visit("field-guide.html");await ready("section canvas");
 assert.equal(await js("document.querySelectorAll('section canvas').length"),72);
 await shot("monsters");await js("document.querySelectorAll('h2')[1].scrollIntoView()");await wait(160);await shot("middle");await js("document.querySelectorAll('h2')[3].scrollIntoView()");await wait(160);await shot("frost");await js("window.scrollTo(0,document.body.scrollHeight)");await wait(180);await shot("bosses");
 await visit("field-guide.html?animals");await ready("section canvas");
 assert.equal(await js("document.querySelectorAll('section canvas').length"),14);
 await shot("animals");await click("#scale");await shot("animal-field");
 await size(360,760);await visit("?enemy=35");await ready("#duel");await wait(1000);await shot("hydra");
 const pos=()=>js("JSON.parse(localStorage.getItem(demoSlot)).game.run.pos");
 const tap=async (dir,ms)=>{
   const [x,y]=await js(`(()=>{const r=document.querySelector('[data-dir="${dir}"]').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()`);
   await send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x,y}]});await wait(ms);
   await send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});await wait(240);
 };
 await send("Emulation.setTouchEmulationEnabled",{enabled:true});
 await visit("#explore");await ready("#pad3 .pushed,#pad3 button");await wait(280);
 await shot("dungeonpad");
 const p=await pos();await tap(1,45);assert.equal(await pos(),p+1);
 await tap(3,45);assert.equal(await pos(),p);
 await tap(1,410);
 const held=await pos();assert(held>=p+2);
 await wait(300);assert.equal(await pos(),held);
 await visit("?preview=town#town");await ready("#stick button");await wait(380);await tap(0,400);await shot("townpad");
 await size(320,640);await visit("?rebalance=movement&place=house");await ready("#pad4 button");await tap(1,280);await shot("housepad");
 assert(await js("document.querySelector('#actions4').getBoundingClientRect().right<=innerWidth"));
 assert(!errors.length,errors.join(" "));console.log("PASS gallery, preview battle, touch steps and release, town, house");
});
