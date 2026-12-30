import {runBrowser} from "./guardian-browser.mjs";
await runBrowser(false,async({assert,size,visit,send,click,ready,wait,js,shot,errors})=>{
  await size(390,844);await visit("trials.html");await ready("main a");
  assert.equal(await js("document.querySelectorAll('main a').length"),42);
  await wait(600);await shot("launcher");
  assert(await js("Array.from(document.images).every(i=>i.naturalWidth>0)"));
  await visit("handoff.html");await ready("section button");await shot("handoff");
  await click("section button");await click("#sentinel .skip");await click("[data-move]");
  await ready("[data-move]");await wait(250);
  await visit("handoff.html?actor=briar");await ready("section button");
  assert(await js("document.querySelector('section').innerText.includes('Briar')"));
  await visit("handoff.html?actor=alder");await ready("section button");
  assert.equal(await js("document.querySelector('section button').textContent"),"Resume turn 2");
  await click("section button");await ready("[data-move]");await wait(300);await shot("handoff-turn");
  assert.deepEqual(errors,[]);console.log("PASS 42 links, isolated browser accounts and server handoff");
});
