import {runBrowser} from "./guardian-browser.mjs";
import {sets,pieces,ready,migrateArmor,applySet,saveOutfit,useOutfit} from "./armor.mjs";
import assert from "node:assert/strict";
assert.equal(sets.size,209);assert.equal(pieces.size,1254);
for(const d of ready)assert.equal(d.name,d.visual.name);
const old={gear:[{name:"Glacier Helmet",slot:0,tier:2,world:3,uid:"old",favorite:true}],worn:{},run:{items:[{armorId:"spartan.boots",slot:3}]}};
migrateArmor(old);const copy=structuredClone(old);migrateArmor(old);assert.deepEqual(old,copy);
assert.equal(old.gear[0].uid,"old");assert.equal(Object.keys(old.armor.seen).length,1);
assert(!applySet(old,ready[6]));assert(saveOutfit(old,0,"test"));
old.armor.outfits[0].look[0]="spartan.boots";assert(!useOutfit(old,0));
await runBrowser(false,async({size,visit,ready,js,shot,click,wait,errors})=>{
 const tap=a=>click('[data-a="'+a+'"]'),ui=s=>tap("armor "+s);
 const read=()=>js("JSON.parse(localStorage.getItem(demoSlot)).game");
 const fit=async()=>assert(await js("[...document.querySelectorAll('.inside,.arPanel,.bagRows,.arTabs')].every(e=>e.scrollWidth<=e.clientWidth+2)"));
 try{
 await size(390,844);await visit("?arsenal=armor");await ready("#gearFilter");await wait(350);
 await shot("ar-bag");await fit();await click(".bagRows button");await ready("#inspectGear");await shot("ar-inspect");await tap("close");
 await ui("tab 2");await ready(".arCards");await shot("ar-sets");await fit();
 assert.equal(await js("document.querySelectorAll('.arCards button').length"),169);
 await ui("detail mushroom-sage");assert(await js('document.querySelector("[data-a=\'armor apply\']").disabled'));
 await ui("list");await ui("detail nine-tailed-trickster");await wait(200);await shot("ar-set");
 await ui("fav");await ui("replay");await ui("pair");await ui("right");await ui("walk");
 const before=await read();await ui("apply");await ready("[data-appearance]");await wait(250);await shot("ar-equipped");
 const after=await read();assert.deepEqual(before.worn,after.worn);assert.equal(Object.keys(after.armor.look).length,6);
 await ui("helmet");await ui("cape");await ui("tab 3");await ui("save 0");
 await js("document.querySelector('#arName0').value='Dusk'");await ui("rename 0");
 assert.equal((await read()).armor.outfits[0].name,"Dusk");
 await size(320,680);await fit();await ui("tab 1");await ui("clear");await fit();
 await ui("tab 3");await ui("use 0");assert((await read()).armor.helmet);
 await visit("?arsenal=armor");await ready("#gearFilter");await ui("tab 3");await ui("delete 0");await tap("yes");
 assert(!(await read()).armor.outfits[0]);await ui("tab 2");await ui("detail spartan");await fit();await ui("wear");
 assert.equal((await read()).worn[0].armorId,"spartan.head");
 await ui("tab 0");await js("let f=document.querySelector('#gearFilter');f.selectedIndex=2;f.dispatchEvent(new Event('change',{bubbles:true}))");await fit();
 await size(1150,810);await ui("tab 2");await shot("ar-desktop");await tap("back");await wait(300);await shot("ar-hub");
 await visit("?arsenal=armor-migration");await ready("#gearFilter");
 assert(await js("!!localStorage.getItem(demoSlot+'.pre-armor')"));
 await visit("?arsenal=armor-all");await ready("#gearFilter");await ui("tab 2");
 assert(await js("document.querySelector('.arPanel h3').textContent.includes('31/169')"));
 for(const key of ["spartan","village-sentinel","the-wendigo","the-singularity"]){
  await ui("detail "+key);await ui("fav");await ui("list");
 }
 assert.equal((await read()).armor.favorites.length,3);
 await ui("tab 1");await ui("attack");
 await js("const sel=document.querySelector('[data-appearance]');sel.value='the-first-light.head';sel.dispatchEvent(new Event('change',{bubbles:true}))");
 assert.equal((await read()).armor.look[0],"the-first-light.head");
 await ui("tab 3");await ui("save 0");await ui("save 1");await ui("save 2");await ui("save 1");await tap("yes");
 assert.equal(Object.keys((await read()).armor.outfits).length,3);
 await tap("back");await ready(".dailyBox");await tap("go inventory");await ready("#gearFilter");
 await click(".bagRows button");await click('#inspectGear [data-a^="salvage "]');await tap("yes");
 assert.equal((await read()).gear.length,94);
 assert.deepEqual(errors,[]);console.log("Armor inventory passed");
 }catch(e){await shot("ar-error");console.log(errors,await js("document.body.innerText.slice(0,320)"));throw e}
});
