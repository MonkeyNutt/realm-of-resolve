import * as W from "./weekly.mjs";
import {stats,rarity,extras} from "./rules.js";

export function weeklyUI({btn,bar,icon,select,esc,render,save,toast,fx,confirmBox,now,finishDaily}){
  let dailyMatch,i,page="",draft,expected,weekStart,entryId,automatic;
  const $=s=>document.querySelector(s);
  const clock=end=>{
    const m=Math.max(0,Math.ceil((end-now())/60000));
    return Math.floor(m/1440)+"d "+Math.floor(m/60)%24+"h "+m%60+"m";
  };
  const price=a=>a.xp+" stat XP · "+a.gold+" gold · "+a.chest+" Chest";
  const loot=a=>rarity[a.tier]+" "+esc(a.name);
  const field=(id,label,value="",numeric=false)=>`<label>${label}<input id="${id}" value="${esc(value)}" ${numeric?'type="number" inputmode="decimal" step="any"':'maxlength="64"'}></label>`;
  const pick=(id,label,items,n)=>`<label>${label}${select(id,items,n)}</label>`;
  const fallback=()=>({name:"",description:"",stat:0,activity:"",kind:1,target:3,start:0,unit:"sessions",renew:false,checks:0});
  function tabs(g,weekly,count){
    return `<div class="trialTabs">${btn("tabDaily","Daily Quests · "+count+"/5",weekly?"":"active")}
      ${btn("tabWeekly","Weekly Trials · "+(g.weekly?.slots.filter(q=>q?.completed).length||0)+"/3",weekly?"active":"")}</div>`;
  }
  function reset(){page="";draft=null}
  function back(){
    if(!page)return false;
    reset();render();return true;
  }
  function timer(w){
    return `<small>Resets Monday at 3 AM · <span data-week-end="${w.end}">${clock(w.end)}</span> left<br>${esc(w.zone.replaceAll("_"," "))}</small>`;
  }
  function tick(){
    const el=$("[data-week-end]");
    if(el)el.textContent=clock(+el.dataset.weekEnd);
    if($("#trialPreview"))preview();
  }
  function objective(q){
    if(q.kind===2)return q.checks?Math.min(q.checks,q.value)+" / "+q.checks+" steps · "+(q.completed?"complete":"final confirmation required"):"Confirm once";
    return (q.kind===3?q.start+" → ":"")+q.value+" / "+q.target+" "+esc(q.unit);
  }
  function card(q,index){
    if(!q)return `<button class="emptyTrial" data-a="trialNew ${index}"><b>+ Choose a trial</b><small>Slot ${index+1} · Optional</small></button>`;
    return `<section class="card trial ${q.completed?"won":""}">
      <div class="bar"><b>${icon(q.stat+3)} ${esc(q.name)}</b><small>${stats[q.stat]} · ${W.difficulty[q.diff]}</small></div>
      <div>${esc(q.activity)} · ${q.completed?"Completed":objective(q)}</div>
      ${bar(W.fraction(q),1,q.completed?"#56c19c":"#a4c8ff")}
      <small>${price(q.award)}</small>
      ${q.completed?`<em>${loot(q.loot)} · In Bag</em><small>Locked until Monday</small>`:
      `<div class="row">${btn("trialLog "+index,"Log progress","good")}${btn("trialEdit "+index,"Edit")}</div>`}
      <details><summary>Details${q.renew?" · Renews Monday":""}</summary>
        ${q.description?"<p>"+esc(q.description)+"</p>":""}
        <small>${W.kinds[q.kind]} · ${objective(q)}</small>
        <div class="row">${btn("trialRenew "+index,"Auto-renew · "+(q.renew?"On":"Off"))}
        ${q.completed?"":btn("trialDrop "+index,"Abandon")}</div></details></section>`;
  }
  function view(g){
    const w=g.weekly||W.week(g),q=w.slots[i];
    const time=timer({...w,zone:g.zone});
    if(page==="choose")return `<h3>Choose a Weekly Trial</h3>${time}
      ${btn("trialCustom","Create a custom trial","primary")}<h3>Quest templates</h3>
      ${W.templates.map((t,n)=>`<button class="trialTemplate" data-a="trialTemplate ${n}"><b>${icon(t.stat+3)} ${stats[t.stat]} · ${t.name}</b><small>${t.description}</small></button>`).join("")}`;
    if(page==="edit"){
      const d=draft,unit=W.units.includes(d.unit)?d.unit:"custom";
      const locked=q&&now()>=q.accepted+86400000;
      return `<h3>${q?"Edit":"Accept"} Weekly Trial</h3>${time}
        ${field("trialName","Quest name",d.name)}
        ${field("trialDescription","Description (optional)",d.description)}
        ${q?"<b>"+stats[d.stat]+"</b>":pick("trialStat","Character stat",stats,d.stat)}
        ${field("trialActivity","Activity",d.activity)}
        <small>Leave blank to use the quest name. Use the same activity name and stat to share compatible progress. Matching daily completions count as one session.</small>
        ${pick("trialKind","Objective",W.kinds,d.kind)}
        <div id="trialFields" class="stack">
        <div id="trialStartRow">${field("trialStart","Starting value",d.start,true)}</div>
        <div id="trialTargetRow">${field("trialTarget","Target",d.target,true)}</div>
        <div id="trialUnitRow">${pick("trialUnit","Unit",W.units,W.units.indexOf(unit))}</div>
        <div id="trialCustomRow">${field("trialUnitName","Custom unit",unit==="custom"?d.unit:"")}</div>
        <div id="trialCheckRow">${pick("trialChecks","Optional steps before final confirmation",["None","1","2","3","4"],d.checks)}</div></div>
        ${pick("trialDifficulty","Difficulty",W.difficulty,d.diff??W.recommend(d))}
        <div class="card trial" id="trialPreview" aria-live="polite"></div>
        <small id="trialLock">${locked?"Difficulty locked":"Difficulty locks 24 hours after acceptance."}</small>
        <label class="line"><input type="checkbox" id="trialRepeat" ${d.renew?"checked":""}>Renew every Monday</label>
        ${btn("trialSave",q?"Save changes":"Accept trial","action")}`;
    }
    if(page==="log"&&q){
      const step=q.kind===2&&q.value<q.checks;
      dailyMatch=!step&&[...g.board,...extras(g)].find(d=>!g.done.includes(d.id)&&W.matchesDaily(q,d));
      return `<h3>${esc(q.name)}</h3>${time}<b>${esc(q.activity)}</b><small>${objective(q)}</small>
        ${q.kind===2?"":field("trialAmount",q.kind===3?"Current value ("+esc(q.unit)+")":"Add "+esc(q.unit),q.kind===1?1:"",true)}
        ${dailyMatch?`<label class="line"><input type="checkbox" id="alsoDaily">I also finished today’s ${esc(dailyMatch.name)} · ${esc(dailyMatch.target)}</label>`:""}
        ${btn("trialSubmit",step?"Finish step "+(q.value+1):q.kind===2?"Confirm accomplishment":"Record progress","action")}`;
    }
    return `<section class="trialBanner"><b>${w.bonus?"Weekly Trials conquered":"Complete all three"}</b>
      <span>${w.bonus?"Bonus · "+loot(w.bonus):"Bonus · Legendary Chest"}</span>${time}</section>
      ${w.slots.map(card).join("")}
      <small>Individual rewards open immediately. Legendary chests guarantee Epic gear and favor missing pieces. Unfinished trials expire without penalty.</small>
      ${btn("go inventory","Open Bag")}`;
  }
  function read(){
    const text=id=>$("#trial"+id).value.trim();
    const kind=+text("Kind"),checks=kind===2?+text("Checks"):0;
    const unit=W.units[+text("Unit")];
    return {name:text("Name"),description:text("Description"),activity:text("Activity")||text("Name"),
      stat:$("#trialStat")?+text("Stat"):draft.stat,kind,checks,
      unit:kind===1?"sessions":kind===2?"steps":unit==="custom"?text("UnitName"):unit,
      start:kind===3?$("#trialStart").valueAsNumber:0,target:kind===2?checks+1:$("#trialTarget").valueAsNumber,
      diff:+text("Difficulty"),renew:$("#trialRepeat").checked};
  }
  function preview(e){
    if(!$("#trialPreview"))return;
    const q=read(),s=$("#trialDifficulty");
    if(e?.target===s)automatic=false;
    const rec=W.recommend(q);
    if(automatic)s.value=rec;
    if(expected&&now()>=draft.accepted+86400000){
      s.value=draft.diff;s.disabled=true;
      $("#trialLock").textContent="Difficulty locked after 24 hours.";
    }
    $("#trialStartRow").hidden=q.kind!==3;
    $("#trialStart").disabled=!!expected&&draft.kind===3;
    $("#trialTargetRow").hidden=q.kind===2;
    $("#trialUnitRow").hidden=![0,3].includes(q.kind);
    $("#trialCustomRow").hidden=$("#trialUnitRow").hidden||W.units[+$("#trialUnit").value]!=="custom";
    $("#trialCheckRow").hidden=q.kind!==2;
    $("#trialPreview").innerHTML="<small>Suggested · "+W.difficulty[rec]+"</small><b>"+price(W.reward(+s.value))+"</b>";
  }
  function action(g,a,n){
    const w=g.weekly??=W.week(g);
    if(["trialNew","trialEdit","trialLog","trialRenew","trialDrop"].includes(a)){
      i=n;expected=w.slots[i]?.id??null;weekStart=w.start;
    }
    const q=w.slots[i];
    if(weekStart!==w.start||(q?.id??null)!==expected)return back();
    const commit=fn=>{
      if(g.weekly!==w||now()>=w.end||(w.slots[i]?.id??null)!==expected)return;
      const before=structuredClone(g);
      const completed=w.history.length;
      try{
        const prompt=fn();
        if(prompt)return confirmBox(prompt,"Your original deadline stays the same.",()=>commit(()=>fn(true)));
        save();
      }catch(error){
        Object.assign(g,before);if(!$(".trialTabs"))render();toast(error.message);return;
      }
      reset();render();
      if(w.history.length>completed){
        fx("chest");toast(w.bonus?"WEEKLY TRIALS CONQUERED · Bonus Legendary Chest opened":"Weekly Trial completed · Rewards added");
      }
    };
    switch(a){
      case "trialNew":page="choose";break;
      case "trialTemplate":case "trialCustom":case "trialEdit":
        draft=structuredClone(q||W.templates[n]||fallback());
        automatic=!q;page="edit";break;
      case "trialSave":{
        if(page!=="edit")return;
        draft={...draft,...read()};
        return commit(confirm=>W.configure(g,i,draft,now(),expected,confirm));
      }
      case "trialLog":page="log";entryId=crypto.randomUUID();break;
      case "trialSubmit":{
        if(page!=="log"||!q||q.completed)return;
        const amount=q.kind===2?1:$("#trialAmount").valueAsNumber;
        return commit(()=>{
          const changed=W.record(g,{id:entryId,trial:q.id,activity:W.key(q),amount,kind:q.kind,unit:q.unit},now());
          if(changed.length&&dailyMatch&&$("#alsoDaily")?.checked)finishDaily(g,dailyMatch.id);
          if(changed.length>1)toast(changed.length+" trials progressed");
        });
      }
      case "trialRenew":return commit(()=>{q.renew=!q.renew});
      case "trialDrop":if(!q.completed)return confirmBox("Abandon trial?","Progress will be lost. You can choose another trial.",()=>commit(()=>{w.slots[i]=null}));return;
    }
    render();preview();
  }
  return {tabs,view,action,reset,back,tick,preview};
}
