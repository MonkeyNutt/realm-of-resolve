import {runBrowser} from "./guardian-browser.mjs";
await runBrowser(false,async({assert,size,visit,ready,js,shot,wait,click,errors})=>{
 const save=()=>js("JSON.parse(localStorage.getItem(demoSlot)).game");
 try{
 await size(1200,800);await visit("weapon-review.html?standard");
 assert.equal(await js("document.querySelectorAll('.tile').length"),152);
 await js(`document.head.insertAdjacentHTML("beforeend","<style>header,footer,.tile :is(i,b,span){display:none!important}#grid{display:grid;grid-template-columns:repeat(16,64px);gap:2px}.tile,.tile canvas{padding:0!important;width:64px!important;height:64px!important;min-height:0!important}</style>")`);
 await shot("phase3");
 await js(`document.querySelector(".tile").click();for(let i=0;i<152;i++){
  if(document.querySelector("#name").textContent!==document.querySelectorAll(".tile b")[i].textContent)throw Error("Gallery mismatch "+i);
  document.querySelector("#next").click();
 }`);
 for(const size of [32,64]){
   const result=await js(`(async()=>{
    const {samples,sprite}=await import("./weapon-samples.mjs"),{named}=await import("./weapon-catalog.mjs");
    const c=document.createElement("canvas");c.width=c.height=${size};
    const seen=new Map(),bad=[];
    samples.forEach(([name],i)=>{
      const d=named.get(name);if(!(d.group==="standard"||d.seasonal))return;
      sprite(c,i,735);
      const url=c.toDataURL();
      if(seen.has(url))bad.push([name,seen.get(url)]);
      if(!c.getContext("2d").getImageData(0,0,c.width,c.height).data.some(x=>x))bad.push(name);
      seen.set(url,name);
    });return bad;
   })()`);assert.deepEqual(result,[]);
 }
 await size(360,740);await visit("?arsenal=standard");await ready("#gearFilter");
 assert.equal((await save()).gear.length,152);
 await js('[...document.querySelectorAll(".gearEntry")].find(e=>e.innerText.includes("Sunflare")).click()');
 await ready("#inspectGear");await wait(300);await shot("phase3-bag");
 await click('[data-a^="wear "]');assert.equal((await save()).worn[5].weaponId,"sunflare");
 for(const [season,shop,forge] of [["Winter","evergreen","silent-frost"],["Summer","tidecaller","sunflare"],["Spring","sproutkeeper","blossom-edge"],["Autumn","harvest-guard","harvest-moon"]]){
   for(const [place,action,id] of [["shop","stock 5",shop],["forge","crafting 78",forge]]){
     await visit("?arsenal="+place+"&season="+season);
     await ready('[data-a="'+action+'"]');
     if(season==="Winter")await shot("phase3-"+place);
     await click('[data-a="'+action+'"]');
     assert.equal((await save()).gear.at(-1)?.weaponId,id);
   }
 }
 await visit("?arsenal=chest");await click(".dailyBox");await click(".breakSeal");await click(".breakSeal");await ready(".collectSupply:not([hidden])");
 assert.equal((await save()).gear.at(-1).weaponId,"titans-grasp");
 await visit("?arsenal=chest");await ready(".collectSupply:not([hidden])");assert(await js("document.body.innerText.includes('Titan')"));
 assert.deepEqual(errors,[]);console.log("PASS 152 sprites at both sizes, bag, seasonal transactions, chest reload");
 }catch(e){console.log(errors,await js("document.body.innerText.slice(0,450)"));throw e}
});
