const ink="#101029",gold="#edb657",sun="#fff2af",pale="#d9ddff",steel="#8887b9",stone="#514e83";
const {sin,cos,round,abs,PI}=Math;
export function pen(c){
  function r(x,y,w,h,color){c.fillStyle=color;c.fillRect(round(x),round(y),round(w),round(h))}
  function oval(x,y,a,b,color){
    for(let i=-b;i<=b;i++){
      const d=round(a*Math.sqrt(1-i*i/(b*b)));
      r(x-d,y+i,d*2+1,1,color);
    }
  }
  function line(x,y,u,v,color,size=1){
    const n=Math.max(1,Math.ceil(Math.max(abs(u-x),abs(v-y))));
    for(let i=0;i<=n;i++)r(x+(u-x)*i/n,y+(v-y)*i/n,size,size,color);
  }
  function glow(x,y,d,color){
    const g=c.createRadialGradient(x,y,0,x,y,d);
    g.addColorStop(0,color);g.addColorStop(1,"transparent");r(x-d,y-d,d*2,d*2,g);
  }
  function star(x,y,d,color){r(x-d,y,d*2+1,1,color);r(x,y-d,1,d*2+1,color);r(x,y,1,1,"#fff")}
  return {r,oval,line,glow,star};
}
export function sky(c,w,h,t,x=0,y=0){
  const {r,oval,glow,star}=pen(c);
  r(0,0,w,h,"#080a24");
  glow(w*.74-x*.12,h*.36-y*.12,w*.7,"#443372");
  glow(w*.23,h*.78,w*.65,"#1c4165");
  for(let i=0;i<w*h/340;i++){
    const a=((i*71.7-x*.17)%w+w)%w,b=((i*i*23.7-y*.2+t*2)%h+h)%h;
    if(i%29===0)star(a,b,1,gold);
    else r(a,b,1,1,sin(t+i)>.4?pale:"#787ba6");
  }
  const u=w*.78-x*.14,v=h*.25-y*.12;
  glow(u,v,55,"#c47771");oval(u,v,21,21,"#ffcc95");oval(u-3,v-2,21,21,"#291f49");
  for(let i=0;i<16;i++){
    const a=(i*73+t*3+1024-x*.31)%(w+112)-56,b=(i*131+1500-y*.27)%(h+60)-30;
    for(let j=0;j<4;j++)oval(a+j*14,b+sin(i+j)*5,24,6+j,"#8987d018");
  }
}
export function keeper(c,t){
  const {r,line,oval,glow,star}=pen(c);
  glow(0,-30,53,"#877afea0");
  oval(0,-48,19,19,gold);oval(0,-48,18,18,ink);
  oval(0,-48,16,16,sun);oval(2,-49,16,16,"#201836");
  for(let i=0;i<12;i++){
    const a=t*.46+i*PI/6;
    star(21*cos(a),-48+21*sin(a),i%3?1:3,gold);
  }
  for(const s of [-1,1]){
    for(let i=0;i<3;i++){
      const x=s*(i===1?35:28),y=-47+i*17+3*sin(t*1.9+s+i*2);
      line(8*s,-28,x,y+6,ink,4);line(8*s,-28,x,y+6,steel,1);
      oval(x,y+4,5,2,gold);oval(x,y,4,4,steel);oval(x-1,y-1,3,3,pale);
      for(let j=-2;j<=2;j++)line(x+j,y,x+2*j,y-8+abs(j)*2,pale);
      star(x,y,1,gold);
    }
    for(let i=0;i<39;i++){
      const x=s*(11+i*.24+sin(i*.13+t)*2);
      r(x-5,-34+i,10,1,ink);r(x-4,-34+i,6,1,"#393974");
      r(x+s*3,-34+i,1,1,i%6?gold:sun);
    }
  }
  for(let i=0;i<44;i++){
    const w=round(8+i*.17+7*Math.exp(-i*.28));
    r(-w,-33+i,w*2,1,ink);
    for(let j=1;j<w;j++)for(const s of [-1,1])
      r(j*s,i-33,1,1,j===w-1||j===round(w*.56)?gold:["#252451","#34336a","#191940"][j%3]);
  }
  for(const s of [-1,1]){
    line(s*15,-33,0,-20,gold,2);line(s*15,-30,0,-17,sun);
    line(s*12,-26,0,6,gold);
  }
  oval(0,-41,13,15,ink);oval(0,-42,11,14,stone);oval(0,-41,10,12,gold);
  oval(0,-41,9,11,ink);oval(0,-40,7,10,"#aaa7c5");oval(-1,-42,6,9,"#fff8dd");
  line(0,-60,-5,-50,sun);line(0,-60,5,-50,sun);
  star(0,-53,3,gold);star(0,-20,4,sun);glow(0,-20,11,"#ffc54988");
}
export function scales(c,t,wins=0){
  const {r,line,oval,glow,star}=pen(c);
  glow(0,-36,50,"#ffb95163");
  for(let i=0;i<3;i++)r(-14+i*3,-4-i*3,29-i*6,3,i===1?steel:gold);
  r(-3,-49,7,39,stone);r(-2,-49,3,39,sun);
  for(const s of [-1,1]){
    const y=-43+s*(3+sin(t)*2)*(1-wins/42);
    line(0,-44,s*28,y,gold,3);line(0,-44,s*28,y,sun);
    for(const k of [-1,1])line(s*28,y,s*28+9*k,y+19,gold);
    oval(s*28,y+20,11,3,gold);oval(s*28,y+19,11,2,sun);
    glow(s*28,y+12,17,s<0?"#ffda75":"#a365ff");
    oval(s*28,y+11,6,6,s<0?sun:"#ad8fff");
    if(s>0)oval(s*28+1,y+10,5,5,ink);
    star(s*28,y,3,sun);
  }
  oval(0,-48,8,8,gold);oval(0,-48,7,7,ink);star(0,-48,5,sun);
}
function effigy(c,id,color){
  const {r,oval,line,star,glow}=pen(c);
  function figure(x,y,s=1){
    oval(x,y-21,10,12,ink);oval(x,y-22,9,11,steel);oval(x+2,y-21,7,9,stone);
    oval(x,y-21,6,7,pale);r(x-6,y-23,13,3,ink);
    for(let j=0;j<25;j++){
      const w=round(9+abs(j-11)*.31);
      r(x-w,y-13+j,w*2,1,stone);r(x-w+1,y-13+j,4,1,steel);
      r(x+round(s*(j/3-4)),y-13+j,2,1,pale);
    }
    for(const k of [-1,1])line(x+k*11,y-13,x,y-4,gold,2);
  }
  glow(0,-31,46,color+"99");
  if(id===2){
    line(8,-62,-6,-34,sun,5);line(-6,-34,7,-34,sun,5);line(7,-34,-4,-3,sun,4);
    for(let i=0;i<85;i++){
      const x=sin(i*.17)*15,y=-6-i*.57;
      oval(x,y,5,4,stone);oval(x-1,y-1,4,3,steel);r(x-1,y-3,2,1,pale);
    }
    oval(14,-55,10,6,steel);r(16,-57,4,2,sun);line(8,-58,4,-65,pale,2);
  }else if(id===6){
    figure(-15,-20);figure(15,-20,-1);
    for(const s of [-1,1])line(15*s,-26,0,-39,pale,4);
    glow(0,-40,20,color);oval(0,-40,7,7,sun);star(0,-40,9,"#fff");
  }else{
    if(id===1)for(const s of [-1,1])for(let j=0;j<8;j++){
      line(s*8,-19-j*2,s*(22+j),-23-j*5,steel,5);line(s*8,-19-j*2,s*(22+j),-23-j*5,pale,2);
    }
    figure(0,id===0?-16:-25);
    if(id===3){
      for(let j=0;j<24;j++){
        const w=Math.round(2+j*.52);
        r(-w,-68+j,w*2,1,stone);
        r(-w,-68+j,2,1,pale);r(w,-68+j,1,1,steel);
      }
      oval(0,-47,8,8,ink);star(-3,-48,1,sun);star(3,-48,1,sun);
      star(0,-58,3,color);
    }
    if(id===4||id===0){
      const v=id===4?-52:-43;
      r(-10,v,21,4,pale);r(-10,v+3,21,2,gold);
      r(-1,v-7,3,20,gold);
      for(const s of [-1,1]){
        line(s*9,v,s*17,v-9,pale,2);
        line(s*10,v+3,s*16,v-3,steel,2);
        oval(s*14,v+19,7,5,stone);oval(s*14,v+17,7,4,pale);
        r(s*14-6,v+19,13,2,gold);
      }
    }
    for(const s of [-1,1]){
      oval(s*11,-32,6,6,steel);line(s*12,-31,s*6,-22,pale,4);
      if(id===0)oval(s*9,-12,9,7,steel);
      if(id===5)for(let i=0;i<5;i++)line(s*19,-36+i*3,-s*19,-20-i*3,gold);
      if(id===3){
        for(let i=0;i<15;i++)r(i*s,-27-i*.26,1,13,pale);
        line(0,-14,s*15,-18,gold,2);
        for(let i=0;i<3;i++)line(3*s,-24+i*3,s*12,-26+i*3,steel);
      }
      if(id===4){line(7*s,-35,-7*s,-17,sun,2);r(-9,-36,20,3,gold);r(-9,-17,20,3,gold)}
    }
    if(id===0){r(-3,-39,7,34,pale);r(0,-38,3,32,steel);r(-13,-36,27,4,gold);r(-1,-50,3,15,gold);star(0,-51,3,sun)}
    if(id===1){r(-1,-32,3,12,gold);for(let i=-1;i<=1;i++)oval(i*5,-34+abs(i)*3,5,5,color)}
    if(id===5)r(-7,-49,15,4,gold);
  }
  r(-21,-9,43,10,ink);r(-22,-10,45,2,gold);
  for(let j=0;j<6;j++){oval(j*7-17,-5,2,2,steel);r(j*7-18,-6,3,3,ink)}
}

