// Pure ledger rules shared by the quest board, Sanctum and isolated transaction tests.
export const guardians=[
  ["Valthor, the Gilded Sentinel","Ghoruun, the Mountain That Walks","Seraphyne, the Crimson Valkyrie","Mordrakk, the Chainbound King","Solkaris, the Living Sun","Azhurak, the Worldbreaker"],
  ["Elaris, the Bloomkeeper","Thornmaw, the Verdant Beast","Nymara, the Tide Mother","Veskar, the Hollow Gardener","Aurellion, the Ashen Phoenix","Ydraeth, the First Living Thing"],
  ["Zephriel, the Windblade","Raikora, the Thunderfang","Sylphara, the Dancing Gale","Kharvex, the Silent Pursuer","Voltrion, the Storm Serpent","Aetherion, the Sky Devourer"],
  ["Orwyn, the Owl Sage","Luneth, the Moonlit Oracle","Thessara, the Rune Weaver","Malachar, the Forbidden Scholar","Ilyndra, the Keeper of Memories","Omnyth, the All-Seeing Mind"],
  ["Ferron, the Oathkeeper","Caldira, the Hourglass Maiden","Kronvek, the Iron Arbiter","Vaelith, the Silent Monarch","Pendrith, the Eternal Watchman","Axiom, the Architect of Time"],
  ["Piphras, the Cosmic Trickster","Veloura, the Weaver of Chances","Kismet, the Nine-Tailed Star","Drazhul, the Hollow Gambler","Moirath, the Threefold Oracle","Nihlyx, the Impossible One"],
  ["Meliora, the Song of Dawn","Corvane, the Black Ambassador","The Twin Flames, Sol and Nox","Belladrya, the Thorned Empress","Caeloria, the Choir of Heaven","Equinox, the Divided Sovereign"]
];
export const ranks=["I Sentinel","II Keeper","III Warden","IV Sovereign","V Eternal","VI Primordial"];
const milestones=[
  ["streak","Daily streak",[100,365,730]],
  ["perfect","Perfect Days",[100,365]],
  ["monthly","On-time Endeavors",[12,24,48]],
  ["daily","Daily Quests",[1000,2500]]
];
export function periodFor(zone,time){
  const parts=new Intl.DateTimeFormat("en-US",{timeZone:zone,year:"numeric",month:"numeric"}).formatToParts(time);
  const get=k=>+parts.find(p=>p.type===k).value;
  const year=get("year"),month=get("month");
  const period=year+"-"+String(month).padStart(2,"0");
  const reset=new Date(Date.UTC(year,month,1)).toLocaleDateString("en-US",{timeZone:"UTC",month:"long",day:"numeric",year:"numeric"});
  return {period,reset};
}
function key(q){
  if(typeof q.id==="string"&&q.id.trim())return q.id;
  if(Number.isSafeInteger(q.id))return String(q.id);
  if(q.id==null&&Number.isFinite(q.accepted)&&q.accepted>0&&q.accepted<q.completed&&Number.isFinite(q.deadline))
    return ["legacy",q.accepted,q.stat,q.completed].join("-");
}
export function qualified(g,time=Infinity){
  const seen=new Map(),blocked=new Set();
  for(const q of g.monthly?.history||[]){
    if(!q)continue;
    const id=key(q);
    if(!id)continue;
    const old=seen.get(id);
    if(!Number.isInteger(q.stat)||!guardians[q.stat]||!Number.isFinite(q.completed)||q.completed<=0||
       q.completed>time||q.completed>8640000000000000||q.eligible!==true||q.overdue||q.abandoned||
       (q.deadline!=null&&(!Number.isFinite(q.deadline)||q.completed>q.deadline))||
       (old&&(old.stat!==q.stat||old.completed!==q.completed)))blocked.add(id);
    else if(!old||q.redeemed)seen.set(id,{...q,id});
  }
  return [...seen.values()].filter(q=>!blocked.has(q.id));
}
export function freshLedger(g){
  return {version:1,revision:0,zone:g.zone||Intl.DateTimeFormat().resolvedOptions().timeZone,
    grants:[],debits:[],victories:[],active:null};
}
export function summary(g,time){
  const ledger=g.divine||freshLedger(g),all=qualified(g,time);
  const {period,reset}=periodFor(ledger.zone,time);
  const redeemed=new Set(ledger.debits.map(d=>d.goal));
  const available=g.monthly?.usedPeriod!==period&&!ledger.debits.some(d=>d.period===period&&d.cost==="Blessing");
  const spent=ledger.debits.filter(d=>d.cost==="Favor");
  const favor=ledger.grants.length-spent.length;
  const extra=!spent.some(d=>d.period===period);
  const counts=[Math.max(g.best||0,g.streak||0),Object.entries(g.dailyLog?.history||{}).filter(([day,d])=>
    /^\d{4}-\d\d-\d\d$/.test(day)&&d?.perfect===true).length,all.length,g.total||0];
  const earned=[],progress=milestones.map(([key,label,levels],i)=>{
    for(const [j,n] of levels.entries()){
      const id=key+"-"+j;
      if(counts[i]>=n&&!ledger.grants.some(a=>a.id===id))earned.push({id,time,threshold:n});
    }
    return {label,count:counts[i],next:levels.find(n=>counts[i]<n)};
  });
  const wins=guardians.map((_,stat)=>{
    let count=0;
    while(count<6&&ledger.victories.some(v=>v.stat===stat&&v.rank===count))count++;
    return count;
  });
  const total=wins.reduce((n,k)=>n+k,0);
  const eligible=all.filter(q=>!q.redeemed&&!redeemed.has(q.id));
  const cost=ledger.active||total===42?null:available?"Blessing":extra&&favor>0?"Favor":null;
  return {ledger,period,reset,available,favor,extra,eligible,earned,progress,wins,total,cost};
}
export function quote(g,time,stat,id,request=crypto.randomUUID()){
  const {ledger,period,eligible,cost,wins}=summary(g,time);
  const q=eligible.find(q=>q.id===id&&q.stat===stat);
  if(!q||!cost||wins[stat]>=6)throw Error("No opening for this accomplishment. Review the Scales.");
  return {request,objective:JSON.stringify([q.name,q.original||[q.activity,q.target,q.unit,q.kind],q.deadline]),revision:ledger.revision,generation:g.progressGeneration??null,period,cost,
    goal:id,stat,rank:wins[stat],completed:q.completed,zone:ledger.zone};
}
// Stage changes in a private copy. Publish only after one successful save.
export function commit(g,time,intent,persist){
  const {ledger,earned}=summary(g,time);
  if(ledger.version!==1)throw Error("Update the game to read this record.");
  const next=structuredClone(ledger);
  let monthly=g.monthly;
  if(!intent){
    if(!earned.length)return 0;
    next.grants.push(...earned);
  }else{
    if(!intent.request||intent.generation!==(g.progressGeneration??null))throw Error("Hero changed.");
    const prior=ledger.debits.find(d=>d.request===intent.request);
    if(prior){
      if(["goal","stat","period","cost","rank","revision","completed","zone","objective"].some(k=>prior[k]!==intent[k]))throw Error("Request already used.");
      return prior;
    }
    const check=quote(g,time,intent.stat,intent.goal,intent.request);
    if(Object.keys(check).some(k=>check[k]!==intent[k]))throw Error("The offer changed. Please review it again.");
    monthly=structuredClone(g.monthly);
    const receipt={...check,time,guardian:guardians[check.stat][check.rank]};
    for(const q of monthly.history)if(q&&key(q)===check.goal){
      q.id=check.goal;q.redeemed=check.request;
    }
    if(check.cost==="Blessing")monthly.usedPeriod=check.period;
    next.debits.push(receipt);
    next.active={...receipt,version:1,status:"reserved",accomplishment:structuredClone(monthly.history.find(q=>q?.id===check.goal))};
  }
  next.revision++;
  persist({divine:next,monthly});
  return intent?next.active:earned.length;
}
