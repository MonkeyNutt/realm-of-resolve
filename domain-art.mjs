import {pen} from "./sanctum-art.mjs";
import {colors,guardian} from "./domains.mjs";
import {stage} from "./might.mjs";
const {sin,cos,PI,round}=Math;
const night="#120f2b",light="#fff4cd";
const skies=["","#09534e","#252569","#33245b","#443744","#4b164c","#61365b"];
function tree(c,x,y,h,color){
  const {line,oval,star}=pen(c);
  for(let i=0;i<11;i++){
    const u=x+sin(i*4)*h*.46,v=y-h*(.62+.03*i);
    line(x,y,x+(u-x)*.36,v+h*.19,"#37253d",6);
    line(x+(u-x)*.36,v+h*.19,u,v,"#37253d",3);
    oval(u,v,h*.22,h*.12,"#15565a");oval(u,v-3,h*.19,h*.1,color);
    star(u+4,v,2,light);
  }
}
export function landscape(w,h,s){
  const el=document.createElement("canvas");el.width=w;el.height=h;
  const c=el.getContext("2d"),{r,line,oval,star,glow}=pen(c),color=colors[s];
  r(0,0,w,h,night);
  for(let i=0;i<26;i++){c.globalAlpha=.12+i/32;r(0,h*i/38,w,h/38+1,skies[s])}
  c.globalAlpha=1;glow(w*.58,h*.38,w*.59,color+"77");
  for(let i=0;i<96;i++)star(i*73%w,i*59%(h*.63),i%12?0:1,i%2?color:light);
  const y=h*.66,x=w*.55;
  if(s===1){
    for(let j=0;j<9;j++)tree(c,j*w/8,y,h*(.28+sin(j)*.08),"#246b61");
    tree(c,w*.23,y,h*.54,"#388d6e");
    for(let j=0;j<5;j++)r(w*.8+j*3,y-45,3,49,j%2?"#75d0bc":"#439d9f");
  }
  if(s===2)for(let j=0;j<36;j++){
    const u=(j*73)%w,v=h*(.45+.15*sin(j*2));
    oval(u,v,36,15,"#947ab4");oval(u,v+4,36,15,"#393663");
    if(j%4===0){line(u,v-4,u+8,v-20,color);line(u+8,v-20,u,v-35,color)}
  }
  if(s===3){
    oval(x,y*.51,60,60,color);oval(x,y*.51,58,58,night);
    for(let i=0;i<80;i++)star(x+cos(i)*i*.69,y*.51+sin(i)*i*.69,1,color);
    for(const a of [0,w-34])for(let j=0;j<8;j++){
      r(a,y-j*19-19,34,19,"#251732");
      for(let k=0;k<9;k++)r(a+4*k,y-j*19-12-k%4,3,14,["#714059","#416896","#8b6b59"][k%3]);
      r(a,y-j*19,34,2,"#c18b58");
    }
  }
  if(s===4||s===6){
    for(let i=0;i<9;i++){
      const u=w*i/8,v=h*(.14+.08*cos(i*1.55));
      r(u-6,v,13,y-v,"#4b3b50");r(u-4,v,2,y-v,"#b3937b");
      r(u-9,v,19,4,color);r(u-8,y-4,17,4,color);
      if(s===6){oval(u,v-7,5,8,i<5?light:night);star(u,v-10,2,color)}
    }
  }
  if(s===5)for(let j=1;j<=7;j++){
    const u=w*(j/8),v=y*(.2+.46*absSin(j));
    glow(u,v,24,color);oval(u,v,j+5,j+5,night);oval(u-2,v-2,j+3,j+3,"#792c83");
    line(u-14,v+6,u+13,v-6,"#dca3fd",2);
  }
  for(let j=0;j<9;j++){
    const v=y+j*j*h/185;
    r(0,v,w,h,night);r(0,v+1,w,h,skies[s]);
    for(let i=-9;i<10;i++)line(x+i*(12+3*j),v,x+i*(15+3*j),v+(2*j+1)*h/185,night);
  }
  oval(x,y,w*.51,9,color);oval(x,y,w*.51,8,night);oval(x,y,w*.44,6,skies[s]);
  if(s===1)for(let j=0;j<35;j++)star(j*73%w,y+15+j*19%(h*.25),1,j%2?"#ff9cc2":light);
  return el;
}
const absSin=j=>Math.abs(sin(j));
function bolt(c,x,y,u,v,t,color){
  const {line}=pen(c);let a=x,b=y;
  for(let i=1;i<=9;i++){
    const k=i/9,X=x+(u-x)*k+(i===9?0:sin(t+i*13)*6),Y=y+(v-y)*k;
    line(a,b,X,Y,color,3);line(a,b,X,Y,light);a=X;b=Y;
  }
}
export function paintDomain(c,figure,b,w,h,x,y,size,t,mode,f,event,quiet){
  const {oval,line,r,glow,star}=pen(c),m=guardian(b),s=b.stat,n=b.rank,p=stage(b),color=m.color;
  const intro=mode==="intro"&&!quiet,attack=mode==="enemy"&&!["Charging","Immune"].includes(event.attack);
  const special=m.specials.includes(event.attack),rise=intro?Math.max(0,1-f*1.8):0;
  const wind=quiet?0:sin(f*PI),lunge=attack?wind:0;
  const u=x+rise*[0,0,-w,w,0,0][n]-lunge*14;
  const v=y+(s===1&&[1,5].includes(n)?size*.16:0)+rise*[h,h,0,0,-h,h][n]+3*sin(t*(1+n*.22));
  const d=size*(n===5?1.05:.94)*(1-rise*.4);
  if(n===5&&p){
    const time=quiet?0:t,drift=quiet?0:time*19;
    c.save();
    if(s===1){
      if(p===2)for(const k of [0,.35,.84,1])tree(c,k*w,h*.71,h*(.4+.12*sin(k*7)),"#3a9b76");
      for(let j=0;j<28;j++){
        const X=w*(.5+.47*sin(j*7+time*.3)),Y=(j*57+drift)%h;
        oval(X,Y,2,1,p===1?"#ff9351":"#ffe578");
      }
    }else if(s===2){
      for(let j=0;j<65;j++){
        const a=j*2.36+time*.45,d=(j*27+drift)%w;
        const X=x+cos(a)*d,Y=h*.35+sin(a)*d*.5;
        line(X,Y,X+cos(a)*8,Y+sin(a)*5,j%2?light:color);
      }
      if(p===2)for(const k of [-1,1])bolt(c,x+k*w*.42,0,x+k*w*.28,y,time*2,color);
    }else if(s===3){
      for(let i=0;i<(p===1?16:34);i++){
        const X=(i*43+drift)%w,Y=(i*73)%Math.floor(h*.68);
        if(p===1){line(X-4,Y,X+4,Y,color);line(X,Y-4,X,Y+4,color)}
        else{oval(X,Y,6,3,night);oval(X,Y,2,2,color);star(X,Y,0,light)}
      }
    }else if(s===4){
      for(const k of [-1,1]){
        const X=x+k*w*.36,Y=h*.35;
        oval(X,Y,24,24,color);oval(X,Y,22,22,night);
        for(let i=0;i<12;i++)star(X+cos(i*PI/6)*19,Y+sin(i*PI/6)*19,1,color);
        line(X,Y,X+sin(-time)*16,Y-cos(-time)*16,light,2);
        if(p===2)for(let i=0;i<4;i++)line(X,Y,X+sin(i*2)*26,Y+cos(i*2)*26,night,3);
      }
    }else if(s===5){
      if(p===1&&figure)for(const k of [-1,1]){
        c.globalAlpha=.34;c.drawImage(figure(time),x+k*d*.42-d*.35,y-d*.8,d*.7,d*.7);
      }
      if(p===2){glow(x,y-d*.5,d*.8,color);oval(x,y-d*.5,d*.5,d*.5,night)}
    }else{
      const gap=p===1?.31:.06;
      for(const k of [-1,1]){
        const X=x+k*gap*w;
        glow(X,y*.42,45,k<0?light:"#a174ff");oval(X,y*.42,19,19,k<0?light:night);
      }
    }
    c.restore();
  }
  if(s===4||s===5||s===6||n===5){
    const a=s===4?40:28;
    for(let j=0;j<a;j++){
      const angle=2*PI*j/a+t*(p===1?-.32:.28),X=x+cos(angle)*size*.49,Y=h*.34+sin(angle)*size*.49;
      if(s===4){r(X-2,Y-2,4,4,"#c79354");if(j%5===0)line(X,Y,x,h*.34,"#8f6352")}
      else star(X,Y,j%4?1:3,s===6&&j<a/2?"#9866f2":color);
    }
  }
  if(intro&&s===1&&n===1)for(let i=0;i<20;i++){
    const a=i*PI/10;line(x,y,x+cos(a)*64,y-absSin(i)*wind*42,"#352636",5);
    oval(x+cos(a)*76,y-i*wind*2,4,3,"#755145");
  }
  if(intro&&s===2&&n===1)bolt(c,x,0,x,y,t*3,color);
  if(intro&&s===3&&n===3)for(const k of [-1,1])line(x,y-2,x+k*52,y-15,light,6);
  if(intro&&s===5&&n===5){oval(x,y-size*.5,44,44,night);oval(x,y-size*.5,32,26*f,color)}
  if(n===4&&p)for(let j=0;j<12;j++)star(u+cos(j*PI/6+t)*d*.42,v-d*.48+sin(j*PI/6+t)*d*.42,2,j%2?color:light);
  if(mode==="transform")glow(x,y-size*.45,size,color);
  if(figure){
    c.save();c.globalAlpha=mode==="victory"?1-.8*f:1-rise;
    if(mode==="player"&&event.hit&&f>.39&&f<.64&&!quiet)c.filter="brightness(1.5)";
    const sprite=figure(t,lunge);
    if(intro&&(s===4&&n===2||s===6&&n===5)){
      for(let j=0;j<4;j++)c.drawImage(sprite,j%2*sprite.width/2,Math.floor(j/2)*sprite.height/2,sprite.width/2,sprite.height/2,
        round(x+(j%2-1)*d+(j%2?1:-1)*rise*w*.4),round(y-d+Math.floor(j/2)*d/2),d/2,d/2);
    }else c.drawImage(sprite,round(u-d*.5),round(v-d),round(d),round(d));
    c.restore();
  }
  for(let i=0;i<(quiet?3:14);i++){
    const a=t*.9+i*2.4,U=u+sin(a)*d*.48,V=v-(i*31+t*10)%d;
    if(s===1)oval(U,V,2,1,p===1?"#ea8e51":i%2?"#ffbbdd":color);
    else if(s===3){line(U,V,U+3,V-4,color);line(U,V,U+4,V+1,light)}
    else if(s===2)line(U,V,U+10,V-3,color);
    else star(U,V,i%3?1:2,color);
  }
  if(!attack)return;
  const k=quiet?1:Math.min(1,f*1.55),tx=w*.27,ty=h*.81;
  const a=x+(tx-x)*k,bottom=y-size*.5+(ty-y+size*.5)*k;
  glow(a,bottom,special?37:15,color);
  for(let j=0;j<(special?13:4);j++){
    const angle=t+j*2.4,U=a+cos(angle)*k*20,V=bottom+sin(angle)*k*20;
    if(s===1){
      if(n===1||n===5)line(U,ty+8,U+sin(j)*14,ty-40*wind,"#68b769",3);
      else oval(U,V,4,n===2?4:2,n===3?"#aeef53":n===4?light:"#ffb8dc");
    }else if(s===2&&j<3)bolt(c,U,0,a,bottom,t*2+j,color);
    else if(s===3){line(U,V,a,bottom,color,2);star(U,V,3,light)}
    else if(s===4)line(U,V,U+sin(angle)*13,V-13,light,2);
    else if(s===5){r(U-3,V-3,7,7,night);star(U,V,2,color)}
    else if(s===6){oval(U,V,5,5,j%2?light:night);star(U,V,1,color)}
  }
}
export function unleash(c,s,x,y,t,f,color){
  const {oval,line,star,glow}=pen(c);
  if(s===1)return tree(c,x,y,Math.max(5,110*Math.min(1,f*2)),"#82e883");
  if(s===6){glow(x,y-58,74,light);oval(x,y-58,32,32,color);oval(x+2,y-58,31,31,night)}
  for(let i=0;i<12;i++){
    const a=t+i*PI/6,u=x+cos(a)*50,v=y-60+sin(a)*50;
    if(s===2&&i%3===0)bolt(c,u,0,x,y,t+i,color);
    if(s===3)line(u,v,x+95,y-65,color,2);
    if(s===4)line(u,v,u+sin(a)*10,v+14,light,3);
    if(s===5)oval(u,v,6,10,"#ce83ff88");
    star(u,v,3,light);
  }
}
