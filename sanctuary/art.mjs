// Coordinates in 48-unit art space. Re-scan at each native resolution.
// Paths use pairs of digits for x and y. Offset layers animate independently.
const ink = "151226", ivory = "fff1cf", gold = "ffc451", white = "fffdf1";
const rims = ["ecdfbf","8cec91","66dcff","df8cff","ffe58e"];
function tint(hex,delta) {
  return [0,2,4].map(i=>Math.max(0,Math.min(255,parseInt(hex.slice(i,i+2),16)+delta)).toString(16).padStart(2,"0")).join("");
}
export function render(name,tier,size=96,time=0,action=0,pose=null) {
  const scale=size/48, hi=scale===2, data=new Uint8ClampedArray(size*size*4);
  const accent=rims[tier], divine=tier===4, epic=tier===3;
  const pulse=Math.sin(time), blink=time%6.28>5.91;
  let dx=0,dy=0;
  function dot(x,y,color) {
    if (x<0 || y<0 || x>=size || y>=size) return;
    const i=4*(size*y+x), v=parseInt(color,16);
    data[i]=v>>16; data[i+1]=(v>>8)&255; data[i+2]=v&255; data[i+3]=255;
  }
  const X=x=>Math.round(scale*(x+dx)),Y=y=>Math.round(scale*(y+dy));
  function line(color,x,y,u=x,v=y,thickness=1) {
    let a=X(x), b=Y(y), c=X(u), d=Y(v), m=Math.max(Math.abs(a-c),Math.abs(b-d),1);
    const width=Math.max(1,Math.round(scale*thickness));
    for(let j=0;j<=m;j++) for(let i=0;i<width;i++) for(let h=0;h<width;h++)
      dot(Math.round(a+(c-a)*j/m)+i,Math.round(b+(d-b)*j/m)+h,color);
  }
  function draw(color,rows,flat) {
    if(!rows.length)return;
    const [light,mid,shade,deep]=[39,14,-23,-43].map(n=>tint(color,n));
    const first=rows[0][0], height=rows.at(-1)[0]-first+1;
    if(!flat) for(const [y,a,b] of rows) {
      for(let x=a;x<=b;x++) {dot(x,y-1,ink);dot(x,y+1,ink);}
      dot(a-1,y,ink);dot(b+1,y,ink);
    }
    for(const [y,a,b] of rows) for(let x=a;x<=b;x++) {
      const u=(x-a)/(b-a+1), v=(y-first)/height, value=.75*v+.34*u+.45*(u-.37)**2;
      dot(x,y,flat?color:value>.91?deep:value>.69?shade:value<.21?light:value<.41?mid:color);
    }
  }
  function p(color,path,flat=false) {
    const pts=path.split(" ").map(pair=>[X(+pair.slice(0,2)),Y(+pair.slice(2))]);
    const rows=[];
    for(let y=0;y<size;y++) {
      const cuts=[];
      pts.forEach(([x,a],i)=>{
        const [z,b]=pts[(i+1)%pts.length];
        if((a>y)!==(b>y))cuts.push(Math.round(x+(z-x)*(y-a)/(b-a)));
      });
      cuts.sort((a,b)=>a-b);
      for(let i=0;i<cuts.length;i+=2)rows.push([y,cuts[i],cuts[i+1]]);
    }
    draw(color,rows,flat);
  }
  const f=(color,path)=>p(color,path,true);
  function o(color,x,y,w,h,flat=false) {
    const rows=[],r=Math.round(h*scale);
    for(let j=-r;j<=r;j++){
      const a=Math.round(w*scale*Math.sqrt(1-(j/(r+.22))**2));
      rows.push([Y(y)+j,X(x)-a,X(x)+a]);
    }
    draw(color,rows,flat);
  }
  function star(x,y,r=1,color=accent) {
    line(color,x-r,y,x+r,y,.5);line(color,x,y-r-.5,x,y+r+.5,.5);
    line(white,x,y,x,y,.5);
  }
  function jewel(x,y,color,r=1.5) {
    o(ink,x,y,r,r,true);o(color,x,y,r-.5,r-.5,true);line(white,x-.5,y-.5,x-.5,y-.5,.5);
  }
  const shift=(x,y,fn)=>{ dx+=x;dy+=y;fn();dx-=x;dy-=y; };
  const ctx={p,f,o,line,star,jewel,shift,hi,accent,divine,epic,t:tier,pulse,blink,action,time};
  if(divine) {
    for(let i=0;i<38;i++) {
      const a=i*Math.PI/19+time*.06;
      line("ebbb62",24+18*Math.cos(a),23+17*Math.sin(a),24+18*Math.cos(a),23+17*Math.sin(a),.5);
    }
  }
  const original=({mosscap,wolf,elder})[name];
  if(pose)walkingPet(ctx,pose);else if(original)original(ctx);else family(Number(name),ctx);
  if(tier>=3) {
    star(5,15+pulse*2,1);
    star(40,9-pulse*2,1.25);
    star(43,37+pulse*2,.6);
  }
  if(Number(name)===12 && action){
    const copy=data.slice(), angle=action*Math.PI*2;
    data.fill(0);
    for(let y=0;y<size;y++)for(let x=0;x<size;x++){
      const u=x-size/2,v=y-size/2;
      const a=Math.round(size/2+u*Math.cos(angle)-v*Math.sin(angle));
      const b=Math.round(size/2+u*Math.sin(angle)+v*Math.cos(angle));
      if(a>=0&&b>=0&&a<size&&b<size){const i=4*(a+b*size);data.set(copy.subarray(i,i+4),4*(x+y*size))}
    }
  }
  return data;
}

