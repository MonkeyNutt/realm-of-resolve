import {domains,roster as all,forms} from "../domains.mjs";
import {life} from "../life.mjs";
import {might} from "../might.mjs";
import {loadFigure,sizes} from "../might-art.mjs";
import {roster as original,prepare,render,veil} from "./actors.mjs";
import {hero} from "../art.js";
const $=s=>document.querySelector(s);
const view=location.search.slice(1);
const sector=domains.findIndex(d=>d.toLowerCase()===view);
const roster=sector>=2?all[sector].map((m,i)=>original.find(o=>o.id===m.id)||{...m,n:i===5?256:192,domain:domains[sector],attack:m.specials[0]}):
  view==="primordials"?forms.flatMap((pair,i)=>[all[i][5].id,...pair].map((id,j)=>original.find(o=>o.id===id)||{...all[i][5],id,name:all[i][5].name+" "+(j+1),n:j?320:256,domain:domains[i],attack:"Phase "+(j+1)})):
  view==="life"?life.map((m,i)=>i===1?original.find(a=>a.id==="thornmaw"):{...m,n:i===5?256:192,domain:"Life",attack:m.specials[0]}):
  view==="seasons"?["ydraeth","heartwood","genesis"].map((id,i)=>({id,name:["Ydraeth","Heartwood","Genesis"][i],domain:"Life",rank:"VI",title:["First Living Thing","Winter of Ages","First Spring"][i],color:["#65eb91","#ffb370","#9efaff"][i],attack:"Form "+(i+1)+" / 3",n:i?320:256})):
  view==="might"?[original[0],...might.slice(1).map(m=>({...m,n:sizes[m.id],domain:"Might",attack:m.specials[0]}))]:
  view==="forms"?["azhurak","starbone","sundering"].map((id,i)=>({id,name:["Azhurak","Starbone","Sundering"][i],domain:"Might",rank:"VI",title:["Worldbreaker","Celestial Skeleton","Shattered World"][i],color:["#ffe29a","#8eaaff","#ff7e61"][i],attack:"Form "+(i+1)+" / 3",n:i?320:256})):original;
if(roster!==original){
  $("header small").textContent=sector>=2?view.toUpperCase()+" / DOMAIN REVIEW":view==="primordials"?"PRIMORDIALS / ALL 21 STAGES":view==="life"?"LIFE / DOMAIN REVIEW":view==="seasons"?"YDRAETH / TRANSFORMATION REVIEW":view==="forms"?"AZHURAK / TRANSFORMATION REVIEW":"MIGHT / DOMAIN REVIEW";
  $("#strip").style.gridTemplateColumns="repeat("+Math.min(7,roster.length)+",1fr)";
}
const stage=$("#stage"),quiet=$("#quiet"),shadow=$("#shadow"),mature=$("#mature"),scale=$("select");
let index=0,mode=location.hash==="#compare"?"sheet":"study",time=0,last=0,paused=false,actors=[];
quiet.checked=matchMedia("(prefers-reduced-motion: reduce)").matches;
await Promise.all(roster.map(async a=>{if(original.includes(a))await prepare(a);else a.paint=await loadFigure(a.id,"sprites/")}));
const face=new Image();
face.src="sprites/nihlyx-portrait.png";
await face.decode();
const safe=document.createElement("canvas");
safe.width=safe.height=256;
const ctx=safe.getContext("2d");
ctx.drawImage(face,0,0);
veil(ctx,true);
const covered=safe.toDataURL();
function portrait(a){
  return `<img src="sprites/${a.id}-portrait.png" alt="">`;
}
$("#strip").innerHTML=roster.map(a=>`<button data-id="${a.id}" aria-label="${a.name}">${portrait(a)}${a.name}</button>`).join("");
function show(){
  document.body.className=shadow.checked?"mask":mature.checked?"":"safe";
  const a=roster[index];
  stage.className=mode;
  stage.style.setProperty("--ink",a.color);
  for(const btn of document.querySelectorAll("[data-view]"))btn.setAttribute("aria-pressed",btn.dataset.view===mode);
  for(const [i,b] of [...document.querySelectorAll("#strip button")].entries()){
    b.setAttribute("aria-pressed",i===index&&mode!=="sheet");
    b.onclick=()=>{index=i;if(mode==="sheet")mode="study";show()};
  }
  const list=mode==="sheet"?roster:[a];
  stage.classList.toggle("zoom",!!Number(scale.value));
  stage.style.setProperty("--space",(mode==="sheet"?Math.max(...roster.map(item=>item.n)):a.n)*Number(scale.value)+32+"px");
  const card=b=>{
    const n=b.n*Number(scale.value);
    const style=n?"width:"+n+"px":"";
    const label=mode==="battle"?`<span>${b.name} &middot; ${b.domain}<meter value="1"></meter></span><canvas id="player" width="48" height="48"></canvas>`:
      mode==="sheet"?`<span>${b.name} &middot; ${b.n} px</span>`:"";
    return `<article data-id="${b.id}" style="--ink:${b.color};${n?"min-width:"+(n+(mode==="battle"?220:32))+"px;min-height:"+(n+76)+"px":""}">
      <div class="ring"></div><div class="floor"></div>
      <canvas class="actor" aria-label="${b.name}" width="${b.n}" height="${b.n}" style="${style}"></canvas>${label}</article>`;
  };

  stage.innerHTML=list.map(card).join("")+(mode==="study"?
    `<aside data-id="${a.id}">${portrait(a)}<small>${a.domain.toUpperCase()} &nbsp; / &nbsp; RANK ${a.rank}</small>
    <h2>${a.name}</h2><p>the ${a.title}</p><b>${a.attack}</b></aside>`:"");
  for(const img of document.querySelectorAll('[data-id="nihlyx"] img'))img.src=mature.checked?face.src:covered;
  if($("#player"))hero($("#player"),{skin:0,dye:1,outfit:0,hair:0},0,true);
  actors=list.map(b=>[stage.querySelector('[data-id="'+b.id+'"] .actor').getContext("2d"),b]);
  draw();
}
function draw(){
  for(const [c,b] of actors){
    const t=quiet.checked?0:time;
    if(!b.paint){render(c,b,t,shadow.checked,quiet.checked,mature.checked);continue}
    c.clearRect(0,0,b.n,b.n);c.save();if(shadow.checked)c.filter="brightness(0)";
    c.drawImage(b.paint(t),0,Math.round(3*Math.sin(t*Math.PI*2/3)));c.restore();
  }
  $("#play").textContent=paused?"Play":"Pause";
  $("#play").disabled=$("#restart").disabled=quiet.checked;
}
function frame(now){
  if(now-last>=60){
    if(!paused&&!quiet.checked){
      time=(time+Math.min(100,now-last)/1000)%6;
      draw();
    }
    last=now;
  }
  requestAnimationFrame(frame);
}
for(const btn of document.querySelectorAll("[data-view]"))btn.onclick=()=>{mode=btn.dataset.view;show()};
for(const input of [quiet,mature,shadow,scale])input.onchange=show;
$("#play").onclick=()=>{paused=!paused;draw()};
$("#restart").onclick=()=>{time=0;paused=false;draw()};
document.addEventListener("keydown",e=>{
  if(e.target===scale||!["ArrowRight","ArrowLeft"].includes(e.key))return;
  e.preventDefault();
  index=(index+(e.key==="ArrowRight"?1:-1)+roster.length)%roster.length;
  if(mode==="sheet")mode="study";
  show();
});
show();
requestAnimationFrame(frame);
