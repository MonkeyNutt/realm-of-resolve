import {guardian} from "./domains.mjs";
import {stage} from "./might.mjs";
const runes=["Quill","Moon","Thread","Eye","Mirror","Iris"];
const rhythms=["AB","AAB","ABA","BAA","ABB","ABBA"];
const wind=["ABA","AAB","ABBA","BABA","AABA","ABABBA"];
const signs=["Dawn","Raven","Sol / Nox","Thorn","Choir","Eclipse"];
const fate=["Card","Thread","Tail","Die","Oracle","World"];
export function pattern(b){
  const {stat:s,turn:t,rank:r}=b,p=stage(b),i=Math.floor(t/3);
  const charge=t%3===2;
  let label,defend=false;
  if(s===1){
    defend=[false,b.growth>=2,i%2===0,t%6===3,t%3===0,p===1||p===2&&t%2===1][r];
    label=["Bud +"+Math.ceil(b.max*.012)+" HP","Roots "+b.growth+"/3",i%2?"Low tide":"High tide","Black pollen","Live embers",["Canopy","Falling bark","New sprout"][p]][r];
  }else if(s===2){
    const path=wind[r],at=(t+p)%path.length;
    defend=path[p?path.length-1-at:at]==="B";
    label=["Wind","Paw","Ring","Wing","Rod","Wake"][r]+" "+(at+1)+"/"+path.length;
    const next=(at+1)%path.length;
    label+=" / next "+(t%3===1||path[p?path.length-1-next:next]==="B"?"guard":"strike");
  }else if(s===3){
    const key=(r===4?b.memory||"AB":rhythms[r]);
    const at=t%key.length;
    defend=key[p?key.length-1-at:at]==="B";
    label=runes[r]+" "+(p?key.split("").reverse().join(""):key)+" / "+(at+1);
  }else if(s===4){
    const seq=r===3&&b.decree?"ABB":rhythms[r],at=(b.chain||0)%seq.length;
    defend=seq[p?seq.length-1-at:at]==="B";
    label=(p?"Reverse ":"")+seq+" "+(at+1)+"/"+seq.length;
  }else if(s===5){
    label=fate[r]+" "+(1+b.seed%6)+" / "+(b.odds||50)+"% surge";
  }else{
    defend=b.balance>0||!b.balance&&(t+r+p)%2===1;
    label=signs[r]+" "+(b.balance>0?"Light +"+b.balance:b.balance<0?"Dark +"+(-b.balance):"Balanced");
  }
  return {defend:charge||defend,label};
}
export function predict(b){
  const m=guardian(b),p=pattern(b),t=b.turn;
  if(t%3===2)return m.specials[stage(b)]+" · Guard or counter!";
  if(t%3===1)return "Charging · "+m.specials[stage(b)]+" next";
  return m.attacks[Math.floor(t/3)%m.attacks.length]+" · "+(p.defend?"Brace":"Attack");
}
export function choice(b){
  const p=pattern(b);
  return p.label+" / "+(b.stat===5&&b.turn%3!==2?"Attack or play safe":p.defend?"Brace":"Strike");
}
export function tactic(b,id,before,e,guarding){
  const p=pattern(before),block=guarding||id==="counter",s=b.stat,r=b.rank;
  const match=p.defend?block:e.hit>0;
  const result={scale:1};
  if(s===1){
    b.growth=block?0:Math.min(3,b.growth+1);
    if(r===2&&block&&p.defend)b.mp=Math.min(b.p.mp,b.mp+4);
    if(r===3&&!match&&p.defend)b.burn=2;
    if(!match&&before.turn%3!==2){
      const cap=Math.ceil(b.max*(1-stage(before)/guardian(b).phases));
      const regen=Math.min(cap-b.boss,Math.ceil(b.max*.012));
      if(regen>0){b.boss+=regen;e.note="Regrew "+regen+" HP"}
    }
    if(r===1)result.scale+=b.growth*.07;
    if(r===4&&match&&p.defend)b.ward=1;
  }
  if(s===2&&match)b.ward=1;
  if(s===3){
    if(r===4)b.memory=((b.memory||"AB")+(block?"B":"A")).slice(-2);
    b.chain=match?b.chain+1:0;
    if(b.chain>=2){b.ward=1;b.chain=0}
  }
  if(s===4){
    if(id==="decree"){b.decree=!b.decree;b.chain=0;e.note=b.decree?"Oath ABB":"Oath BAA"}
    else b.chain=match?b.chain+1:0;
    if(b.chain>=rhythms[r].length){
      b.chain=0;b.ward=2;b.resolve=Math.min(100,b.resolve+24);e.note="Oath kept";
    }
  }
  if(s===5){
    if(id==="safe"){
      e.note=["Card held","Thread cut","Tails pinned","Die kept","Tomorrow woven","Branch preserved"][r];
      b.odds=Math.min(95,b.odds+[10,20,15,8,12,18][r]);
      if(r===2)b.pin=2;
      if(r>=4)b.ward=1;
    }else if(id==="reroll"){
      b.rerolled=true;b.odds=35+(b.seed%6)*10;
      e.note="Surge "+b.odds+"%";result.scale*=.5;
    }
    else if(e.hit){
      const lucky=b.seed/4294967296<b.odds/100;
      e.hit=Math.ceil(e.hit*(lucky?2.3:.8));e.note=lucky?"Surge":"Glancing hit";
      if(b.pin)b.pin--;else b.odds=lucky?35:Math.min(90,b.odds+5*(r+1));
    }
  }
  if(s===6){
    b.balance=Math.max(-3,Math.min(3,b.balance+(block?-1:1)));
    if(!b.balance){b.ward=1;b.resolve=Math.min(100,b.resolve+14);e.note="In harmony"}
    if(b.twins){
      const side=id==="shade"?1:0,k=b.twins[side]?side:1-side;
      if(before.lastSide!==k)e.hit=Math.ceil(e.hit*1.35);
      e.hit=Math.min(e.hit,b.twins[k]);b.twins[k]-=e.hit;
      if(e.hit)b.lastSide=k;
    }
  }
  if(match){
    b.resolve=Math.min(100,b.resolve+6);
    if(block)result.scale*=.6;
    if(e.hit&&!b.twins&&s!==5)e.hit=Math.ceil(e.hit*1.25);
  }
  if(b.ward&&before.turn%3===2){result.scale*=.55;b.ward--}
  e.hit=Math.min(e.hit,b.boss);
  return result.scale;
}
