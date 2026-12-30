import {runBrowser} from "./guardian-browser.mjs";
await runBrowser(true,async({assert,size,visit,send,click,ready,wait,js,shot,errors})=>{
  const {roster}=await import("./domains.mjs");
  const {forms}=await import("./domains.mjs");
  for(const [i,row] of roster.entries()){
    const m=row[5];
    await size(i%2?320:390,i%2?568:844);
    await visit("?archive="+m.id);await click(".offering");await click(".confirm");await ready("#sentinel");
    await js("window.setTimeout=((timer)=>(f,ms,...args)=>timer(f,Math.min(ms,65),...args))(window.setTimeout.bind(window))");
    await click("#sentinel .skip");
    for(let j=0;j<50;j++){
      await ready("[data-move],#sentinel .skip,#sentinel[data-mode=reward]");
      if(await js("document.querySelector('#sentinel').dataset.mode==='reward'"))break;
      await js("document.querySelector('#sentinel .skip,[data-move]')?.click()");
      await wait(90);
    }
    await ready("#sentinel[data-mode=reward]");
    for(const id of forms[i])assert(await js("performance.getEntriesByType('resource').some(r=>r.name.endsWith('/"+id+".png'))"),id);
    assert.deepEqual(errors,[]);
    console.log("PASS three-stage victory",m.id);
  }
});
