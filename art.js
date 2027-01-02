import * as Spikes from "./spikes.mjs";
import {names as pathWeapons} from "./heirlooms.mjs";
import {armorLevel,level as weaponLevel} from "./weapon-effects.mjs";
import {design as weaponDesign} from "./arsenal.mjs";
import {sampleIndex,equippedSample} from "./weapon-samples.mjs";
import {hues,patterns} from "./workshop.mjs";
import {drawPet} from "./sanctuary/display.mjs";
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
export const hairStyles=["Windswept","Spiked","Long","Headband","Twin Buns","Curls","Mohawk"];
export const expressions=["Neutral","Joyful","Fierce","Wink","Surprised"];

function expression(id,face,side,t){
  if(!id)return;
  const blink=t%3800<160;
  const mouth=side?15:24;
  for(const x of side?[15]:[18,28]){
    const left=x<24;
    box(x-1,17,5,5,face);
    if(id===1||id===3&&!left){
      box(x-1,19,5,1,ink);
      box(x,18,3,1,ink);
      box(x-1,20,5,1,tone(face,-28));
      box(x-1,21,4,1,"#e57768");
    }else{
      const round=id===4&&!blink;
      box(x,17,round?4:3,blink?1:4,ink);
      if(!blink)box(x,17,round?2:1,round?2:1,shine);
      if(id===2){
        box(x-1,left?16:17,3,2,ink);
        box(x+2,left?17:16,2,2,ink);
      }
    }
  }
  if(id===1||id===3){
    box(mouth-2,22,5,1,ink);
    box(mouth+2,21,1,1,ink);
    if(id===1)box(mouth-3,21,1,1,ink);
  }else if(id===2)box(mouth-2,22,5,1,ink);
  else if(id===4)box(mouth-1,21,3,2,ink);
}

