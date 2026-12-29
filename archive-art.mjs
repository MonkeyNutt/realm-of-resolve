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
  c.save();c.translate(80,-23-bob);glow(c,0,-4,29,"#4aabff80");
  // Town sprite. The gold star, teal gem and crooked hat match the portrait.
  for(let i=0;i<17;i++){
    const w=6+(i>>2);
    r(-w-1,i,2*w+3,2,ink);r(-w,i,2*w+1,1,"#2446a0");
    r(1-w,i,2,1,"#579fff");r(w-2,i,2,1,"#142b64");
  }
  r(-10,15,21,2,gold);r(-1,6,2,10,brass);
  r(-9,-10,19,15,ink);r(-8,-8,17,13,"#b2d3ef");r(-6,-8,13,8,"#bf7159");
  for(const s of [-1,1]){
    r(3*s-1,-6,3,3,ink);r(3*s,-6,1,2,"#90faff");r(4*s-2,-8,5,2,"#fffee9");
    r(8*s-2,1,4,7,"#437ce6");
  }
  for(let i=0;i<13;i++){
    const w=6-Math.floor(i/2);
    r(-w,i-1,w*2+1,1,"#accde6");r(-w,i-1,w+1,1,"#fffdee");
  }
  r(-1,-4,3,3,"#ffbe83");r(-3,0,7,2,"#fffef4");
  for(let i=13;i>=0;i--){
    const x=Math.floor(i*i/25),w=8-(i>>1);
    r(x-w-1,-11-i,2*w+3,2,ink);r(x-w,-11-i,2*w+1,1,"#3465be");
    r(x-w,-11-i,2,1,"#6abcf7");
  }
  r(-12,-11,25,3,ink);r(-11,-11,23,2,"#528aea");r(-8,-13,17,2,gold);
  star(r,0,-14,light);r(-1,-15,3,3,"#51dffa");
  r(-12,-4,2,22,brass);star(r,-11,-5,"#86fff8");r(-12,4,4,3,"#efa778");c.restore();
}

