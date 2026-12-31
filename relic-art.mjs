export const relicColors=["8cff53","cc9aff","ceff22","68efff","ff541d","ffd65a"];
export function relicArt(d,{c,t,w,part,fill,line,band,dot,grad,turn,glint,gem,eye,ink,gold,sun,bone,snow}){
 const h="#"+relicColors[d.world],m=["#288849","#7946c6","#208361","#276ed2","#bd1a36","#6948bb"][d.world];
 const steel=grad(-11,0,11,0,ink,m,h,m,ink),metal=grad(-12,0,12,0,"#884023",gold,sun,gold,"#743021");
 function plate(s,k=steel){line(ink,3,s);fill(k,s)}
 function wheel(n,x,y,a,f){for(let j=0;j<n;j++)turn(x,y,a+j*6.283/n,()=>f(j))}
 function crown(x,y){
   turn(x,y,-.16,()=>{plate("M-10 -9L-4 -4L0 -12L4 -4L10 -9L7 1H-7Z",metal);gem(0,-3,2,m)});
 }
 function skull(x,y,r){
   dot(ink,x,y,r+1);dot(bone,x,y,r);
   for(const a of [-1,1]){dot(ink,x+a*r*.43,y,r*.34);dot(h,x+a*r*.43,y,r*.18)}
   line(ink,1.6,"M"+(x-3)+" "+(y+3)+"h6");
   for(let j=-1;j<=1;j++)dot(snow,x+j*3,y+r+w,1.2,2);
 }
 function spine(top,col=ink){
   band(col,6,"M0 34V"+top);
   for(let y=top;y<32;y+=5)line(y>12?gold:h,1.7,"M-3 "+y+"l6 2");
   gem(0,32,3,m);
 }
 function links(s){band(ink,4,s);c.setLineDash([3,2]);line(h,3,s);c.setLineDash([])}
 function fang(x,y,a){turn(x,y,a,()=>plate("M-3 0Q-6 -12 5 -21Q-1 -8 4 0Z",bone))}
 function pair(knife,dragon){
   for(const a of [-1,1]){
     if(part&&part!==a)continue;
     turn(part?32:32+a*13,part?32:32+a*6,knife?.6:.32,()=>{
       c.scale(a*(part?1:.74),part?1:.74);
       if(knife){
         spine(5,m);plate("M-5 9Q-14 -15 11 -32Q0 -11 7 9Z",bone);
         line(h,3,"M0 9Q-8 -8 6 -23");band(m,5,"M-12 3L0 10L10 5");eye(0,8,5,h);
         dot(h,-8,13+(t*12+a*6+6)%12,1.7,3);
       }else{
         plate("M-11 17L-17 -6L-10 -15H10L16 -3L11 17Z",steel);
         if(dragon)plate("M7 4L23 -5L20 5L14 6L20 10L10 14Z",metal);
         for(let j=-1;j<=1;j++)turn(j*9,-8,j*.15,()=>{
           if(dragon)plate("M-4 0L1 "+(-15+4*w)+"L4 0Z",steel);
           else{band(a===1?gold:bone,6,"M0 0V-9");dot(h,w,-12-(t*8+j*6+8)%10,2,3)}
           gem(0,0,4,gold);
         });
         band(gold,4,"M-11 12H11");gem(0,5,5,m,h);
       }
     });
   }
 }
 function head(){
   switch(d.id){
   case "briarheart":
     spine(-16,"#754137");plate("M-15 -23H13L15 -12L9 -10L13 -6L0 3L-14 -6Z",metal);
     plate("M-11 -20H10L8 -8L0 0L-10 -9Z");crown(0,-21);gem(0,-12,6+w,h);
     band(m,2,"M-16 -16Q-24 0 1 4T0 19");dot(h,-13,6+w,3,1.5);break;
   case "kings-ransom":case "siege-of-the-damned":
     spine(-27,"#88362d");
     plate("M-23 -13L-14 -22L0 -14L14 -22L23 -13L12 -15L0 -7L-12 -15Z",d.world?steel:metal);
     line(sun,1.6,"M-22 -14L0 8L22 -14");
     if(d.world){skull(0,-12,9);links("M-18 -13Q-11 10 1 5Q16 6 16 -16");fang(6,-15,.4);fang(-6,-15,-.5)}
     else{
       crown(0,2);gem(0,-14,6,"#fb3961");
       for(const a of [-1,1]){wheel(7,a*12,-15,t*a,()=>line(gold,3,"M0 0V-8"));dot(sun,a*12,-15,4);dot(ink,a*12,-15,2)}
     }break;
   case "scepter-of-stolen-wishes":
     spine(-10,"#78432a");band(gold,4,"M0 5L-7 -5L0 -14L10 -11");
     dot(m,0,-15,10);dot(h,w*2,-16,6);dot(ink,-2+w*2,-17,1.5);dot(ink,3+w*2,-17,1.5);
     crown(0,-23);for(const x of [-11,12]){line(sun,2,"M"+x+" -11v17h4");gem(x,0,3,x<0?"#fd5152":h)}break;
   case "dirge":
     spine(-25,bone);plate("M8 -23Q-24 -36 -35 6Q-16 -17 7 -13Z",grad(-32,0,4,0,h,m,ink));
     fill(ink,"M0 -17Q-17 -8 -12 17L-7 9L-9 22L2 -10");skull(w,-20,8);
     for(let j=-1;j<=1;j++)dot(m,j*4,-29+w*j*3,2,5);break;
   case "oath-of-the-entombed":
     spine(-20,bone);plate("M0 -38L8 -16L0 -6L-8 -16Z",grad(-7,0,7,0,m,snow,"#697ba1"));
     links("M-6 -12Q-19 13 0 8");crown(0,-8);
     gem(0,-24+Math.floor(t*4%3)*5,2,m);break;
   case "winterstar":
     spine(6,m);links("M0 8Q-27 -15 2 -15");
     wheel(8,5,-15,t,()=>plate("M-4 -5L0 -18L4 -5Z",steel));gem(5,-15,7,h);break;
   case "mountains-end":
     spine(-22);plate("M-18 -26Q0 -15 16 -26L21 -8L12 2L10 -10H-9L-12 2L-20 -7Z");
     line(snow,3,"M-18 -24L-19 -8L-12 0");line(ink,4,"M16 -23L19 -9L12 -1");
     if(w>-.5)line(h,2,"M-18 -14L-10 -11L-14 -6");gem(0,-15,7,m);
     for(let j=-2;j<=2;j++)dot(bone,j*2,-4,2,4-j%2);break;
   case "the-winter-king":
     spine(-7);fang(-6,-7,-.42);fang(6,-7,.42);
     turn(0,w,0,()=>{plate("M-12 -14L-4 -29L0 -22L5 -30L12 -14L0 -9Z");line(snow,2,"M-7 -23L-4 -29L0 -22L5 -30L8 -23");if(w>.35)line(h,2,"M-10 -31L1 -24H-4L9 -14")});break;
   case "blood-of-the-general":
     band(ink,6,"M-11 18Q-17 -12 3 -32");skull(-11,8,5);spine(9);
     plate("M-4 10Q-4 -17 12 -35Q3 -14 3 10Z",ink);
     line(h,3,"M-4 9Q-4 -17 12 -35");crown(0,10);
     for(let j=0;j<4;j++)dot(m,6+j*2,7-(j*8+t*12)%30,1.6,3);break;
   case "infernal-dominion":
     spine(-19,bone);plate("M0 -37L9 -16L0 -8L-8 -17Z");
     plate("M0 -15Q-12 -20 -23 -12L-24 5L-18 0L-14 "+(10+w*3)+"L-8 1L-5 5L0 0Z",m);
     skull(-12,-8,5);line(gold,2,"M-21 -1L-15 4L-10 -1L-7 4");break;
   case "dawnsplitter":
     spine(10);plate("M-6 11Q-10 -18 7 -36Q3 -12 7 9Z",grad(-6,0,6,0,snow,m,"#28285c",gold));
     band(gold,4,"M-15 2L0 11L15 1");gem(0,8,6,sun);
     band(gold,3,"M0 4Q-23 -5 0 -10T5 -22");eye(6,-21+w,4,h);glint(14,-22+w,h,3+w);break;
   case "the-elders-eye":
     spine(-10,"#b9742b");wheel(6,0,-17,.22,()=>plate("M-4 -7L-7 -17L0 -11L4 -7Z",metal));
     eye(0,-17,10,m);gem(0,14-t*9%20,3,h);break;
   }
 }
 if(d.family==="Fist Weapons"||d.family==="Dual Daggers")pair(d.world===2,d.world===5);
 else turn(32,32,0,()=>{
   switch(d.id){
   case "the-hollow-choir":
     band(bone,5,"M-14 22Q-34 -9 -13 -21L21 -10L10 19Z");
     for(let j=-2;j<=2;j++){const x=j*6;skull(x,-16+j*2,4);line(h,1.6,"M"+x+" "+(-12+j*2)+"V18")}
     for(const a of [-1,1])turn(a*(13+w*4),a*7,0,()=>{dot(m,0,0,5);for(let x=-3;x<=3;x+=3)line(h,2,"M"+x+" 0v-8")});break;
   case "the-book-of-forgotten-names":
     plate("M-22 -20L0 -16L22 -20V20L0 24L-22 20Z",bone);
     for(const a of [-1,1]){
       for(let j=-3;j<=3;j++)line(j===Math.floor(t*5%7)-3?m:"#926984",2,"M"+(a*6)+" "+j*4+"h"+a*(10+j%3));
     }
     links("M-23 -18L20 21M-22 18L23 -18");skull(0,0,10);break;
   case "the-seventh-head":
     band(m,9,"M-18 23Q-38 -20 0 -20T14 14Q0 20 0 3");links("M-18 23Q-38 -20 0 -20T14 14Q0 20 0 3");
     eye(0,0,8,h);for(const x of [-6,6])fill(bone,"M"+x+" -5l-2 -8l5 8Z");
     line("#ff4263",2,"M0 -6v"+(-7+w*4));break;
   case "vythrassas-spite":
     line(h,2,"M-17 -26L-17 26");band(bone,6,"M-17 -26Q13 -22 10 0Q13 22 -17 26");
     for(const a of [-1,1])for(let j=0;j<4;j++)fill(snow,"M"+(-13+j*5)+" "+(a*(23-j*2))+"l3 "+(-a*9)+"l3 "+a*8+"Z");
     eye(10,0,8+w,h);for(let j=0;j<3;j++)dot(h,20+j*3,5-(t*9+j*5)%22,1.6);break;
   case "rings-of-the-aurora":
     for(const a of [-1,1])wheel(12,a*6,a*5,a*t, j=>{
       plate("M-5 -13L-4 -18L4 -21L5 -13Z",[h,"#98ffc7","#af85fe"][j%3]);
       if(j%3===1)gem(0,-23,2,snow);
     });break;
   default:c.rotate(Math.PI/4);c.scale(.88,.88);head();
   }
 });
 if(!part)for(let j=0;j<6;j++){
   const y=8+(j*19+t*10)%48;
   dot(j%2?h:snow,8+(j*23)%48+2*w,d.world===3?y:64-y,1,1.5);
 }
}
