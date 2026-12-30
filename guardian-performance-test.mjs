import {runBrowser} from "./guardian-browser.mjs";
await runBrowser(true,async({assert,size,visit,send,click,ready,wait,js,shot,errors})=>{
  await size(390,844);
  await visit("?archive=ydraeth");
  await ready(".offering");
  await send("Network.enable");
  await send("Network.setBlockedURLs",{urls:["*ydraeth-portrait.png*"]});
  await click(".offering");await click(".confirm");await ready("[role=alert]");
  assert(await js("document.querySelector('[role=alert]').textContent.includes('opportunity')"));
  await send("Network.setBlockedURLs",{urls:[]});
  await click(".offering");await click(".confirm");await click("#sentinel .skip");
  await ready("[data-move]");
  const values=await js(`new Promise(done=>{
    const t0=performance.now(),times=[];
    function measure(t){
      times.push(t);
      if(t-t0<2100)return requestAnimationFrame(measure);
      const resources=performance.getEntriesByType("resource").filter(r=>r.name.includes("/divine/"));
      done({frames:times.length,ms:Math.round(t-t0),heap:performance.memory?.usedJSHeapSize,art:resources.reduce((a,r)=>a+r.transferSize,0),images:resources.length});
    }
    requestAnimationFrame(measure)
  })`);
  console.log("PASS missing asset before debit, retry, and browser sample",values);
  assert.deepEqual(errors,[]);
});
