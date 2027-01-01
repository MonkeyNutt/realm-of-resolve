import {weapon as heirloom,names} from "./heirlooms.mjs";
import {eternal,lights} from "./eternal-art.mjs";
import {level} from "./weapon-effects.mjs";
import {weapons} from "./weapon-catalog.mjs";
import {relicArt,relicColors} from "./relic-art.mjs";
import {forgeArt,tint} from "./weapon-forge-art.mjs";
// Coordinates in 64 units. Sample at native resolution for crisp pixel clusters.
export const samples=[
 ["Traveler’s Edge","Sword",0,"d1dcf0","Steel, leather and a bronze guard"],
 ["Ironbound","Greatsword",0,"9aaeca","Riveted iron slab"],
 ["Willow Bow","Bow",0,"eab274","Bent willow and flax string"],
 ["Mossguard Saber","Sword",1,"aad650","Green steel, moss and antique brass"],
 ["Bone Harp","Instrument",1,"ffdcac","Polished ribs and spectral strings"],
 ["Goblin Crushers","Fist Weapons",1,"c4d55e","Riveted iron and goblin leather"],
 ["Frostveil","Sword",2,"74e7ff","Suspended snowflakes in translucent ice"],
 ["Viper’s Tongue","Sword",2,"80f452","Forked emerald and luminous venom"],
 ["Silent Snow","Katana",2,"cef8ff","Snow-white steel and windblown silk"],
 ["Funeral Pyre","Greatsword",3,"cb79ff","Charred steel and violet fire"],
 ["The Fleshbound Gospel","Grimoire",3,"ff7669","A blinking cover and a hungry spine"],
 ["The Watching One","Orb",3,"ff937a","A bloodshot eye within orbiting bone"],
 ["Hellglass","Greatsword",3,"ff632c","Azrath · Molten glass and demon horns","Boss relic"],
 ["Heart of the Mire","Orb",3,"a2fc36","Vythrassa · A beating heart in a rib cage","Boss relic"],
 ["Wings of Orionis","Bow",3,"b38cff","Orionis · Constellations and dragon wings","Boss relic"],
 ["Dawnkeeper","Sword",4,"ffcf55","Ivory, solar gold and a ring of runes"],
 ["Singularity","Orb",4,"b790ff","A black hole bending starlight"],
 ["Mercy & Malice","Dual Daggers",4,"ff6576","A feathered blade and a living fang"],
 ["Harvest Moon","Scythe",2,"ff9633","Autumn · A crooked haft and pumpkin lantern","Seasonal"],
 ["The Longest Night","Orb",3,"70edcf","Winter · Riverside Valley beneath an aurora","Seasonal"]
];
const ink="#110e23",gold="#ef9b35",sun="#ffed93",bronze="#a74e26",snow="#fffbe5",bone="#f5d7ac";
const tau=Math.PI*2;
export function sprite(canvas,id,time=0,part=0){
 if(level())time=0;
 const recipe=recipes[id];
 if(recipe?.legacy!=null){
   const ctx=canvas.getContext("2d");ctx.clearRect(0,0,canvas.width,canvas.height);
   ctx.save();ctx.scale(canvas.width/32,canvas.height/32);heirloom(ctx,recipe.legacy,time);ctx.restore();return;
 }
 const n=canvas.width, hi=n>=64, t=samples[id][2]<2?0:time/1000, w=Math.sin(t*3);
 const tmp=document.createElement("canvas");
 tmp.width=tmp.height=n*3;
 const c=tmp.getContext("2d",{willReadFrequently:true});
 c.scale(n*3/64,n*3/64);
 const path=s=>new Path2D(s);
 function fill(k,s){c.fillStyle=k;c.fill(path(s))}
 function line(k,a,s){c.strokeStyle=k;c.lineWidth=a;c.stroke(path(s))}
 function band(k,a,s){line(ink,a+2,s);line(k,a,s)}
 function dot(k,x,y,r,h=r){c.fillStyle=k;c.beginPath();c.ellipse(x,y,r,h,0,0,tau);c.fill()}
 function grad(x,y,u,v,...colors){
   const g=c.createLinearGradient(x,y,u,v);
   colors.forEach((k,i)=>g.addColorStop(i/(colors.length-1),k));return g;
 }
 function turn(x,y,a,fn){c.save();c.translate(x,y);c.rotate(a);fn();c.restore()}
 function both(fn){fn();c.save();c.translate(64,0);c.scale(-1,1);fn();c.restore()}
 function glint(x,y,k=snow,r=3){
   line(k,1.4,`M${x-r} ${y}h${2*r}M${x} ${y-r}v${2*r}`);dot(snow,x,y,1);
 }
 function gem(x,y,r,k,bright=snow){
   turn(x,y,Math.PI/4,()=>{
     c.fillStyle=ink;c.fillRect(-r-1,-r-1,2*r+2,2*r+2);
     c.fillStyle=k;c.fillRect(-r,-r,2*r,2*r);
     c.fillStyle=bright;c.fillRect(-r,-r,r,r);
   });
 }
 function eye(x,y,r,k){
   c.save();c.translate(x,y);c.scale(1,Math.sin(t*2.6)>.97?.24:1);
   dot(ink,0,0,r+2,r*.8+1);
   dot(grad(0,-r,0,r,"#923a5b","#fff4ba","#ffcb96","#c23b49"),0,0,r,r*.75);
   if(hi)for(const s of [-1,1])line("#c85352",1,`M${r*s} 0l${-s*r*.32} -2v3l${-s*r*.3} 1`);
   const a=Math.round(Math.sin(t*1.7)*r*.24);
   dot(ink,a,0,r*.61);dot(k,a,0,r*.51);dot(ink,a,0,r*.21,r*.48);
   dot(snow,a-r*.18,-r*.28,Math.max(1,r*.14));c.restore();
 }
 function bow(dragon){
   const wood=grad(8,8,50,50,"#ffe59c","#b56126","#efaf61","#72341f");
   c.save();c.translate(32,32);c.rotate(.71);c.translate(-32,-32);
   line(dragon?"#b8aaff":"#edd198",1.6,"M19 -3L19 67");
   for(const flip of [false,true]){
     c.save();if(flip){c.translate(0,64);c.scale(1,-1)}
     if(dragon){
       fill(grad(29,26,49,2,"#241648","#583aab","#9e71ef","#30baee"),"M32 31Q35 8 19 -3Q47 -2 52 22L43 18L44 27L37 23Z");
       line("#261038",3,"M21 -2Q42 0 44 26M22 -2L38 21");
       line("#c699ff",1.4,"M24 0Q46 5 51 21M24 0Q42 6 44 24");
       if(hi)line("#eed0ff",.8,"M31 5L36 10L41 9L46 15");
       for(let i=0;i<4;i++)dot(i%2?sun:snow,31+i*5,5+(i*5)%9,1+.35*Math.sin(t*3+i));
     }
     band(dragon?gold:wood,4,"M32 33Q33 27 27 19T19 -3");
     line(dragon?sun:"#ffe7ae",1.5,"M33 29Q32 23 28 18T20 -2");
     line("#704327",2,"M17 2l6 -1M18 5l6 -1");
     c.restore();
   }
   band("#69302b",5,"M32 26V38");
   for(let i=27;i<39;i+=3)line(bone,1.3,`M29 ${i}l6 -1`);
   if(dragon){
     fill(gold,"M27 33L28 23L35 28L45 26L41 30L49 32L39 37L28 40Z");
     line(sun,2,"M30 26L36 31H45");gem(36,33,2,"#6bfaff");
   }else{
     band("#b46c34",1.6,"M9 35L53 35");fill("#c7d3bf","M48 31L58 35L48 39Z");
     fill("#cd5e38","M15 35L8 30H2L7 35L2 40H8Z");
   }
   c.restore();
 }
 function blade(){
   const ice=id===6,fire=id===12,pyre=id===9,heavy=fire||pyre||id===1;
   const edge=[0,1,3,6,7,8,9,12,15].indexOf(id);
   const palettes=[
    ["#fff7da","#c1d9e2","#677b9c","#344166"],
    ["#dad8cc","#96a0b5","#51546b","#333149"],
    ["#efffa6","#b8d64c","#4a9650","#1c4c39"],
    ["#ffffff","#98fcff","#41beff","#3161b8"],
    ["#ecff76","#85f425","#00a965","#15532f"],
    ["#fffef5","#efffff","#abc7dc","#536898"],
    ["#d493ff","#6b4396","#39284e","#20182c"],
    ["#ff8851","#892440","#481531","#260f25"],
    ["#ffdc5b","#fffce2","#ffe699","#b65a16"]
   ][edge];
   const [a,b,d,e]=palettes;
   c.save();c.translate(32,32);c.rotate(.785);
   const steel=grad(-10,0,9,0,a,b,d,e);
   band("#813c28",4,"M0 15V34");
   line("#ef9e4c",1,"M-1 18V33");
   for(let y=19;y<33;y+=4)line(id===8?"#6290c6":ink,1.7,`M-2 ${y}l4 2`);
   gem(0,34,heavy?3:2,id===0?bronze:id===1?d:b);
   if(pyre)for(let j=0;j<6;j++){
     const x=j%2?8:-9,y=14-j*7;
     turn(x,y,w*.18,()=>{
       fill("#8132df","M0 0Q-8 -6 -3 -15L-1 -9L2 -19L5 -6Z");
       fill("#edacff","M0 0L-3 -6L1 -12L3 -6Z");
     });
   }
   const shapes=[
    "M-4 14V-26L0 -36L4 -26V14Z",
    "M-8 15V-30L-4 -33H9V-16L7 -14L9 -12V15Z",
    "M-4 14Q-11 -11 1 -27L9 -36Q2 -18 6 9L3 14Z",
    "M-5 15L-9 -1L-6 0L-7 -18L0 -37L6 -16L5 -6L9 -10L5 15Z",
    "M-3 14Q-16 1 -4 -15L-7 -34L0 -24L7 -36L6 -15Q-4 -3 6 9L4 14Z",
    "M-3 14Q-4 -21 9 -35Q2 -14 3 14Z",
    "M-7 14L-10 4L-8 -12L-11 -25L-7 -31L8 -31L9 -20L5 -16L9 -15L8 6L5 14Z",
    "M-7 14L-12 3L-8 4L-9 -22L0 -37L9 -20L6 -10L10 -14L8 4L12 1L6 14Z",
    "M-4 14L-8 1L-5 3L-6 -22L0 -36L6 -22L5 3L8 1L4 14Z"
   ];
   const s=shapes[edge];
   line(ink,2,s);fill(steel,s);c.save();c.clip(path(s));
   const ridge=id===3?"M1 13Q-5 -10 7 -34":id===8?"M-1 14Q-3 -15 9 -34":id===7?"M1 13Q-9 0 1 -14L-2 -26":"M0 14V-36";
   line(d,heavy?10:4,ridge);line(a,heavy?2.2:1.4,ridge);
   if(!fire&&!pyre){
     for(const y of [-23,-11,3])line("#ffffff67",hi?3:2,`M-10 ${y+10}l20 -14`);
   }
   if(id===1){
     line(e,3,"M-5 -31V11M6 -30V12");
     for(const y of [-27,-22,7])for(const x of [-5,6])dot(bone,x,y,1);
   }
   if(pyre||fire){
     if(fire)fill("rgba(255,65,10,"+(.25+.25*w)+")",s);
     line(fire?"#ea2f15":"#a64dd9",4,"M-6 -25L1 -14L-3 -7L3 4L1 14M1 -14L7 -22M1 0L-9 -4");
     line(fire?sun:"#ffaaff",1.4,"M-6 -25L1 -14L-3 -7L3 4L1 14M1 -14L7 -22");
     if(hi)line(fire?"#ff6835":"#e7aaff",1,"M-4 -21L-1 -22L1 -28M3 4L6 1L6 -3L8 -4M-2 -9L-6 -12L-7 -16M-4 0L-2 7L-5 9");
   }
   if(hi&&(ice||id===15))for(const y of [-19,-8,3]){
     glint(0,y,ice?snow:gold,3);line(ice?snow:gold,1,`M-2 ${y-2}l4 4M2 ${y-2}l-4 4`);
   }
   c.restore();
   if(id===0||id===1||id===8){
     const q=id===1?"M-12 14H12":id===8?"M-6 14H6":"M-11 11L-9 14H9L11 11";
     band(id===1?e:bronze,4,q);line(id===1?b:gold,2,q);
     if(id===8)line("#71b7ed",2,"M0 30Q-11 26 -13 15T-23 9");
   }else{
     for(const sign of [-1,1]){
       c.save();c.scale(sign,1);
       const wing=fire?"M0 13L11 9L16 0L15 13L7 19L0 20Z":
         ice?"M0 18L-1 12L16 1L12 11L17 9L10 16Z":
         id===15?"M0 19L3 10L17 0L14 8L20 6L14 14L9 13L12 17Z":
         "M0 13L8 11L13 6L13 13L7 17L0 18Z";
       line(ink,2,wing);fill(grad(0,7,0,18,fire?bone:id===3?sun:a,fire?"#db683c":id===3?gold:b,fire?e:id===3?bronze:e),wing);
       line(id===15?gold:a,1.6,"M3 15L11 11");
       if(id===3)for(let i=0;i<4;i++)dot(i%2?"#b4e038":"#459134",5+i*2,10-i,2);
       if(id===7)dot("#efff4f",10,13,1.7);
       c.restore();
     }
     if(fire)eye(0,14,6,"#ff4b21");else gem(0,14,4,id===15?"#20d8f7":id===3?"#71c24a":d);
   }
   if(id===15){
     const y=-13+w;
     for(const color of [gold,sun])line(color,color===gold?3:1,`M-5 ${y-12}a13 13 0 1 0 10 0`);
     for(let j=0;j<8;j++){
       const a=j*tau/8+t*.4;
       turn(16*Math.cos(a),y+16*Math.sin(a),a,()=>line(sun,1.6,"M0 -2L2 0L0 2"));
     }
   }
   c.restore();
 }
 function harp(){
   for(let i=0;i<6;i++)line(i%2?"#a1ebdc":bone,1.4,`M${16+i*5} ${25-i*2}v${26-i*2}`);
   for(const [s,k] of [["M9 15Q8 53 19 54Q54 54 54 10",8],["M10 22Q34 23 52 8",5]]){
     band("#9d613f",k,s);line(bone,k-2,s);line(snow,1.4,s);
   }
   for(let i=0;i<5;i++){
     const y=49-i*7,x=38+i*4-i*i*.4;
     band("#c19273",3,`M${x} ${y}q-4 -5 -11 -4`);dot(bone,x,y,2);
   }
   dot(bone,10,14,7,8);dot(ink,8,15,2);dot(ink,14,14,2);
   gem(52,9,4,"#499e8a");
 }
 function fists(){
   const pair=part?[[32,32,part*.2]]:[[44,41,.6],[20,21,-.45]];
   for(const [x,y,a] of pair)turn(x,y,a,()=>{
     fill("#78362c","M-10 -8H11L10 15H-10Z");
     const iron=grad(-12,0,12,0,"#b6c789","#6a736a","#35354a");
     for(let i=0;i<4;i++){
       const u=-13+i*6,v=i===1?-16:-13;
       c.fillStyle=ink;c.fillRect(u,v,8,13);c.fillStyle=iron;c.fillRect(u+1,v+1,5,11);
       dot(sun,u+3,v+3,1.4);
     }
     band("#757b65",6,"M11 -4L13 4L7 8");
     fill(iron,"M-13 -6H10V3L-1 9L-12 5Z");
     line("#dfce82",2,"M-12 -5H9");gem(-2,0,3,"#b9e834");
     band(bronze,5,"M-12 12H11");line(gold,1.5,"M-12 11H11");
     for(const u of [-8,0,8])dot(ink,u,13,1.5);
   });
 }
 function tome(){
   turn(32,32,-.24,()=>{
     fill("#7a3642","M-20 -23H18L23 -17V25H-19L-24 18V-17Z");
     line(bone,5,"M-19 21H20V-18");line(bronze,1,"M-18 21H19V-17");
     fill(grad(-22,-22,19,17,"#ffa066","#a32e42","#581432"),"M-22 -23H17V17H-22Z");
     band("#883446",6,"M-19 -21V18");line("#ff8563",1,"M-21 -20V18");
     for(const y of [-18,11])band(gold,3,`M-24 ${y}h10`);
     for(let j=0;j<5;j++)line("#f48060",1.5,`M-3 -9L${j*6-13} -21`);
     eye(0,-8,10,"#c8ed26");
     dot(ink,0,8,15,5+w*2);
     for(let i=-11;i<=12;i+=5){
       fill(bone,`M${i} ${5-w}l2 4l2 -4Z`);
       fill(snow,`M${i} ${12+w}l2 -3l2 3Z`);
     }
     gem(17,-21,3,gold);gem(18,16,3,gold);
   });
 }
 function orb(){
   if(id===11){
     dot("#7e254c",32,32,20);eye(32,32,19,"#ff5429");
     for(let j=0;j<6;j++)turn(32,32,t*.5+j*tau/6,()=>{
       const s="M-10 -22L-14 -27L-4 -25L6 -29L11 -23L7 -20L4 -15L2 -20Z";
       line(ink,2,s);fill(grad(0,-27,0,-17,snow,bone,"#90515a"),s);
       dot("#7f4150",4,-24,1.6);
     });
   }else if(id===13){
     for(let i=0;i<5;i++)band(i%2?"#579c24":"#7f2842",5,`M32 31Q${i*11} 15 ${10+i*10} ${8+4*Math.sin(i+t*3)}`);
     c.save();c.translate(32,34);c.scale(1+.05*w,1+.07*w);
     fill(grad(-12,-17,9,18,"#ed5777","#982546","#420d33"),"M0 -10C-13 -29 -30 -8 -9 12L4 22Q25 -2 14 -12Q7 -19 0 -10");
     line("#b1ed25",2,"M-10 -15L-4 -4L5 1L-1 9L5 17M-5 -4L-12 0M5 1L11 -8L10 -16");
     if(hi)line("#dffa62",1,"M-9 -12L-12 -7L-11 -3M-4 -3L-4 6L-8 9M7 -3L12 -2L15 -5M2 12L8 9L8 5");
     c.restore();
     both(()=>{
       band("#60822c",2,`M12 21Q${3+w*6} 34 10 48T4 55`);
       for(let j=0;j<3;j++){
         const s=`M10 ${17+j*9}Q8 ${31+j*9} 27 ${32+j*9}`;
         band("#808654",4,s);line("#ede8a8",2,s);
       }
     });
     dot("#baff36",33,33,4,6);glint(33,32);
   }else if(id===16){
     turn(32,32,-.41,()=>{
       for(let j=0;j<8;j++)dot(["#35105c","#4c1684","#7123b1","#af53fc","#ff90c6","#fff6bb","#8c48ed",ink][j],0,0,24-j*1.45);
       for(let i=0;i<4;i++)line(["#5c24ad","#9951ff","#ff85bc",snow][i],2,`M-31 ${4-i}Q0 ${16-i*4+w} 31 ${4-i}Q18 -3 16 -8`);
       line("#ffb958",1,"M-27 4Q-17 8 2 6T30 2");
     });
     for(let j=0;j<15;j++){
       const a=j*2.4+t*.65,r=30-((t*5+j*3)%10);
       dot(j%3?"#d896ff":snow,32+r*Math.cos(a),32+r*Math.sin(a),j%3?1:1.6);
     }
   }else{
     dot("#91dadb",32,28,25);dot("#122047",32,28,23);
     c.save();c.clip(path("M9 28a23 23 0 1 1 46 0a23 23 0 1 1 -46 0"));
     for(let j=0;j<18;j++){
       const y=17+Math.sin(j*.42+t)*4;
       line(grad(0,6,0,24,"#305c93","#55fada","#7147ce"),2.4,`M${10+j*2} ${y}l7 -15`);
     }
     dot(sun,40,15,5);dot("#234a71",42,13,4);
     dot("#88b5e8",32,47,27,10);
     for(const [x,y,h] of [[19,38,8],[27,36,11],[34,35,16],[41,36,10],[48,41,6],[25,44,5]]){
       c.fillStyle="#313057";c.fillRect(x-3,y-h,7,h);
       fill("#e5fdff",`M${x-5} ${y-h}l5 -6l5 6Z`);dot(gold,x,y-3,1.4,2);
       if(hi)dot(sun,x,y-3,1);
     }
     for(let j=0;j<25;j++)dot(snow,9+j*19%45,7+(j*7+t*7)%37,.85);
     c.restore();
     line(snow,2,"M12 23Q14 13 23 10");
     fill(grad(10,49,53,60,"#334769","#8ea4c7","#352e56"),"M17 47H47L54 58H10Z");
     line("#c7edff",2,"M15 50H49M10 58H54");gem(32,54,4,"#38bfc4");
     glint(19,54,sun,2);glint(45,54,sun,2);
   }
 }
 function daggers(){
   for(const dark of [true,false]){
     if(part&&dark!==(part===1))continue;
     turn(part?32:dark?42:22,part?32:dark?36:28,part?.45:dark?-.64:.73,()=>{
       band("#653044",4,"M0 9V23");gem(0,23,2,dark?"#f12a55":sun);
       const s=dark?"M-3 10Q-14 -5 1 -28L-1 -14L7 -19L4 -6L8 -9L4 8Z":
         "M-3 10L-10 0L-6 1L-10 -9L-5 -6L-8 -18L0 -27Q9 -12 3 10Z";
       line(ink,2,s);fill(dark?grad(-7,0,6,0,"#ff6e47","#c60e43","#4c1237"):grad(-9,0,5,0,snow,"#c9fbfb","#829bdf"),s);
       if(hi)for(let i=0;i<3;i++){
         const y=-15+i*6;
         line(dark?"#ff7737":"#7e93bf",1.2,`M-1 ${y+5}l-5 -5M-1 ${y+6}l4 -4`);
       }
       line(dark?"#ff9983":snow,2,"M0 8Q-3 1 0 -19");
       if(dark)dot("#ff4759",5,1+w*2,1.6);
       band(dark?"#9e203f":gold,3,"M-9 5L0 11L9 5");
       if(dark)eye(0,10,3,"#ff591f");else gem(0,10,3,"#70eaff");
     });
   }
 }
 function harvest(){
   band("#7e3f2a",5,"M12 57L21 43L21 36L34 21L35 7");
   line("#e89836",1.6,"M11 56L20 43V35L33 21V8");
   fill(grad(38,8,57,38,"#ffed83","#ff8e16","#cc3414"),"M14 10Q60 -4 56 48Q49 18 17 19L25 13Z");
   line("#fff39c",2,"M20 19Q50 17 56 46");
   line("#863718",2,"M26 10Q47 6 54 29");
   band("#516027",2,"M13 50Q26 50 20 38Q14 28 32 28T30 18");
   gem(34,13,4,"#ff752b");
   line(gold,1.6,"M42 21V32");
   dot("#ab3c12",42,36,8,7);dot("#ff8016",42,36,5,7);
   fill(ink,"M36 32L41 35H36ZM47 32L43 35H48ZM37 37L42 39L47 37L44 41H40Z");
   dot(w>0?sun:gold,39,34,1);dot(sun,45,34,1);
 }
 if(recipe?.divine!=null)eternal(recipe.divine,{c,t,w,part,fill,line,band,dot,grad,turn,glint,gem,eye,ink,gold,sun,snow});
 else if(recipes[id]==="relic")relicArt(weapons.get(sampleIds[id]),{c,t,w,part,fill,line,band,dot,grad,turn,glint,gem,eye,ink,gold,sun,bone,snow});
 else if(id>=20)forgeArt(weapons.get(sampleIds[id]),recipes[id],{c,t,w,part,fill,line,band,dot,grad,turn,glint,gem,eye,ink,gold,sun,bone,snow});
 else switch(id){
 case 2:case 14:bow(id===14);break;
 case 4:harp();break;
 case 5:fists();break;
 case 10:tome();break;
 case 11:case 13:case 16:case 19:orb();break;
 case 17:daggers();break;
 case 18:harvest();break;
 default:blade();
 }
 if(samples[id][2]>=2){
   const tint="#"+samples[id][3];
   if(id===7)dot("#c3ff12",48,19+(t*10)%13,1,2);
   if(id===8||id===9||id===12||id===18)for(let j=0;j<6;j++){
     dot(tint,12+j*8+w*2,9+((t*(id===9||id===12?-9:8)+j*7)%30+30)%30,1,1.5);
   }
   if(t%3<1.1)glint(id===19?17:43,id===19?19:17,tint,2+2*w);
 }
 // Point sampling avoids translucent seams on both the 32px and 64px sheets.
 const pixels=c.getImageData(0,0,n*3,n*3).data;
 const out=canvas.getContext("2d"),img=out.createImageData(n,n);
 for(let i=0;i<n*n;i++){
   const k=4*((Math.floor(i/n)*3+1)*n*3+i%n*3+1);
   if(pixels[k+3]>100){
     img.data.set(pixels.subarray(k,k+3),i*4);img.data[i*4+3]=255;
   }else if((i%n<n-1&&pixels[k+15]>120)||(i%n>0&&pixels[k-9]>120)||
            pixels[k+12*n+3]>120||pixels[k-12*n+3]>120){
     img.data.set([15,10,31,255],i*4);
   }
 }
 out.putImageData(img,0,0);
}