function mosscap({p,f,o,line,star,jewel,shift,hi,accent,divine,epic,t,pulse,blink,action,time}) {
  const cap=["b34735","629239","28748a","77389e","4c519a"][t];
  const spot=["ffce76","d8df80","80f0ed","ffa3cb","ffcd68"][t];
  const belly=divine?"fff1ce":"edc98b";
  for(const x of [18,29])o("865036",x,41,3,1.5);
  if(t>=1) p(epic?"573069":"345941","1225 2424 3326 3639 3037 2642 1739 1137 0839");
  o(belly,23,32,9,8);
  f("fff2cf","1629 2228 2930 2737 2339 1736");
  for(const x of [18,27]){
    if(blink)line(ink,x-1,32,x+1,32);
    else {o(ink,x,32,1.35,2,true);line(white,x-.5,31,x-.5,31,.5);}
    line("e48866",x+(x<20?-2:1),35,x+(x<20?0:3),35,.7);
  }
  line(ink,21,35,23,35,.6);
  if(t>=1){
    line("874024",14,31,28,40,1.4);
    line("ed9c43",14,31,27,39,.5);
    o(epic?"be538e":"a76635",30,38,4,3);
    jewel(30,37,spot);
  }
  o(belly,15,36,2,2);
  shift(action*2,-action*3,()=>{
    o(belly,32,33,2,2);
    o(gold,35,34,2.6,2.6);
    jewel(35,34,t===0?"a15b36":accent,1.4);
    if(divine)star(37,31);
  });
  shift(0,Math.round(pulse*.65)+action*9,()=>{
    if(t>=2){
      p(epic?"48215f":"224759","0524 1119 3519 4325 3629 2828 2429 1628 0929");
      for(let x=9;x<41;x+=3)line(spot,23+(x-23)*.55,23,x,27-Math.abs(x-24)*.1,.6);
    }else o("86412f",23,25,14,3);
    if(t===0)p(cap,"0925 1119 1715 2114 2915 3519 3825 3024 2425 1524");
    if(t===1)p(cap,"0726 1019 1614 2412 3014 3719 4026 3625 3327 2824 2226 1624 1227");
    if(t===2)p(cap,"0525 1218 1813 2410 3214 3619 4325 3524 3023 2025 1423");
    if(epic)p(cap,"0424 1017 1814 2010 2710 3315 3817 4425 3523 3125 2422 1625 0923");
    if(divine)p(cap,"0424 1217 1715 2410 3014 3717 4424 3723 3325 2422 1525 0923");
    f(tint(cap,42),"1219 1815 2414 1917 1620 1122");
    f(tint(cap,-43),"1123 2222 2920 3619 3823 2822 2124");
    for(const [x,y,r] of [[19,18,2],[30,19,2.4],[13,21,1],[24,21,1]]) {
      o(tint(cap,-36),x,y+.5,r,r*.65,true);o(spot,x,y,r,r*.6,true);
      if(hi)line(ivory,x-1,y-.5,x,y-.5,.5);
    }
    if(t===0) {o("de9946",24,15,2,1);line(ink,23,15,24,15,.5);}
    if(t>=1){
      p("86b445","2115 1613 1409 2010 2414 2710 3210 2913");
      line("e8ef80",17,11,21,13,.5);
      for(const x of [9,14,31,36])line(t===1?"9cc34b":spot,x,24,x,26+x%3,.65);
    }
    if(t===2||epic){
      for(const [x,y,r] of (epic?[[11,13,4],[18,8,3],[30,9,4],[36,14,3]]:[[14,15,3],[29,12,3]])){
        line(ivory,x,y,x+1,y+4,1.3);o(epic?"b74c99":"3fa6bc",x,y,r,r*.52);
        line(spot,x-r+1,y+1,x+r-1,y+1,.6);
      }
    }
    if(divine){
      p(gold,"1512 1306 2010 2404 2810 3506 3213 2415");
      jewel(24,10,"8369e2",2.4);
      for(let x=7;x<=41;x+=2)line(gold,x,23+Math.sin(x*.5),x+1,23+Math.sin((x+1)*.5),.75);
      star(24,18,2);star(34,21);
    }
  });
  if(t>=2)for(let i=0;i<6;i++) {
    const x=i%2?39+i:5+i;
    line(spot,x,31-(time*2+i*7)%20,x,31-(time*2+i*7)%20,.75);
  }
}

function wolf({p,f,o,line,star,jewel,shift,hi,accent,divine,epic,t,pulse,blink,action}) {
  const fur=["858695","51684a","526b75","514675","dddbea"][t];
  const shadow=tint(fur,-45), highlight=tint(fur,35);
  const mane=["d6c6aa","8ba454","9eb6c1","a170d9","fff4da"][t];
  const metal=divine?gold:epic?"362947":"99b9c3";
  shift(0,pulse*(t?1.35:.6),()=>{
    if(t<2)p(fur,"3031 3731 4027 4122 4426 4332 3935 3336");
    else p(fur,"3030 3728 3919 4414 4322 4619 4429 4033 4131 3635 3035");
    f(mane,t<2?"3929 4123 4427 4231 4128":"3827 4019 4415 4224 4521 4229 4125 3930");
    if(epic||divine)line(accent,39,25,43,19,.75);
  });
  p(shadow,"1328 2229 2135 1941 1542 1739 1733");
  p(shadow,"2730 3430 3736 3942 3542 3439 3036");
  p(fur,"1126 1821 2524 3325 3630 3236 3439 3343 2843 3039 2736 2833 2032 1634 1343 0843 1139");
  f(mane,"1427 2030 2829 2532 1733 1438");
  f(shadow,"2426 3227 3029 3429 2932 3029 2729");
  for(const x of [9,16,29,35]){
    line(mane,x,41,x+2,41,.65);
    if(hi)line(ink,x+1,41,x+1,42,.5);
  }
  if(t>=2){
    p(metal,"2123 2722 3324 3528 3127 2929 2726 2327");
    f(tint(metal,-55),"2524 3024 3427 3026 2928");
    jewel(28,25,accent);
  }
  shift(0,(t===0?2:0)+action*2+pulse*.55,()=>{
    if(t>=2){
      p(mane,epic||divine?"1119 1811 2707 2513 3310 2718 3618 2822 3225 2525 2729 2028 1834 1432":"1119 2014 2816 2517 3021 2621 2925 2325 2429 1930 1734 1432");
      f(fur,"1716 2614 2119 2818 2322 2723 2124 2227 1625");
      if(epic||divine){
        f(accent,"1915 2510 2115 2813 2417");
        line(accent,25,20,32,19,.75);star(26,16);
        if(divine){line("b59258",23,11,27,15,.5);star(22,11);}
      }
    }
    p(fur,t===0?"0526 0822 0913 1418 2012 1919 2323 2023 2227 1727 1431 1028 0529":
      "0324 0821 0911 1417 2110 1918 2421 2021 2425 1825 1829 1427 1128 0527");
    f(shadow,"1116 1319 1019");
    f(t===0?"bb7762":shadow,"1518 1914 1819");
    f(mane,"0524 1023 1425 1923 1627 1327 1431 1027 0527");
    f(shadow,"0819 1520 1224 0823");
    line(ink,4,24,6,24,1.4);
    line(ink,6,26,11,26,.65);
    if(t>=2)line(ivory,9,27,9,28,.8);
    if(!blink){
      if(t===0)jewel(11,22,"7c502b",1.7);
      else {line(accent,10,22,14,21,1);line(white,11,22,12,22,.6);}
    }
    line(ink,9,20,13,20,.7);
    if(t<3){
      f("718342","1420 1818 2120 1819 1922");
      line("b4cd6a",15,19,18,18,.7);
    }
    p(t?metal:"945634","1128 2025 2127 1331");
    if(t===1){
      p("c5d4c7","1530 1830 1633 1734 1337");
      line(gold,13,30,18,30,.8);
    }
    if(t>=2){
      p(metal,"1827 2123 2724 2629 2132");
      f(tint(metal,-45),"2028 2525 2529 2131");
      jewel(22,27,accent,1.6);
      if(hi)line(ivory,19,26,22,24,.5);
    }
  });
  if(t>=2){
    f(shadow,"1629 1831 1535 1632");
    for (const x of [11,30]) {
      line(metal,x,37,x+3,36,.8);
      line(accent,x,38,x+3,37,.6);
    }
    if(hi) {
      line(highlight,30,28,33,29,.5);
      line(mane,31,30,33,30,.5);
    }
  }
  if(t>=3) for(const x of [11,31])star(x,39,.8);
}

