import { W, H, worlds, dist } from "./dungeon.js";
import { colors } from "./rules.js";
export const skin = ["#ffdda9", "#eda671", "#b86a47", "#764231", "#512c28"],
  hair = ["#9d4d26", "#e9ac46", "#383046", "#c1c5e4", "#bf5146", "#885ac2"],
  cloth = ["#2887ae", "#40a065", "#c84042", "#8154c2", "#d79534", "#586379"];
let c, w, h, T;
const ink = "#111123",
  gold = "#ffcc62",
  shine = "#fff7bb";
function init(el, t) {
  c = el.getContext("2d");
  w = el.width;
  h = el.height;
  T = t;
  c.clearRect(0, 0, w, h);
}
function box(x, y, a, b, color) {
  c.fillStyle = color;
  c.fillRect(Math.round(x), Math.round(y), Math.round(a), Math.round(b));
}
function oval(x, y, a, b, color) {
  for (let j = -b; j <= b; j++) {
    let l = Math.round(
      a * Math.sqrt(Math.max(0, 1 - (j * j) / (b + 0.35) ** 2)),
    );
    box(x - l, y + j, l * 2 + 1, 1, color);
  }
}
function line(x, y, X, Y, col, s = 1) {
  let n = Math.max(Math.abs(X - x), Math.abs(Y - y), 1);
  for (let i = 0; i <= n; i++)
    box(x + ((X - x) * i) / n, y + ((Y - y) * i) / n, s, s, col);
}
function glow(x, y, r, col) {
  let a = c.createRadialGradient(x, y, 0, x, y, r);
  a.addColorStop(0, col);
  a.addColorStop(1, "transparent");
  box(x - r, y - r, r * 2, r * 2, a);
}
function tone(col, n) {
  return (
    "#" +
    [1, 3, 5]
      .map((i) =>
        Math.min(255, Math.max(0, parseInt(col.slice(i, i + 2), 16) + n))
          .toString(16)
          .padStart(2, "0"),
      )
      .join("")
  );
}
function random(seed) {
  return () =>
    (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
}
function spark(x, y, col, size = 1) {
  box(x - size, y, 2 * size + 1, 1, col);
  box(x, y - size, 1, 2 * size + 1, col);
  box(x, y, 1, 1, shine);
}
function gem(x, y, r, col) {
  for (let a = -r; a <= r; a++)
    box(x - r + Math.abs(a), y + a, (r - Math.abs(a)) * 2 + 1, 1, col);
}
function shade(x, y, a, b, col) {
  box(x + 1, y, a - 2, b, ink);
  box(x, y + 1, a, b - 2, ink);
  box(x + 1, y + 1, a - 2, b - 2, tone(col, -40));
  box(x + 1, y + 1, a - 3, b - 3, col);
  box(x + 2, y + 1, a - 4, 1, tone(col, 55));
}
export function hero(el, g, t = 0, back = false) {
  init(el, t);
  let gear = g.worn || {},
    role = g.role || 0,
    coat = role
      ? [
          "",
          "#ba3836",
          "#398039",
          "#4461c4",
          "#828da8",
          "#433460",
          "#eee3bc",
          "#b24a28",
          "#4386af",
          "#713ca4",
          "#ea8c2e",
          "#4c9a6e",
        ][role]
      : cloth[g.outfit],
    face = skin[g.skin],
    mane = hair[g.dye],
    metal = "#b6ccea";
  function equip(i, def) {
    return gear[i] ? colors[gear[i].tier] : def;
  }
  let idle = Math.round(Math.sin(t / 370) * 0.65);
  oval(24, 45, 15, 2, "#10102580");
  if (g.aura)
    for (let j = 0; j < 9; j++)
      spark(
        24 + 19 * Math.cos(t / 500 + j * 2),
        24 + 20 * Math.sin(t / 500 + j * 2),
        gold,
      );
  for (let s of [-1, 1]) {
    shade(20 + s * 5, 35, 8, 8, equip(2, "#57506b"));
    shade(19 + s * 6, 40, 10, 6, equip(3, "#794533"));
  }
  c.save();
  c.translate(0, idle);
  let cape = equip(10, g.cloak ? gold : "#a92e38");
  for (let j = 0; j < 16; j++) {
    let r = 6 + Math.floor(j / 3);
    box(24 - r, 25 + j, 2 * r + 1, 1, ink);
    box(25 - r, 25 + j, 2 * r - 1, 1, tone(cape, -38));
  }
  shade(16, 23, 17, 14, equip(1, coat));
  for (let s of [-1, 1]) {
    let x = 21 + s * 9;
    shade(x, 25, 7, 10, coat);
    shade(x - 1, 24, 9, 6, equip(1, coat));
    shade(x, 31, 7, 6, equip(4, "#925232"));
    if (gear[s < 0 ? 8 : 9]) box(x + 2, 33, 2, 2, equip(s < 0 ? 8 : 9, gold));
  }
  box(17, 33, 15, 3, "#50262a");
  shade(21, 32, 7, 5, gold);
  box(23, 34, 3, 1, "#784226");
  if (back) shade(16, 25, 17, 16, cape);
  else {
    box(15, 23, 19, 4, cape);
    box(18, 27, 10, 2, tone(cape, 45));
    gem(24, 28, 2, equip(7, gold));
  }
  if (g.hair === 2) {
    shade(12, 10, 25, 17, mane);
    shade(11, 19, 5, 10, mane);
  }
  oval(24, 15, 12, 10, ink);
  oval(24, 15, 11, 9, tone(mane, -45));
  if (!back) {
    shade(14, 12, 21, 13, face);
    box(16, 16, 17, 6, face);
    for (let x of [18, 28]) {
      box(x, 17, 3, t % 3800 < 160 ? 1 : 4, ink);
      if (t % 3800 >= 160) box(x, 17, 1, 1, shine);
      box(x - 1, 21, 4, 1, tone(face, -38));
    }
  }
  let crown = equip(0, mane);
  if (gear[0] || [4, 6, 8].includes(role)) {
    let col = equip(0, metal);
    shade(12, 7, 25, 10, col);
    shade(11, 13, 27, 5, col);
    for (let x of [12, 33]) shade(x, 15, 4, 8, col);
    shade(21, 4, 7, 14, gold);
    gem(24, 13, 2, coat);
  } else {
    oval(24, 11, 11, 6, ink);
    oval(24, 11, 10, 5, mane);
    for (let i = 0; i < 5; i++) {
      let x = 13 + i * 4,
        y = [8, 6, 5, 7, 9][i],
        l = [16, 13, 15, 12, 16][i];
      if (g.hair === 1) y -= 3;
      if (g.hair === 3) l = 12;
      box(x, y, 5, l - y + 1, ink);
      box(x + 1, y + 1, 4, l - y - 1, mane);
      box(x + 1, y + 2, 3, 2, tone(mane, 49));
      box(x + 1, l - 1, 2, 2, tone(mane, -34));
    }
    if (g.hair === 3 || role === 10) box(13, 12, 23, 3, coat);
    if ([2, 3, 5, 9, 11].includes(role)) {
      for (let i = 0; i < 9; i++)
        box(24 - i * 1.4, 2 + i, 4 + i * 2.8, 1, i === 0 ? ink : coat);
      shade(9, 10, 30, 5, coat);
      gem(26, 11, 2, gold);
    }
  }
  let blade = equip(5, metal);
  if ([3, 9, 11].includes(role)) {
    shade(6, 15, 4, 28, "#ae6840");
    gem(8, 15, 6, ink);
    gem(8, 15, 5, blade);
    gem(7, 14, 3, coat);
  } else {
    line(11, 36, 3, 15, ink, 4);
    line(9, 29, 3, 16, blade, 3);
    line(9, 29, 3, 16, "#fffde0");
    line(5, 31, 14, 28, ink, 3);
    line(5, 31, 14, 28, gold, 2);
  }
  if (gear[6] || [1, 4, 6].includes(role)) {
    shade(32, 25, 12, 13, equip(6, coat));
    gem(37, 31, 4, gold);
    gem(37, 31, 2, coat);
  }
  c.restore();
}
const newPalettes = [
  ["#8bca63", "#7b5a45", "#a5d87a"], ["#d97835", "#713b37", "#ffb44f"], ["#587e55", "#354537", "#d6e8aa"],
  ["#d7d7ce", "#777d91", "#a9edff"], ["#343344", "#80758d", "#efe6ca"], ["#9ba9bd", "#4d506d", "#a896ff"],
  ["#72d894", "#378a76", "#c1ffad"], ["#829649", "#4a5636", "#d5ef58"], ["#385646", "#263b3a", "#a9ef55"],
  ["#eff4f3", "#98b7c7", "#a9f4ff"], ["#b9d9ed", "#6d8fa6", "#87efff"], ["#7797b5", "#4c607d", "#d9f7ff"],
  ["#44424c", "#242330", "#ff7138"], ["#413741", "#211f2b", "#ff633c"], ["#733b39", "#392b3a", "#ff8c48"],
  ["#e9b94d", "#a56632", "#fff18a"], ["#49c3b5", "#276b7e", "#9bfbef"], ["#6667bb", "#30315e", "#e2ceff"],
];
// Native 48px pixel art. Each four-digit point is XXYY. Rasterize once
// per companion, keeping hand-placed hard edges even on high-DPI screens.
const companionFrames = [];
function companionFrame(n) {
  const frame = document.createElement("canvas");
  frame.width = frame.height = 48;
  const ctx = frame.getContext("2d");
  const [b, d, l] = newPalettes[n];
  const w = "#fff2d1", r = "#ff7552", g = "#efab39", k = ink;
  let flipped = false;
  function dot(x, y, color, a = 1, h = 1) {
    ctx.fillStyle = color;
    ctx.fillRect(flipped ? 48 - x - a : x, y, a, h);
  }
  function both(fn) {
    fn();
    flipped = true;
    fn();
    flipped = false;
  }
  function layer(color, spans) {
    const light = tone(color, 34), mid = tone(color, -24), deep = tone(color, -47);
    const first = spans[0][0], height = spans.at(-1)[0] - first + 1;
    for (const [y, x, end] of spans) {
      dot(x - 1, y, k, end - x + 3);
      dot(x, y - 1, k, end - x + 1, 3);
    }
    for (const [y, x, end] of spans) {
      for (let i = x; i <= end; i++) {
        const v = (y - first) / height, u = (i - x) / (end - x + 1);
        dot(i, y, v + u * .36 > 1.06 ? deep :
          v + u * .52 > .91 ? mid : v + u * .4 < .36 ? light : color);
      }
    }
  }
  function ovalAt(color, x, y, a, h) {
    const spans = [];
    for (let i = -h; i <= h; i++) {
      const radius = Math.round(a * Math.sqrt(1 - (i / (h + .27)) ** 2));
      spans.push([y + i, x - radius, x + radius]);
    }
    layer(color, spans);
  }
  function shape(color, path, flat = false) {
    const pts = path.split(" ").map(p => [+p.slice(0, 2), +p.slice(2)]);
    const spans = [];
    for (let y = 0; y < 48; y++) {
      const cuts = [];
      pts.forEach(([x, a], i) => {
        const [end, z] = pts[(i + 1) % pts.length];
        if ((y < a) !== (y < z)) cuts.push(Math.round(x + (y - a) * (end - x) / (z - a)));
      });
      cuts.sort((a, b) => a - b);
      for (let i = 0; i < cuts.length; i += 2) {
        if (flat) dot(cuts[i], y, color, cuts[i + 1] - cuts[i] + 1);
        else spans.push([y, cuts[i], cuts[i + 1]]);
      }
    }
    if (spans.length) layer(color, spans);
  }
  const p = shape, o = ovalAt, f = (color, path) => shape(color, path, true);
  const eye = (x, y, color = k) => {
    dot(x, y, k, 3, 4);
    dot(x, y + 1, k, 2, 3);
    dot(x, y + 1, color, 2, 2);
    dot(x, y, "#ffffff");
    if (color !== k) dot(x + 1, y + 2, k);
  };
  const star = (x, y) => {
    dot(x - 1, y, l, 3);
    dot(x, y - 2, l, 1, 5);
    dot(x, y, "#ffffff");
  };
  const flame = (x, y) => {
    dot(x, y, r, 2, 5);
    dot(x - 2, y + 3, r, 6, 4);
    dot(x - 1, y + 4, g, 4, 4);
    dot(x, y + 5, w, 2, 3);
  };
  switch (n) {
    case 0: // Mosscap
      both(() => o("#956544", 18, 40, 3, 2));
      o("#d6ad77", 23, 32, 10, 7);
      f(w, "1529 2530 2837 2038 1636");
      both(() => {
        eye(18, 31);
        dot(16, 35, r, 3);
      });
      dot(23, 35, k, 2);
      dot(18, 33, k, 2); dot(27, 33, k, 2);
      p("#805043", "0826 1421 3221 3926 3529 2428 1229");
      p("#549142", "0825 1119 1714 2412 3114 3619 3926 3124 2426 1724 0827");
      f(b, "1119 1814 2413 2914 2216 1819 1423 1024");
      o("#ebd891", 20, 17, 3, 2);
      o("#eecb76", 31, 20, 2, 2);
      p(b, "2313 2109 1710 2013 2414 2810 3109 3012");
      o("#b38859", 32, 34, 3, 2);
      p(g, "3433 3836 3541 3137");
      dot(34, 36, "#42ad85", 2, 2);
      break;
    case 1: // Cinderfang
      p(d, "2632 3535 4031 4126 4332 4037 3239 2638");
      flame(41, 21);
      o(b, 24, 33, 9, 7);
      p(d, "2330 2819 3615 3319 3627 3125 3029 2728");
      f(r, "2616 3218 3021 3325 2923 2627 2721");
      o("#efb35b", 19, 34, 5, 6);
      p(b, "0726 1223 1420 1213 1918 2516 2319 2624 2329 1531 0929");
      p(w, "1920 2115 2611 2318");
      f(d, "1224 2022 1727 1427");
      eye(15, 23, g);
      dot(9, 26, k); dot(13, 30, w, 2);
      f("#873836", "2419 2919 3324 2822 2528");
      dot(12, 28, d, 6); dot(14, 29, w);
      dot(16, 35, "#bb7041", 6);
      o(b, 24, 32, 2, 3);
      o(b, 28, 36, 4, 3);
      for (const x of [16, 26]) o(b, x, 40, 3, 2);
      break;
    case 2: // Cavefang
      p(d, "2932 3530 3819 4415 4221 4519 4230 3635");
      f(b, "3919 4316 4122 4421 4126 4023 3726");
      p(d, "1628 3530 3636 3942 3442 3036 2135 1842 1442");
      p("#476551", "1028 1720 2619 3024 3432 3036 3439 3343 2743 2940 2634 1933 1543 0943 1239 1329");
      p(b, "0920 0910 1515 2210 2116 2819 2519 3125 2624 2930 2430 2136 1931 1635 1228 0527 0423");
      f("#29443d", "1114 1519 1914 1821 2320 1825 2325 1829 1426 0726 0524 1223");
      f("#9abe69", "1520 2116 2519 2119 2623 2021 2124");
      f(k, "0919 1619 1224 1023");
      dot(11, 21, "#d7fff6", 4); dot(12, 22, w, 2);
      dot(4, 23, k, 4, 2);
      dot(9, 27, w, 1, 2);
      f("#af7941", "1229 2226 1929 1331");
      p("#bcd5c7", "1630 1931 1734 1835 1439");
      dot(14, 30, g, 6);
      f("#729458", "2425 3028 2926 3329 3029 3233 2729");
      f(d, "2225 2527 2028");
      for (const x of [10, 28]) dot(x, 41, "#94a984", 3);
      dot(7, 26, k, 6);
      break;
    case 3: // Tomb Moth
      both(() => {
        p("#948dc3", "2228 1430 1038 1636 1739 2235");
        p("#b5cadd", "2228 1718 0815 0517 0727 1232 1931");
        f(w, "0717 1419 2026 1624 1025 0928");
        o("#737195", 14, 26, 4, 4);
        dot(11, 24, w, 7, 4); dot(13, 28, w, 3, 2);
        dot(12, 25, k, 2, 2); dot(15, 25, k, 2, 2);
        f(l, "2223 1714 1413 1612 1914");
      });
      o("#9889be", 24, 31, 3, 6);
      o(w, 24, 24, 5, 5);
      both(() => eye(20, 23, d));
      break;
    case 4: // Gravekeeper
      both(() => {
        for (let j = 0; j < 4; j++) {
          const x = 6 + j * 3, y = 20 + j * 4;
          const pt = (a, h) => String(a * 100 + h).padStart(4, "0");
          p("#514764", [pt(21, 28+j), pt(x+3,y), pt(x,y+3), pt(x-2,35+j*2), pt(x+2,y+4), pt(20,31+j)].join(" "));
        }
      });
      o("#493e61", 24, 22, 9, 9);
      f(w, "1719 2120 2316 2516 2720 3119 2823 2524 2428 2224 1923");
      dot(21, 20, d, 2, 2); dot(25, 20, d, 2, 2);
      o(b, 24, 31, 8, 6);
      both(() => {
        eye(19, 30, "#ff5779"); dot(17, 29, r, 2);
        dot(20, 36, w, 1, 3);
        dot(8, 28, g, 1, 6); o(g, 8, 34, 1, 2);
      });
      break;
    case 5: // Cryptbound Pegasus
      p("#887dea", "3226 3923 4527 4126 4535 4232 4238 3832 3730");
      p(d, "1826 3328 3436 3742 3442 3036 2932 2131 1841 1442");
      p("#dedaca", "1021 1514 2016 2126 3225 3529 3136 3242 2842 3036 2829 1931 1437 1242 0842 1036 1629");
      p("#3e365a", "1726 2926 2832 2033 1630");
      for (const x of [19, 22, 25]) {
        dot(x, 27, w, 2, 4); dot(x+1, 31, b, 2);
      }
      p("#aaaff6", "2026 2317 3209 4206 3613 4112 3419 3719 3124 2626");
      f(w, "2223 2517 4007 3215 2717 3515 2820 3320 2524");
      f(d, "2524 3419 3023");
      p("#8563dd", "0917 1510 2313 2014 2519 2118 2323 1820 1616");
      p("#e7e1d3", "0519 1114 1210 1514 1814 1619 0825 0423");
      f(d, "0917 1516 1319 1021");
      f("#8f8bca", "2420 3712 3018");
      f("#807bbb", "2424 3418 2923");
      f("#c6b7fd", "1712 2014 1814 2217 1716");
      dot(10, 17, k, 5, 3);
      dot(11, 17, "#68ffff", 3, 2); dot(6, 21, k, 2);
      break;
    case 6: // Bog Bubble
      p("#509b4b", "2420 2213 1711 1714 2116 2321 2516 3015 3111 2612");
      p("#50c37c", "0937 1232 1519 2216 2918 3430 3936 3740 2942 1442 0939");
      f("#9bef88", "1037 1634 2036 2736 3333 3737 2939 1739");
      f("#acfbb6", "1528 1719 2320 1922");
      both(() => {
        eye(17, 28, "#205759");
        dot(15, 33, "#f99889", 3);
      });
      dot(22, 33, d, 4); dot(23, 34, d, 2);
      for (const [x,y,a] of [[33,19,2],[38,13,3],[10,28,1],[28,24,1]]) {
        o(b, x, y, a, a); dot(x-1, y-1, w, 2);
      }
      break;
    case 7: // Mireback
      both(() => o("#677e3f", 12, 34, 7, 6));
      o(b, 24, 32, 14, 9);
      o("#d4bb74", 24, 35, 11, 5);
      both(() => {
        o(b, 16, 24, 6, 6);
        o(l, 16, 25, 4, 3);
        dot(16, 23, k, 2, 5);
        f("#49662f", "1021 2224 2126 1123");
        p(b, "1332 1736 1640 2142 1142");
        dot(9, 33, l, 3, 2); dot(12, 30, l, 2);
        dot(20, 29, k);
      });
      f(k, "1233 2031 2731 3534 2733 2033");
      break;
    case 8: // Venomroot
      o(d, 24, 37, 15, 5);
      p(b, "2037 2419 2120 2411 2820 2736");
      both(() => {
        p("#387567", "2139 1133 0821 1220 1630 2535");
        f(l, "1230 1629 1431 1732 1634");
        p("#90578d", "0723 0516 1019 1514 1519 2018 1624 1926 1226");
        p(b, "0324 0920 1420 1326 0728 0327");
        dot(8, 22, k, 5, 3); dot(8, 23, l, 4);
        dot(6, 28, w, 1, 2); dot(10, 28, l, 1, 3);
        p(b, "1239 1735 2437 2039 1543 0843");
        dot(13, 39, l, 3); dot(16, 37, l, 2);
      });
      p("#a05e91", "1916 1509 2112 2406 2712 3309 2918");
      p("#397262", "1814 2412 3014 2820 2423 2019");
      both(() => {
        dot(19, 15, k, 4, 4); dot(20, 16, l, 3, 2); dot(21, 21, w, 1, 3);
        dot(22, 28, l, 2); dot(21, 31, l, 2);
      });
      break;
    case 9: // Snowpuff
      o(w, 35, 34, 4, 4);
      both(() => {
        p(b, "1925 1314 1408 1810 2120 2125");
        f("#71d6f5", "1414 1408 1810 1915");
        f("#ecafb8", "1615 1815 2022");
        o(b, 18, 40, 4, 2);
      });
      o("#d3e8f4", 24, 32, 12, 8);
      o(b, 23, 28, 10, 8);
      both(() => {
        eye(17, 27, "#594563");
        dot(16, 32, "#ffbdba", 3);
      });
      dot(22, 31, "#ae6177", 3); dot(23, 32, d);
      star(37, 19);
      break;
    case 10: // Rimeclaw
      p(d, "3031 3730 3933 3337");
      o("#80a7ca", 25, 33, 10, 8);
      p(b, "1229 2030 2638 2642 2042 1835 1742 1042");
      p("#bacfe9", "2710 2819 3124 2823 3228 2528 2234 1931 1533 1128 0629 1024 0724 1019 0809 1517 2116");
      f(d, "1014 1619 1219"); f(d, "2119 2614 2519");
      f(w, "1025 1823 2625 2228 1829 1527");
      both(() => {
        const x = flipped ? 24 : 12;
        dot(x, 21, k, 5, 3); dot(x+1, 22, l, 3, 2);
      });
      dot(16, 25, k, 4); dot(17, 26, k, 2);
      dot(14, 22, d, 2, 2); dot(21, 22, d, 2, 2);
      f(d, "2730 3329 2932 3332 2834");
      f(d, "1517 2017 1821");
      for (const x of [12, 21, 31]) o(l, x, 41, 3, 1);
      break;
    case 11: // Glacierhorn
      o(d, 24, 28, 14, 11);
      both(() => {
        o(b, 17, 39, 5, 3);
        p(b, "1919 1020 0428 0727 0336 0634 0639 1238 1730 1529 2125");
        o(d, 9, 37, 5, 4);
        for (const x of [6,9,12]) dot(x, 37, b, 1, 3);
        p("#a3d6ed", "0724 1218 2018 2127 1724 1428 1424 1027 1123");
        p("#58bade", "1918 1013 0906 1411 2012");
        f(l, "1010 1312 1713 1615");
      });
      p("#c2dce9", "1418 2012 2713 3319 3028 2726 2533 2128 1930");
      o("#3f5677", 24, 21, 7, 6);
      both(() => {
        f(b, "1616 2319 2221 1719");
        dot(19, 21, l, 4, 2);
        dot(20, 25, w, 1, 3);
      });
      dot(22, 24, k, 4);
      f("#4b6990", "1729 2031 2230 2435 2531 3030 2736 2334 1937");
      break;
    case 12: // Coalimp
      p(d, "2436 3339 4036 4029 4237 3741 2641");
      flame(40, 23);
      both(() => {
        p(b, "2134 1538 1442 1942 2238");
        p("#894251", "1826 0823 0516 1520");
        p(r, "1720 1412 1816 2118");
      });
      o(b, 24, 34, 6, 5);
      o("#52485d", 24, 24, 9, 7);
      both(() => {
        f(k, "1621 2324 2227 1826");
        dot(18, 24, l, 4); dot(19, 25, g, 2);
        dot(20, 29, w, 1, 2);
        o(b, 17, 34, 2, 3);
      });
      dot(21, 28, r, 6);
      break;
    case 13: // Hellhound
      p(b, "3029 4030 4419 4528 4233 3334");
      f(r, "4029 4221 4018 4419 4313 4619 4427");
      p(d, "1231 1928 2137 1742 1442 1737");
      p(d, "2731 3431 3742 3242 3438");
      p("#514356", "0925 1718 2424 3027 3525 3831 3635 4142 3742 3134 2231 1636 1243 0743 1039 1332");
      p(b, "0425 0921 1015 1419 2013 1820 2519 2124 2525 1930 1428 0529");
      f("#ee4930", "1419 1722 1425 1825 1529 1626 1125 1522");
      f(r, "2124 2728 2529 2933 2330 2428");
      f(l, "3226 3529 3332 3734 3132 3329");
      dot(8, 23, k, 5, 2); dot(9, 24, g, 3);
      dot(7, 29, w, 1, 2);
      dot(5, 27, k, 7); dot(8, 28, w);
      f("#796572", "1429 1831 1634 1731");
      dot(9, 41, r, 3); dot(38, 41, r, 2);
      break;
    case 14: // War Drake
      p(d, "2534 4237 4530 4538 3841 2740");
      p("#954134", "1024 2220 3324 3934 3539 3843 3043 3036 2234 1743 0943 1336");
      p("#532a3b", "1927 2414 3609 3314 4214 3818 4326 3932 3530 3134 2728");
      f("#bf4930", "2317 3510 3016 3915 3518 4027 3421 3529 2922 3029 2521");
      f(g, "2319 3215 2720 3027");
      p("#a64836", "0324 1020 0915 1518 2410 2118 2717 2124 2625 2030 1627 1129 0428");
      p("#d59560", "1119 0615 0609 1015 1417");
      p("#e8a659", "1619 2112 2907 2415");
      f(d, "0624 1719 1325 2023 1627 0926");
      dot(10, 23, g, 5); dot(11, 24, w, 2);
      dot(7, 28, w, 2, 2);
      f(d, "2519 3018 3428 3023");
      f(d, "3217 3619 4027 3421");
      f("#ffbf63", "2126 2425 2128");
      dot(10, 41, w, 3); dot(31, 41, w, 3);
      for (let j = 0; j < 3; j++) {
        dot(16-j, 30+j*3, l, 5);
        dot(32+j, 31+j*2, r, 3);
      }
      break;
    case 15: // Crownling
      p(b, "2034 2935 3539 4036 4029 4327 4337 3742 2341");
      o("#da8d38", 24, 34, 8, 7);
      o("#ffe59b", 20, 35, 5, 6);
      p(b, "1024 1320 2218 3021 3520 3026 3229 2629 2332 1131 0828");
      p(g, "1419 1112 1715 2110 2315 2912 2619");
      dot(19, 16, "#fa6672", 3, 2);
      eye(17, 23); dot(10, 26, k);
      dot(15, 29, w, 6);
      dot(12, 28, d, 7); dot(21, 26, r, 3);
      f(d, "2422 3221 2724");
      o(b, 27, 35, 3, 2);
      for (const x of [16,26]) o(b, x, 41, 3, 1);
      break;
    case 16: // Stormscale
      p("#21617a", "2230 3433 4230 4419 4530 3936 2837");
      p(b, "1121 2319 2125 3229 3534 3136 3339 2840 2434 1932 1338 0938 1530");
      p(d, "2226 2815 3911 3317 3818 3025 3028");
      f(l, "2325 3016 3614 2919 3419");
      p("#32a79e", "0423 1217 2016 2519 2121 2621 1826 0726");
      p(l, "1617 2210 2611 3306 2714 2313 2117");
      f(w, "0919 1209 1315 1513 1518");
      dot(11, 20, k, 6, 2); dot(12, 21, l, 4);
      f(l, "1226 2123 1727 2526 1930 2127");
      f(l, "2730 3331 3133 4032 2935 3032");
      star(40, 18);
      dot(7, 24, d, 7); dot(9, 25, w);
      f("#b6fbee", "1628 1927 1731 1433");
      dot(10, 37, l, 3); dot(29, 39, l, 3);
      break;
    case 17: // Elder Star
      p("#49468e", "1931 3224 4030 3737 2539 3441 4236 4431 4539 3843 1843 1339");
      p("#494489", "2126 3009 4105 3613 4309 3917 4420 3830 3626 3229 3025 2529");
      f("#8676d8", "2425 3211 3907 3315 4012 3718 4120 3827 3623 3226 3119");
      f(d, "2525 3213 3020 3226 2821");
      p(b, "0819 1513 2114 2223 1927 2533 3034 2437 1637 1232 1424 0623 0321");
      f("#ffe4ac", "0821 1621 1529 2035 1533 1329 1423");
      p("#b897ff", "1314 2108 2012 2809 2515 2817 2218 2723 2122 2328 1825 1918");
      f("#f4edff", "1514 2512 2016 2616 2018 2421 1819 1924");
      p("#f6d185", "1115 0808 1412 1913 2505 2212 1516");
      f("#413578", "3216 3814 3417 3824");
      f("#b69ef3", "2329 2632 2231 1933 2029");
      dot(6, 21, k, 8); dot(9, 22, w);
      dot(9, 18, k, 6, 3); dot(10, 19, "#88faff", 4);
      for (const [x,y] of [[34,18],[37,32],[21,33],[30,40],[9,29]]) star(x,y);
      break;
  }
  return frame;
}

function drawCompanion(id, t, hat) {
  const n = id - 7, accent = newPalettes[n][2];
  const frame = companionFrames[n] ??= companionFrame(n);
  oval(24, 44, 13, 2, "#12102280");
  c.save();
  c.translate(0, Math.round(Math.sin(t / 300)));
  if (n % 3 === 2 || n === 3) glow(24, 26, 23, accent + "66");
  c.drawImage(frame, 0, 0);
  if (n === 11 || n === 17 || n === 3) {
    spark(7, 16 + Math.round(Math.sin(t / 420)), accent);
    spark(40, 21 + Math.round(Math.cos(t / 420)), accent);
  }
  if (n === 10) for (const x of [12, 21, 31]) glow(x, 40, 6, accent + "88");
  if (n === 1 || n === 12) glow(41, 27, 8, "#ff772466");
  if (hat) {
    const [x,y] = [[23,11],[16,17],[15,14],[24,19],[24,13],[12,13],
      [23,16],[24,20],[24,12],[23,20],[18,16],[24,12],[24,17],[13,18],
      [14,16],[21,12],[15,16],[13,12]][n];
    shade(x - 6, y - 3, 12, 4, gold);
    for (const dx of [-5, 0, 5]) gem(x + dx, y - 4, 2, gold);
    gem(x, y - 1, 1, "#db3256");
  }
  c.restore();
}
export function creature(el, id, t = 0, monster = false, hat = false) {
  init(el, t);
  let kind = monster ? id % 3 : id,
    boss = monster && kind === 2,
    col = monster
      ? worlds[Math.floor(id / 3)][5]
      : [
          "#7bd755",
          "#a78bf7",
          "#f48a31",
          "#ebd1a5",
          "#94eafa",
          "#9d62fc",
          "#ff9833",
          ][id] || gold;
  if (!monster && newPalettes[id - 7]) return drawCompanion(id, t, hat);
  let flap = Math.round(Math.sin(t / 140) * 3),
    flying = monster
      ? kind === 0 && Math.floor(id / 3) % 2 === 1
      : [1, 3, 4, 5, 6].includes(kind);
  oval(24, 44, 15, 2, "#12102280");
  c.save();
  c.translate(0, flying ? flap - 5 : Math.round(Math.sin(t / 300)));
  if (id === -1) {
    oval(24, 31, 10, 12, ink);
    oval(24, 31, 9, 11, "#f9e4c5");
    gem(26, 31, 3, "#8499bd");
    gem(20, 26, 2, "#8499bd");
    c.restore();
    return;
  }
  for (let s of [-1, 1]) {
    if (flying || boss)
      for (let j = 0; j < 12; j++) {
        let x = 24 + s * (11 + j);
        box(x, 18 - j * 0.6 + flap, 1, 18 - j, ink);
        box(x, 20 - j * 0.6 + flap, 1, 14 - j, tone(col, -45));
      }
    if (boss || kind === 2 || kind === 4 || kind === 6) {
      line(24 + 10 * s, 23, 23 + 16 * s, 9, ink, 5);
      line(24 + 10 * s, 22, 24 + 16 * s, 10, boss ? gold : col, 3);
    }
  }
  let r = boss ? 16 : 13;
  oval(24, 31, r, 12, ink);
  oval(24, 30, r - 1, 11, tone(col, -60));
  oval(23, 28, r - 3, 9, col);
  oval(20, 23, 4, 2, tone(col, 60));
  if (kind || flying) {
    oval(24, 35, 7, 5, tone(col, 50));
    for (let x of [13, 28]) shade(x, 38, 8, 5, col);
  }
  for (let x of [17, 28]) {
    box(x, 26, 4, 6, ink);
    box(x + 1, 26, 2, 2, monster ? "#ff482f" : shine);
    if (monster)
      line(x - 1, x === 17 ? 24 : 27, x + 4, x === 17 ? 27 : 24, ink, 2);
  }
  box(22, 33, 5, 1, ink);
  if (monster) {
    for (let x of [20, 27]) box(x, 33, 2, 3, shine);
  }
  if (boss || hat) {
    shade(13, 14, 22, 7, gold);
    for (let j = 0; j < 3; j++) gem(16 + j * 8, 13, 4, gold);
    gem(24, 16, 2, "#db3256");
  }
  if (!monster && id === 0) {
    line(24, 20, 24, 14, "#296733", 2);
    oval(21, 14, 4, 2, "#97f436");
    oval(27, 13, 3, 2, "#50ad34");
  }
  if (!monster && id === 2) {
    oval(35, 36, 7, 4, "#f88c39");
    oval(41, 34, 4, 4, shine);
    gem(24, 32, 4, shine);
    box(23, 31, 3, 2, ink);
  }
  if (!monster && id === 3) {
    for (let x of [18, 29]) {
      oval(x, 27, 5, 5, shine);
      oval(x, 27, 3, 3, ink);
      box(x, 26, 1, 1, shine);
    }
    gem(24, 31, 2, "#ef7833");
  }
  if (!monster && id === 4) {
    for (let x of [15, 21, 27, 33]) gem(x, 18, 3, "#4d91e4");
  }
  if (!monster && id === 6) {
    for (let j = 0; j < 6; j++)
      gem(15 + j * 4, 18 - (j % 3) * 2 + flap, 3, "#ffcb44");
    gem(24, 32, 3, "#e85027");
  }
  if (monster && kind === 1) {
    let armor = tone(col, -36);
    if (id % 2 === 0) {
      shade(11, 16, 26, 10, armor);
      shade(21, 14, 6, 15, gold);
      shade(33, 31, 12, 12, armor);
      gem(38, 36, 3, gold);
    } else {
      for (let s of [-1, 1]) {
        line(24 + 9 * s, 24, 23 + 15 * s, 17, ink, 3);
        line(24 + 9 * s, 24, 23 + 15 * s, 17, col, 2);
      }
    }
    line(10, 39, 4, 24, ink, 3);
    line(10, 39, 4, 24, "#f1e4c2", 2);
    line(6, 36, 12, 33, gold, 2);
  }
  if (monster && boss) {
    if (id === 5) {
      shade(10, 19, 28, 17, "#e1ccaa");
      shade(15, 34, 18, 6, "#cabb9c");
      for (let x of [14, 26]) {
        shade(x, 24, 8, 7, "#423343");
        box(x + 3, 26, 2, 2, "#fb4834");
      }
      for (let x = 18; x < 32; x += 4) box(x, 35, 1, 4, ink);
    }
    if (id === 8) {
      for (let x of [7, 40]) {
        oval(x, 27, 6, 8, ink);
        oval(x, 26, 5, 7, col);
        box(x - 2, 24, 5, 2, "#883832");
        box(x, 30, 1, 6, shine);
      }
    }
    if (id === 11) {
      for (let s of [-1, 1]) {
        gem(24 + 17 * s, 33, 6, "#62c9e3");
        gem(24 + 17 * s, 29, 3, shine);
      }
      for (let x of [14, 19, 24, 29, 34]) gem(x, 36, 4, shine);
    }
    if (id === 14) {
      shade(9, 34, 30, 7, "#4b3044");
      gem(24, 37, 4, gold);
      gem(24, 37, 2, "#c7253c");
    }
    if (id === 17) {
      shade(14, 30, 21, 10, "#cb5b2d");
      for (let x of [18, 28]) {
        box(x, 33, 3, 2, ink);
        box(x, 38, 2, 3, shine);
      }
    }
  }
  if (kind === 5 || kind === 6) spark(12 + flap, 14, col, 3);
  c.restore();
}
export const phase = (h = new Date().getHours()) =>
  h < 6 || h >= 20 ? 3 : h < 11 ? 0 : h < 17 ? 1 : 2;
function landscape(mode) {
  let p = phase(),
    rng = random(36),
    pal = [
      [
        "#508bc0",
        "#ffe1aa",
        "#728b9e",
        "#296871",
        "#255053",
        "#468948",
        "#8ab94d",
      ],
      [
        "#3387c9",
        "#beeff4",
        "#6099a5",
        "#22696c",
        "#164747",
        "#39814a",
        "#84b745",
      ],
      [
        "#694590",
        "#ffaf6d",
        "#93537b",
        "#4f4366",
        "#23354d",
        "#376253",
        "#739147",
      ],
      [
        "#0d1747",
        "#575bbc",
        "#373f85",
        "#202961",
        "#121d40",
        "#174254",
        "#25645e",
      ],
    ][p];
  let [top, sky, mount, far, deep, leaf, lit] = pal;
  let horizon = Math.floor(h * 0.53);
  for (let j = 0; j < 20; j++) {
    let col =
      "#" +
      [1, 3, 5]
        .map((i) =>
          Math.floor(
            parseInt(top.slice(i, i + 2), 16) * (1 - j / 20) +
              (parseInt(sky.slice(i, i + 2), 16) * j) / 20,
          )
            .toString(16)
            .padStart(2, "0"),
        )
        .join("");
    box(0, (j * horizon) / 20, w, horizon / 20 + 2, col);
  }
  for (let i = 0; i < 100; i++) {
    let x = rng() * w,
      y = rng() * horizon * 0.75;
    if (p === 3) spark(x, y, "#aab8ff", i % 10 ? 0 : 1);
    else if (i < 18) oval(x, y, 6 + Math.round(rng() * 20), 2, "#fff2d055");
  }
  glow(w * 0.58, h * 0.16, 36, "#ffeeb2af");
  oval(w * 0.58, h * 0.16, 10, 10, p === 3 ? "#d2eeff" : shine);
  for (let i = 0; i < 2; i++)
    for (let x = 0; x < w; x++) {
      let y =
        horizon -
        (0.16 - i * 0.07) * h -
        Math.abs(Math.sin(x / 24 + i) * 15) -
        rng() * 3;
      box(x, y, 1, h, i ? far : mount);
    }
  for (let i = 0; i < 7; i++) {
    let x = w * 0.5 + (i - 3) * 6,
      y = horizon - 17 - (3 - Math.abs(i - 3)) * 6 - (i % 2 ? 7 : 0);
    box(x, y, 7, 46, far);
    for (let k = 0; k < 9; k++) box(x + 3 - k * 0.55, y - 9 + k, 1 + k, 1, far);
    box(x + 3, y + 2, 1, 3, gold);
    if (i === 3) {
      box(x + 3, y - 17, 1, 11, far);
      box(x + 4, y - 17, 7, 3, "#c43c44");
    }
  }
  for (let i = 0; i < 2; i++)
    for (let x = 0; x < w; x += 4) {
      let height = Math.round(7 + rng() * 18 + Math.abs(x - w / 2) * 0.12),
        y = horizon - height + i * 7;
      for (let j = 0; j < height + 7; j++)
        box(x - j * 0.2, y + j, 1 + j * 0.4, 1, i ? deep : far);
    }
  box(0, horizon + 3, w, h, leaf);
  for (let i = 0; i < 1500; i++) {
    let x = rng() * w,
      y = horizon + rng() * h * 0.55;
    box(x, y, 1 + rng() * 6, 1, [lit, deep, far][i % 3]);
  }
  for (let j = 0; j < h - horizon; j++) {
    let k = j / (h - horizon),
      r = w * (0.035 + 0.19 * k),
      x = w * 0.5 + Math.sin(k * 7) * w * 0.035;
    box(
      x - r - rng() * 5,
      horizon + j,
      r * 2 + 9,
      1,
      p === 3 ? "#475079" : "#b69460",
    );
    for (let s of [-1, 1])
      if (k < 0.42) {
        let u = w * (0.5 + s * (0.3 - k * 0.78));
        box(
          u - r * 0.7,
          horizon + j,
          r * 1.4,
          1,
          p === 3 ? "#475079" : "#b69460",
        );
      }
    for (let n = 0; n < 4; n++)
      box(
        x - r + rng() * 2 * r,
        horizon + j,
        rng() * 4 + 1,
        1,
        n % 2 ? "#100e2828" : "#ffe18a38",
      );
  }
  function bush(x, y, r) {
    oval(x, y, r, r, deep);
    for (let j = 0; j < 18; j++) {
      let a = x + (rng() - 0.5) * r * 2,
        b = y + (rng() - 0.6) * r * 1.5;
      oval(a, b, 4, 4, deep);
      oval(a, b - 2, 4, 3, leaf);
      box(a - 2, b - 5, 4, 1, lit);
    }
  }
  for (let s of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      let x = w / 2 + s * w * (0.31 + i * 0.046),
        y = horizon + i * h * 0.062,
        b = 3 + i * 2;
      for (let j = 0; j < y; j++) {
        let X = x + Math.sin(j / 20 + i) * 3;
        box(X - b, j, b * 2, 1, "#241a32");
        box(X - b * 0.55, j, b * 1.2, 1, "#463044");
        box(X - s * b * 0.7, j, 2, 1, p === 3 ? "#414065" : "#825047");
      }
      line(x, y - 10, x - s * 22, y + 4, "#241a32", 5);
      for (let j = 0; j < 4; j++)
        line(
          x,
          y * 0.4 - j * 4,
          x + s * (j % 2 ? 1 : -1) * 40,
          0,
          "#241a32",
          4,
        );
      bush(x, y, 8);
    }
    for (let i = 0; i < 32; i++) {
      let k = rng();
      bush(
        w * 0.5 + s * (0.17 + 0.35 * k) * w,
        h * (rng() * 0.14 + k * 0.18) - 9,
        8 + Math.floor(rng() * 10),
      );
    }
    for (let i = 0; i < 12; i++)
      bush(
        w / 2 + s * w * (0.36 + rng() * 0.15),
        h * (0.95 + rng() * 0.09),
        11,
      );
    for (let i = 0; i < 80; i++) {
      let x = w * 0.5 + s * w * (0.18 + rng() * 0.33),
        y = h * (0.56 + rng() * 0.44);
      line(x, y, x - 2, y - 3, lit);
      line(x, y, x + 2, y - 2, deep);
      if (i % 3 === 0) {
        box(
          x - 1,
          y - 4,
          3,
          2,
          ["#ffac75", "#f585aa", "#ab9aff", shine][i % 4],
        );
        box(x, y - 5, 1, 3, gold);
      }
    }
  }
}
function arch(x, y, r, purple) {
  let col = purple ? "#b048ff" : "#29bdff",
    bright = purple ? "#ffbaff" : "#a2ffff",
    dark = purple ? "#461197" : "#074ab9";
  glow(x, y - r, 2.7 * r, col + "a0");
  oval(x, y, r + 9, 4, ink);
  for (let i = 0; i < 3; i++)
    shade(x - r - 8 + i * 3, y - i * 3, r * 2 + 17 - i * 6, 5, "#6c6781");
  y -= 6;
  box(x - r, y - r, r * 2, r, ink);
  oval(x, y - r, r, r, ink);
  for (let i = 0; i < 5; i++)
    oval(
      x,
      y - r,
      r - i * 2,
      r - i * 2,
      [bright, col, dark, "#261058", "#141431"][i],
    );
  for (let j = 0; j < 95; j++) {
    let k = j / 95,
      a = 14 * k + T / 470;
    box(
      x + Math.cos(a) * r * k,
      y - r + Math.sin(a) * r * k,
      2,
      1,
      j % 4 ? col : bright,
    );
  }
  for (let s of [-1, 1]) {
    for (let i = 0; i < 4; i++)
      shade(
        x + s * (r + 2) - 4,
        y - i * (r / 4) - r / 4,
        9,
        Math.ceil(r / 4) + 2,
        "#77718d",
      );
    box(x + s * r, y - r, 1, r, col);
  }
  for (let i = 0; i <= 12; i++) {
    let a = (i * Math.PI) / 12,
      X = x + Math.cos(a) * (r + 2),
      Y = y - r - Math.sin(a) * (r + 2);
    shade(X - 4, Y - 4, 10, 10, i % 2 ? "#716986" : "#8b89a3");
    if (i % 3 === 0) gem(X, Y, 2, col);
  }
  gem(x, y - 2 * r - 4, 6, ink);
  gem(x, y - 2 * r - 4, 5, col);
  gem(x, y - 2 * r - 5, 2, bright);
  for (let j = 0; j < 12; j++)
    spark(
      x + Math.sin(j * 72) * r,
      y - ((T / 55 + j * 14) % (r * 2)),
      bright,
      j % 2,
    );
}
function board(x, y, right) {
  oval(x, y, 22, 3, "#10102480");
  for (let a of [-16, 12]) shade(x + a, y - 27, 5, 29, "#91502d");
  shade(x - 21, y - 28, 43, 23, "#98552c");
  for (let j = 0; j < 4; j++) box(x - 19, y - 24 + j * 5, 39, 1, "#703724");
  shade(x - 24, y - 31, 49, 6, "#ac6036");
  shade(x - 19, y - 34, 39, 5, "#cf8444");
  for (let s of [-1, 1]) box(x + s * 18, y - 29, 2, 2, gold);
  if (!right)
    for (let a of [-14, -4, 6]) {
      let Y = y - 22 + Math.round(a / 5);
      shade(x + a, Y, 10, 14, "#ffe4a1");
      box(x + a + 4, Y, 2, 2, "#bb392d");
      for (let i = 0; i < 3; i++)
        box(x + a + 2, Y + 4 + 2 * i, 5 - i, 1, "#a36a45");
    }
  else {
    box(x - 15, y - 24, 31, 17, "#3a2331");
    spark(x - 11, y - 15, gold);
    spark(x + 11, y - 18, gold);
  }
}
let cache, key;
export function forest(el, t, mode) {
  init(el, t);
  let k = [w, h, phase()].join();
  if (k !== key) {
    key = k;
    cache = document.createElement("canvas");
    cache.width = w;
    cache.height = h;
    init(cache, t);
    landscape(mode);
    init(el, t);
  }
  c.drawImage(cache, 0, 0);
  if (mode === "hub") {
    let r = Math.max(
      14,
      Math.min(26, Math.round(Math.min(w * 0.083, h * 0.13))),
    );
    for (let s of [-1, 1]) {
      let x = w * (0.5 + 0.265 * s);
      arch(x, h * 0.43, r, s < 0);
      board(x, h * 0.815, s === 1);
      let tx = x + s * (r + 12),
        ty = h * 0.51;
      shade(tx - 2, ty - 12, 5, 14, "#764234");
      shade(tx - 4, ty - 14, 9, 5, "#75627b");
      glow(tx, ty - 15, 15, "#ff9145cc");
      gem(tx, ty - 16, 4, "#ff692f");
      gem(tx, ty - 15, 2, shine);
      box(tx + Math.sin(t / 120), ty - 20 - ((t / 155) % 4), 1, 3, gold);
    }
  }
  for (let i = 0; i < 50; i++) {
    let x = ((i * 137) % w) + Math.sin(i + t / 950) * 4,
      y = ((i * 71) % h) + Math.cos(i + t / 1200) * 4;
    if (i % 3 === 0) {
      box(x, y, 2, 1, "#8cc849");
      continue;
    }
    if (Math.sin(i + t / 520) > 0.15) {
      glow(x, y, 5, "#ffec6780");
      spark(x, y, shine, i % 5 ? 0 : 1);
    }
  }
}

