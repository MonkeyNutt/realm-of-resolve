import {score,letter,prefs as sound} from "./audio.js";
import {expressions,poses,spirit} from "./elowen.mjs";
import {panorama} from "./first-light.mjs";

const lines=[
  "Oh...?",
  "Can you hear me?",
  "It has been a very long time since someone answered.",
  "This world was once filled with life. With ambition. With dreams.",
  "Then came The Pale Hunger.",
  "Little by little, the people stopped believing they could become something more.",
  "But you... you are different.",
  "You come from somewhere beyond this realm.",
  "And every step you take toward becoming stronger in your world gives strength to ours.",
  "Perhaps there is still time.",
  "Tell me, traveler... who are you?"
];
const emotions=[0,0,1,5,3,2,0,5,4,1,0];
const options=(items,selected)=>items.map(v=>`<option ${v===selected?"selected":""}>${v}</option>`).join("");
const button=(key,label)=>`<button type="button" data-aw="${key}">${label}</button>`;
function read(key){
  try{return JSON.parse(localStorage.getItem(key))}catch{return null}
}
function write(key,value){
  try{localStorage.setItem(key,JSON.stringify(value))}catch{/* Allow play without a draft. */}
}

// Only the unsigned, pre-creation opening uses a draft. A replay never writes it.
export function opening({replay=false,gallery=false,finish}){
  const key=(globalThis.demoSlot||"realm.guest")+".awakening.draft";
  const draft=replay||gallery?null:read(key);
  const prefs=read("realm.awakening.access")||{};
  let quiet=sound.still||matchMedia("(prefers-reduced-motion: reduce)").matches||!!prefs.quiet;
  let few=quiet||sound.low||!!prefs.few,speed=["Slow","Normal","Fast","Instant"].includes(prefs.speed)?prefs.speed:"Normal";
  const dialog=document.createElement("dialog");
  dialog.id="awakening";
  dialog.setAttribute("aria-label",gallery?"Elowen animation gallery":"The Awakening");
  dialog.innerHTML='<div class="aw-stage"><canvas class="sky" aria-hidden="true"></canvas><header></header><div class="title-aw">The Awakening</div><canvas class="guide" width="48" height="48" aria-label="Elowen"></canvas><section></section></div>';
  const q=s=>dialog.querySelector(s),sky=q(".sky"),guide=q(".guide"),header=q("header");
  let panel=q("section"),page="",i=0,shown=0,elapsed=0,last=0,typed=0,frame,face="Curious",pose="Hover";
  function exit(result){
    cancelAnimationFrame(frame);
    if(!replay&&!gallery&&result!=="cloud")try{localStorage.removeItem(key)}catch{}
    score();dialog.close();dialog.remove();finish(result);
  }
  function checkpoint(){
    if(!gallery&&!replay)write(key,{v:1,line:i});
  }
  function show(next){
    page=next;
    header.innerHTML='<nav>'+(replay||gallery?button("leave","Close"):button("cloud","Cloud saves")+button("skip","Skip tutorial"))+
      (page==="scene"?button("scene",replay?"End scene":"Skip scene"):"")+
      (page!=="access"?button("access","Options"):"")+'</nav>';
    const node=document.createElement(page==="scene"?"button":"section");
    panel.replaceWith(node);panel=node;
    panel.className="panel-aw";
    guide.style.display=next==="scene"?"block":"none";
    if(page==="scene"){
      panel.className="speak";panel.dataset.aw="next";
      panel.innerHTML='<canvas width="48" height="48" aria-hidden="true"></canvas><span><span class="nameplate">Elowen</span><span class="words" aria-hidden="true"></span><span class="prompt"></span></span>';
      panel.setAttribute("aria-label","Elowen. "+lines[i]+" Continue");
      checkpoint();update();
    }else if(page==="access"){
      panel.innerHTML=`<h2>Reading & motion</h2>
        <label>Text speed<select id="pace">${options(["Slow","Normal","Fast","Instant"],speed)}</select></label>
        <label>Reduced motion<input type="checkbox" id="still" ${quiet?"checked":""}></label>
        <label>Mute dialogue sounds<input type="checkbox" id="muteText" ${sound.muteText?"checked":""}></label>
        <label>Fewer particles<input type="checkbox" id="few" ${few?"checked":""}></label>
        ${button("return","Done")}`;
    }else if(page==="gallery"){
      panel.innerHTML=`<h2>Elowen · Studio</h2><div class="samples"><canvas width="48" height="48"></canvas><canvas width="48" height="48"></canvas></div>
        <label>Expression<select id="face">${options(expressions,face)}</select></label>
        <label>Motion<select id="pose">${options(poses,pose)}</select></label>`;
    }else{
      panel.innerHTML='<h2>The Awakening</h2><p>Continue Elowen’s introduction?</p>'+button("resume","Resume")+button("restart","Restart");
    }
    if(dialog.open)(page==="scene"?panel:panel.querySelector("button,select")).focus({preventScroll:true});
  }
  function update(){
    const text=lines[i];
    if(speed==="Instant")shown=text.length;
    const words=q(".words"),part=text.slice(0,shown);
    if(shown<text.length&&words.textContent!==part)letter();
    if(words.textContent!==part)words.textContent=part;
    const hint=shown<text.length?"Reveal ▸":i<lines.length-1?"Next ▸":replay?"Return ▸":"Create hero ▸";
    if(q(".prompt").textContent!==hint)q(".prompt").textContent=hint;
  }
  let previous="scene";
  function act(a){
    if(a==="access"){previous=page;show("access")}
    if(a==="return")show(previous);
    if(a==="leave"||a==="cloud"||a==="skip"||a==="scene")return exit(a);
    if(a==="restart"){i=0;elapsed=shown=typed=0;show("scene")}
    if(a==="resume"){i=draft.line;show("scene")}
    if(a==="next"&&page==="scene"){
      if(shown<lines[i].length){shown=lines[i].length;update();return}
      if(i===lines.length-1)return exit("watched");
      i++;shown=typed=0;show("scene");
    }
  }
  dialog.onchange=()=>{
    if(page==="gallery"){face=q("#face").value;pose=q("#pose").value}
    if(page==="access"){
      sound.muteText=q("#muteText").checked;
      write("sound",sound);
      quiet=q("#still").checked;few=q("#few").checked;speed=q("#pace").value;
      write("realm.awakening.access",{quiet,few,speed});
    }
  };
  dialog.onclick=e=>act(e.target.closest("[data-aw]")?.dataset.aw);
  dialog.onkeydown=e=>{
    e.stopPropagation();
    if(e.key==="Escape"){
      e.preventDefault();
      if(!e.repeat)act(page==="access"?"return":replay||gallery?"leave":"skip");
    }else if(["Enter"," "].includes(e.key)&&e.target===panel&&page==="scene"){
      e.preventDefault();if(!e.repeat)act("next");
    }
  };
  dialog.oncancel=e=>{e.preventDefault();act(page==="access"?"return":gallery||replay?"leave":"skip")};
  function draw(now){
    frame=requestAnimationFrame(draw);
    if(now-last<40)return;
    const dt=Math.min(100,now-last);last=now;
    if(page!=="access")elapsed+=dt;
    const t=elapsed/1000;
    const time=page==="scene"?t:t+5;
    const title=q(".title-aw");
    title.hidden=quiet||page!=="scene"||i>0||t>3;
    title.style.opacity=Math.min(1,t*3,Math.max(0,3-t));
    panorama(sky,time,i,quiet,few);
    sky.style.filter=i>=3&&i<9?"saturate(.22)":"none";
    if(page==="gallery"){
      spirit(q(".samples canvas"),t,face,pose,quiet,few);
      spirit(q(".samples canvas:last-child"),t,face,pose,quiet,few,true);
    }else{
      const mood=expressions[emotions[i]];
      guide.style.opacity=quiet||i?1:Math.min(1,Math.max(0,t-.6));
      spirit(guide,t,mood,i===9?"Castle":i===5?"Worry":"Hover",quiet,few);
      if(page==="scene"){
        typed+=dt;
        const ms={Slow:72,Normal:36,Fast:16,Instant:1}[speed];
        shown=Math.max(shown,Math.floor(typed/ms));update();
        spirit(q(".speak canvas"),t,mood,shown<lines[i].length?"Talk":"Hover",quiet,few,true);
      }
    }
  }
  document.body.append(dialog);
  dialog.showModal();if(!gallery)score("awakening","elowen");
  try{
    show(gallery?"gallery":Number.isInteger(draft?.line)&&draft.line>=0&&draft.line<lines.length?"resume":"scene");
    draw(performance.now());
  }catch(error){score();dialog.close();dialog.remove();cancelAnimationFrame(frame);throw error}
}
