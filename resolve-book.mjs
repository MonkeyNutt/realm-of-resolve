import {guardian,domains} from "./domains.mjs";
import {stats} from "./rules.js";
import {difficulty} from "./weekly.mjs";

const stages=[
  [0,"I kept a light burning for you. Take all the time you need."],
  [1,"Another candle caught while I was reading. I think it remembers you."],
  [3,"I stitched the banners this morning. Will you help me fill these shelves?"],
  [6,"I can see the colors in the glass again. Look where they fall on the floor."],
  [12,"All these little lights, and I still remember the first one you brought here."]
];

export function records(g){
  const days=new Set(Object.entries(g.dailyLog?.history||{}).filter(([,d])=>d?.completed>0).map(([day])=>day));
  if(g.day&&g.done?.length)days.add(g.day);
  const seen=new Set(),entries=[];
  for(const q of g.monthly?.history||[]){
    if(!Number.isFinite(q?.completed)||q.completed<=0||!Number.isFinite(new Date(q.completed).getTime()))continue;
    if(q.id&&seen.has(q.id))continue;
    if(q.id)seen.add(q.id);
    entries.push(q);
  }
  entries.sort((a,b)=>b.completed-a.completed);
  const stage=stages.findLastIndex(([count])=>entries.length>=count);
  return {daily:g.total??0,days:days.size,entries,stage,line:stages[stage][1]};
}
export function objective(q){
  const o=q.original||q;
  if(o.kind===2)return o.description||o.activity||o.name;
  const target=Number.isFinite(o.target)?[o.kind===3?o.start+" →":"",o.target,o.unit].filter(v=>v!==""&&v!=null).join(" "):"";
  return [o.activity||o.name,target].filter(Boolean).join(" · ");
}
export function readBook(root,g,data,still,fx,close){
  const dialog=document.createElement("dialog");
  dialog.id="resolveBook";
  dialog.setAttribute("aria-label","The Book of Resolve");
  dialog.innerHTML=`<div class="folio"><section class="leaf cover">
    <div class="seal" aria-hidden="true"></div><h2>Book of Resolve</h2><p>Every deed remembered.<br>Every effort preserved.</p>
    <div class="vine"></div></section><section class="leaf record" aria-live="polite"></section></div>
    <footer><button>Previous</button><span></span><button>Next</button><button>Close</button></footer>`;
  root.append(dialog);
  const [prev,next,exit]=dialog.querySelectorAll("button"),leaf=dialog.querySelector(".record");
  let index=0;
  function add(tag,value){
    const node=document.createElement(tag);node.textContent=value;leaf.append(node);
  }
  function turn(n){
    index=n;leaf.replaceChildren();leaf.scrollTop=0;
    const q=data.entries[n-1];
    if(!n)leaf.append(dialog.querySelector(".cover .seal").cloneNode());
    add("h3",n?"Monthly Endeavors":"The Book of Resolve");
    if(!n){
      for(const [label,value] of [["Daily Quests Completed",data.daily],["Active Days",data.days],["Monthly Endeavors Completed",data.entries.length]]){
        add("strong",Number(value).toLocaleString());add("div",label);
      }
    }else if(!q)add("p","Your first completed Monthly Endeavor will be written here.");
    else{
      add("small",new Date(q.completed).toLocaleDateString("en-US",{timeZone:g.zone,month:"long",day:"numeric",year:"numeric"}));
      add("h2",q.name||"Untitled endeavor");
      add("p",objective(q)||"Objective unavailable");
      add("div",[stats[q.stat],difficulty[q.diff]].filter(Boolean).join(" · "));
      const v=g.divine?.victories?.find(v=>v.request===q.sealed&&v.seal);
      if(v){
        const icon=document.createElement("img");
        icon.src="divine/"+guardian(v).id+"-portrait.png";icon.className="valSeal";icon.alt=v.seal;leaf.append(icon);
        add("strong",v.seal);
        add("small",v.guardian+" / "+domains[v.stat]+" / "+new Date(v.date).toLocaleDateString("en-US",{timeZone:g.zone})+(v.unassisted?" / Unshaken":""));
        if(v.masteryDate&&v.masteryDate!==v.date)add("small","Mastered on rematch / "+new Date(v.masteryDate).toLocaleDateString("en-US",{timeZone:g.zone}));
      }
      add("small",q.eligible===true?"Divine eligible at completion":q.eligible===false?"Ineligible at completion":"Eligibility unrecorded");
    }
    prev.disabled=n===0;next.disabled=n===Math.max(1,data.entries.length);
    dialog.querySelector("footer span").textContent=(n+1)+" / "+(Math.max(1,data.entries.length)+1);
  }
  function flip(dir){
    if(dir===1?next.disabled:prev.disabled)return;
    turn(index+dir);fx("tap");
    if(!still)leaf.animate([{transform:"perspective(650px) rotateY("+(-dir*65)+"deg)",filter:"brightness(.65)"},{transform:"none",filter:"brightness(1)"}],{duration:260});
  }
  prev.onclick=()=>flip(-1);next.onclick=()=>flip(1);exit.onclick=()=>dialog.close();
  dialog.onkeydown=e=>{
    e.stopPropagation();
    if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();flip(e.key==="ArrowLeft"?-1:1)}
  };
  dialog.onclose=()=>{dialog.remove();close()};
  turn(0);dialog.showModal();
}
