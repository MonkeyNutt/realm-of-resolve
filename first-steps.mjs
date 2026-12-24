import {score,prefs as sound} from "./audio.js";
import * as R from "./rules.js";
import {spirit} from "./elowen.mjs";

// Labels describe player interests. Stat IDs come from the existing quest library.
const interests=[
  ["Physical fitness",0,"Try a strength exercise","5 comfortable repetitions"],
  ["Mental development",3,"Read something new","5 pages"],
  ["Productivity",4,"Finish a small task","10 focused minutes"],
  ["Healthy habits",1,"Take a stretch break","5 minutes"],
  ["Career and work",3,"Learn a work skill","1 new technique"],
  ["Personal discipline",4,"Plan tomorrow","Write 3 priorities"],
  ["A little of everything",6,"Check in with a friend","1 conversation"]
];
const replies=["Of course.","I'm trying.","I suppose we'll find out."];
const responses=["Then let’s start small.","Trying counts. Take one small step with me.","A little experiment, then."];
const stages=["firstSteps","board","goals","custom","editor","practice","results","honor","departure"];
const targetFor={board:'[data-a="go board"]',custom:'[data-a="new"]'};
function example(stat){
  const hero=R.fresh();
  R.rollover(hero);
  hero.gold=0;
  hero.stats[stat].x=90;
  hero.board=[{id:0,stat,diff:0}];
  const {x}=R.reward(hero,0);
  R.claim(hero,0,hero.day);
  return {xp:x,gold:hero.gold,level:hero.stats[stat].lv};
}

