import {rewardItem,themes} from "./workshop.mjs";
import {progress,bond} from "./guild-life.mjs";
export const stats = [
  "Strength",
  "Vitality",
  "Dexterity",
  "Intelligence",
  "Discipline",
  "Luck",
  "Charisma",
];
export const benefits = [
  "Physical damage",
  "Maximum HP",
  "Speed, dodge & criticals",
  "Spell power & mana",
  "Armor & resistance",
  "Loot quality & drops",
  "Discounts & town gifts",
];
export const difficulty = ["Easy", "Medium", "Hard", "Legendary"],
  xp = [10, 25, 50, 150],
  energy = [5, 10, 15, 30];
export const classes = [
  ["Adventurer", "+5 max HP", {}],
  ["Warrior", "+4 attack", { 0: 5 }],
  ["Archer", "+15% critical", { 2: 5 }],
  ["Mage", "+7 magic", { 3: 5 }],
  ["Knight", "+4 armor", { 0: 8, 4: 5 }],
  ["Assassin", "+12% dodge", { 2: 10, 5: 5 }],
  ["Paladin", "+30 HP", { 0: 10, 1: 10, 4: 10 }],
  ["Berserker", "+10 attack", { 0: 15, 1: 8 }],
  ["Spellblade", "+6 attack & magic", { 0: 12, 3: 12 }],
  ["Necromancer", "Leech 25% damage", { 3: 15, 5: 10 }],
  ["Monk", "+6 armor, +8% dodge", { 2: 15, 4: 15 }],
  ["Bard", "+25% battle gold", { 6: 10, 3: 5 }],
];
export const rarity = ["Common", "Uncommon", "Rare", "Epic", "Divine"],
  colors = ["#fff8e0", "#86ee82", "#71c5ff", "#dc96ff", "#ffab52"];
export const slots = [
  "Helmet",
  "Chest",
  "Legs",
  "Boots",
  "Gloves",
  "Main hand",
  "Off hand",
  "Necklace",
  "Ring I",
  "Ring II",
  "Cape",
];
export const skills = [
  ["Cleave", 3, "Heavy physical strike"],
  ["Spark", 3, "Magic bolt"],
  ["Mend", 4, "Heal with magic"],
  ["Brace", 0, "Block 80%, restore 5 MP"],
  ["Starfall", 6, "Double spell power", 1],
  ["Siphon", 5, "Strike & heal half", 0],
  ["Sanctuary", 6, "Heal and guard", 2],
  ["Riposte", 3, "Strike and guard", 3],
  ["Nova", 9, "Triple spell power", 4],
  ["Rend", 8, "Triple physical power", 5],
];
export const library = [
  ["Go for a run", 2, 1, "1 mile"],
  ["Read a book", 3, 0, "10 pages"],
  ["Tidy your space", 4, 0, "10 min"],
  ["Call a friend", 6, 0, "1 call"],
  ["Strength training", 0, 1, "20 min"],
  ["Reach your sleep goal", 1, 1, "8 hours"],
  ["Practice a sport", 2, 1, "20 min"],
  ["Try something new", 5, 1, "1 activity"],
  ["Study a subject", 3, 1, "30 min"],
  ["Meet your hydration goal", 1, 0, "Daily target"],
  ["Finish a chore", 4, 0, "1 task"],
  ["Take a walk", 2, 0, "15 minutes"],
];
export function fresh() {
  return {
    version: 2,
    name: "",
    gender: 0,
    skin: 1,
    hair: 0,
    expression: 0,
    dye: 0,
    outfit: 0,
    role: 0,
    title: "",
    zone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    day: "",
    templates: library.map(([name, stat, diff, target], id) => ({
      id,
      name,
      stat,
      diff,
      target,
      days: "0123456",
      on: true,
      custom: false,
    })),
    stats: stats.map(() => ({ lv: 1, x: 0 })),
    lv: 1,
    x: 0,
    points: 0,
    known: [0, 1, 2, 3],
    moves: [0, 1, 2, 3],
    energy: 20,
    gold: 25,
    streak: 0,
    best: 0,
    grace: "",
    curse: false,
    total: 0,
    counts: stats.map(() => 0),
    kills: Array(18).fill(0),
    depth: 0,
    won: 0,
    pets: [],
    pet: -1,
    eggs: 0,
    dust: 0,
    hat: false,
    wearHat: false,
    room: Array(9).fill(0),
    potions: 3,
    herbs: 0,
    ether: 1,
    gear: [],
    worn: {},
    run: null,
    share: [true, true, true],
    awards: [],
    aura: false,
    cloak: false,
    chest: "",
    gift: "",
    record: 0,
  };
}
export function migrate(g) {
  if (g.version === 2) return g;
  if (g.version !== 1) throw Error("Unknown save version");
  return { ...fresh(), ...g, version: 2 };
}
export function today(g, now = new Date()) {
  // Use wall-clock hours so DST does not move the 3 AM boundary.
  const parts=new Intl.DateTimeFormat("sv-SE",{
    timeZone:g.zone,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",hourCycle:"h23"
  }).formatToParts(now);
  const {year,month,day,hour}=Object.fromEntries(parts.map(p=>[p.type,p.value]));
  const date=year+"-"+month+"-"+day;
  // A pre-update save may already have rolled at midnight. Never roll it back.
  return +hour<3 && g.day!==date ? shift(date,-1) : date;
}
export const shift = (d, n) =>
  new Date(Date.parse(d) + n * 86400000).toISOString().slice(0, 10);
