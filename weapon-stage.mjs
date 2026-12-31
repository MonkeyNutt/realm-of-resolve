import {hero} from "./art.js";
import {samples,sprite,drawHand,paired} from "./weapon-samples.mjs";

export function training(range,index,heroData=null){
const canvas=(n=48)=>Object.assign(document.createElement("canvas"),{width:n,height:n});
const held=canvas(32),body=canvas(),pair=[canvas(32),canvas(32)];
 if(paired(index))pair.forEach((tile,i)=>sprite(tile,index,0,i?1:-1));
function actor(c,x,y,d,t,swing=0){
 const side=[0,-1,0,1][d],back=d===2;
 hero(body,heroData||{role:0,skin:0,dye:0,hair:0,outfit:0,worn:{}},t,back,side,0,null,true);
 c.imageSmoothingEnabled=false;
 c.save();c.translate(x,y);
 c.drawImage(body,0,0);
 drawHand(c,index,held,pair,side,back,t,swing);
 c.restore();
}
const ctx=range.getContext("2d");
function stage(t,progress,paused){
 const c=ctx;
 function rect(k,x,y,w,h){c.fillStyle=k;c.fillRect(Math.round(x),Math.round(y),w,h)}
 rect("#171628",0,0,282,70);
 for(let j=0;j<5;j++)for(let x=-20*(j%2);x<282;x+=40){
   rect((x+j)%3?"#262537":"#242132",x,j*10,39,9);
 }
 for(const x of [14,262]){
   rect("#40384c",x-6,0,14,52);rect("#52475a",x-5,0,3,52);
   rect("#171422",x-3,26,7,13);rect("#ff752f",x-2,20,5,8);rect("#ffdf72",x,18,2,7);
 }
 rect("#352531",0,52,282,18);
 for(let x=0;x<282;x+=26)rect("#634147",x,53,25,4);
 for(const x of [51,222])rect("#151226",x-18,59,36,3);
 const u=Math.min(1,progress/.55),hit=progress>.54,arc=progress>=0?Math.sin(progress*Math.PI):0;
 const color="#"+samples[index][3],family=samples[index][1];
 const close=["Sword","Greatsword","Dual Daggers","Katana","Scythe","Fist Weapons","Battleaxe","Warhammer","Spear / Lance","Halberd","Whip","Flail / Mace"].includes(family);
 const target=222+(hit&&!paused?Math.round(Math.sin(progress*28)*2):0);
 rect("#905133",target-3,23,6,37);rect("#b7753d",target-21,30,42,5);
 rect("#d69354",target-8,14,16,13);rect("#723643",target-11,26,22,23);
 for(let i=0;i<3;i++)rect(["#efcc92","#ab4241","#fff2af"][i],target-9+i*3,28+i*3,18-i*6,18-i*6);
 rect("#331829",target-5,19,3,2);rect("#331829",target+3,19,3,2);
 actor(c,27+Math.round(arc*(close?134:6)),14,3,t,arc*(close?1.6:.3));
 if(progress<0)return;
 const x=74+u*144,y=33;
 if(!close&&!hit){
   if(family==="Instrument"){
     for(let j=0;j<3;j++)for(let v=-8;v<=8;v++){
       rect(j===0?"#b8f5da":color,x-j*12-v*v/12,y+v,2,1);
     }
   }else if(family==="Bow"||family==="Crossbow"){
     rect(color,x-24,y,30,2);for(let i=-4;i<=4;i++)rect("#fffada",x+6-Math.abs(i),y+i,2,1);
   }else if(family==="Grimoire")rect(color,x-7,y-7,14,14);
   else for(let j=0;j<10;j++)rect(j===0?"#fff8c3":color,x-j*4,y+Math.sin(j+u*7)*5,6-j*.4,5);
 }
 if((close&&u>.53&&family!=="Fist Weapons")||hit&&index===16){
   const a=progress*5;
   for(let j=0;j<40;j++){
     const q=a-3+j*.06;
     for(const s of family==="Dual Daggers"?[-1,1]:[1]){
       rect(s<0?"#efffff":color,219+Math.sin(q)*26,y+s*Math.cos(q)*22,3,3);
     }
   }
 }
 if(hit){
   const r=(progress-.54)*65;
   if(family==="Fist Weapons")for(const dir of [-1,1]){
     rect("#99b8a1",191,y+dir*6,25,3);
     rect("#dda43e",212,y+dir*6-4,12,10);
   }
   if(index===10)for(const root of [205,228,240]){
     const h=19+Math.sin(root+r*.13)*9;
     rect("#d29078",root,57-h,6,h);
     for(let j=0;j<3;j++)rect("#ffc085",root+j*3,52-h-j,2,8);
   }
   if(index===13)for(let i=0;i<15;i++){
     rect("#81ff3655",209+Math.sin(i*4)*r,y+Math.cos(i)*r*.6,12,10);
   }
   if(index===14)for(let j=0;j<20;j++){
     rect("#dba5ff",212-j*2,31-j,3,j%4+1);
     rect("#dba5ff",212-j*2,32+j,3,j%4+1);
   }
   if(index===18){
     c.fillStyle="#ff9b33";c.beginPath();c.arc(238,17,11,0,7);c.fill();
     c.fillStyle="#262537";c.beginPath();c.arc(243,15,9,0,7);c.fill();
   }
   for(let j=0;j<16;j++){
     const a=j*2.4;
     rect(j%3?color:"#fff",222+Math.cos(a)*r,y+Math.sin(a)*r,2,2);
   }
   if(index===12)for(let i=0;i<27;i++)rect("#ff6b24",184+i*3,55+Math.sin(i*8)*3,3,2);
   if(index===15)rect("#ffed9988",205,0,33,57);
   if(index===16){
     c.fillStyle="#080718";c.beginPath();c.arc(222,y,17,0,7);c.fill();
     for(let i=-26;i<=26;i++)rect("#ffacdf",222+i,y-i*.4,2,2);
   }
   if(index===19)for(let i=0;i<60;i++)rect("#ceffff",160+i*67%120,(i*5+r)%60,1,2);
 }
}
 return {actor,stage,draw:t=>sprite(held,index,t)};
}
