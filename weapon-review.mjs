import {samples,sprite} from "./weapon-samples.mjs";
import {training} from "./weapon-stage.mjs";
import {equipment} from "./items.mjs";
import {colors,rarity} from "./rules.js";

const $=s=>document.querySelector(s),dialog=$("dialog"),grid=$("#grid");
const tileList=[],visible=new Set();
const observer=new IntersectionObserver(entries=>{
 for(const e of entries)if(e.isIntersecting)visible.add(e.target);else visible.delete(e.target);
});
const canvas=(n=48)=>Object.assign(document.createElement("canvas"),{width:n,height:n});
let demo;
let index=0,started=null,paused=matchMedia("(prefers-reduced-motion: reduce)").matches,last=-1000;
function theme(el,i){
 el.style.setProperty("--rank",colors[samples[i][2]]);
 el.style.setProperty("--tint","#"+samples[i][3]);
}
for(const [i,[name,family,tier,,note,group]] of samples.entries()){
 const b=document.createElement("button");
 b.className="tile";theme(b,i);
 b.innerHTML='<i>'+String(i+1).padStart(2,"0")+'</i><canvas width="32" height="32"></canvas><b>'+name+'</b><span>'+rarity[tier]+' · '+(group||family)+'</span>';
 const art=b.querySelector("canvas");sprite(art,i);tileList.push(art);observer.observe(art);
 b.onclick=()=>inspect(i);grid.append(b);
}
const views=["Front","Left","Back","Right"].map(label=>{
 const el=document.createElement("div"),v=canvas(64);
 el.append(v,label);$("#views").append(el);return v;
});
$("#armor").insertAdjacentHTML("afterbegin",equipment({tier:2,slot:1}));
function inspect(i){
 index=(i+samples.length)%samples.length;
 const [name,family,tier,,note,group]=samples[index];
 started=null;$("#attack").disabled=false;
 theme(dialog,index);
 $("#number").textContent=(index+1)+" / 20";
 $("#kind").textContent=[rarity[tier],family,group].filter(Boolean).join(" · ");
 $("#name").textContent=name;$("#note").textContent=note;
 $(".bagRow b").textContent=name;$(".bagRow b").style.color=colors[tier];$(".bagRow span").textContent=family;
 $("#large").width=$("#large").height=tier>=3?64:32;
 sprite($("#mini"),index);
 demo=training($("#range"),index);
 if(!dialog.open)dialog.showModal();
 dialog.scrollTop=0;paint(paused?0:performance.now());
}
$("#next").onclick=()=>inspect(index+1);
$("#prev").onclick=()=>inspect(index-1);
$("#close").onclick=()=>dialog.close();
dialog.onkeydown=e=>{
 if(e.key==="ArrowRight")inspect(index+1);
 if(e.key==="ArrowLeft")inspect(index-1);
};
$("#attack").onclick=()=>{
 started=performance.now();$("#attack").disabled=true;
};
for(const bag of [false,true])$(bag?"#bag":"#sheet").onclick=()=>{
 grid.classList.toggle("bag",bag);
 $("#bag").setAttribute("aria-pressed",bag);$("#sheet").setAttribute("aria-pressed",!bag);
};
function motion(){
 $("#motion").textContent=paused?"Resume motion":"Pause motion";
 for(const [i,a] of tileList.entries())sprite(a,i);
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
 else if(!paused)for(const [i,a] of tileList.entries())if(visible.has(a)&&samples[i][2]>1)sprite(a,i,time);
}
dialog.onclose=()=>{started=null};
requestAnimationFrame(frame);