export function firstSteps({g,mode,go,startShrine,save,questFields,esc,checkDate}){
  const replay=mode==="replay",manage=mode==="goals";
  const state=structuredClone(g.awakening||{version:1,status:"bypassed"});
  let goals=[...new Set((state.goals||[]).filter(id=>Number.isInteger(id)&&interests[id]))].slice(0,3);
  let step="",draft,focusGoal=goals.includes(state.focusGoal)?state.focusGoal:goals.at(-1)??0,returnTo="",frame,last=0,closed=false;
  let stat=state.practiceStat??interests[focusGoal][1];
  if(!R.stats[stat])stat=0;
  const dialog=document.createElement("dialog");
  dialog.id="steps";
  dialog.setAttribute("aria-label","The Awakening · First Steps");
  let prefs={};
  try{prefs=JSON.parse(localStorage.getItem("realm.awakening.access"))||{}}catch{}
  const quiet=sound.still||!!prefs.quiet||matchMedia("(prefers-reduced-motion: reduce)").matches;
  if(quiet)dialog.classList.add("quiet");
  const q=s=>dialog.querySelector(s);
  const btn=(action,label,cls="")=>`<button type="button" data-step="${action}" class="${cls}">${label}</button>`;
  const main=(a,label)=>btn(a,label,"forward");
  const chosen=()=>interests[focusGoal];
  const known=()=>Number.isInteger(state.questId)&&!replay;
  function store(changes){
    if(!replay){
      const previous=g.awakening;
      g.awakening=structuredClone({...state,...changes});
      try{save()}catch(error){g.awakening=previous;throw error}
    }
    Object.assign(state,changes);
  }
  function leave(){
    if(closed)return;
    closed=true;cancelAnimationFrame(frame);
    window.removeEventListener("conflict",leave);
    score();dialog.close();dialog.remove();
    if(!manage)go("hub");
  }
  function advance(next,changes={}){
    if(!stages.includes(next))throw Error("Unknown First Steps checkpoint");
    store({status:"active",checkpoint:next,...changes});
    show(next);
  }
  function suggestion(){
    const [label,id,name,target]=chosen();
    return `<div class="sample"><b>${label} · ${R.stats[id]}</b><br>${name} · ${target}<br><small>${R.benefits[id]}</small></div>`;
  }
  function choices(){
    return `<p>Choose up to three. You can change these in Settings.</p><div class="interests">${interests.map(([label],id)=>`<button type="button" data-step="pick ${id}" aria-pressed="${goals.includes(id)}">${label}</button>`).join("")}</div>
      <div id="goalHint" role="status"></div><div id="suggest"></div>
      ${main("confirmGoals",manage?"Save goals":"Continue")}`;
  }
  function refreshGoals(){
    q("#goalHint").textContent=goals.length+" of 3 selected";
    for(const b of dialog.querySelectorAll(".interests button")){
      const on=goals.includes(+b.dataset.step.split(" ")[1]);
      b.setAttribute("aria-pressed",String(on));
      b.disabled=!on&&goals.length===3;
    }
    q("#suggest").innerHTML=goals.length?suggestion()+(goals.length>1&&!manage?btn("another","Try another selected goal"):""):"";
    q('[data-step="confirmGoals"]').disabled=!goals.length&&!manage;
  }
  function content(){
    switch(step){
      case "resume":return ["Welcome back","Shall we pick up where we left off?",main("continue","Resume")+btn("restart","Restart First Steps")+btn("skip","Skip tutorial")];
      case "pause":return ["Take a breather","Your last checkpoint will be here when you return.",main("return","Continue")+btn("later","Exit to hub")+btn("restart","Restart First Steps")+btn("skip","Skip tutorial")];
      case "firstSteps":return ["Riverside Valley","Do you believe a person can change?",replies.map((r,i)=>btn("reply "+i,r)).join("")+btn("reply","Continue without answering")];
      case "board":return ["Find the Quest Board",(responses[state.answer]||"Let’s start small.")+" Open the glowing sign to see how your real activities help your hero.",main("board","Open Quest Board")];
      case "goals":return ["What would you like to improve?","",choices()];
      case "custom":return ["Make it your own","The board holds daily quests. Choose + Custom quest to make one that fits your goal.",main("custom","Open custom quest")+btn("postpone","Maybe later")];
      case "editor":return ["Your first quest",replay?"Practice only. This quest will not be saved.":"Start with this idea or write your own. This is a one-time quest for today.",questFields(draft)+main("review","Review quest")+btn("postpone","Maybe later")];
      case "review":return [replay?"Practice quest":"Add to today’s board?",replay?"This demonstration changes nothing.":"This adds a real quest. Complete it only after doing the activity in real life.",
        `<div class="sample"><b>${esc(draft.name)}</b><br>${esc(draft.target)}<br>${R.stats[draft.stat]} · ${R.difficulty[draft.diff]} · Today</div>`+main("saveQuest",replay?"Simulate adding quest":"Add real quest")+btn("edit","Edit")+btn("postpone","Maybe later")];
      case "practice":return ["Practice · simulated rewards",(known()?"Your quest was saved separately. ":"")+"Try this example with a training hero. Your own stats, gold and quests stay unchanged.",
        `<div class="sample"><b>Light the practice lantern</b><br>Easy · ${R.stats[stat]} · Lv. 1<br>90 / 100 XP · 0 gold<div class="meter"><i style="width:90%;background:#69ddd6"></i></div></div>`+main("complete","Complete practice quest")];
      case "results":{
        const r=example(stat);
        return ["Practice · simulated rewards","XP raises the stat linked to a quest. Here’s what changed for the training hero.",
          `<div class="sample"><em>+${r.xp} XP · +${r.gold} gold</em><br><b>${R.stats[stat]} · Lv. 1 → ${r.level}</b><br>${R.benefits[stat]}<div class="meter"><i class="gain"></i></div></div>
          <details><summary>Stats & class benefits</summary>${R.stats.map((s,i)=>`<p><b>${s}</b> · ${R.benefits[i]}</p>`).join("")}<hr>${R.classes.map(([name,perk])=>`<p><b>${name}</b> · ${perk}</p>`).join("")}</details>`+main("honor","Continue")];
      }
      case "honor":return ["A word from Elowen","The realm will believe whatever you tell it, traveler. But the strength you carry beyond this place must be earned.",main("departure","I understand")];
      case "departure":return ["The road ahead","Beyond the valley lies The First Light. Until then, explore at your own pace.",
        `<details><summary>Where can I go?</summary><p>Visit Ever-Eve for shops and Guild contracts. In the Companion Sanctuary you can incubate rare eggs found at dungeon bosses or in hidden walls. Divine eggs come from real-life achievements.</p></details>
        <details><summary>How can I protect my hero?</summary><p>Guests save only in this browser. In Settings → Save & sync, create a cloud save and bring your guest hero into it. Keep the private sync key in a password manager. It is needed on a new device and cannot be reset. Never share it.</p></details>`+(replay?main("finish","Finish replay"):main("enter","Enter The First Light")+btn("finish","Explore later"))];
      default:return ["Let’s try again","This lesson could not continue.",main("continue","Retry")+btn("restart","Restart First Steps")+(manage||replay?"":btn("skip","Skip tutorial"))+btn("later","Exit to hub")];
    }
  }
  function show(next){
    step=next;
    if(step==="board")go("hub");
    if(step==="custom")go("board",true);
    if(step==="editor"&&!draft){
      const [,id,name,target]=chosen();
      draft={name,target,stat:id,diff:0};
    }
    const [title,words,body]=content();
    const index=Math.max(0,stages.indexOf(step==="review"?"editor":step==="pause"||step==="resume"?state.checkpoint:step));
    dialog.innerHTML=`<section class="lesson">
      <header><strong>${manage?"Settings":replay?"Practice replay":"First Steps"}</strong>
      ${manage?"":`<span class="stars" aria-label="Step ${index+1} of ${stages.length}">${stages.map((_,n)=>`<i class="${index>=n?"lit":""}"></i>`).join("")}</span>`}
      ${btn("pause",manage||replay||step==="pause"||step==="resume"?"Exit":"Pause")}</header>
      <div class="intro"><canvas width="48" height="48" aria-label="Elowen"></canvas><div><em>Elowen</em><h2>${title}</h2></div></div>
      ${words?`<p>${words}</p>`:""}${body}
    </section>`;
    if(step==="goals")refreshGoals();
    const selector=targetFor[step];
    if(selector){
      const target=document.querySelector(selector);
      if(!target)throw Error("Missing guided target");
      target.scrollIntoView({block:"center",behavior:"instant"});
      dialog.insertAdjacentHTML("beforeend",`<button data-step="${step}" class="beacon" aria-label="${title}"><canvas class="pointer" width="48" height="48" aria-hidden="true"></canvas></button>`);
    }
    q(".lesson").scrollTop=0;
    (q(".beacon")||q(".lesson > button:not(:disabled)")||q("button")).focus({preventScroll:true});
    anchor();
  }
  function anchor(){
    const selector=targetFor[step],spot=q(".beacon");
    if(!selector||!spot)return;
    const target=document.querySelector(selector);
    if(!target)return;
    const b=target.getBoundingClientRect(),card=q(".lesson");
    const sign=target.querySelector(".sign")?.getBoundingClientRect();
    if(sign)b.height=Math.max(b.height,sign.bottom-b.top);
    const below=b.bottom<innerHeight-b.top;
    const space=(below?innerHeight-b.bottom:b.top)-26;
    if(space<132){spot.hidden=true;card.removeAttribute("style");return}
    spot.hidden=false;
    Object.assign(spot.style,{top:b.top+"px",left:b.left+"px",width:b.width+"px",height:b.height+"px"});
    const pointer=q(".pointer");
    pointer.hidden=innerWidth-b.right<60;
    card.style.maxHeight=space+"px";
    card.style.alignSelf=below?"end":"start";
  }
  function click(action){
    const [key,value]=action.split(" ");
    switch(key){
      case "pause":
        if(manage||replay||["pause","resume","error"].includes(step))return leave();
        if(step==="editor")capture();
        returnTo=step;return show("pause");
      case "return":return show(returnTo);
      case "later":return leave();
      case "skip":store({status:"skipped"});return leave();
      case "continue":return show(stages.includes(state.checkpoint)?state.checkpoint:"firstSteps");
      case "restart":draft=null;return advance("firstSteps");
      case "reply":return advance("board",{answer:value==null?null:+value});
      case "board":return advance("goals");
      case "pick":{
        const id=+value;
        if(goals.includes(id))goals=goals.filter(n=>n!==id);
        else if(goals.length<3)goals.push(id);
        focusGoal=goals.at(-1)??0;refreshGoals();return;
      }
      case "another":
        focusGoal=goals[(goals.indexOf(focusGoal)+1)%goals.length];
        refreshGoals();q('[data-step="another"]').focus();return;
      case "confirmGoals":
        if(manage){store({goals,focusGoal});leave();return}
        stat=chosen()[1];
        draft=null;
        return advance(known()?"practice":"custom",{goals,focusGoal,practiceStat:stat});
      case "custom":return advance("editor");
      case "review":
        capture();
        if(!draft.name){q("#activity").focus();q("#activity").setCustomValidity("Give this quest a name.");q("#activity").reportValidity();return}
        return show("review");
      case "edit":return show("editor");
      case "saveQuest":{
        if(step!=="review"||known())return;
        stat=draft.stat;
        if(replay)return advance("practice");
        if(checkDate())return show("review");
        const id=g.templates.length,boardLength=g.board.length;
        g.templates.push({...draft,id,days:"",once:g.day,custom:true,on:true});
        R.fill(g);
        // Persist the template and its checkpoint in the same character write.
        try{advance("practice",{questId:id,practiceStat:stat})}
        catch(error){
          if(state.questId!==id){g.templates.length=id;g.board.length=boardLength}
          throw error;
        }
        go("board",true);
        return;
      }
      case "postpone":return advance("practice");
      case "complete":return advance("results");
      case "honor":return advance("honor");
      case "departure":return advance("departure");
      case "enter":
        store({checkpoint:"firstLight",status:"active"});leave();return startShrine();
      case "finish":
        store({checkpoint:"firstLight",status:"active"});return leave();
    }
  }
  function capture(){
    draft={name:q("#activity").value.trim(),target:q("#target").value.trim(),stat:+q("#stat").value,diff:+q("#diff").value};
  }
  function act(action){
    try{click(action)}catch(error){console.error(error);show("error")}
  }
  dialog.onclick=e=>{
    const action=e.target.closest("[data-step]")?.dataset.step;
    if(action)act(action);
  };
  dialog.oninput=e=>e.target.setCustomValidity("");
  dialog.onkeydown=e=>{
    e.stopPropagation();
    if(e.repeat&&["Enter"," "].includes(e.key)&&e.target.tagName==="BUTTON")e.preventDefault();
  };
  dialog.oncancel=e=>{e.preventDefault();act(step==="pause"?"return":"pause")};
  function draw(t){
    if(closed)return;
    frame=requestAnimationFrame(draw);
    if(t-last<55)return;
    last=t;anchor();
    if(q(".pointer")&&!q(".pointer").hidden)spirit(q(".pointer"),t,"Happy","Point",quiet,quiet||prefs.few);
    spirit(q("canvas"),t,step==="results"?"Excited":step==="honor"?"Serious":"Curious",
      targetFor[step]?"Point":step==="results"?"Celebrate":"Hover",quiet,quiet||prefs.few,true);
  }
  document.body.append(dialog);
  dialog.showModal();if(!manage)score("awakening","transition");
  window.addEventListener("conflict",leave);
  try{
    if(mode==="start"&&state.status!=="active")store({status:"active",checkpoint:"firstSteps"});
    show(manage?"goals":mode==="resume"?"resume":"firstSteps");
    draw(performance.now());
  }catch(error){leave();throw error}
}
