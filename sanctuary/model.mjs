import { migrate, extras, shift } from "../rules.js";
export const species = ["Mosscap Scavenger","Cinderfang Whelp","Cavefang Direwolf","Tomb Moth","Gravekeeper Spider","Cryptbound Pegasus","Bog Bubble Slime","Mireback Toad","Venomroot Hydra","Snowpuff Hare","Rimeclaw Lynx","Glacierhorn Yeti","Coalimp","Ashen Hellhound","Infernal War Drake","Crownling Wyrm","Stormscale Drake","Elder Star Dragon"];
export const tiers = ["Common", "Uncommon", "Rare", "Epic", "Divine"];
export const config = {
  origins: [[100],[50,50],[25,25,50],[13,12,25,50],[6,7,12,25,50],[2,4,7,12,25,50]],
  chances: [701,220,65,14], boss: [2,3,4,5,10], wall: .005,
  pity: [[49,100],[40,10],[30,5],[20,2],[0,0]],
  slots: [0,100,500,1000,2500], hours: [6,12,24,72,168],
  dust: [5,15,50,200], quest: [5,15,30,60], daily: 180,
  prices: [[15,250,2],[60,900,7],[180,2500,18],[360,4500,32]],
};
const key = (id,tier) => id + "/" + tier;
export function upgrade(input) {
  const copy = structuredClone(input);
  if(!copy || !Array.isArray(copy.stats) || typeof copy.name!=="string")throw Error("Invalid hero");
  if (copy.version === 3) {
    const s=copy.sanctuary;
    if (!s?.owned || !Array.isArray(s.vault) || s.slots?.length!==5 ||
        !s.progress || !Array.isArray(s.reveals)) throw Error("Invalid Sanctuary save");
    const eggs=[...s.vault,...s.slots.filter(Boolean)];
    if(new Set(eggs.map(e=>e.uid)).size!==eggs.length||
       eggs.some(e=>!species[e.id]||!tiers[e.tier]||!Number.isInteger(e.uid))||
       Object.keys(s.owned).some(k=>!/^(?:[0-9]|1[0-7])\/[0-4]$/.test(k)))
       throw Error("Invalid Sanctuary collection");
    if(s.equipped&&(!s.owned[s.equipped]||s.equipped.endsWith("/4")&&Math.floor(parseInt(s.equipped)/3)>copy.won))s.equipped=null;
    return copy;
  }
  const g = migrate(copy);
  const owned = {};
  for (const id of g.pets) if (species[id-7])
    owned[key(id-7,0)] = { imported:true, count:0, discovered:null };
  g.sanctuary ??= {
    owned, favorites:[], cosmetics:[], titles:[], held:[], equipped: owned[key(g.pet-7,0)] ? key(g.pet-7,0) : null,
    vault: [], slots: config.slots.map(()=>null), priority:0, misses:0,
    serial:0, dust:0, reveals:[], claims:{},
    progress:{quests:0, legendary:0, active:0, streak:0, perfect:0},
  };
  for (const name of ["pets","pet","hat","wearHat","eggs","dust"]) delete g[name];
  if (g.run) {
    delete g.run.pets;
    delete g.run.eggs;
    g.run.finds ??= [];
  }
  g.version = 3;
  return g;
}