export const islands=[
  ["Might","Strength",-19,0,"#ff8057","Beneath the broken blades, embers still breathe."],
  ["Life","Vitality",19,0,"#79ffbd","The roots drink from a river that falls forever."],
  ["Tempest","Dexterity",-14,14,"#71daff","A silver coil catches lightning between heartbeats."],
  ["Wisdom","Intelligence",-14,-14,"#c098ff","The pages turn to a question you have yet to ask."],
  ["Order","Discipline",0,-19,"#ffd674","A single grain of sand hangs between the hours."],
  ["Fate","Luck",14,-14,"#ff9bd3","Each shard reflects a different road home."],
  ["Harmony","Charisma",14,14,"#fff3ae","Two hands share a light neither could hold alone."]
].map(([name,stat,x,y,color,text],id)=>({name,stat,x,y,color,text,id}));
export const stops=[...islands,{name:"Scales",x:0,y:0},{name:"Vaelis",x:4,y:2},{name:"Chronicle",x:0,y:10}];
const spokes=[...islands,stops[9]];
export function ground(x,y){
  if(x*x+y*y<=36)return true;
  return spokes.some(p=>{
    const d=Math.hypot(p.x,p.y),u=(x*p.x+y*p.y)/d;
    return Math.hypot(p.x-x,p.y-y)<=(p.id==null?2:5.35)||
      u>=0&&u<=d&&Math.abs(x*p.y-y*p.x)/d<=1.55;
  });
}
export function build(){
  const layer=document.createElement("canvas");
  layer.width=layer.height=1024;
  const c=layer.getContext("2d"),{r,line,oval,star,glow}=pen(c);
  c.translate(512,512);
  function bridge(p,from=0){
    c.save();c.rotate(Math.atan2(p.y,p.x));
    const width=Math.hypot(p.x,p.y)*16;
    r(from,-24,width-from,49,"#573360");
    for(let i=from;i<width;i+=8){
      r(i,-23,7,47,"#ac6945");r(i,-21,6,43,"#e9aa58");r(i,-18,5,37,"#fbd378");
      for(const s of [-1,1]){r(i,s*21,8,2,sun);if(i%32===0)star(i,s*21,3,"#fff")}
    }
    c.restore();
  }
  for(const p of spokes)bridge(p);
  for(const p of [...spokes,stops[7]]){
    const {id,color=gold}=p,a=p===stops[7]?102:id==null?42:91;
    c.save();c.translate(p.x*16,p.y*16);
    for(let x=-a;x<=a;x++){
      const edge=Math.sqrt(a*a-x*x),h=round(edge*.56*(.6+.18*sin(x*.27)+.17*cos(x*.12)));
      r(x,edge-2,1,h+4,["#272344","#171831","#40335a"][Math.floor(abs(x)/7)%3]);
      if(x%13===0)r(x,edge,1,h,color+"75");
    }
    oval(0,1,a,a,ink);oval(0,0,a-2,a-2,gold);oval(0,0,a-4,a-4,stone);
    for(let j=-a;j<=a;j+=8)for(let i=-a;i<=a;i+=14){
      const x=i+(j%16?7:0);
      if(Math.hypot(x+7,j+4)>a-10)continue;
      r(x,j,13,7,id===6&&x<0?"#bbb3ca":id===0?"#322339":((i+j)%3?"#68669a":"#7673a1"));
    }
    // Inlaid radial marble, with a different mineral tint on each island.
    if(id!=null){
      oval(0,0,a-6,a-6,color+"24");
      for(let i=0;i<8;i++){
        const f=i*PI/4;
        line(49*cos(f),49*sin(f),74*cos(f),74*sin(f),color+"96");
        star(70*cos(f),70*sin(f),2,color);
      }
    }
    for(const d of [a-9,a-14,a*.52])for(let i=0;i<360;i++){
      const f=i*PI/180;r(d*cos(f),d*sin(f),1,1,color+"a5");
    }
    for(const s of [-1,1]){
      const x=58*s;
      if(id===0){
        for(let j=0;j<9;j++)line(x,j*6-38,s*(29+j*4),j*7-24,color,2);
        line(x,8,s*42,-40,steel,6);line(s*34,-28,s*58,-36,gold,3);
      }
      if(id===1||id===6){
        r(x-4,-34,9,47,"#593552");
        for(let j=0;j<13;j++){
          const u=x+sin(j*3.7)*15,v=-37+cos(j)*15;
          oval(u,v,12,11,id===6&&s<0?ink:"#22526a");oval(u,v-3,10,8,id===1?"#429e91":s<0?stone:pale);
          star(u,v,1,color);
        }
        for(let j=0;j<18;j++)star(s*(30+j*13%33),j*17%40+7,1+j%2,j%3?color:"#ffb6df");
        if(id===1)for(let j=0;j<12;j++)r(s*(39+j),74,1,52-j%5*4,j%3?"#559ddf":"#afffff");
      }
      if(id===2||id===5){
        for(let j=0;j<3;j++){
          const u=x+s*(j-1)*12,v=-22+j*15;
          for(let k=-19;k<20;k++){
            const w=round((19-abs(k))*.45);
            r(u-w,v+k,w*2+1,1,ink);r(u-w,v+k,w,1,color);r(u,v+k,w,1,steel);
          }
          if(id===5)line(u,v,0,-24,gold);
        }
      }
      if(id===3||id===4||p===stops[7]){
        for(let j=0;j<3;j++){
          const u=s*(42+j*13),v=-38+j*26;
          if(id===3){r(u-7,v,15,10,"#633f80");r(u-6,v+2,13,6,sun);r(u-4,v,2,11,gold);continue}
          r(u-5,v-31,11,32,stone);r(u-4,v-31,5,32,pale);r(u-2,v-29,1,27,steel);r(u+3,v-31,1,31,steel);
          for(const k of [0,31]){r(u-8,v-k,17,4,gold);r(u-7,v-k,15,2,pale)}
        }
      }
    }
    if(id!=null)effigy(c,id,color);
    if(p===stops[9]){oval(0,0,23,10,gold);oval(0,0,21,8,ink);glow(0,0,23,"#b0e9ff");star(0,0,5,sun)}
    c.restore();
  }
  // The southern approaches cross in front of the vertical cliff faces.
  for(const p of spokes)if(p.y>0){
    c.save();c.beginPath();c.rect(-340,0,680,370);
    c.moveTo(p.x*16+(p.id==null?42:91),p.y*16);
    c.arc(p.x*16,p.y*16,p.id==null?42:91,0,Math.PI*2);
    c.clip("evenodd");bridge(p,100);c.restore();
  }
  c.save();c.translate(0,-304);c.beginPath();c.rect(-24,90,48,116);c.clip();
  bridge({x:0,y:13},90);c.restore();
  return layer;
}
function kindle(c,t,progress){
  const {star,glow,line}=pen(c);
  c.save();c.globalAlpha=progress;
  for(const s of [-1,1]){
    for(let j=0;j<6;j++){
      const x=s*(10+j*6),y=6+(j%2)*5;
      line(x,y,x+s*6,17-y,"#ff692f",3);
      line(x,y,x+s*6,17-y,sun);
      star(x,y-((j*9+t*17)%45),1,gold);
    }
    glow(s*4,-38,9,"#ff652acc");star(s*4,-38,1,sun);
  }
  glow(0,-51,21+3*sin(t*3),"#ff902ab0");
  for(let j=0;j<6;j++){
    const a=t*.5+j*PI/3;
    star(32*cos(a),-29+32*sin(a),2,sun);
  }
  c.restore();
}
export function restoreForge(canvas,t,id=0){
  const c=canvas.getContext("2d"),{oval,glow}=pen(c);
  c.clearRect(0,0,112,112);c.save();c.translate(56,78);
  glow(0,-23,54,"#ff5b2988");
  oval(0,3,50,16,gold);oval(0,2,49,15,stone);
  effigy(c,id,islands[id].color);if(!id)kindle(c,t,Math.min(1,t*.7));else awakenIsland(c,t,id);c.restore();
}
function awakenIsland(c,t,id){
  const {glow,star,line}=pen(c),color=islands[id].color;
  glow(0,-35,36,color+"66");
  for(let i=0;i<36;i++){
    const a=i*PI/18+t*.45,d=35+sin(a*(id+2))*4;
    star(d*cos(a),-29+d*sin(a),i%6?1:3,i%6?color:sun);
  }
  for(const s of [-1,1])line(2*s,-46,5*s,-46,sun,2);
}
export function living(c,t,victories=[]){
  const {r,oval,line,star,glow}=pen(c);
  scales(c,t,victories.length);
  c.save();c.translate(64,22+round(2*sin(t*2)));c.scale(.55,.55);keeper(c,t);c.restore();
  for(const {id,x,y,color} of islands){
    c.save();c.translate(x*16,y*16);
    for(let j=0;j<23;j++){
      const u=sin(j*17+t*.28)*72,v=52-(j*17+t*10)%116;
      star(u,v,j%6?0:1,color);
      if(id===1)r((j%2?1:-1)*(39+j%12),76+(j*11+t*32)%44,1,5,pale);
    }
    if(id===4||id===3)for(const s of [-1,1]){
      const u=s*52,v=-33;
      oval(u,v,15,15,gold);oval(u,v,13,13,ink);
      for(let j=0;j<12;j++)star(u+12*cos(j*PI/6+t*.2),v+12*sin(j*PI/6+t*.2),1,color);
      line(u,v,u+sin(t)*9,v+cos(t)*9,pale);line(u,v,u-4,v-3,gold);
      if(id===4)for(let j=0;j<8;j++)r(u+16*cos(j*PI/4+t),v+16*sin(j*PI/4+t),3,3,gold);
    }
    if(id===2){
      for(let j=0;j<6;j++)oval(sin(t*.42+j)*56,32+sin(j)*7,22,6,"#cedbff66");
      if(t%6<.42){line(42,-92,25,-72,color,2);line(25,-72,38,-72,color,2);line(38,-72,16,-48,color,2)}
    }
    if(id===5)for(let j=0;j<6;j++)line(j*16-48,-65+sin(t+j)*7,j*16-32,-65+sin(t+j+1)*7,color);
    if(victories.filter(v=>v.stat===id).length===6){if(id)awakenIsland(c,t,id);else kindle(c,t,1)}
    for(const v of victories)if(v.stat===id){
      const u=v.rank*7-17;
      glow(u,-5,8,v.unassisted?gold:color);
      if(v.unassisted){
        for(const s of [-1,1]){
          line(u,-9,u+3*s,-5,gold);line(u+3*s,-5,u,-2,gold);
        }
        star(u,-5,2,sun);
      }else star(u,-5,1,color);
      star(u,-12-(t*9+v.rank*11)%28,1,color);
    }
    glow(0,-8,24,color+"55");c.restore();
  }
}
