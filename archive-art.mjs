// Native town pixels. The static stonework is painted once per visit.
const ink="#181329",brass="#b36b38",gold="#f3ae52",light="#fff3b2",oak="#773b30",wine="#80294b";
function brush(c){
  return (x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
}
function glow(c,x,y,r,tint){
  const gradient=c.createRadialGradient(x,y,0,x,y,r);
  gradient.addColorStop(0,tint);gradient.addColorStop(1,"transparent");
  c.fillStyle=gradient;c.fillRect(x-r,y-r,r*2,r*2);
}
function star(r,x,y,color){
  r(x-1,y-2,3,5,color);r(x-3,y,7,1,color);r(x,y-4,1,9,color);
}
function glass(c,x,y,lit){
  const r=brush(c);
  for(let i=0;i<13;i++){
    const h=24+Math.round(Math.sqrt(144-i*i));
    for(const s of [-1,1]){
      const a=x+i*s;
      r(a,y-h-4,1,h+6,ink);r(a,y-h-3,1,2,lit?gold:"#70647a");
      r(a,y-h,1,h,lit?"#31539b":"#36375b");
      for(let j=1;j<h;j++){
        const k=(i+j)%12,l=(j-i+48)%12;
        r(a,y-j,1,1,k===0||l===0?"#222443":lit?(k>l?["#61c7da","#8974d7","#ef8492"][Math.floor(j/12)]:"#3979b9"):"#4a5278");
      }
    }
  }
  for(const i of [-6,6])r(x+i,y-30,2,30,ink);
  r(x-14,y,29,3,"#ab8576");star(r,x,y-21,lit?light:"#9b94ae");
  if(lit)glow(c,x,y-17,31,"#72dfff55");
}
export function archiveFront(c,x,y){
  c.save();c.translate(x,y);
  const r=brush(c);
  r(-54,-56,108,58,ink);
  for(let j=0;j<9;j++)for(let i=0;i<11;i++)
    r(i*9-49,-54+j*6,9,5,["#73617b","#96809a","#84708a"][(i+j*j)%3]);
  for(let j=0;j<9;j++){
    const w=33+j*3;
    r(-w-2,-91+j*5,2*w+4,8,ink);r(-w,-90+j*5,w*2,5,"#305268");
    for(let i=-w;i<w-5;i+=7)r(i,-90+j*5,6,2,"#42818a");
  }
  r(-57,-46,114,3,brass);
  for(const s of [-1,1]){
    glass(c,34*s,-7,true);
    for(const x of [17*s,49*s]){
      r(x-4,-52,8,54,ink);r(x-3,-51,5,50,"#c2a28b");r(x,-50,2,49,"#836785");
      for(const y of [-52,-8])r(x-5,y,10,4,gold);
    }
  }
  for(let i=0;i<28;i++){
    r(-i,-79+i,2*i+1,5,ink);
    if(i>4)r(4-i,-77+i,2*i-7,2,brass);
  }
  star(r,0,-60,light);
  r(-14,-32,29,35,ink);r(-10,-38,21,8,ink);
  for(let i=-10;i<=10;i+=4)r(i,-31,3,31,oak);
  r(-11,-31,22,3,gold);r(-2,-16,5,3,light);r(-15,0,30,3,"#d9ab93");
  glow(c,0,-21,26,"#ff962b55");
  c.restore();
}
export function hall(stage){
  const layer=document.createElement("canvas");layer.width=layer.height=1024;
  const c=layer.getContext("2d"),r=brush(c);
  c.translate(512,512);
  r(-512,-512,1024,1024,"#100f20");
  for(const s of [-1,1]){
    glow(c,s*80,-128,130,"#50335668");glow(c,s*134,115,102,"#55344c55");
  }
  r(-164,-143,328,263,ink);
  for(let i=-8;i<=8;i++){
    const h=13-Math.abs(i);
    r(i*18-9,-141-h,18,h,ink);r(i*18-9,-141-h,17,2,"#5b4053");
    r(i*18-9,-138-h,17,1,"#91604b");
  }
  star(r,0,-149,gold);
  for(let j=0;j<14;j++)for(let i=0;i<16;i++){
    const x=i*20-160,y=j*12-54;
    r(x,y,19,11,["#594258","#65495b","#523d55","#735063"][(j*j+i*7+j*i)%4]);r(x,y,19,1,"#956776");
  }
  for(const [w,k] of [[39,ink],[37,brass],[35,wine],[31,gold],[30,"#792344"]]){
    r(-w,-55,w*2,171,k);r(-115,2-Math.round(w*.61),230,Math.round(w*.61)*2,k);
  }
  for(let i=-3;i<=6;i++)for(const s of [-1,1])r(26*s-1,i*16,3,3,gold);
  for(const s of [-1,1]){
    for(let i=45;i<114;i+=12){
      for(let j=-4;j<=4;j++){
        const d=4-Math.abs(j);
        r(s*i+j,2-d,1,1,brass);r(s*i+j,2+d,1,1,brass);
      }
    }
    for(let j=33;j<111;j+=16){
      r(20*s-1,j,3,1,brass);r(20*s,j-1,1,3,brass);
    }
  }
  for(let i=0;i<36;i++){
    const a=Math.round(Math.sqrt(35*35-i*i));
    for(const s of [-1,1])r(-a,s*i-8,2*a+1,1,i%7?"#a1394e":"#b54a52");
  }
  for(const s of [-1,1])for(let i=0;i<=31;i++)r(-31+i,s*i-8,63-i*2,1,brass);
  for(const s of [-1,1])for(let i=0;i<=28;i++)r(-28+i,s*i-8,57-i*2,1,"#5f2345");
  for(const s of [-1,1])for(let i=0;i<=18;i++){
    r(-18+i,s*i-8,37-i*2,1,brass);r(-8,s*i-8,17,1,"#732b48");
  }
  star(r,0,-6,gold);
  r(-155,-140,310,85,"#31263e");
  for(let y=-137;y<=-63;y+=7)for(let x=-81;x<80;x+=13)
    r(x+(y%2)*6,y,12,6,"#48334f");
  function shelves(x,y,w,rows){
    r(x-3,y-4,w+6,rows*14+8,ink);
    for(let j=0;j<rows;j++){
      const b=y+j*14;
      for(let k=1;k<w-3;k+=4){
        const id=Math.abs(j*37+k*23+x*3),h=6+id%6;
        if(stage<2&&id%7<3)continue;
        r(x+k,b+11-h,3,h,["#a63d45","#47848b","#97628c","#bb683b","#4360a2","#8e4952"][id%6]);
        r(x+k,b+12-h,3,1,stage>=2?gold:"#ad8071");
        r(x+k,b+10-h,1,h,"#fff4c02e");
      }
      r(x-2,b+11,w+4,3,oak);r(x-2,b+11,w+4,1,brass);
    }
    r(x-4,y-5,w+8,4,oak);r(x-4,y-5,w+8,1,gold);
  }
  const candles=[];
  for(const s of [-1,1]){
    shelves(s<0?-151:80,-130,71,5);
    shelves(s<0?-155:125,-40,30,10);
    // Low cabinets flank the entrance, leaving the central aisle open.
    const left=s<0?-158:38;
    shelves(left,109,120,2);
    r(left-3,99,126,7,oak);r(left-3,99,126,2,brass);
    for(const x of [48,94,145]){
      const a=s*x;
      r(a-6,94,13,46,ink);r(a-4,96,9,42,"#534052");
      r(a-6,96,13,3,brass);r(a-3,100,3,32,"#806376");
      r(a-6,134,13,3,brass);
    }
    for(let j=0;j<6;j++)r(-33,114+j*5,66,4,j%2?"#53394a":"#674355");
    if(stage>=1)candles.push([s*48,95]);
    if(stage>=2){
      for(let i=0;i<4;i++)r(s*69-9+i,96-3*i,17,3,[wine,gold,"#365f76",oak][i]);
      r(s*69-5,85,14,1,light);
    }
    for(const x of [s*119,s*77,s*20]){
      r(x-6,-143,13,91,ink);r(x-4,-138,9,82,"#72607d");r(x-3,-134,2,70,"#baa18c");
      for(const y of [-138,-130,-65,-57]){
        r(x-7,y,15,5,"#59405b");r(x-6,y,13,2,stage===4?gold:"#ab7865");
      }
    }
    glass(c,s*54,-74,stage>=3);
    for(let i=-8;i<=8;i++){
      const h=stage>=2?44-Math.abs(i):32+Math.abs(i*7)%9;
      r(s*32+i,-132,1,h,Math.abs(i)===7?gold:stage>=2?"#ab3150":"#66314b");
    }
    star(r,s*32,-115,stage>=2?light:"#ad8271");
    for(const y of [-33,72])candles.push([s*117,y]);
    if(stage>=1)for(const x of [24,74,94])candles.push([s*x,-52]);
    if(stage>=3)for(let j=0;j<94;j++){
      const x=s*(54+Math.floor(j*.43));
      for(let i=-10;i<=10;i+=7)r(x+i,-55+j,5,1,["#92e9ff40","#cdadff45","#ffada03a"][(i+10)/7%3]);
    }
  }
  glass(c,0,-80,true);
  for(const [x,y] of candles){
    r(x-4,y-1,9,3,ink);r(x-3,y-2,7,2,brass);r(x-1,y-14,3,12,gold);r(x,y-14,1,8,light);
    r(x-3,y-11,7,2,brass);r(x-1,y-18,3,4,"#ffae35");r(x,y-19,1,4,light);
    glow(c,x,y-15,29,"#ff982a88");
  }
  return layer;
}
export function living(c,ms,stage){
  const r=brush(c),bob=Math.round(2*Math.sin(ms/640));
  glow(c,0,-14,55,"#ffae3e92");
  for(let i=0;i<6;i++)r(-16+i,-14+i,32-i*2,1,"#31173399");
  c.save();c.translate(0,-36+bob);
  for(const s of [-1,1]){
    for(let i=0;i<=24;i++){
      const y=Math.round(4*Math.cos(i/5));
      r(s*i,y-9,1,24,ink);
      r(s*i,y-8,1,22,gold);
      if(i<23)r(s*i,y-10,1,20,i<3?"#d8a364":"#fff0be");
      if(i>4&&i<20&&i%6!==0)for(let j=-4;j<=6;j+=4)r(s*i,y+j,1,1,"#9d5645");
    }
  }
  r(2,10,3,11,wine);star(r,0,-18,light);c.restore();
  if(stage===4)for(let i=0;i<30;i++){
    const y=30-(i*17+Math.floor(ms/95))%115;
    r(Math.round(50*Math.sin(i*32+ms/1600)),y,1,2,light);
  }
  c.save();c.translate(80,-25-bob);glow(c,0,0,26,"#57ecff73");
  for(let i=0;i<16;i++)r(-5-(i>>2),i,11+2*(i>>2),1,i%3?"#43869c":"#78ceca");
  r(-7,-11,15,13,"#a1f7df");r(-5,-9,11,9,"#293252");
  r(-3,-6,2,3,light);r(2,-6,2,3,light);r(-5,-1,11,2,"#e2ffee");r(-3,0,7,5,"#81cbd3");
  r(-9,-11,19,2,"#6ebccc");star(r,0,-13,light);r(-10,3,3,4,light);r(9,3,3,4,light);c.restore();
}
