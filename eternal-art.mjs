// Divine icons share the native 64-unit raster pass with the other families.
export const lights=["ffe282","fff1ad","ff6995","b982ff","67ecff","ff475f","ffda64","ffeab9","73bcff","ffbf39","7fffe2","dc8fff","c596ff","97cdff","ffe89e","ac93ff","ff785c","8af0ff","ffc460","b5ffff"];
export function eternal(n,{c,t,w,part,fill,line,band,dot,grad,turn,glint,gem,eye,ink,gold,sun,snow}){
 const light="#"+lights[n],shade=[5,16].includes(n)?"#a11d42":"#5943ad";
 const ivory=grad(-9,0,9,0,"#a97938",sun,snow,"#a5dcff",gold);
 const voidMetal=grad(-10,0,10,0,light,shade,ink,"#332452",light);
 function shape(s,col=ivory){line(ink,3,s);fill(col,s)}
 function ring(x,y,r,b,a,col=light){
   turn(x,y,a,()=>{c.beginPath();c.ellipse(0,0,r,b,0,0,7);c.strokeStyle=col;c.lineWidth=2;c.stroke()});
 }
 function rays(x,y,count,a,fn){
   for(let j=0;j<count;j++)turn(x,y,a+j*2*Math.PI/count,()=>fn(j));
 }
 function star(x,y,r){
   dot(shade,x,y,r+2);dot(light,x,y,r);glint(x,y,snow,r+3+w);
 }
 function hilt(y){
   band(ink,5,"M0 33V"+y);line(gold,2,"M-1 29V"+y);
   for(let j=15;j<31;j+=5)line(sun,2,"M-3 "+j+"l6 2");
   gem(0,33,3,light);
 }
 function wing(x,y,a,col){
   turn(x,y,a,()=>shape("M0 0Q-6 -10 17 -17L14 -11L19 -12L12 -5H16Q10 2 0 0Z",col));
 }
 function eclipse(x,y){
   dot(gold,x,y,12+w);dot(ink,x+1,y-1,11);ring(x,y,16,4,-.4,sun);glint(x+9,y+4,snow);
 }
 function hand(a){
   turn(part?32:32+13*a,part?32:32+a*6,.32,()=>{
     c.scale(a*(part?1:.74),part?1:.74);
     shape("M-13 16L-17 -2L-11 -8L12 -9L17 0L12 17Z",voidMetal);
     for(let j=-1;j<3;j++){
       const x=j*7-4,y=-14+Math.abs(j)*2;
       band(shade,5,"M"+x+" -2V"+y);
       dot(light,x,y,2.5);line(gold,2,"M"+(x-3)+" -6h6");
     }
     band(gold,4,"M-12 13H12");ring(0,3,18,6,.3+w*.3);star(0,3,4);
   });
 }
 if(n===13){for(const a of [-1,1])if(!part||part===a)hand(a)}
 else turn(32,32,[11,14,19].includes(n)?0:Math.PI/4,()=>{
   switch(n){
   case 1:
     hilt(11);shape("M0 -37L6 -18L0 10L-6 -18Z");
     for(const a of [-1,1])turn(a*(9+w*2),0,0,()=>{
       c.scale(a,1);shape("M-1 -27L5 -16L3 -6L-2 -10Z");shape("M-1 -5L5 -3L2 7L-4 9Z");
       wing(0,10,.25,ivory);
     });
     band(gold,4,"M-16 7L0 12L16 7");star(0,10,4);break;
   case 3:
     hilt(-22);shape("M9 -23Q-20 -34 -33 6Q-11 -17 7 -13Z",voidMetal);
     line(light,2,"M-33 6Q-12 -17 7 -13");
     for(let x=-9;x<=6;x+=5)band(snow,2,"M"+x+" -24l-2 7l4 4");
     star(-11,-5,4+w);break;
   case 4:
     hilt(-8);star(0,-17,8);
     for(let j=0;j<3;j++)ring(0,-17,18,7,t*.6+j*1.1,j?light:gold);
     rays(0,-17,5,-t*.4,()=>dot(snow,0,-15,1.8));break;
   case 5:
     hilt(-26);
     for(const a of [-1,1])turn(a*(6+w*2),-10,0,()=>{
       c.scale(a,1);shape("M0 -9L7 -14L8 -9L13 -11L17 6L9 15L8 7L0 4Z",voidMetal);
       line(light,2,"M3 -6L12 -2L8 1L14 5");
     });
     gem(0,-11,7,"#ff2442",sun);break;
   case 6:
     hilt(-21);band(gold,4,"M-18 -12H18");
     for(const a of [-1,1]){
       wing(a*4,-10,a<0?-1.58:0,ivory);
       const x=a*16;line(sun,1.6,"M"+x+" -13l-6 13h12Z");
       dot(gold,x,0,7,3);
     }
     dot(snow,0,-18,6);band(gold,2,"M-6 -19H6");ring(0,-26,8,2,w*.2);gem(0,-8,5,light);break;
   case 7:
     hilt(-19);for(const a of [-1,1])for(let j=0;j<3;j++)turn(0,-10+j*6,0,()=>{
       c.scale(a,1);wing(0,0,j*.34+w*.12,ivory);
     });
     shape("M0 -37L6 -12L0 -4L-6 -12Z");gem(0,-6,4,"#56dfff");break;
   case 8:
     line(snow,1.7,"M-15 -25V25");band(shade,6,"M-15 -25Q8 -20 0 0Q8 20 -15 25");
     for(const a of [-1,1])for(let j=1;j<=5;j++)glint(1-j*j*.62,a*j*5,light,1.8+w);
     band(sun,2,"M-19 0H19");shape("M26 0L14 -6V6Z");gem(0,0,4,light);break;
   case 9:
     hilt(-29);shape("M-22 -13L-13 -22L0 -13L13 -22L22 -13L9 -12L0 1L-9 -12Z",voidMetal);
     line(gold,2,"M-22 -13L0 9L22 -13");ring(0,-11,13,6,t,gold);ring(0,-11,10,10,0);star(0,-11,4);break;
   case 10:
     hilt(-9);rays(0,-15,5,t*.55,()=>gem(0,-14,3,shade,light));
     ring(0,-15,13,13,0);star(0,-15,6+w);ring(0,-15,19,5,-t*.7,"#fa9bff");break;
   case 11:
     for(const a of [-1,1])turn(0,0,0,()=>{
       c.scale(a,1);shape("M0 -15L20 -21L25 15L0 22Z",ivory);
       shape("M0 -12L18 -16L21 11L0 18Z",voidMetal);
       for(let j=0;j<5;j++)dot(snow,5+j*3,9-(j*7+t*5)%19,1.2);
     });
     eclipse(0,0);gem(0,19,4,shade);break;
   case 14:
     band(gold,6,"M0 23Q-25 19 -21 -18L22 -23Q20 17 0 23");
     for(let j=-2;j<=2;j++){
       const x=j*6;line(snow,2.1,"M"+x+" -19V15");glint(x,13-(j*8+40+t*8)%30,light,2);
     }
     wing(-16,4,-1.5,ivory);wing(14,4,0,ivory);gem(0,19,6,shade);break;
   case 15:
     hilt(12);for(let j=-1;j<=1;j++)turn(0,10,j*(.2+.12*w),()=>{
       c.globalAlpha=j?.6:1;shape("M-3 0Q-4 -30 10 -45Q2 -29 3 0Z",j?voidMetal:ivory);line(j?light:snow,1.6,"M-2 0Q-3 -27 10 -45");
     });
     band(gold,4,"M-11 11H11");ring(0,11,9,4,t);break;
   case 16:
     hilt(-20);shape("M0 -35L8 -15L0 -8L-7 -15Z",voidMetal);
     shape("M0 -15L-19 -20L-24 -7L-17 -9L-18 6L-11 0L-10 12L0 1Z","#872844");
     wing(3,-13,.1,voidMetal);line(light,2,"M1 -9L0 -32M-16 -14L-18 1");eye(-9,-8,5,light);break;
   case 17:case 18:{
     hilt(12);const path=n===17?"M0 12C-34 0 -23 -28 0 -17S20 9 12 6":"M0 12Q-27 1 -8 -14L4 -14";
     band(ink,5,path);c.setLineDash([4,2]);line(n===17?gold:snow,4,path);c.setLineDash([]);
     if(n===18)eclipse(4,-13);
     else for(const a of [-1,1]){const x=13*a,y=a*11-4;dot(ink,x,y,8);ring(x,y,11,5,t*a);star(x,y,3)}
     break;
   }
   case 19:
     for(const a of [0,1])turn(0,0,t*.52+a*Math.PI,()=>{
       const p="M-19 0Q-19 -25 6 -19Q18 -15 19 0";
       band(a?ink:snow,8,p);c.setLineDash([2,4]);line(a?light:gold,2,p);c.setLineDash([]);
       line(a?light:gold,1.6,p);eye(19,1,5,a?light:gold);
     });
     ring(0,0,12,12,0,gold);glint(0,0,light,5+w);
   }
 });
 if(!part)for(let j=0;j<6;j++)glint(7+j*10,57-(j*23+t*8)%50,light,1.5+w*.7);
}
