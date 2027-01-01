import {strike,ranged,gesture,sound,level} from "./weapon-effects.mjs";
import {named} from "./weapon-catalog.mjs";
import {hero} from "./art.js";
import {samples,sprite,drawHand,paired} from "./weapon-samples.mjs";

export function training(range,index,heroData=null){
const design=named.get(samples[index][0]);
let sounded=false;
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
 const hit=progress>=300/550,arc=progress>=0&&!paused?Math.sin(progress*Math.PI):0;
 const close=!ranged(design),u=hit?(progress*550-300)/250:progress*550/300;
 const target=222+(hit&&!paused?Math.round(Math.sin(progress*28)*2):0);
 rect("#905133",target-3,23,6,37);rect("#b7753d",target-21,30,42,5);
 rect("#d69354",target-8,14,16,13);rect("#723643",target-11,26,22,23);
 for(let i=0;i<3;i++)rect(["#efcc92","#ab4241","#fff2af"][i],target-9+i*3,28+i*3,18-i*6,18-i*6);
 rect("#331829",target-5,19,3,2);rect("#331829",target+3,19,3,2);
 const x=27+Math.round(arc*(close?134:6));
 actor(c,x,14,3,t,arc?gesture(design.family,u,hit):0);
 if(progress<0){sounded=false;return}
 if(!hit)sounded=false;
 if(hit&&!sounded&&!paused){sound(design);sounded=true}
 strike(c,design,{x:76,y:35},{x:target,y:33},u,hit,paused);
 if(hit&&level()===2)rect("#fff3b2",target-3,30,6,6);
}
 return {actor,stage,draw:t=>sprite(held,index,t)};
}
