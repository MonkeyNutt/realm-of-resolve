// Each row is a family, in catalog order. The seven material keys select
// shadow, body and reflective edge. Recipe geometry uses a 64-unit grid.
const swatches={
 i:"34334c 79849a dcecfa",r:"51273a b15438 f7b563",b:"724043 c49d76 fff2c8",
 w:"4c2533 965032 edaa57",v:"153043 279664 aef568",g:"70302f e78928 fff38b",
 f:"303786 37b8ec cbffff",a:"41235d 9273eb ffbafa",s:"282448 4961ad 9dfbff",
 x:"330f35 a31738 ff6454",l:"32163b ec3922 ffd339",p:"5f244b ea6297 fff0ee",
 d:"100f27 37253d 9783ac",t:"103857 00b5aa adfff3",q:"232737 656684 bba578"
};
const keys=["iribfvl","iqbvfgl","irvdvfg","irbvsxs","wwvqfla","irbvflx",
 "qiqdsfg","ibvbfgt","wwvdfls","wrgbvla",
 "wgvbfga","wsvbflx","istbfla","bgqbflq","wwrbflx",
 "iwvbfxa","irvdfgs","wrvbvlx","irbvfla","iwvbfgs"];
const festival={sproutkeeper:"p","blossom-edge":"p","the-everlasting-garden":"v",tidecaller:"t",sunflare:"g",
 "tempest-of-the-endless-sea":"s","harvest-guard":"r","the-hollow-festival":"l",evergreen:"v","silent-frost":"f"};
const colors=(d,i)=>swatches[festival[d.id]||keys[Math.floor(i/8)][i%8]].split(" ");
export const tint=(d,i)=>colors(d,i)[2];

