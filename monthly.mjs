import * as W from "./weekly.mjs";
import {gain,normalChest} from "./rules.js";

export const day=86400000;
export const templates=[
  ["Iron Resolve",0,"Strength training",1,16,"sessions"],
  ["Forge of Patience",0,"Practice lifts",0,240,"minutes"],
  ["Valley Wanderer",1,"Take a walk",0,50,"miles"],
  ["Restoration",1,"Reach your sleep goal",1,20,"sessions"],
  ["Swift Strider",2,"Go for a run",0,50,"miles"],
  ["Perfect Form",2,"Practice a sport",1,12,"sessions"],
  ["The Archivist",3,"Read a book",0,300,"pages"],
  ["Deep Study",3,"Study a subject",0,30,"hours"],
  ["New Credentials",3,"Pass a certification",2,1,"steps"],
  ["A Steady Hand",4,"Personal project",1,20,"sessions"],
  ["Rainy Day Fund",4,"Savings balance",3,300,"dollars"],
  ["Beyond the Map",5,"Try something new",1,8,"sessions"],
  ["New Horizons",5,"Visit a new place",2,1,"steps"],
  ["Old Friends",6,"Call a friend",1,8,"sessions"],
  ["Village Feast",6,"Host a gathering",2,1,"steps"]
].map(([name,stat,activity,kind,target,unit])=>({name,stat,activity,kind,target,unit,
  description:activity+(kind===2?"":" · "+target+" "+unit),start:0,checks:0,renew:false}));
export const recommend=q=>W.recommend({...q,target:q.target/4});
export function reward(diff){
  const factor=[1,1.5,2,3][diff];
  return {xp:160*factor,gold:40*factor};
}
export function state(g){
  return g.monthly??={version:1,slots:[null,null],cooldowns:[0,0],windows:[null,null],history:[]};
}
export function blessing(g,time){
  const parts=new Intl.DateTimeFormat("en-US",{timeZone:g.zone,year:"numeric",month:"numeric"}).formatToParts(time);
  const get=k=>+parts.find(p=>p.type===k).value;
  const year=get("year"),month=get("month");
  const period=year+"-"+String(month).padStart(2,"0");
  const reset=new Date(Date.UTC(year,month,1)).toLocaleDateString("en-US",{timeZone:"UTC",month:"long",day:"numeric",year:"numeric"});
  return {reset,available:g.monthly?.usedPeriod!==period,period,
    eligible:g.monthly?.history.filter(q=>q.eligible&&!q.redeemed)||[]};
}
export const percent=q=>Math.max(25,100-5*q.overdue);
export function payout(q){
  const rate=percent(q);
  return {xp:q.award.xp*rate/100,gold:q.award.gold*rate/100};
}
function age(q,time){
  q.overdue=Math.max(q.overdue,Math.ceil((time-q.deadline)/day));
}
function start(m,i,q){
  Object.assign(q,{deadline:q.accepted+30*day,overdue:0,claims:0,entries:[],award:reward(q.diff)});
  // Replacements share already-paid checkpoints until the original window ends.
  if(!m.windows[i]||m.windows[i].end<=q.accepted)m.windows[i]={end:q.deadline,mask:0};
  m.slots[i]=q;
}
function release(m,i,q,time){
  m.slots[i]=null;
  if(q.renew)start(m,i,W.prepare(null,q,time));
}
export function sync(g,time){
  const m=g.monthly;
  if(!m)return false;
  let changed=false;
  for(let i=0;i<2;i++){
    if(m.cooldowns[i]&&time>=m.cooldowns[i]){m.cooldowns[i]=0;changed=true}
    let q=m.slots[i];
    if(q?.completed&&time>=q.deadline){
      release(m,i,q,q.deadline);changed=true;q=m.slots[i];
    }
    if(!q)continue;
    const prev=q.overdue;
    age(q,time);
    if(prev!==q.overdue)changed=true;
  }
  return changed;
}
export function abandon(g,i,id,time){
  const m=state(g),q=m.slots[i];
  if(!q||q.completed||q.id!==id||time<q.accepted)throw Error("Slot unavailable");
  m.cooldowns[i]=time+day;m.slots[i]=null;
}
function settle(g,q,time){
  const m=g.monthly,i=m.slots.indexOf(q),window=m.windows[i];
  age(q,time);
  const progress=W.fraction(q);
  for(const [bit,threshold] of [[1,.25],[2,.5],[4,.75]]){
    if(progress<threshold||(q.claims&bit))continue;
    q.claims|=bit;
    if(window.mask&bit)continue;
    window.mask|=bit;
    if(bit===1){q.extraXp=q.award.xp/10;gain(g.stats[q.stat],q.extraXp)}
    if(bit===2)q.loot=normalChest(g);
    if(bit===4){q.extraGold=q.award.gold/10;g.gold+=q.extraGold}
  }
  if(progress<1)return;
  q.completed=time;q.duration=time-q.accepted;q.paid=payout(q);q.eligible=!q.overdue;
  gain(g.stats[q.stat],q.paid.xp);g.gold+=q.paid.gold;
  m.history.push(structuredClone(q));
  if(time>=q.deadline)release(m,i,q,time);
}
export function configure(g,i,c,time,expected=null,confirm=false){
  const m=state(g),prev=m.slots[i];
  if(![0,1].includes(i)||m.cooldowns[i]>time||prev?.completed||(prev?.id??null)!==expected)throw Error("Slot unavailable");
  if(m.slots[1-i]?.stat===c.stat)throw Error("Choose a different stat for each endeavor.");
  const q=W.prepare(prev,c,time,confirm);
  if(typeof q==="string")return q.replace("the trial","the endeavor");
  if(prev){
    Object.assign(prev,q,{award:reward(q.diff)});
    settle(g,prev,time);
  }else start(m,i,q);
}
export function record(g,entry,time){
  if(!entry.id)return [];
  const changed=W.record(g,entry,time);
  if(!g.monthly)return changed;
  const slots=g.monthly.slots.filter(q=>q&&!q.entries.includes(entry.id));
  return W.apply(slots,entry,time,q=>{
    q.entries.push(entry.id);
    settle(g,q,time);
  },changed);
}
export function daily(g,q,time,measurement){
  return record(g,{activity:W.key({...q,activity:q.name}),kind:1,unit:"sessions",amount:1,...measurement,id:g.day+"/"+q.id},time);
}
