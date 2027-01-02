import {collection,weave,signature} from "./armor-weave.mjs";
// Phase 1. Native integer-pixel layers. Origin = centre of head (24,15 on hero).
export const slots=["Helmet","Chest","Legs","Boots","Gloves","Cape"];
export const designs=[
 ["Gatekeeper’s Attire","Tutorial","Humble Beginnings","41262a 764231 b06d40 e5bb78 356044 82ab54 ffd570","Gatekeeper’s practice blade"],
 ["Village Sentinel","Common","Steel Glint","302c40 48516a 818fa6 d1ddea 683831 b76e38 ffeaab","Ironbound"],
 ["Wandering Ronin","Common","Passing Breeze","171b36 273763 41639d 82b7d5 98482a e4a453 ffe39c","Blossom Edge"],
 ["Apprentice’s Attire","Common","First Spark","211346 312491 4357ee 70bcff 673135 b55d38 ffdb66","Beacon Staff"],
 ["Mushroom Sage","Uncommon","Sporelight","431732 97213a e64232 ff9052 366046 89c552 fff3bd","Sproutkeeper"],
 ["Spartan","Uncommon","Crimson Standard","4b1c25 995026 d88b31 ffe184 800f30 e92535 fff3b6","Heavenpiercer"],
 ["Frostbound Sentinel","Rare","Winter’s Breath","162449 235a98 49bfee b3ffff 566795 d8eaff 80ffff","Frostveil"],
 ["Nine-Tailed Trickster","Rare","Foxfire Illusion","361c44 9d6680 f0ddcc fffff5 b01832 ff493b 52fffe","Twin Embers"],
 ["The Crimson Count","Rare","Midnight Court","1a112f 382041 694160 bf86a1 800e2d ef173c ffd479","Dirge"],
 ["The Fallen Seraph","Epic","Grace in Ruin","561e33 a75a31 e6ac49 fff1a6 571c38 b43235 9effff","Mercy & Malice"],
 ["The Wendigo","Epic","Endless Hunger","21152d 544052 bca887 ffe6be 522239 ac1930 ffffee","Worldrender"],
 ["The Singularity","Epic","Event Horizon","0e0c27 292354 5235af b780ff 821c72 ef53dd ffb342","Singularity"],
 ["The Drowned Admiral","Epic","Curse of the Abyss","101835 123653 227676 60e4c8 9a3936 ff6d46 72fff3","Chains of Eternity"],
 ["The Ossuary","Epic","Legion of the Dead","281832 745469 b2a091 ffeed1 5d2486 af52ed f074ff","The Last Breath"],
 ["Vythrassa’s Brood","Boss","Queen of Venom","102037 154440 208156 6bc85a 66305a ff606e d6ff40","Heart of the Mire"],
 ["Orionis, Reborn","Boss","Sovereign of the Stars","100d36 292065 5240b9 9372ff b56536 ffd65e 83fcff","Talons of the First Dragon"],
 ["The First Light","Divine","Genesis","383464 7088bb d7e5ff ffffff c37a29 ffcd51 fffda5","Dawnkeeper"],
 ["The Thing Beyond","Divine","Something Is Watching","100d26 302157 713fc0 c589ff 087385 10e7ce ff4477","Singularity"],
 ["The Headless Horseman","Seasonal","Midnight Ride","150e29 2a2049 4c3b6c 90789e a22d1a ff781b ffed45","Harvest Moon"],
 ["The Dawnbreaker","Legacy","Morning Glory","27254a 70779b cdd8ed fffbdb ae5421 ffc844 36ffe2","Daybreak Greatsword"]
].map(([name,tier,effect,p,weapon])=>({name,tier,effect,p:p.split(" ").map(v=>"#"+v),weapon}));
for(const design of collection()){
 const i=designs.findIndex(d=>d.name===design.name);
 if(i<0)designs.push(design);
 else designs[i]={...design,...designs[i],weapon:design.weapon||designs[i].weapon};
}
const ink="#100d22",white="#fffdea",gold="#ffcf55",ice="#58ffff",blood="#ed2947";
const R=Math.round, sin=Math.sin,cos=Math.cos;
function brush(c){
 const box=(k,x,y,w=1,h=1)=>{c.fillStyle=k;c.fillRect(R(x),R(y),w,h)};
 function line(k,x,y,u,v,n=1){
  const l=Math.max(1,Math.ceil(Math.max(Math.abs(x-u),Math.abs(y-v))));
  for(let j=0;j<=l;j++)box(k,x+(u-x)*j/l,y+(v-y)*j/l,n,n);
 }
 function oval(k,x,y,w,h=w){
  for(let i=-h;i<=h;i++){
   const a=R(w*Math.sqrt(1-(i/(h+.25))**2));box(k,x-a,y+i,2*a+1);
  }
 }
 // Scan-convert polygon at pixel centres, no antialias fringe.
 function poly(k,...v){
  const ys=v.filter((_,i)=>i%2);
  for(let y=Math.min(...ys);y<Math.max(...ys);y++){
   const xs=[];
   for(let i=0,j=v.length-2;i<v.length;j=i,i+=2){
    const a=v[i+1],b=v[j+1];
    if((a>y)!==(b>y))xs.push(R(v[i]+(y-a)*(v[j]-v[i])/(b-a)));
   }
   xs.sort((a,b)=>a-b);
   for(let i=0;i<xs.length;i+=2)box(k,xs[i],y,xs[i+1]-xs[i]+1);
  }
 }
 const gem=(k,x,y,r=2)=>{poly(ink,x,y-r-1,x+r+1,y,x,y+r+2,x-r-1,y);poly(k,x,y-r,x+r,y,x,y+r+1,x-r,y);box(white,x,y-r+1)};
 const star=(k,x,y,r=2)=>{box(k,x-r,y,2*r+1);box(k,x,y-r,1,2*r+1);box(white,x,y)};
 function ring(k,x,y,w,h,sl=0,gap=0){
  for(let i=0;i<200;i++){let a=i*.031416;if(i%50>=gap)box(k,x+w*cos(a),y+h*sin(a)+sl*cos(a))}
 }
 const mirror=fn=>{for(const s of [-1,1]){c.save();c.scale(s,1);fn(s);c.restore()}};
 return {box,line,oval,poly,gem,star,ring,mirror};
}
function part(c,id,slot,pose){
 if(id>=20)return weave(c,designs[id],slot,pose,brush);
 const {back,side,t,safe,icon,walk,burst}=pose;
 const [d,s,m,l,a,b,g]=designs[id].p;
 const {box:B,line:L,oval:O,poly:P,gem:G,star:S,ring:H,mirror:M}=brush(c);
 const wave=R(sin(t*3)),f=side?-4:0;
 const bone="#fce4b7",rust="#a96848",ash="#605570";
 function eye(x,y,r,k=g){
  O(ink,x,y,r+1,R(r*.72)+1);O(white,x,y,r,R(r*.72));O(k,x,y,R(r*.6));B(ink,x-1,y-R(r*.52),2,R(r*.52)*2+1);B(white,x-1,y-1);
 }
 function scale(x,y,K=m,A=l){
  P(d,x-3,y,x+3,y,x,y+5);P(K,x-2,y,x+2,y,x,y+4);L(A,x-2,y,x,y+1);
 }
 function horn(x,y,z,k=l){
  P(d,x,y,x+z,y-4,x+z+2,y-13,x+z+4,y-5,x+z,y+1,x+2,y+5);
  P(k,x,y,x+z,y-4,x+z+2,y-13,x+z+2,y-4,x+1,y+3);L(m,x+2,y-1,x+4,y+1);
 }
 function tent(x,y,j,k=m,h=l){
  for(let i=0;i<22;i++){
   const u=x+R(4*sin(i*.27+j+t*2)),v=y+i,n=i<10?4:i<16?3:2;
   B(d,u-1,v,n+2,2);B(k,u,v,n);B(i%4===1?b:h,u,v);
  }
 }
 function skull(x,y,r){
  O(d,x,y,r+1);O(m,x,y,r);O(l,x-1,y-1,r-1);B(m,x-2,y+2,5,3);
  for(const q of [-2,2]){B(ink,x+q-1,y,2,2);B(d,x+q,y+4)}
 }
 function dragon(x,y){
  O(d,x,y,6,5);O(m,x,y,5,4);P(l,x-6,y,x-4,y-8,x,y-4,x+4,y-7,x+5,y);
  B(d,x-5,y,10,4);B(g,x-4,y,3,2);B(g,x+1,y,3,2);B(ink,x-3,y);B(ink,x+2,y);
  B(m,x-4,y+2,8,2);B(white,x-3,y+4,1,2);B(white,x+2,y+4,1,2);B(b,x,y+5,1,3);
 }
 if(slot===0){
  if(side)c.scale(.84,1);
  if(id===0&&side)c.translate(4,0);
  if(id===1)c.translate(0,-3);
  // Open hats leave a transparent socket in the icon and frame the hero's face.
  if(id===0||id===11){
   P(d,-14,9,-13,-5,-6,-12,3,-14,12,-7,15,10,8,7,6,-2,-6,-2,-9,8);
   P(m,-14,7,-11,-6,2,-14,10,-7,13,6,8,-2,1,-6,-9,0);
   P(s,1,-12,10,-6,13,7,10,4,7,-3);L(l,-11,-4,1,-12);L(l,-13,4,-1,-5);
   if(id===11&&back){H(g,0,0,7,3,-3);S(l,0,0);return}
   if(id===11){
    O(ink,0,1,10,8);H(b,f,0,8,4,-3);H(l,f,0,6,3,-2);O(g,f,0,2);B(white,f,0);
    M(()=>{L(g,11,3,16,-9);L(g,16,-9,5,-6);G(l,16,-9,1)});
    for(let j=0;j<9;j++)B(white,(j*7)%17-8,j*3%11-4);
   }else G(g,10,7);
  }
  if(id===2||id===3||id===4){
   c.translate(0,id===4?-3:-2);
   if(id===2){
    P(rust,-18,-1,0,-13,18,-1,13,2,-12,2);P(b,-18,-2,0,-13,18,-2);
    for(let j=-15;j<16;j+=3)L(j%2?rust:g,0,-12,j,-2);
    B(d,-17,-1,35,2);B(g,-14,-2,22);L(a,10,0,6,10);
   }
   if(id===3){
    P(s,-12,-2,-4,-17,9,-21,16,-14,7,-15,13,-2);
    P(m,-11,-2,-4,-17,9,-21,3,-15,6,-4);L(l,-9,-4,-4,-16,2);
    B(a,-10,-7,21,4);B(b,-10,-7,21,2);G(g,f,-6);
    O(d,0,-2,17,3);O(m,0,-3,16,2);B(l,-15,-3,15);S(g,12,-14);B(g,-2,-13,2,2);
   }
   if(id===4){
    O("#f0a962",0,-1,17,5);O(d,0,0,12,3);
    for(let i=-15;i<16;i+=3)L(bone,i,-2,i*.8,1);
    P(s,-18,0,-16,-8,-10,-14,0,-17,10,-14,16,-9,18,0);
    O(m,-2,-7,14,7);O(l,-6,-11,8,3);
    for(const [x,y,r] of [[-13,-6,2],[-6,-12,3],[4,-10,2],[12,-5,3],[0,-4,2]])O(g,x,y,r,r-1);
    B("#ffb264",-15,-1,23);
   }
  }
  if([1,5,6,9,16,19].includes(id)){
   if(id===5||id===19){
    const u=id===5?b:g;
    P(id===5?a:"#147e98",-5,-7,-8,-15,2,-21,13,-19,18,-10,15,-3,11,-12,3,-14,0,-7);
    for(let j=0;j<8;j++)L(u,j,-11,j*2-4,-18+R(j*j/14),2);
   }
   O(s,0,-3,12,8);O(m,-2,-4,10,7);O(l,-5,-6,6,4);
   B(d,-13,-3,27,4);B(m,-13,-3,27,2);B(l,-11,-3,18);
   M(q=>{
    P(s,9,-1,13,-1,12,7,8,10,7,5);L(l,10,0,9,6);
    if(id===1){B(d,10,0,2,9);B(g,10,0);B(s,12,-2,4,2)}
    if(id===6)for(let j=0;j<3;j++){let x=6+j*3;P(m,x,-3,x+j*2,-20+j*3,x+3,-2);L(l,x,-4,x+j*2,-17+j*3)}
    if(id===9)horn(9,-3,6);
    if(id===16||id===19)for(let j=0;j<(id===16?4:2);j++){
     P(a,8,-1+j,16,-12+j*3,14,-3+j*2,10,3+j);L(id===16?white:b,9,j,16,-11+j*3,2);
    }
   });
   if(!back){
    if([5,6,9,16].includes(id)){
     P(d,f-10,-1,f+10,-1,f+7,7,f,11,f-7,7);
     for(const q of [-1,1]){
      L(id===9&&q===1?ink:g,f+q*3,3,f+q*8,1,2);
      P(q<0?m:s,f+q*9,3,f+q*7,8,f+q*2,10,f+q*3,5);
      L(l,f+q*7,4,f+q*3,6);
     }
    }
    if(id===1&&!back){B(d,-8,-1,17,2);B(l,-7,-1,10)}
    if(id!==1){P(l,f-2,-10,f+2,-10,f+1,6,f,8,f-2,3);G(id===16?b:g,f,-3)}
   }
   if(id===9)H(gold,0,-17,12,3,-2,10);
   if(id===16){H(b,0,-14,11,3);O(g,0,-13,4);M(()=>{for(let i=0;i<4;i++)L(b,2+i*2,-16,3+i*3,-22+i)})}
  }
  if(id===7){
   M(()=>{P(a,3,-6,14,-15,12,1);P(m,5,-5,13,-13,10,-1);L(b,9,-4,12,-10,2)});
   O(s,0,-1,12,9);P(l,-12,-5,0,-9,12,-5,10,3,0,11,-10,3);
   if(!back){for(const q of [-1,1]){L(a,f+q*3,2,f+q*10,-2,2);L(ink,f+q*4,2,f+q*8,0);L(b,f+q*6,5,f+q*9,3)}
    B(d,f-1,6,3,2);G(b,f,-4);G(gold,12,7)}
  }
  if(id===8){
   O(d,0,-2,12,10);M(()=>{P(s,0,-8,15,-14,12,2,8,4,6,-3,0,0);L(m,1,-5,12,-10)});
   if(!back){P("#f3ced0",f-9,-4,f,0,f+9,-4,f+8,5,f,10,f-8,5);
    for(let q of [-1,1]){L(d,f+q*7,0,f+q*2,2,2);B(b,f+q*5,3,2,2);B(white,f+q*2,7,1,2)}B(a,f-4,6,9)}
  }
  if(id===10||id===13){
   M(()=>{if(id===10){
    L(s,6,-4,17,-14,4);L(m,7,-5,18,-16,2);L(m,17,-13,15,-24,2);
    L(l,16,-12,23,-15);L(m,22,-15,24,-21,2);L(l,13,-10,10,-18,2);L(l,17,-9,23,-10);
   }else{horn(8,-5,5);skull(10,-8,4);skull(5,-13,4)}});
   if(id===13)skull(0,-15,4);
   O(m,0,-1,11,9);O(l,-2,-3,8,6);
   if(!back){
    const r=id===10?4:8;
    P(m,f-8,2,f+8,2,f+r,10,f-r,10);B(l,f-r,3,r,6);
    for(let q of [-1,1]){O(d,f+q*6,1,4,3);B(g,f+q*6,1,2,2);L(s,f+q*8,-3,f+q*3,-1)}
    if(id===10){P(l,f-3,2,f+3,2,f+4,10,f-4,10);B(d,f-2,7,1,2);B(d,f+1,7,1,2)}else B(ink,f-1,4,3,2);
    for(let x=-r+1;x<r;x+=2)B(!safe&&id===10?b:l,f+x,8,1,3+(x%3===0?1:0));
   }
  }
  if(id===12){
   if(!back){c.save();c.translate(0,4);c.scale(.83,.72);for(let j=-2;j<=2;j++)tent(j*4-1,1,j);c.restore()}
   P(d,-18,-10,-9,-7,-5,-14,5,-14,10,-7,18,-10,13,0,-13,0);
   P(s,-15,-8,0,-5,16,-8,11,-2,-10,-2);L(gold,-17,-10,0,-6);L(gold,0,-6,17,-10);skull(0,-8,4);
   for(let j=0;j<3;j++)L(b,10,-5,11+j*3,-16+j*2,2);
   O(bone,-12,-5,2);O(s,-12,-5,1);
   if(!back){B(ink,f-9,0,18,4);S(g,f-5,2)}
  }
  if(id===14||id===15){
   M(()=>{horn(7,-5,6,id===15?b:l);for(let j=0;j<3;j++)P(id===14?g:l,7,j*4-6,18,-9+j*6,9,1+j*4)});
   O(m,0,0,12,10);M(()=>{L(l,10,-4,4,1,2);scale(9,4)});
   if(!back){
    for(const q of [-1,1]){L(d,f+q*3,2,f+q*10,-2,3);L(g,f+q*4,3,f+q*8,1);B(white,f+q*5,3)}
    B(d,f-7,6,15,5);B(m,f-7,5,15,3);B(l,f-6,5,10);
    for(let q of [-1,1]){B(d,f+q*3,6,2);B(white,f+q*5,8,1,3)}
   }
   G(id===15?b:g,0,-6,3);
   if(id===15)M(()=>{L(g,9,5,18,11+wave);L(l,9,4,15,10+wave,2);S(gold,7,-8,1)});
  }
  if(id===17){
   O(d,0,-2,12,12);H(l,0,-2,12,11);H(b,0,-2,10,9);
   for(let j=0;j<10;j++){let v=j*.628+t*.2;O(g,12*cos(v),-2+11*sin(v),2);B(white,12*cos(v),-2+11*sin(v))}
   if(back)H(b,0,-2,6,5);else if(!safe)eye(f,-2,8,b);else G(b,f,-2,7);
  }
  if(id===18){
   c.translate(0,wave-4);
   for(let j=-2;j<3;j++)P("#60ff96",j*4-3,2,j*4+wave,-14-j%2*5,j*4+4,0);
   B("#63964f",0,-13,3,5);
   for(let j=-2;j<3;j++){O(a,j*4,0,5,9-Math.abs(j));O(b,j*4-1,-1,4,8-Math.abs(j));L("#ffb62a",j*4-3,-4,j*4-2,-6)}
   if(!back){for(let q of [-1,1]){L(ink,f+q*8,-4,f+q*3,-1,3);B(g,f+q*5,-1,3)}
    for(let j=-8;j<9;j++)B(ink,f+j,4-Math.abs(j)*.3,1,2+Math.abs(j%3));B(g,f-3,5,7)}
  }
  return;
 }
 if(slot===5){
  c.translate(side?9:0,9);
  if(side)c.scale(.62,1);
  if([7,9,13,15,16,17].includes(id)){
   if(id===7){
    for(let i=-4;i<=4;i++){
     c.save();c.rotate(i*(.50+burst*.05)+.04*wave);
     const n=35+R(2*sin(i+t));
     P(s,-3,1,-6,-16,-3,-n+6,2,-n,5,-15,3,-4,1,1);
     P(m,-2,0,-5,-16,1,-n,3,-15,1,0);
     P(l,-4,-17,-2,-n+4,2,-n,1,-19);
     L(a,-4,-18,3,-15,2);B(b,1,-16,2,3);G(g,0,-n+7,1);c.restore();
    }
   }else if(id===17){
    O(d,0,-1,25,24);H(m,0,-1,24,23);H(b,0,-1,22,21,0,5);H(l,0,-1,20,20);
    for(let j=0;j<22;j++){let v=j*.286;L(safe?b:bone,22*cos(v),22*sin(v)-1,19*cos(v),19*sin(v)-1,2)}
    M(()=>{for(let j=0;j<3;j++)tent(20+j*3,j*5-9,j);G(g,27,-12+wave,3)});
    if(!safe)eye(0,-1,12);
   }else M(q=>{
    const lightSide=q===(back||side===1?1:-1);
    const k=id===9&&!lightSide?ash:l;
    c.translate(6,4);c.rotate(.04*wave+burst*.19);
    if(id===15){
     P(d,0,2,14,-22,28,-26,25,-12,29,12,22,7,20,17,12,9,7,14);
     for(let j=0;j<3;j++){
      P(j%2?m:s,14,-18,9+j*7,9,16+j*6,9+j%2*6);L(l,14,-18,16+j*6,10+j%2*5);S(g,14+j*4,-1+j%2*5,1)
     }
     L(b,0,1,14,-21,2);L(b,14,-21,27,-26,2);L(g,26,-25,21,-17);
    }else if(id===13){
     L(s,0,1,14,-18,4);L(k,0,1,14,-18,2);
     for(let j=0;j<6;j++){
      let x=26-j*3,y=-22+j*5;
      L(k,13-j,-16+j*3,x,y,2);L(m,x,y,x+1,y+9,2);L(k,x+1,y+9,x-1,y+14);
      O(l,x,y,1);
     }
    }else if(id===16){
     for(let j=0;j<2;j++){let x=11+j*7;
      P(a,0,1,x,-11,x+6,-19,x+4,9,x+9,18,x+2,16,x,21,x-4,8);
      L(g,x+3,-13,x,6,3);L(b,x,6,x+7,16,2);S(white,x,6)}
    }else{
     for(let j=0;j<8;j++){let x=28-j*2,y=-23+j*5;
      P(d,0,-2,x,y,x-3,y+9,1,8);P(k,1,-2,x-1,y+1,x-5,y+8,1,6);
      L(!lightSide?d:white,x-2,y+2,x-10,y+6);L(m,3,1,x-9,y+4)}
     G(!lightSide?blood:g,8,-4);
    }
   });
   return;
  }
  if(id===14){
   M(()=>{L(d,6,7,23,-4,8);L(m,6,7,24,-5,5);L(l,25,-4,26,-20+wave,4);
    for(let j=0;j<4;j++)scale(23,-3-j*3);dragon(27,-20+wave)});
   for(let j=0;j<16;j++)O(j%2?m:s,3+j,13+R(6*sin(j*.27)),5-Math.floor(j/4));
   return;
  }
  if(id===12){M(()=>{for(let j=0;j<4;j++)tent(5+j*4,j%2*4,j)});return}
  const K=id===3?s:[0,1,4,5,8,18,19].includes(id)?a:s,U=K===a?b:m;
  M(()=>{
   if(id===8||id===18)P(K,0,0,20,-11,15,3,24,21,14,16,11,22,0,18);
   if(id===2){P(a,0,2,21,7+wave,24,16+wave,12,10,2,8);L(b,1,4,20,8+wave,2);return}
   P(d,0,-2,11,0,16+wave,20,11,17,8,21,0,19);
   P(K,0,-1,10,1,15+wave,19,10,16,8,20,0,18);
   P(U,4,0,9,1,13+wave,16,9,14);L(U,2,5,3,16);
   if(id===10||id===6)for(let j=0;j<5;j++)P(j%2?m:l,j*3,-1,j*3+5,2,j*3+3,10+j%3*3);
   if(id===11){H(g,0,-5,27,7,-9);H(l,0,-5,29,9,8);O(b,25,-14,3);O(g,25,-15,1)}
   if(id===4)for(let j=0;j<4;j++)O(b,j*4,16-j%2*3,3);
   if(id===19||id===5)L(l,10,3,14,17);
  });
  if([3,5,6,11,19].includes(id))G(g,0,8,4);
  return;
 }
 const robe=[2,3,4,7,8,11,17].includes(id),dark=[8,10,11,13,17,18].includes(id);
 const cloth=[0,3,4].includes(id);
 const base=id===0?rust:cloth?a:m,hi=id===0?bone:cloth?b:l;
 // Inventory studies keep the same dyes but unfold compressed wearable shapes.
 if(icon&&slot===1){
  c.translate(0,-6);
  c.scale(.85,1.3);
 }
 if(icon&&(slot===2||slot===3||slot===4)){
  const metal=[1,5,6,9,15,16,19].includes(id),K=id<2?rust:id===4?a:id===3&&slot!==4?a:m;
  const trim=id===0?bone:id===1?l:id===11?g:id===17?b:id===6?g:id===4?b:id===8?b:id===18?b:id===10||id===13?bone:gold;
  const joint=(x,y)=>{
   if(id===0||id===2){for(let i=0;i<3;i++)L(trim,x-3,y-3+2*i,x+3,y-1+2*i)}
   else if(id===4){B(bone,x,y,2,3);O(m,x,y-1,4,2);B(white,x-1,y-2,2)}
   else if(id===17&&!safe)eye(x,y,3);
   else if(id===11||id===17){H(trim,x,y,7,2,-2);S(l,x,y,1)}
   else if(id===12){O(bone,x,y,3);O(s,x,y,2);B(g,x,y)}
   else if([13,10].includes(id))skull(x,y,3);
   else if(id===14||id===15){scale(x,y-3);scale(x,y,trim,l)}
   else if(id===18||id===1){B(d,x-3,y-1,7,4);B(trim,x-2,y,5,2);B(d,x-1,y,3)}
   else if(id===16||id===19||id===9){for(let j=-1;j<=1;j++)L(trim,x,y+3,x+j*4,y-3,2);G(g,x,y)}
   else if(id===7||id===8){L(b,x-4,y-3,x,y+2,2);L(b,x,y+2,x+4,y-3,2);B(g,x,y-1)}
   else G(id===6?white:trim,x,y,2);
  };
  if(slot===2){
   M(()=>{
    P(d,0,-11,8,-11,12,8,5,11,1,4,0,-3);
    P(K,1,-9,8,-9,11,7,5,9,2,0);L(hi,6,-7,9,5,2);
    if(robe||id===5||id===10||id===12){
     P(s,0,-8,9,-8,14,6,5,10,0,4);P(K,1,-7,7,-7,12,5,5,8,1,4);
     L(hi,6,-6,9,4,2);L(trim,5,7,12,4);
    }
    if(id===5)for(let j=0;j<3;j++)L(a,2+j*3,-7,3+j*4,5,2);
    if(id===13||id===17)for(let j=0;j<3;j++)L(j===1?s:hi,3+j*2,-6,5+j*2,8);
    if(id===10)for(let j=0;j<4;j++)L(d,2+j*3,j%3,2+j*3,9,2);
    joint(6,1);
   });
   B(d,-9,-12,19,4);B(trim,-8,-11,17);G(id<4?gold:g,0,-10);
  }
  if(slot===3){
   P(d,-8,-10,6,-10,3,3,10,6,11,10,-6,10);
   P(K,-7,-9,5,-9,2,4,9,6,9,8,-5,8);
   P(s,-7,-8,-3,-7,-2,4,1,8,-5,8);L(hi,2,5,8,7,2);
   P(metal?m:base,-10,-12,8,-12,5,-6,-7,-5);
   B(hi,-9,-12,17,2);L(trim,-7,-6,6,-7);B(s,-5,9,16);B(trim,-5,8,12);
   if(id===6||id===16||id===19)for(let j=0;j<3;j++)L(hi,-4,-5+j*2,-12,-12+j*4,2);
   if(id===4||id===10)for(let j=0;j<5;j++)O(j%2?base:hi,-8+j*3,-9,2);
   if([10,13,14,15].includes(id))for(let j=0;j<3;j++)L(trim,1+j*3,5,4+j*3,9,2);
   if(id===18)S(g,-8,6,3);
   if(id===2){B(bone,-6,-12,11,16);B(a,-6,5,16,4);L(d,-5,4,4,2,2)}
   joint(-1,-2);
  }
  if(slot===4){
   if(id===12){
    O(a,0,3,9,7);O(b,1,2,7,5);
    P(b,-8,4,-11,-4,-7,-9,-4,-1,1,3,3,-4,8,-12,10,-3,8,6,1,9);
    L(bone,7,-10,5,-5,2);L(l,-8,-6,-6,-2);B(s,-4,8,10,3);return;
   }
   c.rotate(-.35);
   P(s,-7,-10,7,-10,5,5,1,8,-6,5);
   B(base,-5,-7,10,12);B(hi,-4,-7,3,10);
   for(let j=0;j<4;j++){
    const x=-6+j*3,y=7+(j<2?2:0);
    L(d,x,3,x-1,y,3);L(j%2?base:hi,x,3,x-1,y,2);
    if([10,13,14,15,17].includes(id))L(trim,x,y,x-2,y+3);
   }
   L(s,-5,-3,-10,1,4);L(hi,-5,-3,-9,0,2);
   P(d,-9,-12,8,-12,6,-6,-7,-5);B(K,-7,-11,14,4);B(trim,-8,-12,16,2);
   if(metal)for(let j=0;j<3;j++)L(hi,4,-4+j*2,9,-7+j*2);
   joint(0,-2);
  }
  return;
 }
 if(slot===1){
  if(side)c.scale(.78,1);
  P(d,-9,8,9,8,10,14,7,21,-7,21,-10,14);
  B(base,-8,10,17,8);B(s,4,10,4,8);B(hi,-7,10,3,7);
  M(q=>{
   const big=[5,6,9,15,16,19].includes(id);
   if(!side||icon)B(s,8,12,6,6);
   if(big||id===1||id===14){
    P(d,6,10,10,6,15,8,17,14,11,16,7,14);P(m,7,10,10,7,14,9,16,13,11,14,7,13);
    L(l,9,8,14,9,2);L(id===1?s:b,9,13,15,12);
    if(id===6||id===15)P(id===6?l:b,12,9,17,3,15,12);
    if(id===9)L(q===1?blood:g,10,7,12,11);
   }else{
    O(d,10,12,4);O(base,10,11,4,3);L(hi,8,9,12,9);
    if(id===4){B(bone,11,6,2,4);O(m,12,6,4,2);B(g,11,5,2)}
    if(id===13)skull(11,11,4);
    if(id===12)O(bone,13,11,2);
    if(id===18)B(a,10,8,4,2);
    if(id===10)P(s,6,10,14,7,13,12,17,15,11,14,10,17);
   }
   if([2,3,7,8,12,18].includes(id))L(id===2?l:b,8,9,0,16,2);
   if(id===0||id===1||id===19)L(id===19?b:a,8,10,1,14,2);
   if(id===13||id===10)for(let j=0;j<3;j++)L(l,7,11+j*2,2,13+j*2);
   if(id===14||id===15)for(let j=0;j<3;j++)scale(3+j%2*3,9+j*3);
  });
  B(d,-8,18,17,3);B(id===4?b:rust,-7,18,15);B(gold,-2,18,5,2);B(d,-1,19,3);
  if(id===0){B(bone,-3,9,7,4);L(s,-6,9,6,18,2)}
  if(!back){
   if([5,6,7,8,9,12,14,15,16,19].includes(id))G(id===8||id===14?blood:g,f,13,3);
   if(id===11){O(ink,f,13,5);H(g,f,13,8,2,-2);H(b,f,13,6,4,-2)}
   if(id===13)G(safe?ice:blood,f,14,2+Math.max(wave,0));
   if(id===17){O(d,f,13,6);H(b,f,13,6,5);if(!safe)eye(f,13,4);else G(l,f,13,3)}
   if(id===16||id===19)M(()=>{for(let j=0;j<3;j++)L(b,3,13,7,10+j*3)});
  }
  return;
 }
 const pairs=slot===4&&icon?[1]:[-1,1];
 for(const q of pairs){
  c.save();
  const step=R(walk*q);
  if(slot===4){
   if(side&&q!==-side){c.restore();continue}
   c.translate((side?1:11*q)+(side?step:0),17+(side?0:step));
   c.scale(q,1);
   if(id===12&&q===(back?-1:1)){O(a,2,2,5);O(b,3,1,4);P(b,3,3,6,-5,8,0,6,5,0,7);B(d,4,-1,2,4);L(bone,6,-3,7,0)}
   else{
    B(d,-4,-1,9,7);B(base,-3,-1,7,6);B(hi,-3,0,2,4);B(d,-4,4,8,2);
    B(base,-5,1,3,3);B(hi,-5,1,1,2);
    for(let j=-3;j<=3;j+=2){B(id===13||id===10?bone:base,j,3,1,3);if([10,14,15,17].includes(id))B(id===14?g:l,j,5,1,3)}
    B(d,-4,-3,9,3);B(id===0?bone:hi,-4,-3,9);B(cloth?s:a,-4,-2,9);
    if(id===0||id===2)for(let i=0;i<2;i++)L(id===0?bone:b,-3,1+i*2,2,i*2);
    if(id===4)O(m,3,-3,2);
    if(id===17&&!safe)eye(1,1,2);
    else if(id>=5)G(id===18?l:g,0,-1,1);
    if(id===11)H(g,0,0,6,2,-2);
   }
  }else{
   c.translate(side?q*2+step:q*5,side?Math.min(step,0):step);
   c.scale(side?-1:q,1);
   const leg=id===4?a:id===0?"#926049":id===1||id===3?a:id===10?s:m;
   if(slot===2){
    B(d,-5,19,10,9);B(leg,-4,20,8,7);B(s,-4,21,2,6);B(hi,1,21,2,4);
    if(robe||id===5||id===10||id===12){
     P(d,-5,19,4,19,8,27,1,28,-5,25);P(leg,-5,19,4,19,7,26,2,27,-5,24);
     L(hi,2,20,4,25,2);L(id===5?b:g,1,26,6,25);
    }else if(id===0||id===1){B(d,-3,23,7);B(b,0,23,3)}
    else scale(0,22,base,hi);
    if(id===13||id===17){B(d,-4,20,8,8);for(let i=0;i<3;i++)L(i%2?hi:base,i*2-2,20,i*2-3,27)}
    if(id===11||id===15)S(g,0,23,1);
   }else{
    const K=id<4?rust:id===10?d:base;
    B(d,-4,25,8,6);B(K,-3,25,6,5);B(d,-3,28,10,4);B(K,-3,28,9,3);B(hi,2,28,3);
    B(id===0?s:hi,-4,25,8);B(d,-3,30,9);
    if(id===2){B(bone,-3,25,6,4);B(a,-3,29,9);L(d,-2,26,3,28)}
    if(id===4||id===6)for(let j=-3;j<4;j+=2)O(j%3?hi:base,j,25,1);
    if([10,13,14,15].includes(id))for(let j=0;j<3;j++)L(id===14?g:bone,j*3-1,28,j*3,30);
    if([5,7,8,9,12,16,18,19].includes(id))G(id===18?b:g,0,26,1);
    if(id===11||id===17){B(d,-3,26,6,2);H(id===11?g:b,0,28,6,2,-1)}
   }
  }
  c.restore();
 }
}
function canvas(n){
 const e=document.createElement("canvas");e.width=e.height=n;return e;
}
const tileCache=new Map();
export function layer(id,slot,pose){
 const {t,back,side,walk,safe,icon,burst}=pose;
 const motion=id>=20&&slot<2||slot===5||slot===0&&[12,17,18].includes(id)||slot===1&&id===13;
 const key=[id,slot,back,side,slot>=2&&slot<=4?walk:0,safe,icon,motion?R(t*10)%126:0,slot===5?R(burst*10):0].join("/");
 if(tileCache.has(key))return tileCache.get(key);
 const e=canvas(80),c=e.getContext("2d",{willReadFrequently:true});c.translate(40,36);
 part(c,id,slot,pose);
 // Quantize rotated edges to the nearest opaque cluster before inking.
 const pixels=c.getImageData(0,0,80,80);
 for(let k=3;k<pixels.data.length;k+=4)pixels.data[k]=pixels.data[k]<110?0:255;
 c.putImageData(pixels,0,0);
 const result=canvas(80),ctx=result.getContext("2d");
 for(const [x,y] of [[1,0],[-1,0],[0,1],[0,-1]])ctx.drawImage(e,x,y);
 ctx.globalCompositeOperation="source-in";ctx.fillStyle=ink;ctx.fillRect(0,0,80,80);
 ctx.globalCompositeOperation="source-over";ctx.drawImage(e,0,0);
 if(tileCache.size>360)tileCache.delete(tileCache.keys().next().value);
 tileCache.set(key,result);return result;
}
export function icon(id,slot,safe=false){
 const tile=layer(id,slot,{side:0,walk:0,icon:true,safe,t:0,burst:0});
 const data=tile.getContext("2d").getImageData(0,0,80,80).data;
 let x=80,y=80,X=0,Y=0;
 for(let i=0;i<6400;i++)if(data[4*i+3]){
  x=Math.min(x,i%80);y=Math.min(y,Math.floor(i/80));X=Math.max(X,i%80);Y=Math.max(Y,Math.floor(i/80));
 }
 const w=X-x+1,h=Y-y+1,scale=Math.min(3,36/Math.max(w,h));
 const out=canvas(40),c=out.getContext("2d");c.imageSmoothingEnabled=false;
 const u=R(w*scale),v=R(h*scale);
 c.drawImage(tile,x,y,w,h,R((40-u)/2),R((40-v)/2),u,v);return out;
}
// Uses the same coordinates in the wardrobe and the walking hero.
export function accents(c,id,t,season,paired,cycle){
 const d=designs[id],full=d?.group==="seasonal";
 if(!cycle&&!full&&!paired)return;
 const {box:B,line:L,star:S,oval:O}=brush(c);
 const colors=["#ffadce","#ffe564","#fb7931","#c7faff"];
 const i=["Spring","Summer","Autumn","Winter"].indexOf(d?.family);
 function mote(j,x,y){
  const k=colors[j];
  if(j===0){B(k,x-1,y,3);B(k,x,y-1,1,3);B(white,x,y)}
  if(j===1)S(k,x,y,2);
  if(j===2){L(k,x-1,y+1,x+1,y-1);B(gold,x+1,y)}
  if(j===3){B(k,x,y,2,2);B(white,x,y)}
 }
 if(cycle)for(let j=0;j<4;j++)mote(j,20*cos(t+j*1.57),12+14*sin(t+j*1.57));
 if(d?.group==="boss"&&paired){
  const [,s,m,l,,b,g]=d.p;
  const {ring:H,line:L,gem:G}=brush(c);
  const wave=R(sin(t*5)*2);
  for(let j=0;j<6;j++){
   const u=(t+j/6)%1,x=R(-21+21*u),y=R(12+3*sin(u*7)),z=R(18-30*u),a=u*6.28;
   switch(d.key){
    case "crownslayer":L(b,x,y,x+4,12+3*sin(a+1));O(g,x,y-1,1);break;
    case "ironjaw-enforcer":O(j%2?g:l,-17+wave,12-12*u,1+j%2);break;
    case "the-wishbound":H(g,x,z,2,2);B(b,x,z+2,1,4);break;
    case "grumwicks-greed":O(gold,x,z-10,1,2);break;
    case "gravebreaker":O(g,-21*u,y-4,2);B(l,-21*u,y-3,1,3);break;
    case "the-last-pallbearer":H(j%2?l:g,x,13-5*u,2,2);break;
    case "the-choir-of-flesh":L(g,x,y,x,y-5+wave);O(b,x-1,y,1);break;
    case "vareths-eternal-reign":L(l,-20+7*cos(a),9+5*sin(a),-16+7*cos(a),7+5*sin(a),2);break;
    case "fangharvester":O(g,-20+wave,4+18*u,1,2);break;
    case "mireborn-sentinel":L(g,-19+3*cos(a),z,-19+3*cos(a+1),z-5);break;
    case "the-evergrowing":L(b,x,12,x-5,y+wave,2);break;
    case "vythrassas-brood":if(j<3)H(g,(j-1)*23,j===1?12:-4,4+wave,4+wave);break;
    case "giantsbane":G(l,x,20-8*sin(a),2);break;
    case "the-aurora-warden":H(j%2?g:b,-10,10,13,3,6*cos(a),7);break;
    case "the-frozen-star":S(g,-10+10*cos(a),12+6*sin(a),1);break;
    case "haldreks-dominion":S(l,x,z,2);S(g,-x,z-5,1);break;
    case "hellforged-executioner":L(g,-17,y,-17+9*cos(a),y+8*sin(a));break;
    case "the-ashen-commander":B(g,-24+8*u,z,1,3);B(b,24-8*u,z,1,3);break;
    case "the-siege-vessel":H(g,-20+wave,z,2,3);break;
    case "azraths-ascension":L(b,x,y,x+2,y-6+wave,2);B(g,x,y,2,2);break;
    case "the-dawnslayer":S(g,-19,15-18*u,j===0?4:1);break;
    case "starwing-valkyrie":S(g,x,12-18*sin(a/2),1);break;
    case "the-astral-parasite":O(g,-20,11,4,3+wave);B(s,-21,9,2,5);break;
    case "orionis-reborn":L(l,-19,13,0,-13);L(l,0,-13,21,11);S(g,x,13-26*u,1);break;
   }
  }
 }
 if(!full&&paired&&d.group!=="boss"){
  const {ring:H,line:L,gem:G}=brush(c);
  const [,,m,l,,b,g]=d.p;
  if(d.group==="tutorial"){S(g,-6,9,1);return}
  const index=designs.indexOf(d);
  for(let j=0;j<6;j++){
   const u=(j/6+t*.65)%1,x=R(-20*(1-u)),y=R(10+5*sin(u*6.28));
   if(d.group==="legacy"){S(j%2?g:b,x,y,1);continue}
   switch(d.mark){
    case "sun":case "cross":H(g,-6,0,17,15,4,5);S(b,x,y,2);break;
    case "eye":case "soul":O(g,x,y,2);B(m,x,y-1,1,3);break;
    case "star":case "moon":L(l,x,y,x+3,y-4);S(g,x,y,2);break;
    case "lotus":case "leaf":O(j%2?b:l,x,y,1,3);break;
    case "wave":case "fire":L(b,x,y,x+2,y-6,2);B(g,x,y-4);break;
    default:G(g,x,y,2);
   }
   if(j===0)S(g,-18,10+R(6*sin(t+index)),2);
  }
 }
 if(!full)return;
 const g=d.p[6];
 for(let j=0;j<(d.family===season?6:2);j++){
  const y=((t*7+j*17)%36)-10;
  mote(i,(j%2?1:-1)*(17+3*cos(t+j)),y);
 }
 if(paired){
  for(let n=0;n<4;n++){
   const a=(t+n/4)%1,x=-19+18*a,y=11-7*sin(a*3.14);
   if(d.mark==="wave")O(g,x,y+2*sin(t*5+n),1);
   else if(d.mark==="lantern"||d.head==="pumpkin"){O(g,x,y,2,2);B(white,x,y)}
   else mote(i,x,y);
  }
 }
}
export function render(el,look,{dir=0,t=0,walking=false,safe=false,fx=true,burst=0,weapon=null,season=""}={}){
 const c=el.getContext("2d"),side=[0,1,0,-1][dir],back=dir===2;
 const id=look[0],set=id>=0&&look.every(x=>x===id),active=set&&fx;
 t=R(t*10)/10;
 const walk=walking?R(2*sin(t*9)):0;
 const pose={side,back,t,walk:side?walk:Math.min(1,Math.max(-1,walk)),safe,burst:active?burst:0};
 const {oval:O,box:B,line:L,star:S,ring:H}=brush(c);
 const [d,s,m,l,a,b,g]=designs[Math.max(0,id)].p;
 c.clearRect(0,0,80,80);c.save();c.translate(40,36);c.imageSmoothingEnabled=false;
 O("#08081d99",0,32,16,3);
 if(active&&burst){
  const r=R(30*burst);
  H(g,0,4,r,r,0,4);H(b,0,4,r+2,r+2,0,7);
  if(id===16||id===19)for(let j=0;j<30;j++)L(g,12*cos(j),4+12*sin(j),r*cos(j),4+r*sin(j));
  if(id===17){O(d,0,-13,r,R(r*.65));O(safe?b:white,0,-13,r-2,R(r*.5));O(g,0,-13,R(r*.49));O(ink,0,-13,R(r*.25))}
  if(id===11){H(g,0,0,36,9,-13);H(l,0,0,36,10,10)}
  if(id===15){
   const y=R(3-19*burst);
   for(const q of [-1,1]){
    L(b,q*10,y,q*26,y-14,3);L(g,q*25,y-12,q*32,y-17,2);
    L(m,q*10,y+3,q*29,y-5,6);L(g,q*12,y+4,q*21,y+1,2);
    O(b,q*19,y+4,3);B(white,q*19,y+3);
   }
   H(g,0,27,30,5,0,6);
  }
  if(id===18){
   const x=R(-22*burst),y=R(4-19*burst);
   L("#27b8a2",x+9,9,x,y,9);O("#52efa0",x,y,6,8);
   L("#5bffb9",x-3,y,x-10,y+5,5);B(ink,x-5,y,3,2);
   L("#81ffe0",x-4,y-6,x-6,y-11,2);L("#81ffe0",x+2,y-6,x+4,y-10,2);
   for(let j=0;j<5;j++)L("#258997",x+5,y+j*2,x+14,y-6+j*3,2);
  }
  if(id===14)for(let j of [-1,1])for(let i=0;i<3;i++){let x=j*(28-i*7),y=-8-i*8;L(m,0,10,x,y,4);O(s,x,y,5);B(g,x-3,y,2);B(g,x+1,y,2)}
 }
 if(active&&id>=20)signature(designs[id],t,burst,safe,brush(c));
 const float=active&&([11,15,16,17].includes(id)||["The Verdant Phoenix","Sovereign of the Tempest","The Keeper of the Longest Night","The Thousand Hands","The Living Spellbook","The All-Seeing Seraph","Soul Shepherd"].includes(designs[id].name));
 const bob=walking?-Math.abs(walk):R(sin(t*2)*.65);
 if(float)c.translate(0,-2+bob);
 if(side===1)c.scale(-1,1);
 function wear(i){
  if(look[i]>=0)c.drawImage(layer(look[i],i,pose),-40,-36+(i===2||i===3?0:bob));
 }
 if(!back)wear(5);
 if(look[2]<0||look[3]<0)for(const q of [-1,1]){B(ink,q*4-4,19,8,11);B("#665776",q*4-3,20,6,9)}
 wear(2);wear(3);
 B(ink,-8,9+bob,17,11);B("#7b4650",-7,10+bob,15,9);
 if(look[4]<0)for(const q of [-1,1])O("#eeae7b",side?1:q*11,19+bob,3);
 wear(1);
 if(back)wear(5);
 wear(4);
 const x=side?-4:0;
 c.save();c.translate(0,bob);
 if(id!==18){
  if(id<0){O(ink,0,0,12,10);O("#633042",0,-1,11,9)}
  else {O(ink,0,3,10,7);O("#e3a372",0,3,9,6)}
  if(!back){
   O("#b76755",x,2,9,7);O("#ffcd91",x-1,2,8,6);
   for(let q of side?[-1]:[-1,1]){
    let u=x+q*5;B(ink,u-1,1,3,t%4===3?1:4);B(white,u,2);B("#df8267",u-2,5,4);
   }
   B("#984747",x-1,6,3);
   if(id<0){for(let j=-3;j<=3;j++)L("#793645",x+j*2,-5,x+j*2-2,-2+j%2,2)}
  }
  if(back&&id>=0)O(designs[id].p[1],0,3,9,6);
 }
 c.restore();wear(0);
 if(active){
  if(id===11){H(g,0,14,15,3,-3);O(b,15,11,2)}
  if(id===18){H("#62ffb7",0,9,8,2);O(g,0,8,3,1)}
  const n=(id<4||designs[id].tier==='Common'?1:id<6||designs[id].tier==='Uncommon'?4:10)+R(burst*26);
  for(let j=0;j<n;j++){
   const h=(j*17+t*(id===6?8:13))%52;
   let u=R((16+j%12+burst*6)*cos(j*7+t*.7)),v=R(id===6?h-21:31-h);
   if(id<4){u=-8;v=R(10+bob);if(sin(t*3)<.4)continue}
   if(id===7||id===8||id===10||id===15)u=(j%2?1:-1)*(19+R(7*sin(j+t)));
   if(id===8&&j%3===1){B(ink,u-3,v-1,7);B(b,u,v);B(ink,u-2,v,5)}
   else if(id===10&&j%3===1){B(white,u,v);B(white,u+3,v)}
   else if(id===7||id===13||id===12||id===18){L(id===18?"#66ff9a":g,u,v,u+1,v-2);B(white,u,v)}
   else if(j%4===0)S(id===9&&u>0?blood:g,u,v,1+(j%3===0?1:0));
   else B(j%2?l:g,u,v,1,id===9?3:1);
  }
 }
 if(active)accents(c,id,t,season,!!weapon,false);
 if(weapon)c.drawImage(weapon,-37,0+bob,32,32);
 c.restore();
}
