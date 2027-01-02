import {runBrowser} from "./guardian-browser.mjs";
await runBrowser(false,async({size,visit,ready,js,assert,shot,errors})=>{
 for(const [url,selector,name] of [["?daily=1",".dailyPrize","board"],["?arsenal=armor-final","#gearFilter","bag"],["",".hud","town"]]){
  await size(390,844);await visit(url);await ready(selector);
  for(const [w,h] of [[390,844],[320,568],[1280,800]]){
   await size(w,h);
   const info=await js(`(async()=>{
    await document.fonts.ready;
    return {fonts:[...document.fonts].filter(f=>f.status==="loaded").map(f=>f.family),
     overflow:[...document.querySelectorAll(".inside,.hud,.tabs,button")].filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+2).map(e=>e.className+" "+e.innerText.slice(0,20))};
   })()`);
   console.log(name,w,info);
   assert(info.fonts.includes("body"));assert.deepEqual(info.overflow,[]); if(name!=="town")assert(info.fonts.includes("pixel"));
   if(w===390)await shot("nunito-"+name);
  }
 }
 assert.deepEqual(errors,[]);
});
