import {runBrowser} from "./guardian-browser.mjs";
await runBrowser(false,async({assert,size,visit,js,shot,click,ready,errors,wait})=>{
 const tap=a=>click('[data-a="'+a+'"]');
 const save=()=>js("JSON.parse(localStorage.getItem(demoSlot)).game");
 try{
 await size(1200,1030);await visit("weapon-review.html?divine");
 await shot("eternal-sheet");
 assert.equal(await js("new Set([...document.querySelectorAll('.tile canvas')].map(c=>c.toDataURL())).size"),33);
 await size(340,740);await click(".tile:nth-child(26)");await click("#playGift");await ready("[data-heirloom]");
 assert.equal((await save()).awakening.claim.role,5);await tap("legacy");
 assert.equal((await save()).gear.length,1);
 await visit("?arsenal=divine");await wait(400);await shot("eternal-start");
 await tap("divine 0");assert.equal((await save()).gear[0].weaponId,"dawnkeeper");
 await click("details.benchCard summary");await shot("eternal-choice");
 const choice='[data-a="divinePick 1 the-weight-of-heaven"]';
 await click(choice);await shot("eternal-confirm");await tap("back");assert.equal((await save()).gear.length,1);
 await visit("?arsenal=divine");await click("details.benchCard summary");await click(choice);await tap("yes");
 assert.equal((await save()).gear.length,2);
 await visit("?arsenal=divine");assert.equal((await save()).gear.length,2);
 await visit("?arsenal=eternity");await tap("eternalAura");await shot("eternal-final");
 const hero=await save();assert.equal(hero.gear.length,20);assert(hero.eternalAura);
 await tap("go inventory");await ready("#gearFilter");
 assert.equal(await js("document.querySelectorAll('.gearEntry').length"),20);
 assert.deepEqual(errors,[]);console.log("PASS gallery, overlay, practice blade, milestone choices, cancel, reload and full collection");
 }catch(e){console.log(errors,await js("document.body.innerText.slice(0,450)"));throw e}
});
