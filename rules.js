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
export const pets = [
    "Sprout slime",
    "Dusk bat",
    "Ember fox",
    "Cloud owl",
    "Frost wyrm",
    "Moon wisp",
    "Sun phoenix",

    "Mosscap Scavenger", "Cinderfang Whelp", "Cavefang Direwolf",
    "Tomb Moth", "Gravekeeper Spider", "Cryptbound Pegasus",
    "Bog Bubble Slime", "Mireback Toad", "Venomroot Hydra",
    "Snowpuff Hare", "Rimeclaw Lynx", "Glacierhorn Yeti",
    "Coalimp", "Ashen Hellhound", "Infernal War Drake",
    "Crownling Wyrm", "Stormscale Drake", "Elder Star Dragon",
  ],
  petDescriptions = [
    "A cheerful cave mushroom critter clutching a stolen goblin trinket.", "A scrappy little cave dragon with warm markings and a faint ember glow.", "A broad-shouldered mossy direwolf with pale eyes and a chipped blade charm.",
    "A pale moth with skull-like wing markings and a soft ghostly glow.", "A compact dark spider with a bone-white abdomen and dangling charms.", "A solemn skeletal pegasus with a spectral mane and violet-blue magic.",
    "A friendly translucent slime with bubbles and a tiny reed sprout.", "A sturdy swamp toad with toxic spots and a comically grumpy face.", "A fearsome three-headed hydra with poisonous frills and bright venom accents.",
    "A round snow hare with icy ear tips and a little frost sparkle.", "An alert blue-white lynx with icicle tufts and glowing paws.", "A powerful blue-gray yeti with crystalline horns and drifting snow.",
    "A mischievous charcoal imp with oversized ears and a small flame tail.", "A lean hound with ember cracks in its dark armored hide.", "A heavily scaled war drake with molten seams and folded wings.",
    "A tiny gold dragon with a crown-shaped crest.", "A sleek teal dragon with lightning horns and storm markings.", "A majestic indigo dragon with star-like scales and a luminous mane.",
  ],
  tiers = pets.map((_, i) => i < 7 ? [0, 0, 1, 1, 2, 3, 4][i] : (i - 7) % 3),
  petThemes = Array.from({ length: 18 }, (_, i) => Math.floor(i / 3)),
  rarity = ["Common", "Uncommon", "Rare", "Epic", "Divine"],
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
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone: g.zone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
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
    let i = pool.findIndex((q) => q.custom);
    if (i < 0)
      i = !g.total && pool[0].id === 0 ? 0 : Math.floor(random() * pool.length);
    g.board.push({ ...pool.splice(i, 1)[0] });
  }
}
export function rollover(g, date = today(g)) {
  if (g.day >= date) return false;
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
export function claim(g, id, date) {
  let r = reward(g, id);
  if (!r || date !== g.day) return false;
  g.done.push(id);
  g.total++;
  g.counts[r.q.stat]++;
  g.energy += r.e - r.over;
  gain(g.stats[r.q.stat], r.x);
  if (g.done.length === 3) {
    g.curse = false;
    g.streak++;
    g.best = Math.max(g.best, g.streak);
    gain(g.stats[5], 5);
    if ([60, 100, 365].includes(g.streak) && !g.awards.includes(g.streak)) {
      g.awards.push(g.streak);
      if (g.streak === 100) givePet(g, 6, true);
      if (g.streak === 60) g.cloak = true;
      if (g.streak === 365) g.aura = true;
    }
  }
  return true;
}
export const unlocked = (g, i) =>
  Object.entries(classes[i][2]).every(([s, v]) => g.stats[s].lv >= v);
export function givePet(g, i, achievement = false) {
  if (!pets[i] || (i === 6 && (!achievement || !g.awards.includes(100))))
    return false;
  if (g.pets.includes(i)) g.dust += 5;
  else {
    g.pets.push(i);
    if (g.pet < 0) g.pet = i;
  }
  return true;
}
export function hatch(r) {
  const tier = r < 0.6 ? 0 : r < 0.88 ? 1 : r < 0.98 ? 2 : 3,
    pool = pets.map((_, i) => i).filter((i) => tiers[i] === tier && i !== 6);
  return pool[Math.floor(((r * 997) % 1) * pool.length)] ?? 0;
}
export function derived(g) {
  const s = g.stats.map((a) => a.lv),
    sets = {};
  for (const item of Object.values(g.worn)) {
    s[item.stat] += item.power;
    sets[item.set] = (sets[item.set] || 0) + 1;
  }
  let bonus = Object.values(sets).filter((n) => n >= 3).length * 3;
  const [a, h, d, m, b, l, c] = s,
    k = g.role,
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
        bonus +
        (k === 1 ? 4 : k === 7 ? 10 : k === 8 ? 6 : 0)) *
        f,
    ),
    magic: Math.floor(
      (8 + m * 2 + g.lv + bonus + (k === 3 ? 7 : k === 8 ? 6 : 0)) * f,
    ),
    armor: Math.floor((b + bonus + (k === 4 ? 4 : k === 10 ? 6 : 0)) * f),
    crit: Math.min(0.6, (0.04 + d * 0.02 + (k === 2 ? 0.15 : 0)) * f),
    dodge: Math.min(
      0.4,
      (d * 0.012 + (k === 5 ? 0.12 : k === 10 ? 0.08 : 0)) * f,
    ),
    speed: d * f,
    luck: l,
    discount: Math.min(0.4, c * 0.02),
    sets,
  };
}
export const price = (g, value) => Math.ceil(value * (1 - derived(g).discount));
export const achievements = (g) =>
  [
    "Wayfarer",
    g.total >= 1 && "Oathkeeper",
    g.best >= 7 && "Steadfast",
    g.depth >= 1 && "Delver",
    g.won >= 1 && "Kingslayer",
    g.won === 6 && "Realm Guardian",
    g.pets.length >= 3 && "Beastfriend",
    g.best >= 100 && "Sunborn",
  ].filter(Boolean);
