import {guardian,domains,finishers,award} from "./domains.mjs";
import {tactic,predict} from "./patterns.mjs";
import {might,playable,forecast,limit,adjust,stage} from "./might.mjs";
import {arts,mastery} from "./expedition.mjs";
import {derived,gain} from "./rules.js";

export const isValthor=a=>a?.stat===0&&a.rank===0;
export const seal="Seal of the Gilded Sentinel";
export function start(g,request,rank=0,stat=0){
  const look={};
  for(const k of ["name","gender","skin","hair","expression","dye","outfit","role","aura","cloak","worn","lv","stats","moves","curse"])
    look[k]=structuredClone(g[k]);
  if(g.divine?.aura)look.divine={aura:g.divine.aura};
  look.workshop={placed:structuredClone(g.workshop?.placed)};
  look.awakening={claim:structuredClone(g.awakening?.claim),showLegacy:g.awakening?.showLegacy};
  look.arts=Object.fromEntries(look.moves.filter(k=>arts[k]).map(k=>[k,{info:[...arts[k]],level:mastery(g,k)}]));
  const p=derived({...look,run:{expedition:false}});
  const max=Math.round(might[rank].hp*(p.atk+p.magic)/2);
  let seed=83;
  for(const ch of request)seed=(Math.imul(seed,31)+ch.charCodeAt(0))>>>0;
  return {version:1,rank,...(stat?{stat,growth:0,chain:0,balance:0,odds:50,...(stat===6&&rank===2?{twins:[Math.ceil(max/2),Math.floor(max/2)]}:{})}:{}),plates:!stat&&rank===1?4:0,chains:0,heat:0,look,pet:g.sanctuary?.equipped||null,p,seed,max,boss:max,hp:p.hp,mp:p.mp,
    resolve:0,turn:0,assisted:false,empowered:0,phase:"intro",burn:0,scars:0,cooldowns:{}};
}
export function intent(b){
  const step=b.turn%6;
  if(b.assisted)return b.empowered===2?"Finish with "+finishers[b.stat||0]:"Your Resolve shields you \u00b7 Strike";
  if(b.turn>=limit(b))return "Final decree \u00b7 Pierces all defenses";
  if(b.stat)return predict(b);
  if(b.rank)return forecast(b);
  if(step===2||step===5)return "Heaven's Descent \u00b7 Guard or counter!";
  if(step===1||step===4)return "Charging \u00b7 Heaven's Descent next turn";
  return step===3?"Branding thrust \u00b7 Inflicts burn":"Spear thrust \u00b7 Quick hit";
}
export function options(b){
  if(b.assisted)return b.empowered===2?[["titan",finishers[b.stat||0],"Guaranteed finish"]]:[["attack","Empowered strike","Immune"]];
  const all=[["attack","Attack","Free"],["brace","Brace","80% block \u00b7 +5 MP"]];
  if(b.stat===4&&b.rank===3)all.push(["decree","Switch oath","Free"]);
  if(b.stat===5){
    all.push(["safe",["Hold card","Cut thread","Pin tails","Keep die","Weave future","Preserve"][b.rank],"Certain hit"]);
    if(b.rank===3&&!b.rerolled)all.push(["reroll","Reroll","Once"]);
  }
  if(b.twins)all.push(["shade",b.rank===5?"Target Dark":"Target Nox","Free"]);
  for(const k of b.look.moves)if(!b.chains&&k!==3&&b.look.arts[k]){
    const [name,cost]=b.look.arts[k].info,wait=(b.cooldowns["s"+k]||0)-b.turn;
    all.push(["s"+k,name,wait>0?wait+" turn cooldown":cost+" MP",wait>0||b.mp<cost]);
  }
  for(const [id,name,cost,turn,tip] of [
    ["guard","Celestial Guard",10,0,"Block 96% and gain Resolve"],
    ["strike","Radiant Strike",30,1,"Double physical power"],
    ["renew","Renewal",35,2,"Restore 40% HP"],
    ["clean","Purification",10,3,"Cleanse burn and restore 10% HP"],
    ["counter","Divine Counter",40,4,b.rank?"Reflect a strike. Charged hits restore 12% HP and 4 MP":"Reflect the next incoming strike"],
    ["titan","Resolve Unbound",100,5,"Titan's Awakening \u00b7 Sixfold damage"]
  ]){
    const wait=(b.cooldowns[id]||0)-b.turn;
    const lock=b.turn<turn?"Turn "+(turn+1):wait>0?wait+" turn cooldown":id==="clean"&&!b.burn?"No burn":id==="counter"&&intent(b).startsWith("Charging")?"Wait for hit":"";
    all.push([id,name,lock||cost+" Resolve",!!lock||b.resolve<cost,tip,cost]);
  }
  return all;
}
// Ordered healing, direct hit, then remaining burn. Fatal damage stops the chain.
export function health(b,delta){
  if(b.assisted)return 0;
  const old=b.hp;
  if(old+delta<=0){
    b.hp=1;b.assisted=true;b.phase="rise";b.burn=0;b.resolve=100;
  }else b.hp=Math.min(b.p.hp,old+delta);
  return b.hp-old;
}
export function resolveTurn(before,id){
  const b=structuredClone(before);
  const action=options(b).find(o=>o[0]===id);
  if(b.phase!=="turn"||!action||action[3])throw Error("Choose an available move.");
  const {p,turn}=b,step=turn%6,charged=step===2||step===5,final=turn>=limit(b);
  const event={id,label:action[1],attack:intent(b).split(" \u00b7 ")[0],hurt:0,heal:0,hit:0};
  b.turn++;
  if(b.assisted){
    b.empowered++;
    event.hit=b.empowered===3?b.boss:Math.floor(b.boss/(4-b.empowered));
    b.boss-=event.hit;event.attack="Immune";
  }else{
    const skill=/^s\d+$/.test(id)?Number(id.slice(1)):-1,art=b.look.arts[skill];
    b.resolve-=action[5]||0;
    if(art){
      b.mp-=art.info[1];
      if(art.info[6])b.cooldowns[id]=b.turn+art.info[6];
      event.magic=!!art.info[2];
    }
    const guarding=id==="guard"||id==="brace"||[6,7,17].includes(skill);
    if(id==="brace"||[6,17].includes(skill))b.mp=Math.min(p.mp,b.mp+5);
    if(id==="clean")b.burn=0;
    if(["renew","counter","guard"].includes(id))b.cooldowns[id]=b.turn+(id==="guard"?1:2);
    const power=event.magic?p.magic:p.atk;
    const factor=art?art.info[3]*(1+.05*(art.level-1)):({attack:1,safe:1,shade:1,strike:2.25,titan:6})[id]||0;
    b.seed=(Math.imul(1664525,b.seed)+1013904223)>>>0;
    event.critical=!!factor&&b.seed/4294967296<p.crit;
    event.hit=Math.min(b.boss,Math.round(power*factor*(event.critical?1.65:1)));
    const scale=b.stat?tactic(b,id,before,event,guarding):1;
    if(!b.stat&&b.rank)adjust(b,id,event);
    b.boss-=event.hit;
    const heal=[2,6,16].includes(skill)?p.magic+9+art.level:id==="renew"?p.hp*.4:id==="clean"?p.hp*.1:
      skill===5?event.hit*.5:b.look.role===9?event.hit*.25:0;
    event.heal=health(b,Math.ceil(heal));
    if(b.boss){
      if(!b.stat&&b.rank===4)b.heat=guarding?0:Math.min(4,b.heat+1);
      const force=b.stat ? scale*(charged ? .39 : .102)
        : b.rank ? (charged ? .41 : .105)+(b.heat||0)*.018+stage(b)*.014
        : charged ? .42 : .13;
      const incoming=final?p.hp*2:step===1||step===4?0:Math.max(1,Math.ceil(p.hp*force-p.armor*.25));
      if(charged)b.scars++;
      if(!final&&id==="counter"&&incoming){
        event.reflected=Math.min(b.boss,Math.round(p.atk*(charged?3:1.5)));
        b.boss-=event.reflected;
        if(b.twins){
          const first=Math.min(b.twins[0],event.reflected);
          b.twins[0]-=first;b.twins[1]-=event.reflected-first;
        }
        if((b.rank||b.stat)&&charged){
          event.heal+=health(b,Math.ceil(p.hp*.12));
          b.mp=Math.min(p.mp,b.mp+4);
        }
      }else if(incoming&&!final&&!charged&&!guarding&&p.dodge>0){
        b.seed=(Math.imul(1664525,b.seed)+1013904223)>>>0;
        event.dodged=b.seed/4294967296<p.dodge;
        if(!event.dodged)event.hurt=-health(b,-incoming);
      }else if(incoming){
        event.blocked=!final&&guarding;
        event.hurt=-health(b,-Math.ceil(incoming*(event.blocked?id==="guard"?.04:.2:1)));
      }
      if(b.burn&&b.boss&&!b.assisted){
        event.burn=-health(b,-Math.ceil(p.hp*.055));
        if(!b.assisted)b.burn--;
      }
      if(!b.stat&&b.rank===3&&charged&&!event.reflected)b.chains=stage(b)+1;
      if(!b.stat&&b.rank===1&&charged&&step===5)b.plates=2;
      if(!b.stat&&(!b.rank||b.rank===4)&&step===3&&!event.dodged&&!guarding&&!event.reflected&&!b.assisted)b.burn=2;
    }
    b.resolve=Math.min(100,b.resolve+(event.hit?12:0)+(event.hurt?7:0)+(event.blocked||event.reflected?charged?31:13:0));
  }
  if(b.rank&&stage(before)!==stage(b)){
    event.transition=stage(b);
    if(b.stat===6&&b.rank===5&&!b.assisted&&stage(b)===1)b.twins=[Math.ceil(b.boss/2),Math.floor(b.boss/2)];
    if(b.stat===6&&b.rank===5&&stage(b)===2)delete b.twins;
  }
  if(!b.boss)b.phase="victory";
  return {b,event};
}
export function settle(g,a,time){
  if(!playable(a)||a.battle.phase!=="victory"||a.battle.boss!==0||g.divine.active?.request!==a.request||
    g.divine.victories.some(v=>v.stat===a.stat&&v.rank===a.rank))throw Error("Victory already recorded or unavailable.");
  const divine=structuredClone(g.divine),monthly=structuredClone(g.monthly);
  const {xp,gold,seal}=guardian(a);
  const victory={...a,status:"sealed",seal,date:time,unassisted:!a.battle.assisted,
    masteryDate:a.battle.assisted?null:time,entitlement:{id:domains[a.stat].toLowerCase()+"-"+(a.rank+1),claimed:false},xp,gold};
  divine.victories.push(victory);divine.active=null;divine.revision++;
  divine.pending=a.request;
  award(divine);
  for(const q of monthly.history)if(q.id===a.goal)q.sealed=a.request;
  const adv={lv:g.lv,x:g.x};gain(adv,xp,true);
  return {...adv,gold:g.gold+gold,divine,monthly};
}
