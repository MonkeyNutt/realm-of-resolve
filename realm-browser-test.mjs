import {runBrowser} from "./guardian-browser.mjs";
await runBrowser(false,async({assert,size,visit,send,click,ready,wait,js,shot,errors})=>{
  for(const id of process.argv.slice(2).filter(a=>!a.startsWith("--"))){
    await size(id==="axiom"?1100:390,844);
    await visit("?archive="+id);
    try{
      await ready(".monument");await wait(180);
      if(id==="ascendant"){
        await click(".divineCollection button");
        await click(".ascension button");await wait(2200);await shot("ascendant");
        for(let i=0;i<4;i++)await click(".ascension button");
      }else{
        await click(".offering");await click(".confirm");await ready("#sentinel");await wait(500);
        await click("#sentinel .skip");await ready("[data-move]");await wait(450);await shot(id);
        await click("[data-move]");await ready("[data-move]");
        assert.equal(await js("JSON.parse(localStorage.getItem('preview.library."+id+"')).game.divine.active.battle.turn"),1);
      }
      console.log("PASS",id);
    }catch(e){console.log(await js("document.body.innerText.slice(-400)"),errors);throw e}
  }
  assert.deepEqual(errors,[]);
});