function styledHair(id,mane,side,back,band,face){
  const light=tone(mane,54),deep=tone(mane,-42);
  function curl(x,y,r){
    oval(x,y,r,r,ink);
    oval(x,y,r-1,r-1,deep);
    oval(x,y-1,r-1,r-2,mane);
    box(x-2,y-r+2,3,1,light);
    box(x-2,y-r+3,1,1,light);
  }
  if(id<4){
    const palette={X:ink,d:deep,m:mane,h:light,b:band,l:tone(band,65),g:gold};
    function pixels(x,y,rows){
      rows.forEach((row,j)=>{
        for(let i=0;i<row.length;i++)if(palette[row[i]])box(x+i,y+j,1,1,palette[row[i]]);
      });
    }
    if(id===0){
      // A long diagonal fringe and a swept-back cowlick.
      pixels(10,2,[
        "                XXXXX",
        "           XXXXXXmmX",
        "        XXXXmmhhmmmXXXXXXX",
        "      XXXmmhhmmmmmmmmmmmX",
        "    XXXmmhhmmmmmmddmmmdX",
        "   XXmmhhmmmmmmddmmmmmmXXX",
        "  XXmhmmmmmmmdmmmmhhmmmmmXX",
        " XXmmmmmmmdmmmmmhhmmmmddmmX",
        "XXmmdmmddmmmmmhhmmmmddddmX",
        "XXXdmmdmmmmmhmmmmdddXddmmX",
        "  XXdmmmmmmmmmdddXX  XdmmX",
        "  XXmmmmmmmdddXXX    XdmmX",
        "  XmmmmmdddXXX       XdmdX",
        " XXmmdXXX             XddX",
        " XddXX                XdX",
        " XXX                   XX"
      ]);
    }else if(id===1){
      pixels(7,1,[
        "                XX",
        "         XX    XmhX      XX",
        "         XhX  XXmmX    XXhX",
        "    XX   XmhXXmmmmmX XXmhmX",
        "    XhXXXXmmhmmmdmmXXmmhmdX  XXX",
        "    XmmhhmmmdmmmddmmmmmmmdXXXhmX",
        " XX  XmmmhmmddmmddmmmddmmmmmhmX",
        " XhXXXXmmmmmddmmmmmmmddmmmhmmX",
        "  XmmhhmmmmmmmmhhhhmmmmmmmmmX",
        "   XmmmmddmmhhmmmmmmmmdddmmmXXX",
        "    XmmmmmdmmmmdmmmdmmmmmmddX",
        "  XXmmdmmddmmdddmmddmdmmdmmX",
        " XXddXXXdXXmdXXdmmdXddXXddmXX",
        " XXX   XX XdX  XddX XX  XXddX",
        "          XX    XX        XXX"
      ]);
    }else if(id===2){
      // Parted hair with shoulder-length locks framing the face.
      if(back){
        shade(11,8,27,21,mane);
        for(const x of [13,19,25,31]){
          shade(x,14,5,15+(x%4),mane);
          box(x+1,16,1,8,light);
        }
      }
      for(const dir of side?[1]:[-1,1]){
        c.save();c.translate(24,0);c.scale(dir,1);
        pixels(0,4,[
          "XXXXXXX",
          "XmmmmmmXXX",
          "XdmmhhhhmmXX",
          "XdmmmmmmhmmmX",
          "XddmmmmmmhhmmX",
          " XddmmmmmmmmhX",
          "  XXddmmmmmmmX",
          "    XXddmmmhmmX",
          "      XXddmmhmX",
          "        XdmmhmX",
          "         XdmhmX",
          "         XdmhmX"
        ]);
        shade(10,15,6,14,mane);
        box(12,15,2,10,light);box(11,16,1,11,deep);
        box(10,26,3,4,ink);box(11,26,2,3,mane);
        c.restore();
      }
      if(side){
        pixels(11,4,[
          "        XXXXXXXXX",
          "     XXXmmmmmmmmmXX",
          "   XXmmhhhhhhmmmmmmX",
          "  XmmhhmmmmmmmmddddX",
          " XmmhmmmmmddmmmmmmdX",
          " XmmmmmddXddmmmhmmmX",
          "XmmmmddXX XddmmmhmmmX",
          "XmmddXX    XdmmmhmmmX",
          "XddXX       XdmmmhmmX",
          "XXX          XdmmhmmdX",
          "              XdmmmmdX",
          "               XdmmmdX"
        ]);
        shade(28,15,6,15,mane);box(30,16,1,10,light);
      }else if(!back){
        box(20,12,9,3,face);
        box(22,11,5,1,face);
        box(24,10,1,1,face);
      }
    }else{
      // Close crop under a knotted, coat-colored band.
      oval(24,11,11,5,ink);oval(24,11,10,4,mane);
      box(18,8,9,1,light);
      pixels(33,10,[
        "  XX      XXX",
        " XbbXXXXXXblX",
        "XbllbbbbllbX",
        "XbbgXXXXXXX",
        " XXbbXX",
        "   XbbbXX",
        "    XlbblXX",
        "     XXbbbX",
        "       XXXX"
      ]);
      shade(11,11,26,6,band);
      box(13,13,22,2,band);
      gem(side?16:24,13,2,gold);
    }
  }else if(id===4){
    oval(24,10,11,6,ink);oval(24,10,10,5,mane);
    for(const x of side?[32]:[13,35]){
      curl(x,7,6);
      box(x-3,10,7,2,band);box(x-1,10,3,2,gold);
      shade(x-2,12,5,8,mane);
    }
    for(const x of [17,22,27])shade(x,8,6,x===22?5:7,mane);
  }else if(id===5){
    for(const [x,y] of [[13,14],[35,14],[14,9],[33,9],[19,6],[28,6],[24,5],[19,11],[29,11],[24,10]])
      curl(x,y,5);
    if(back)for(const x of [14,21,28,34])curl(x,17,5);
  }else if(id===6){
    oval(24,10,11,5,ink);oval(24,10,10,4,deep);
    for(const x of [15,18,29,32])box(x,9,1,3,mane);
    for(const x of side?[32,27,22,17,12]:[18,25,21]){
      const y=side?Math.round(Math.abs(22-x)*.45)+1:x===21?1:4;
      shade(x,y,6,15-y,mane);
      box(x+1,y+2,2,5,light);
    }
    if(back)shade(21,11,7,12,mane);
  }
}