export function mapArt(el, g, t) {
  init(el, t);
  const r = g.run,
    col = worlds[r.world][5],
    rng = random(17);
  box(0, 0, w, h, "#141329");
  for (let j = 0; j < 400; j++) box(rng() * w, rng() * h, 2, 1, "#232038");
  let dx = 80 - (r.pos % W) * 16,
    dy = 64 - Math.floor(r.pos / W) * 16;
  c.save();
  c.translate(dx, dy);
  for (let i = 0; i < W * H; i++) {
    let x = (i % W) * 16,
      y = Math.floor(i / W) * 16,
      f = r.tiles[i];
    if (!r.seen[i]) continue;
    if (f === "#" || f === "?") {
      shade(x, y, 16, 16, "#453856");
      box(x + 1, y + 1, 14, 2, col + "77");
      if (i % 9 === 0) {
        glow(x + 8, y + 8, 9, col + "cc");
        gem(x + 8, y + 6, 2, gold);
        box(x + 7, y + 9, 3, 5, "#743737");
      }
      box(x, y + 7, 16, 1, ink);
      box(x + 9, y, 1, 7, ink);
      box(x + 5, y + 8, 1, 7, ink);
      if (f === "#" && r.search?.at === i && r.search.reward) {
        line(x+8,y+3,x+6,y+7,"#af95ae");
        line(x+6,y+7,x+10,y+10,"#af95ae");
        spark(x+10,y+10,"#ffdfa2");
      }
      if (f === "?") {
        line(x + 4, y + 4, x + 9, y + 9, gold);
        line(x + 9, y + 9, x + 6, y + 12, gold);
      }
    } else {
      box(x, y, 15, 15, "#242138");
      box(x, y, 15, 15, col + "28");
      for (let j = 0; j < 3; j++)
        box(x + rng() * 12, y + rng() * 13, 2, 1, col + "44");
      if (i % 6 === 0) {
        let a = x + 2,
          b = y + 2;
        if (r.world === 0) {
          line(a, b + 4, a + 1, b, col);
          line(a, b + 4, a + 3, b + 2, col);
        }
        if (r.world === 1) {
          line(a, b, a + 3, b + 3, "#bcafb7");
          line(a, b + 3, a + 3, b, "#bcafb7");
        }
        if (r.world === 2) oval(a + 3, b + 3, 4, 2, "#657d32");
        if (r.world === 3) gem(a + 2, b + 2, 2, col);
        if (r.world === 4) line(a, b + 4, a + 4, b, col);
        if (r.world === 5) spark(a + 2, b + 2, gold);
      }
      if (f === ">") {
        for (let j = 0; j < 4; j++)
          box(x + 1 + j * 2, y + 2 + j * 3, 13 - j * 2, 2, shine);
        glow(x + 8, y + 8, 12, col + "99");
      }
      if (f === "$") {
        shade(x + 1, y + 4, 14, 10, "#b25b32");
        box(x + 2, y + 8, 12, 1, gold);
        box(x + 7, y + 8, 2, 3, gold);
      }
      if (f === "!")
        for (let j = 0; j < 3; j++) gem(x + 3 + j * 4, y + 9, 2, "#ed6a78");
    }
    if (dist(i, r.pos) > 4) box(x, y, 16, 16, "#07081bc0");
  }
  function sprite(i, id) {
    let canvas = document.createElement("canvas");
    canvas.width = canvas.height = 48;
    let main = c;
    if (id == null) hero(canvas, g, t);
    else creature(canvas, id, t, true);
    c = main;
    w = el.width;
    h = el.height;
    c.imageSmoothingEnabled = false;
    let x = (i % W) * 16,
      y = Math.floor(i / W) * 16;
    if (id == null) {
      glow(x + 8, y + 8, 16, "#ffd458aa");
      box(x + 1, y + 15, 14, 1, gold);
    }
    c.drawImage(canvas, x - 3, y - 6, 22, 22);
  }
  for (let e of r.foes)
    if (dist(e.pos, r.pos) <= 4) sprite(e.pos, r.world * 3 + e.kind);
  if (g.pet >= 0) {
    let pet = document.createElement("canvas");
    pet.width = pet.height = 48;
    let main = c;
    creature(pet, g.pet, t, false, g.wearHat);
    c = main;
    w = el.width;
    h = el.height;
    c.imageSmoothingEnabled = false;
    let at =
      r.trail != null && !r.foes.some((e) => e.pos === r.trail)
        ? r.trail
        : r.pos;
    c.drawImage(
      pet,
      (at % W) * 16 + (at === r.pos ? 10 : 2),
      Math.floor(at / W) * 16 + 2,
      13,
      13,
    );
  }
  sprite(r.pos, null);
  c.restore();
}
export function arena(el, g, t) {
  init(el, t);
  let col = worlds[g.run.world][5],
    rng = random(g.run.world + 3);
  box(0, 0, w, h, "#151329");
  glow(w * 0.65, h * 0.32, w * 0.6, col + "8a");
  for (let i = 0; i < 30; i++) {
    let x = rng() * w,
      y = rng() * h * 0.38;
    for (let j = 0; j < y; j++) box(x + j / 5, j, 13 - j * 0.55, 1, ink);
    box(x, h - y - 16, 12, y + 16, "#26203b");
  }
  box(0, h * 0.62, w, h * 0.4, "#252039");
  for (let i = 0; i < 140; i++)
    box(rng() * w, h * (0.62 + rng() * 0.38), rng() * 10, 1, col + "44");
  for (let [x, y] of [
    [0.25, 0.95],
    [0.75, 0.61],
  ]) {
    oval(x * w, y * h, 49, 8, ink);
    oval(x * w, y * h - 3, 48, 7, col);
    oval(x * w, y * h - 3, 46, 6, "#514464");
  }
  for (let j = 0; j < 30; j++)
    box((j * 71) % w, h - ((j * 93 + t / 55) % h), 1, 2, col);
}
export function building(el, i) {
  init(el, 0);
  let col = ["#ce5340", "#61a94c", "#5789d5", "#af69da", "#eb9441", "#b9415a"][
    i
  ];
  shade(6, 19, 36, 26, "#cf9861");
  shade(34, 6, 6, 15, "#88504a");
  for (let j = 0; j < 15; j++) {
    box(11 - j * 0.6, 7 + j, 26 + 1.2 * j, 2, ink);
    box(12 - j * 0.6, 7 + j, 24 + 1.2 * j, 1, j % 4 ? col : tone(col, 40));
  }
  shade(17, 26, 14, 19, "#6f382a");
  box(27, 36, 2, 2, gold);
  for (let x of [8, 32]) {
    shade(x, 26, 8, 10, gold);
    box(x + 4, 27, 1, 8, "#723831");
  }
  gem(24, 14, 6, ink);
  gem(24, 14, 4, gold);
  spark(24, 14, shine);
  if (i === 0) {
    for (let x = 3; x < 45; x += 5)
      shade(x, 21, 6, 6, x % 2 ? "#df6945" : "#fff1bc");
  }
  if (i === 1) {
    shade(32, 6, 9, 6, "#b4c485");
    oval(36, 5, 4, 4, "#89d371");
    oval(39, 2, 2, 2, "#bbf49a");
  }
  if (i === 2) {
    for (let x of [6, 38]) {
      box(x, 5, 1, 20, ink);
      box(x, 5, 8, 6, "#6391e8");
      gem(x + 4, 8, 2, shine);
    }
  }
  if (i === 3) {
    oval(23, 15, 4, 3, shine);
    for (let x of [18, 22, 26, 29])
      box(x, 9 + Math.abs(24 - x) * 0.5, 2, 2, shine);
  }
  if (i === 4) {
    for (let x of [4, 12, 32, 39]) {
      oval(x, 42, 4, 3, "#419a43");
      gem(x, 39, 2, "#f288b8");
    }
  }
  if (i === 5) {
    for (let x of [5, 13, 30, 38]) shade(x, 22, 5, 23, "#eacc98");
  }
}

