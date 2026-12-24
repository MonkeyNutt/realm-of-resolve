import {locals,weather,phases,seasons} from "./guild-life.mjs";

// Clothing, hair, skin, accent. Town poses and dialogue portraits share colors.
const palettes=[
 ["#485989","#c7bcad","#e7aa75","#ffbd55"],["#a94862","#723929","#ffcc95","#ffe4a0"],
 ["#9c452e","#462936","#b76949","#b4c3dc"],["#527140","#c7763d","#ffd098","#ffcf62"],
 ["#aa6030","#4d2535","#925536","#ffcf6d"],["#6a439b","#8da6dd","#ebad83","#a7f7dc"],
 ["#338572","#f6cf89","#b96e55","#adf595"],["#594a88","#ded6c7","#ae694d","#eecc73"],
 ["#28659e","#462638","#c68557","#f4a652"],["#6a78a0","#513537","#ecb482","#e2dbbd"],
 ["#ba543e","#d78438","#f6c594","#8ee6ac"],["#544653","#bbb7af","#ae6951","#b6caba"]
];
const ink="#1c1429",gold="#ffcd60";
function paint(c){
 const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h)};
 function oval(x,y,w,h,col){
   for(let j=-h;j<=h;j++){
     const d=Math.round(w*Math.sqrt(1-j*j/(h+.3)**2));rect(x-d,y+j,2*d+1,1,col);
   }
 }
 return {rect,oval};
}
export function portrait(el,id,t,happy=false){
 const c=el.getContext("2d"),{rect,oval}=paint(c),[coat,hair,skin,accent]=palettes[id];
 const blink=(t+id*250)%3400<150,beard=[0,2,7,11].includes(id),hat=[3,5,8,9,10].includes(id);
 c.save();c.scale(el.width/64,el.height/64);
 rect(0,0,64,64,ink);
 for(let j=0;j<16;j++)rect(0,j*4,64,4,coat+(24+j*6).toString(16));
 for(let i=0;i<8;i++)rect(5+i*7,3+(i*17)%48,2,2,accent+"99");
 c.translate(0,Math.round(Math.sin(t/420+id)*.7));
 if([1,4,5,6,8].includes(id)){oval(32,36,23,24,ink);oval(32,36,21,23,hair)}
 oval(32,66,31,20,ink);oval(32,66,28,18,coat);
 for(const x of [9,46])rect(x,53,9,4,accent);
 oval(32,31,21,21,ink);oval(32,31,19,20,hair);
 for(const x of [14,50])oval(x,35,4,6,skin);
 oval(32,35,16,16,skin);rect(17,29,30,11,skin);
 rect(18,37,3,5,"#77314244");rect(43,37,3,5,"#77314244");
 for(let k=0;k<6;k++){
   const h=7+(id*3+k*7)%9;
   rect(15+k*6,14,6,h,hair);
   rect(16+k*6,16,4,2,"#ffffff40");
 }
 for(const x of [23,37]){
   rect(x-1,28,7,2,ink);
   rect(x,32,4,blink?1:5,ink);
   if(!blink)rect(x+1,32,2,2,"#fffadd");
   if([3,7].includes(id)){
     for(const y of [30,39])rect(x-3,y,10,1,gold);
     for(const a of [-3,7])rect(x+a,30,1,10,gold);
   }
 }
 if(beard){
   oval(32,46,14,8,hair);rect(22,42,20,6,hair);
   for(let i=0;i<3;i++)rect(24+i*6,47,4,6+(i%2)*3,hair);
 }
 rect(29,43,7,2,ink);
 if(happy){rect(27,41,2,3,ink);rect(36,41,2,3,ink);rect(30,43,5,1,"#fff5ce")}
 if(hat){
   for(let j=0;j<15;j++)rect(32-j,5+j,2*j+1,2,coat);
   rect(10,18,44,6,ink);rect(11,18,42,4,coat);rect(14,17,36,2,accent);
   rect(28,13,7,7,accent);
 }
 if(id===2||id===0)rect(13,19,38,4,accent);
 if(id===6)for(let i=0;i<4;i++)oval(14+i*4,24-i*3,3,2,accent);
 if(id===4||id===8)for(const x of [12,50])rect(x,39,3,6,gold);
 if(id===11)rect(36,30,8,8,ink);
 rect(19,56,26,5,accent);oval(32,60,4,4,ink);oval(32,60,3,3,gold);
 c.restore();
}
const spots=[[-2,-10],[2,-6],[-2,-14],[2,-14],[-2,2],[2,2],[2,-2],[-2,10],[2,10],[-2,-6],[2,7],[-2,7]];
export function schedule(g,date=new Date()){
 const {actual}=weather(g,date);
 return locals.map((person,i)=>{
   const [x,y]=spots[(i+actual*5)%spots.length];
   return {x,y,npc:i,name:person[0],zone:y<-11?"North gate":y<-7?"Artisan row":y<0?"Guild square":y<6?"Market":"South gardens"};
 });
}
export function drawResident(c,person,t){
 const {x,y,npc:i}=person,[coat,hair,skin,accent]=palettes[i],{rect,oval}=paint(c);
 c.save();c.translate(x*16,y*16);
 oval(0,1,8,2,"#15142188");
 rect(-5,-5,4,6,ink);rect(2,-5,4,6,ink);
 c.translate(0,Math.round(Math.sin(t/370+i)*.65)+(i===10?3:0));
 rect(-7,-13,15,10,ink);rect(-6,-12,13,8,coat);
 rect(-6,-10,13,2,accent);rect(-1,-8,3,4,gold);
 oval(0,-17,8,8,ink);oval(0,-17,7,7,hair);
 rect(-5,-19,11,8,skin);
 for(const j of [-3,2])rect(j,-17,2,3,ink);
 rect(-6,-20,4,4,hair);
 if([0,2,7,11].includes(i))rect(-4,-13,9,3,hair);
 if([3,5,8,9,10].includes(i)){
   for(let j=0;j<6;j++)rect(-j,-27+j,j*2+1,1,coat);
   rect(-8,-22,17,2,accent);
 }
 if(i===6)rect(-8,-21,4,4,accent);
 if(i===2||i===9){rect(7,-19,2,20,ink);rect(6,-20,5,6,accent)}
 c.restore();
}
export function sky(c,w,h,ox,oy,t,climate,lamps){
 const {rect}=paint(c),{phase,season,sky}=climate;
 rect(0,0,w,h,["#e3a6c12a","#ffdc8710","#e7674633","#11134387"][phase]);
 if(season===0)rect(0,0,w,h,"#b9d7ff24");
 if(season===3)rect(0,0,w,h,"#dd651523");
 if(phase!==1){
   for(const a of lamps){
     const x=a.x*16+Math.sign(a.x)*51-ox,y=a.y*16-12-oy;
     const light=c.createRadialGradient(x,y,1,x,y,38+Math.sin(t/300)*2);
     light.addColorStop(0,"#fff498db");light.addColorStop(1,"#f5a84300");rect(x-41,y-41,82,82,light);
     for(const dx of [-31,31])rect(a.x*16-ox+dx-5,y-20,10,15,"#ffc64480");
   }
 }
 precipitation(c,w,h,t,sky);
}
export function precipitation(c,w,h,t,sky){
 const {rect}=paint(c);
 if(sky==="Mist"){
   for(let i=0;i<12;i++)rect((t*.008+100*i)%(w+130)-130,(i*51)%h,130,27,"#dedff422");
 }else if(sky!=="Clear"){
   const rain=sky==="Rain"||sky==="Thunder";
   for(let i=1;i<85;i++){
     const x=(i*127+Math.sin(t/730+i)*8+w)%w,y=(i*89+t*(rain?.13:.012))%h;
     if(rain)rect(x,y,1,5,"#bcdcff88");
     else rect(x,sky==="Fireflies"?h-y:y,2,2,({Snow:"#f5f6ff",Blossom:"#ffbebe",Leaves:"#ec9c54",Fireflies:"#ffff88"})[sky]);
   }
   if(sky==="Thunder"&&t%12500<700)rect(0,0,w,h,"#dbe4ff22");
 }
}
export const climateLabel=g=>{
 const a=weather(g);
 return seasons[a.season]+" · "+phases[a.phase]+" · "+a.sky;
};