function elder({p,f,o,line,star,jewel,shift,hi,accent,divine,epic,t,pulse,blink,action,time}) {
  const body=["50458d","454499","3d4493","453187","40347f"][t];
  const mane=["9983c7","57bcac","68ccfc","c171ee","f5d184"][t];
  const chest=divine?"f4dba6":"b6a1df";
  p(body,"1529 2426 3427 3932 3837 3040 2041 3241 3940 4434 4339 3843 1543 0939 1135");
  f("282352","1139 1736 3038 3734 3438 2340 1541");
  if(t>=2) {
    shift(0,pulse+action*-2,()=>{
      if(t===2)p("6669bf","2129 2719 3814 3320 3919 3525 3728 3227 2929");
      else p(divine?"8060cd":"8240ae","2129 2714 3508 4405 3912 4510 4017 4417 3724 4124 3529 3126 2829");
      f(body,t===2?"2428 2919 3516 3021 3721 3223 3426 2924":"2428 3015 4008 3415 4212 3519 4118 3423 3725 3123 2927");
      line(mane,25,27,31,17,.8);
      if(t>=3){
        line(mane,31,17,41,8,.8);
        line(mane,31,17,37,23,.65);
        star(34,15);star(29,23,.6);
        if(divine){
          for(let i=0;i<4;i++)line(gold,35-i,19+i*2,42-i*2,16+i*2,.6);
          line(ivory,27,17,35,9,.75);
        }
      }
    });
  }
  p(body,"1020 2016 2321 1927 2131 3034 3633 3438 2539 1537 1132 1326");
  f(chest,"1122 1621 1528 1833 2637 1937 1334 1229");
  for(let i=0;i<4;i++)line("69528e",13+i*.56,26+i*2,15+i*.57,26+i*2,.55);
  if(t>=1) p(mane,t>=3?"1320 2209 2115 2809 2417 3015 2421 2824 2224 2429 1927 2031 1626":
    "1418 2113 2116 2515 2220 2522 2022 2226 1925 2028 1626");
  shift(0,pulse*.7-action*2,()=>{
    p(body,"0419 0916 1114 1714 2018 1721 1222 0824 0423");
    f(chest,"0521 1320 1620 1023 0523");
    p(t===0?"a48cc7":gold,t===0?"1116 0912 1415 1911 1616":"1116 0609 1213 1513 2106 1912 1616");
    if(t>=2){
      p(mane,"1516 2411 2016 2516 1919 2222 1721");
      f(ivory,"1716 2213 1817 2117 1720");
    }
    line(ink,9,17,14,17,1.25);
    if(!blink)line(t===0?gold:accent,10,18,13,18,.8);
    line(ink,4,20,5,20,.8);
    line(ink,6,22,11,21,.6);
    if(t>0)line(chest,7,23,4,26,.5);
    if(divine)jewel(14,15,"84e9ff",1.4);
  });
  if(t>=3) {
    p(divine?gold:"aa63d7","1628 2029 2428 2132 1833");
    jewel(20,30,divine?"8155cf":"ff9aea",1.25);
    line(mane,20,35,26,37,.5);
    for(const x of [23,26,29,32])line(mane,x,39,x+1,38,.55);
    if(divine) {
      p("ceb4ff","2617 2808 3303 3112");
      f(white,"2813 2908 3205");
      line(gold,27,19,32,7,.5);
      star(30,12,1);
      line(gold,8,23,11,26,.5);
      line(gold,11,26,10,29,.5);
    }
  }
  if(t>=2) p(mane,"3842 3838 4433 4528 4635 4434 4240");
  for(const [x,y] of [[18,30],[22,34],[30,36],[26,41],[34,31],[39,39]]){
    if(t>=2 && x%3===0)star(x,y,.85);
    else line(ivory,x,y,x,y,.7);
    if(hi)line(mane,x+1,y-1,x+1,y-1,.5);
  }
  if(divine||action)for(let i=0;i<5;i++){
    const a=time+i*1.25;
    star(24+19*Math.cos(a),24+14*Math.sin(a),.7);
  }
}

const newPalettes = [
  ["8bca63", "7b5a45", "a5d87a"], ["d97835", "713b37", "ffb44f"], ["587e55", "354537", "d6e8aa"],
  ["d7d7ce", "777d91", "a9edff"], ["343344", "80758d", "efe6ca"], ["9ba9bd", "4d506d", "a896ff"],
  ["72d894", "378a76", "c1ffad"], ["829649", "4a5636", "d5ef58"], ["385646", "263b3a", "a9ef55"],
  ["eff4f3", "98b7c7", "a9f4ff"], ["b9d9ed", "6d8fa6", "87efff"], ["7797b5", "4c607d", "d9f7ff"],
  ["44424c", "242330", "ff7138"], ["413741", "211f2b", "ff633c"], ["733b39", "392b3a", "ff8c48"],
  ["e9b94d", "a56632", "fff18a"], ["49c3b5", "276b7e", "9bfbef"], ["6667bb", "30315e", "e2ceff"],
];

