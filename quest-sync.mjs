// Quest progress travels with the hero. Never add the balances of two saves.
export function missingRecords(current,next){
  if(!current||!next?.name)return false;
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
