// Derive narrow commands from successive LOCAL checkpoints. The server never
// uses client battle stats, damage, rewards or public profile fields.
export function changes(old,next,prior,current){
  if(!next||next.revision===old?.revision)return [];
  const ops=[];
  const add=op=>ops.push({id:crypto.randomUUID(),...op});
  if((next.grants?.length||0)>(old?.grants?.length||0))add({op:"collect"});
  for(const slot of ["active","practice"]){
    const before=old?.[slot],after=next[slot];
    if(!before&&after&&slot==="practice")
      add({op:"practice",id:after.request,stat:after.stat,rank:after.rank,intro:after.battle.phase==="intro"});
    if(!before)continue;
    const done=after||next.victories.find(v=>v.request===before.request);
    if(done?.log?.actions.length>before.log?.actions.length)
      {
        const op={op:"turns",slot,request:before.request,actions:done.log.actions};
        if(slot==="active"&&!after&&prior&&current)
          op.boundary=[prior,current].map(({lv,x,gold})=>({lv,x,gold}));
        add(op);
      }
    if(!after&&slot==="practice")add({op:"ack",request:before.request});
  }
  if(old?.pending&&!next.pending)add({op:"ack",request:old.pending});
  if(next.endingSeen&&!old?.endingSeen)add({op:"ending"});
  if((next.aura??null)!==(old?.aura??null)||JSON.stringify(next.display)!==JSON.stringify(old?.display))
    add({op:"display",display:next.display||{},aura:next.aura||null});
  return ops;
}
