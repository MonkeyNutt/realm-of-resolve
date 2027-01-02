import {catalog} from "./armor-catalog.mjs";
import {patterns} from "./armor-patterns.mjs";

const ink="#100d22",snow="#fff6da",gold="#ffc951",bone="#e4c798",sea="#4ad7ee";
const {sin,cos,round:R}=Math;
const has=(x,list)=>list.split(" ").includes(x);
function shade(hex,f){
 return "#"+hex.match(/../g).map(x=>{
  const n=parseInt(x,16);
  return R(f>1?n+(255-n)*(f-1):n*f).toString(16).padStart(2,"0");
 }).join("");
}
export function collection(){
 return catalog.filter(([id])=>patterns.has(id)).map(([key,name,tier,group,family,source,weapon])=>{
  const [origin,head,back,mark,dyes,action,lore,resonance,parts]=patterns.get(key);
  const [main,trim,light]=dyes.split(" ");
  const p=[shade(main,.33),shade(main,.61),"#"+main,shade(main,1.52),shade(trim,.56),"#"+trim,"#"+light];
  return {parts,key,name,tier,group,family,weapon,origin,head,back,mark,p,action,lore,resonance,effect:action.split(" — ")[0]};
 });
}

// All cuts use the shared head/shoulder/hand/foot anchors from armor-art.
// Components in local mirrored coordinates are drawn once for each anatomical side.
export function weave(c,D,slot,{back,side,t,safe,walk,burst,icon},brush){
 const {head:h,back:k,family,mark,group,tier}=D;
 const [d,s,m,l,a,b,g]=D.p;
 const {box:B,line:L,oval:O,poly:P,gem:G,star:S,ring:H,mirror:M}=brush(c);
 const wave=R(sin(t*3)),f=side?-4:0;
 const plate=group==="boss"||has(family,"Knight Paladin Juggernaut Dragonplate Samurai Gladiator")||has(h,"ray wing guard");
 const robe=has(family,"Mage Cleric Archmage Monk Necromancer Occultist Royal")||has(k,"ribbons petals stars");
 const wild=has(family,"Berserker Druid")||has(h,"bull tree stag");
 const cursed=has(h,"skull jaw death flesh oni sack eye")||has(k,"tendrils cross");
 const rich=tier!=="Common"&&tier!=="Uncommon";
 function eye(x,y,r=3){
  if(safe){G(g,x,y,r);return}
  O(ink,x,y,r+1,r);O(snow,x,y,r,Math.max(1,r-1));O(g,x+wave,y,r-1);B(ink,x+wave,y-r+1,1,2*r-1);B(snow,x-1,y-1);
 }
 function bloom(x,y,r=2){
  for(let i=0;i<5;i++)O(i%2?b:l,x+cos(i*1.26)*r,y+sin(i*1.26)*r,r-1);
  O(g,x,y,1);B(snow,x,y);
 }
 function skull(x,y,r=4){
  O(ink,x,y,r+1);O(bone,x,y,r);B(snow,x-2,y+2,5,3);
  for(const q of [-1,1]){B(ink,x+2*q-1,y,2,2);B(d,x+q,y+4)}
 }
 function crest(x,y){
  if(has(mark,"eye mouth"))eye(x,y);
  else if(has(mark,"wood leaf feather")){P(b,x-4,y+2,x-2,y-2,x+4,y-4,x+2,y+2);L(g,x-3,y+3,x+3,y-3)}
  else if(has(mark,"rose lotus"))bloom(x,y);
  else if(mark==="bone")skull(x,y,3);
  else if(has(mark,"frost star bolt")){S(g,x,y,4);if(mark==="frost")for(let q of [-1,1])L(l,x-2,y-2*q,x+2,y+2*q)}
  else if(mark==="cross"){B(g,x-1,y-4,3,9);B(g,x-4,y-2,9,3);B(snow,x,y)}
  else if(has(mark,"gear coin sun honey")){H(b,x,y,4,4);O(g,x,y,2);B(snow,x-1,y-1)}
  else if(mark==="moon"){O(g,x,y,4);O(d,x+2,y-1,3)}
  else if(has(mark,"stripe claw stitch"))for(let i=-2;i<=2;i+=2)L(i?b:g,x+i-1,y+2,x+i+1,y-2);
  else if(has(mark,"fire blood venom tear soul potion")){O(b,x,y+1,3);L(b,x-1,y,x+1,y-4,2);G(safe&&mark==="blood"?sea:g,x,y+1)}
  else if(mark==="note"){O(g,x-2,y+2,2);B(g,x,y-4,1,7);B(g,x,y-4,4)}
  else if(mark==="wave")for(let j=-4;j<=4;j++)B(g,x+j,y+sin(j),1,2);
  else G(g,x,y,3);
 }
 function spike(x,y,u,v,col=b){
  P(a,x-2,y,x+2,y+2,u,v);L(col,x,y,u,v);
 }
 function feather(x,y,u,v,col=b){
  P(a,x,y+2,u,v,u-2,v+6,x,y+5);L(col,x,y+1,u,v,2);L(l,x,y+2,u-3,v+4);
 }
 function stream(x,y,length,j,col=m){
  for(let i=0;i<length;i++){
   const u=x+R(sin(t*2+i*.27+j)*4),n=R(5-4*i/length);
   B(d,u-1,y+i,n+2,2);B(col,u,y+i,n);B(i%4?l:g,u,y+i);
  }
 }
 function antlers(){
  M(()=>{
   L(a,6,-3,16,-13,3);L(b,6,-4,17,-15,2);L(b,17,-13,14,-23,2);
   L(l,15,-12,22,-17,2);L(b,11,-8,10,-18,2);L(l,20,-14,24,-13);
   if(h==="branch")for(const x of [11,16,21])bloom(x,-14-x%4);
   if(mark==="lantern"){L(gold,20,-15,20,-9);B(a,18,-10,5,6);B(g,19,-9,3,4)}
  });
 }
 if(slot===0){
  if(side)c.scale(.85,1);
  const hood=has(h,"hood beak mask blind goggles porcelain blank shadow rift flesh");
  const open=has(h,"band scarf bow collar circlet flower lotus");
  const hat=has(h,"brim tilted wizard crooked cone tricorn top straw paper flame scholar knit");
  if(hood||plate||wild||has(h,"skull death fox sack hive crystal moon clock disk snakes candle eye phoenix coral")){
   O(s,0,-2,12,9);O(m,-2,-4,10,7);O(l,-4,-7,6,3);
   if(!back)B(d,-10,-3,21,8);
   M(()=>{P(s,8,-7,13,-3,14,8,9,10,7,2);L(m,10,-5,12,7,2)});
  }
  if(hood){
   P(s,-13,3,-10,-9,3,-15,10,-11,13,3,3,-6);
   L(l,-11,-4,2,-13,2);L(b,-11,2,1,-6);L(b,1,-6,11,1);
   if(h==="hood"&&!back){B(m,-10,-5,20,2);c.clearRect(-8,-2,16,9)}
  }
  if(open||h==="wrap"){
   if(h==="wrap"&&!back){O(s,0,4,10,6);L(m,-9,2,7,6,2);L(l,-9,4,4,8)}
   B(a,-12,-6,25,5);B(b,-11,-6,22,3);B(l,-9,-6,11);
   if(h==="band"||h==="scarf"){L(a,9,-4,16+wave,6,3);L(b,9,-4,16,0,2)}
   if(h==="collar"){B(s,-11,5,22,4);for(let x=-8;x<=8;x+=4)B(l,x,6,2,2)}
   if(h==="flower"||h==="lotus")for(let i=-2;i<=2;i++)bloom(i*5,-6+Math.abs(i));
   else if(h==="bow")M(()=>{P(b,0,-4,7,-8,8,-2);L(g,1,-4,7,-5)});
   else if(h==="circlet")G(g,f,-4);
  }
  if(hat){
   if(has(h,"wizard crooked paper flame")){
    P(s,-12,-4,-5,-18,6,-23,16,-15,6,-17,11,-4);
    P(m,-12,-4,-4,-17,6,-23,1,-14,4,-4);
    L(l,-10,-6,-3,-18,2);L(b,-10,-8,9,-8,3);
    if(h==="paper")for(let i=0;i<4;i++)B(a,-2,-17+2*i,4+i);
    if(h==="flame"){spike(6,-15,2,-26,g);spike(4,-16,9,-24)}
    S(g,13,-16);
   }else if(h==="cone"||h==="straw"){
    P(m,-18,-3,0,-15,18,-3);for(let j=-15;j<16;j+=3)L(j%2?b:l,0,-14,j,-4);
    if(h==="straw")bloom(12,-6,3);
   }else if(h==="top"){B(s,-10,-20,20,17);B(m,-9,-19,14,15);B(l,-8,-19,3,10);B(b,-10,-10,20,4)}
   else if(h==="tricorn"){P(s,-18,-12,-8,-9,0,-16,8,-9,18,-12,12,-2,-12,-2);L(b,-17,-12,0,-8);L(b,0,-8,17,-12);skull(0,-9)}
   else if(h==="scholar"){P(m,-17,-9,1,-15,17,-9,0,-4);L(gold,14,-8,14,2);B(b,13,1,3,4)}
   else {O(m,0,-6,12,7);O(l,-3,-9,7,3);B(b,-11,-7,23,3)}
   O(s,0,-4,h==="knit"?13:17,2);L(h==="knit"?snow:l,-14,-5,13,h==="tilted"?-9:-4,2);
   if(h==="knit"){O(snow,4,-14,4);B(snow,-12,-6,24,4)}
   if(h==="tilted"){P(snow,6,-6,8,-16,14,-14,11,-5);B(b,9,-12,3,4)}
   if(mark==="leaf"||mark==="wave")bloom(9,-8);
   if(!back&&h==="top"){P(snow,-10,-1,11,-1,6,5,0,3,-6,5);B(d,-6,1,3);B(d,4,1,3)}
  }
  if(has(h,"visor nasal guard bucket furnace dome plume castle death spire wing ray crescent crest bolt horn clock")){
   O(s,0,-4,12,8);O(m,-2,-5,10,6);O(l,-5,-7,5,3);B(b,-12,-4,25,2);
   if(!back&&h!=="dome"){
    P(d,-10,-2,10,-2,9,6,0,10,-9,6);B(g,f-7,0,14,2);
    M(()=>{P(m,1,3,11,1,8,7,1,10);L(l,3,4,9,2)});
    if(h==="bucket"||h==="furnace"||h==="guard")for(let i=-6;i<7;i+=3)B(h==="furnace"?g:d,i,4,1,3);
    if(h==="nasal"){c.clearRect(-9,0,18,10);B(m,-2,-6,4,11)}
    B(l,f-1,-9,2,12);
   }
   if(h==="castle")for(let i=-2;i<=2;i++)B(m,i*5-2,-15,4,8);
   if(h==="plume"){for(let i=0;i<11;i++)L(i%2?a:b,0,-10,-4+i*2,-21+R(i*i/8),2)}
   if(h==="crest")for(let i=-3;i<4;i++)spike(i*2,-9,i*4,-20+Math.abs(i)*3);
   if(h==="crescent")M(()=>{L(b,0,-8,12,-13,3);spike(12,-13,16,-22)});
   if(h==="wing")M(()=>{for(let i=0;i<3;i++)feather(7,-6+i*3,17,-15+i*4)});
   if(h==="ray"||h==="spire")for(let i=-3;i<=3;i++)spike(i*3,-8,i*(h==="ray"?6:4),-22+Math.abs(i)*2);
   if(h==="bolt")M(()=>{L(g,7,-4,16,-13,3);L(b,16,-13,12,-13,2);L(g,12,-13,19,-21,2)});
   if(h==="clock"){O(a,f,-2,9);H(g,f,-2,8,8);L(l,f,-2,f+6*cos(t),-2+6*sin(t));L(g,f,-2,f,-7)}
  }
  if(h==="crown"||h==="death"){
   B(a,-11,-8,23,6);for(let i=-2;i<=2;i++){spike(i*5,-6,i*6,-17+(i%2)*3);G(g,i*5,-9)}
   B(b,-11,-5,22,2);if(h==="death"&&!back)skull(f,1,7);
  }
  if(has(h,"wolf bear lion bull fox jaw fang dragon hawk raven beak oni tusk")){
   const bird=has(h,"hawk raven beak");
   M(()=>{
    if(!bird)P(b,4,-6,12,-17,12,-2);
    if(h==="lion"||bird||h==="wolf")for(let i=0;i<5;i++)feather(6,-7+3*i,16-i,-12+6*i,i%2?b:m);
    if(h==="bear")O(b,10,-8,5);
    if(has(h,"bull oni dragon tusk")){L(a,9,-6,17,-10,5);spike(18,-8,21,-20,bone)}
   });
   O(m,0,-2,12,9);O(l,-3,-5,8,5);
   if(!back){
    for(const q of [-1,1]){L(d,f+q*3,0,f+q*9,-3,3);B(g,f+q*6,-1,2,2)}
    if(bird)P(b,f-4,1,f+3,1,f+(side?-9:0),11);
    else{
     O(s,f,5,7,5);B(d,f-5,5,11,3);B(l,f-3,2,7,2);
     for(const q of [-1,1])spike(f+q*5,6,f+q*(h==="tusk"?10:4),h==="tusk"?-2:10,bone);
     if(h==="oni")L(gold,-5,7,6,7);
    }
   }
  }
  if(has(h,"branch stag tree thorn"))antlers();
  if(h==="tree"){M(()=>{for(let i=0;i<6;i++)O(i%2?b:m,i*3,-13+R(2*sin(i)),6)});B(a,-3,-16,7,11)}
  if(h==="thorn")M(()=>{for(let j=0;j<4;j++)spike(9,j*3-8,14+j,-13+j*4)});
  if(h==="horn")M(()=>spike(9,-4,16,-17));
  if(h==="hive")for(let j=0;j<4;j++){O(a,0,-4-j*3,13-j*2,3);O(m,0,-5-j*3,12-j*2,2)}
  if(h==="candle")for(let j=-2;j<=2;j++){B(b,j*4,-14,3,9);O(g,j*4+1,-16+wave,1,2)}
  if(h==="coral")M(()=>{
   P(s,5,-5,9,-20,12,-14,20,-19,16,-8);
   L(b,6,-5,11,-14,2);L(b,11,-11,17,-14,2);B(g,10,-16,2,3);
   L(l,12,-6,19,-10);L(g,14,-8,17,-9);
  });
  if(h==="snakes")M(()=>{for(let j=0;j<3;j++){
   const x=4+j*4+wave;L(s,6,-5,x+2,-15+j,3);L(b,x+2,-15+j,x+6,-13+j,2);O(m,x+6,-13+j,2);B(g,x+7,-14+j)
  }});
  if(h==="ice"||h==="crystal"||h==="rift")for(let i=-2;i<=2;i++){G(i%2?b:g,i*6,-15+Math.abs(i)*2+wave,3);L(l,i*6,-12+Math.abs(i)*2,i*5,-5)}
  if(h==="moon"){O(b,0,-13,9);O(d,4,-16,8);S(g,5,-13)}
  if(h==="halo"||h==="disk"){H(b,0,-7,16,13);H(l,0,-7,14,12);for(let j=0;j<6;j++)eye(15*cos(j*1.047),-7+13*sin(j*1.047),2)}
  if(h==="phoenix")M(()=>{for(let j=0;j<5;j++)feather(3,-6+j,9+j*2,-19+j*2,j%2?b:g)});
  if(group==="boss"){
   if(has(k,"throne rags")||D.key==="crownslayer"){
    B(a,-11,-12,23,7);B(b,-10,-11,21,4);
    for(let j=-2;j<=2;j++){spike(5*j,-10,6*j+2,-21+Math.abs(j)*2+(k==="flags"&&j===1?6:0),b);G(g,5*j,-9,1)}
   }
   if(k==="throne")M(()=>{P("#78ac42",9,-3,20,-7,14,3);P(gold,6,6,8,2,9,8)});
   if(!back&&has(h,"skull death")){
    const wyrm=k==="feathers",jaw=k==="neck",royal=k==="rags";
    const ivory=wyrm?gold:royal?l:bone;
    P(ivory,-8,-5,8,-5,7,3,4,4,4,8,-4,8,-4,4,-7,3);
    M(()=>{
     P(ink,1,0,7,-3,6,2,2,3);B(g,3,0,2,1);
     L(a,8,-5,7,2);L(snow,2,-1,6,-4);
     if(jaw)P(snow,3,4,7,3,4,12);
     if(wyrm){P(b,5,-5,17,-18,11,-4);L(l,6,-5,15,-16)}
     if(royal){L(g,5,1,11,-3,2);L(g,11,-3,13,-10)}
     if(k==="cannons")B(d,6,3,4,6);
    });
    B(d,-1,3,2,2);B(d,-4,6,9,1);for(let x=-3;x<=3;x+=2)B(a,x,6,1,3);
   }
   if(k==="faces")M(()=>skull(10,-4,5));
   if(k==="neck")M(()=>{P(bone,6,2,11,2,8,11);spike(7,-6,17,-14,b)});
   if(k==="cobra"&&!back)eye(f,-5);
   if(k==="storm"&&!back)for(let j=-3;j<=3;j++)spike(j*3,4,j*2,17-2*Math.abs(j),j%2?b:l);
   if(k==="crystal"){H(g,0,-1,14,14);H(l,0,-1,13,13)}
   if(k==="flags"&&mark==="fire")for(let j=0;j<8;j++)L(j%2?d:b,0,-8,2*j,-22+j,3);
   if(k==="blades"||k==="torn")M(()=>{P(b,7,-7,14,-13,18,-23,18,-11,11,-2);L(g,10,-8,15,-13)});
   if(!back&&has(h,"bull jaw hood snakes"))M(()=>L(g,3,1,8,-1,2));
  }
  if(!back){
   if(h==="blind"){B(b,-12,-2,25,6);B(l,-11,-1,19);L(a,10,0,17,9,2)}
   if(h==="goggles"||h==="scholar")for(let q of [-1,1]){O(a,f+q*5,0,5,4);O(g,f+q*5,0,3);B(snow,f+q*5-2,-2,2,2)}
   if(h==="skull"&&group!=="boss")skull(f,0,9);
   if(h==="eye"||h==="disk")eye(f,0,8);
   if(has(h,"blank porcelain flesh sack mask shadow")){
    P(h==="blank"||h==="porcelain"?snow:m,f-10,-5,f+10,-5,f+7,6,f,11,f-7,6);
    if(h!=="blank")for(let q of [-1,1])L(h==="shadow"?g:d,f+q*3,1,f+q*7,-1,2);
    if(!safe&&(h==="sack"||h==="flesh"||h==="blank"&&wave===1)){
     L(d,f-6,4,f,7);L(d,f,7,f+6,4);for(let i=-2;i<=2;i++)B(d,f+i*2,6-Math.abs(i),1,3)
    }
    if(h==="sack"){P(d,-15,-5,-4,-19,10,-23,4,-17,13,-5);B(b,-15,-7,31,2)}
   }
   if(has(h,"stag tree ice crystal thorn rift candle moon phoenix hive")){B(d,f-8,-2,16,6);B(g,f-6,0,3,2);B(g,f+3,0,3,2)}
   if(h==="coral"||h==="phoenix"){
    for(const q of [-1,1]){
     L(g,f+q*3,1,f+q*7,-1,2);L(b,f+q*9,0,f+q*5,6,2);
    }
    P(b,f-3,1,f+3,1,f,7);L(g,f,1,f-1,5);
   }
   if(h==="sack")for(const q of [-1,1])B(g,f+q*5,0,2,1);
   if(h==="stag")P(m,-6,2,6,2,2,10,-3,10);
   if(h==="halo")M(()=>{for(let i=0;i<3;i++)feather(-3,i*3,11,-7+i*3,snow)});
   if(rich&&!hat&&h!=="blank")G(h==="eye"?b:g,f,-7,2);
  }
  return;
 }
 if(slot===5){
  if(k==="seraph")c.scale(1,.78);
  c.translate(side?10:0,10);if(side)c.scale(.62,1);
  if(k==="portal"||k==="rings"){O(d,0,-3,24,23);H(b,0,-3,24,23);H(g,0,-3,20,20,0,4);for(let i=0;i<9;i++)eye(22*cos(i*.698),-3+22*sin(i*.698),3)}
  if(k==="book"){M(()=>{P(a,0,1,22,-14,22,17,0,20);P(snow,1,1,20,-11,20,15,1,18);for(let j=0;j<6;j++)L(s,4,2+j*2,17,-5+3*j)});G(g,0,9)}
  if(k==="chest"||k==="pack"){B(d,-13,-1,27,20);B(m,-12,0,25,17);O(s,0,3,12,6);B(b,-12,6,25,2);B(b,-8,0,2,17);B(b,7,0,2,17);crest(0,7);return}
  if(k==="cross"){B(a,-2,-21,5,44);B(a,-27,-7,55,5);B(l,-26,-6,52);M(()=>{L(b,20,-5,18,9);O(g,18,10,3);O(ink,16,-10,5,3);B(g,19,-11)})}
  M(q=>{
   if(has(k,"feathers seraph phoenix wings bee")){
    if(k==="bee"){O(b,15,1,10,14);O(l,16,1,8,12);O(g,15,14,8,5);L(m,6,5,19,-7);return}
    const rows=k==="seraph"?3:1;
    for(let z=0;z<rows;z++)for(let j=0;j<7;j++){
     const x=(k==="feathers"?23:31)-2*j-z*2;
     feather(3+j,3+j*2,x,-22+5*j+wave+z*10-(burst*4|0),k==="seraph"?snow:j%3?b:l);
     if(k==="phoenix")S(g,x-4,-17+j*5,1);
    }
   }else if(has(k,"membrane fins bat torn")){
    P(a,4,3,22,-18,31,-15,25,-4,30,12,19,8,16,18,6,13);
    for(let j=0;j<3;j++){P(j%2?b:m,21,-14,9+6*j,10,15+6*j,8);L(l,22,-14,13+6*j,10)}
    L(g,5,5,22,-17,2);L(b,22,-17,30,-16);
    if(k==="torn")for(let i=0;i<5;i++)S(g,10+i*4,i%2*6,1);
   }else if(has(k,"ribbons water shade vines roots reeds ropes tendrils tails mist")){
    for(let j=0;j<4;j++)stream(5+5*j,1-j*3,19+j*2,j,j%2?b:m);
    if(k==="shade"||k==="tendrils")eye(19,2);
    if(k==="vines"||k==="reeds")bloom(20,2);
   }else if(k==="hands"){
    for(let j=0;j<3;j++){const y=-15+14*j+wave;L(a,4,6,20,y,3);L(g,4,6,20,y);O(b,21,y,4);for(let i=0;i<4;i++)B(g,17+i*2,y-8+i%2,1,6)}
   }else if(k==="flags"){
    L(a,14,20,18,-22,2);P(b,18,-20,30,-17+wave,26,2,22,-1,16,1);G(g,22,-10,3);
   }else if(k==="scarf"){
    P(a,0,1,22,6+wave,27,17,17,12,0,8);L(b,2,2,22,8+wave,3);
    for(let i=0;i<3;i++)L(l,20+i,9,22+i*3,15+wave);
   }else if(k!=="book"&&k!=="portal"&&k!=="rings"){
    const x=plate?19:robe?16:14;
    P(a,0,-1,10,0,x+wave,19,x-4,17,8,22,0,18);
    P(b,1,0,9,1,x+wave-2,17,9,15,7,20,1,17);
    L(l,6,1,10,14);L(a,4,4,6,17,2);
    if(k==="split"||k==="rags")P(ink,4,11,9,20,3,18);
    if(has(k,"fur pelt"))for(let j=0;j<5;j++)P(j%2?l:bone,j*4,-1,j*4+4,2,j*4,10+j%3*3);
    if(has(k,"crystal thorn"))for(let j=0;j<5;j++)spike(7+j*2,5+j*3,23,-10+j*6,l);
    if(has(k,"chains beads chain rope"))for(let j=0;j<10;j++)H(j%2?s:b,14+5*sin(j*.35),j*2,2,2);
    if(has(k,"pipes steam")){B(d,13,-12,7,28);B(m,14,-10,4,22);for(let j=0;j<4;j++)B(g,12,-8+j*6,8,2);O(l,15,-17+wave,3)}
    if(k==="bones")for(let j=0;j<4;j++)skull(5+j*3,14-j*4,3);
    if(has(k,"candles lanterns"))for(let j=0;j<3;j++){L(s,9,0,18,5*j);O(a,19,5*j,3);B(g,18,5*j-1,3,3)}
    if(k==="gears"){H(g,14,5,8,8);H(d,14,5,6,6);for(let i=0;i<8;i++)B(m,13+8*cos(i*.785+t),4+8*sin(i*.785+t),3,3)}
    if(has(k,"petals forest"))for(let i=0;i<5;i++)bloom(3+3*i,14-i%2*4);
    if(k==="glass")for(let j=0;j<4;j++)L(j%2?sea:g,1,j*4,12,j*4+5);
    if(k==="stars"){H(l,0,0,25,12,-9);for(let j=0;j<8;j++)S(g,j*3,j%3*5,1)}
    if(k==="storm"){O(s,12,-2,12,6);O(m,21,-4+wave,8,5);L(g,20,-1,16,7,2);L(l,16,7,22,6);L(g,22,6,18,14)}
   }
  });
  if(group==="boss")M(()=>{
   if(k==="throne"){B(a,13,-21,8,36);B(b,14,-20,4,33);G(g,17,-21,4);for(let j=0;j<5;j++)O(gold,15+j*2,14+j%3,3,2)}
   if(k==="coffin"){P(d,0,-29,16,-24,20,-12,15,18,0,22);L(b,1,-28,16,-23,2);L(b,16,-23,19,-12,2);L(l,19,-12,15,18);for(let j=0;j<6;j++)H(g,14+j%2*3,-10+4*j,2,3)}
   if(k==="faces")for(let j=0;j<4;j++)skull(17+j%2*4,-16+j*10+wave,5);
   if(k==="neck"||k==="cobra"){L(a,4,12,21,-2,6);O(m,21,-6,6,9);O(b,21,-6,4,7);eye(21,-8);P(bone,19,-2,21,4,22,-2)}
   if(k==="blades")for(let j=0;j<3;j++){let x=12+6*j,y=-18+4*j+wave;P(b,x-2,y,x+2,y,x,y+24);L(g,x,y,x,y+18);B(l,x-4,y,9,2)}
   if(k==="cannons"){L(d,7,9,20,-16,11);L(b,9,9,22,-16,6);O(a,23,-13,7,6);O(d,23,-13,5,4);O(g,23,-13,3,2)}
   if(k==="tendrils")for(let j=0;j<3;j++)eye(20+j%2*5,-13+j*13+wave,4);
   if(k==="shade")for(let j=0;j<3;j++){H(gold,17+j*3,-7+j*9,2,2);B(gold,17+j*3,-5+j*9,1,6);B(gold,17+j*3,j*9,3)}
  });
  if(has(k,"cloth tabard apron drape scales"))crest(0,8);
  return;
 }
 // Larger folds on icons use the same local silhouettes as the equipped layer.
 if(icon)c.translate(0,slot===1?-20:-40);
 if(icon)c.scale(slot===1?.97:1.22,slot===1?1.5:1.9);
 if(slot===1){
  if(side)c.scale(.76,1);
  P(d,-10,8,10,8,8,20,-8,20);
  B(s,-8,9,17,10);B(m,-7,9,12,9);B(l,-7,10,3,6);
  M(q=>{
   if(plate){
    const w=family==="Juggernaut"?19:16;
    P(d,5,10,11,6,w,9,w,15,10,16);
    P(m,6,10,11,7,w-1,10,w-1,13,11,15);
    L(l,9,8,w-3,9,2);L(b,10,14,w,12);
    if(h==="castle")for(let j=0;j<3;j++)B(m,9+4*j,3,2,5);
    if(has(h,"horn ice crest dragon bull thorn"))spike(13,10,w+2,3);
    if(family==="Samurai"||family==="Dragonplate")for(let j=0;j<3;j++)L(b,2,10+j*3,9,9+j*3);
   }else{
    O(s,10,12,4,5);O(m,10,11,4,4);B(l,8,8,4);
    if(wild)for(let j=0;j<4;j++)spike(7+j*2,10,8+j*3,16+j%2*2);
    if(robe)L(b,8,8,0,17,2);
    if(has(family,"Rogue Assassin Ranger Pirate"))L(b,9,9,1,15,2);
    if(has(k,"forest petals vines"))bloom(11,9,2);
    if(has(k,"bones chains"))skull(11,10,3);
    if(k==="candles")B(g,11,6,2,5);
    if(h==="sack")L(s,10,9,17,18,2);
   }
  });
  B(d,-8,18,17,3);B(b,-7,18,15);B(g,-2,18,4,2);
  if(!back)crest(f,13);return;
 }
 M(q=>{
  if(slot===4&&side&&q!==-side&&!icon)return;
  const hand=slot===4,step=walk*q;
  c.translate(hand?(side?step:11):side?2+step*q:5,hand?17+step:side?Math.min(0,step):step);
  if(hand){
   B(s,-4,-2,9,8);B(m,-3,-2,7,7);B(l,-2,-1,2,4);B(a,-5,-3,11,3);B(b,-5,-3,11);
   B(m,-5,1,2,3);for(let j=-3;j<=3;j+=2)B(wild?bone:l,j,4,1,j%3?3:2);
   if(plate)spike(4,0,7,-4);if(robe)L(b,4,-1,4,5);
   if(rich)G(g,0,1,1);if(mark==="eye")eye(0,1,2);
   if(h==="sack"||wild)for(let i=-2;i<4;i+=2)L(b,i,4,i+2,9);
  }else if(slot===2){
   P(s,-5,19,5,19,6,26,1,29,-4,26);B(m,-3,20,7,7);L(l,2,21,3,25,2);
   if(robe||family==="Samurai"||family==="Gladiator"||wild){
    P(a,-5,19,4,19,9,27,3,28,-5,25);P(b,-3,19,4,19,7,26,3,26,-2,24);
    L(l,1,20,4,26);if(wild)spike(4,24,8,30);
   }else L(b,-3,21,5,24,2);
   if(plate){B(d,0,23,5,4);B(l,0,23,5);B(m,1,24,3,2)}
   if(rich)G(g,2,24,1);
  }else{
   if(side)c.scale(-q,1);
   B(s,-4,25,8,6);B(m,-3,25,6,5);B(d,-3,28,10,4);B(m,-3,28,9,3);B(l,1,28,4);
   B(a,-4,25,9,2);B(b,-4,25,9);B(d,-3,30,10);
   if(wild||family==="Dragonplate")for(let j=0;j<3;j++)L(bone,2*j,28,2*j+2,30);
   if(plate)spike(2,26,6,22);
   if(robe)L(l,-2,26,1,29);
   if(rich)G(g,0,27,1);
  }
  if(icon||rich){
   const y=hand?-2:slot===2?21:25;
   if(has(mark,"rose lotus leaf"))bloom(2,y,2);
   if(has(mark,"fire bolt wave soul"))L(g,0,y,4,y+2);
   if(mark==="bone")B(bone,0,y,3,2);
  }
 });
}