function coat(n,t){
 const base=newPalettes[n][0];
 return t===4?["","fff3c9","","f7e6cd","e1d2ab","f2e2bd","518fc5","56b698","63837d","eee2ff","8df1db","b0cbe3","766594","9c5d39","b77844","f6e3ad","89ffff"][n]:t===3?tint(base,-20):base;
}
function family(n,ctx) {
 const {accent,divine,epic,t,pulse,blink,action,time,hi,shift,star,jewel}=ctx;
 const [base,d,light]=newPalettes[n];
 const b=coat(n,t);
 const w=ivory,g=gold,k=ink,l=t>=2?accent:light,r=divine?"fff4bf":epic?"dc74ff":"ff6944";
 let flipped=false;
 function both(fn){fn(); flipped=true; fn(); flipped=false;}
 const X=x=>flipped?47-x:x;
 const path=s=>!flipped?s:s.split(" ").map(v=>String(X(+v.slice(0,2))).padStart(2,"0")+v.slice(2)).join(" ");
 const p=(c,s)=>ctx.p(c,path(s)),f=(c,s)=>ctx.f(c,path(s));
 const o=(c,x,y,a,h)=>ctx.o(c,X(x),y,a,h);
 const dot=(x,y,c,a=1,h=1)=>{for(let j=0;j<h;j++)ctx.line(c,X(x),y+j,X(x+a-1),y+j)};
 const ln=(c,x,y,z,v)=>ctx.line(c,X(x),y,X(z),v,.75);
 const eye=(x,y,c=ink)=>{
   dot(x,y,k,3,blink?1:4);
   if(!blink){dot(x,y+1,c,2,2);dot(x,y,white);dot(x+1,y+2,k)}
 };
 const flame=(x,y)=>shift(0,pulse,()=>{o(r,x,y+4,2,3);ln(r,x,y+3,x+1,y-1);dot(x,y+4,w,1,2)});
 const wave=t?pulse:0;
 // Tier silhouettes behind the body
 if(t>=2) switch(n) {
 case 1: p(epic?"552965":d,t===2?"2419 3012 3910 3417 3921 3221 2926":"2319 2710 4205 3712 4311 3718 4223 3119 2728");ln(l,27,19,36,11);break;
 case 3: case 5: case 12: case 16:
   if(t>=3)both(()=>shift(0,wave*1.5,()=>{
     p(divine?"fff3ce":"8e60ba",n===12?"1725 0719 0321 0723 0429 0932 1030 1434":"1925 1109 0306 0714 0313 0619 0323 1027 0537 1434");
     f(l,"0612 1418 1624 1119");ln(l,7,23,12,28);
   }));break;
 case 4:both(()=>p(epic?"845189":d,"1728 0515 0709 0916 1820"));break;
 case 6: if(t>=3)for(const x of [7,15,35,42])o(epic?"bb68d8":"77ceee",x,17+Math.sin(x+time)*5,2,2);break;
 case 7:case 8:both(()=>p(t===2?"287857":epic?"78376a":"339b8a","1728 0511 1215 1506 2321"));break;
 case 9:case 10:both(()=>p(t===2?"80c2dd":epic?"aa7bdf":"7ad3cd","1628 0622 1029 0330 1134 0737 1939"));break;
 case 11:both(()=>p(t===2?"69a2cf":epic?"9f69df":"72d5df","1918 1109 0305 0616 0414 1123"));break;
 case 13:case 14:both(()=>p(epic?"883d8b":"863845","1827 0912 1616 1307 2321"));break;
 case 15:p(epic?"b65edf":"e89548","2327 3212 4110 3618 4217 3227");break;
 }
 const hop=n===9?-action*6:n===4?action*4:n===5?-action*3:0;
 shift(0,hop+Math.round(pulse*.55),()=>{
 switch(n){
    case 1: // Cinderfang
      p(d, "2632 3535 4031 4126 4332 4037 3239 2638");
      if(t) flame(41, 21);
      o(b, 24, 33, 9, 7);
      p(d, "2330 2819 3615 3319 3627 3125 3029 2728");
      f(r, "2616 3218 3021 3325 2923 2627 2721");
      o("efb35b", 19, 34, 5, 6);
      p(b, "0726 1223 1420 1213 1918 2516 2319 2624 2329 1531 0929");
      if(t) p(w, "1920 2115 2611 2318");
      f(d, "1224 2022 1727 1427");
      eye(15, 23, g);
      dot(9, 26, k); dot(13, 30, w, 2);
      f("873836", "2419 2919 3324 2822 2528");
      dot(12, 28, d, 6); dot(14, 29, w);
      dot(16, 35, "bb7041", 6);
      o(b, 24, 32, 2, 3);
      o(b, 28, 36, 4, 3);
      for (const x of [16, 26]) o(b, x, 40, 3, 2);
      break;
    case 3: // Tomb Moth
      both(() => shift(0,wave*2,()=>{
        p("948dc3", "2228 1430 1038 1636 1739 2235");
        p("b5cadd", "2228 1718 0815 0517 0727 1232 1931");
        f(w, "0717 1419 2026 1624 1025 0928");
        o("737195", 14, 26, 4, 4);
        dot(11, 24, w, 7, 4); dot(13, 28, w, 3, 2);
        dot(12, 25, k, 2, 2); dot(15, 25, k, 2, 2);
        f(l, "2223 1714 1413 1612 1914");
      }));
      o("9889be", 24, 31, 3, 6);
      o(w, 24, 24, 5, 5);
      both(() => eye(20, 23, d));
      break;
    case 4: // Gravekeeper
      both(() => {
        for (let j = 0; j < 4; j++) {
          const x = 6 + j * 3, y = 20 + j * 4;
          const pt = (a, h) => String(a * 100 + h).padStart(4, "0");
          p("514764", [pt(21, 28+j), pt(x+3,y), pt(x,y+3), pt(x-2,35+j*2), pt(x+2,y+4), pt(20,31+j)].join(" "));
        }
      });
      o("493e61", 24, 22, 9, 9);
      f(w, "1719 2120 2316 2516 2720 3119 2823 2524 2428 2224 1923");
      dot(21, 20, d, 2, 2); dot(25, 20, d, 2, 2);
      o(b, 24, 31, 8, 6);
      both(() => {
        eye(19, 30, "ff5779"); dot(17, 29, r, 2);
        dot(20, 36, w, 1, 3);
        dot(8, 28, g, 1, 6); o(g, 8, 34, 1, 2);
      });
      break;
    case 5: // Cryptbound Pegasus
      p("887dea", "3226 3923 4527 4126 4535 4232 4238 3832 3730");
      p(d, "1826 3328 3436 3742 3442 3036 2932 2131 1841 1442");
      p("dedaca", "1021 1514 2016 2126 3225 3529 3136 3242 2842 3036 2829 1931 1437 1242 0842 1036 1629");
      p("3e365a", "1726 2926 2832 2033 1630");
      for (const x of [19, 22, 25]) {
        dot(x, 27, w, 2, 4); dot(x+1, 31, b, 2);
      }
      if(!t)p("a497d2","1926 2318 3015 2719 3119 2824");
      else shift(0,-wave-action*2,()=>{p("aaaff6", "2026 2317 3209 4206 3613 4112 3419 3719 3124 2626");
      f(w, "2223 2517 4007 3215 2717 3515 2820 3320 2524");
      f(d, "2524 3419 3023");});
      p("8563dd", "0917 1510 2313 2014 2519 2118 2323 1820 1616");
      p("e7e1d3", "0519 1114 1210 1514 1814 1619 0825 0423");
      f(d, "0917 1516 1319 1021");
      if(t) f("8f8bca", "2420 3712 3018");
      if(t) f("807bbb", "2424 3418 2923");
      f("c6b7fd", "1712 2014 1814 2217 1716");
      dot(10, 17, k, 5, 3);
      dot(11, 17, "68ffff", 3, 2); dot(6, 21, k, 2);
      break;
    case 6: // Bog Bubble
      p("509b4b", "2420 2213 1711 1714 2116 2321 2516 3015 3111 2612");
      p(divine?"4994c0":epic?"318c83":"50c37c", "0937 1232 1519 2216 2918 3430 3936 3740 2942 1442 0939");
      f(divine?"96dfec":"9bef88", "1037 1634 2036 2736 3333 3737 2939 1739");
      f("acfbb6", "1528 1719 2320 1922");
      both(() => {
        eye(17, 28, "205759");
        dot(15, 33, "f99889", 3);
      });
      dot(22, 33, d, 4); dot(23, 34, d, 2);
      for (const [x,y,a] of [[33,19,2],[38,13,3],[10,28,1],[28,24,1]]) {
        o(b, x, y, a, a); dot(x-1, y-1, w, 2);
      }
      break;
    case 7: // Mireback
      both(() => o("677e3f", 12, 34, 7, 6));
      o(b, 24, 32, 14, 9);
      o("d4bb74", 24, 35, 11, 5);
      both(() => {
        o(b, 16, 24, 6, 6);
        o(l, 16, 25, 4, 3);
        dot(16, 23, k, 2, 5);
        f("49662f", "1021 2224 2126 1123");
        p(b, "1332 1736 1640 2142 1142");
        dot(9, 33, l, 3, 2); dot(12, 30, l, 2);
        dot(20, 29, k);
      });
      f(k, "1233 2031 2731 3534 2733 2033");
      break;
    case 8: // Venomroot
      o(d, 24, 37, 15, 5);
      p(b, "2037 2419 2120 2411 2820 2736");
      both(() => {
        p("387567", "2139 1133 0821 1220 1630 2535");
        f(l, "1230 1629 1431 1732 1634");
        shift(0,(flipped?1:-1)*(wave+action*3),()=>{p("90578d", "0723 0516 1019 1514 1519 2018 1624 1926 1226");
        p(b, "0324 0920 1420 1326 0728 0327");
        dot(8, 22, k, 5, 3); dot(8, 23, l, 4);
        dot(6, 28, w, 1, 2); dot(10, 28, l, 1, 3);});
        p(b, "1239 1735 2437 2039 1543 0843");
        dot(13, 39, l, 3); dot(16, 37, l, 2);
      });
      if(t)p("a05e91", "1916 1509 2112 2406 2712 3309 2918");
      p("397262", "1814 2412 3014 2820 2423 2019");
      both(() => {
        dot(19, 15, k, 4, 4); dot(20, 16, l, 3, 2); dot(21, 21, w, 1, 3);
        dot(22, 28, l, 2); dot(21, 31, l, 2);
      });
      break;
    case 9: // Snowpuff
      o(w, 35, 34, 4, 4);
      both(() => {
        p(b, "1925 1314 1408 1810 2120 2125");
        f("71d6f5", "1414 1408 1810 1915");
        f("ecafb8", "1615 1815 2022");
        o(b, 18, 40, 4, 2);
      });
      o("d3e8f4", 24, 32, 12, 8);
      o(b, 23, 28, 10, 8);
      both(() => {
        eye(17, 27, "594563");
        dot(16, 32, "ffbdba", 3);
      });
      dot(22, 31, "ae6177", 3); dot(23, 32, d);
      star(37, 19);
      break;
    case 10: // Rimeclaw
      p(d, "3031 3730 3933 3337");
      o("80a7ca", 25, 33, 10, 8);
      p(b, "1229 2030 2638 2642 2042 1835 1742 1042");
      p("bacfe9", "2710 2819 3124 2823 3228 2528 2234 1931 1533 1128 0629 1024 0724 1019 0809 1517 2116");
      f(d, "1014 1619 1219"); f(d, "2119 2614 2519");
      f(w, "1025 1823 2625 2228 1829 1527");
      both(() => {
        const x = flipped ? 24 : 12;
        dot(x, 21, k, 5, 3); dot(x+1, 22, l, 3, 2);
      });
      dot(16, 25, k, 4); dot(17, 26, k, 2);
      dot(14, 22, d, 2, 2); dot(21, 22, d, 2, 2);
      f(d, "2730 3329 2932 3332 2834");
      f(d, "1517 2017 1821");
      for (const x of [12, 21, 31]) o(l, x, 41, 3, 1);
      break;
    case 11: // Glacierhorn
      o(d, 24, 28, 14, 11);
      both(() => {
        o(b, 17, 39, 5, 3);
        p(b, "1919 1020 0428 0727 0336 0634 0639 1238 1730 1529 2125");
        o(d, 9, 37, 5, 4);
        for (const x of [6,9,12]) dot(x, 37, b, 1, 3);
        p("a3d6ed", "0724 1218 2018 2127 1724 1428 1424 1027 1123");
        if(t>=2)p("58bade", "1918 1013 0906 1411 2012");
        if(t>=2)f(l, "1010 1312 1713 1615");else if(t)p("80bfea","1916 1211 1711");
      });
      p("c2dce9", "1418 2012 2713 3319 3028 2726 2533 2128 1930");
      o("3f5677", 24, 21, 7, 6);
      both(() => {
        f(b, "1616 2319 2221 1719");
        dot(19, 21, l, 4, 2);
        dot(20, 25, w, 1, 3);
      });
      dot(22, 24, k, 4);
      f("4b6990", "1729 2031 2230 2435 2531 3030 2736 2334 1937");
      break;
    case 12: // Coalimp
      p(d, "2436 3339 4036 4029 4237 3741 2641");
      flame(40, 23);
      both(() => {
        p(b, "2134 1538 1442 1942 2238");
        p("894251", "1826 0823 0516 1520");
        if(t)p(r, "1720 1412 1816 2118");
      });
      o(b, 24, 34, 6, 5);
      o("52485d", 24, 24, 9, 7);
      both(() => {
        f(k, "1621 2324 2227 1826");
        dot(18, 24, l, 4); dot(19, 25, g, 2);
        dot(20, 29, w, 1, 2);
        o(b, 17, 34, 2, 3);
      });
      dot(21, 28, r, 6);
      break;
    case 13: // Hellhound
      p(b, "3029 4030 4419 4528 4233 3334");
      f(r, "4029 4221 4018 4419 4313 4619 4427");
      p(d, "1231 1928 2137 1742 1442 1737");
      p(d, "2731 3431 3742 3242 3438");
      p("514356", "0925 1718 2424 3027 3525 3831 3635 4142 3742 3134 2231 1636 1243 0743 1039 1332");
      p(b, "0425 0921 1015 1419 2013 1820 2519 2124 2525 1930 1428 0529");
      f("ee4930", "1419 1722 1425 1825 1529 1626 1125 1522");
      f(r, "2124 2728 2529 2933 2330 2428");
      f(l, "3226 3529 3332 3734 3132 3329");
      dot(8, 23, k, 5, 2); dot(9, 24, g, 3);
      dot(7, 29, w, 1, 2);
      dot(5, 27, k, 7); dot(8, 28, w);
      f("796572", "1429 1831 1634 1731");
      dot(9, 41, r, 3); dot(38, 41, r, 2);
      break;
    case 14: // War Drake
      p(d, "2534 4237 4530 4538 3841 2740");
      p("954134", "1024 2220 3324 3934 3539 3843 3043 3036 2234 1743 0943 1336");
      p("532a3b", "1927 2414 3609 3314 4214 3818 4326 3932 3530 3134 2728");
      f("bf4930", "2317 3510 3016 3915 3518 4027 3421 3529 2922 3029 2521");
      f(g, "2319 3215 2720 3027");
      p("a64836", "0324 1020 0915 1518 2410 2118 2717 2124 2625 2030 1627 1129 0428");
      if(t)p("d59560", "1119 0615 0609 1015 1417");
      if(t)p("e8a659", "1619 2112 2907 2415");
      f(d, "0624 1719 1325 2023 1627 0926");
      dot(10, 23, g, 5); dot(11, 24, w, 2);
      dot(7, 28, w, 2, 2);
      f(d, "2519 3018 3428 3023");
      f(d, "3217 3619 4027 3421");
      f("ffbf63", "2126 2425 2128");
      dot(10, 41, w, 3); dot(31, 41, w, 3);
      for (let j = 0; j < 3; j++) {
        dot(16-j, 30+j*3, l, 5);
        dot(32+j, 31+j*2, r, 3);
      }
      break;
    case 15: // Crownling
      p(b, "2034 2935 3539 4036 4029 4327 4337 3742 2341");
      o("da8d38", 24, 34, 8, 7);
      o("ffe59b", 20, 35, 5, 6);
      p(b, "1024 1320 2218 3021 3520 3026 3229 2629 2332 1131 0828");
      p(g, "1419 1112 1715 2110 2315 2912 2619");
      dot(19, 16, "fa6672", 3, 2);
      eye(17, 23); dot(10, 26, k);
      dot(15, 29, w, 6);
      dot(12, 28, d, 7); dot(21, 26, r, 3);
      f(d, "2422 3221 2724");
      o(b, 27, 35, 3, 2);
      for (const x of [16,26]) o(b, x, 41, 3, 1);
      break;
    case 16: // Stormscale
      p("21617a", "2230 3433 4230 4419 4530 3936 2837");
      p(b, "1121 2319 2125 3229 3534 3136 3339 2840 2434 1932 1338 0938 1530");
      p(d, "2226 2815 3911 3317 3818 3025 3028");
      f(l, "2325 3016 3614 2919 3419");
      p("32a79e", "0423 1217 2016 2519 2121 2621 1826 0726");
      p(l, "1617 2210 2611 3306 2714 2313 2117");
      f(w, "0919 1209 1315 1513 1518");
      dot(11, 20, k, 6, 2); dot(12, 21, l, 4);
      f(l, "1226 2123 1727 2526 1930 2127");
      f(l, "2730 3331 3133 4032 2935 3032");
      star(40, 18);
      dot(7, 24, d, 7); dot(9, 25, w);
      f("b6fbee", "1628 1927 1731 1433");
      dot(10, 37, l, 3); dot(29, 39, l, 3);
      break;

 }
 // Individually shaped crests, ornament, armour and action frames
 switch(n){
 case 1:
   if(t)f(r,"1727 2225 2028 2327 1929");
   if(t>=2)p(l,"1619 1509 1914 2607 2117");
   if(epic||divine){p(divine?gold:"423652","2129 2928 2635");jewel(25,30,l)}
   if(action)shift(-5*action,0,()=>flame(8,24));break;
 case 3:
   if(t)both(()=>{p("91d1c1","0816 0410 1315 1719");ln(l,6,17,10,23);dot(12,34,l,3);});
   if(t>=2)both(()=>{p(l,"2220 1610 1210 1811 2317");jewel(X(13),34,l)});
   if(t>=3)both(()=>{o(divine?gold:"7936a6",11,17,3,2);jewel(X(11),17,ink)});
   for(let i=0;i<action*12;i++)star(5+i*3,22+Math.sin(i)*action*13,.7);break;
 case 4:
   if(action)ln(w,24,0,24,15);
   both(()=>{
     if(t){ln(g,11,25,10+wave,34);jewel(X(10+wave),34,accent)}
     if(t>=2)p(divine?w:l,"1319 1412 1710 1616 2021");
     if(t>=3){p(divine?g:"b25cca","1928 1327 1038 1532");jewel(X(6),17+wave,accent)}
   });break;
 case 5:
   if(t)p(l,"1414 2012 2515 2015 2419 1717");
   if(t>=2){ln(l,23,23,38,10);jewel(18,25,l)}
   if(t>=3)for(let i=0;i<4;i++)ln(l,23+i,24,42-i*2,8+i*4);
   if(action)p(l,"1628 0827 0632 0929 1631");break;
 case 6:
   if(t){o("64a649",22,18,6,1);p("83cb66","2117 1313 1008 1710");}
   if(t>=2)both(()=>p(epic?"e586cd":w,"2318 1512 2012 2416 2310 2515"));
   if(epic||divine)for(let i=0;i<4;i++)star(16+i*5,26+Math.cos(i+time)*3,1);
   for(let i=0;i<action*5;i++)o(b,9+i*7,23-action*(7+i*2),1,1);break;
 case 7:
   if(t)both(()=>{p("729548","1019 0814 1719");o(light,9,35,1,1);dot(15,21,light,2)});
   if(t>=2)o(l,24,37,5,2+wave);
   if(t>=3)both(()=>{p(divine?g:"ba609c","1119 0616 0913 1313 1617 1217");dot(10,14,w,2)});
   if(action)ctx.line("fc8197",23,33,23-19*action,33+5*action,2);break;
 case 8:
   if(t)both(()=>{ln(l,7,18,13,21);ln(l,12,31,19,36)});
   if(t>=2){jewel(24,14,l);dot(21,21,l,1,4)}
   if(t>=3)for(const [x,y] of [[9,18],[24,12],[38,18]])shift(x-24,y-12+wave,()=>p(divine?gold:"b059b5","1912 1807 2209 2405 2609 3007 2912"));
   if(action)for(let i=0;i<3;i++)o(ink,10+i*14,25-(i%2)*6,2,1+Math.round(action));break;
 case 9:case 10:
   if(t&&n===9)both(()=>p("8cdbda","1312 1406 1812 1616"));
   if(t&&n===10){p(l,"0915 0605 1416");p(l,"2216 2905 2616")}
   if(t>=2){p(l,"1434 2237 3133 3037 2339 1838");jewel(22,37,white)}
   if(t>=3&&n===10){p(l,"1029 0218 0428 1232");p(l,"2629 3518 3428 2532")}
   if(t>=3&&n===9)both(()=>p(divine?"70ddd6":"b87deb","1319 0808 1616 1505 1916"));
   if(n===10&&action){o(b,15-action*7,35-action*7,3,2);star(6,24)}break;
 case 11:
   if(t)both(()=>ln(light,10,9,18,15));
   if(t>=2)both(()=>{p(epic?"a470e7":"67bfe6","0531 1231 1535 0637");ln(white,7,33,10,33)});
   if(t>=3)both(()=>{p(l,"1420 0519 0724 0426 1327");jewel(X(10),23,g)});
   if(action)both(()=>o(b,10+action*9,34-action*6,5,4));break;
 case 12:
   if(t)both(()=>p(r,"1619 1510 2016"));
   if(t>=2){flame(41,20+wave);p(l,"2031 2432 2831 2437")}
   if(t>=3){o(divine?g:"db89fa",24,9+wave,8,1);jewel(24,33,l)}
   break;
 case 13:
   if(t)f(r,"1826 2329 2031 2531 2034 2232 1731");
   if(t===1)p("743d3c","1627 1717 2426");
   if(t>=2)for(let i=0;i<3;i++)shift(i*4,i,()=>p(epic?"463253":"9d5040","1826 1720 2324 2428"));
   if(t>=3)for(let i=0;i<4;i++)shift(i*4,Math.sin(time+i),()=>flame(18,13));
   if(action)for(let i=0;i<3;i++)o("9991a9",6+i*3,26-i*3-action*5,1,1);break;
 case 14:
   if(t)f(r,"1231 1829 1633");
   if(t>=2)for(let i=0;i<3;i++)shift(i*4,i,()=>p(divine?g:"463244","2029 2324 2728 2433"));
   if(t>=3){p(l,"1717 2407 3404 2710 2516");ln(l,29,19,37,25)}
   if(action)for(let i=0;i<4;i++)flame(5+i*2,27+i*action);break;
 case 15:
   if(t){jewel(20,16,t===1?"55d79e":accent);p("ffac52","1129 1732 2829 2434 1734");jewel(19,33,accent)}
   if(t>=2)p(epic?"cc8bed":divine?g:"78d6ff","2519 3112 3020 3521 2824");
   if(t>=3||action)shift(0,-3-action*3+wave,()=>{p(divine?g:accent,"1115 1009 1712 2106 2512 3310 2816");jewel(21,12,"8a458e")});
   break;
 case 16:
   if(t){ln(l,19,24,26,28);p(l,"1918 2310 2809 3204 3012 2612 2118")}
   if(t>=2)p(l,"1217 0808 1513 1406 1814");
   if(t>=3)f(l,"2920 3714 3418 4217 3224 3519");
   if(action)f(white,"0404 1111 0711 1319 0410 0810");break;
 }
 if(divine){star(14,29,1,gold);star(31,20+wave,1,gold)}
 if(hi&&t>=2)for(let j=0;j<3;j++)ctx.line(l,23+j,34-j*.5,23+j,34-j*.5,.5);
 });
}