export function icon(el, i) {
  init(el, 0);
  let a = [
    ["#d53252", "#ff7272"],
    ["#ffc938", "#fff690"],
    ["#d27c29", gold],
    ["#ea482a", "#ffb52f"],
    ["#6383db", "#bccffc"],
    ["#995036", "#f49e43"],
    ["#6337b5", "#ca8cff"],
    ["#11857d", "#7ef1ce"],
    ["#b7492e", "#fff6b3"],
    ["#6f82ac", "#cce6ef"],
  ][i];
  let pattern = [
    "01100110/12211221/12211111/11111111/01111110/00111100/00011000",
    "00002220/00022200/00222000/02222220/00011000/00110000/01100000",
    "00222200/02122120/21222211/21211211/21222211/02111110/00111100",
    "00010000/00011000/01011100/01112110/11222111/11222111/01122110/00111100",
    "00022000/00211200/02122120/02111120/02222220/00122100/01211210/12222221",
    "00222200/02111120/12111121/12222221/11122111/12222221/12111121/01111110",
    "00002000/02002000/00022200/00222220/00022200/02002000/00002020/02000000",
    "00220011/02222111/02222111/00220011/00000000/02222111/22222211/21111201",
    "01100110/12211221/12211221/12211221/12211221/12211221/01111110/00011000",
    "00022000/02022020/00222200/22100122/22100122/00222200/02022020/00022000",
  ][i];
  pattern.split("/").forEach((s, y) =>
    [...s].forEach((n, x) => {
      if (+n) box(x, y, 1, 1, a[+n - 1]);
    }),
  );
}
