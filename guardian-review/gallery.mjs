import {roster,prepare,render,veil} from "./actors.mjs";
import {hero} from "../art.js";
const $=s=>document.querySelector(s);
const stage=$("#stage"),quiet=$("#quiet"),shadow=$("#shadow"),mature=$("#mature"),scale=$("select");
let index=0,mode=location.hash==="#compare"?"sheet":"study",time=0,last=0,paused=false,actors=[];
quiet.checked=matchMedia("(prefers-reduced-motion: reduce)").matches;
await Promise.all(roster.map(prepare));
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
  stage.style.setProperty("--space",(mode==="sheet"?256:a.n)*Number(scale.value)+32+"px");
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
  for(const [c,b] of actors)render(c,b,quiet.checked?0:time,shadow.checked,quiet.checked,mature.checked);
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
