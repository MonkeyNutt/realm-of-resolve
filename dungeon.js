import * as Spikes from "./spikes.mjs";
import {dress,bossArmor} from "./armor-loot.mjs";
import {depart,unpack,remaining} from "./provisions.mjs";
import {extraction} from "./guild-life.mjs";
import * as Wk from "./workshop.mjs";
import * as Sanctuary from "./sanctuary/model.mjs";
import { derived, skills, gain, slots } from "./rules.js";
export const worlds = [
  [
    "Goblin Caves",
    "Briar",
    "Moss slime",
    "Cave imp",
    "Goblin King",
    "#77c963",
    "Ambush on turn 2",
  ],
  [
    "Forgotten Crypt",
    "Bone",
    "Grave bat",
    "Hollow knight",
    "Skeleton Lord",
    "#a898dc",
    "Drain life",
  ],
  [
    "Poison Swamp",
    "Viper",
    "Bog slime",
    "Marsh fang",
    "Ancient Hydra",
    "#a6d043",
    "Venom pierces armor",
  ],
  [
    "Frozen Ruins",
    "Glacier",
    "Ice bat",
    "Rime knight",
    "Frost Giant",
    "#81ddf9",
    "Siphon mana",
  ],
  [
    "Infernal Fortress",
    "Cinder",
    "Fire slime",
    "Ember imp",
    "Demon General",
    "#ff6943",
    "Grow stronger each turn",
  ],
  [
    "Dragon’s Keep",
    "Solar",
    "Ash bat",
    "Drake knight",
    "Elder Dragon",
    "#ffbb48",
    "Alternate double strikes",
  ],
];
export const relics = Wk.relics;
export const W = 17,
  H = 13,
  dirs = [1, -1, W, -W],
  dist = (a, b) =>
    Math.abs((a % W) - (b % W)) +
    Math.abs(Math.floor(a / W) - Math.floor(b / W));