function pick(weights, rng) {
  let ticket = Math.floor(rng()*weights.reduce((a,b)=>a+b,0));
  const index = weights.findIndex(w => (ticket -= w) < 0);
  if (index < 0) throw Error("Invalid roll");
  return index;
}
export function egg(s, origin, source, rng, now) {
  const tier = pick(config.chances,rng);
  const id = 3*pick(config.origins[origin],rng) + Math.floor(rng()*3);
  return {uid:++s.serial,origin,source,tier,id,found:now};
}
// Invoke on the actual foe death transition. Only floor 5 currently has a boss.
export function defeat(s, run, foe, rng, now) {
  if (foe.kind !== 2 || run.bossRolled) return;
  run.bossRolled = true;
  const bonus = config.pity.find(([min])=>s.misses>=min)[1];
  if (rng()*100 >= config.boss[run.floor-1]+bonus) {
    s.misses++;
    return;
  }
  s.misses = 0;
  return secure(run, egg(s,run.world,"boss",rng,now));
}
function secure(run, item) {
  (run.finds ??= []).push(item);
  if(!run.pack)run.safeEgg ??= item.uid;
  return item.tier;
}
export function protect(run, uid) {
  if (run.finds?.some(e=>e.uid===uid)) run.safeEgg=uid;
}
export function settle(s, run, result) {
  for (const e of run.finds ?? [])
    if (result==="bank" || e.uid===run.safeEgg) s.vault.push(e);
  run.finds=[];
  delete run.safeEgg;
}
export function placeWall(s, run, width, rng) {
  if (run.search?.floor===run.floor) return;
  const board = run.tiles;
  const state = run.search = {floor:run.floor, seen:[]};
  if (rng() >= config.wall) return;
  const cells = [];
  board.forEach((tile,i)=>{
    if (tile==="#" && i>=width && i<board.length-width &&
        i%width && i%width!==width-1 &&
        [1,-1,width,-width].some(d=>board[i+d]===".")) cells.push(i);
  });
  if (!cells.length) return;
  state.at = cells[Math.floor(rng()*cells.length)];
  state.reward = egg(s,run.world,"wall",rng,null);
}
export function search(run, i, width, now) {
  const a = run.search;
  if (!a || run.tiles[i]!=="#" || a.seen.includes(i) ||
      Math.abs(run.pos%width-i%width)+Math.abs(Math.floor(run.pos/width)-Math.floor(i/width))!==1) return;
  a.seen.push(i);
  if (i===a.at && a.reward) {
    const item=a.reward;
    delete a.reward;
    return secure(run,{...item,found:now});
  }
}

const minute=60000;
export function start(s, uid, index, now) {
  const i=s.vault.findIndex(e=>e.uid===uid);
  if (i<0 || s.slots[index]!==null || s.progress.quests<config.slots[index]) return false;
  const [e]=s.vault.splice(i,1);
  s.slots[index]={...e,start:now,end:now+config.hours[e.tier]*60*minute,paid:0};
  return true;
}
export function speed(g,index,offer,currency,now) {
  const s=g.sanctuary, e=s.slots[index], price=config.prices[offer];
  if (!price || !e || e.tier===4 || !["dust","gold"].includes(currency)) return false;
  const payer=currency==="gold"?g:s;
  const cost=price[currency==="gold"?1:2];
  if (payer[currency]<cost || e.paid+price[0]>config.hours[e.tier]*30 ||
      e.end-now<price[0]*minute) return false;
  payer[currency]-=cost;
  e.end-=price[0]*minute;
  e.paid+=price[0];
  return true;
}
// Called once per accepted quest completion, using the game's day key.
export function reduce(s,day,event,difficulty,now) {
  if (s.day && day<s.day) return;
  if (s.day!==day) { s.day=day; s.used=0; s.events=[]; }
  if (s.events.includes(event)) return;
  s.events.push(event);
  const e=s.slots[s.priority];
  if (!e || e.end<=now) return;
  const delta=Math.min(config.daily*minute-s.used,config.quest[difficulty]*minute,e.end-now);
  e.end-=delta;
  s.used+=delta;
}
export function claim(s,index,now) {
  const e=s.slots[index];
  if (!e || e.end>now) return;
  const variant=key(e.id,e.tier);
  const duplicate=!!s.owned[variant];
  if (duplicate && e.tier===4) throw Error("Divine reservation conflict");
  const record=s.owned[variant] ??= {count:0,discovered:now};
  record.count++;
  const dust=duplicate?config.dust[e.tier]:0;
  s.dust+=dust;
  s.slots[index]=null;
  s.reveals.push({origin:e.origin,variant,uid:e.uid,duplicate,dust,count:record.count});
  milestones(s);
  return variant;
}