export const weekday = (d) => new Date(d).getUTCDay();
export const monday = (d) => shift(d, -((weekday(d) + 6) % 7));
export const eligible = (g, q) =>
  q.on && (q.once ? q.once === g.day : q.days.includes(weekday(g.day)));
export const extras = (g) =>
  g.templates.filter(
    (q) => q.custom && eligible(g, q) && !g.board.some((b) => b.id === q.id),
  );
export function fill(g, random = Math.random) {
  const pool = g.templates.filter(
    (q) =>
      eligible(g, q) &&
      !g.skip.includes(q.id) &&
      !g.board.some((b) => b.id === q.id) &&
      !g.done.includes(q.id),
  );
  while (g.board.length < 5 && pool.length) {
    const i = Math.floor(random() * pool.length);
    g.board.push({ ...pool.splice(i, 1)[0] });
  }
}
export function rollover(g, date = today(g)) {
  if (g.day >= date) return false;
  if(g.day && g.dailyLog && g.dailyLog.day===g.day){
    const history=g.dailyLog.history;
    history[g.day]={...history[g.day],completed:g.done.length,board:boardCount(g),perfect:!!g.dailyLog.chest};
    g.dailyLog={version:1,day:date,history};
  }
  while (g.day && g.day < date) {
    if (g.done.length < 3) {
      if (g.grace !== monday(g.day)) g.grace = monday(g.day);
      else {
        g.streak = 0;
        g.curse = true;
      }
    }
    g.day = shift(g.day, 1);
    g.done = [];
  }
  g.day = date;
  g.dailyLog??={version:1,day:date,history:{}};
  g.done = [];
  g.board = [];
  g.skip = [];
  g.rolls = 2;
  fill(g);
  return true;
}
export function reroll(g, id) {
  let i = g.board.findIndex((b) => b.id === id && !b.custom);
  if (i < 0 || g.done.includes(id) || !g.rolls) return false;
  let old = g.board.splice(i, 1)[0];
  g.skip.push(id);
  fill(g);
  if (g.board.length < 5) {
    g.skip.pop();
    g.board.splice(i, 0, old);
    return false;
  }
  g.rolls--;
  return true;
}
export const boardCount = (g) =>
  g.board.filter((q) => g.done.includes(q.id)).length;
export const bonus = (g) =>
  [0, 5, 10, 15, 20][[3, 7, 14, 30].filter((n) => g.streak >= n).length];