export const artKey=id=>({0:"mosscap",2:"wolf",17:"elder"})[id]??id;

// Map sprites use the same scan converter, outlines and rarity palettes as portraits.
// Profiles face right. The display layer reflects the complete pose for left.
function walkingPet({p,o,line,shift,star,t,accent,blink,divine},{id:n,face,step}){
 const side=face==="side",back=face==="up",lift=Math.abs(step);
 const b=n===0?["b34735","629239","28748a","77389e","4c519a"][t]:
   n===2?["858695","51684a","526b75","514675","dddbea"][t]:
   n===17?["50458d","454499","3d4493","453187","40347f"][t]:coat(n,t);
 const d=tint(b,-48),l=t?accent:newPalettes[n][2],pale=tint(b,43);
 const eye=(x,y)=>{
   if(blink)return line(ink,x-2,y,x+2,y,2);
   o(ink,x,y,1.6,2.3);line(white,x-1,y-2,x,y-2);
 };
 const eyes=(x,y)=>{if(!back){eye(x+5,y);if(!side)eye(x-5,y)}};
 const feet=(x,w,c)=>{
   for(const s of [-1,1]){
     const u=x+s*w+step*s;
     o(c,u,38-Math.max(0,s*step)*3,3,4);
   }
 };
 const fly=[3,5,16,17].includes(n);
 const hop=n===7||n===9||n===6;
 if(!fly&&![4,6,8,15].includes(n)){
   const stride=side?8:6;
   feet(side?25:24,stride,d);
 }
 shift(0,-lift*(fly?3:hop?4:1),()=>{
   const x=side?30:24;
   switch(n){
    case 0:{
      const spot=["ffce76","d8df80","80f0ed","ffa3cb","ffcd68"][t];
      o("edc98b",24,31,10,9);
      if(back||side){
        o("48603b",side?17:24,33,6,6);
        line(gold,side?14:21,32,side?19:26,32,2);
      }
      if(!back){eye(29,31);if(!side)eye(19,31);o(gold,side?35:14,36,2,2)}
      o("6b3527",24,24,18,4);
      p(b,"0525 0717 1211 1807 2907 3609 4117 4325 3326 1825");
      for(const [u,v,r] of [[13,19,3],[24,12,4],[35,20,3]])o(spot,u,v,r,r-1);
      if(t>0)p(l,"2408 1902 2404 3002 2808");
      break;
    }
    case 3:{
      const wing=()=>{
        p(b,"2227 0910 0412 0619 1126 0629 0937 1735 2329");
        o(d,12,19,4,4);line(ivory,11,19,13,19,2);o(l,13,31,2,2);
      };
      o(d,x,28,4,10);
      if(!side)shift(0,-step*4,()=>{
        p(b,"2627 3910 4412 4219 3726 4229 3937 3135 2529");
        o(d,36,19,4,4);line(ivory,35,19,37,19,2);o(l,35,31,2,2);
      });
      line(d,x-3,18,x-8,9,2);line(d,x+3,18,x+8,9,2);
      o(b,x,20,8,7);eyes(x,20);
      shift(side?5:0,-step*4,wing);
      break;
    }
    case 4:{
      for(const s of [-1,1])for(let i=0;i<3;i++){
        const u=24+s*(19-i*3),y=24+i*4+step*(i%2?2:-2);
        line(ink,23,30,u,y,3);line(ink,u,y,u+s,36+i,3);line(pale,u,y,u+s,32+i);
      }
      o(b,side?18:24,back?29:24,12,11);
      o(ivory,side?15:24,back?31:20,5,4);
      o(b,x,back?19:32,9,7);eyes(x,32);
      if(!back)line(l,x,35,x+2,35,2);
      break;
    }
    case 6:
      o(b,24,29,16+lift,12-lift*2);
      line(d,24,19,27,10,2);p(l,"2614 2910 3608 3214");
      o(white,16,24,3,2);o(l,35,33,2,2);eyes(x,29);
      break;
    case 7:
      o(d,24,33,17,7);o(b,24,28,14,10);
      for(const u of side?[32]:[15,33]){o(b,u,21,6,6);if(!back)eye(u+1,21)}
      for(const u of back?[18,25,33]:[13,19])o(l,u,back?28:32,2,2);
      if(!back)line(ink,x-5,30,x+6,30,2);
      break;
    case 8:
      o(b,23,36,14,5);
      for(const [u,v] of side?[[22,21],[36,24],[30,12]]:[[10,23],[38,23],[24,14]]){
        const y=v+(u%3?step:-step);
        line(d,23,35,u,y,5);line(b,23,34,u,y,3);
        o(l,u-2,y,7,7);o(b,u,y,6,5);
        if(!back)eye(u+3,y);
      }
      break;
    case 9:case 11:case 12:{
      if(n===12&&side){line(d,21,36,8,30,3);o(l,8,26,3,5)}
      if(n===11)for(const u of [11,36])o(d,u,31,6,9);
      o(b,23,32,n===11?14:10,9);
      if(n===9){
        for(const s of [-1,1]){
          const u=side?23+s*4:24+s*7;
          o(b,u,14,4,10);line(l,u-1,6,u-1,12,3);
        }
      }else if(n===11){
        p(l,side?"2520 1515 1406 2112 2820":"2019 0914 0705 1511 2317");
        p(l,"2819 3914 4105 3311 2517");
      }else{
        p(b,"2227 0513 0824 1428");if(!side)p(b,"2627 4313 4024 3428");
        for(const u of [x-5,x+5])o(l,u,15,2,5);
      }
      o(b,x,24,10,9);
      if(n===11&&!back)o(d,x,26,8,6);
      eyes(x,24);
      if(n===9&&(back||side))o(white,side?12:24,35,4,4);
      if(n===12&&back)o(l,24,35,3,5);
      break;
    }
    default:{
      const cat=n===10,canine=n===2||n===13,horse=n===5;
      const winged=[1,5,14,16,17].includes(n);
      const mane=n===2?["d6c6aa","8ba454","9eb6c1","a170d9","fff4da"][t]:
        n===17?["9983c7","57bcac","68ccfc","c171ee","f5d184"][t]:l;
      const tail=()=>{
        if(cat)o(pale,side?12:22,32,4,4);
        else shift(0,step*2,()=>{
          p(b,side?"2236 1236 0629 0419 1127 2129":"2630 2929 3136 3837 4132 4039 3243 2338");
          line(mane,side?6:39,side?24:37,side?9:36,side?28:39,2);
        });
      };
      if(side)tail();
      o(b,side?22:24,31,side?12:10,8);
      if(n===15)o(b,23,37,13,4);
      const wing=()=>{
        shift(0,step*3,()=>{
          p(horse?ivory:d,"2628 2009 0610 1115 0517 1221 0926 1625 1929");
          line(mane,11,13,22,24,2);
        });
      };
      if(winged&&!side){
        wing();shift(0,step*3,()=>{
          p(horse?ivory:d,"2228 2809 4210 3715 4317 3621 3926 3225 2929");
          line(mane,37,13,26,24,2);
        });
      }
      const head=()=>{
        if(n===15)p(gold,side?"2217 1810 2509 2703 3109 3706 3517":"1617 1306 2009 2403 2809 3506 3217");
        else{
          const horn=canine||cat||horse?b:mane;
          p(horn,side?"2419 1706 3014":"1619 1306 2416");
          p(horn,side?"3016 3207 3719":"3219 3506 2416");
        }
        if(n===2||n===17||horse)o(mane,x-3,22,11,10);
        o(b,x,21,10,9);
        if(cat){line(d,x-4,14,x-3,18,2);line(d,x+1,13,x+1,17,2)}
        if(!back){
          o(horse?ivory:pale,side?38:x,26,side?5:6,4);
          if(cat||canine||horse)line(ink,side?41:x-1,24,side?43:x+1,24,2);
          eyes(x,20);
          if(n===13||n===14)line(l,x-3,18,x+1,22,2);
        }else line(mane,22,19,25,28,3);
      };
      if(back){head();o(b,24,32,10,7);tail()}
      else head();
      if(winged&&side)wing();
      if(n===17)star(17,28,2,white);
      if(n===13||n===14)line(l,side?15:20,32,side?19:24,35,2);
      if(n===16)line(l,side?14:22,13,side?18:25,17,2);
      if(n===2&&!back)line("b9ccde",x-2,30,x-4,35,2);
    }
   }
   if(t>0)star(11,17,divine?3:2);
   if(t>=2)star(37,32,2);
 });
}
