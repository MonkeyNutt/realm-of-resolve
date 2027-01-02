import {runBrowser} from "./guardian-browser.mjs";
await runBrowser(false,async({assert,size,visit,js,shot,click,ready,errors,wait})=>{
 const tap=a=>click('[data-a="'+a+'"]');
 const read=()=>js("JSON.parse(localStorage.getItem(demoSlot)).game");
 const fit=async()=>assert(await js("[...document.querySelectorAll('.inside,.arPanel,.arStock,.arTabs')].every(e=>e.scrollWidth<=e.clientWidth+2)"));
 try{
 await size(320,720);await visit("?arsenal=armor-season");await ready("#gearFilter");
 await tap("armor tab 2");await tap("armor filter 4");await fit();
 assert.equal(await js("document.querySelectorAll('.arCards button').length"),12);
 await tap("armor cycle");assert((await read()).armor.cycle);
 const keys=await js("[...document.querySelectorAll('.arCards button')].map(b=>b.dataset.a)");
 for(const key of keys){
  await tap(key);await tap("armor pair");await tap("armor replay");await wait(140);await fit();
  if(key.endsWith("the-verdant-phoenix"))await shot("ar-season");
  await tap("armor list");
 }
 for(const [page,op] of [["shop","purchase"],["forge","make"]]){
  await visit("?arsenal=armor-"+page+"&season=Spring");await ready(".arStock summary");await click(".arStock summary");
  await fit();await shot("ar-"+page);
  await click('.arStock[open] [data-a^="'+op+' "]');await wait(250);
  assert.equal((await read()).gear.length,1);
  assert.equal(await js("document.querySelectorAll('.arStock[open]').length"),1);
  await click('.arStock[open] [data-a^="'+op+' "]:enabled');
  await wait(250);
  assert.equal((await read()).gear.length,2);
  assert(await js("document.querySelector('.arStock').open"));
 }
 await visit("?arsenal=armor-boss&season=Summer#boss0");await wait(600);await tap("cast fight");await tap("act -1");await wait(2200);
 const g=await read(),it=g.run.items.find(i=>i.armorId);
 assert(it?.armorId.startsWith("sovereign-of-the-tempest.")&&!g.armor.seen[it.armorId]);
 assert.deepEqual(errors,[]);
 }catch(e){console.log(errors,await js("document.body.innerText.slice(0,400)"));throw e}
 console.log("Seasonal sets, pairings, shop, forge and pending boss drop passed");
});
