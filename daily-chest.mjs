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
    const world=pick(cleared),ticketSlot=rng()*slots.length,slot=Math.floor(ticketSlot);
    const grade=tier===4?3:Math.min(3,tier-1+pick(2));
    const gear=W.rewardItem(g,W.themes[world]+" "+slots[slot],slot,grade,world,()=>ticketSlot-slot);
    next.gear.push(gear);loot.push({kind:"gear",world,slot:gear.slot,grade,...(gear.armorId?{armorId:gear.armorId,name:gear.name}:{}),...(gear.weaponId?{weaponId:gear.weaponId,name:gear.name}:{}),n:1});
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
function prize({kind,n,id,world,slot,grade,weaponId,armorId,name:awarded},i){
  let sprite=item(kind),name=labels[kind];
  if(kind==="material"){sprite=material(id);name=W.materials[id]}
  if(kind==="egg")name=tiers[grade]+" egg";
  if(kind==="gear"){
    sprite=equipment({slot,tier:grade,weaponId,armorId});
    name=rarity[grade]+" "+(awarded||W.themes[world]+" "+slots[slot]);
  }
  return '<li style="--i:'+i+'"><span>'+sprite+'</span><b>'+name+'</b><strong>×'+n+'</strong></li>';
}
// The lid and box are two clipped layers of the existing loot stamp.
function chest(){
  const stamp=item("loot");
  return '<span aria-hidden="true" class="coffer"><i></i>'+stamp+stamp+'</span>';
}
// Valley scale: two scenery pixels per sprite pixel, anchored on the stone base.
function valleyChest(open){
  const band=x=>`<g transform="translate(${x} 0)">
    <path fill="#472031" d="M0 23h6v15H0z"/>
    <path fill="#b65a24" d="M1 24h4v13H1z"/>
    <path fill="#f0a436" d="M1 24h3v12H1z"/>
    <path fill="#ffe18b" d="M1 24h1v11H1z"/>
    <path fill="#783122" d="M2 27h2v2H2zm0 6h2v2H2z"/>
    <path fill="#fff1ad" d="M2 27h1v1H2zm0 6h1v1H2z"/>
  </g>`;
  const strap=x=>`<g transform="translate(${x} 0)">
    <path fill="#57202a" d="M0 21V11h1V8h2V6h6v2H7v3H6v10z"/>
    <path fill="#c36a27" d="M1 20v-9h1V8h2V7h3v1H6v3H5v9z"/>
    <path fill="#ffc354" d="M1 18v-7h1V9h3v2H4v7z"/>
    <path fill="#fff3b4" d="M2 10h3v1H2zm-1 2h1v4H1z"/>
    <path fill="#80371d" d="M2 16h2v2H2z"/>
  </g>`;
  return `<svg class="valleyChest" viewBox="0 0 54 42" shape-rendering="crispEdges" aria-hidden="true">
    <ellipse cx="27" cy="38" rx="25" ry="3" fill="#211628" opacity=".65"/>
    <path fill="#22142a" d="M4 20h46v19H4z"/>
    <path fill="#642433" d="M5 22h44v15H5z"/>
    <path fill="#ae4924" d="M6 23h42v4H6zm0 5h42v4H6zm0 5h42v3H6z"/>
    <path fill="#d57130" d="M6 24h34v2H6zm0 4h40v2H6zm0 5h32v1H6z"/>
    <path fill="#ef9642" d="M14 28h5v1h-5zm17 1h7v1h-7zm-15 4h9v1h-9z"/>
    ${band(7)}${band(41)}
    <g transform="translate(0 ${open?-5:0})">
      <path fill="#231427" d="M3 22V11h1V9h2V7h2V5h38v2h2v2h2v2h1v11z"/>
      <path fill="#873125" d="M5 20v-9h1V9h2V7h38v2h2v2h1v9z"/>
      <path fill="#c85a23" d="M6 18v-7h1V9h2V7h35v2h2v2h2v7z"/>
      <path fill="#f19538" d="M7 12V9h2V8h34v1h2v3zm0 3h39v1H7z"/>
      <path fill="#ffcc69" d="M9 8h31v1H9zm7 2h14v1H16z"/>
      <path fill="#762634" d="M6 13h42v1H6z"/>
      ${strap(7)}${strap(41)}
      <path fill="#622337" d="M4 18h46v3H4z"/>
      <path fill="#ffba48" d="M4 19h46v1H4z"/>
    </g>
    ${open?'<path fill="#221329" d="M4 17h46v6H4z"/><path fill="#84442b" d="M6 18h42v1H6z"/>':""}
    <path fill="#ffb645" d="M5 23h44v1H5z"/>
    <path fill="#32172a" d="M22 19h10v2h1v7h-2v2h-8v-2h-2v-7h1z"/>
    <path fill="#c16a27" d="M23 20h8v2h1v5h-2v2h-6v-2h-2v-5h1z"/>
    <path fill="#ffce57" d="M23 21h7v6h-7z"/>
    <path fill="#fff4bc" d="M23 20h7v1h-7zm-1 2h2v3h-2z"/>
    <path fill="#432031" d="M26 22h2v2h1v3h-4v-3h1z"/>
  </svg>`;
}
export function shortcut(g,still){
  const opened=g.chest>=g.day;
  return '<button class="hot low right dailyBox '+(opened?"opened":still?"":"waiting")+'" data-a="chest" '+(opened?"disabled":"")+'>'+
    valleyChest(opened)+'<span class="sign">'+(opened?"Opened":"Daily Chest")+'</span></button>';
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
