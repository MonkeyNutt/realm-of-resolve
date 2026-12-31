import {runBrowser} from "./guardian-browser.mjs";
await runBrowser(false,async({assert,size,visit,click,ready,wait,js,shot,errors,send})=>{
 const saved=()=>js("JSON.parse(localStorage.getItem(demoSlot)).game");
 const collect=".collectSupply:not([hidden])";
 for(const tier of ["legendary","epic","rare","uncommon","normal","hatch"]){
   await size(...(tier==="epic"?[1100,660]:[320,640]));
   if(tier==="normal")await send("Emulation.setEmulatedMedia",{features:[{name:"prefers-reduced-motion",value:"reduce"}]});
   await visit("?chest="+tier);
   await ready(".dailyBox");
   if(tier==="hatch"){
     assert(await js('document.body.innerText.includes("Hatch ready")'));
     await click('[data-a="go town"]');
     await ready(".post");
     await js('[...document.querySelectorAll(".post")].find(x=>x.textContent==="Sanctuary").click()');
     await ready(".sign:not(.post)");
     await js('[...document.querySelectorAll(".sign")].find(x=>x.textContent==="Companions").click()');
     await click('[data-a="san tab:2"]');await click('[data-a="san hatch:0"]');
     assert.equal((await saved()).sanctuary.slots[0],null);console.log("Town hatch passed");
     break;
   }
   await wait(400);await shot("hub-"+tier);
   await js("document.querySelector('.dailyBox').click();document.querySelector('.dailyBox').click()");
   await wait(350);
   const first=await saved();
   if(!first.dailySupply)throw Error(await js("document.body.innerText.slice(-450)"));
   assert.equal(first.day,first.chest);
   await js("window.ranks=['Normal'];new MutationObserver(()=>ranks.push(document.querySelector('.supplyRank').textContent)).observe(document.querySelector('.supplyRank'),{childList:true})");
   await click(".breakSeal");
   if(tier==="rare")await visit("?chest=rare");
   else await click(".breakSeal");
   await ready(collect);
   if(tier!=="rare")assert.deepEqual(await js("ranks"),["Normal","Uncommon","Rare","Epic","Legendary"].slice(0,first.dailySupply.tier+1));
   await wait(1150);assert(await js("document.querySelector('.supplyRank').getBoundingClientRect().bottom+20<document.querySelector('.breakSeal').getBoundingClientRect().top"));await shot("loot-"+tier);
   assert.equal(await js("document.querySelector('.supplyRank').textContent.toLowerCase()"),tier);
   assert.equal(await js("document.querySelectorAll('.supplyScene li .itemStamp').length"),first.dailySupply.loot.length);
   assert.deepEqual((await saved()).dailySupply,first.dailySupply);
   await click(collect);await visit("?chest="+tier);await ready(".dailyBox:disabled");
   assert(!(await saved()).dailySupply);
   console.log(tier,"passed");
 }
 assert.deepEqual(errors,[]);
});
