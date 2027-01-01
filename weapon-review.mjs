import {unlock,prefs} from "./audio.js";
import {samples,sprite} from "./weapon-samples.mjs";
import {training} from "./weapon-stage.mjs";
import {equipment} from "./items.mjs";
import {colors,rarity} from "./rules.js";

const $=s=>document.querySelector(s),dialog=$("dialog"),grid=$("#grid");
import {weapons,named} from "./weapon-catalog.mjs";
const gifts=new URLSearchParams(location.search).has("divine");
const relics=new URLSearchParams(location.search).has("relics");
const standard=new URLSearchParams(location.search).has("standard");
const final=new URLSearchParams(location.search).has("final");
const combat=final||new URLSearchParams(location.search).has("combat");
const ids=combat?samples.map((_,i)=>i).sort((a,b)=>(samples[b][2]??3)-(samples[a][2]??3)):standard||relics||gifts?[...weapons.values()].filter(d=>gifts?["divine","legacy","tutorial"].includes(d.group):relics?d.group==="relic":d.group==="standard"||d.seasonal).map(d=>samples.findIndex(a=>a[0]===d.name)):samples.slice(0,20).map((_,i)=>i);
if(combat){
 $("header small").textContent="REALM OF RESOLVE  /  PHASE 06";
 $("#armor").remove();
 $("h1").textContent="Weapon trials";
 $("header p").textContent="Choose a weapon to try its attack or take it into a practice battle.";
 $("footer").textContent="209 weapons · Local training · No cloud saves";
 grid.setAttribute("aria-label","Weapon trials");
 $("#attack").insertAdjacentHTML("afterend",'<div class="bar"><button id="spar">Fight enemy</button><button id="sparBoss">Fight boss</button></div>');
 $("#motion").insertAdjacentHTML("afterend",'<button id="mode"></button>');
 function mode(){$("#mode").textContent="Effects · "+["Full","Reduced","Off"][prefs.weaponEffects||0]}
 mode();$("#mode").onclick=()=>{prefs.weaponEffects=((prefs.weaponEffects||0)+1)%3;localStorage.setItem("sound",JSON.stringify(prefs));mode();motion()};
}
if(final){
 $("header small").textContent="REALM OF RESOLVE  /  PHASE 07";
 $("h1").textContent="The Weapon Overhaul";
 $("header p").textContent="Play as Rowan with all classes unlocked, or choose a weapon below to try it in battle.";
 const nav=document.createElement("div");nav.className="bar";
 for(const [label,url] of [["Play from hub","./?arsenal=final"],["Claim Divine weapons","./?arsenal=divine"],["Boss discoveries","weapon-review.html?relics"],["Old save","./?arsenal=migration"]]){
   const button=document.createElement("button");button.textContent=label;
   button.onclick=()=>location.href=url;nav.append(button);
 }
 $("header p").after(nav);
}
if(gifts){
 $("#attack").insertAdjacentHTML("afterend",' <button id="playGift">Try in game</button>');
 $("header small").textContent="REALM OF RESOLVE  /  PHASE 05";
 $("h1").textContent="Divine & Legacy";
 $("footer").textContent="20 Divine · 12 Legacy · 1 practice blade";
 grid.setAttribute("aria-label","33 weapons");
}
if(relics||standard)$("header small").textContent="REALM OF RESOLVE  /  PHASE "+(relics?"04":"03");
if(relics){
 $("header p").textContent="Choose a relic to try it on or fight its boss for a guaranteed preview drop.";
 if(location.hostname==="127.0.0.1")$("#attack").insertAdjacentHTML("afterend",' <button id="tryBoss">Fight this boss</button>');
 $("h1").textContent="Boss relics";
 $("footer").textContent="Six dungeons · 24 Epic weapons · Local art preview";
 grid.setAttribute("aria-label","24 relics");
}
if(standard){
 $("h1").textContent="Standard & seasonal weapons";
 $("footer").textContent="140 standard · 12 seasonal · Local art preview";
 grid.setAttribute("aria-label","152 weapons");
}
const tileList=[],visible=new Set();
const observer=new IntersectionObserver(entries=>{
 for(const e of entries)if(e.isIntersecting)visible.add(e.target);else visible.delete(e.target);
});
const canvas=(n=48)=>Object.assign(document.createElement("canvas"),{width:n,height:n});
let demo;
let index=0,started=null,paused=prefs.still||matchMedia("(prefers-reduced-motion: reduce)").matches,last=-1000;
function theme(el,i){
 el.style.setProperty("--rank",colors[samples[i][2]]||"#67fafa");
 el.style.setProperty("--tint","#"+samples[i][3]);
}
for(const [pos,i] of ids.entries()){
 const [name,family,tier,,note,group]=samples[i];
 const b=document.createElement("button");
 b.className="tile";theme(b,i);
 b.innerHTML='<i>'+String(pos+1).padStart(2,"0")+'</i><canvas width="32" height="32"></canvas><b>'+name+'</b><span>'+(gifts||combat?(group==="Legacy"?"Legacy":rarity[tier])+" · "+family:rarity[tier]+" · "+(group||family))+'</span>';
 const art=b.querySelector("canvas");sprite(art,i);tileList.push(art);observer.observe(art);
 b.onclick=()=>inspect(pos);grid.append(b);
}
const views=["Front","Left","Back","Right"].map(label=>{
 const el=document.createElement("div"),v=canvas(64);
 el.append(v,label);$("#views").append(el);return v;
});
$("#armor")?.insertAdjacentHTML("afterbegin",equipment({tier:2,slot:1}));
function inspect(i){
 const pos=(i+ids.length)%ids.length;
 index=ids[pos];
 const [name,family,tier,,note,group]=samples[index];
 started=null;$("#attack").disabled=false;
 theme(dialog,index);
 $("#number").textContent=(pos+1)+" / "+ids.length;
 $("#kind").textContent=[group==="Legacy"?null:rarity[tier],family,group==="Divine"?null:group].filter(Boolean).join(" · ");
 $("#name").textContent=name;$("#note").textContent=gifts?(named.get(name).lore||note):note;
 if(combat){
   const d=named.get(name);
   $("#note").textContent=d.group==="divine"?d.notes.split(". ").at(-1):d.source;
   $("#spar").onclick=()=>location.href="./?spar="+d.id+"#duel-solo";
   $("#sparBoss").onclick=()=>location.href="./?spar="+d.id+"#duel-boss";
 }
 if(gifts)$("#playGift").onclick=()=>location.href="./?arsenal="+(pos<20?"eternity":pos===32?"heirlooms":"legacy"+(pos-20));
 if(relics){
   const d=named.get(name);
   $("#note").textContent=d.source+" · "+(d.lore||d.notes);
   if($("#tryBoss"))$("#tryBoss").onclick=()=>location.href="./?arsenal=relic"+pos+"&sample="+Date.now()+"#boss"+d.world;
 }
 $(".bagRow b").textContent=name;$(".bagRow b").style.color=colors[tier]||"#67fafa";$(".bagRow span").textContent=family;
 $("#large").width=$("#large").height=tier>=3?64:32;
 sprite($("#mini"),index);
 demo=training($("#range"),index);
 if(!dialog.open)dialog.showModal();
 dialog.scrollTop=0;paint(paused?0:performance.now());
}
$("#next").onclick=()=>inspect(ids.indexOf(index)+1);
$("#prev").onclick=()=>inspect(ids.indexOf(index)-1);
$("#close").onclick=()=>dialog.close();
dialog.onkeydown=e=>{
 if(e.key==="ArrowRight")inspect(ids.indexOf(index)+1);
 if(e.key==="ArrowLeft")inspect(ids.indexOf(index)-1);
};
$("#attack").onclick=()=>{
 unlock();started=performance.now();$("#attack").disabled=true;
};
for(const bag of [false,true])$(bag?"#bag":"#sheet").onclick=()=>{
 grid.classList.toggle("bag",bag);
 $("#bag").setAttribute("aria-pressed",bag);$("#sheet").setAttribute("aria-pressed",!bag);
};
function motion(){
 $("#motion").textContent=paused?"Resume motion":"Pause motion";
 for(const [i,a] of tileList.entries())sprite(a,ids[i]);
}
$("#motion").onclick=()=>{paused=!paused;motion()};motion();

function paint(time){
 const t=paused?0:time;
 sprite($("#large"),index,t);demo.draw(t);
 views.forEach((v,d)=>{
   const c=v.getContext("2d");c.clearRect(0,0,64,64);demo.actor(c,8,8,d,t);
 });
 const elapsed=started===null?-1:performance.now()-started;
 if(elapsed>550){started=null;$("#attack").disabled=false}
 demo.stage(t,started===null?-1:paused?.64:elapsed/550,paused);
}
function frame(time){
 requestAnimationFrame(frame);
 if(document.hidden||time-last<(started===null?110:24))return;
 last=time;
 if(dialog.open)paint(time);
 else if(!paused)for(const [i,a] of tileList.entries())if(visible.has(a)&&(samples[ids[i]][2]??3)>1)sprite(a,ids[i],time);
}
dialog.onclose=()=>{started=null};
requestAnimationFrame(frame);
