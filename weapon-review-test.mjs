import {runBrowser} from "./guardian-browser.mjs";
await runBrowser(false,async({assert,visit,size,ready,js,click,shot,wait,errors})=>{
 await size(1100,1050);await visit("weapon-review.html");await ready(".tile");
 await js("document.fonts.ready.then(()=>true)");
 await click("#motion");await shot("weapon-sheet");
 assert.equal(await js("document.querySelectorAll('.tile').length"),20);
 assert.equal(await js("new Set([...document.querySelectorAll('.tile canvas')].map(c=>c.toDataURL())).size"),20);
 await click("#bag");assert.equal(await js("document.querySelector('.tile canvas').offsetWidth"),24);
 await click("#sheet");await click(".tile:nth-child(13)");await shot("weapon-detail");
 await click("#motion");
 for(let i=0;i<20;i++){
   await click("#attack");
   assert(await js("document.querySelector('#attack').disabled"));
   assert(await js("new Set([...document.querySelectorAll('#views canvas')].map(c=>c.toDataURL())).size===4"));
   await click("#next");
 }
 await click("#close");await size(320,640);await click("#bag");
 assert.equal(await js("document.querySelector('.tile canvas').offsetWidth"),20);
 await click(".tile:nth-child(20)");await wait(200);await shot("weapon-phone");
 assert(await js("document.documentElement.scrollWidth<=innerWidth&&document.querySelector('dialog').scrollWidth<=document.querySelector('dialog').clientWidth"));
 await click("#attack");await wait(680);assert(await js("!document.querySelector('#attack').disabled"));
 assert(!errors.length,errors.join(" "));
 console.log("PASS 20 weapons, four directions, dummy controls, desktop and mobile");
});