// Short signatures share the same clock as the hero. No RNG or world mutations.
export function signature(D,t,burst,safe,brush){
 const {box:B,line:L,oval:O,ring:H,star:S,gem:G,mirror:M}=brush;
 const [d,s,m,l,a,b,g]=D.p;
 const {head:h,back:k,mark,tier,group}=D;
 if(tier==="Common")return;
 const epic=tier==="Epic",r=R(19+burst*9);
 const rise=R(sin(t*3)*2);
 M(q=>{
  if(has(k,"phoenix seraph stars hands")||h==="ray")H(g,0,0,r,r,0,7);
  if(has(k,"storm pipes steam")||mark==="bolt")for(let j=0;j<4;j++)L(j%2?g:l,r+j%2*4,4*j+rise,r+(1-j%2)*4,4*j+4+rise);
  if(has(k,"petals forest vines")||has(mark,"rose lotus leaf"))for(let j=0;j<4;j++)O(j%2?g:b,18+4*sin(t+j),((j*13+40+t*10)%42)-14,1);
  if(k==="water"||mark==="wave"){H(sea,0,27+rise,24,3,0,5);O(g,r,18+rise,1)}
  if(k==="book"||h==="paper")for(let j=0;j<4;j++){let x=r+sin(t+j*2)*4,y=cos(t+j*2)*14;B(snow,x,y,5,6);B(a,x+1,y+2,3)}
  if(k==="candles"||k==="lanterns"||mark==="soul"){O(b,r,3+rise,2,4);O(g,r,4+rise,1,2)}
  if(k==="beads"||k==="chest"||mark==="coin")for(let j=0;j<6;j++)O(g,r*cos(t+j),9+13*sin(t+j),1);
  if(k==="shade"||k==="mist"||k==="portal"||k==="cross"){B(g,r,3+rise,2);B(g,r+4,3+rise,2)}
  if(h==="stag"&&mark==="lantern"){L(gold,r,-10,r,3);O(g,r,4+rise,2,3)}
  if(group==="divine"){
   const z=R(20+10*burst),y=R(26-53*((t*.55)%1));
   switch(D.family){
    case "Paladin":for(let i=0;i<4;i++){B(l,z-i*4,-18+i*4,3,36);G(g,z-i*4,-19+i*4,2)}break;
    case "Berserker":for(let i=0;i<4;i++){O(b,z-i*3,4*i-16,4,3);O(safe?l:g,z-i*3,4*i-16,2)}break;
    case "Juggernaut":O(s,0,-11,z);H(g,0,-11,z,z);H(l,0,-11,z+6,4,-8);break;
    case "Dragonplate":for(let i=0;i<6;i++)L(i%2?g:b,2,10,z,-22+i*6,3);break;
    case "Ranger":O(g,0,y,12);for(let i=0;i<10;i++)B(m,i*3,16-i%4,3,18);break;
    case "Assassin":O(q>0?d:l,z,-6,6,9);B(q>0?g:b,z-3,-7,6);break;
    case "Rogue":for(let i=0;i<3;i++){B(l,z-3,y+12*i-12,7,10);G(b,z,y+12*i-7,2)}break;
    case "Samurai":H(l,0,0,z,z);for(let i=0;i<12;i++)B(g,z*cos(i*.524),z*sin(i*.524),2,2);L(g,0,0,z*cos(t),z*sin(t));break;
    case "Monk":case "Cleric":for(let j=0;j<6;j++)H(g,0,0,z,10,5*j-12,3);break;
    case "Mage":for(let i=0;i<4;i++)G(["#fc754c","#8ced87","#fff6b3","#5ddaff"][i],z+4*sin(i+t),-18+i*13+rise,3);break;
    case "Archmage":H(g,0,0,z,z);H(b,0,0,z-4,z-4);O(l,z*cos(t),z*sin(t),3);break;
    case "Necromancer":O(g,z,y,3,5);B(d,z-1,y,1,2);B(d,z+1,y,1,2);L(g,z,y,z+rise,y+13);break;
    case "Druid":B(a,z-2,-12,4,36);O(b,z,-12,9);O(m,z,-16,8);B(g,z+4,y,2,10);break;
    case "Pirate":for(let i=0;i<7;i++)H(i%2?l:b,0,26-i,z+i,4,rise,4);O(g,z,y,2);break;
    case "Shinobi":O(l,0,-8,z);O(d,3,-8,z-1);L(g,z,19,z-3,y);break;
    case "Royal":L(g,0,-18,z,-18+rise);L(g,z,-18+rise,z,1);O(b,z,2,7,2);break;
    case "Gladiator":for(let i=0;i<10;i++)O(i%2?g:b,z*cos(i*.16),-z*sin(i*.16),2,3);break;
   }
   return;
  }
  if(group==="boss"){
   // Relics inherit a distinct motion from their trophy or mantle.
   const v=(t*1.3)%1,x=R(20+9*burst),y=R(22-39*v);
   switch(k){
    case "flags":
     if(mark==="fire"){B(d,x,13,7,15);B(g,x+1,15,4);L(b,x+3,21,x+10,13,2)}
     else for(let i=0;i<12;i++)O(i%2?b:g,x+4*sin(t*4+i/2),26-i*(2+burst*2),1);
     break;
    case "pipes":for(let i=0;i<4;i++)O(i%2?l:g,x+3*sin(i+t*3),-7-i*4+rise,1+R(i*burst));break;
    case "shade":case "bones":case "faces":{
     const u=x+R(4*sin(t*4));
     O(g,u,y,4);B(d,u-2,y-1);B(d,u+1,y-1);L(l,u,y+2,u+rise,y+8,2);
     if(k==="faces")H(g,0,2,x+3,5+R(9*burst),0,5);
     break;
    }
    case "coffin":for(let j=0;j<8;j++)H(j%2?b:l,x-6+rise,4*j-9,2,3);B(g,x,-4,4,2);break;
    case "neck":case "roots":case "cobra":
     L(m,12,22,x,y,4);O(b,x,y,4,3);B(g,x+1,y-1,2);L(g,x+2,y+2,x+2,y+7);
     if(k==="roots")L(l,15,10,x+7,y-4,2);break;
    case "pelt":case "crystal":case "rings":
     for(let j=0;j<4;j++){
      const a=t+1.57*j;
      G(j%2?g:l,x+5*cos(a),6+18*sin(a),2);
      if(k==="rings")H(j%2?b:g,0,0,x+3,5,12*cos(a),3);
     }break;
    case "blades":case "cannons":
     for(let j=0;j<4;j++)L(j%2?b:g,x-5+j*2,y+j*4,x+j*2,y-6+j*4,2);
     if(k==="cannons"){O(b,x,y-6,4);B(d,x-2,y-7,2);B(d,x+1,y-7,2)}
     break;
    case "feathers":H(gold,0,6+rise,x,x,0,4);S(g,x,6+rise,3);break;
    case "wings":case "tendrils":
     for(let j=0;j<5;j++){const h=5*j-19;L(l,x-j*3,h,x-j*3-3,h+5);S(g,x-j*3,h,j%2+1)}
     if(k==="tendrils"){O(b,x,y,4,3);B(d,x,y-2,1,5)}break;
   }
   return;
  }
  if(burst>.12&&epic){
   if(k==="forest"||k==="phoenix"){L(a,4,24,r,-12,3);for(let j=0;j<9;j++)O(j%2?b:m,r+5*cos(j),-12+7*sin(j),4)}
   else if(k==="cross"||k==="flags"){B(a,r,-14,2,38);B(m,r-7,-4,16,2);O(b,r,-8,4);B(d,r-2,-9,4)}
   else if(k==="hands"||k==="seraph")for(let i=0;i<6;i++)L(g,0,3,r,6*i-18);
   else if(k==="storm"){for(let i=0;i<6;i++)H(i%2?l:sea,0,23-i*4,13+i*3,3,3)}
   else if(k==="stars"&&group==="seasonal"){for(let i=0;i<4;i++){B(s,10+i*6,17,6,7);B(g,11+i*6,19,2,2);L(snow,10+i*6,16,13+i*6,13)}}
   else if(k!=="book"){O(d,0,-12,21,14);B(g,7,-13,7,3);L(b,4,-13,17,-19,2);L(l,12,-21,19,-30,2)}
  }
 });
}