import {weapon,equipped} from "./heirlooms.mjs";
const heirlooms=new Map();
import {divines as divineSets,current as armorAt} from "./armor.mjs";
import {season as armorSeason} from "./weapon-loot.mjs";
import {seasonalTitles as armorTitles} from "./armor.mjs";
import {accents,layer as armorLayer} from "./armor-art.mjs";
export function hero(el, g, t = 0, back = false, side = 0, stride = 0, swing = null, unarmed = false, expanded = false) {
  init(el, t);
  const ox=expanded?16:0,oy=expanded?21:0;
  c.save();c.translate(ox,oy);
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
  const mode=armorLevel(),armor=g.armor, look=armor?[0,1,2,3,4,5].map(i=>armorAt(g,i)?.set.art??-1):[];
  const customHead=look[0]>=0&&!armor?.helmet,omitCape=armor?.cape||look[5]>=0;
  function layer(i){
    if(!(look[i]>=0)||i===0&&armor.helmet||i===5&&armor.cape)return;
    const tile=armorLayer(look[i],i,{side:Math.sign(side),back:!!back,t:mode||armor.effects===false?1:Math.floor(t/100)/10,walk:Math.round(stride),safe:!!armor.safe,burst:0});
    c.save();c.setTransform(1,0,0,1,ox,oy);c.imageSmoothingEnabled=false;
    if(side>0){c.translate(48,0);c.scale(-1,1)}
    c.translate(24,15+(i===2||i===3?0:idle));
    if(!expanded&&i===5)c.scale(.64,.74);
    if(!expanded&&i===0){
      const height=[15,12,16,24,22,23,22,17,16,20,26,16,18,21,18,18,24,16,24,23][look[i]]??26;
      if(height>14){c.translate(0,2);c.scale(1,16/height)}
    }
    if(i===4&&swing!=null){
      c.translate(-Math.round(3*Math.sin(swing)),-Math.round(3*Math.abs(swing)));
    }
    if(i===5&&stride&&!mode&&armor.effects!==false)c.translate(Math.sign(stride),-1);
    c.drawImage(tile,-40,-36);c.restore();
  }
  const helmet=!customHead&&!armor?.helmet&&(gear[0]||[4,6,8].includes(role));
  const hat=!customHead&&!armor?.helmet&&!helmet&&[2,3,5,9,11].includes(role);
  const covered=helmet||hat||customHead;
  function drawHeadBase() {
    // Compact helmets fit below the full hair silhouette. Keep only the jaw
    // and face beneath visible headgear, including in side and rear views.
    if (covered) {
      oval(24, 19, 10, 6, ink);
      oval(24, 19, 9, 5, tone(face, -18));
    } else {
      oval(24, 15, 12, 10, ink);
      oval(24, 15, 11, 9, tone(mane, side ? -40 : -45));
    }
  }
  function equip(i, def) {
    const it=gear[i];
    if(!it)return def;
    return it.world!=null&&it.tier<4? tone(hues[it.world],(it.tier-2)*23):colors[it.tier];
  }
  let idle = Math.round(Math.sin(t / 370) * 0.65);
  oval(24, 45, 15, 2, "#10102580");
  if(!mode&&armor?.effects!==false&&armor?.aura){
    c.save();c.setTransform(1,0,0,1,ox,oy);
    if(armor.aura==="shades"){
      c.globalAlpha=.4;
      for(const side of [-1,1]){
       const d=divineSets[(Math.floor(t/1200)+(side===1?10:0))%20];
       c.save();c.translate(24+side*15,17+Math.round(3*Math.sin(t/500)));c.scale(.43,.43);
       for(const i of [5,2,3,1,4,0])c.drawImage(armorLayer(d.art,i,{t:1,safe:!!armor.safe,walk:0,burst:0}),-40,-36);
       c.restore();
      }
    }else for(let j=0;j<18;j++){
     const a=t/1500+j*Math.PI/9;
     c.fillStyle=j<9?"#fff4ac":"#8e6dda";c.fillRect(23+Math.round(20*Math.cos(a)),23+Math.round(20*Math.sin(a)),2,2);
    }
    c.restore();
  }
  const aura=g.divine?.aura;
  if(g.eternalArsenal&&g.eternalAura&&!weaponLevel()){
    c.save();
    for(let j=0;j<3;j++){
      const u=((t+j*600)%4200)/1800;
      if(u>=1)continue;
      c.globalAlpha=.78*Math.sin(u*Math.PI);
      const x=[5,41,24][j],y=32-Math.round(u*24);
      c.fillStyle=j===1?"#ba9aff":"#fff1a3";
      c.fillRect(x,y,2,14);c.fillRect(x-3,y+9,8,2);
      if(j===1)c.fillRect(x-3,y+1,8,4);
    }
    c.restore();
  }else if(aura){
    const palette={might:"#ff834a",life:"#78fab6",tempest:"#78ddff",wisdom:"#c7a1ff",order:"#ffcf77",fate:"#ff90e6",harmony:"#ffe7bc",equilibrium:"#ffffc5"};
    const hue=palette[aura],time=t/870;
    c.save();
    if(aura==="equilibrium"){
      for(const side of [-1,1]){
        c.fillStyle=side<0?"#fff8cf":"#4d3983";
        for(let j=0;j<8;j++)c.fillRect(23+side*(10+j*1.5),16-j,2,16+j%3);
      }
      oval(24,6,7,6,hue);oval(24+Math.round(Math.sin(time)),6,5,5,"#181229");
    }
    for(let j=0;j<14;j++){
      const a=time+j*6.283/14,x=Math.round(24+19*Math.cos(a)),y=Math.round(26+17*Math.sin(a));
      c.fillStyle=hue;
      if(aura==="life"){
        c.fillRect(x,y,2,1);if(j%4===0){c.fillStyle="#ff93c2";c.fillRect(x,y-1,1,3)}
      }else if(aura==="order"){
        c.fillRect(x,y,2,2);c.fillRect(y-2,Math.round(26+8*Math.cos(a)),1,1);
      }else if(aura==="tempest"){
        if(j%3===0)for(let k=0;k<7;k++)c.fillRect(x+(k%3)-1,y+k,1,2);
      }else if(aura==="might"){
        c.fillRect(x,Math.round(45-(j*13+time*12)%31),2,2);
      }else{
        if((aura==="harmony"||aura==="equilibrium")&&j%2)c.fillStyle="#985bfa";
        c.fillRect(x,y,1,3);c.fillRect(x-1,y+1,3,1);
        if(aura==="wisdom")c.fillRect(x+1,y+2,2,2);
      }
    }
    c.restore();
  }
  if (g.aura)
    for (let j = 0; j < 9; j++)
      spark(
        24 + 19 * Math.cos(t / 500 + j * 2),
        24 + 20 * Math.sin(t / 500 + j * 2),
        gold,
      );
  if(!back)layer(5);
  if (side) {
    // Left profile, mirrored as a complete pose for right travel.
    c.save();
    if (side > 0) {
      c.translate(48, 0);
      c.scale(-1, 1);
    }
    const cape = equip(10, g.cloak ? gold : "#a92e38");
    for (const leg of [-1, 1]) {
      const step = stride * leg, x = 20 + leg * 2 + step;
      shade(x, 34, 8, 9, equip(2, "#57506b"));
      shade(x - 3, step < 0 ? 38 : 40, 12, 6, equip(3, "#794533"));
    }
    c.translate(0, idle);
    if(!omitCape)for (let j = 0; j < 16; j++) {
      const x = 26 + Math.floor(j * (stride ? .68 : .43));
      box(x, 24 + j, 10, 1, ink);
      box(x + 1, 24 + j, 7, 1, tone(cape, -38));
      box(x + 4, 24 + j, 3, 1, cape);
    }
    shade(16, 23, 16, 14, equip(1, coat));
    box(17, 33, 14, 3, "#50262a");
    if(!omitCape)shade(14, 23, 20, 6, cape);
    gem(16, 26, 2, equip(7, gold));
    shade(20, 26, 10, 8, equip(1, coat));
    shade(12, 31, 10, 7, equip(4, "#925232"));
    if (gear[8] || gear[9]) box(17, 33, 2, 2, equip(8, equip(9, gold)));
    drawHeadBase();
    if (!covered && g.hair === 2) shade(31, 12, 7, 18, mane);
    shade(12, 12, 15, 13, face);
    box(11, 20, 4, 3, ink);
    box(12, 20, 4, 2, face);
    box(15, 17, 3, t % 3800 < 160 ? 1 : 4, ink);
    if (t % 3800 >= 160) box(15, 17, 1, 1, shine);
    shade(24, 17, 5, 6, face);
  } else {
    for (let s of [-1, 1]) {
      shade(20 + s * 5, 35, 8, 8, equip(2, "#57506b"));
      shade(19 + s * 6, 40, 10, 6, equip(3, "#794533"));
    }
    c.save();
    c.translate(0, idle);
    let cape = equip(10, g.cloak ? gold : "#a92e38");
    if(!omitCape)for (let j = 0; j < 16; j++) {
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
    if(back&&!omitCape) shade(16, 25, 17, 16, cape);
    else if(!back&&!omitCape) {
      box(15, 23, 19, 4, cape);
      box(18, 27, 10, 2, tone(cape, 45));
      gem(24, 28, 2, equip(7, gold));
    }
    if (!covered && g.hair === 2) {
      shade(12, 10, 25, 17, mane);
      shade(11, 19, 5, 10, mane);
    }
    drawHeadBase();
    if (!back) {
      shade(14, 12, 21, 13, face);
      box(16, 16, 17, 6, face);
      for (let x of [18, 28]) {
        box(x, 17, 3, t % 3800 < 160 ? 1 : 4, ink);
        if (t % 3800 >= 160) box(x, 17, 1, 1, shine);
        box(x - 1, 21, 4, 1, tone(face, -38));
      }
    }
  }
  if(!back||side)expression(g.expression,face,side,t);
  layer(2);layer(3);layer(1);layer(4);
  if(back)layer(5);
  if(!omitCape&&gear[10]?.tier>=3){
    for(const x of side?[36]:[12,35])spark(x,38,shine);
    if(back)gem(24,33,4,shine);
  }
  if(customHead)layer(0);
  else if (helmet) {
    let col = equip(0, metal);
    shade(12, 7, 25, 10, col);
    shade(11, 13, 27, 5, col);
    for (let x of side ? [23, 32] : [12, 33]) shade(x, 15, 4, 8, col);
    shade(side ? 13 : 21, 4, 7, 14, gold);
    gem(side ? 16 : 24, 13, 2, coat);
    if(gear[0]?.tier>=2){
      for(const x of [12,33]){
        const d=x===12?-1:1;
        line(x,11,x+d*4,5,ink,4);
        line(x+1,10,x+1+d*4,5,col,2);
        if(gear[0].tier>=3)line(x+1+d*4,5,x+d*3,1,gold,2);
      }
      if(gear[0].tier===4){
        gem(24,5,5,gold);gem(24,5,3,shine);
        spark(9,14,shine);spark(39,13,shine);
      }
    }
  } else {
    if(!covered)styledHair(g.hair??0,mane,side,back,coat,face);
    if (role === 10 && !covered && g.hair!==3) box(13, 12, 23, 3, coat);
    if (hat) {
      for (let i = 0; i < 9; i++)
        box(24 - i * 1.4, 2 + i, 4 + i * 2.8, 1, i === 0 ? ink : coat);
      shade(9, 10, 30, 5, coat);
      gem(26, 11, 2, gold);
    }
  }
  c.save();
  if(unarmed){c.restore();c.restore();c.restore();return}
  if(swing!=null){
    c.translate(10+Math.sin(swing)*4,30);c.rotate(swing);c.translate(-10,-30);
  }
  const legacy=equipped(g);
  // Public profiles may identify the main hand only by slot key and name.
  const hand=legacy==null&&gear[5]?weaponDesign(gear[5].slot==null?{...gear[5],slot:5}:gear[5]):null;
  if(!mode&&armor&&armor.effects!==false){
    const set=look[0]>=0&&look.every(n=>n===look[0])?armorAt(g,0).set:null;
    if(set||armor.cycle){
      c.save();c.setTransform(1,0,0,1,ox+24,oy+15);
      if(side>0||!side&&back)c.scale(-1,1);
      if(set&&swing!=null&&["Rare","Epic","Divine","Legacy"].includes(set.tier)){
        c.fillStyle=set.visual.p[6];
        for(let j=0;j<4;j++)c.fillRect(-14+j*3,10+Math.round(5*Math.cos(swing+j)),1,2);
      }
      accents(c,set?.art,t/1000,armorSeason(g),!!set&&(legacy!=null?pathWeapons[legacy]:hand?.name)===set.visual.weapon,armor.cycle&&armorTitles(g).length===5);
      c.restore();
    }
  }
  const sample=sampleIndex(hand?.id);
  if(sample>=0){
    c.save();c.setTransform(1,0,0,1,ox,oy);
    c.imageSmoothingEnabled=false;
    const glowId=g.workshop?.placed?.effect;
    if(glowId!=null&&!weaponLevel()){
      c.fillStyle=hues[Math.floor(glowId/patterns.length)];
      for(let j=0;j<3;j++)c.fillRect((side>0||!side&&back?34:8)+j*2,31-(j*8+Math.floor(t/110))%18,2,2);
    }
    equippedSample(c,sample,side,back,t,swing);
    c.restore();
  }else if(legacy!=null||g.worn?.[5]?.name==="Gatekeeper’s practice blade"){
    c.save();c.translate(9,30);c.rotate(-.24);c.scale(.75,.75);c.translate(-16,-24);
    const id=legacy??-1;
    if(!heirlooms.has(id)){
      const tile=document.createElement("canvas");
      tile.width=tile.height=32;weapon(tile.getContext("2d"),id);
      heirlooms.set(id,tile);
    }
    c.imageSmoothingEnabled=false;c.drawImage(heirlooms.get(id),0,0);
    if(legacy!=null&&!weaponLevel())for(let j=0;j<3;j++)box(5+j*8,27-(j*9+Math.floor(t/100))%24,2,2,j?"#ffdd88":"#5affef");
    c.restore();
  }else{
  const effect=g.workshop?.placed?.effect;
  const blade = effect!=null?hues[Math.floor(effect/patterns.length)]:equip(5,metal);
  const rank=gear[5]?.tier||0;
  if(!weaponLevel()&&(effect!=null||rank>=2)){
    glow(7,23,9,blade+"88");
    for(let j=0;j<3+rank;j++){
      const y=31-(j*7+Math.floor(t/90))%19;
      spark(3+(j*3)%9,y,blade);
    }
  }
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
    if(gear[5]?.world!=null){
      const style=gear[5].world;
      for(let j=0;j<3;j++){
        const x=6+j*2,y=18+j*4;
        if(style===0||style===2)line(x,y,x+3,y-3,blade,2);
        if(style===1||style===3)gem(x,y,style===1?2:3,blade);
        if(style===4||style===5)spark(x+Math.floor(Math.sin(t/160+j)*2),y,style===4?"#ffb939":shine);
      }
    }
    if(rank>=1)gem(10,30,2,blade);
    if(rank>=3){
      line(5,30,3,25,blade,2);line(14,29,15,23,blade,2);
      if(rank===4)gem(6,14,4,gold);
    }
  }
  }
  c.restore();
  const twoHands=["Greatsword","Dual Daggers","Fist Weapons","Bow","Crossbow","Scythe","Staff","Halberd","Battleaxe","Warhammer","Instrument"].includes(hand?.family);
  if (!twoHands&&(gear[6] || [1, 4, 6].includes(role))) {
    if (side) c.translate(-12, 0);
    shade(32, 25, 12, 13, equip(6, coat));
    gem(37, 31, 4, gold);
    gem(37, 31, 2, coat);
  }
  c.restore();c.restore();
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
function landscape() {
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
let cache, key;
export function forest(el, t) {
  init(el, t);
  let k = [w, h, phase()].join();
  if (k !== key) {
    key = k;
    cache = document.createElement("canvas");
    cache.width = w;
    cache.height = h;
    init(cache, t);
    landscape();
    init(el, t);
  }
  c.drawImage(cache, 0, 0);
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

export function mapArt(el, g, t, still=false) {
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
      const node=r.nodes?.[i];
      if(node!=null){
        const color=node===2?"#ffd878":node?"#9fe6ff":"#99ed77";
        if(node===2)glow(x+8,y+8,9,"#ffa43aaa");
        if(node===0){
          line(x+8,y+13,x+8,y+5,color,2);
          oval(x+5,y+7,3,2,color);oval(x+11,y+4,3,2,color);
        }else{
          gem(x+6,y+9,5,color);gem(x+10,y+6,4,color);
          spark(x+10,y+4,shine);
        }
        if(g.workshop?.placed?.tool!=null)spark(x+3,y+3,hues[Math.floor(g.workshop.placed.tool/patterns.length)]);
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
      if(Spikes.plate(f))Spikes.draw(c,r,i,x,y,still);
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
  if (g.sanctuary?.equipped) {
    let pet = document.createElement("canvas");
    pet.width = pet.height = 48;
    let main = c;
    drawPet(pet,g.sanctuary.equipped,t,{quiet:g.sanctuary.quiet,fx:g.sanctuary.fx,face:({1:'right','-1':'left',[W]:'down',[-W]:'up'})[r.pos-r.trail]||'down'});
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
  Spikes.impact(c,r,still);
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

// Bench thumbnails use the same 48-pixel canvas and palette as the hero.
export function design(el,{world,kind},t){
  init(el,t);
  const tint=hues[world],wood="#ab5e37",dark=tone(tint,-95);
  oval(24,40,16,3,"#0a0b19");
  if(kind==="chair"){
    shade(11,7,24,24,wood);shade(14,10,18,18,dark);
    gem(23,17,4,tint);
    for(const x of [12,31])shade(x,31,5,10,wood);
    shade(9,26,29,8,tint);
  }else if(kind==="nest"){
    oval(24,31,19,9,wood);oval(24,28,18,8,tint);
    oval(24,28,14,5,dark);shade(14,19,19,10,tint);
    for(let i=0;i<5;i++)box(12+i*6,35,2,3,gold);
  }else if(kind==="lamp"){
    glow(24,20,22,tint+"66");shade(21,24,6,16,wood);
    shade(15,10,18,20,gold);shade(17,12,14,16,tint);
    box(22,14,4,12,shine);shade(12,8,24,5,wood);gem(24,6,4,gold);
  }else if(kind==="banner"){
    shade(7,6,6,36,wood);shade(12,9,26,21,dark);
    for(let i=0;i<10;i++)box(14+i,28+i,22-i*2,1,dark);
    gem(25,20,9,tint);gem(25,20,5,gold);gem(10,6,4,shine);
  }else if(kind==="tool"||kind==="effect"){
    line(11,37,32,12,ink,6);line(12,37,33,12,kind==="tool"?wood:tint,4);
    line(14,28,22,36,gold,3);
    if(kind==="tool"){
      line(18,8,33,12,tint,5);line(33,12,39,27,tint,4);
    }else{
      glow(28,16,17,tint+"66");
      for(let i=0;i<5;i++)spark(20+i*5,24-(Math.floor(t/120)+i*3)%17,tint);
    }
  }else{
    const liquid=kind==="ether"?"#639aff":"#f46168";
    oval(24,27,13,13,tint);oval(24,27,11,11,dark);
    oval(24,29,10,8,liquid);shade(18,8,12,11,tint);
    shade(20,5,8,7,wood);box(16,22,3,7,shine);spark(30,25,shine);
  }
}
