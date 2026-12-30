import {award} from "./domains.mjs";
import {playable} from "./might.mjs";
import {start,resolveTurn,settle} from "./sentinel.mjs";

// A journal starts at confirmation or at the first intact pre-journal checkpoint.
// Each entry represents one resolved action, never an animation or timer.
export function journal(record){
  if(!record.battle||record.battle.version!==1)throw Error("This trial needs a compatible checkpoint.");
  return {...record,log:{version:1,request:record.request,base:structuredClone(record.battle),actions:[]}};
}
export function recover(record){
  const log=record.log;
  if(!log||log.version!==1||log.request!==record.request||log.base.version!==1)
    throw Error("No matching journal. Your reservation is unchanged.");
  let battle=structuredClone(log.base);
  for(const action of log.actions){
    if(action==="begin"){
      if(!["intro","rise"].includes(battle.phase))throw Error("Invalid checkpoint.");
      battle.phase="turn";
    }else battle=resolveTurn(battle,action).b;
  }
  if(record.battle?.assisted&&!battle.assisted||record.battle?.turn>battle.turn)
    throw Error("The journal is older than this turn.");
  return battle;
}
export function practice(g,showIntro,request=crypto.randomUUID(),rank=0,stat=0){
  const d=g.divine,v=d.victories.find(v=>playable(v)&&v.stat===stat&&v.rank===rank);
  if(!v?.seal||d.practice||d.active?.request===request||d.victories.some(r=>r.request===request))
    throw Error("No new rematch available.");
  const battle=start(g,request,rank,stat);
  if(!showIntro)battle.phase="turn";
  const record=journal({request,stat,rank,original:v.request,guardian:v.guardian,accomplishment:v.accomplishment,battle});
  return {divine:{...d,practice:record,revision:d.revision+1}};
}
export function recordTurn(g,slot,request,previous,action,time){
  const d=g.divine,record=d[slot];
  if(!["practice","active"].includes(slot)||record?.request!==request||!playable(record)||
     record.battle!==previous||previous.phase==="victory")throw Error("This turn is no longer current.");
  const entry=record.log?record:journal(record);
  if(action==="begin"&&!["intro","rise"].includes(previous.phase))throw Error("Already started.");
  const {b,event}=action==="begin"?{b:{...previous,phase:"turn"}}:resolveTurn(previous,action);
  const next={...entry,battle:b,log:{...entry.log,actions:[...entry.log.actions,action]}};
  if(b.phase==="victory"&&slot==="active")return {b,event,patch:settle(g,next,time)};
  const divine={...d,[slot]:next,revision:d.revision+1};
  if(b.phase==="victory"){
    const first=d.victories.find(v=>v.request===entry.original&&playable(v)&&v.stat===entry.stat&&v.rank===entry.rank);
    if(!first?.seal)throw Error("Original seal missing.");
    next.newMastery=!b.assisted&&!first.unassisted;
    if(next.newMastery){
      divine.victories=d.victories.map(v=>v===first?{...v,unassisted:true,masteryDate:time,masteryRequest:request}:v);
      divine.titles=[...new Set([...(d.titles||[]),"Unshaken"])];
      award(divine);
    }
  }
  return {b,event,patch:{divine}};
}