// A separate native-pixel bust for the conversation view.
function portrait(canvas){
  const c=canvas.getContext("2d"),r=brush(c);
  function poly(color,...pts){
    const ys=pts.map(p=>p[1]);
    for(let y=Math.min(...ys);y<Math.max(...ys);y++){
      const edges=[];
      pts.forEach(([x1,y1],i)=>{
        const [x2,y2]=pts[(i+1)%pts.length];
        if((y1>y)!==(y2>y))edges.push(Math.round(x1+(y-y1)*(x2-x1)/(y2-y1)));
      });
      edges.sort((a,b)=>a-b);
      for(let i=0;i<edges.length;i+=2)r(edges[i],y,edges[i+1]-edges[i],1,color);
    }
  }
  const blue="#254796",sky="#5088dc",navy="#142858",ice="#b6d8f3",white="#fffde9",shade="#6987b8";
  glow(c,61,63,61,"#3cbfef90");
  for(let i=0;i<42;i++)r(3+(i*47)%115,8+(i*i*7)%80,1,1,i%2?gold:ice);
  for(const [x,y] of [[14,28],[107,65],[37,13],[88,23]])star(r,x,y,light);
  // Mantle, raised collar and embroidered shoulders.
  poly(ink,[0,116],[7,90],[35,74],[26,61],[94,61],[85,74],[112,88],[120,116]);
  for(const s of [-1,1]){
    c.save();c.translate(60,0);c.scale(s,1);
    poly(blue,[0,116],[0,69],[23,72],[50,89],[58,116]);
    poly(sky,[23,76],[50,89],[54,102],[46,93],[27,85]);
    poly(navy,[12,116],[44,89],[37,105],[47,101],[43,116]);
    poly(gold,[12,110],[32,84],[46,91],[31,87]);
    poly(blue,[12,89],[33,64],[21,66],[5,77]);
    poly(gold,[12,86],[31,64],[22,66],[29,62],[35,63]);
    star(r,32,97,gold);r(31,96,3,3,light);
    // Hair falls behind the cheeks.
    poly(ink,[0,29],[22,33],[29,56],[27,68],[34,76],[23,74],[25,84],[0,87]);
    poly(shade,[0,37],[22,41],[26,60],[23,71],[29,74],[11,79]);
    poly(ice,[16,44],[23,44],[24,60],[21,66],[25,71],[14,72]);
    poly(white,[20,49],[23,57],[19,66],[22,73],[15,68]);
    c.restore();
  }
  poly("#864356",[39,39],[81,39],[78,60],[73,72],[60,79],[45,70],[41,59]);
  poly("#d38768",[42,46],[77,46],[76,59],[71,70],[50,69],[43,59]);
  for(const s of [-1,1]){
    c.save();c.translate(60,0);c.scale(s,1);
    // Deep eye sockets, luminous irises, laugh lines and brows.
    r(4,52,12,7,"#8a4849");r(5,53,9,5,ink);r(6,54,6,3,"#51c4e7");
    r(8,53,2,4,navy);r(6,53,2,2,white);
    r(13,58,4,1,"#ffb784");r(7,60,7,1,"#9d5548");r(15,55,3,1,"#914247");
    poly(ice,[2,53],[4,48],[13,45],[20,47],[15,52],[9,51]);
    poly(white,[2,51],[5,47],[19,46],[15,49],[9,49]);
    // Layered locks taper to a long, forked beard.
    poly(ink,[-1,68],[16,60],[20,55],[21,74],[18,84],[21,87],[13,86],[11,99],[6,96],[1,113],[-2,112]);
    poly(shade,[-1,68],[17,61],[19,58],[19,74],[15,82],[18,85],[10,82],[10,95],[5,90],[0,110],[-1,110]);
    poly(ice,[0,72],[15,66],[18,60],[17,74],[12,81],[14,87],[7,82],[8,93],[3,90],[0,107]);
    poly(white,[1,72],[8,71],[5,81],[3,79],[1,97],[-1,100]);
    poly(white,[12,70],[16,64],[15,72],[11,79],[13,82],[8,79]);
    c.restore();
  }
  r(54,68,13,4,"#823f40");r(57,71,7,1,"#eda97b");
  poly("#e59b70",[59,52],[62,54],[65,64],[60,67],[55,64]);
  r(58,61,5,3,"#ffd69b");
  for(const s of [-1,1]){
    c.save();c.translate(60,0);c.scale(s,1);
    poly(ice,[0,67],[4,64],[12,65],[17,70],[21,68],[18,74],[11,74]);
    poly(white,[0,67],[5,64],[12,66],[16,70],[20,69],[16,72],[11,71]);
    c.restore();
  }
  // Folded pointed hat, wide brim and star brooch.
  poly(ink,[28,41],[37,20],[53,5],[79,1],[96,8],[104,23],[84,15],[77,18],[91,42]);
  poly(blue,[32,39],[39,21],[54,7],[78,3],[94,9],[100,19],[84,12],[74,17],[87,41]);
  poly(sky,[33,35],[42,20],[56,8],[77,4],[90,9],[71,8],[52,17],[46,29]);
  poly(navy,[44,34],[73,19],[55,22],[76,10],[88,13],[77,14],[74,19],[85,36]);
  poly(brass,[32,33],[55,29],[84,31],[87,39],[31,41]);
  poly(gold,[33,33],[55,29],[83,31],[84,34],[54,32],[33,36]);
  poly(ink,[10,47],[29,37],[56,34],[87,36],[109,46],[104,50],[82,52],[72,47],[47,47],[32,52],[14,51]);
  poly(blue,[14,47],[31,38],[57,36],[87,38],[104,47],[83,45],[58,43],[34,46],[23,49]);
  poly(sky,[16,46],[32,38],[54,36],[80,37],[46,39]);
  poly(gold,[12,47],[46,42],[74,42],[107,46],[103,48],[73,44],[46,44],[16,49]);
  star(r,53,19,light);star(r,78,25,gold);
  const gem=(x,y)=>{
    poly(gold,[x,y-9],[x+7,y],[x,y+10],[x-7,y]);
    poly("#167594",[x,y-6],[x+5,y],[x,y+7],[x-5,y]);
    poly("#62efe8",[x,y-6],[x+4,y],[x-4,y],[x,y+6],[x-5,y]);
    r(x-2,y-2,2,3,white);
  };
  gem(60,35);
  r(13,72,7,44,ink);r(14,74,5,42,brass);r(15,75,1,41,gold);
  for(const y of [76,81,103])r(12,y,9,2,gold);
  glow(c,16,66,18,"#46fff5bb");gem(16,66);
  for(let i=0;i<3;i++){r(11+i,91+4*i,11,4,"#944757");r(11+i,91+4*i,9,3,"#feb584")}
}

export function speak(root,line,still,close){
  const dialog=document.createElement("dialog");
  dialog.id="archivist";
  dialog.setAttribute("aria-labelledby","sageName");
  dialog.setAttribute("aria-describedby","sageLine");
  dialog.innerHTML='<div class="sageFigure"><canvas width="120" height="116" aria-hidden="true"></canvas></div><div class="sageText"><h2 id="sageName">The Archivist</h2><p id="sageLine"></p><button autofocus>Continue</button></div>';
  root.append(dialog);
  dialog.querySelector("p").textContent=line;
  portrait(dialog.querySelector("canvas"));
  dialog.querySelector("button").onclick=()=>dialog.close();
  dialog.onkeydown=e=>e.stopPropagation();
  dialog.onclose=()=>{dialog.remove();close()};
  dialog.showModal();
  if(!still)dialog.querySelector(".sageFigure").animate([{opacity:0,transform:"scale(.88)"},{opacity:1,transform:"scale(1)"}],{duration:240,easing:"ease-out"});
}
