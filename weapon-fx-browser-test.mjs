import {runBrowser} from "./guardian-browser.mjs";
await runBrowser(false,async({assert,size,visit,js,shot,click,ready,errors,wait})=>{
 const tap=a=>click('[data-a="'+a+'"]');
 const save=()=>js("JSON.parse(localStorage.getItem(demoSlot)).game");
 try{
 await size(1100,900);await visit("weapon-review.html?combat");await wait(550);
 assert.equal(await js("document.querySelectorAll('.tile').length"),209);
 await click(".tile");await click("#attack");await wait(260);await shot("fx-detail");
 const count=await js(`(async()=>{
   const {training}=await import("./weapon-stage.mjs"),{samples}=await import("./weapon-samples.mjs");
   const canvas=document.createElement("canvas");canvas.width=282;canvas.height=70;
   const seen=new Set();
   samples.forEach((s,i)=>{
     const demo=training(canvas,i);demo.draw(790);
     demo.stage(790,.47,false);demo.stage(790,.73,false);
     seen.add(canvas.toDataURL());
   });return seen.size;
 })()`);
 console.log(count,"distinct dummy frames");assert.equal(count,209);
 assert(await js(`(async()=>{
   const {hero}=await import("./art.js"),{prefs}=await import("./audio.js");
   const c=document.createElement("canvas");c.width=c.height=48;
   const draw=(hand,back,side)=>{hero(c,{skin:0,dye:0,outfit:0,role:0,worn:{5:hand}},1100,back,side);return c.toDataURL()};
   const hand={name:"Singularity",tier:4},full={...hand,slot:5,weaponId:"singularity"};
   for(const [back,side]of [[false,0],[true,0],[false,1],[false,-1]]){
     if(draw(hand,back,side)!==draw(full,back,side)||draw(hand,back,side)===draw({name:"Dawnkeeper",tier:4},back,side))return false;
   }
   return true;
 })()`));
 await click("#close");await size(320,710);
 await click(".tile:nth-child(4)");await shot("fx-phone");
 await click("#spar");await ready("#duel");await wait(500);
 const first=await save();assert(first.worn[5].weaponId);
 await tap("cast fight");await tap("act -1");await wait(180);await shot("fx-battle");
 await wait(1700);assert((await save()).run.foes[0].turn===first.run.foes[0].turn+1);
 await visit("?spar=the-first-constellation#duel-party");await ready("#duel");await wait(400);
 await tap("cast skills");await tap("act 4");await wait(4600);
 await visit("?spar=mercy-malice#duel-boss");await ready("#duel");await wait(420);
 await tap("cast fight");await tap("act -5");await wait(2100);
 await visit("weapon-review.html?combat");await ready("#mode");
 for(const name of ["Reduced","Off","Full"]){
   await click("#mode");assert((await js("document.querySelector('#mode').textContent")).includes(name));
   await click(".tile");await click("#attack");await wait(600);await click("#close");
 }
 assert.deepEqual(errors,[]);
 console.log("PASS gallery, basic, party skill, boss heavy, 320px and settings");
 }catch(e){console.log(errors,await js("document.body.innerText.slice(0,410)"));throw e}
});