export function rand(r) {
  r.seed = (Math.imul(1664525, r.seed) + 1013904223) >>> 0;
  return r.seed / 4294967296;
}
const roll = (r, n) => Math.floor(rand(r) * n);
export function reveal(r) {
  for (let i = 0; i < W * H; i++) if (dist(r.pos, i) <= 4) r.seen[i] = true;
}
export function floor(r) {
  r.tiles = Array(W * H).fill("#");
  r.seen = [];
  r.foes = [];
  r.fight = null;
  r.safe = 0;
  r.logs = ["Find the stairs. Search cracked walls."];
  let rooms = [];
  for (let j = 0; j < 4; j++) {
    let x = 1 + (j % 2) * 8 + roll(r, 2),
      y = 1 + (j >> 1) * 6 + roll(r, 2),
      w = 4 + roll(r, 3),
      h = 3 + roll(r, 2);
    for (let i = 0; i < w; i++)
      for (let k = 0; k < h; k++) r.tiles[x + i + (y + k) * W] = ".";
    rooms.push(x + 1 + (y + 1) * W);
  }
  function join(a, b) {
    let vert = roll(r, 2);
    while (a !== b) {
      let dx = (b % W) - (a % W),
        dy = Math.floor(b / W) - Math.floor(a / W);
      a += dy && (!dx || vert) ? W * Math.sign(dy) : Math.sign(dx);
      r.tiles[a] = ".";
    }
  }
  join(rooms[0], rooms[1]);
  join(rooms[0], rooms[2]);
  join(rooms[1 + roll(r, 2)], rooms[3]);
  if (roll(r, 2)) join(rooms[2], rooms[3]);
  r.trail = null;
  r.pos = rooms[0];
  r.exit = rooms[3];
  r.tiles[r.exit] = ">";
  let open = r.tiles
    .map((_, i) => i)
    .filter(
      (i) => r.tiles[i] === "." && dist(i, r.pos) > 2 && !rooms.includes(i),
    );
  for (let c of ["$", "$", "!", "!"])
    r.tiles[open.splice(roll(r, open.length), 1)[0]] = c;
  let secret = r.tiles
    .map((_, i) => i)
    .filter(
      (i) =>
        i % W > 0 &&
        i % W < W - 1 &&
        i >= W &&
        i < W * (H - 1) &&
        r.tiles[i] === "#" &&
        dirs.some((d) => r.tiles[i + d] === "."),
    );
  Wk.sites(r,open);
  r.tiles[secret[roll(r, secret.length)]] = "?";
  for (let j = 0; j < (r.floor === 5 ? 3 : 2); j++) {
    let lv = r.world * 5 + r.floor,
      max = (16 + lv * 4) * (j === 2 ? 2 : 1);
    r.foes.push({ pos: rooms[j + 1], kind: j, lv, hp: max, max, turn: 0 });
  }
  Spikes.place(r,W);
  reveal(r);
}
export function start(g, world, seed = Math.random() * 4294967296, layout = floor, width = W) {
  if (!Number.isInteger(world) || remaining(g,world) || g.run || world > Math.min(5, g.won) || world < 0 || g.energy < 10)
    return false;
  let p = derived(layout===floor?g:{...g,role:0});
  g.energy -= 10;
  g.run = {
    seed: seed >>> 0,
    world,
    floor: 1,
    hp: p.hp,
    mp: p.mp,
    base: g.gold,
    gold: 0,
    items: [],
    finds: [],
    herbs: 0,
    xp: 0,
    kills: [],
    depth: 0,
    turn: 0,
  };
  g.sanctuary ??= Sanctuary.upgrade(g).sanctuary;
  if(layout!==floor)depart(g,g.run);
  layout(g.run);
  Sanctuary.placeWall(g.sanctuary,g.run,width,()=>rand(g.run));
  return true;
}
export function gear(r, luck = 1, boss = false) {
  let n = rand(r) + Math.min(0.09, luck * 0.003) + (boss ? 0.17 : 0),
    tier = n > 0.92 ? 3 : n > 0.72 ? 2 : n > 0.42 ? 1 : 0;
  let slot = boss ? 5 : roll(r, slots.length),
    set = worlds[r.world][1];
  return {
    set,
    slot,
    tier,
    stat: roll(r, 7),
    power: 0, cosmetic:true, world:r.world, unique:boss,
    lv: 1 + 2 * r.world,
    up: 0,
    name: boss ? relics[r.world] : set + " " + slots[slot],
  };
}
import {drop} from "./weapon-loot.mjs";
// Derive a separate stream from the original gear ticket. Do not advance
// the expedition's egg, material or map sequence for weapon selection.
export function equipmentDrop(g,type,ticket){
 const r=g.run;
 let n=(ticket*4294967296)>>>0;
 n=Math.imul(n^(n>>>16),0x7feb352d);
 n=Math.imul(n^(n>>>15),0x846ca68b);
 const stream={seed:(n^(n>>>16))>>>0};
 const d=drop(g,type,rand(stream),rand(stream),rand(stream));
 let bonus="";
 if(type==="boss"&&r.floor===5&&!r.armorRolled){
  r.armorRolled=true;
  const armor=bossArmor(g,rand(stream),rand(stream),rand(stream));
  if(armor){r.items.push(armor);bonus=" · "+armor.name+" (extract to keep)"}
 }
 if(!d)return bonus;
 const it=Wk.weapon(d,r.world);
 if(d.group==="relic")it.unique=true;
 r.items.push(it);
 return " · "+it.name+bonus;
}
export function loot(g,type,luck,hidden=false){
 const r=g.run,ticket=rand(r);
 let msg=equipmentDrop(g,type,ticket);
 if(ticket<(type==="chest"?(hidden?.15:.09):.035)){
   const raw=gear(r,luck);
   const it=dress(g,raw,rand({seed:r.seed^0x394ad8b9}),true);
   if(it.slot!==5){r.items.push(it);msg+=" · "+it.name}
 }
 return msg;
}
export function ready(r) {
  return !r.fight && r.pos === r.exit && !r.foes.some((e) => e.kind === 2 || e.mini&&!e.wandering || e.mandatory);
}
export function finish(g, result) {
  let r = g.run;
  if (!r) return "";
  if (result === "bank" && !ready(r)) return "";
  const retreat=result==="retreat"&&!!r.pack;
  if(r.pack){
    if(retreat&&r.fight)return "Escape combat before retreating.";
    if(!["death","retreat","bank"].includes(result))return "";
    unpack(g,r,result==="death");
    if(result==="death"){
      g.run=null;
      return "Defeated · Expedition loot lost · Return in 30 min";
    }
    if(r.head&&!g.expeditions.heads.includes(r.world))g.expeditions.heads.push(r.world);
    for(const title of r.honors||[])g.expeditions.titles.push(title);
  }
  const hadProtected = !!r.safeEgg;
  if (g.sanctuary) Sanctuary.settle(g.sanctuary,r,retreat?'bank':result);
  g.run = null;
  if (!retreat && result !== "bank") {
    let loss =
      result === "death" ? Math.min(g.gold, Math.floor(r.base * 0.1)) : 0;
    g.gold -= loss;
    return (
      (result === "death" ? "Defeated. −" + loss + " gold." : "Retreated.") +
      (hadProtected ? " Protected egg kept. Other loot lost." : " Run loot lost.")
    );
  }
  g.gold += r.gold;
  if(!retreat)extraction(g,r);
  Wk.bank(g,r,!retreat);
  if(g.expeditions)for(const it of r.items)
    if(it.unique&&!r.honors?.includes(it.name)&&!g.expeditions.relics.includes(it.name))g.expeditions.relics.push(it.name);
  g.herbs += r.herbs;
  r.kills.forEach((i) => g.kills[i]++);
  if(!retreat)g.depth = Math.max(g.depth, r.world * 5 + r.floor);
  if (!retreat && r.floor === 5) g.won = Math.max(g.won, r.world + 1);
  const xp=r.xp+(retreat?0:10);
  let levels = gain(g, xp, true);
  g.points += levels;
  return `${retreat?"Retreated!":r.floor === 5 ? "Victory!" : "Extracted!"} +${r.gold} gold · +${xp} XP · ${r.items.length} gear · ${Wk.count(r.cargo)} materials${levels ? " · Level up!" : ""}`;
}
export function descend(g,layout=floor,width=W) {
  let r = g.run;
  if (!ready(r) || r.floor === 5) return;
  r.floor++;
  r.xp += r.expedition?2:10;
  layout(r);
  Sanctuary.placeWall(g.sanctuary,r,width,()=>rand(r));
  let p = derived(g);
  r.hp = Math.min(p.hp, r.hp + 15);
  r.mp = p.mp;
}
// Carve a small optional cache behind a cracked wall without disturbing egg cells.
function uncover(r){
  for(const dx of [-1,1])for(const dy of [-W,W]){
    const cells=[r.pos+dx,r.pos+dy,r.pos+dx+dy];
    if(cells.every(i=>i>W&&i<W*(H-1)&&i%W>0&&i%W<W-1&&
      r.tiles[i]==="#"&&i!==r.search?.at)){
      for(const i of cells)r.tiles[i]=".";
      r.tiles[cells[2]]="$";
      reveal(r);
      return "Hidden storehouse! ";
    }
  }
  return "";
}
function rewardEnemy(g,e){
  const r=g.run,p=derived(g);
  let msg;
  r.foes.splice(r.foes.indexOf(e), 1);
  let boss = e.kind === 2,
    gold = Math.ceil(
      (8 + e.lv) * (boss ? 4 : 1) * (g.role === 11 ? 1.25 : 1),
    );
  r.gold += gold;
  r.xp += boss ? 55 : 20;
  r.kills.push(r.world * 3 + e.kind);
  msg = "Victory! +" + gold + " gold";
  msg+=" · "+Wk.cargo(r,boss?2:roll(r,2));
  msg+=boss?equipmentDrop(g,"boss",rand(r)):loot(g,e.mini?"mini":e.species%12>=8?"elite":"regular",p.luck);
  if (boss) {
    g.sanctuary ??= Sanctuary.upgrade(g).sanctuary;
    const tier = Sanctuary.defeat(g.sanctuary,r,e,()=>rand(r),Date.now());
    if (tier !== undefined) msg += " · " + Sanctuary.tiers[tier] + " egg!";
  }
  return msg;
}
export function spikeTick(g,delta,fx){
  return Spikes.advance(g.run,delta,W,()=>derived(g).hp,e=>rewardEnemy(g,e),fx);
}
export function move(g, d) {
  let r = g.run;
  if (!r || r.fight || ![0, ...dirs].includes(d)) return "";
  let next = r.pos + d,
    t = r.tiles[next];
  if (t === "#" && r.search) {
    const tier = Sanctuary.search(r,next,W,Date.now());
    return tier === undefined ? "" : Sanctuary.tiers[tier] + " egg!";
  }
  if (t === "#" || !t) return "";
  r.turn++;
  let hit = r.foes.find((e) => e.pos === next);
  if (hit) {
    r.fight = hit.pos;
    return "Battle";
  }
  if (d) r.trail = r.pos;
  r.pos = next;
  reveal(r);
  let msg = Wk.gather(r,dist);
  if(Spikes.plate(t))msg+=Spikes.player(r,W,derived(g).hp);
  if (t === "$" || t === "?") {
    if(t==="?")msg+=uncover(r);
    msg+=loot(g,"chest",derived(g).luck,t==="?");
    r.herbs++;
    r.gold+=6;
    msg+=" "+Wk.cargo(r,t==="?"?2:roll(r,2),t==="?"?2:1)+" · herb · 6 gold";
  }
  if (t !== ">"&&!Spikes.plate(t)) r.tiles[next] = ".";
  if (msg) r.logs.unshift(msg);
  if (r.safe > 0) {
    r.safe--;
    return msg;
  }
  for (let e of [...r.foes]) {
    let distance = dist(e.pos, r.pos);
    if (distance === 1) {
      r.fight = e.pos;
      return "Battle";
    }
    if (e.kind === 2 || rand(r) < Math.min(0.4, derived(g).speed * 0.015))
      continue;
    let opts = dirs
      .map((n) => e.pos + n)
      .filter((i) => (r.tiles[i] === "."||Spikes.plate(r.tiles[i])) && !r.foes.some((f) => f.pos === i));
    if (!opts.length) continue;
    e.pos =
      distance <= 4
        ? opts.sort((a, b) => dist(a, r.pos) - dist(b, r.pos))[0]
        : opts[roll(r, opts.length)];
    msg+=Spikes.foe(r,e,target=>rewardEnemy(g,target));
  }
  return msg;
}
export const enemy = (r) => r.foes.find((e) => e.pos === r.fight);
export const charged = (e) => e.kind === 2 && e.turn % 3 === 2;
export function act(g, id) {
  let r = g.run,
    e = enemy(r),
    p = derived(g);
  if (!e) return null;
  if (id === -2) {
    r.fight = null;
    r.safe = 3;
    return { msg: "Escaped · 3 safe steps", flee: true };
  }
  if (id >= 0 && (!g.moves.includes(id) || r.mp < skills[id][1])) return null;
  if ((id === -3 && !g.potions) || (id === -4 && !g.ether)) return null;
  let hit = 0,
    heal = 0,
    guard = [3, 6, 7].includes(id),
    crit = false;
  if (id >= 0) r.mp -= Number(skills[id][1]);
  if (id === -3) {
    g.potions--;
    heal = 30;
  } else if (id === -4) {
    g.ether--;
    r.mp = p.mp;
  } else if (id === 3) r.mp = Math.min(p.mp, r.mp + 5);
  else if (id === 2 || id === 6) heal = p.magic + 9;
  else {
    let power = [1, 4, 8].includes(id) ? p.magic : p.atk;
    crit = rand(r) < p.crit;
    hit = Math.round(
      power *
        ([1.6, 1.6, 0, 0, 2.3, 1, 0, 0.85, 3, 3][id] || 1) *
        (crit ? 1.65 : 1),
    );
    if (id === 5 || g.role === 9)
      heal = Math.ceil(hit * (id === 5 ? 0.5 : 0.25));
  }
  e.hp = Math.max(0, e.hp - hit);
  r.hp = Math.min(p.hp, r.hp + heal);
  let out = { hit, crit, heal, after: r.hp, hurt: 0, msg: "", dead: false };
  if (!e.hp) {
    r.fight=null;
    r.safe=1;
    out.msg=rewardEnemy(g,e);
    r.logs.unshift(out.msg);
    return out;
  }
  let raw = 5 + e.lv + (e.kind === 2 ? 3 : 0);
  if (r.world === 0 && e.turn === 1) raw += 3;
  if (r.world === 4) raw += e.turn * 2;
  if (r.world === 5 && e.turn % 2) raw *= 2;
  if (charged(e)) raw *= 2;
  let hurt =
    Math.max(1, raw - Math.floor(p.armor * 0.65)) + (r.world === 2 ? 3 : 0);
  out.hurt = rand(r) < p.dodge ? 0 : Math.ceil(hurt * (guard ? 0.2 : 1));
  if (r.world === 1 && out.hurt)
    e.hp = Math.min(e.max, e.hp + Math.floor(out.hurt / 3));
  if (r.world === 3 && out.hurt) r.mp = Math.max(0, r.mp - 2);
  r.hp -= out.hurt;
  e.turn++;
  if (r.hp <= 0) {
    out.dead = true;
    out.msg = finish(g, "death");
  }
  return out;
}
