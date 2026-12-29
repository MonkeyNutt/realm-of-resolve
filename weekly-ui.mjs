import * as M from "./monthly.mjs";
import * as Activity from "./activity.mjs";
import * as W from "./weekly.mjs";
import {stats,rarity,extras} from "./rules.js";

export function weeklyUI({showReceipt,btn,bar,icon,select,esc,render,save,toast,fx,confirmBox,now,finishDaily},monthly=false){
  const goals=monthly?M:W;
  let dailyMatch,i,page="",draft,expected,weekStart,entryId,automatic;
  const $=s=>document.querySelector(s);
  const clock=end=>{
    const m=Math.max(0,Math.ceil((end-now())/60000));
    return Math.floor(m/1440)+"d "+Math.floor(m/60)%24+"h "+m%60+"m";
  };
  const price=a=>a.xp+" stat XP · "+a.gold+" gold"+(a.chest?" · "+a.chest+" Chest":"");
  const loot=a=>rarity[a.tier]+" "+esc(a.name);
  const field=(id,label,value="",numeric=false)=>`<label>${label}<input id="${id}" value="${esc(value)}" ${numeric?'type="number" inputmode="decimal" step="any"':'maxlength="64"'}></label>`;
  const pick=(id,label,items,n)=>`<label>${label}${select(id,items,n)}</label>`;
  const fallback=()=>({name:"",description:"",stat:0,activity:"",kind:1,target:3,start:0,unit:"sessions",renew:false,checks:0});
  function tabs(g,weekly,count,month){
    return `<div class="trialTabs">${btn("tabDaily","Daily<br>"+count+"/5",weekly||month?"":"active")}
      ${btn("tabWeekly","Weekly<br>"+(g.weekly?.slots.filter(q=>q?.completed).length||0)+"/3",weekly?"active":"")}
      ${btn("tabMonthly","Monthly<br>"+(g.monthly?.slots.filter(q=>q?.completed).length||0)+"/2",month?"active":"")}</div>`;
  }
  function reset(){page="";draft=null}
  function back(){
    if(!page)return false;
    reset();render();return true;
  }
  function timer(w){
    return `<small>Resets Monday at 3 AM · <span data-week-end="${w.end}">${clock(w.end)}</span> left<br>${esc(w.zone.replaceAll("_"," "))}</small>`;
  }
  function tick(g){
    const panel=$(".blessing[data-period]");
    if(panel&&panel.dataset.period!==M.blessing(g,now()).period)return render();
    for(const el of document.querySelectorAll("[data-week-end]"))el.textContent=clock(+el.dataset.weekEnd);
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
  const countdown=end=>`<span data-week-end="${end}">${clock(end)}</span>`;
  function monthlyBoard(g,w){
    const b=M.blessing(g,now());
    function slot(q,index){
      if(!q&&w.cooldowns[index]>now())return `<div class="emptyTrial">Slot ${index+1} · Cooling down<small>Available in ${countdown(w.cooldowns[index])}</small></div>`;
      if(!q)return `<button class="emptyTrial" data-a="trialNew ${index}"><b>+ Choose an endeavor</b><small>Slot ${index+1} · Optional · 30 days</small></button>`;
      const mask=w.windows[index].mask;
      const prizes=[(q.extraXp??q.award.xp/10)+" XP","Chest",(q.extraGold??q.award.gold/10)+" gold","Final"];
      return `<section class="card trial ${q.completed?"won":q.overdue?"late":""}">
        <b>${icon(q.stat+3)} ${esc(q.name)}</b>
        <small>${esc(q.activity)} · ${stats[q.stat]} · ${W.difficulty[q.diff]} · ${objective(q)}</small>
        <strong>${q.completed?"Completed · Locked for "+countdown(q.deadline):q.overdue?"Overdue day "+q.overdue+" · "+M.percent(q)+"% left · Divine eligibility lost":countdown(q.deadline)+" left"}</strong>
        ${q.overdue?"<small>There’s still time to see it through. Each late day costs 5% of the final reward, down to 25%.</small>":""}
        <div class="goalTrack">${bar(W.fraction(q),1,q.completed?"#56c19c":q.overdue?"#cf797d":"#edbd60")}
        <div class="goalMarks">${prizes.map((p,n)=>`<span class="${(n===3?q.completed:mask&(1<<n))?"paid":""}">${25*(n+1)}%<br>${p}</span>`).join("")}</div></div>
        <small>${q.completed?"Received":"Finish"} · ${price(M.payout(q))}</small>
        ${q.loot?"<small>Normal Chest · "+loot(q.loot)+" · In Bag</small>":""}
        ${mask&~q.claims?"<small>Marked checkpoints already paid in this slot.</small>":""}
        ${q.completed?"":`<div class="row">${btn("trialLog "+index,"Log progress","good")}${btn("trialEdit "+index,"Edit")}</div>`}
        <details><summary>Details · Auto-renew ${q.renew?"on":"off"}</summary>
        <p>${esc(q.description||q.activity)}</p><small>Due ${new Date(q.deadline).toLocaleString(undefined,{timeZone:g.zone})} · ${esc(g.zone)}</small>
        <div class="row">${btn("trialRenew "+index,q.renew?"Disable renewal":"Enable renewal")}${q.completed?"":btn("trialDrop "+index,"Abandon")}</div></details></section>`;
    }
    return `<div class="endeavors stack"><b>Monthly Endeavors</b><small>Choose two different stats. Green checkpoints are already paid.</small>
      ${w.slots.map(slot).join("")}
      <section class="trialBanner blessing" data-period="${b.period}"><b>Divine Blessing · ${b.available?"1 available":"Used"}</b>
      <small>Complete an endeavor within 30 days to qualify for a future Divine Guardian encounter.</small>
      ${b.eligible.map(q=>"<span>Eligible · "+esc(q.name)+" · "+stats[q.stat]+"</span>").join("")||"<small>No eligible accomplishments yet.</small>"}
      <small>One per calendar month. Unused blessings expire. Resets ${b.reset}. Visit the Divine Sanctum through The Chronicle. Favor held · ${b.favor}.</small></section>
      ${btn("go inventory","Open Bag")}</div>`;
  }
  function view(g){
    const w=monthly?M.state(g):g.weekly||W.week(g),q=w.slots[i];
    const time=monthly?"<small>"+(q?(q.overdue?"Overdue · "+M.percent(q)+"% completion rewards":countdown(q.deadline)+" left"):"30 days from acceptance"+(w.windows[i]?.end>now()&&w.windows[i].mask?" · Previously paid checkpoints will not repeat":""))+"</small>":timer({...w,zone:g.zone});
    if(page==="choose")return `<h3>Choose ${monthly?"a Monthly Endeavor":"a Weekly Trial"}</h3>${time}
      ${btn("trialCustom","Create a custom goal","primary")}<h3>Quest templates</h3>
      ${goals.templates.map((t,n)=>monthly&&w.slots[1-i]?.stat===t.stat?"":`<button class="trialTemplate" data-a="trialTemplate ${n}"><b>${icon(t.stat+3)} ${stats[t.stat]} · ${t.name}</b><small>${t.description}</small></button>`).join("")}`;
    if(page==="edit"){
      const d=draft,unit=W.units.includes(d.unit)?d.unit:"custom";
      const locked=q&&now()>=q.accepted+86400000;
      return `<h3>${q?"Edit":"Accept"} ${monthly?"Monthly Endeavor":"Weekly Trial"}</h3>${time}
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
        ${pick("trialDifficulty","Difficulty",W.difficulty,d.diff??goals.recommend(d))}
        <div class="card trial" id="trialPreview" aria-live="polite"></div>
        <small id="trialLock">${locked?"Difficulty locked":"Difficulty locks 24 hours after acceptance."}</small>
        <label class="line"><input type="checkbox" id="trialRepeat" ${d.renew?"checked":""}>${monthly?"Renew after completion and the 30-day term":"Renew every Monday"}</label>
        ${btn("trialSave",q?"Save changes":monthly?"Accept endeavor":"Accept trial","action")}`;
    }
    if(page==="log"&&q){
      const step=q.kind===2&&q.value<q.checks;
      dailyMatch=!step&&[...g.board,...extras(g)].find(d=>!g.done.includes(d.id)&&W.matchesDaily(q,d));
      return `<h3>${esc(q.name)}</h3>${time}<b>${esc(q.activity)}</b><small>${objective(q)}</small>
        ${q.kind===2?"":field("trialAmount",q.kind===3?"Current value ("+esc(q.unit)+")":"Add "+esc(q.unit),q.kind===1?1:"",true)}
        ${Activity.fields(g,q,esc)}
        ${dailyMatch?`<label class="line"><input type="checkbox" id="alsoDaily">I also finished today’s ${esc(dailyMatch.name)} · ${esc(dailyMatch.target)}</label>`:""}
        ${btn("trialSubmit",step?"Finish step "+(q.value+1):q.kind===2?"Confirm accomplishment":"Record progress","action")}`;
    }
    if(monthly)return monthlyBoard(g,w);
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
    const rec=goals.recommend(q);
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
    $("#trialPreview").innerHTML="<small>Suggested · "+W.difficulty[rec]+"</small><b>"+price(goals.reward(+s.value))+"</b>"+(monthly?"<small>Extra checkpoints · 10% XP, Normal Chest, 10% gold. Late finishes lose 5% per day down to 25%.</small>":"");
  }
  function action(g,a,n){
    const w=monthly?M.state(g):(g.weekly??=W.week(g));
    if(["trialNew","trialEdit","trialLog","trialRenew","trialDrop"].includes(a)){
      i=n;expected=w.slots[i]?.id??null;weekStart=w.start;
    }
    const q=w.slots[i];
    if(weekStart!==w.start||(q?.id??null)!==expected)return back();
    let receipt;
    const commit=fn=>{
      if((monthly?g.monthly!==w:g.weekly!==w||now()>=w.end)||(w.slots[i]?.id??null)!==expected)return;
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
      if(receipt){fx(receipt.chest?"chest":"quest");showReceipt(receipt)}
      else if(w.history.length>completed){
        fx("chest");toast(monthly?"You have fulfilled your oath. · Rewards added":w.bonus?"WEEKLY TRIALS CONQUERED · Bonus Legendary Chest opened":"Weekly Trial completed · Rewards added");
      }
    };
    switch(a){
      case "trialNew":page="choose";break;
      case "trialTemplate":case "trialCustom":case "trialEdit":
        draft=structuredClone(q||goals.templates[n]||fallback());
        automatic=!q;page="edit";break;
      case "trialSave":{
        if(page!=="edit")return;
        draft={...draft,...read()};
        return commit(confirm=>goals.configure(g,i,draft,now(),expected,confirm));
      }
      case "trialLog":page="log";entryId=crypto.randomUUID();break;
      case "trialSubmit":{
        if(page!=="log"||!q||q.completed)return;
        const amount=q.kind===2?1:$("#trialAmount").valueAsNumber;
        return commit(()=>{
          const dailyId=dailyMatch&&$("#alsoDaily")?.checked?dailyMatch.id:null;
          receipt=Activity.submit(g,q,entryId,amount,Activity.measurements(),now(),dailyId);
          if(receipt?.daily)finishDaily(g,receipt.daily.q);
        });
      }
      case "trialRenew":return commit(()=>{q.renew=!q.renew});
      case "trialDrop":
        if(monthly&&!q.completed)return confirmBox("Abandon endeavor?","Abandoning this endeavor will forfeit your current progress and remaining rewards. This slot will become available again in 24 hours.",()=>commit(()=>M.abandon(g,i,expected,now())),"Abandon Endeavor","Keep Endeavor");
        if(!q.completed)return confirmBox("Abandon trial?","Progress will be lost. You can choose another trial.",()=>commit(()=>{w.slots[i]=null}));return;
    }
    render();preview();
  }
  return {tabs,view,action,reset,back,tick,preview};
}
