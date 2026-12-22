import {routeKnown,cleared} from "./chapter.mjs";

// Draw in logical pixels so the atlas stays sharp on narrow screens.
export function illustrate(el,g,id){
 const c=el.getContext("2d"),r=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.floor(x),Math.floor(y),w,h)};
 let seed=74;
 const rand=n=>(seed=seed*16807%2147483647)%n;
 const ink="#211d39",snow="#ffecc0",gold="#ffc260";
 function peak(x,y,h,a,b){
   for(let i=0;i<h;i++){
     r(x-i,y+i,i+1,1,i<h/4?snow:a);r(x+1,y+i,i,1,i<h/5?"#d2bce2":b);
   }
 }
 function tree(x,y){
   r(x-1,y,2,4,ink);
   for(let j=0;j<3;j++)peak(x,y-10+j*3,j+3,"#368475","#1c494f");
 }
 function tower(x,y){
   r(x-6,y,12,27,ink);r(x-5,y,7,26,"#aca1be");r(x+2,y,3,26,"#675879");
   peak(x,y-8,9,"#96516a","#5a3756");r(x-2,y+6,3,6,ink);r(x-1,y+7,1,4,gold);
   r(x,y-14,1,7,ink);r(x+1,y-14,6,3,"#e75849");
 }
 if(id===3){
   r(0,0,192,112,"#224a63");
   for(let i=0;i<300;i++)r(rand(192),rand(112),3,1,"#396c7b");
   for(let y=0;y<112;y++){
     const edge=14+Math.floor(9*Math.sin(y/12))+rand(4);
     r(edge,y,174-edge*2,1,"#ecbd79");r(edge+4,y,166-edge*2,1,"#b9a753");
   }
   for(let i=0;i<45;i++)tree(26+rand(42),38+rand(52));
   for(let i=0;i<10;i++)peak(109+rand(36),22+rand(20),16,"#968593","#644f68");
   for(let i=0;i<6;i++){
     const x=36+i*23,y=78+(i%2)*13;
     if(i>cleared(g)){r(x-7,y-6,14,12,'#78758e');continue}
     r(x-5,y-4,11,9,ink);r(x-4,y-3,9,7,i<cleared(g)?gold:"#6a564c");
     c.fillStyle=ink;c.font="8px monospace";c.fillText(i+1,x-2,y+3);
   }
   for(const [x,y] of [[91,68],[100,68],[96,74]]){r(x-4,y,9,7,snow);peak(x,y-6,7,"#bc5353","#763e58")}
   tower(96,13);
   for(const [i,x,y] of [[0,42,48],[1,135,36],[2,96,18]]){
     for(let k=0;k<16;k++)r(96+(x-96)*k/16,60+(y-60)*k/16,2,2,"#764837");
     if(!routeKnown(g,i)){
       for(let j=0;j<95;j++)r(x+rand(51)-31,y+rand(42)-26,14,11,["#635f79","#75738b","#827b8f"][rand(3)]);
     }else{r(x-4,y-5,9,10,ink);r(x-2,y-3,5,6,gold)}
   }
   return;
 }
 const sky=["#dd8659","#799fc8","#99618e","#ed9665","#f7a268"][id];
 r(0,0,192,88,sky);
 for(let j=0;j<11;j++){const d=Math.round(Math.sqrt(121-j*j));r(129-d,21-j,d*2,2,snow);r(129-d,21+j,d*2,1,snow)}
 for(let j=0;j<17;j++)r(rand(192),rand(34),rand(25),2,"#ffe6c56b");
 for(let j=0;j<5;j++)r(0,32+j*3,192,3,["#ffbd7366","#ffbc7388","#ffcc8988","#ffde9699","#ffe69199"][j]);
 for(let i=0;i<8;i++)peak(i*30,15+rand(19),46,"#72617c","#504465");
 for(let j=0;j<3;j++)tower(78+j*18,26-Math.abs(j-1)*-7);
 r(0,52,192,36,id===1?"#acc6d8":"#426850");
 for(let j=0;j<36;j++)r(88-j,52+j,16+j*2,1,id===1?"#e6e3ed":"#cd895e");
 for(let j=0;j<90;j++){
   const y=rand(34);r(88-y+rand(14+2*y),52+y,rand(4)+1,1,"#ffeda84f");
 }
 for(let j=0;j<85;j++)tree((j%2?133:0)+rand(60),51+rand(38));
 if(id===1)for(let j=0;j<36;j++){
   const x=55+rand(80),y=48+rand(20);
   r(x,y,14,10,ink);r(x+1,y,11,8,"#756f8e");r(x+1,y,12,2,snow);
 }
 if(id===0){
   for(let x=51;x<143;x+=11){r(x,45+rand(6),6,23,ink);r(x+1,49,3,18,"#ac6440")}
   for(const y of [52,61]){r(47,y,99,5,ink);r(48,y,97,2,"#de9558")}
 }
 if(id===2){
   for(let j=0;j<7;j++)r(74+j*7,39,4,29,ink);
   for(const x of [67,124])tower(x,41);
   r(75,51,48,4,ink);r(91,47,11,12,gold);r(93,49,7,8,"#b83242");
 }
 if(id===4)for(let x=43;x<160;x+=25){r(x,50,18,14,ink);r(x+1,50,16,13,snow);
   r(x+13,40,3,10,ink);peak(x+8,39,13,"#bb5451","#76314a");r(x-3,51,23,2,ink);
   r(x+6,54,5,10,ink);r(x+7,55,3,9,"#93533e");r(x+2,55,3,4,ink);r(x+13,55,3,4,ink);
   r(x+2,56,2,2,gold);r(x+13,56,2,2,gold);r(x+1,61,16,1,"#874022")}
}