const sampleIds=["travelers-edge","ironbound","willow-bow","mossguard-saber","bone-harp","goblin-crushers","frostveil","vipers-tongue","silent-snow","funeral-pyre","the-fleshbound-gospel","the-watching-one","hellglass","heart-of-the-mire","wings-of-orionis","dawnkeeper","singularity","mercy-malice","harvest-moon","the-longest-night"];
const recipes=[];
const variants=[2,3,6,2,5,6,3,4,0,2,4,6];
for(const [i,d]of [...weapons.values()].entries()){
 if(sampleIds.includes(d.id)||!(d.group==="standard"||d.seasonal))continue;
 const recipe=d.seasonal?variants[i-184]:i;
 recipes[samples.length]=recipe;
 samples.push([d.name,d.family,d.tier,tint(d,recipe),d.notes+" · "+d.source,d.seasonal?d.group:""]);
 sampleIds.push(d.id);
}
for(const d of weapons.values()){
 if(d.group!=="relic"||sampleIds.includes(d.id))continue;
 recipes[samples.length]="relic";
 samples.push([d.name,d.family,3,relicColors[d.world],d.lore||d.notes,"Boss Relic"]);
 sampleIds.push(d.id);
}
const divine=[...weapons.values()].filter(d=>d.group==="divine");
for(const d of weapons.values()){
 if(sampleIds.includes(d.id))continue;
 const i=divine.indexOf(d);
 recipes[samples.length]=i>=0?{divine:i}:{legacy:names.indexOf(d.name)};
 samples.push([d.name,d.family,d.tier,lights[i]||"67fafa",d.lore||d.notes,i>=0?"Divine":d.group==="legacy"?"Legacy":"Tutorial"]);
 sampleIds.push(d.id);
}
export const paired=index=>recipes[index]?.legacy==null&&["Dual Daggers","Fist Weapons"].includes(samples[index][1]);
export const sampleIndex=id=>sampleIds.indexOf(id);
export function drawHand(c,index,held,pair,side,back,t,swing){
 c.save();
 if(level())t=0;
 const family=samples[index][1];
 const floating=[10,11,13,16,19].includes(index)||["Grimoire","Orb","Chakrams"].includes(family);
 const big=[1,9,12,18].includes(index)||["Greatsword","Scythe","Halberd","Spear / Lance","Staff"].includes(family);
 const mirrored=side>0||(!side&&back);
 if(mirrored){c.translate(48,0);c.scale(-1,1)}
 function hold(hand,angle,size,offsetX,offsetY){
   c.save();c.translate(hand,33+Math.round(Math.sin(t/370)*.65));
   c.rotate(angle-swing);c.drawImage(held,-offsetX,-offsetY,size,size);c.restore();
 }
 const hand=side?14:12;
 if(recipes[index]?.legacy!=null)hold(hand,-.24,24,12,18);
 else if(floating)hold(hand-3,0,20,10,19+Math.round(Math.sin(t/310)*2));
 else if(paired(index)){
   // Paint each hand from its own isolated sprite.
   for(const u of [hand,side?25:36]){
     c.save();c.translate(u,family==="Fist Weapons"?29:33);
     if(u!==hand)c.scale(-1,1);
     c.rotate(-swing);
     c.rotate(family==="Dual Daggers"?1.65:0);
     c.drawImage(pair[Number(u!==hand)],-13,family==="Fist Weapons"?-16:-21,26,26);
     c.restore();
   }
 }else if(family==="Greatsword")hold(hand,-.93,34,9,25);
 else if(family==="Katana"&&!swing){
   c.translate(hand,32);c.rotate(.75);c.fillStyle="#1b1630";c.fillRect(-2,0,5,16);
   c.fillStyle="#"+samples[index][3];c.fillRect(-5,0,11,2);c.fillRect(-1,-8,3,8);c.fillRect(-2,13,5,2);
 }
 else if(index===2||index===14)hold(hand-3,2.43,30,15,15);
 else if(family==="Bow")hold(hand-3,-.8,30,15,15);
 else if(family==="Instrument")hold(hand,0,24,10,16);
 else hold(hand,big?-1.12:-1.16,big?34:28,big?9:7,big?25:21);
 c.restore();
}

const canvases=new Map();
export function equippedSample(c,index,side,back,t,swing){
 let frame=canvases.get(index);
 if(!frame){
   const make=()=>Object.assign(document.createElement("canvas"),{width:32,height:32});
   frame={held:make(),pair:[]};
   if(paired(index))frame.pair=[-1,1].map(part=>{
     const tile=make();sprite(tile,index,0,part);return tile;
   });
   canvases.set(index,frame);
 }
 const tick=level()||samples[index][2]<2?0:Math.floor(t/110);
 if(frame.tick!==tick){sprite(frame.held,index,t);frame.tick=tick}
 drawHand(c,index,frame.held,frame.pair,side,back,t,swing||0);
}
