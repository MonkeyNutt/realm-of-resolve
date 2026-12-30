import {runBrowser} from "./guardian-browser.mjs";
await runBrowser(true,async({assert,size,visit,send,click,ready,wait,js,shot,errors})=>{
  const {roster}=await import("./domains.mjs");
  for(const [i,m] of roster.flat().entries()){
    await size(...[[320,568],[390,844],[1100,780],[844,390]][i%4]);
    await visit("?archive="+m.id);await click(".offering");await click(".confirm");
    await ready("#sentinel");await click("#sentinel .skip");await ready("[data-move]");await wait(115);
    assert(await js("document.querySelector('.foe').textContent.includes("+JSON.stringify(m.name=== "The Twin Flames"?"Sol":m.name)+")"),m.id);
    assert(await js("document.querySelector('#sentinel canvas').width>100"),m.id);
    assert(await js("document.documentElement.scrollWidth<=innerWidth"),m.id);
    if(i%6===5||i===32)await shot("layout-"+m.id);
    if(errors.length)throw Error(errors[0]);
    if(i%6===5)console.log("PASS",m.id,"and domain");
  }
});