export function restore(r,lamp,tree,built,season){
 const has=i=>built.includes(i),wood="#6c3932",trim="#f0b769",rock="#534960",light="#ddd2c6";
 if(has(0)){
   r(-160,225,320,18,"#35688b");
   for(const x of [-76,-18])for(let j=0;j<10;j++){
     r(x,219+j*3,36,3,wood);r(x,219+j*3,35,2,trim);
   }
 }
 if(has(1))for(const x of [-18,18])for(let j=0;j<15;j++)r(x+j*Math.sign(x),-10-j*(14-j)/3,2,3,"#b4fffd");
 if(has(2))for(const x of [-34,34])for(const y of [-260,-35,190])lamp(x,y);
 if(has(3))for(const x of [-96,96])for(const y of [-192,-64,64,192]){r(x-7,y-62,14,9,wood);r(x-5,y-61,10,6,trim);r(x-1,y-63,2,10,wood)}
 if(has(4))for(const x of [-133,133])for(const y of [-277,109,259]){tree(x,y);for(const dx of [-6,3,8])r(x+dx,y-16+dx,4,4,"#fa6041")}
 if(has(5))for(const x of [-87,54]){
   r(x,86,33,23,wood);r(x+3,90,27,12,rock);
   for(let j=0;j<7;j++){r(x-1+j*5,81,5,11,j%2?light:"#c54945");r(x+3+j*4,99,3,3,j%2?trim:"#80bc55")}
 }
 if(has(6)){r(-79,-278,26,11,rock);r(-72,-302,12,24,light);r(-70,-311,8,9,trim);r(-77,-294,22,3,trim)}
 if(has(7))for(const x of [-151,144])for(let j=-360;j<260;j+=10){r(x,j,9,9,rock);r(x,j,8,2,light)}
 if(has(8))for(const x of [-74,46])for(const y of [13,18]){r(x,y,28,5,wood);r(x+1,y,26,2,trim)}
 if(has(9))for(let i=-10;i<=10;i++){const y=129-i*i/9;r(i*6,y,6,1,wood);r(i*6,y,4,6,i%2?trim:["#cdfaff","#ff89bd","#89e982","#ff783a"][season])}
 if(has(10)){
   r(63,-327,32,63,rock);r(65,-325,23,59,"#a87362");
   for(let j=0;j<20;j++)r(79-j,-347+j,j*2,1,"#43568b");
   r(69,-321,20,20,trim);r(71,-319,16,16,light);r(78,-317,2,7,rock);r(78,-311,6,2,rock);
 }
}
