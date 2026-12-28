import * as W from "./weekly.mjs";
import * as M from "./monthly.mjs";
import {stats,reward,claim} from "./rules.js";

export function matches(g,source){
  const rows=[];
  for(const [label,list] of [["Weekly",g.weekly],["Monthly",g.monthly]]){
    for(const q of list?.slots||[]){
      if(!q||q.completed||q.id===source.id||q.kind>1||source.kind>1||W.key(q)!==W.key(source))continue;
      rows.push({label,q});
    }
  }
  return rows;
}
export const dailySource=q=>({activity:q.name,stat:q.stat,kind:1,unit:"sessions",amount:1});
export function fields(g,source,esc){
  const groups=new Map();
  const rows=matches(g,source);
  if(!rows.length)return "";
  for(const {q} of rows){
    const family=W.family(q.unit);
    if(q.kind===0&&!(source.kind===0&&family===W.family(source.unit))&&!groups.has(family))groups.set(family,q.unit);
  }
  return `<div class="activityLinks"><b>Shared progress</b>
    ${rows.map(({label,q})=>`<small>${label} · ${esc(q.name)} · ${q.value}/${q.target} ${esc(q.unit)}</small>`).join("")}
    ${[...groups.values()].map((unit,i)=>`<label>Total ${esc(unit)} (optional)<input id="weeklyQuantity${i||""}" data-measure="${esc(unit)}" type="number" min="0" step="any" inputmode="decimal"></label>`).join("")}
    ${groups.size?"<small>Blank measurements won’t count toward quantity goals.</small>":""}</div>`;
}
export function measurements(){
  const result=[];
  for(const input of document.querySelectorAll("[data-measure]")){
    if(input.validity.badInput||input.value&&!(input.valueAsNumber>0&&input.valueAsNumber<=1e10))
      throw Error("Enter a positive amount or leave the measurement blank.");
    if(input.value)result.push({kind:0,unit:input.dataset.measure,amount:input.valueAsNumber});
  }
  return result;
}
// One receipt per real activity, regardless of how many boards it advanced.
export function submit(g,source,id,amount,measures,time,dailyId=null){
  if(!id||Object.hasOwn(g.chronicle?.events||{},id))return;
  const activity=W.key(source);
  const daily=dailyId===null?null:reward(g,dailyId);
  if(dailyId!==null&&(!daily||W.key(dailySource(daily.q))!==activity))throw Error("Daily quest unavailable.");
  const entry={id,activity,trial:source.id,kind:source.kind,unit:source.unit,amount,measures};
  const bonus=g.weekly?.bonus,chest=g.dailyLog?.chest;
  const prior=new Map(g.monthly?.slots.filter(Boolean).map(q=>[q.id,q.claims]));
  const changed=M.record(g,entry,time);
  if(!changed.length&&!daily)return;
  const lines=[];
  let opened=false;
  if(daily){
    claim(g,dailyId,g.day,Math.random,time,id);
    lines.push("Daily complete · +"+daily.x+" XP · +"+(2+daily.q.diff)+" gold · +"+(daily.e-daily.over)+" energy");
    if(!chest&&g.dailyLog.chest)lines.push("PERFECT DAY · "+g.dailyLog.chest.name);
  }
  for(const q of changed){
    const label=q.deadline?"Monthly":"Weekly";
    lines.push(label+" · "+q.name+" · "+(q.completed?"Complete":q.value+"/"+q.target+" "+q.unit));
    if(q.deadline){
      const earned=q.claims&~prior.get(q.id);
      if(earned&1&&q.extraXp)lines.push("25% · +"+q.extraXp+" XP");
      if(earned&2&&q.loot){lines.push("50% · "+q.loot.name);opened=true}
      if(earned&4&&q.extraGold)lines.push("75% · +"+q.extraGold+" gold");
    }
    if(q.completed){
      const paid=q.paid||q.award;
      lines.push("+"+paid.xp+" XP · +"+paid.gold+" gold"+(q.deadline?"":" · "+q.loot.name));
      if(!q.deadline)opened=true;
    }
    if(q.eligible)lines.push("Divine eligibility earned");
  }
  if(!bonus&&g.weekly?.bonus)lines.push("Legendary Chest · "+g.weekly.bonus.name);
  const c=g.chronicle??={version:1,events:{},guardianVictories:0};
  c.events[id]={time,activity,kind:entry.kind,amount,unit:entry.unit,measures};
  const title=!chest&&g.dailyLog?.chest?"The Light shines brighter":
    changed.some(q=>q.completed&&q.deadline)?"You have fulfilled your oath":
    changed.some(q=>q.completed)?"Consistency has forged strength within you":
    daily?"Your resolve grows stronger":"Activity recorded";
  return {daily,changed,title,lines,chest:!!(!chest&&g.dailyLog?.chest)||opened};
}
export function lifetime(g){
  const totals={daily:g.total,perfectDays:Object.values(g.dailyLog?.history||{}).filter(d=>d.perfect).length,
    weekly:g.weekly?.history.length||0,monthly:g.monthly?.history.length||0,longestStreak:g.best,
    workouts:0,runKm:0,books:0,pages:0,studyMinutes:0,byStat:stats.map(()=>0),
    guardianVictories:g.chronicle?.guardianVictories||0};
  for(const e of Object.values(g.chronicle?.events||{})){
    const stat=Number(e.activity.split("|")[0]);
    totals.byStat[stat]++;
    if(e.activity==="0|strength training"&&e.kind<=1)totals.workouts+=e.kind===1?e.amount:1;
    for(const m of [e,...e.measures]){
      if(m.kind!==0)continue;
      const family=W.family(m.unit);
      if(e.activity==="2|go for a run"&&family==="distance")totals.runKm+=W.convert(m.amount,m.unit,"kilometers");
      if(e.activity==="3|study a subject"&&family==="time")totals.studyMinutes+=W.convert(m.amount,m.unit,"minutes");
      if(e.activity==="3|read a book"&&["pages","books"].includes(m.unit))totals[m.unit]+=m.amount;
    }
  }
  return totals;
}
