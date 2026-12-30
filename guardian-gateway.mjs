// Server-only adapter. rpc(name, arguments) runs under a trusted database
// identity. Never send service credentials or raw receipt storage to browsers.
import {gain} from "./rules.js";
import {project,transition} from "./guardian-service.mjs";
import {missingRecords} from "./quest-sync.mjs";
const conflict=()=>({status:409,error:"Refresh the cloud save before continuing."});
const invalid=()=>({status:400,error:"Invalid Guardian checkpoint."});
export async function gateway(rpc,{action,token,payload={}},now=Date.now()){
  if(!["save","guardian_start"].includes(action)){
    if(!["load","login","register","friends","lookup","request","accept","remove","block","unblock","cancel","decline"].includes(action))
      return invalid();
    return rpc("realm",{action,token,payload});
  }
  const {owner,rev}=payload;
  const current=await rpc("realm",{action:"load",token,payload:{owner}});
  if(current.error)return current;
  const first=action==="guardian_start";
  const {game:old}=current;
  if(current.rev!==rev){
    const a=old?.divine?.active;
    if(first&&a&&a.request===payload.offer?.request&&current.rev===rev+1)
      return {game:old,rev:current.rev};
    return conflict();
  }
  const generation=old?.progressGeneration??null;
  const game=first?old:structuredClone(payload.game);
  if(!game||(game.progressGeneration??null)!==generation)return conflict();
  const ops=first?[{op:"start",offer:payload.offer,id:payload.offer?.request}]:payload.commands||[];
  if(!Array.isArray(ops)||ops.length>256)return invalid();
  let state={game:old,actions:[],rev},settled=false,verifiedBoundary=false;
  if(!first&&old){
    // A goal completed offline can qualify for collection, never a new
    // reservation until the ordinary save is durably acknowledged.
    state.game={...old,monthly:game.monthly,dailyLog:game.dailyLog,total:game.total,best:game.best,streak:game.streak};
  }
  try{
    for(const op of ops){
      if(!first&&op.op==="start")return invalid();
      const before=state.game?.divine?.victories?.length||0;
      state=transition(state,{...op,generation,rev:state.rev},now);
      if((state.game.divine?.victories.length||0)>before){
        settled=true;
        // Ordinary progression is client-managed. Check the exact reward
        // at the winning turn without erasing subsequent offline activity.
        if(op.boundary){
          const [prior,after]=op.boundary;
          const {lv,x,gold}=prior;
          if(![lv,x,gold].every(Number.isSafeInteger)||lv<1||x<0||x>=50*lv||gold<0)return invalid();
          const reward=state.game.divine.victories.find(v=>v.request===op.request);
          const expected={lv,x};
          gain(expected,reward.xp,true);
          if(after.lv!==expected.lv||after.x!==expected.x||after.gold!==gold+reward.gold)return invalid();
          verifiedBoundary=true;
        }
      }
    }
  }catch{return invalid()}
  const next=first?state.game:game;
  const d=state.game?.divine;
  if(!first){
    if((game.divine?.revision??0)!==(d?.revision??0))return conflict();
    if(d)next.divine=d;else delete next.divine;
    if(settled&&!verifiedBoundary){
      // Preserve only the verified payout, computed from the locked hero.
      for(const key of ["x","lv","gold"])next[key]=state.game[key];
    }
    if(d){
      for(const debit of d.debits){
        const q=next.monthly?.history?.find(x=>x.id===debit.goal);
        if(!q||q.redeemed!==debit.request)return conflict();
        if(d.victories.some(v=>v.request===debit.request))q.sealed=debit.request;
      }
    }
    if(missingRecords(old,next))return conflict();
  }
  const receipt=ops.length?{id:first?payload.offer.request:ops[0].id,checkpoint:first||settled,
    types:ops.map(o=>o.op)}:null;
  const result=await rpc("realm_verified",{token,payload:{owner,rev,game:next,receipt},projection:project(next,"friend")});
  if(result.error)return result;
  return first?{rev:result.rev,game:next}:{...result,...(settled?{reward:{x:next.x,lv:next.lv,gold:next.gold}}:{})};
}
