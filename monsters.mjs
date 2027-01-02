// Original 40 × 36 pixel poses. The same stamps supply the field and combat
// sprites, with a separate one-pixel eye pass on the small map portraits.
const cast=[
 "slime imp bat beetle wolf spear powder mushroom boar hammer elk king",
 "bat knight spider rat wolf watcher bell scribe casket keeper reaper lord",
 "slime serpent wasp toad lynx briar bow mushroom turtle matron orchid hydra",
 "bat knight moth mole wolf warden bow oracle bear titan elk giant",
 "slime imp moth beetle wolf spear bow flame boar golem phoenix demon",
 "bat knight serpent beetle lion royal bow storm drake crown wyrm elder"
].flatMap(row=>row.split(" "));
const hues=[
 "88c94b 77ae4c 9362b7 e99c29 60757e 7eb251 96b646 c34d39 838e99 8b775a 9acbad 8fa434",
 "857791 a086b4 c79377 98607a b4a79b 68c1bd 66b0c1 9069af 8c5861 b9997a 7957a6 9665ca",
 "73bc32 339b71 c6b333 73944b 2b9588 658146 489c76 9560ae 719457 a87e52 d366a5 3b997a",
 "67b9e0 678dd2 8cd5dc 998aba 779dcc 6699b2 6693be 6eadce 7096c4 547cba 70cdbf 658dc9",
 "f66829 df4938 bd5848 884656 8d4951 984444 ba513f ea6432 884952 ac5543 ff873b b34049",
 "7945a3 9272b9 41a3aa cf8e33 ca8845 705294 4565a2 5683c1 4b9eb5 8960a8 6c4596 7749aa"
].join(" ").split(" ");
const ink="#130f22",light="#fff5d1",gold="#ffbb40",bone="#ecd6ad",iron="#90a0b9";
const sparks=["#ffda57","#64ffed","#d4ff4e","#a3faff","#ff932e","#ffda6b"];
const cache=new Map();
const tones=new Map();
function shade(hex,d){
 const key=hex+d;
 if(!tones.has(key)){
   const s=hex.slice(1).match(/../g).map((v,i)=>Math.max(12,Math.min(255,parseInt(v,16)+d*(i===2?.65:1))));
   tones.set(key,"rgb("+s.join(",")+")");
 }
 return tones.get(key);
}
function pose(id,beat,phase,shield){
 const el=document.createElement("canvas");el.width=40;el.height=36;
 const c=el.getContext("2d");c.translate(20,34);
 const w=Math.floor(id/12),k=cast[id],skin="#"+hues[id],boss=id%12===11;
 const accent=phase===2?"#ff465b":sparks[w],eye=phase===2?"#fff26e":w===1?"#58ffe4":w===3?"#67ffff":"#ffec74";
 const trim=w===3?"#c4f8ff":w===1?bone:gold;
 const is=(...a)=>a.includes(k);
 const both=f=>{f(-1);f(1)};
 const eyes=[];
 const box=(x,y,a,b,col)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),a,b)};
 const dot=(x,y,col)=>box(x,y,1,1,col);
 function line(x,y,u,v,col,d=1){
   const n=Math.max(1,Math.abs(u-x),Math.abs(v-y));
   for(let i=0;i<=n;i++)box(x+(u-x)*i/n,y+(v-y)*i/n,d,d,col);
 }
 function rod(x,y,u,v,col,d=1){
   line(x-1,y-1,u-1,v-1,ink,d+2);line(x,y,u,v,col,d);
 }
 // Facets shade from the upper left, with reflected light along the base.
 function facet(x,y,a,b,col,round=false){
   for(let j=-b;j<=b;j++){
     const t=Math.abs(j)/(b+.3);
     const r=Math.round(a*(round?Math.sqrt(1-t*t):1-Math.max(0,t-.52)*.98));
     for(let i=-r;i<=r;i++){
       const f=j/b+i/a*.45;
       const v=Math.abs(i)===r||Math.abs(j)===b?ink:
         j===b-1?shade(col,-32):f>.58||i>=r-1?shade(col,-70):f>.08?shade(col,-36):f<-.83?shade(col,59):col;
       dot(x+i,y+j,v);
     }
   }
   if(a>3&&b>3)box(x-a+2,y-2,2,1,shade(col,73));
 }
 function spike(x,y,u,v,col,width=3){
   const n=Math.max(Math.abs(u-x),Math.abs(v-y),1);
   for(let i=0;i<=n;i++){
     const r=Math.round(width*(1-i/n)),a=x+(u-x)*i/n,b=y+(v-y)*i/n;
     box(a-r,b-r,r*2+1,r*2+1,ink);
   }
   for(let i=0;i<n;i++){
     const r=Math.max(0,Math.round(width*(1-i/n))-1),a=x+(u-x)*i/n,b=y+(v-y)*i/n;
     box(a-r,b-r,r*2+1,r*2+1,i>n*.6?light:col);dot(a-r,b-r,shade(col,45));
   }
 }
 function jewel(x,y,col=accent){
   box(x-1,y-1,3,3,ink);box(x,y-2,1,5,col);box(x-1,y,3,1,col);dot(x,y-1,light);
 }
 function gaze(x,y,dir,col=eye){
   box(x-2,y-1,5,3,ink);line(x,y-1,x+dir*2,y-2,ink);
   box(x-1,y,3,1,col);dot(x,y+1,col);dot(x+dir,y,light);eyes.push([x,y,col]);
 }
 function feet(x,col){
   facet(x,-4,3,4,col);facet(x-1,-2,4,2,col);
   for(const a of [-3,-1,1])dot(x+a,-1,bone);
 }
 function crown(x,y){
   both(d=>spike(x+5*d,y,x+7*d,y-5,gold,2));spike(x,y,x,y-6,gold,2);
   box(x-6,y,13,3,ink);box(x-6,y,13,1,light);box(x-5,y+1,11,1,gold);jewel(x,y,"#ef426b");
 }
 function flame(x,y,s,col){
   spike(x,y,x+beat*2,y-s,col,3);spike(x-2,y,x-4,y-s+3,col,2);
   box(x-1,y-2,2,3,"#fff58c");dot(x+beat,y-s-2,col);
 }
 function wing(d,feather=false){
   const dy=beat*2;
   for(let j=0;j<4;j++){
     const end=feather?-16+j*3+dy:-17+dy+j*2;
     spike((8+j)*d,-20+dy,(18-j*3)*d,end,feather?skin:shadeWing,4);
   }
   rod(4*d,-15,12*d,-26+dy,skin,2);rod(12*d,-26+dy,18*d,-21+dy,skin);
   spike(12*d,-25+dy,14*d,-29+dy,trim,2);
   for(let i=0;i<3;i++)line(12*d,-24+dy,(16-i*4)*d,-18+dy+i*2,feather?gold:skin);
 }
 const shadeWing=["#543252","#503757","#643458","#5373aa","#9c382b","#583677"][w];
 function flower(x,y){
   for(const [u,v] of [[0,-2],[-2,0],[2,0],[0,2]])facet(x+u,y+v,2,2,"#e671b2",true);
   jewel(x,y,gold);
 }
 function cap(x,y){
   facet(x,y,10,6,skin,true);facet(x,y+2,13,4,skin,true);
   box(x-9,y+4,19,1,bone);
   for(const [i,j] of [[-7,0],[1,-3],[5,1],[-2,1]])box(x+i,y+j,2,2,light);
 }
 function jaw(x,y,a,col){
   facet(x,y,a,6,col);both(d=>gaze(x+3*d,y,d));
   box(x-3,y+3,7,2,ink);
   for(const i of [-3,2])box(x+i,y+3,1,2,bone);
 }
 if(is("slime","toad")){
   both(d=>facet(9*d,-5,5,4,skin,true));
   facet(0,-10,11,10,skin,true);facet(0,-5,10,5,skin,true);
   for(let i=-1;i<=1;i++)facet(i*6,-3,5,3,skin,true);
   if(k==="toad"){
     both(d=>{facet(6*d,-16,5,5,skin,true);gaze(6*d,-16,d);box(d*9,-9,2,2,accent)});
     facet(0,-7,8,4,"#dbbf73");box(-8,-10,17,1,ink);box(-5,-9,11,1,ink);
   }else{
     if(w===4){for(const x of [-6,5,0])flame(x,-18,x?8:12,skin)}
     else if(w===0){rod(0,-18,3,-23,"#579642");facet(6,-24,4,2,"#8dda46");facet(-3,-22,4,2,"#6db83f")}
     else for(let i=0;i<4;i++)facet(-9+6*i,-20-i%2*5+beat,2,2,accent,true);
     both(d=>gaze(4*d,-11,d));box(-2,-7,5,2,ink);dot(-1,-7,bone);
     box(-7,-15,3,2,light);dot(-8,-12,light);
   }
 }else if(is("bat","moth","phoenix","beetle","wasp","spider")){
   if(is("bat","phoenix")){
     both(d=>wing(d,k==="phoenix"));
     if(k==="phoenix"){
       for(const i of [-1,0,1])spike(i*3,-14,i*7,-2-Math.abs(i)*3,"#ff6631",4);
       flame(0,-24,7,"#ff5c24");
     }
     facet(0,-14,5,7,skin);
     both(d=>{spike(4*d,-21,7*d,-29,skin,3);spike(4*d,-21,6*d,-26,shadeWing,2)});
     jaw(0,-18,7,skin);
     if(k==="phoenix")spike(0,-16,0,-11,gold,3);
     else if(w===1)facet(0,-12,3,2,bone);
     else jewel(0,-22);
   }else{
     const flying=is("moth","wasp");
     both(d=>{
       for(let j=0;j<(k==="spider"?4:3);j++){
         const x=d*(13-j),y=-18+5*j+beat*d;
         rod(4*d,-14+j*2,x,y,skin);rod(x,y,x+d*3,y+6,trim);
       }
       if(flying){
         facet(d*11,-21+beat*2,7,7,k==="moth"?skin:"#ceedbf");
         facet(d*10,-10+beat,5,5,skin,true);jewel(d*12,-20+beat*2);
         rod(3*d,-22,7*d,-29,trim);
       }
     });
     facet(0,-17,flying?4:9,flying?10:9,skin,true);
     if(is("beetle","spider")){
       line(0,-25,0,-11,ink);
       both(d=>{line(d*6,-20,d*6,-14,trim);spike(d*5,-9,d*8,-3,trim,2)});
       if(k==="spider"){facet(0,-25,4,5,bone);flame(0,-29,3,gold)}
       else if(w===0)jewel(0,-20);
       else spike(0,-21,0,-31,trim,3);
     }else for(let j=0;j<3;j++)box(-3,-22+j*3,7,1,ink);
     jaw(0,flying?-14:-11,6,skin);
     if(k==="spider")both(d=>box(d*4,-14,2,1,eye));
   }
 }else if(is("serpent","orchid","hydra","wyrm","drake","elder")){
   if(is("drake","elder"))both(d=>wing(d));
   if(id===62){
     for(let j=0;j<7;j++)facet(7+j,-9-j*3,4,3,skin,true);
     spike(13,-27,17,-32,trim);spike(13,-27,9,-32,trim);
   }
   if(k==="wyrm"){
     facet(0,-21,11,11,"#f2b852",true);facet(0,-21,9,9,"#392747",true);
   }
   facet(1,-6,13,5,skin,true);
   facet(-2,-4,11,4,skin,true);
   for(let j=0;j<6;j++)line(j*3-9,-5,j*3-7,-3,trim);
   const hydra=k==="hydra";
   for(const d of hydra?[-1,1,0]:[0]){
     const x=hydra?12*d:-5,y=hydra?d?-17:-24:-21;
     for(let i=0;i<=9;i++){
       const u=Math.round(x*i/9+3*Math.sin(i*.5)),v=Math.round(-7+(y+7)*i/9);
       facet(u,v,4,4,skin,true);box(u-2,v,3,1,trim);dot(u+3,v,accent);
     }
     if(k==="orchid")both(s=>flower(x+7*s,y-3));
     else both(s=>spike(x+4*s,y-3,x+6*s,y-(boss?9:7),trim,2));
     jaw(x,y,hydra?6:7,skin);jewel(x,y-4);
     if(!hydra){
       spike(x+5,y-3,x+13,y-9,trim);
       facet(x-5,y+4,5,3,skin);box(x-9,y+4,2,1,ink);
       if(is("serpent","orchid"))line(x-6,y+6,x-9+beat,y+10,"#ff5074");
       else{box(x-8,y+6,8,1,ink);for(let i=0;i<3;i++)box(x-7+i*3,y+6,1,2,light)}
     }
   }
   if(k==="drake"){
     both(d=>{feet(9*d,skin);facet(10*d,-6,4,3,"#d1e6ff",true)});
     for(let i=0;i<3;i++)line(8,-19,16,-23+i*4,light);
   }
   if(k==="elder"){
     for(let j=0;j<4;j++)spike(7+j*2,-9,10+j*2,-18+j*2,gold,2);
     both(d=>feet(d*9,skin));crown(-5,-27);
     for(let j=0;j<3;j++)line(6,-17,17,-22+4*j,gold);
     line(-13,-22,-7,-24,ink,2);box(-11,-22,3,1,"#ff6871");
     spike(-6,-17,-3,-12,light,2);
   }
 }else if(k==="wolf"){
   // Long canine muzzle, raised hackles and a brush tail.
   spike(10,-10,17,-21+beat,skin,4);spike(15,-17,18,-24+beat,trim,2);
   for(const x of [-9,-4,6,11])feet(x,skin);
   facet(3,-13,12,8,skin,true);
   for(let j=0;j<4;j++){
     const x=2+3*j;
     if(w===4)flame(x,-17,8-j,"#f05226");
     else if(id===4)spike(x,-18,x+3,-25+j,trim);
     else line(x,-17,x+2,-14,w===1?bone:shade(skin,-68),2);
   }
   for(let i=0;i<3;i++)spike(-4+i*3,-18,i*4,-24+i,skin,2);
   both(d=>spike(-7+4*d,-18,-7+8*d,-24,skin,3));
   jaw(-7,-14,8,id===16?bone:skin);
   facet(-10,-10,4,3,bone);box(-13,-12,4,2,ink);
   if(w===1)for(let i=0;i<3;i++)line(4+i*3,-17,3+i*3,-11,bone);
   if(w===4)box(-13,-11,5,1,accent);
 }else if(k==="boar"){
   // Charging head-on, with cloven feet and upward-curving tusks.
   const hot=w===4,plate=hot?"#814151":"#9babbd";
   both(d=>{
     facet(d*9,-5,4,5,skin);box(d*9-3,-3,7,4,ink);
     for(const j of [-2,1])box(d*9+j,-3,2,2,plate);
   });
   facet(0,-14,14,11,skin,true);
   for(let i=-2;i<=2;i++){
     const x=i*4,h=10-Math.abs(i)*2;
     if(hot)flame(x,-21,h,"#f65425");else spike(x,-20,x+2,-20-h,"#495372",3);
   }
   both(d=>{
     spike(8*d,-17,16*d,-23,skin,4);line(d*9,-17,d*13,-20,"#ec8976");
     facet(d*11,-14,4,6,plate);dot(d*12,-16,trim);
   });
   facet(0,-14,10,9,skin);
   facet(0,-19,7,4,plate);
   both(d=>{
     gaze(5*d,-14,d);
     line(2*d,-15,8*d,-18,ink,2);
     rod(5*d,-7,11*d,-8,bone,2);spike(11*d,-8,15*d,-16,light,3);
     box(10*d,-9,2,1,light);
   });
   facet(0,-8,6,4,hot?"#ff754c":"#e39088");
   both(d=>box(d*2-1,-9,2,3,ink));
   jewel(0,-20,hot?"#ffac30":"#99deff");
 }else if(k==="elk"){
   // Slender legs, a swept neck and branching antlers.
   const horn=w===3?"#83ffec":"#ffe5aa";
   for(const [x,u] of [[-4,-6],[0,2],[8,6],[11,13]]){
     rod(x,-12,u,-2,skin,1);box(u-1,-2,3,3,ink);dot(u,-2,trim);
   }
   spike(11,-14,16,-20,bone,2);
   facet(5,-14,9,5,skin,true);
   rod(-4,-20,-1,-12,skin,4);
   spike(-4,-15,-6,-9,bone,2);
   for(let j=0;j<4;j++)box(3+2*j,-16+j%2*2,1,1,light);
   both(d=>{
     const x=-5+10*d;
     rod(-5+3*d,-24,x,-28,horn);
     line(x,-28,x+d,-32,horn,2);
     line(x,-28,x+3*d,-30,horn);
     line(x-4*d,-26,x-5*d,-31,horn);
     line(x-5*d,-29,x-7*d,-30,light);
     if(w===3)jewel(x-2*d,-31,accent);
     spike(-5+4*d,-21,-5+10*d,-24,skin,2);
   });
   facet(-5,-21,5,5,skin);
   both(d=>gaze(-5+3*d,-21,d));
   facet(-5,-18,3,3,bone);box(-6,-18,3,2,ink);jewel(-5,-24,horn);
 }else if(k==="turtle"){
   // Broad algae-covered carapace with tiled scutes and shelf fungi.
   for(const x of [-6,10]){facet(x,-4,5,4,"#54966f");for(let i=-1;i<=1;i++)box(x+i*2,-2,1,2,bone)}
   spike(12,-7,18,-6,skin,2);
   facet(3,-11,14,11,"#345438",true);
   for(const [x,y] of [[-3,-15],[4,-17],[10,-14],[-6,-10],[1,-10],[8,-9],[13,-9]])
     facet(x,y,4,4,skin);
   facet(3,-7,14,3,"#c9b761");
   for(let i=-6;i<15;i+=4)line(i,-8,i+1,-6,"#624630");
   for(const [x,y] of [[-3,-22],[4,-25],[11,-20]]){
     box(x-1,y,2,5,bone);facet(x,y,4,2,"#d95144",true);box(x-2,y-1,2,1,light);
   }
   facet(-12,-8,6,5,"#5f9c61",true);gaze(-14,-9,-1);
   line(-17,-6,-10,-6,ink);dot(-11,-9,accent);
 }else if(k==="rat"){
   const pink="#ed8a9d";
   rod(8,-6,16,-9,pink);rod(16,-9,17,-17+beat,pink);
   rod(17,-17+beat,12,-20+beat,pink);line(12,-20+beat,10,-17+beat,pink);
   facet(4,-9,8,8,skin,true);facet(6,-6,5,5,"#ad708a");
   for(const x of [-7,4]){box(x-3,-3,7,3,ink);box(x-2,-2,5,1,pink)}
   facet(-6,-9,7,6,skin);spike(-11,-8,-17,-6,skin,4);
   facet(-3,-15,5,5,skin,true);facet(-3,-15,3,3,pink,true);
   gaze(-10,-10,-1,"#ff606d");box(-18,-7,2,2,pink);
   box(-14,-5,2,3,light);line(-13,-7,-7,-5,bone);line(-13,-6,-8,-3,bone);
 }else if(k==="mole"){
   // Peeking over a snowbank, paws raised.
   facet(0,-10,9,11,skin,true);facet(0,-11,8,6,"#d2b6cb");
   for(let i=-3;i<=3;i++)facet(i*4,-3,5,3,"#aad8fc",true);
   both(d=>{
     box(d*5-2,-13,4,2,ink);dot(d*5,-13,light);
     facet(10*d,-8,5,5,"#ad748f");
     for(let j=-1;j<=1;j++)spike(10*d+j*3,-9,10*d+j*3+d,-16+Math.abs(j)*2,light,2);
   });
   facet(0,-10,4,3,"#ef7c92",true);box(-2,-11,3,1,light);
   facet(-2,-20,5,2,"#ccf0ff",true);
 }else if(k==="bear"){
   // Upright glacier bear, crystal pauldrons, massive forearms.
   both(d=>{
     feet(6*d,skin);
     for(let j=0;j<3;j++)spike(d*(7+j*3),-17,d*(9+j*4),-29+j*3,"#77eaff",3);
   });
   facet(0,-13,10,11,skin,true);
   both(d=>{
     facet(12*d,-12,5,9,skin);
     for(let j=-1;j<=1;j++)spike(12*d+j*3,-6,12*d+j*3,-2,bone,1);
     facet(6*d,-26,3,3,skin,true);
     line(0,-10,6*d,-15,"#cef5ff",2);
   });
   facet(0,-21,8,7,skin,true);both(d=>gaze(4*d,-22,d));
   facet(0,-18,5,4,"#cfedff");box(-2,-20,5,2,ink);box(-3,-17,7,1,ink);
   both(d=>box(3*d,-17,1,2,light));
 }else if(k==="lynx"){
   // Low stalking pose, bobtail and dark ear brushes.
   spike(11,-14,17,-20+beat,skin,3);
   facet(6,-12,9,8,skin,true);facet(10,-10,5,7,skin);
   for(const x of [-12,-4,9]){rod(x+3,-8,x,-3,skin,2);facet(x,-2,4,2,"#a5c969")}
   for(let i=0;i<3;i++)line(3+i*3,-17,5+i*3,-14,ink);
   both(d=>{
     spike(-6+5*d,-17,-6+8*d,-25,skin,4);
     line(-6+8*d,-24,-6+9*d,-28,ink,2);
     spike(-6+6*d,-11,-6+10*d,-8,bone,3);
   });
   facet(-6,-13,8,6,skin);both(d=>gaze(-6+d*4,-13,d));
   box(-7,-11,3,1,ink);jewel(-6,-17,accent);
 }else if(k==="lion"){
   rod(8,-6,16,-10,gold);rod(16,-10,16,-19+beat,gold);jewel(16,-20+beat);
   facet(0,-10,11,9,skin);
   both(d=>{rod(6*d,-12,6*d,-4,skin,3);feet(6*d,skin)});
   for(let i=0;i<14;i++){
     const a=i*Math.PI/7,x=Math.cos(a),y=Math.sin(a);
     spike(Math.round(7*x),-18+Math.round(7*y),Math.round(14*x),-18+Math.round(13*y),i%2?"#d97431":"#ab442e",4);
   }
   facet(0,-18,10,10,"#b44a2e",true);
   facet(0,-18,7,7,skin);both(d=>gaze(4*d,-18,d));
   both(d=>facet(2*d,-14,3,2,bone,true));box(-1,-16,3,2,ink);
   crown(0,-25);
 }else{
   const mage=is("scribe","oracle","mushroom","storm","flame","reaper","bell","matron");
   const heavy=boss||is("hammer","titan","golem","keeper","casket","crown","warden");
   const metal=w===3?"#86ceef":w===4?"#694258":w===5?"#9885bd":iron;
   const armor=heavy?metal:skin,h=heavy?-21:-18;
   if(k==="demon")both(d=>wing(d));
   if(k==="storm")for(const x of [-11,10]){line(x,-27,x-3,-22,accent,2);line(x-3,-22,x+2,-22,light);line(x+2,-22,x-1,-17,accent)}
   if(mage){
     for(let j=0;j<13;j++){
       const radius=4+Math.floor(j/3);
       box(-radius-1,-15+j,radius*2+3,1,ink);
       box(-radius,-15+j,radius*2+1,1,skin);
       box(1,-15+j,radius,1,shade(skin,-47));dot(-radius+1,-15+j,trim);
     }
     for(let i=-1;i<=1;i++)spike(i*5,-6,i*6,-1,skin,3);
   }else both(d=>feet((heavy?6:4)*d,armor));
   facet(0,-11,heavy?9:6,7,armor);
   for(let j=0;j<3;j++){line(-4,-14+j*3,0,-12+j*3,trim);line(0,-12+j*3,4,-14+j*3,trim)}
   box(-5,-6,11,2,ink);box(-1,-6,3,2,gold);
   both(d=>{
     const x=(heavy?10:7)*d;
     facet(x,-10+beat*d,heavy?4:3,5,armor);
     facet(x,-15,heavy?5:3,heavy?4:3,skin);
     if(heavy||is("briar","royal","imp"))spike(x+d*2,-17,x+d*5,-23,trim,2);
     facet(x,-8+beat*d,3,3,skin);
   });
   if(is("imp","spear","powder","king","oracle","matron","bow")){
     both(d=>{spike(d*6,h,d*14,h-5,skin,4);line(d*7,h,d*11,h-3,"#e88268")});
   }
   if(is("giant","demon","warden","imp","golem","royal","titan")||id===61)
     both(d=>{spike(6*d,h-3,(heavy?11:9)*d,h-10,trim);spike(8*d,h-5,13*d,h-7,trim,2)});
   const skull=is("lord","keeper","scribe","reaper");
   const mask=is("knight","spear","warden","royal","titan","watcher","golem","hammer","briar","casket");
   facet(0,h,heavy?9:7,7,mask?metal:skin);
   if(skull){
     facet(0,h+1,6,5,bone);box(-3,h+4,7,3,bone);
     for(let i=-2;i<=2;i+=2)box(i,h+5,1,2,ink);
     box(-1,h+3,2,1,ink);
   }else if(mage||k==="bow")facet(0,h+1,6,5,"#372441",true);
   else if(mask){
     box(-7,h-1,15,4,ink);box(-1,h-6,3,10,trim);
     for(const x of [-4,-2,2,4])box(x,h+3,1,3,ink);
   }else{
     box(-4,h+3,9,2,ink);both(d=>spike(d*4,h+5,d*5,h+1,bone,2));
   }
   both(d=>gaze(d*(heavy?4:3),h+1,d));
   if(is("lord","king","crown"))crown(0,h-6);
   if(is("mushroom","matron"))cap(0,h-5);
   if(is("oracle","storm","scribe","bow","reaper")){
     for(let j=0;j<7;j++){
       const x=Math.floor((6-j)*.65);
       box(x-j-1,h-11+j,2*j+3,1,ink);box(x-j,h-11+j,2*j+1,1,skin);
       box(x-j,h-11+j,1,1,trim);
     }
     jewel(0,h-5);
   }
   if(k==="flame"||w===4&&k==="imp")flame(0,h-5,8,"#ff6733");
   if(k==="giant")for(let j=-2;j<=2;j++)spike(j*2,h+5,j*3,h+14-Math.abs(j)*2,"#a9ecff",2);
   if(k==="titan")both(d=>facet(13*d,-9,5,6,skin));
   if(k==="knight")spike(0,h-6,5,h-12,skin,3);
   if(is("watcher","storm","crown"))jewel(0,h-4);
   if(is("bow")){
     rod(-11,-22,-16,-14,trim);rod(-16,-14,-11,-5,trim);
     line(-11,-22,-11,-5,bone);rod(-16,-14,-4,-14,iron);spike(-14,-14,-19,-14,accent,2);
   }else if(k==="imp"){
     rod(-12,-4,-14,-24,gold);line(-17,-23,-11,-23,gold);
     for(let j=0;j<3;j++)spike(-17+j*3,-23,-17+j*3,-28-j%2*2,trim,1);
     rod(9,-6,16,-11,skin);spike(16,-11,15,-16,skin);
   }else if(is("powder","bell")){
     if(k==="powder"){box(-6,-24,13,2,"#de453b");spike(5,-24,11,-29,"#cb3643")}
     facet(-10,-9,5,5,k==="bell"?gold:"#443651");
     if(k==="bell"){box(-16,-6,13,2,gold);jewel(-10,-4)}
     else {rod(-10,-14,-12,-17,bone);flame(-12,-17,4,gold)}
   }else if(k==="demon"){
     both(d=>{spike(11*d,-10,18*d,-29,iron,3);line(12*d,-11,17*d,-26,accent);rod(8*d,-13,15*d,-10,gold)});
   }else if(!is("titan","golem")){
     rod(-12,-2,-14,-23,"#985833",2);
     if(is("spear","royal"))spike(-14,-23,-14,-32,iron,3);
     else if(k==="reaper"){spike(-13,-25,-4,-29,bone,3);spike(-7,-28,-1,-23,bone,2)}
     else if(mage||is("lord","watcher")){
       facet(-14,-24,4,4,trim);jewel(-14,-24,accent);
       if(k==="matron")flower(-14,-24);
       if(k==="flame")flame(-14,-26,5,gold);
     }else if(is("knight","crown","keeper"))spike(-13,-12,-15,-31,iron,3);
     else {facet(-14,-23,5,5,metal);box(-18,-25,9,2,trim);jewel(-14,-23)}
   }
   if(is("briar","royal","warden","knight","casket")||k==="king"&&shield){
     const r=k==="king"?7:5;
     facet(11,-11,r,k==="casket"?11:8,trim);
     facet(11,-11,r-1,k==="casket"?10:7,skin);
     if(k==="casket"){box(10,-18,2,14,bone);box(7,-15,8,2,bone)}
     else jewel(11,-11);
   }
   if(k==="scribe"){
     facet(9,-8,5,4,bone);line(9,-11,9,-5,ink);line(6,-9,8,-9,ink);line(10,-8,12,-8,ink);
   }
   if(k==="reaper")for(let i=0;i<3;i++)rod(10,-8,13+i*2,-17+i*4,"#aa8fe7");
   if(k==="royal")crown(0,-24);
   if(k==="briar")for(let i=0;i<3;i++)spike(15,-7-4*i,19,-10-4*i,"#9ab435",2);
   if(k==="oracle")both(d=>jewel(9*d,-24+beat));
   if(k==="bow"&&w===4)flame(-15,-17,6,accent);
   if(k==="bow"&&w===5)both(d=>spike(5*d,-25,11*d,-30,gold,2));
   if(k==="golem")for(let i=-1;i<=1;i++)flame(i*6,-24,6,accent);
 }
 if(phase===2){
   for(let j=0;j<9;j++){
     const x=-17+j*4,y=-4-(j*7+beat*2+30)%28;
     box(x,y,1,2,accent);dot(x,y,light);
   }
 }
 return {el,eyes};
}
export const airborne=id=>["bat","moth","wasp","phoenix","bell","reaper","storm","wyrm"].includes(cast[id]);
export function monster(c,id,x,y,t,large=false,phase=1,shield=true){
 const beat=Math.round(Math.sin(t/240+id));
 const key=[id,beat,phase,shield].join(":");
 if(!cache.has(key))cache.set(key,pose(id,beat,phase,shield));
 const {el,eyes}=cache.get(key);
 const float=airborne(id);
 c.save();c.imageSmoothingEnabled=false;c.translate(Math.round(x),Math.round(y));
 if(!large){
   c.fillStyle="#100d1f99";c.fillRect(-7,-2,14,3);
   c.translate(0,float?beat-2:0);
   c.drawImage(el,-10,-17,20,18);
   for(const [u,v,col] of eyes){
     const a=Math.floor(u/2),b=Math.floor(v/2);
     c.fillStyle=ink;c.fillRect(a-1,b-1,3,2);
     c.fillStyle=col;c.fillRect(a,b,1,1);
   }
 }else c.drawImage(el,-40,-68+beat*(float?3:1),80,72);
 c.restore();
}
