import {runBrowser} from "./guardian-browser.mjs";
import {migrateArmor,initialize,legacies,divines,starter,milestones,chooseArmor,count,titles} from "./armor.mjs";
import {fresh} from "./rules.js";
import {restore,equipped} from "./heirlooms.mjs";
import assert from "node:assert/strict";
for(let i=0;i<12;i++){
 const g=fresh();g.name="Old";g.role=i;
 migrateArmor(g);assert.equal(count(g,starter),6);assert.deepEqual(g.armor.look,{});
 g.awakening={status:"active",lightStage:"restored",checkpoint:"restoration"};
 assert(restore(g));g.role=(i+1)%12;
 migrateArmor(g);assert.equal(count(g,legacies[i]),6);
 assert.equal(legacies.filter(d=>count(g,d)).length,1);
 const gold=g.gold;g.stats.forEach(s=>s.lv=15);migrateArmor(g);
 assert.equal(legacies.filter(d=>count(g,d)).length,12);
 g.armor.path=4;g.awakening.showLegacy=true;assert.equal(equipped(g),4);
 assert.equal(g.awakening.claim.role,i);assert.equal(g.gold,gold);
}
const g=fresh();g.name="New";initialize(g);assert(g.armor.helmet);assert.equal(Object.keys(g.armor.look).length,6);
g.sanctuary={progress:{}};
for(const [i,m] of milestones.entries()){
 const id=divines[19-i].id;
 g.sanctuary.progress[m.key]=m.n-1;assert(!chooseArmor(g,i,id));
 g.sanctuary.progress[m.key]++;assert(chooseArmor(g,i,id));assert(!chooseArmor(g,i,divines[0].id));
}
assert(titles(g).includes("Beyond Mortality"));assert(!titles(g).includes("The Eternal"));
g.eternalArsenal=true;assert(titles(g).includes("The Eternal"));
console.log("PASS 12 role migrations and all 20 milestone boundaries");
await runBrowser(false,async({size,visit,js,shot,click,ready,errors,wait})=>{
 const tap=a=>click('[data-a="'+a+'"]');
 const read=()=>js("JSON.parse(localStorage.getItem(demoSlot)).game");
 try{
 await size(360,760);await visit("?arsenal=armor-divine");await ready('[data-a="armor offer 0"]');
 await tap("armor offer 0");await tap("armor preview the-infinite");await shot("ar-choice");
 await tap("armorClaim 0 the-infinite");await tap("back");assert(!(await read()).armor.claims);
 await tap("armorClaim 0 the-infinite");await tap("yes");await wait(500);
 assert.equal((await read()).armor.claims["quests-750"],"the-infinite");
 await tap("armor pair");await tap("armor replay");await wait(650);await shot("ar-infinite");
 await tap("armor apply");await tap("armor tab 2");await tap("armor detail the-song-of-sunrise");await tap("armor path 11");
 assert.equal((await read()).armor.path,11);
 await visit("?arsenal=armor-final");await ready("#gearFilter");await tap("armor tab 2");
 assert.equal(await js("document.querySelectorAll('.arCards button').length"),209);
 for(const [w,h] of [[320,680],[844,390],[768,1024],[1250,860]]){
  await size(w,h);await wait(100);
  assert(await js("[...document.querySelectorAll('.arPanel,.inside,.arCards')].every(e=>e.scrollWidth<=e.clientWidth+2)"));
 }
 await tap("armor detail the-unseen-god");await tap("armor apply");await tap("armor aura eternal");await tap("armor attack");
 await shot("ar-final");assert.deepEqual(errors,[]);
 console.log("PASS preview, cancel, claim, class selection, 209-set collection at four widths");
 }catch(e){console.log(errors,await js("document.body.innerText.slice(0,460)"));throw e}
});
