// Quest progress travels with the hero. Never add the balances of two saves.
export function missingRecords(current,next){
  if(!current||!next?.name)return false;
  if(current.armor){
    if(!(next.armor?.version>=current.armor.version))return true;
    for(const field of ["claims","seen","paths"])if(Object.entries(current.armor[field]||{}).some(([k,v])=>next.armor[field]?.[k]!==v))return true;
  }
  if(current.weaponVersion&&!(next.weaponVersion>=current.weaponVersion))return true;
  if(current.eternalArsenal&&!next.eternalArsenal)return true;
  if(current.workshop?.claims?.includes(0)&&!next.workshop?.claims?.includes(0))return true;
  if(Object.entries(current.divineWeapons||{}).some(([goal,id])=>next.divineWeapons?.[goal]!==id))return true;
  if(current.chest&&(next.chest||"")<current.chest)return true;
  if(current.divine){
    const a=current.divine,b=next.divine;
    if(!b||b.revision<a.revision||a.zone!==b.zone)return true;
    for(const [list,key] of [["grants","id"],["debits","request"],["victories","request"]]){
      if(a[list].some(item=>!b[list]?.some(r=>r[key]===item[key]&&
        (list==="grants"||r.goal===item.goal&&r.period===item.period&&r.cost===item.cost))))return true;
    }
    if(a.endingSeen&&!b.endingSeen)return true;
    if(a.victories.some(v=>v.entitlement&&!b.victories.some(w=>w.request===v.request&&
      w.stat===v.stat&&w.rank===v.rank&&w.seal===v.seal&&w.entitlement?.id===v.entitlement.id&&
      (!v.entitlement.claimed||w.entitlement.claimed))))return true;
    if(a.active?.log&&b.active?.request===a.active.request&&
       a.active.log.actions.some((x,i)=>b.active.log?.actions[i]!==x))return true;
    if(a.victories.some(v=>v.unassisted&&!b.victories.some(w=>w.request===v.request&&w.unassisted)))return true;
    if(a.active&&b.active?.request===a.active.request&&
      (a.active.battle?.turn>b.active.battle?.turn||a.active.battle?.assisted&&!b.active.battle?.assisted))return true;
    if(a.active&&b.active?.request!==a.active.request&&!b.victories.some(v=>v.request===a.active.request))return true;
  }
  const events=next.chronicle?.events||{};
  if(Object.keys(current.chronicle?.events||{}).some(id=>!Object.hasOwn(events,id)))return true;
  for(const key of ["weekly","monthly"]){
    if(!current[key])continue;
    if(!next[key])return true;
    const ids=new Set(next[key].history.map(q=>q.id));
    if(current[key].history.some(q=>!ids.has(q.id)))return true;
  }
  return Object.entries(current.dailyLog?.history||{}).some(([date,d])=>{
    const incoming=next.dailyLog?.history?.[date];
    return (d.perfect&&!incoming?.perfect)||(d.quests?.length||0)>(incoming?.quests?.length||0);
  });
}
export function describe(g){
  const count=Object.keys(g?.chronicle?.events||{}).length;
  return (g?.total||0)+" daily · "+(g?.weekly?.history.length||0)+" weekly · "+
    (g?.monthly?.history.length||0)+" monthly · "+count+" logged activities";
}
export function acknowledged(local,remote,rev){
  return remote?.rev===rev+1&&!!local?.questWrite&&local.questWrite===remote.game?.questWrite&&
    (local.progressGeneration??null)===(remote.game.progressGeneration??null);
}
