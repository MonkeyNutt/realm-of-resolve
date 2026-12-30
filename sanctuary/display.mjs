import {render,artKey} from "./art.mjs";
const cache=new Map();
const skies=["#476044","#686381","#408675","#678abf","#883c46","#444192","#994462","#224e81","#bc6634","#46457b","#267160","#53587d"];
export function valid(k){return typeof k==="string"&&/^(?:[0-9]|1[0-7])\/[0-4]$/.test(k)}
// Keep heading on the transient map actor, never on the saved companion.
export function followPose(actor,dx,dy,ms,still=false){
 const moving=Math.hypot(dx,dy)>.0001;
 if(moving){
   const horizontal=actor.face==="left"||actor.face==="right";
   if(Math.abs(dx)>Math.abs(dy)*(horizontal?.88:1.12))actor.face=dx<0?"left":"right";
   else actor.face=dy<0?"up":"down";
 }
 return {face:actor.face||"down",step:moving&&!still?[1,0,-1,0][Math.floor(ms/95)%4]:0};
}
export function drawPet(canvas,k,ms,options={},action=0){
 const c=canvas.getContext("2d"),size=canvas.width;
 c.clearRect(0,0,size,size);
 if(!valid(k))return;
 const [id,tier]=k.split("/").map(Number);
 const tick=Math.floor(ms/110)%32, face=options.face,step=options.step||0;
 const pose=face?{id,face:["left","right"].includes(face)?"side":face,step}:null;
 const stamp=[k,size,tick,pose?.face,step].join("-");
 let frame=cache.get(stamp);
 if(!frame||action){
  frame=document.createElement("canvas");frame.width=frame.height=size;
  const bytes=render(artKey(id),tier,size,tick*.2,action,pose);
  frame.getContext("2d").putImageData(new ImageData(bytes,size,size),0,0);
  if(!action){if(cache.size>=256)cache.delete(cache.keys().next().value);cache.set(stamp,frame)}
 }
 if(options.silhouette){
   // Tint the sprite alpha alone. Never composite the equipped scenery or effects.
   const step=size===96?2:1;
   c.save();
   for(const [x,y] of [[-step,0],[step,0],[0,-step],[0,step]])c.drawImage(frame,x,y);
   c.globalCompositeOperation="source-in";
   c.fillStyle=options.silhouette;c.globalAlpha=.76;c.fillRect(0,0,size,size);
   c.globalAlpha=1;c.globalCompositeOperation="source-over";
   const shadow=document.createElement("canvas");shadow.width=shadow.height=size;
   const mask=shadow.getContext("2d");
   mask.drawImage(frame,0,0);mask.globalCompositeOperation="source-in";
   mask.fillStyle="#080918";mask.fillRect(0,0,size,size);
   c.drawImage(shadow,0,0);
   c.restore();
   return;
 }
 const {bg,fx,quiet}=options;
 c.save();c.scale(size/48,size/48);
 function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h)}
 if(Number.isInteger(bg)&&bg>=0&&bg<=27){
  const color=skies[bg%12];
  rect(0,0,48,48,"#19182f");
  for(let i=0;i<6;i++)rect(0,9+i*5,48,40,color+"48");
  for(let i=0;i<17;i++)rect((bg+i*17)%48,(i*11+bg)%19,1,1,"#fff6cd");
  rect(7+bg%3*13,5,6,6,"#ffe7b4");rect(6+bg%3*13,6,8,4,"#ffe7b4");
  for(let x=0;x<48;x++){
   const y=25+Math.sin(x*.24+bg)*4-Math.abs(x-24)*.45;
   rect(x,y,1,36,"#161935a8");
   if((x+bg)%6===0)for(let i=0;i<5;i++)rect(x-i,y+i*2,2*i+1,3,"#182041");
  }
  rect(0,41,48,7,color);rect(0,43,48,5,"#1415288c");
 }
 c.restore();
 c.save();
 if(face==="left"){c.translate(size,0);c.scale(-1,1)}
 c.drawImage(frame,0,0);c.restore();
 if(quiet)return;
 c.save();c.scale(size/48,size/48);
 const layer=(seed,col,count)=>{
   for(let i=0;i<count;i++){
    const angle=ms/(550+seed*19)+i*2.39;
    const x=24+Math.sin(angle)*(17+(seed+i)%6),y=24+Math.cos(angle*(1+seed%3))*(12+i%9);
    rect(x,y,1+(seed%3===1),1,col);
    if(seed%3===2)rect(x,y-1,1,3,col);
   }
 };
 if(tier>=3)layer(id+tier,tier===4?"#ffde82":"#de8eff",tier+1);
 if(Number.isInteger(fx)&&fx>=12&&fx<=25)layer(fx,["#deff72","#a6dfff","#a9ff81","#fff","#ff7844","#f0c4ff","#ff9dc1","#85e5ff","#ffc450","#60ffde"][fx%10],10);
 if(bg===27)layer(3,"#fff5bd",9);
 c.restore();
}
