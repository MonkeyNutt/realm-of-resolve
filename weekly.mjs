import {monday,shift,today,slots,gain} from "./rules.js";
import {rewardItem,themes} from "./workshop.mjs";

export const difficulty=["Minor","Standard","Challenging","Heroic"];
export const kinds=["Accumulation","Frequency","Milestone","Numerical target"];
export const units=["sessions","minutes","hours","miles","kilometers","steps","pages","books","pounds","kilograms","dollars","percent","times","custom"];
export const templates=[
  ["Iron Oath",0,"Strength training",1,4,0,"Complete four strength sessions."],
  ["The Forge",0,"Practice lifts",0,60,1,"Accumulate minutes of technique practice."],
  ["Trail Keeper",1,"Take a walk",1,4,0,"Take four walks."],
  ["Restful Nights",1,"Reach your sleep goal",1,5,12,"Meet your own sleep goal five times."],
  ["Windrunner",2,"Go for a run",0,10,3,"Record the distance you run."],
  ["Quick Feet",2,"Practice a sport",1,3,0,"Practice on three occasions."],
  ["Keeper of Pages",3,"Read a book",0,100,6,"Record the pages you read."],
  ["Scholar’s Vigil",3,"Study a subject",0,5,2,"Study for five hours in total."],
  ["Order Restored",4,"Finish a chore",1,3,0,"Finish three household tasks."],
  ["The Artisan",4,"Personal project",1,3,0,"Work on a personal project three times."],
  ["Uncharted Waters",5,"Try something new",2,1,12,"Try a new skill or experience."],
  ["Curiosity",5,"Try something new",1,3,12,"Try three new activities."],
  ["The Messenger",6,"Call a friend",1,2,0,"Call a friend twice."],
  ["Gather the Party",6,"Host a gathering",2,1,12,"Organize a get-together."]
].map(([name,stat,activity,kind,target,u,description])=>({name,stat,activity,kind,target,unit:kind===2?"steps":units[u],description,start:0,renew:false,checks:0}));
const scales={minutes:1,hours:60,miles:1.609344,kilometers:1,pounds:.45359237,kilograms:1};
export const family=u=>({minutes:"time",hours:"time",miles:"distance",kilometers:"distance",pounds:"mass",kilograms:"mass"}[u]||u);
export const convert=(v,a,b)=>v*(scales[a]||1)/(scales[b]||1);
const round=n=>Math.round(n*1e6)/1e6;
export const key=q=>q.stat+"|"+q.activity.trim().toLowerCase().replace(/\s+/g," ");
export function recommend(q){
  if(q.kind>=2)return 1;
  const base=q.kind===1?3:({minutes:120,hours:2,miles:6,kilometers:10,pages:100,steps:30000,sessions:3,times:3,books:1})[q.unit];
  if(!base)return 1;
  const ratio=q.target/base;
  return ratio<.6?0:ratio<=1.5?1:ratio<=2.5?2:3;
}
export function reward(diff){
  const factor=[1,1.5,2,3][diff];
  return {xp:40*factor,gold:12*factor,chest:["Uncommon","Rare","Epic","Legendary"][diff]};
}
// Find local Monday 03:00 by calendar day, including short and long DST weeks.
export function boundary(zone,date){
  let lo=Date.parse(date)-86400000,hi=lo+172800000;
  while(lo+1<hi){
    const mid=Math.floor((lo+hi)/2);
    if(today({zone},new Date(mid))<date)lo=mid;else hi=mid;
  }
  return hi;
}
export function week(g){
  const start=monday(g.day);
  return {version:1,start,end:boundary(g.zone,shift(start,7)),slots:[null,null,null],history:[],entries:[],bonus:null};
}
export function syncWeek(g){
  if(!g.weekly||g.weekly.start>=monday(g.day))return false;
  const old=g.weekly,w=week(g);
  w.history=old.history;
  const accepted=boundary(g.zone,w.start);
  old.slots.forEach((q,i)=>{
    if(q?.renew)w.slots[i]=create(q,accepted);
  });
  g.weekly=w;
  return true;
}
function create(config,accepted){
  const {name,description,stat,activity,kind,unit,target,start,diff,renew,checks}=config;
  return {original:{name,description,stat,activity,kind,unit,target,start,diff,checks},name,description,stat,activity,kind,unit,target,start,diff,renew,checks,
    id:crypto.randomUUID(),accepted,value:start,award:reward(diff)};
}
export const fraction=q=>Math.max(0,Math.min(1,(q.value-q.start)/(q.target-q.start)));
function chest(g,diff,random){
  // Legendary guarantees an Epic and favors a slot with no matching Epic.
  const world=Math.floor(random()*Math.min(themes.length,1+(g.won||0)));
  const tier=diff<2?diff+1+Number(random()<.25):3;
  let pool=slots.map((_,i)=>i);
  if(diff===3){
    const bag=[...g.gear,...Object.values(g.worn)];
    const missing=pool.filter(i=>!bag.some(it=>it?.tier===tier&&it.slot===i&&it.world===world));
    if(missing.length)pool=missing;
  }
  const ticket=random()*pool.length,slot=pool[Math.floor(ticket)];
  const gear=rewardItem(g,themes[world]+" "+slots[slot],slot,tier,world,()=>ticket%1);
  g.gear.push(gear);
  return {name:gear.name,tier,slot,world};
}
function settle(g,q,time,random){
  if(q.completed||fraction(q)<1)return;
  const w=g.weekly;
  q.completed=time;q.duration=time-q.accepted;
  gain(g.stats[q.stat],q.award.xp);
  g.gold+=q.award.gold;
  q.loot=chest(g,q.diff,random);
  w.history.push({...structuredClone(q),week:w.start,deadline:w.end});
  if(!w.bonus&&w.slots.every(t=>t?.completed)){
    w.bonus=chest(g,3,random);
    w.history.at(-1).bonus=w.bonus;
  }
}
export function configure(g,i,c,time,expected=null,confirm=false,random=Math.random){
  const w=g.weekly??=week(g),prev=w.slots[i];
  if(!Number.isInteger(i)||i<0||i>=3||time>=w.end||prev?.completed||(prev?.id??null)!==expected)throw Error("Slot unavailable");
  const q=prepare(prev,c,time,confirm);
  if(typeof q==="string")return q;
  w.slots[i]=q;
  settle(g,q,time,random);
}
export function prepare(prev,c,time,confirm){
  if(!c.name.trim()||!c.activity.trim()||!difficulty[c.diff]||!kinds[c.kind]||!Number.isInteger(c.stat)||c.stat<0||c.stat>6||
    !c.unit.trim()||![c.start,c.target].every(n=>Number.isFinite(n)&&Math.abs(n)<=1e10)||
    c.start===c.target||(c.kind!==3&&(c.start!==0||c.target<=0))||
    (c.kind===1&&!Number.isInteger(c.target))||
    (c.kind===2&&(!Number.isInteger(c.checks)||c.checks<0||c.checks>4||c.target!==c.checks+1)))throw Error("Check the name, activity, units and target.");
  const q=create(c,time);
  if(prev){
    if(prev.stat!==q.stat||time<prev.accepted||time-prev.accepted>=86400000&&q.diff!==prev.diff)throw Error("Stat or difficulty locked");
    q.original=prev.original||create(prev,prev.accepted).original;
    q.accepted=prev.accepted;q.id=prev.id;
    if(prev.diff===q.diff)q.award=prev.award;
    if(key(q)===key(prev)&&q.kind===prev.kind&&family(q.unit)===family(prev.unit)){
      q.value=round(convert(prev.value,prev.unit,q.unit));
      if(q.kind===3)q.start=round(convert(prev.start,prev.unit,q.unit));
      if(q.start===q.target)throw Error("Start and target must differ.");
    }else if(prev.value!==prev.start&&!confirm)return "Discard incompatible progress?";
    if(fraction(q)>=1&&!confirm)return "This change completes the trial. Claim its rewards?";
  }
  return q;
}
export function record(g,entry,time,random=Math.random){
  const w=g.weekly,changed=[];
  if(!w||time>=w.end||!entry.id||w.entries.some(e=>e.id===entry.id))return changed;
  apply(w.slots,entry,time,q=>settle(g,q,time,random),changed);
  if(changed.length)w.entries.push({...entry,time});
  return changed;
}
export function apply(slots,entry,time,pay,changed=[]){
  const {activity}=entry;
  for(const {kind,amount} of [entry,...(entry.measures||[])]){
    if(!Number.isFinite(amount)||Math.abs(amount)>1e10||(kind!==3&&amount<=0)||
      (kind===1&&!Number.isInteger(amount)))throw Error("Enter a valid amount.");
  }
  for(const q of slots){
    if(!q||q.completed||time<q.accepted||key(q)!==activity)continue;
    const {kind,unit,amount}=q.kind===0&&entry.measures?.find(m=>family(m.unit)===family(q.unit))||entry;
    if(q.kind===1&&kind===1)q.value+=amount;
    else if(q.kind===1&&kind===0)q.value++;
    else if(q.kind!==kind||family(q.unit)!==family(unit))continue;
    else if(kind===2&&(q.id!==entry.trial||amount!==1))continue;
    else if(kind===3)q.value=round(convert(amount,unit,q.unit));
    else q.value=round(q.value+convert(amount,unit,q.unit));
    changed.push(q);
    pay(q);
  }
  return changed;
}
export function matchesDaily(q,d){
  return q&&!q.completed&&key(q)===key({activity:d.name,stat:d.stat});
}
export function daily(g,q,time,measurement){
  // A daily confirmation supplies one occurrence, never inferred distance or time.
  if(!g.weekly||!q)return [];
  return record(g,{activity:key({...q,activity:q.name}),kind:1,unit:"sessions",amount:1,...measurement,id:g.day+"/"+q.id},time);
}
