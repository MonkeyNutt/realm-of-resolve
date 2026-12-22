// Staged separately until all consumers can read v3. No live save writes.
import { migrate, pets } from "../rules.js";
export const species = pets.slice(7, 25);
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
  if (copy.version === 3) return copy;
  const g = migrate(copy);
  const owned = {};
  for (const id of g.pets) if (species[id-7])
    owned[key(id-7,0)] = { imported:true, count:0, discovered:null };
  g.sanctuary ??= {
    owned, equipped: owned[key(g.pet-7,0)] ? key(g.pet-7,0) : null,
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
function egg(s, origin, source, rng, now) {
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
  run.safeEgg ??= item.uid;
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
  s.reveals.push({variant,uid:e.uid,duplicate,dust,count:record.count});
  return variant;
}
