import {item} from "./items.mjs";
import {now} from "./sanctuary/time.mjs";

export const limit=5;
const kinds=["potions","ether"];
export function remaining(g,world){
  return Math.max(0,Math.ceil(((g.dungeonRest?.[world]||0)-now())/1000));
}
export function loadout(g){
  const pick=g.potionPlan||g;
  const potions=Math.max(0,Math.min(limit,g.potions||0,pick.potions||0));
  const ether=Math.max(0,Math.min(limit-potions,g.ether||0,pick.ether||0));
  return {potions,ether};
}
export function adjust(g,n){
  if(g.run||![0,1,2,3].includes(n))return false;
  const plan=loadout(g),key=kinds[n>>1];
  plan[key]+=n%2?1:-1;
  if(plan[key]<0||plan[key]>g[key]||plan.potions+plan.ether>limit)return false;
  g.potionPlan=plan;
  return true;
}
export function cabinet(g,button){
  const plan=g.run?.pack||loadout(g),total=plan.potions+plan.ether;
  const controls=kinds.map((key,i)=>{
    const label=i?"Ether":"Health",n=plan[key];
    const control=(plus)=>button(2*i+Number(plus),plus?"+":"−",plus?total>=limit||n>=g[key]:!n,label);
    return '<div class="supplyLine"><div><b>'+item(i?"ether":"potion")+label+'</b><small>'+(i?"Restore MP":"Heal 30")+' · '+g[key]+' stored</small></div>'+
      (g.run?"":control(false))+'<strong>'+n+'</strong>'+(g.run?"":control(true))+'</div>';
  }).join("");
  return '<div class="provisions"><div class="line"><b>'+(g.run?"In the field":"Potion loadout")+'</b><span>'+total+' / 5</span></div>'+
    controls+'<small>'+(g.run?"Finish the expedition to change your pack.":"Choose from your house cabinet. Drinking in battle costs a turn. Unused bottles return home.")+'</small></div>';
}
// Session-only summary. The saved deadline remains authoritative.
const reports=new WeakMap();
export const defeat=g=>reports.get(g);
export function depart(g,r){
  reports.delete(g);
  r.pack=loadout(g);
  r.bottles={potions:0,ether:0};
  for(const key of kinds)g[key]-=r.pack[key];
  // A small capped adjustment is fixed on entry, even after a reload.
  r.pressure=Math.min(.08,Math.max(0,g.lv-1-r.world*5)*.01);
}
export function unpack(g,r,death){
  for(const key of kinds)g[key]+=r.pack[key]+(death?0:r.bottles[key]);
  if(death){
    (g.dungeonRest??={})[r.world]=now()+1800000;
    reports.set(g,{world:r.world,floor:r.floor,gold:r.gold,xp:r.xp,gear:r.items.length,
      eggs:r.finds.length,materials:r.herbs+Object.values(r.cargo||{}).reduce((n,v)=>n+v,0),
      bottles:r.bottles.potions+r.bottles.ether,returned:r.pack.potions+r.pack.ether,
      enemy:r.foes.find(e=>e.pos===r.fight)?.species});
  }
}