export function forgeArt(d,i,{c,t,w,part,fill,line,band,dot,grad,turn,glint,gem,eye,ink,gold,sun,bone,snow}){
 const id=d.id,k=i%8,rare=d.tier>=2,epic=d.tier===3;
 const [lo,m,h]=colors(d,i).map(x=>"#"+x);
 const steel=grad(-8,0,8,0,lo,m,h,m,lo),wood="#874139",brass="#d77824",leaf="#56d850";
 const plate=(path,color=steel)=>{line(ink,2.6,path);fill(color,path)};
 const wire=(path,color=h)=>line(color,1.6,path);
 const radial=(x,y,n,fn,angle=0)=>{for(let j=0;j<n;j++)turn(x,y,angle+j*6.283185/n,()=>fn(j))};
 function flower(x,y,r,col=m){
   radial(x,y,5,()=>dot(col,0,-r*.7,r*.43,r*.54));dot(sun,x,y,r*.38);
 }
 function skull(x,y,r){
   dot(ink,x,y,r+1);dot(bone,x,y,r);dot(bone,x,y+r*.8,r*.57,r*.54);
   for(const a of [-1,1])dot(ink,x+a*r*.42,y,r*.29,r*.37);
   dot(wood,x,y+r*.65,r*.18);
 }
 function frost(x,y,r){
   radial(x,y,6,()=>{wire("M0 0V-"+r,snow);fill(h,"M-3 -6L0 -4L3 -6L0 -1Z")});
   dot(m,x,y,2);
 }
 function wrap(y,length,color=wood){
   band(color,5,"M0 "+y+"v"+length);
   for(let n=1;n<length;n+=4)wire("M-3 "+(n+y)+"l6 2",n===1?sun:lo);
   gem(0,y+length,3,rare?m:brass);
 }
 function rod(top=-27){
   band(k>2?lo:wood,4,"M0 33V"+top);
   line(k>2?m:gold,1,"M-1 29V"+top);
   wrap(14,19,k>2?m:wood);
   if(d.tier)band(gold,3,"M-4 -10H4");
 }
 function spikes(n,y,r){
   radial(0,y,n,()=>fill(h,"M-3 -"+(r-2)+"l3 -8l3 8Z"),rare?t*.4:0);
 }
 function blade(){
   const big=d.family==="Greatsword",kat=d.family==="Katana";
   wrap(13,20,id==="blossom-edge"?snow:k===1?"#b62237":lo);
   if(kat){
     if(id==="blossom-edge"){
       band(ink,5,"M-9 23Q-13 -7 2 -32");flower(-9,5,3);flower(-7,-6,2);
     }
     const curve=[9,2,5,13,6,7,12][k];
     plate("M-3 14Q-4 -21 "+curve+" -36Q1 -14 3 14Z",grad(-3,0,8,0,h,m,lo,h));
     wire("M-3 13Q-4 -21 "+curve+" -36",id==="blossom-edge"?m:h);
     dot(gold,0,13,k===2?11:8,3);dot(lo,0,14,6,2);
     if(k===3||k===6)fill(h,"M0 15Q-17 13 -12 31L-7 23L-8 31Q-3 24 0 15");
     if(d.group==="Spring"||k===5)flower(0,12,6);
     if(k===2)gem(0,12,4,m);
     return;
   }
   const shape=big?[
    "", "M-10 12L-11 -24L-6 -32L9 -30L7 -13L11 -11L9 9Z",
    "M-9 10V-23L0 -36L9 -23V10Z","M-8 10L-7 -12L-12 -17L-6 -16L0 -35L8 -16L14 -20L9 -8L7 10Z",
    "M-10 11L-14 -13L-8 -7L-6 -29L0 -36L5 -18L11 -26L10 5Z",
    "M-10 10L-8 -22L0 -37L8 -22L10 10Z","M-11 10V-20L0 -36L11 -20V10Z"
   ][k]:k===1?"M-5 13V-24L3 -35L6 -11L2 -10L6 -5V12Z":"M-6 13L-4 -25L0 -36L5 -23L6 13Z";
   plate(shape);fill(lo,"M0 9V-28L4 -19L5 10Z");wire("M-3 8L-2 -21");
   if(big&&k===1)line(bone,3,"M-10 -3L9 3M-10 2L9 8");
   if(k===2){line(bone,3,"M-6 9L-5 -16M6 9L5 -16");skull(0,11,6)}
   if(k===5||id==="harvest-guard")for(let y=-18;y<7;y+=6)wire("M-5 "+y+"l5 4l5 -4",gold);
   band(big?gold:brass,4,big?"M-17 6L-11 12H11L17 6":"M-11 10L0 14L11 10");
   if(k!==2)gem(0,12,4,m);
   if(id==="sunflare"){line("#ff5422",4,"M0 -24V10");spikes(10,9,9);dot(gold,0,9,8);dot(sun,0,9,5);fill("#f73c22","M-3 21L-18 10L-16 17L-22 14L-9 26Z")}
   if(id==="the-everlasting-garden"||k===3&&big){
     band(gold,2,"M0 13Q-15 2 0 -9T0 -29M0 -9L-10 -20M0 -9L14 -10");
     for(const [x,y]of [[-10,-20],[0,-25],[12,-12],[-7,2]])flower(x,y,4+w,id==="the-everlasting-garden"?"#ffa2cc":leaf);
   }
   if(id==="harvest-guard"){flower(-9,9,5,"#f64d29");flower(10,10,5,gold)}
   if(id==="heart-of-the-inferno")line(gold,2,"M0 12L3 0L-2 -6L2 -13L0 -23");
 }
 function twin(a){
   const dagger=d.family==="Dual Daggers";
   c.save();
   if(!part){c.translate(32+13*a,32-5*a);c.rotate(.52);c.scale(.74,.74)}
   else{c.translate(32,32);c.rotate(dagger?.73:0)}
   if(dagger){
     if(a<0)c.scale(-1,1);
     wrap(9,17,k===3?bone:wood);
     plate(["M-5 9V-15L6 -26V9Z","M-6 9L-9 -15L-3 -12L1 -27L6 -5L10 -9L6 9Z","M-6 9Q-10 -11 14 -24Q2 -8 6 9Z","M-7 9L-4 -18L6 -29L7 9Z","M-6 9Q-16 0 0 -15L-2 -28Q14 -21 4 -9L7 9Z","M-8 9L-11 -9L-5 -6L0 -29L9 -5L6 9Z","M-6 9Q-13 -10 9 -29Q1 -9 7 9Z"][k],a>0&&k===6?ink:a>0&&k===4?"#ac56ee":steel);
     wire("M-3 7L0 -14");band(k===3?bone:gold,3,"M-10 7L0 10L10 7");gem(0,9,3,m);
   }else{
     if(a<0)c.scale(-1,1);
     plate("M-11 17L-16 -6L-10 -13H10L17 -3L13 17Z");
     for(let j=-10;j<=10;j+=7){
       if(k===3||k===4)plate("M"+(j-4)+" -7l3 -18l5 19Z",k===3?bone:h);
       plate("M"+(j-3)+" -10v-6l6 -1v13h-6Z",grad(j-3,0,j+3,0,h,m,lo));
     }
     band(k===1?gold:m,5,"M-12 12H12");band(h,4,"M-14 -3L0 4L11 -1");
     if(k===0)line(bone,3,"M-10 -9L10 -5M-10 -3L10 1M-9 3L10 7");
     if(k===5)wire("M2 11L-4 1L6 -5L1 -16",gold);
     if(epic)gem(0,-2,6,"#59ddfa");
   }
   c.restore();
 }
 function pole(){
   rod();
   switch(d.family){
   case "Scythe":
     c.scale(.84,.84);
     plate("M-6 -29Q-36 -34 -40 12Q-25 -19 7 -18L10 -24Z",grad(-39,0,5,0,h,m,lo));
     wire("M-40 12Q-25 -19 7 -18");
     if(k===1||k===3)band(wood,4,"M0 -25L-4 -13L2 -7L0 10");
     if(k===4)for(let j=0;j<7;j++)dot(j%2?h:m,-4*j,-18+j*3,2,3);
     if(k===5)fill("#ff5149","M-33 -9Q-19 -34 -2 -26Q-20 -22 -33 -9Z");
     if(k===3)for(let n=0;n<3;n++)flower(-9*n,-23+n,4,"#bd63c5");
     if(epic||k===2){band(bone,3,"M0 -24V10");skull(0,-24,6);if(epic){skull(-13,-22,5);skull(-24,-15,4)}}
     else gem(0,-23,5,m);
     break;
   case "Battleaxe":case "Halberd":
     if(d.family==="Halberd")plate("M-4 -25L0 -38L5 -23L0 -14Z");
     for(const a of k>=4&&d.family==="Battleaxe"?[-1,1]:[-1]){
       c.save();c.scale(a,1);
       plate(k===4?"M0 -23L14 -31L19 -19L15 -4L9 -9L4 -8L6 -14H0Z":
        k===1?"M0 -25L14 -28L17 -11L9 -13L5 -17H0Z":"M0 -23Q10 -21 14 -29Q25 -10 10 -2Q14 -16 0 -16Z");
       wire("M13 -25Q20 -13 11 -7");
       if(k===1)for(const y of [-22,-17])dot(gold,9,y,2);
       if(k===5||epic)for(let y=-20;y<-8;y+=4)fill(bone,"M13 "+y+"l9 -1l-8 4Z");
       c.restore();
     }
     if(d.family==="Halberd"){
       if(k===1||epic){plate("M1 -17Q19 -22 28 -4L19 -9L21 0L13 -4L10 3L1 -2Z",epic?m:"#bf3140");if(epic)skull(11,-10,5)}
       else plate("M0 -24Q16 -24 11 -10L0 -17Z");
     }
     if(epic)eye(0,-20,6,h);else gem(0,-20,4,gold);
     if(k===3)line(brass,3,"M-14 -14L5 -19L-7 -10L0 -7");
     break;
   case "Warhammer":
     plate(k===3?"M-12 -11V-24Q0 -37 12 -24V-11Z":"M-15 -26H15V-12H-15Z");
     for(const x of [-12,12]){
       band(k===0?bone:m,5,"M"+x+" -28v18");
       if(k===2||k===5)spike(x,-25);
       if(k===1)dot(sun,x,-19,2);
     }
     if(epic)for(const x of [-8,0,8]){
       plate("M"+(x-3)+" -13v-13l3 -5l3 5v13Z",x?m:"#ff488d");wire("M"+x+" -26v12",sun);
     }
     else if(k===3||k===4)line(k===4?snow:ink,2,"M4 -27L-3 -18H3L-5 -10");
     else gem(0,-19,5,h);
     break;
   case "Spear / Lance":
     plate(k===1?"M-3 -13L-7 -24L4 -38L4 -19Z":k===4?"M0 -39L8 -9L0 -14L-8 -9Z":"M0 -38L7 -18L3 -14H-3L-7 -18Z");
     wire("M0 -33V-14");
     if(k===2||k===5||d.seasonal)for(const a of [-1,1])turn(0,-11,a*.52,()=>spike(0,0));
     if(k===3)skull(0,-12,5);
     if(epic||k===5){band(m,3,"M0 12C-26 -3 23 -5 4 -19");eye(5,-21,4,sun)}
     if(d.seasonal){flower(-5,-14,5,"#ff815a");dot(snow,3,-12,3)}
     break;
   }
 }
 function spike(x,y){plate("M"+(x-4)+" "+y+"l4 -10l4 10Z",h)}
 function magic(){
   const wand=d.family==="Wand",y=wand?-14:-22;
   rod(y+6);
   if(id==="knotted-branch"){band(wood,4,"M0 -16Q-14 -25 0 -30Q13 -25 4 -13");line(bone,3,"M-4 -6L4 -4M-4 -2L3 0");return}
   if(id==="apprentices-rod"){band(brass,3,"M-8 -27L0 -15L8 -27");gem(0,-24,5,"#5ce6ed");return}
   if(id==="hazel-twig"){band(wood,3,"M0 -6L-6 -13L-3 -21M-6 -13L-12 -14");dot(leaf,-11,-16,3,2);return}
   if(k===1||k===2||k===6||d.seasonal){
     band(k===2?leaf:wood,3,"M0 6Q-13 -5 -5 -13L-13 -22M0 -7Q16 -14 11 -24");
     if(k===2||id==="sproutkeeper")for(const [x,y]of [[-11,-20],[12,-24],[-5,-8]])flower(x,y,4,d.seasonal?m:leaf);
   }
   if(k===4&&wand){frost(0,-22+w,12);return}
   if(k===4||k===5||epic)plate("M0 -4Q-22 -17 -12 -27Q-8 -10 0 -13Q9 -10 13 -27Q21 -10 0 -4Z");
   if(id==="eye-of-the-abyss"){eye(0,y,10,m);return}
   if(id==="the-mad-alchemist"){plate("M-4 -30H4V-22L12 -9Q0 -2 -12 -9L-4 -22Z",h);dot(leaf,0,-13,7,5+w);dot(snow,2,-14,2);return}
   if(d.group==="Summer"){
     dot(m,0,y,11);line(h,3,"M-9 -22Q0 -16 8 -26");wire("M-6 -28L2 -23H-2L5 -16",snow);
   }else if(k===3)skull(0,y,7);
   else if(k===5){dot(m,0,y,8);spikes(7,y,8);dot(sun,0,y,5)}
   else gem(0,y+(rare?w*2:0),wand?6:8,m,h);
 }
 function bow(){
   const cross=d.family==="Crossbow",r=cross?18:0;
   if(cross){rod(-28);band(wood,8,"M0 31L0 8");spike(0,-24)}
   for(const a of [-1,1])turn(0,0,cross?a*Math.PI/2:a>0?0:Math.PI,()=>{
     if(cross)c.translate(-a*14,0);
     c.scale(a,cross?.83:1);
     wire("M-15 -27L-15 "+r,h);
     band(m,k===0?4:6,"M0 1Q3 -10 -9 -16Q-18 -20 -15 -28");
     wire("M2 1Q4 -11 -8 -17Q-16 -21 -14 -27");
     if(k>=2)for(let j=1;j<=3;j++)fill(j===2?m:h,"M"+(-4*j)+" "+(-7-4*j)+"l"+(epic?13:8)+" -8l-4 9Z");
     if(k===2&&cross){spikes(7,-14,5);dot(gold,0,-14,5);dot(lo,0,-14,2)}
   });
   if(!cross){band(wood,4,"M0 -5V5");wire("M-16 0H21",bone);fill(h,"M26 0L15 -5V5Z")}
   if(d.seasonal)frost(0,0,8);
   if(cross&&(k===3||k===5))skull(0,-13,8);
   else if(epic&&cross)for(let x=-9;x<=9;x+=9)gem(x,-14,5,x?m:"#f34083");
   else if(rare)gem(0,cross?-14:0,5,m);
 }
 function book(){
   plate("M-20 -19L15 -22L21 -15V22L-17 24L-20 17Z",bone);
   plate("M-21 -21L15 -23V17L-21 20Z",grad(-19,0,18,0,lo,m,lo));
   band(m,5,"M-17 -20V18");
   for(const y of [-17,12])for(const x of [-11,10])gem(x,y,2.4,gold);
   if(k===3)skull(0,-3,10);
   if(k===2){wire("M-11 11Q10 1 6 -15");flower(-4,5,6,leaf);flower(5,-7,6,h)}
   if(k===4)frost(0,-3,10);
   if(k===5){band(ink,3,"M-20 -18L15 14M-20 13L16 -19");gem(0,-3,6,m,sun)}
   if(k<2)for(let y=-9;y<=5;y+=5)wire("M-6 "+y+"h12",bone);
 }
 function sphere(){
   dot(lo,0,0,22);dot(grad(-10,-15,10,18,h,m,lo),0,0,20);
   dot(snow,-9,-11,5,3);dot(h,-14,-5,2);
   if(k===0)wire("M-18 4L-5 -12L11 -9L17 7L0 17L-18 4L-1 0L11 -9");
   if(k===3)skull(1,2,12);
   if(k===4)turn(0,0,0,()=>{c.scale(1+w*.1,1+w*.1);plate("M0 12Q-21 -4 -8 -8Q-4 -10 0 -5Q9 -14 12 -5Q14 0 0 12Z",h)});
   if(k===2||k===5){
     band(gold,3,"M-13 17Q0 12 13 17M-9 -19H9");
     for(let n=0;n<10;n++)dot(sun,Math.sin(n*4+t)*11,Math.cos(n*7+t)*12,1.7);
     if(k===5)fill(gold,"M-9 8Q-13 1 -3 -5L-4 0L5 -15Q4 -6 10 0Q11 13 -9 8");
   }
 }
 function music(){
   if(k===1){c.rotate(.6);c.scale(.87,.87);rod(-34);for(let y=-22;y<9;y+=6)dot(ink,0,y,1.7);return}
   if(k===2){
     plate("M-19 -9H19L15 16Q0 23 -15 16Z",wood);dot(bone,0,-9,20,8);
     for(let x=-14;x<=14;x+=7)fill(snow,"M"+x+" -2l3 12l3 -12Z");
     band(gold,3,"M-17 14H17");return;
   }
   if(k===5){
     plate("M-22 -12Q-17 32 26 1L14 -20Q8 10 -22 -12Z");
     band(gold,4,"M13 -22L28 3");for(let x=-4;x<13;x+=7)fill(bone,"M"+x+" 10l3 9l3 -10Z");return;
   }
   if(k===4||!d.seasonal&&epic){
     band(gold,4,"M-21 -16H21");
     for(let x=-16;x<=16;x+=8)turn(x,Math.abs(x)*.7+w,0,()=>{
       band(m,4,"M0 1V-25");plate("M-6 8L-3 -5H3L6 8Z");if(epic)eye(0,-15,4,m);else dot(h,0,9,2);
     });
     return;
   }
   band(wood,6,"M0 -31V7");for(let y=-28;y<-18;y+=6)band(gold,3,"M-6 "+y+"H6");
   dot(steel,0,10,16,18);dot(ink,0,8,6);
   for(let x=-3;x<=3;x+=3)wire("M"+x+" -23V17",d.seasonal?"#d3abff":bone);
   band(brass,3,"M-7 17H7");
   if(epic){fill(ink,"M-13 6L-4 10L-11 12ZM13 6L4 10L11 12ZM-9 15L0 19L10 14L5 22H-5Z");
     for(const x of [-19,19]){band(bone,5,"M"+x+" -12v12");dot("#ec68ff",x,-16+w,3,5)}}
 }
 function flexible(){
   wrap(12,20,wood);
   const whip=d.family==="Whip",chain=whip?"M0 12C-54 -29 25 -29 20 2Q14 25 -6 -3":"M0 12Q-25 -1 -8 -15L9 -15";
   band(m,k===3?6:4,chain);
   c.setLineDash([3,4]);line(h,3,chain);c.setLineDash([]);
   if(whip){
     if(k===2||k===4)for(let x=-12;x<15;x+=7)fill(h,"M"+x+" -12l5 -8l1 10Z");
     if(k===4)band(leaf,3,"M1 11Q-18 -36 19 -10T11 19");
     if(epic)skull(-5,-4,6);else gem(-6,-4,3,h);
   }else turn(6,-10,0,()=>{
     if(k!==2)spikes(8,0,11);dot(grad(-7,-9,7,8,h,m,lo),0,0,12);dot(h,-4,-5,4);
     if(k===3)line(lo,2,"M-11 -3Q-3 6 7 -9M-8 9Q8 7 11 -3");
     if(k===5)line(gold,3,"M-6 -9L2 -3L-2 4L7 7");
     if(epic){dot(ink,0,0,10);eye(0,0,5,m);for(let x=-6;x<7;x+=6)line(gold,1.6,"M"+x+" -9v18")}
     if(k===2)skull(0,0,10);
   });
 }
 function ring(){
   radial(0,0,12,()=>{
     plate(k===0?"M-5 -14L-6 -22H6L5 -14Z":"M-5 -14L-4 -21L8 -28L5 -18L5 -14Z",grad(0,-25,0,-13,h,m,lo));
     if(k!==0)dot(gold,0,-17,1.5);
     if(k===2)wire("M0 -15L4 -22",leaf);
     if(k===3)dot(bone,0,-21,3);
     if(k===4)spike(0,-19);
   },rare?t*.35:0);
   if(epic||k===5){radial(0,0,8,()=>gem(0,-11,2,h),-t);dot(epic?ink:sun,0,0,8);glint(0,0,h,3+w)}
 }
 if(["Dual Daggers","Fist Weapons"].includes(d.family)){
   for(const a of [-1,1])if(!part||a===part)twin(a);
 }else{
   const flat=["Orb","Chakrams","Grimoire","Instrument"].includes(d.family);
   turn(32,32,flat?(d.family==="Orb"?0:.18):Math.PI/4,()=>{
     if(["Battleaxe","Halberd","Warhammer","Bow","Crossbow","Greatsword","Staff","Whip"].includes(d.family))c.scale(.9,.9);
     if(id==="evergreen"||id==="iron-cudgel"){
       rod(-22);dot(steel,0,-17,11,15);
       for(let y=-24;y<-8;y+=5)wire("M-9 "+y+"l9 5l9 -5",d.seasonal?bone:h);
       if(d.seasonal){flower(8,-9,5,"#e13149");flower(-9,-9,5,leaf);dot(snow,0,-3,3)}
       return;
     }
     const paint={Sword:blade,Katana:blade,Greatsword:blade,Staff:magic,Wand:magic,
       Bow:bow,Crossbow:bow,Grimoire:book,Orb:sphere,Instrument:music,Chakrams:ring,
       Whip:flexible,"Flail / Mace":flexible};
     (paint[d.family]||pole)();
   });
 }
 if(rare)for(let j=0;j<(epic?7:3);j++){
   const x=9+(j*23)%48+Math.sin(t+j)*2,y=8+(j*17+48+(t*9%48)*(m==="#37b8ec"||d.group==="Spring"?1:-1))%48;
   if(j%3)dot(h,x,y,1,1.6);else glint(x,y,h,2+w);
 }
}
