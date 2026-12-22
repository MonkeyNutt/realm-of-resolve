// Coordinates in 48-unit art space. Re-scan at each native resolution.
// Paths use pairs of digits for x and y. Offset layers animate independently.
const ink = "151226", ivory = "fff1cf", gold = "ffc451", white = "fffdf1";
const rims = ["ecdfbf","8cec91","66dcff","df8cff","ffe58e"];
function tint(hex,delta) {
  return [0,2,4].map(i=>Math.max(0,Math.min(255,parseInt(hex.slice(i,i+2),16)+delta)).toString(16).padStart(2,"0")).join("");
}
export function render(name,tier,size=96,time=0,action=0) {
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
  ({mosscap,wolf,elder})[name](ctx);
  if(tier>=3) {
    star(5,15+pulse*2,1);
    star(40,9-pulse*2,1.25);
    star(43,37+pulse*2,.6);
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
