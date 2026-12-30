import {weather} from "./guild-life.mjs";
import {precipitation} from "./villagers.mjs";

// Coordinates in the two original scenery plates. The canvas and buttons share
// the same containing block, including when a phone rotates.
const tall={
 size:[941,1672],gate:[179,696,63,76],moon:[655,174,49],
 falls:[[557,461,24,55],[457,537,32,79]],
 lamps:[[62,727],[304,727],[621,655],[774,769]],
 windows:[[462,397],[481,377],[497,400],[448,388],[517,391],[610,550],[765,495],[809,497],[911,569],[852,433]],
};
const wide={
 size:[1672,941],gate:[369,395,53,61],moon:[1102,83,40],
 falls:[[929,222,28,59],[820,296,44,81]],
 lamps:[[260,413],[481,413],[1109,371],[1253,468]],
 windows:[[815,144],[841,117],[853,160],[782,158],[882,159],[914,178],[1207,305],[1341,241],[1376,240],[1539,289],[1580,301],[1498,164]],
};
const plates=new Map();
function plate(layout){
 if(!plates.has(layout)){
   const img=new Image();
   img.src=layout===wide?"./valley-wide.png":"./valley-portrait.png";
   plates.set(layout,img);
 }
 return plates.get(layout);
}
const mix=(a,b,t)=>a+(b-a)*t;
function light(c,x,y,r,color){
 const glow=c.createRadialGradient(x,y,0,x,y,r);
 glow.addColorStop(0,color);glow.addColorStop(1,color.slice(0,7)+"00");
 c.fillStyle=glow;c.fillRect(x-r,y-r,r*2,r*2);
}
function pixel(c,x,y,w,h,color){
 c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h);
}
// The old shortcut was painted into both plates. Grow a hedge behind
// the chest before applying the same seasonal light as the surrounding trees.
function clearing(c,layout){
 const [x,y]=layout===wide?[646,394]:[386,631];
 let seed=317;
 const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 function oval(cx,cy,w,h,color){
   for(let i=-h;i<=h;i++){
     const r=Math.round(w*Math.sqrt(1-(i/h)**2));
     pixel(c,cx-r,cy+i,r*2+1,1,color);
   }
 }
 const leaf=["#142039","#123744","#126047","#388337","#86ac32","#c6d839"];
 function shrub(a,b,r){
   for(let k=0;k<5;k++){
     const radius=r-2-k*3;
     oval(a,b-k*4,radius,radius,leaf[k]);
     for(let j=0;j<radius*4;j++){
       const angle=rand()*6.28,d=radius*rand();
       pixel(c,a+Math.sin(angle)*d,b-k*4+Math.cos(angle)*d,3+Math.floor(rand()*4),3,leaf[rand()<.6?k+1:Math.max(0,k-1)]);
     }
   }
 }
 oval(x,y-57,75,58,leaf[0]);
 for(const [a,b,r] of [[-15,-83,30],[34,-88,31],[0,-96,31],[-46,-66,30],[50,-62,29],[-58,-48,23],[0,-46,41],[-45,-27,26],[46,-23,26],[-47,-9,21],[49,-9,21]])
   shrub(x+a,y+b,r);
 oval(x,y-4,68,19,"#24623e");
 oval(x,y-8,61,16,"#192031");
 oval(x,y-10,59,14,"#595168");
 for(let i=-2;i<=2;i++)pixel(c,x+i*22,y-9,3,12,"#282638");
 oval(x,y-16,59,13,"#dfc399");
 oval(x,y-17,54,11,"#908493");
 oval(x,y-17,44,9,"#514253");
}
// Relight once per weather change. Preserve the artwork's outlines, including
// the skyline, and collect coordinates for moving light on the water.
let cache;
function grade(img,layout,{phase,season,sky},key){
 const canvas=document.createElement("canvas");
 const [w,h]=layout.size.map(n=>Math.round(n/2));
 canvas.width=w;canvas.height=h;
 const c=canvas.getContext("2d");
 c.drawImage(img,0,0,w,h);
 clearing(c,layout);
 const frame=c.getImageData(0,0,w,h),d=frame.data;
 const night=phase===3,twilight=phase===0||phase===2,water=[],stars=[];
 let seed=1039;
 const storm=["Rain","Thunder","Mist"].includes(sky);
 const skyColors=[
   [[87,92,183],[255,187,150]],[[32,126,247],[117,217,252]],
   [[76,54,140],[255,138,93]],[[9,12,52],[67,58,149]]
 ][phase];
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const p=4*(x+y*w),u=x/w,v=y/h;
   let r=d[p],g=d[p+1],b=d[p+2];
   const height=layout===wide?.215:.25;
   const air=v<height&&b>205&&b>r+52&&b>=g+18&&g>95;
   if(air){
     seed=Math.imul(seed,1664525)+1013904223|0;
     if((seed>>>0)<4900000)stars.push([x,y]);
     if(phase!==1){
       const f=Math.min(1,v/height*.65+(g-120)/245);
       [r,g,b]=skyColors[0].map((a,i)=>mix(a,skyColors[1][i],f));
       if(night){
         const band=.08+.045*Math.sin(10*u+1)+.015*Math.sin(19*u);
         const distance=band-v;
         const strength=Math.max(0,1-Math.abs(distance)*(distance>0?12:55))**2*(.34+.09*Math.sin(128*u)+.14*Math.sin(28*u));
         g+=strength*235;b+=strength*124;
       }
     }
   }else{
     const green=g>r*1.04&&g>b*1.13;
     if(green){
       if(season===0){
         const l=g*.88+r*.12;
         [r,g,b]=[l*.94,l*1.02+13,l*1.08+32];
       }else if(season===3){
         [r,g,b]=[g*1.29,g*.66+r*.14,b*.7+10];
       }else if(season===1&&g>125&&g-r>45&&v<.28){
         [r,g,b]=[g*1.55,g*.88,g*1.05];
       }
     }
     if(v>.37&&v<.66&&b>158&&g>155&&r<90&&b>g-12&&u>.35&&(x*173+y*37)%53===0)water.push([x,y]);
     if(night){
       const l=.23*r+.53*g+.24*b;
       [r,g,b]=[r*.26+l*.14+7,g*.25+l*.11+6,b*.32+l*.39+25];
     }else if(twilight){
       [r,g,b]=[r*.87+27,g*.68+10,b*.73+24];
     }
   }
   if(storm){r=r*.75+9;g=g*.81+8;b=b*.86+12}
   d[p]=r;d[p+1]=g;d[p+2]=b;
 }
 c.putImageData(frame,0,0);
 if(night){
   const [mx,my,radius]=layout.moon.map(n=>n/2);
   light(c,mx,my,radius*2.4,"#b7faff58");
   for(let y=-Math.floor(radius);y<=radius;y++){
     const dx=Math.floor(Math.sqrt(radius*radius-y*y));
     const cut=Math.sqrt(Math.max(0,radius*radius-(y+radius*.35)**2));
     const edge=cut?Math.max(-dx,radius*.43-cut):dx;
     pixel(c,mx-dx,my+y,Math.floor(dx+edge),1,"#fff1bd");
   }
 }
 if(phase!==1){
   for(const [x,y] of layout.windows){
     light(c,x/2,y/2,13,"#ff8b377d");
     pixel(c,x/2-1,y/2-2,3,5,"#ffde88");
   }
 }
 return {canvas,key,stars,water};
}
export function river(el,g,time,quiet){
 const layout=el.clientWidth>=el.clientHeight?wide:tall;
 const img=plate(layout);
 if(!img.complete||!img.naturalWidth)return;
 const climate=weather(g);
 const {phase,season,sky}=climate;
 const key=[layout.size[0],phase,season,sky].join("/");
 if(cache?.key!==key)cache=grade(img,layout,climate,key);
 const {canvas,stars,water}=cache,w=canvas.width,h=canvas.height;
 if(el.width!==w||el.height!==h){el.width=w;el.height=h}
 const c=el.getContext("2d"),t=quiet?1200:time;
 c.drawImage(canvas,0,0);
 if(phase===3)for(const [x,y] of stars){
   const bright=Math.sin(x+y+t/800);
   pixel(c,x,y,2,2,bright>.55?"#fffbcd":"#d4eaff96");
   if(bright>.94){pixel(c,x-2,y,6,1,"#f8fbffaf");pixel(c,x,y-2,1,6,"#f8fbffaf")}
 }
 for(const [x,y] of water)if(Math.sin(t/510+y*17+x)>.65)pixel(c,x+3*Math.sin(t/810+y),y,5,1,"#daffffa6");
 if(phase===3&&g.story?.awakening?.tower){
   const [wx,wy]=layout.windows[1],x=wx/2,y=wy/2;
   light(c,x,y,26,"#ffda67ce");pixel(c,x-1,y-2,3,6,"#fffad8");
   if(!quiet)for(let i=0;i<13;i++){
     const a=i*83%w,b=h-(t/72+i*37)%h;
     pixel(c,a+Math.sin(t/1200+i)*7,b,2,2,"#ffe5a1");
   }
 }
 for(const [x,y,width,len] of layout.falls)for(let j=0;j<9;j++){
   const offset=(t/24+j*11)%(len/2);
   pixel(c,(x-width/2+j*17%width)/2,y/2+offset,1,4,"#cbffff83");
 }
 const [gx,gy,rx,ry]=layout.gate.map(v=>v/2);
 light(c,gx,gy,rx*1.8,"#c035ff85");
 for(let i=0;i<120;i++){
   const k=i/120,a=k*11-t/540;
   const x=gx+Math.cos(a)*rx*k,y=gy+Math.sin(a)*ry*k;
   pixel(c,x-2,y-2,5,5,"#a836ff");
   pixel(c,x-1,y-1,3,3,i%11<4?"#ffdbff":"#e399ff");
 }
 for(const [x,y] of layout.lamps){
   const size=(phase===1?17:35)+Math.sin(t/200+x)*2;
   light(c,x/2,y/2,size,"#ff902aa5");
   if(phase!==1)pixel(c,x/2-2,y/2-3,5,7,"#ffefa6");
 }
 if(!quiet){
   c.save();c.scale(2,2);precipitation(c,w/2,h/2,t,sky);c.restore();
 }
}