export const need = (l) => 100 + 25 * (l - 1);
export function gain(s, value, adv = false) {
  s.x += value;
  let levels = 0;
  while (s.x >= (adv ? 50 * s.lv : need(s.lv))) {
    s.x -= adv ? 50 * s.lv : need(s.lv);
    s.lv++;
    levels++;
  }
  return levels;
}
export function reward(g, id) {
  let q = [...g.board, ...extras(g)].find((b) => b.id === id);
  if (!q || g.done.includes(id)) return null;
  let e =
    energy[q.diff] +
    (g.done.length === 2 ? 10 : 0) +
    (boardCount(g) === 4 && g.board.includes(q) ? 20 : 0);
  return {
    q,
    e,
    x: Math.round(xp[q.diff] * (1 + bonus(g) / 100)),
    over: Math.max(0, g.energy + e - 100),
  };
}
// Normal equipment chests open directly into the bag, separately from the daily supply chest.
function perfectDay(g,random){
  const log=g.dailyLog??={version:1,day:g.day,history:{}};
  if(log.chest || boardCount(g)!==5)return;
  log.chest=normalChest(g,random);
}
export function normalChest(g,random=Math.random){
  const roll=random(),tier=roll<.7?0:roll<.95?1:2;
  const ticket=random()*slots.length,slot=Math.floor(ticket);
  const world=Math.floor(random()*Math.min(themes.length,1+(g.won||0)));
  const gear=rewardItem(g,themes[world]+" "+slots[slot],slot,tier,world,()=>ticket-slot);
  g.gear.push(gear);
  return {name:gear.name,tier,slot:gear.slot,...(gear.armorId?{armorId:gear.armorId}:{})};
}
export function claim(g, id, date, random=Math.random, time=Date.now(), activityId=null) {
  let r = reward(g, id);
  if (!r || date !== g.day) return false;
  g.dailyLog??={version:1,day:g.day,history:{}};
  g.done.push(id);
  if(g.board.includes(r.q))perfectDay(g,random);
  const summary=g.dailyLog.history[date]??={quests:[]};
  (summary.quests??=[]).push({objective:structuredClone(r.q),completed:time,activityId,
    xp:r.x,gold:2+r.q.diff,energy:r.e-r.over,streakLuck:g.done.length===3?5:0});
  Object.assign(summary,{completed:g.done.length,board:boardCount(g),perfect:!!g.dailyLog.chest,chest:g.dailyLog.chest});
  g.total++;
  progress(g,"activity");
  g.gold+=2+r.q.diff;
  g.counts[r.q.stat]++;
  g.energy += r.e - r.over;
  gain(g.stats[r.q.stat], r.x);
  if (g.done.length === 3) {
    g.curse = false;
    g.streak++;
    progress(g,"streak");
    g.best = Math.max(g.best, g.streak);
    gain(g.stats[5], 5);
    if ([60, 100, 365].includes(g.streak) && !g.awards.includes(g.streak)) {
      g.awards.push(g.streak);
      if (g.streak === 60) g.cloak = true;
      if (g.streak === 365) g.aura = true;
    }
  }
  return true;
}
export const unlocked = (g, i) =>
  Object.entries(classes[i][2]).every(([s, v]) => g.stats[s].lv >= v);
export function derived(g) {
  const s = g.stats.map((a) => a.lv);
  // Keep legacy item data intact. Equipment no longer adds combat stats.

  const [a, h, d, m, b, l, c] = s,
    k = g.run&&!g.run.expedition ? g.role : 0,
    f = g.curse ? 0.9 : 1;
  return {
    hp: Math.floor(
      (40 + h * 5 + g.lv * 3 + (k === 0 ? 5 : k === 6 ? 30 : 0)) * f,
    ),
    mp: Math.floor((14 + m * 3 + g.lv) * f),
    atk: Math.floor(
      (7 +
        a * 2 +
        g.lv +
        (k === 1 ? 4 : k === 7 ? 10 : k === 8 ? 6 : 0)) *
        f,
    ),
    magic: Math.floor(
      (8 + m * 2 + g.lv + (k === 3 ? 7 : k === 8 ? 6 : 0)) * f,
    ),
    armor: Math.floor((b + (k === 4 ? 4 : k === 10 ? 6 : 0)) * f),
    crit: Math.min(0.6, (0.04 + d * 0.02 + (k === 2 ? 0.15 : 0)) * f),
    dodge: Math.min(
      0.4,
      (d * 0.012 + (k === 5 ? 0.12 : k === 10 ? 0.08 : 0)) * f,
    ),
    speed: d * f,
    luck: l,
    discount: Math.min(0.4, c * 0.02),
  };
}
export const price = (g, value) => Math.ceil(value * (1 - derived(g).discount) * (bond(g,4)>=2 ? .9 : 1));
export const achievements = (g) =>
  [
    "Wayfarer",
    ...(g.sanctuary?.titles || []),
    g.total >= 1 && "Oathkeeper",
    g.best >= 7 && "Steadfast",
    g.depth >= 1 && "Delver",
    g.won >= 1 && "Kingslayer",
    g.won === 6 && "Realm Guardian",
    (g.sanctuary ? Object.keys(g.sanctuary.owned).length : g.pets.length) >= 3 && "Beastfriend",
    g.best >= 100 && "Sunborn",
  ].filter(Boolean);
