import {equipment,item,material} from "./items.mjs";
import {slots,rarity} from "./rules.js";
import * as W from "./workshop.mjs";
import {egg,tiers} from "./sanctuary/model.mjs";

export const ranks=["Normal","Uncommon","Rare","Epic","Legendary"];
const colors=["#ffe1a0","#77f49b","#61bcff","#d189ff","#ffd039"];
const ranges=[[2,3],[3,4],[3,5],[4,5],[5,6]];
const labels={gold:"Gold",dust:"Companion dust",potion:"Health potion",ether:"Ether",herb:"Herb"};
export function roll(g,time,rng=Math.random){
  if(!g.day||g.chest>=g.day)return null;
  const pick=n=>Math.floor(rng()*n);
  const ticket=pick(1000),tier=[850,950,990,999,1000].findIndex(n=>ticket<n);
  const [lo,hi]=ranges[tier],count=lo+pick(hi-lo+1);
  const cleared=Math.max(0,Math.min(W.themes.length,Math.floor(g.won||0)));
  const unlocked=Math.min(W.pools.length,cleared+1);
  const next=structuredClone(g),loot=[];
  const s=next.sanctuary;
  if(cleared&&(tier===4||tier>=2&&rng()<(tier===3?.35:.15))){
    const world=pick(cleared),slot=pick(slots.length);
    const grade=tier===4?3:Math.min(3,tier-1+pick(2));
    const gear=W.item(W.themes[world]+" "+slots[slot],slot,grade,world);
    next.gear.push(gear);loot.push({kind:"gear",world,slot,grade,n:1});
  }
  if(tier>=2&&rng()<[0,0,.01,.025,.05][tier]){
    const e=egg(s,pick(unlocked),"daily",rng,time);
    s.vault.push(e);loot.push({kind:"egg",grade:e.tier,n:1});
  }
  const pool=["gold","dust","material","potion","ether","herb"];
  while(loot.length<count){
    const kind=pool.splice(pick(pool.length),1)[0];
    let n=1,id;
    if(kind==="gold"){n=5+tier*3+pick(6);next.gold+=n}
    if(kind==="dust"){n=1+pick(1+tier);s.dust+=n}
    if(kind==="material"){
      id=pick(unlocked)*3+(tier>=2&&rng()<.08?2:pick(2));
      n=tier>=2&&id%3!==2?2:1;
      W.add(W.state(next).stock,id,n);
    }
    if(kind==="potion")next.potions++;
    if(kind==="ether")next.ether++;
    if(kind==="herb")next.herbs++;
    loot.push({kind,n,id});
  }
  next.chest=g.day;
  next.dailySupply={day:g.day,tier,loot};
  return next;
}
function prize({kind,n,id,world,slot,grade},i){
  let sprite=item(kind),name=labels[kind];
  if(kind==="material"){sprite=material(id);name=W.materials[id]}
  if(kind==="egg")name=tiers[grade]+" egg";
  if(kind==="gear"){
    sprite=equipment({slot,tier:grade});
    name=rarity[grade]+" "+W.themes[world]+" "+slots[slot];
  }
  return '<li style="--i:'+i+'"><span>'+sprite+'</span><b>'+name+'</b><strong>×'+n+'</strong></li>';
}
// The lid and box are two clipped layers of the existing loot stamp.
function chest(){
  const stamp=item("loot");
  return '<span aria-hidden="true" class="coffer"><i></i>'+stamp+stamp+'</span>';
}
export function shortcut(g,still){
  const opened=g.chest>=g.day;
  return '<button class="hot low right dailyBox '+(opened?"opened":still?"":"waiting")+'" data-a="chest" '+(opened?"disabled":"")+'>'+
    chest()+'<span class="sign">'+(opened?"Opened":"Daily Chest")+'</span></button>';
}
export function reveal(receipt,{fx,still,finish,recover=false}){
  if(document.querySelector("#dailyLoot"))return;
  const dialog=document.createElement("dialog");
  dialog.id="dailyLoot";dialog.className=still?"quiet":"";
  dialog.setAttribute("aria-labelledby","dailyTitle");
  dialog.innerHTML='<div class="supplyScene"><h2 id="dailyTitle">Daily Chest</h2><div class="supplyRank" aria-live="polite"></div>'+
    '<button class="breakSeal" aria-label="Tap chest">'+chest()+'</button><div class="tapCount"></div>'+
    '<ul></ul><button class="action collectSupply" hidden>Continue</button></div>';
  document.body.append(dialog);
  const q=s=>dialog.querySelector(s),lid=q(".breakSeal"),done=q(".collectSupply");
  let stage=1,rank=0;
  function show(i){
    rank=i;dialog.style.setProperty("--light",colors[i]);q(".supplyRank").textContent=ranks[i];
    if(!still&&i)lid.animate([{transform:"scale(1.14)"},{transform:"scale(1)"}],290);
  }
  const count=()=>q(".tapCount").textContent="Tap to open · "+stage+" / 3";
  function opened(){
    lid.classList.add("opened");lid.disabled=true;
    q(".tapCount").textContent="3 / 3 · Rewards saved";
    q("ul").innerHTML=receipt.loot.map(prize).join("");
    done.hidden=false;done.focus({preventScroll:true});
  }
  dialog.oncancel=e=>e.preventDefault();
  done.onclick=()=>{
    try{finish();dialog.close();dialog.remove()}
    catch{q(".tapCount").textContent="Could not save. Tap Continue to retry."}
  };
  lid.onclick=async()=>{
    if(stage===3)return;
    if(++stage===2){
      lid.classList.add("cracked");count();fx("equip");
      if(receipt.tier)show(1);
      return;
    }
    lid.disabled=true;q(".tapCount").textContent="3 / 3";
    const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
    await wait(still?80:320);
    while(rank<receipt.tier){
      show(rank+1);fx("water");await wait(still?180:440);
    }
    fx("chest");opened();
  };
  show(recover?receipt.tier:0);count();dialog.showModal();
  if(recover)opened();else lid.focus({preventScroll:true});
}
