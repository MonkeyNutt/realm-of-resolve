// Trusted boundary. Call inside a transaction with a locked, authenticated hero.
// Never accept a client hero, balance, victory, award, clock or target owner.
import {commit} from "./divine.mjs";
import {start} from "./sentinel.mjs";
import {journal,practice,recordTurn} from "./sentinel-record.mjs";
import {publicHonors,award} from "./domains.mjs";

export function project(hero,relationship){
  if(relationship!=="friend"||hero.share?.[2]!==true)return null;
  return publicHonors(hero.divine,true);
}
export function transition(row,input,time=Date.now()){
  const g=structuredClone(row.game);
  if(!g?.name||!input.id||typeof input.id!=="string"||input.id.length>128||
    (g.progressGeneration??null)!==input.generation)throw Error("Hero changed");
  const receipt=row.actions.find(a=>a.id===input.id);
  const body=JSON.stringify(input);
  if(body.length>12000)throw Error("Request too large");
  if(receipt){
    if(receipt.body!==body)throw Error("Conflicting request");
    return row;
  }
  if(row.rev!==input.rev)throw Error("Refresh the saved hero");
  const save=p=>Object.assign(g,p);
  if(input.op==="start"){
    if(g.divine?.practice)throw Error("Finish rematch first");
    const o=input.offer;
    if(!Number.isInteger(o?.stat)||o.stat<0||o.stat>6||o.request!==input.id)throw Error("Invalid request");
    commit(g,time,o,p=>{
      const a=p.divine.active;
      p.divine.active=journal({...a,battle:start(g,a.request,a.rank,a.stat)});
      save(p);
    });
  }else if(input.op==="collect"){
    commit(g,time,null,save);
  }else if(input.op==="practice"){
    if(g.divine.active)throw Error("Finish trial first");
    save(practice(g,!!input.intro,input.id,input.rank,input.stat));
  }else if(input.op==="turns"){
    const {slot,request,actions}=input;
    if(!["active","practice"].includes(slot)||!Array.isArray(actions)||actions.length>64)throw Error("Invalid journal");
    const a=g.divine[slot];
    if(!a?.log||a.request!==request||a.log.actions.length>=actions.length||
      a.log.actions.some((x,i)=>actions[i]!==x))throw Error("Divergent checkpoint");
    for(const move of actions.slice(a.log.actions.length)){
      const b=g.divine[slot]?.battle;
      if(!b||typeof move!=="string")throw Error("Invalid continuation");
      save(recordTurn(g,slot,request,b,move,time).patch);
    }
  }else if(input.op==="ack"){
    const d=g.divine;
    if(d.pending===input.request&&d.pending)d.pending=null;
    else if(d.practice?.battle.phase==="victory"&&d.practice.request===input.request)d.practice=null;
    else throw Error("No pending ceremony");
    d.revision++;
  }else if(input.op==="ending"&&g.divine?.endingPending){
    g.divine.endingPending=false;g.divine.endingSeen=true;g.divine.revision++;
  }else if(input.op==="display"){
    const d=g.divine;
    const p=publicHonors({...d,display:input.display,aura:input.aura},true);
    d.display={title:p.title,seals:p.seals,background:p.background,border:p.border};
    d.aura=p.aura;d.revision++;
  }else throw Error("Unsupported operation");
  if(g.divine)award(g.divine);
  if(new TextEncoder().encode(JSON.stringify(g)).length>1400000)throw Error("Save exceeds safe capacity");
  return {rev:row.rev+1,game:g,actions:[...row.actions,{id:input.id,body}]};
}
