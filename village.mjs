import {archiveFront} from "./archive-art.mjs";
import {restore} from "./atlas.mjs";
import {hues,patterns} from "./workshop.mjs";
// Native pixel terrain, generated once per location from a fixed seed.
export function scenery(places,room,workshop,heads=[],home,built=[],season=0) {
  const decor=kind=>hues[Math.floor(workshop?.placed?.[kind]/patterns.length)];
  const layer=document.createElement("canvas");
  layer.width=layer.height=1024;
  const c=layer.getContext("2d");
  c.translate(512,512);
  let seed=137;
  const rnd=n=>Math.floor((seed=seed*16807%2147483647)/2147483647*n);
  const ink="#251b32",wood="#703b32",trim="#bc7041",light="#ffd888";
  function r(x,y,w,h,k){c.fillStyle=k;c.fillRect(x,y,w,h)}
  function oval(x,y,w,h,k){
    for(let i=-h;i<=h;i++){
      const a=Math.round(w*Math.sqrt(1-i*i/(h+.4)**2));
      r(x-a,y+i,a*2+1,1,k);
    }
  }
  function tree(x,y){
    oval(x,y,16,5,"#254238");
    r(x-4,y-20,8,20,ink);r(x-2,y-15,4,14,wood);
    for(const [a,b] of [[-8,-20],[8,-21],[0,-32]]){
      oval(x+a,y+b,13,12,"#183539");
      oval(x+a,y+b-3,12,11,"#316344");
      for(let i=0;i<19;i++) r(x+a-9+rnd(16),y+b-11+rnd(10),4,3,i%3?"#589044":"#8cb547");
    }
  }
  function lamp(x,y){
    r(x-2,y-24,4,24,ink);r(x,y-18,1,18,trim);
    r(x-5,y-30,11,13,ink);r(x-3,y-28,7,9,"#eb832a");r(x-2,y-27,4,6,"#fff8a0");
    r(x-6,y-31,13,2,wood);r(x-3,y-34,7,3,ink);
  }
  function windowAt(x,y){
    r(x-8,y-12,16,22,ink);r(x-6,y-10,12,17,"#ed8b37");
    r(x-5,y-9,10,10,light);r(x-1,y-10,2,18,wood);r(x-6,y-3,12,2,wood);
    r(x-10,y+8,20,3,trim);
  }
  const roofs=["#bb4934","#7352ad","#356fb4","#249282","#964038","#505086","#743548","#996139"];
  function house(x,y,i){
    c.save();c.translate(x,y);
    if(i===4&&home)roofs[i]=["#964038","#3c548b","#326f54","#aa4765"][home.style[5]];
    oval(0,-2,55,9,"#384735");
    r(-48,-56,96,56,ink);r(-45,-53,90,48,"#efbd78");
    for(let j=-44;j<=44;j+=22){r(j-2,-52,5,48,wood);r(j,-50,1,46,trim)}
    for(let j=-44;j<44;j+=11)r(j,-7,10,5,j%2?"#938492":"#65556b");
    for(const j of [-31,31])windowAt(j,-23);
    r(-12,-29,24,29,ink);r(-9,-32,18,6,ink);
    for(let j=-9;j<10;j+=5)r(j,-26,4,25,wood);
    r(-9,-23,19,2,trim);r(-8,-21,16,6,ink);for(let a=-7;a<8;a+=4)r(a,-20,3,4,light);r(5,-13,3,3,light);r(-14,0,28,3,"#d8a573");
    r(23,-94,14,41,ink);r(25,-90,10,32,wood);r(21,-96,18,5,trim);
    for(let j=0;j<9;j++){
      const w=29+j*3;
      r(-w-2,-90+j*5,w*2+4,9,ink);
      r(-w,-89+j*5,w*2,5,roofs[i]);
      for(let k=-w;k<w-5;k+=7){
        r(k,-89+j*5,1,5,"#20093355");r(k+1,-89+j*5,5,1,"#fffca844");
      }
    }
    r(-55,-43,110,3,trim);
    for(const j of [-43,24]){r(j,-12,19,4,wood);for(let k=0;k<5;k++){r(j+k*4,-15,4,4,"#467347");r(j+k*4,-16,3,2,k%2?light:"#ff8762")}}
    for(let j=0;j<23;j++){
      r(-j,-73+j,2*j+1,4,ink);
      if(j>4)r(4-j,-71+j,2*j-7,2,wood);
    }
    windowAt(0,-48);
    if(i===2||i===5)for(const j of [-43,37]){r(j,-40,7,24,roofs[i]);r(j+2,-38,3,13,light)}
    if(i===4&&home){
      const palette=[wood,"#44517e","#32755e","#982d5b"];
      r(-8,-15,16,14,palette[home.style[6]]);r(5,-13,3,3,light);
      for(let j=0;j<workshop.tier-1;j++)r(-15+j*9,-81,6,7,light);
      if(workshop.tier>=3)for(const x of [-39,28]){r(x,-67,12,16,ink);r(x+2,-65,8,12,light)}
      if(workshop.tier>=4)r(-48,-42,96,4,light);
      if(workshop.tier>=5){r(-1,-108,2,22,ink);r(1,-107,15,9,light)}
    }
    if(i===4&&workshop?.tier>1){
      r(-51,-42,102,3,light);
      for(const x of [-30,30])r(x,-13,9,3,"#e57462");
    }
    if(i===4&&decor("banner")){
      r(-44,-39,9,28,decor("banner"));r(-41,-33,3,10,light);
    }
    if(i===4&&!(workshop?.tier>1))for(let j=0;j<6;j++)r(-45+j*6,-35+j*4,8,2,wood);
    c.restore();
  }
  if(room){
    const i=room.id;
    if(room.host!=null)roofs[i]=["#34518a","#c57949","#41785b","#8c4968"][room.host%4];
    r(-512,-512,1024,1024,"#121324");
    for(let j=-132;j<=100;j+=8)for(let k=-108;k<108;k+=24){
      r(k,j,23,7,["#884b39","#9b593d","#ab6945"][rnd(3)]);
      r(k+3,j+1,12,1,"#eca76655");
    }
    r(-108,-132,216,76,wood);
    for(let j=-106;j<108;j+=18)r(j,-129,3,73,trim);
    for(const j of [-75,75]){
      windowAt(j,-99);
      for(let b=0;b<3;b++){
        r(j-24,-61+b*10,48,10,ink);
        for(let a=-21;a<21;a+=6)r(j+a,-60+b*10,5,8,[trim,light,roofs[i],"#ba5448"][rnd(4)]);
        r(j-24,-52+b*10,48,2,trim);
      }
      if(i===6){r(j-18,-80,36,38,ink);oval(j,-57,11,12,"#fb6134");oval(j,-53,6,8,light)}
    }
    // Each trade has a different counter display.
    for(const side of [-1,1]){
      const x=side*74;
      if(i===0||i===7){
        for(let j=0;j<3;j++){
          const a=x-21+15*j;
          r(a,-50,14,18,wood);r(a+2,-48,10,14,trim);
          for(let k=0;k<10;k++)r(a+2+k,-47+(i===7?9-k:k),1,2,wood);
        }
      }else if(i===1||i===3){
        for(let j=-1;j<=1;j++){
          const a=x+j*14;
          oval(a,-52,6,7,ink);oval(a,-52,5,5,j?roofs[i]:"#63ecc6");
          r(a-2,-63,5,6,light);r(a-3,-55,2,3,"#fffde9");
          if(i===3)for(const s of [-4,2])oval(a+s,-59,2,3,light);
        }
      }else if(i===2||i===5){
        r(x-16,-81,32,42,ink);r(x-14,-79,28,37,i===2?light:roofs[i]);
        if(i===2)for(let j=0;j<6;j++)r(x-10,-74+j*5,11+rnd(10),2,wood);
        else {oval(x,-64,9,9,light);r(x-2,-60,5,12,light);r(x-8,-51,17,3,light)}
      }else if(i===4){
        r(x-18,-65,36,33,wood);r(x-16,-64,32,26,roofs[i]);r(x-12,-63,24,9,"#ffeac7");
      }
    }
    r(-44,-22,88,113,roofs[i]);
    for(let j=-40;j<=40;j+=80)r(j,-22,2,113,light);
    r(-38,-50,76,25,ink);r(-36,-47,72,19,wood);r(-36,-47,72,6,trim);
    for(let j=-29;j<30;j+=13){r(j,-57,8,10,roofs[i]);r(j+2,-60,4,4,light)}
    if(i===4&&decor("chair")){
      r(-89,4,25,26,ink);r(-87,6,21,22,decor("chair"));
      r(-90,23,27,9,trim);r(-87,32,4,8,wood);r(-71,32,4,8,wood);
    }
    if(i===4&&decor("nest")){
      oval(76,24,23,13,wood);oval(76,22,20,11,decor("nest"));oval(76,22,14,7,light);
    }
    if(i===2&&!room.suite){
      for(const x of [-64,64]){
        r(x-18,45,36,19,ink);r(x-16,46,32,15,wood);r(x-16,46,32,4,trim);
        for(let j=0;j<4;j++)r(x-13+j*7,51,5,8,[light,trim,"#596fc2","#6cad75"][j]);
      }
      for(const x of [-26,26])lamp(x,-23);
    }
    if(room.suite==="guild"){
      r(-35,-92,70,30,ink);r(-33,-90,66,26,light);
      for(let j=0;j<20;j++)r(-29+j*3,-78+Math.round(6*Math.sin(j*.5)),3,3,wood);
      if(i===2)for(let j=0;j<6;j++)r(-24+j*9,-87,5,19,roofs[1]);
    }
    if(room.host!=null){
      const x=room.host%2?-69:69;
      r(x-12,24,24,19,ink);r(x-10,25,20,15,wood);r(x-8,22,16,8,roofs[4]);lamp(-x,38);
    }
    r(-19,96,38,12,light);
    return layer;
  }
  r(-512,-512,1024,1024,"#749742");
  for(let j=0;j<25000;j++)r(rnd(1024)-512,rnd(1024)-512,3,2,["#60883e","#95ad4e","#537943"][rnd(3)]);
  for(let y=-381;y<381;y+=6)for(let x=-146;x<146;x+=10){
    if(Math.abs(x)>37+rnd(7)&& (Math.abs(x)>96 || Math.abs((y+500)%128-64)>26))continue;
    r(x,y,10,6,"#ba855d");r(x,y,9,5,["#dba56c","#dba876","#c99562","#e4b57b"][rnd(4)]);
    r(x,y,8,1,"#f2ca8a");
    if(rnd(3)===0)r(x+1+rnd(5),y+2,2,1,"#c98c58");
  }
  for(let y=-430;y<490;y+=27)for(let x=-490;x<510;x+=28)
    if(Math.abs(x)>165||y>418||y< -400)tree(x+rnd(11),y+rnd(10));
  for(let j=-3;j<=3;j++){
    const x=j*25,y=-448+Math.abs(j)*13;
    r(x-13,y,26,56,"#47405d");r(x-10,y,20,51,"#998da0");r(x-3,y+9,6,11,ink);
    for(let a=0;a<17;a++)r(x-a,y-32+a*2,1+a*2,2,"#475082");
  }
  for(let x=-150;x<=150;x+=10){r(x,-382,8,19,wood);r(x,-382,8,3,trim)}
  function frameSign(x,y,name){
    const text=name.slice(0,14),w=Math.max(36,text.length*5+6);
    r(x-w/2,y-38,w,10,ink);r(x-w/2+1,y-37,w-2,8,wood);
    c.font="8px body";c.fillStyle=light;c.textAlign="center";c.fillText(text,x,y-30,w-3);
  }
  for(const p of places){
    const x=p.x*16,y=p.y*16;
    if(p.id===4&&decor("lamp")){
      lamp(x+20,y+20);r(x+17,y-7,7,8,decor("lamp"));
    }
    if(p.archive)archiveFront(c,x,y);else house(x,y,p.id);
    if(p.id===4&&home){
      r(x-18,y-46,37,2,ink);
      for(const j of [-14,14])r(x+j,y-44,2,8,ink);
      frameSign(x,y,home.name);
    }
    lamp(x+Math.sign(x)*51,y+12);
    for(let i=0;i<40;i++){
      const a=x+(i%2?1:-1)*(23+rnd(25)),b=y+5+rnd(17);
      r(a,b,2,4,"#30663a");r(a-1,b,4,2,[light,"#fb7260","#fff3ce"][rnd(3)]);
    }
  }
  // Each cleared dungeon restores one of the ceremonial standards along the avenue.
  for(const world of heads){
    const x=world%2?36:-36,y=-109+Math.floor(world/2)*128;
    r(x,y,3,34,wood);r(x-5,y+3,13,20,hues[world]);r(x,y+7,3,11,light);r(x-1,y-3,5,5,light);
  }
  oval(0,1,25,13,ink);oval(0,-2,24,12,"#9994a3");oval(0,-5,21,9,"#3e909d");
  oval(0,-7,18,6,"#70d6cf");r(-4,-24,9,17,"#676789");oval(0,-24,14,6,"#b6b2b0");
  oval(0,-26,12,4,"#57bac5");r(-2,-37,5,12,"#c1f5e7");
  for(const x of [-10,9])r(x,-25,2,17,"#d2ffff");
  restore(r,lamp,tree,built,season);
  return layer;
}
