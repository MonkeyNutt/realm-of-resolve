import {runBrowser} from "./guardian-browser.mjs";
await runBrowser(false,async({assert,size,visit,js,shot,click,ready,errors,wait})=>{
 const tap=a=>click('[data-a="'+a+'"]');
 const read=()=>js("JSON.parse(localStorage.getItem(demoSlot)).game");
 const text=()=>js("document.body.innerText");
 try{
 await size(360,780);await visit("?arsenal=armor-vault");await ready(".arCards");await wait(450);
 const keys=await js("[...document.querySelectorAll('.arCards button')].map(b=>b.dataset.a)");
 assert.equal(keys.length,24);await shot("ar-boss-vault");
 for(const key of keys){
  await tap(key);await tap("armor pair");await wait(150);
  assert((await text()).includes("Resonance"));
  await tap("armor replay");await wait(150);
  if(key.endsWith("orionis-reborn"))await shot("ar-dragon");
  assert(await js("[...document.querySelectorAll('.inside,.arPanel,.arPieces')].every(e=>e.scrollWidth<=e.clientWidth+2)"));
  await tap("armor list");
 }
 await size(320,730);await visit("?arsenal=armor-book");await ready(".relicRecord");
 await click("details summary");await tap("armor vault 0");await ready(".arCards");
 assert.equal(await js("document.querySelectorAll('.arCards button:disabled').length"),3);
 await visit("?arsenal=armor-king#boss0");await ready("#duel");
 assert((await text()).includes("MY crown"));await shot("ar-king");
 await visit("?arsenal=armor-win#boss0");await ready("#duel");await tap("cast fight");await tap("act -1");
 await ready("#relicReveal");await wait(1600);
 if(!await js("document.querySelector('#relicReveal').ariaLabel.includes('armor')")){
  await click("#relicReveal div>button:nth-of-type(2)");await wait(1600);
 }
 await click("#relicReveal div>button");await shot("ar-relic");
 const g=await read(),p=g.run.items.find(i=>i.armorId);
 assert(p&&!g.armor.seen[p.armorId]);
 await click("#relicReveal div>button:nth-of-type(2)");
 await visit("?arsenal=armor-win#boss0");await wait(450);
 assert.equal((await read()).run.items.filter(i=>i.armorId).length,1);
 assert(!await js("!!document.querySelector('#relicReveal')"));
 await tap("bank");await wait(400);
 assert((await read()).armor.seen[p.armorId]);
 await visit("?arsenal=armor-loss#boss0");await ready("#duel");
 const lost=(await read()).run.items.find(i=>i.armorId);
 await tap("cast fight");await tap("act -1");await wait(2200);
 const after=await read();assert(!after.run&&!after.armor.seen[lost.armorId]);
 assert.deepEqual(errors,[]);console.log("PASS vault, pairs, Bestiary, recognition, pending reveal, reload, banking and defeat");
 }catch(e){console.log(errors,(await text()).slice(0,480));throw e}
});
