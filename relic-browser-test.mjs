import {runBrowser} from "./guardian-browser.mjs";
await runBrowser(false,async({assert,size,visit,js,shot,click,ready,errors,wait,send})=>{
 const tap=a=>click('[data-a="'+a+'"]');
 const save=()=>js("JSON.parse(localStorage.getItem(demoSlot)).game");
 try{
 await size(1024,900);await visit("weapon-review.html?relics");
 await ready(".tile");assert.equal(await js("new Set([...document.querySelectorAll('.tile canvas')].map(c=>c.toDataURL())).size"),24);
 await shot("relic-sheet");
 await click(".tile:nth-child(24)");await click("#tryBoss");await ready("#duel");assert.equal((await save()).run.world,5);
 await size(360,740);await visit("?arsenal=relics");await ready("#gearFilter");
 assert.equal((await save()).gear.length,24);
 for(let i=0;i<6;i++){
   const route="?arsenal=relic"+(4*i+i%4)+"#boss"+i;
   if(i===2)await send("Emulation.setEmulatedMedia",{features:[{name:"prefers-reduced-motion",value:"reduce"}]});
   await visit(route);await wait(500);
   await tap("cast fight");await tap("act -1");
   await ready("#relicReveal");if(i===1)await click("#relicReveal>button");await ready("#relicReveal div:not([hidden])");
   await click("#relicReveal button");if(!i)await shot("relic-discovery");
   const g=await save(),d=g.run.items.find(it=>it.weaponId);
   assert(d&&d.world===i&&!g.gear.length&&!g.weaponSeen[d.weaponId]);
   await click("#relicReveal button:nth-of-type(2)");
   await visit(route);await wait(300);assert(!await js("!!document.querySelector('#relicReveal')"));
   assert.equal((await save()).run.items.filter(it=>it.weaponId).length,1);
 }
 assert.deepEqual(errors,[]);console.log("PASS 24 gallery and inventory relics, 6 bosses, inspection, reduced motion and provisional reload");
 }catch(e){console.log(errors,await js("document.body.innerText.slice(0,450)"));throw e}
});
