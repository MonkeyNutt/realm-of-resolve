import {monster} from "./monsters.mjs";
import {hero} from "./art.js";
import {colors} from "./rules.js";
import {hues} from "./workshop.mjs";
import {drawPet} from "./sanctuary/display.mjs";

export const swatches=["#e49a52","#749bdc","#65bb84","#dc6788"];
const timber=["#925139","#4d577c","#547254","#7f4355"];
const ink="#20162a",dark="#482638",oak="#aa603e",brass="#eeb653",shine="#fff2af";
export const px=x=>22+x*22,py=y=>62+y*21;
const buffer=()=>Object.assign(document.createElement("canvas"),{width:48,height:48});
export function painter(el){
 const c=el.getContext("2d"),actor=buffer(),pet=buffer();
 c.imageSmoothingEnabled=false;
 function box(x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h)}
 function oval(x,y,w,h,col){
   for(let j=-h;j<=h;j++){
     const d=Math.round(w*Math.sqrt(1-(j/(h+.2))**2));box(x-d,y+j,2*d+1,1,col);
   }
 }
 function frame(x,y,w,h,col){
   box(x-1,y-1,w+2,h+2,ink);box(x,y,w,h,col);
   box(x,y,w,1,"#fff5ba77");box(x,y+h-2,w,2,"#200d2c66");
 }
 function aura(x,y,size,col){
   const a=c.createRadialGradient(x,y,0,x,y,size);
   a.addColorStop(0,col+"85");a.addColorStop(1,col+"00");box(x-size,y-size,size*2,size*2,a);
 }
 function gem(x,y,s,col){
   for(let i=-s;i<=s;i++)box(x-s+Math.abs(i),y+i,2*(s-Math.abs(i))+1,1,col);
   box(x-1,y-1,2,2,shine);
 }
 function torch(x,y,col,t){
   frame(x-2,y-5,5,9,oak);frame(x-5,y-11,11,8,brass);
   box(x-3,y-10,7,5,shine);aura(x,y-8,24+2*Math.sin(t/240),col);
 }
 function tree(x,y){
   frame(x-3,y-19,7,21,oak);
   for(const [i,j] of [[-6,-15],[6,-16],[0,-24]]){
     oval(x+i,y+j,10,10,ink);oval(x+i,y+j-2,9,9,"#35624e");
     oval(x+i-2,y+j-5,7,6,"#5a994d");box(x+i-4,y+j-10,6,2,"#bbcb58");
   }
 }
 function background(h,room,t){
   const s=h.style,garden=room===2||room===10,wall=timber[s[1]],floor=timber[s[0]],rug=swatches[s[2]];
   box(0,0,264,236,"#151327");
   frame(6,10,252,215,dark);
   for(let y=50;y<218;y+=7)for(let x=10;x<254;x+=22){
     box(x,y,22,7,garden?"#50793e":floor);
     box(x,y,22,1,"#291b3644");box(x+(y%2)*11,y,1,7,"#23132d55");
     box(x+(x+y)%13,y+2,6,1,"#ffca813a");
     if(garden&&y%3===0)box(x+(x*y)%18,y+4,3,2,swatches[s[7]]);
   }
   frame(9,10,246,41,wall);
   for(let i=10;i<254;i+=9)box(i,12,2,36,"#2b192e55");
   for(const x of [9,83,175,248])frame(x,8,6,46,oak);
   frame(9,8,245,5,oak);frame(9,46,245,5,oak);
   for(const x of [46,217]){
     frame(x-15,17,31,24,ink);box(x-13,18,27,20,swatches[s[4]]);
     for(let j=0;j<4;j++)box(x-13+j*6,32-j%2*4,9,6+j%2*4,"#315763");
     box(x-1,17,3,22,oak);box(x-14,26,29,2,oak);frame(x-17,39,35,4,brass);
     if(garden)tree(x,56);
   }
   for(const x of [99,165]){
     frame(x-6,14,12,24,swatches[s[8]]);gem(x,25,4,brass);
   }
   if(!garden){
     frame(74,93,116,76,rug);box(77,96,110,70,wall);box(80,99,104,64,rug);box(82,101,100,60,dark);
     gem(132,131,25,wall);gem(132,131,19,rug);gem(132,131,14,dark);gem(132,131,6,brass);
     for(let i=0;i<10;i++)for(const y of [90,169])box(77+i*12,y,3,4,rug);
     for(const x of [22,241])torch(x,39,swatches[s[3]],t);
   }
   for(const x of [6,254])frame(x,50,4,168,oak);
   frame(112,212,40,11,brass);box(115,214,34,7,shine);for(let i=0;i<4;i++){box(126+i*2,215+i,4,2,dark);box(135-i*2,215+i,4,2,dark)}
 }
 function furniture(p,t,s){
   const x=px(p.x),y=py(p.y)+6,tint=hues[p.world]||swatches[s[8]];
   c.save();c.translate(x,y);oval(0,0,11,3,"#150d2566");
   if(p.turn===2||p.turn===3)c.scale(-1,1);
   if(p.turn)box(-8,-2,4,2,brass);
   const narrow=p.turn%2;
   if(p.kind==="tree"){tree(0,0);c.restore();return}
   if(p.kind==="head"){
     frame(-10,-22,21,22,oak);gem(0,-12,9,brass);
     c.scale(.29,.29);monster(c,p.world*12+11,0,-7,t,true);c.restore();return;
   }
   if(narrow)c.scale(.74,1);
   switch(p.kind){
   case "fire":
     frame(-15,-35,30,35,"#70606c");frame(-17,-31,34,5,brass);
     for(let j=0;j<4;j++)for(let i=0;i<3;i++)frame(-13+i*9,-25+j*6,8,5,"#996650");
     frame(-9,-17,18,17,ink);
     for(let i=0;i<7;i++){
       const a=6+Math.round(Math.sin(t/130+i)*3);
       box(i*2-6,-a-3,2,a,"#fa6233");box(i*2-6,-a/2-3,2,Math.ceil(a/2),shine);
     }
     aura(0,-6,29,"#ff992b");break;
   case "cabinet":
     frame(-9,-26,19,26,oak);frame(-10,-28,21,3,brass);
     box(-8,-24,17,18,ink);
     for(const y of [-17,-8]){
       box(-8,y,17,2,oak);box(-8,y,17,1,brass);
       for(const i of [-5,0,5]){
         const red=(i===0)===(y===-8);
         box(i-1,y-6,3,1,brass);box(i,y-5,1,2,shine);
         box(i-1,y-4,3,4,red?"#ff5272":"#41bcff");
         box(i-1,y-1,3,1,red?"#ac284c":"#3262b3");box(i-1,y-3,1,2,"#fff9dc");
       }
     }
     frame(-7,-5,15,4,dark);box(-1,-4,3,1,brass);
     gem(0,-28,3,"#ff4671");break;
   case "books":
     frame(-10,-26,21,27,oak);
     for(let j=0;j<3;j++)for(let i=0;i<5;i++)frame(-8+i*4,-24+j*8,3,6,swatches[(j+i)%4]);break;
   case "chest":
     frame(-10,-12,21,13,oak);frame(-9,-16,19,7,"#d57c39");
     for(const i of [-7,6])box(i,-15,2,13,brass);
     box(-10,-10,21,2,ink);frame(-2,-11,5,5,brass);break;
   case "mirror":
     frame(-7,-26,15,27,brass);frame(-5,-24,11,20,"#7ac1db");
     for(let i=0;i<6;i++)box(i-4,-13-i,3,2,shine);gem(0,-26,3,tint);break;
   case "bed":
     frame(-11,-24,23,25,oak);frame(-9,-21,19,19,tint);frame(-7,-20,15,6,shine);
     for(const x of [-11,9])frame(x,-30,3,30,oak);
     frame(-11,-30,23,4,tint);break;
   case "chair": case "table":
     for(const x of [-7,5])frame(x,-10,3,10,oak);
     if(p.kind==="chair")frame(-8,-21,17,13,oak);
     frame(-10,-12,21,8,p.kind==="chair"?tint:oak);
     if(p.kind==="table"){oval(0,-10,5,3,shine);gem(-3,-13,2,"#ef614d")}
     else box(-5,-19,11,6,tint);break;
   case "flowers": case "plant":
     frame(-5,-9,11,9,"#bd6036");
     for(let i=-2;i<=2;i++){oval(i*3,-12+i%2*2,3,4,"#69ab55");gem(i*3,-16+i%2*2,2,tint)}break;
   case "lamp":frame(-2,-16,5,16,oak);torch(0,-14,tint,t);break;
   case "banner":frame(-7,-29,3,29,oak);frame(-3,-27,14,18,tint);gem(3,-18,4,brass);break;
   case "nest":oval(0,-5,11,6,oak);oval(0,-6,10,5,tint);oval(0,-7,6,3,shine);break;
   case "anvil":frame(-6,-10,13,10,oak);frame(-3,-16,7,7,"#5f627a");frame(-10,-20,21,6,"#9fabc9");break;
   case "target":frame(-2,-17,4,18,oak);for(const i of [9,6,3])oval(0,-15,i,i,i===6?shine:"#c84337");break;
   case "medal":case "stone":case "crystal":
     frame(-9,-5,19,6,oak);gem(0,-14,10,p.kind==="medal"?brass:p.kind==="stone"?"#73748c":"#78eaff");break;
   default:{
     frame(-11,-5,23,6,oak);frame(-2,-25,5,21,oak);
     if(p.kind==="case")frame(-9,-24,19,19,"#386083");
     if(!p.gear){box(-9,-19,19,2,brass);break}
     const k=colors[p.gear.tier];
     if(p.gear.tier>1)aura(0,-15,16+Math.sin(t/200)*2,k);
     if(p.kind==="stand"){
       hero(actor,{skin:0,dye:1,role:4,worn:{[p.gear.slot]:p.gear}},t);c.drawImage(actor,-13,-29,26,26);
     }else if(p.kind==="shield"){oval(0,-14,9,10,k);gem(0,-14,6,brass)}
     else if(p.kind==="rack"){for(let j=0;j<16;j++)box(j-9,-6-j,3,3,k);box(-10,-11,10,2,brass)}
     else gem(0,-14,7,k);
   }}
   c.restore();
 }

 return {draw(h,room,g,p,pets,t,edit){
   background(h,room,t);
   const pieces=h.pieces.filter(a=>a.room===room);
   if(edit)for(let y=0;y<8;y++)for(let x=0;x<11;x++){
     c.strokeStyle="#ffeec56b";c.strokeRect(px(x)-10.5,py(y)-10.5,21,20);
   }
   const layers=pieces.map(a=>[a.y,()=>furniture(a,t,h.style)]);
   for(const a of pets)layers.push([a.y,()=>{
     const play=a.play>performance.now();
     drawPet(pet,a.id,a.rest?1100:t,play||a.rest?{quiet:true}:{quiet:true,...a.pose},play?1:0);
     const y=py(a.y);
     c.drawImage(pet,Math.round(px(a.x)-12),Math.round(y-(a.rest?9:16)),24,a.rest?16:24);
     if(a.rest){c.fillStyle=shine;c.font="9px monospace";c.fillText("z",px(a.x)+5,y-9)}
   }]);
   layers.push([p.y,()=>{
     hero(actor,g,t,p.up,p.side,p.moving&&!g.aura?Math.round(4*Math.sin(t/85)):0);
     c.drawImage(actor,Math.round(px(p.x)-14),Math.round(py(p.y)-20),28,28);
   }]);
   layers.sort(([a],[b])=>a-b).forEach(([,fn])=>fn());
 }};
}