export const rewards=[
 ["Unwavering Resolve","streak",100],["Iron Discipline","streak",180],
 ["Eternal Resolve","streak",365,2],["Beyond Mortal Limits","streak",730,17],
 ["A Thousand Victories","quests",1000],["Relentless Pursuit","quests",2500],
 ["Living Legend","quests",5000,5],["Mythic Resolve","quests",10000,14],
 ["Legendary Discipline","legendary",250],["Ascendant","legendary",500,11],
 ["Perfect Season","perfect",100],["Master of Consistency","perfect",365,16]
];
const repeats=[["quests",10000,2500],["streak",730,365],["legendary",500,500]];
export function goals(s){
 const list=rewards.slice();
 for(const [metric,base,step] of repeats){
   let target=base+step;
   while(s.claims[metric+target])target+=step;
   list.push([metric+target,metric,target]);
 }
 return list;
}
export function divine(s,name,now,rng=Math.random){
 const goal=goals(s).find(([label])=>label===name);
 if(!goal || s.claims[name] || s.progress.active<100 || s.progress[goal[1]]<goal[2])return false;
 const reserved=new Set([...s.vault,...s.slots].filter(e=>e?.tier===4).map(e=>e.id));
 const available=species.map((_,i)=>i).filter(i=>!s.owned[key(i,4)]&&!reserved.has(i));
 const pool=available.filter(i=>!rewards.some(row=>row[3]===i));
 const choices=pool.length?pool:available;
 const id=available.includes(goal[3])?goal[3]:choices[Math.floor(rng()*choices.length)];
 s.claims[name]=true;
 if(id===undefined){s.held.push(name);return "Held for future cosmetics"}
 s.vault.push({uid:++s.serial,origin:6,source:"achievement",tier:4,id,found:now});
 return "Divine egg";
}
export const collection=[
 ["variants",1,"Companion Keeper"],["variants",5,"Forest Sanctuary",22],
 ["variants",10,"Wandering Fireflies",23],["species",18,"Beastmaster"],
 ["variants",25,"Enchanted Garden",24],["variants",45,"Arcane Constellations",25],
 ["variants",60,"Ancient Sanctuary",26],["variants",75,"Master Collector"],
 ["divine",18,"Keeper of the Celestials"],["variants",90,"Eternal Menagerie",27]
];
export function totals(s){
 const ids=Object.keys(s.owned).filter(k=>s.owned[k].count>0);
 return {variants:ids.length,species:new Set(ids.map(k=>k.split("/")[0])).size,
  divine:ids.filter(k=>k.endsWith("/4")).length};
}
function milestones(s){
 const t=totals(s);
 for(const [metric,num,label,item] of collection)if(t[metric]>=num){
  if(item!==undefined&&!s.cosmetics.includes(item))s.cosmetics.push(item);
  if((item===undefined||item===27)&&!s.titles.includes(label))s.titles.push(label);
 }
}
export function completed(g,diff,id,now){
 const s=g.sanctuary,p=s.progress;
 p.quests++;
 if(diff===3)p.legendary++;
 if(!p.last || p.last<g.day){p.active++;p.last=g.day}
 if(s.day!==g.day)s.done=[];
 reduce(s,g.day,id,diff,now);
 s.done??=[];
 if(!s.done.includes(id))s.done.push(id);
 if(s.done.length===3){
   p.chain=p.chainDay===shift(g.day,-1)?p.chain+1:1;
   p.chainDay=g.day;p.streak=Math.max(p.streak,p.chain);
 }
 const scheduled=[...g.board,...extras(g)];
 if(p.perfectDay!==g.day && scheduled.length && scheduled.every(q=>s.done.includes(q.id))){
   p.perfectDay=g.day;p.perfect++;
 }
}
export function equip(g,k){
 const s=g.sanctuary;
 if(k===s.equipped){s.equipped=null;return true}
 if(!s.owned[k]||k.endsWith("/4")&&Math.floor(Number(k.split("/")[0])/3)>g.won)return false;
 s.equipped=k;
 return true;
}
export function showcase(g){
 const s=g.sanctuary;
 if(!s.equipped)return null;
 return {variant:s.equipped,background:s.bg??null,effect:s.fx??null};
}
