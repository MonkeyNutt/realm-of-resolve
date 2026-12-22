// Original native-resolution roaming and battle poses. Palette ramps run shadow to highlight.
const ramps=[
 ["#284437","#53873b","#9aca52","#e4f792"],["#514869","#8f81a3","#cfbed1","#fff5cb"],
 ["#244647","#258269","#99cc35","#e4fa69"],["#244274","#438ac1","#8ae3f9","#eeffff"],
 ["#652543","#a5382f","#fc7132","#ffda65"],["#3b2666","#7550aa","#b487e6","#ffe977"]
];
const kinds=[
 "slime imp bat bug wolf guard bow mage beast giant stag king",
 "bat guard bug beast wolf guard ghost mage giant king ghost lord",
 "slime snake bug slime wolf guard bow mage beast giant snake hydra",
 "bat guard bat beast wolf guard bow mage beast giant stag titan",
 "slime imp bat bug wolf guard bow mage beast giant bat demon",
 "bat guard snake bug wolf guard bow mage dragon king dragon dragon"
].map(s=>s.split(" "));
const ink="#130f23",white="#fff7cc",gold="#ffbf4b",steel="#afbacf";
function brush(c){
 function box(x,y,w,h,k){c.fillStyle=k;c.fillRect(Math.round(x),Math.round(y),w,h)}
 function disc(x,y,w,h,k){
   for(let j=-h;j<=h;j++){const n=Math.round(w*Math.sqrt(1-j*j/(h+.3)**2));box(x-n,y+j,n*2+1,1,k)}
 }
 function line(x,y,a,b,k,size=1){
   const n=Math.max(1,Math.abs(a-x),Math.abs(b-y));
   for(let i=0;i<=n;i++)box(x+(a-x)*i/n,y+(b-y)*i/n,size,size,k);
 }
 return {box,disc,line};
}
export function monster(c,id,x,y,t,large=false,phase=1,shield=true){
 const w=Math.floor(id/12),n=id%12,kind=kinds[w][n],p=ramps[w];
 const [dark,mid,base,glint]=p,eye=phase===2?"#ff5937":n>=8?gold:white;
 const beat=Math.round(Math.sin(t/210+id)),wing=beat*(n===10?5:2);
 const is=(...types)=>types.includes(kind);
 c.save();c.translate(Math.round(x),Math.round(y));
 const {box,disc,line}=brush(c);
 if(!large){
   disc(0,0,8,2,"#100d1f99");
   c.translate(0,beat-9);
   for(const d of [-1,1]){
     if(is("bat","bug","dragon","demon"))for(let i=0;i<7;i++)box(d*(5+i),-4-i+wing,2,11-i,i%2?mid:base);
     if(is("wolf","imp","stag","beast","king","guard"))line(3*d,-4,6*d,-9,base,2);
     if(!is("slime","bat","snake","ghost"))box(d*4-1,4,4,4,dark);
   }
   const radius=is("slime","beast")?8:6;
   disc(0,0,radius,7,ink);disc(0,0,radius-1,6,mid);disc(-1,-2,radius-2,4,base);
   if(is("mage","ghost","bow"))for(let i=0;i<7;i++)box(-i,-10+i,i*2+1,1,dark);
   box(-5,-2,10,4,ink);box(-4,-1,2,2,eye);box(2,-1,2,2,eye);
   if(n>=9)for(let j=-1;j<=1;j++)box(j*4-1,-9,3,4,gold);
   if(is("guard","bow","king","giant","titan","lord"))line(7,6,9,-7,steel,2);
   if(n===10)box(9,wing-7,2,2,white);
   if(n===2||n===4)box(-4,-6,8,2,glint);
   if(n===7)disc(7,-3,2,2,glint);
   if(n===3||n===8)for(let i=0;i<3;i++)box(-5+i*4,3,2,2,gold);
   if(id===71||id===35){
     for(const d of [-1,1]){line(d*3,3,d*9,-6,mid,3);disc(d*9,-6,3,3,base);box(d*9-1,-6,2,1,ink)}
   }
   c.restore();return;
 }
 const hover=is("bat","ghost","bug")||kind==="dragon"&&phase===2;
 c.translate(0,beat*(hover?3:1)-(hover?9:0));
 function scale(x,y,a,b,color=base){
   disc(x,y,a+2,b+2,ink);disc(x,y,a,b,dark);
   disc(x-1,y-1,a-1,b-1,mid);disc(x-2,y-3,Math.max(1,a-3),Math.max(1,b-3),color);
   box(x-Math.floor(a/2),y-b+1,Math.max(2,Math.floor(a/2)),2,glint);
 }
 function horn(x,y,d,len){
   for(let i=0;i<len;i++){
     const a=Math.round((len-i)*.42),b=x+d*Math.round(Math.sin(i/len*2)*len*.55);
     box(b-a,y-i,2*a+2,2,ink);box(b-a+1,y-i,2*a,1,i%4?gold:white);
   }
 }
 function head(x,y,size){
   scale(x,y,size,size-2);
   for(const d of [-1,1]){
     const a=x+d*Math.floor(size*.47);
     disc(a,y,4,3,ink);box(a-2,y,4,2,eye);
     line(a-4*d,y-2,a+3*d,y-5,dark,2);
     box(a-1,y+6,2,4,white);
   }
   box(x-4,y+4,8,2,ink);
 }
 if(n>=9||phase===2)for(let j=0;j<12;j++){
   const a=j*2.4+t/850;
   box(33*Math.cos(a),-30+31*Math.sin(a),2,3,eye);
 }
 if(is("dragon","bat","demon","bug")){
   for(const d of [-1,1]){
     for(let i=0;i<29;i++){
       const x=d*(9+i),top=-40-i*.65+wing;
       box(x,top,1,Math.floor(27-i*.45+4*Math.sin(i*.48)),ink);
       box(x,top+2,1,Math.floor(22-i*.48+4*Math.sin(i*.48)),i%8<2?base:dark);
     }
     line(8*d,-40,37*d,-59+wing,base,2);
   }
 }
 if(id===71){
   // Side-on elder with a coil, swept wing bones and a narrow spined neck.
   for(let j=0;j<19;j++){
     const a=j*.27;
     scale(19+13*Math.sin(a),-17-12*Math.cos(a),4,4);
   }
   scale(7,-17,18,12);
   for(let j=0;j<9;j++){
     const x=1-j*2+Math.round(3*Math.sin(j/2));
     scale(x,-18-j*3,8,6);
     box(x+5,-21-j*3,4,3,gold);
   }
   horn(-16,-49,1,17);horn(-6,-52,1,12);
   scale(-17,-46,13,10);
   scale(-28,-40,10,6);
   line(-36,-38,-18,-38,ink,2);
   for(let x=-34;x<=-22;x+=5)box(x,-39,2,4,white);
   line(-25,-46,-12,-50,ink,4);box(-21,-45,5,2,eye);
   for(const x of [-6,12]){scale(x,-7,7,5);for(let j=0;j<3;j++)box(x-7+j*4,-5,3,4,white)}
   for(let j=0;j<4;j++)line(8,-30,34,-55+j*9+wing,glint,2);
   c.restore();return;
 }
 if(is("hydra","snake")){
   scale(0,-9,23,8);
   for(const d of kind==="hydra"?[-1,1,0]:[0]){
     const x=d*23,y=-50+Math.abs(d)*12+wing;
     for(let j=0;j<10;j++)scale(x*j/10+Math.sin(j*.6)*4,-12+(y+12)*j/10,6,5);
     horn(x+3,y-5,1,9);head(x,y,10);
   }
 }else if(is("slime")){
   scale(0,-12,26,11);scale(0,-22,19,18);
   for(const x of [-8,6]){disc(x,-22,4,6,ink);box(x-2,-25,3,3,eye)}
   for(const x of [-15,0,14])disc(x,-7,6,3,base);
   disc(-17,-43+wing,4,4,glint);disc(-8,-51-wing,2,2,white);
 }else if(is("wolf","beast","stag")){
   line(15,-18,31,-33+wing,ink,7);line(16,-18,32,-33+wing,base,4);
   for(const x of [-15,-6,9,19])scale(x,-7,5,6);
   scale(3,-21,23,12);scale(-9,-26,14,15);
   for(const d of [-1,1]){
     horn(-17+7*d,-40,d,kind==="stag"?21:10);
     if(kind==="stag")line(-17+12*d,-49,-17+24*d,-59,gold,3);
   }
   head(-16,-34,12);scale(-25,-28,7,4);box(-33,-31,5,4,ink);
 }else{
   const big=is("titan","giant","king","demon"),b=big?17:12;
   for(const d of [-1,1]){
     if(!hover)scale(9*d,-6,7,5);
     scale((b+3)*d,-26+beat*d,7,big?13:8);
     if(big)scale((b+1)*d,-36,10,7,steel);
   }
   scale(0,-23,b,b+1);
   for(let j=0;j<4;j++)line(-b+4,-29+j*4,b-4,-29+j*4,dark,2);
   if(is("guard","bow","lord","king","titan","giant","mage")){
     line(-29,-5,-32,-49,ink,5);line(-28,-6,-31,-48,gold,2);
     if(kind==="bow")for(let i=-15;i<=15;i++)box(-30-Math.round(8*Math.cos(i/10)),-29+i,2,2,gold);
     else if(kind==="mage")scale(-30,-50,7,7,eye);
     else {box(-37,-55,15,13,ink);box(-35,-53,12,9,steel);box(-35,-53,3,9,white)}
   }
   for(const d of [-1,1])if(is("demon","dragon","titan","imp","bat","bug"))horn(9*d,-47,d,14);
   head(0,-41,b);
   if(is("king","lord")){
     box(-13,-57,26,6,gold);
     for(let i=-2;i<=2;i++)horn(i*5,-55,Math.sign(i),i%2?6:10);
     disc(0,-55,3,3,"#ef4546");
   }
   if(is("mage","ghost"))for(let j=0;j<17;j++)box(-j,-66+j,j*2+2,2,j===15?gold:mid);
   if(kind==="guard"){box(-14,-54,29,10,steel);box(-2,-58,5,20,gold)}
 }
 if(n===5||n===8){
   scale(16,-23,n===8?10:6,11,steel);
   disc(16,-23,4,5,gold);
 }
 if(id===11){
   for(const d of [-1,1]){
     for(let i=0;i<12;i++)box((17+i)*d,-45-i,2,12-i,base);
     box(8*d,-34,3,6,white);
   }
   if(shield){
     disc(21,-21,15,18,ink);disc(21,-21,13,16,steel);disc(21,-21,11,14,"#753e36");
     for(let x=14;x<=29;x+=5)box(x,-31,2,21,"#502738");
     scale(21,-21,6,6,gold);
   }else{
     line(-29,-45,-17,-60,white,4);line(-26,-44,-14,-56,steel,5);
   }
 }
 if(id===23){
   disc(0,-41,13,11,white);box(-8,-36,17,9,white);
   for(const x of [-7,6]){disc(x,-42,5,4,ink);box(x-1,-42,3,2,"#b784ff")}
   for(let x=-5;x<=6;x+=4)box(x,-31,2,4,ink);
 }
 if(id===47){
   for(let j=-3;j<=3;j++)line(j*4,-35,j*3,-18-Math.abs(j)*3,glint,4);
   if(phase===1)for(const x of [-24,23])scale(x,-32,10,12,steel);
 }
 if(n===2)for(const d of [-1,1]){line(d*5,-51,d*13,-62,glint,2);disc(d*13,-62,2,2,eye)}
 if(n===3||n===8)for(let j=0;j<3;j++)disc(-5+6*j,-20,2,2,gold);
 if(n===4)for(let j=0;j<4;j++)line(1+4*j,-31,4+4*j,-25,glint,2);
 if(n===7)gemMark(0,-54);
 function gemMark(x,y){disc(x,y,4,4,gold);disc(x,y,2,2,white)}
 if(id===59){
   for(const d of [-1,1]){
     line(14*d,-11,35*d,-43,ink,5);
     line(14*d+1,-11,35*d+1,-43,steel,3);
     line(14*d+2,-11,35*d+2,-43,eye,1);
     line(13*d,-22,24*d,-14,gold,3);
   }
   for(const d of [-1,1]){
     horn(13*d,-48,d,phase===2?21:14);
     line(4*d,-39,13*d,-43,eye,2);
   }

 }
 if(phase===2)for(let i=0;i<9;i++)box(i*8-33,-((t/23+i*17)%60),2,5,eye);
 c.restore();
}
