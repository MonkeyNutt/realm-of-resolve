import {named,weapons} from "./weapon-catalog.mjs";
import {equipped,names} from "./heirlooms.mjs";

export const modes=["Full","Reduced","Off"];
const quiet=globalThis.matchMedia?.("(prefers-reduced-motion: reduce)");
let prefs={};
export let sound=()=>{};
export function configure(settings,play){prefs=settings;sound=play}
export function armorLevel(){
 return prefs.armorEffects===2?2:quiet?.matches||prefs.low||prefs.still||prefs.armorEffects===1?1:0;
}
export function level(){
 if(prefs.weaponEffects===2)return 2;
 return quiet?.matches||prefs.low||prefs.still||prefs.weaponEffects===1?1:0;
}
export function current(g){
 const role=equipped(g),it=g.worn?.[5];
 return role!=null?named.get(names[role]):weapons.get(it?.weaponId)||named.get(it?.name);
}
const reach=new Set(["Bow","Crossbow","Staff","Wand","Grimoire","Orb","Instrument","Chakrams"]);
export const ranged=d=>reach.has(d?.family);
export function gesture(f,u,impact){
 const arc=impact?1-u:u;
 switch(f){
 case "Katana":return 1.6*arc**4;
 case "Spear / Lance":case "Crossbow":return .8*arc;
 case "Warhammer":case "Battleaxe":return impact?1.45*arc:-.85+2.3*u**3;
 case "Dual Daggers":case "Fist Weapons":return Math.sin(arc*8)*.52;
 case "Bow":case "Orb":case "Grimoire":return .16*arc;
 case "Staff":case "Wand":return .88*arc;
 default:return impact?1.65*arc:-.48+2.13*u*u;
 }
}
// Coordinates are local to the intended target. Draw only from the combat
// snapshot and normalized time, never consume gameplay randomness.
export function strike(c,d,source,dest,u,impact,low=false,tint){
 if(!d||level()===2)return;
 const f=d.family,id=d.id,rank=d.tier??3,legacy=d.group==="legacy";
 const reduced=low||level()===1;
 const warm=/inferno|fire|magma|ember|flame|molten|pyre|blood|sunflare|solar|brimstone|crimson/.test(id);
 const cold=/ice|winter|snow|frost|glacier|frozen|icicle|tundra|avalanche/.test(id);
 const green=/venom|poison|viper|mire|serpent|thorn|briar|rotcaller|plague/.test(id);
 const hue=legacy?"#69fff3":d.group==="Spring"?"#ff9fd4":d.group==="Summer"&&id!=="sunflare"?"#46edff":d.group==="Autumn"?"#ff9235":
   d.group==="relic"?["#96fb54","#d792ff","#aeff29","#69efff","#ff5332","#ffd980"][d.world]:
   warm?"#ff6832":cold?"#80eaff":green?"#8ff74d":rank===4?(/last|seconds|chain|singularity|final|creator|constellation/.test(id)?"#b296ff":"#ffcf60"):
   ["#c8c6c5","#9ddea0","#72bcff","#c68fff"][rank];
 const white="#fff9df",dark="#1b1130",gold="#ffbe39",tau=2*Math.PI;
 const sx=source.x-dest.x,sy=source.y-dest.y;
 const p=impact?1:Math.min(1,Math.max(0,(u-.12)/.88)),q=impact?u:0;
 const x=sx*(1-p),y=sy*(1-p)-Math.sin(p*Math.PI)*9;
 c.save();c.translate(dest.x,dest.y);c.globalAlpha=impact?Math.min(1,(1-u)*2.6):1;
 function dot(x,y,k=hue,r=2){c.fillStyle=k;c.fillRect(Math.round(x-r/2),Math.round(y-r/2),r,r)}
 function line(a,b,x,y,k=hue,r=2){
   const n=Math.max(1,Math.ceil(Math.max(Math.abs(x-a),Math.abs(y-b))));
   for(let j=0;j<=n;j++)dot(a+(x-a)*j/n,b+(y-b)*j/n,k,r);
 }
 function ring(x,y,r,k=hue,aspect=1,start=0,end=tau,width=2){
   const count=Math.ceil(r*(end-start));
   for(let i=0;i<=count;i++){
     const a=start+(end-start)*i/Math.max(count,1);
     dot(x+r*Math.cos(a),y+r*aspect*Math.sin(a),k,width);
   }
 }
 function star(x,y,r,k=white){line(x-r,y,x+r,y,k,1);line(x,y-r,x,y+r,k,1);dot(x,y,white,3)}
 function skull(x,y){dot(x,y,white,10);dot(x,y+5,white,6);for(const s of [-1,1])dot(x+s*2,y,dark,3)}
 function wing(x,y,s,k){
   for(let j=0;j<5;j++)line(x+s*j,y+j,x+s*(20-j*2),y-13+j*5,k,3);
 }
 const arc=(start,end,r,h=1)=>{
   const a=start+(end-start)*(impact?1:p);
   const b=Math.max(start,a-(impact?1-q:1)*1.65);
   ring(0,0,r,hue,h,b,a,4);ring(0,0,r-2,white,h,b,a,1);
 };
 if(reduced){
   if(impact)star(0,0,5,hue);else if(ranged(d))dot(x,y,hue,4);else if(p>.58)line(-9,8,8,-9,hue,2);
   c.restore();return;
 }
 if(!impact||q<.32||f==="Chakrams"){
   const s=Math.max(0,(p-.37)/.63),z=s*42-21;
   switch(f){
   case "Sword":case "Dual Daggers":case "Katana":{
     if(!s)break;
     const a=f==="Katana"?Math.min(1,s**3*1.4):s;
     for(const dir of f==="Dual Daggers"?[-1,1]:[1]){
       const tilt=f==="Katana"?.3:dir;
       line(-22,19*tilt,-22+44*a,(19-38*a)*tilt,dir<0&&rank===4?"#ff3c61":hue,4);
       line(-22,19*tilt,-22+44*a,(19-38*a)*tilt,white,1);
     }break;
   }
   case "Greatsword":case "Halberd":arc(2.9,6.6,f==="Halberd"?29:25,.58);break;
   case "Scythe":arc(1.5,5.65,22);break;
   case "Battleaxe":case "Warhammer":
     if(s){line(-7,-26,-2,z,hue,4);line(-8,z,6,z,white,4);if(s>.86)ring(0,19,7+q*49,hue,.31)}break;
   case "Spear / Lance":if(s){line(-52,12,z,-z*.22,hue,4);line(z-9,-z*.22-4,z,-z*.22,white);line(z-7,-z*.22+5,z,-z*.22,white)}break;
   case "Bow":case "Crossbow":{
     const k=f==="Crossbow"?p**.65:p,ax=sx*(1-k),ay=sy*(1-k)-Math.sin(k*Math.PI)*(f==="Bow"?15:2);
     const a=Math.atan2(-sy,-sx);
     line(ax-21*Math.cos(a),ay-21*Math.sin(a),ax,ay,hue,2);
     for(const side of [-1,1])line(ax,ay,ax-7*Math.cos(a+side*.55),ay-7*Math.sin(a+side*.55),white);
     break;
   }
   case "Grimoire":
     ring(0,0,18*s);for(let j=0;j<5;j++){
       const a=j*tau/5+p;line(Math.cos(a)*17*s,Math.sin(a)*17*s,Math.cos(a+2.51)*17*s,Math.sin(a+2.51)*17*s,white,1);
     }break;
   case "Fist Weapons":for(let j=0;j<3;j++){
     const a=Math.min(1,Math.max(0,p*4-j-1)),v=(j-1)*8;
     if(a>0){line(-23,v,-23+a*26,v,hue,3);dot(-23+a*26,v,white,6)}
   }break;
   case "Instrument":for(let j=0;j<3;j++)ring(x-9*j,y,11,hue,1,-1.2,1.2);break;
   case "Whip":for(let j=0;j<45*p;j++)dot(-46+j,Math.sin(j*.3-p*10)*(1-p)*17,hue,3);break;
   case "Flail / Mace":for(let j=0;j<10;j++)dot(-29+j*3,-Math.sin(j*.32)*14+z*.45,hue);dot(-2,z*.45,hue,10);break;
   case "Chakrams":{
     const a=impact?q:1-p,b=sy*a+Math.sin(a*Math.PI)*(impact?13:-13);
     ring(sx*a,b,9);ring(sx*a,b,6,white);star(sx*a+9*Math.cos(u*13),b+9*Math.sin(u*13),2);break;
   }
   case "Orb":ring(x,y,6+p*9);ring(x,y,3+p*6,white);break;
   case "Wand":star(x,y,6,hue);line(x-10,y+3,x,y,white,1);break;
   default:for(let j=0;j<9;j++)dot(x-j*2,y+j*.6,j?hue:white,8-Math.floor(j*.8));
   }
 }
 if(impact){
   const r=6+q*25;
   if(rank>=2||legacy)for(let i=0;i<rank*3;i++){
     const a=i*2.4,b=Math.cos(a)*r,v=Math.sin(a)*r;
     dot(b,v,i%3?hue:tint||white,2);
     if(cold||d.group==="Winter")star(b,v+q*4,2,hue);
     if(warm)line(b,v,b-1,v-q*8,gold);
   }
   if(rank>=3)ring(0,0,r,hue,.76,0,tau,1);
   if(legacy){ring(0,0,r*.8,gold,.6);star(0,0,8,white)}
   switch(id){
   case "dawnkeeper":ring(0,0,21,white,1,-1.5,1.4,5);star(0,0,15);break;
   case "the-weight-of-heaven":case "heavenpiercer":case "the-first-constellation":case "the-elders-eye":
     if(id==="the-weight-of-heaven"){line(0,-44,0,21,hue,11);line(0,-44,0,21,white,4)}
     else{line(sx,sy,0,0,hue,6);line(sx,sy,0,0,white,2)}
     if(id==="heavenpiercer")for(const s of [-1,1])wing(0,-6,s,white);
     if(id==="the-first-constellation")for(let j=0;j<5;j++)star(-30+j*11,Math.sin(j*3)*12,4);
     if(id==="the-elders-eye"){ring(0,0,15,gold,.6);line(0,-6,0,6,dark,4)}
     break;
   case "mercy-malice":case "the-last-breath":case "the-unforgiven":case "singularity":case "harvest-moon":
     for(let j=1;j<13;j++)ring(0,0,j,id==="harvest-moon"?gold:dark);
     ring(0,0,13,hue);ring(0,0,20,white,.24);
     if(id==="the-last-breath")for(let j=-1;j<=1;j++)skull(j*16,8-r);break;
   case "worldrender":case "hellglass":case "mountains-end":case "the-everlasting-garden":case "briarheart":
     for(let j=-3;j<=3;j++){
       const x=j*8,h=6+Math.sin(5*j+q*3)*5+r*.45;
       line(x-5,19,x,19-h,hue,3);line(x,19-h,x+3,19,white,1);
       if(green||d.group==="Spring"){line(x,19-h,x+6,10-h,"#8cd840");star(x,19-h,4,"#ff95cb")}
     }break;
   case "judgment-of-the-fallen":line(0,-30,0,10,gold,4);line(-13,8,13,8,white,9);ring(0,12,r,gold,.36);break;
   case "the-last-horizon":case "wings-of-orionis":case "vythrassas-spite":case "the-seventh-head":
     for(let j=-1;j<=1;j++){
       line(-38,18*j,0,0,hue,3);star(-38,18*j,3);
       if(id==="the-seventh-head"||id==="vythrassas-spite")dot(-33,j*16,dark,3);
     }
     if(id==="wings-of-orionis")for(const s of [-1,1])wing(0,-5,s,gold);break;
   case "godslayer":case "creations-whisper":case "rings-of-the-aurora":
     for(let j=0;j<3;j++)ring(0,0,r+j*4,id==="godslayer"?gold:[hue,"#66ffd7","#f197ff"][j],.4+j*.22);
     star(0,0,9);break;
   case "the-final-chapter":case "oath-of-the-entombed":case "the-space-between-seconds":case "blood-of-the-general":
     for(let j=-1;j<=1;j++)line(-22,j*9+10,22,j*9-10,j?hue:white,3);
     if(id==="the-final-chapter")for(const s of [-1,1])line(s*(20-q*18),-17,s*(20-q*18),17,white,5);break;
   case "hands-of-the-creator":case "goblin-knucklebreakers":case "talons-of-the-first-dragon":case "serpents-kiss":
     for(const s of [-1,1])for(let j=-1;j<=1;j++)line(-20,s*19+j*4,12,-s*8+j*4,hue,id==="hands-of-the-creator"?4:2);break;
   case "the-song-before-time":case "kings-ransom":case "the-hollow-choir":case "the-hollow-festival":
     for(let j=0;j<5;j++){
       const x=Math.cos(j*3+q)*r,v=Math.sin(j*3+q)*r*.75;
       if(id==="kings-ransom")ring(x,v,4,gold,.8);
       else if(f==="Instrument"&&rank===4){dot(x,v,hue,5);line(x+2,v,x+2,v-8,white)}
       else skull(x,v);
     }break;
   case "the-fallen-standard":case "infernal-dominion":case "dirge":case "the-book-of-forgotten-names":
     for(let j=-1;j<=1;j++){const a=j*18;line(a,18,a,12-r,hue,4);skull(a,12-r);line(a+6,18,a+6,-r,white,1)}break;
   case "chains-of-eternity":case "siege-of-the-damned":case "ouroboros":
     for(let j=0;j<14;j++){const a=j*tau/14+q*4;ring(Math.cos(a)*(30-r*.6),Math.sin(a)*(30-r*.6),4,j<7?white:hue,.7)}
     if(id==="siege-of-the-damned")skull(0,0);break;
   case "the-winter-king":case "winterstar":case "silent-frost":
     for(let j=0;j<8;j++){const a=j*tau/8;line(0,0,r*Math.cos(a),r*Math.sin(a),white);star(r*Math.cos(a),r*Math.sin(a),3)}break;
   case "heart-of-the-mire":case "scepter-of-stolen-wishes":case "dawnsplitter":
     for(let j=-1;j<=1;j++){const x=j*13;line(0,14,x,-11+q*6,hue,4);dot(x,-11+q*6,white,6);dot(x+1,-12+q*6,dark)}
     if(id==="dawnsplitter")for(const s of [-1,1])wing(0,0,s,gold);break;
   case "tempest-of-the-endless-sea":case "tidecaller":
     for(let j=0;j<5;j++)ring(0,15-j*7,6+j*4,hue,.28);
     line(-5,-35,3,-18,white,3);line(3,-18,-5,-18,white,3);line(-5,-18,4,0,white,3);break;
   case "sproutkeeper":case "blossom-edge":case "harvest-guard":case "evergreen":
     for(let j=0;j<9;j++)line(Math.cos(j*4)*r,Math.sin(j*4)*r,Math.cos(j*4)*r+4,Math.sin(j*4)*r-3,d.group==="Spring"?"#ffb1df":id==="evergreen"?"#70db8f":gold,3);break;
   case "sunflare":case "the-longest-night":ring(0,0,r,hue,1,-2,1.4,4);star(0,0,r*.6);break;
   }
 }
 c.restore();
}
