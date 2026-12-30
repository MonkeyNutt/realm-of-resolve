import {loadFigure,paintMight} from "./might-art.mjs";
import {stage} from "./might.mjs";
import {roster,forms,colors} from "./domains.mjs";
import {landscape,paintDomain,unleash} from "./domain-art.mjs";
import {hero} from "./art.js";
import {drawPet} from "./sanctuary/display.mjs";
import {pen} from "./sanctum-art.mjs";
const {sin,cos,round,PI}=Math,bright="#fff6ac",gold="#ffb342",ink="#170e28";
function tile(n){
  const a=document.createElement("canvas");a.width=a.height=n;return a;
}
function foundation(w,h,x,y){
  const layer=tile(w);layer.height=h;
  const c=layer.getContext("2d"),{r,line,oval,star,glow}=pen(c);
  const sky=c.createLinearGradient(0,0,0,h);
  ["#08091d","#402044","#c65133","#542335","#171128"].forEach((k,i)=>sky.addColorStop(i/4,k));
  r(0,0,w,h,sky);
  glow(x,y,h*.7,"#ffba4799");
  for(let i=0;i<w;i++)star(i*139%w,i*i*31%h,i%23?0:1,"#ffd87999");
  const radius=round(h*.25);
  oval(x,y,radius,radius,gold);oval(x,y,radius-2,radius-2,bright);
  oval(x,y,radius-3,radius-3,"#661e2d");oval(x,y,radius-5,radius-5,"#27112f");
  for(let i=0;i<64;i++){
    const angle=PI*i/32,L=radius+(i%4===0?14:4);
    line(x+radius*cos(angle),y+radius*sin(angle),x+L*cos(angle),y+L*sin(angle),bright);
  }
  const horizon=round(h*.62);
  for(let j=0;j<3;j++)for(let i=0;i<w;i+=6){
    const top=horizon-(3-j)*(9+sin(i*.062+j)*6+cos(i*.19)*4);
    r(i,top,6,horizon-top,["#90343d","#5c2441","#381b38"][j]);
  }
  for(let s of [-1,1])for(let i=0;i<w/48;i++){
    const u=x+s*(radius+13+i*46),base=horizon+6+i%3*6,top=base-55-(i*33+42)%80;
    r(u-10,top,21,base-top,ink);
    for(let j=0;j<4;j++)r(u-8+j*5,top,3,base-top,["#49213b","#813245","#54213e","#261331"][j]);
    for(const v of [base-5,top,top+7]){
      r(u-14,v,29,6,ink);r(u-13,v,27,2,"#b15b39");r(u-11,v,23,1,gold);
    }
    r(u-6,top-7,13,6,"#4d2234");line(u-6,top-7,u,top-23,ink,2);line(u,top-23,u+6,top-7,ink,2);
    if(i%2===0){
      r(u-6,top+13,13,32,"#7b0d2d");r(u-5,top+13,1,32,gold);
      r(u+5,top+13,1,32,gold);star(u,top+26,4,gold);
    }
    glow(u,base-9,19,"#ff772377");
  }
  for(let j=0;j<h-horizon;j++){
    const span=8+j*.54;
    r(0,horizon+j,w,1,j%13?"#3c2035":ink);
    for(let k=-Math.ceil(w/span);k<w/span;k++){
      const a=x+span*k;
      r(a,horizon+j,span-1,1,j%13===0?"#a5483e":j%13===1?"#63253a":(k+15)%2?"#512239":"#462036");
    }
  }
  for(let i=0;i<w*2;i++)r(i*37%w,horizon+i*i*47%(h-horizon),i%5+1,1,"#130e2977");
  return layer;
}
export function arena(canvas,rank=0,stat=0){
  const figures=[];
  if(rank||stat)[roster[stat][rank].id,...(rank===5?forms[stat]:[])].forEach((id,i)=>loadFigure(id).then(img=>figures[i]=img));
  const c=canvas.getContext("2d"),{r,oval,star,line,glow}=pen(c);
  const knight=new Image();knight.src="divine/valthor.png";
  const player=tile(48),pet=tile(48),body=tile(128),cape=tile(128),shield=tile(128);
  knight.onload=()=>{
    const base=body.getContext("2d");base.drawImage(knight,0,0);
    for(const [part,points] of [[cape,[80,80,106,86,106,124,85,118,80,98]],[shield,[2,120,17,48,44,42,34,99,28,124]]]){
      for(const ctx of [part.getContext("2d"),base]){
        ctx.save();ctx.beginPath();
        for(let i=0;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1]);
        ctx.clip();if(ctx===base)ctx.clearRect(0,0,128,128);else ctx.drawImage(knight,0,0);
        ctx.restore();
      }
    }
  };
  let back;
  return function paint(b,ms,mode,f,event,quiet){
    const w0=canvas.clientWidth,h0=canvas.clientHeight;
    if(!w0||!h0)return;
    const zoom=Math.max(1,Math.min(w0/190,h0/210)),w=Math.round(w0/zoom),h=Math.round(h0/zoom);
    const x=round(w*.59),y=round(h*.34),px=round(w*.27),py=round(h*.89);
    if(canvas.width!==w||canvas.height!==h||!back){
      canvas.width=w;canvas.height=h;c.imageSmoothingEnabled=false;back=stat?landscape(w,h,stat):foundation(w,h,x,y);
    }
    const t=quiet?1:ms/1000,a=quiet?0:sin(f*PI),playerTurn=mode==="player",enemy=mode==="enemy";
    const hit=playerTurn&&event.hit>0,guard=enemy&&event.blocked,ult=event.id==="titan"&&playerTurn;
    const intro=mode==="intro",rising=mode==="rise",won=["victory","seal","reward"].includes(mode);
    c.drawImage(back,0,0);
    if(intro&&!quiet){r(0,0,w,h,"rgba(9,6,28,"+Math.max(0,1-f*3)+")")}
    for(let j=0;j<b.scars*3;j++){
      const u=px+sin(j*12)*w*.3,v=py-4+(j%4)*6;
      line(u,v,u+9,v-4,"#ff743e");line(u+9,v-4,u+15,v-2,ink,2);
    }
    for(let i=0;i<(quiet?8:54);i++)star((i*41+8*sin(t+i)+w)%w,h-(i*77+t*(7+i%8))%h,i%12?0:1,i%3?gold:bright);
    const size=round(Math.min(h*.61,w*.72)),scale=size/128;
    const bx=round(x-(enemy&&event.attack!=="Charging"?a*18:0)+(hit?a*6:0));
    const by=round(h*.64-(intro&&!quiet?Math.max(0,1-f*1.8)*h:0)+sin(t*2)*1.5);
    oval(x,h*.64,round(size*.36),5,"#1a102a99");
    const charging=b.turn%3===2&&!b.assisted;
    if(charging&&!won)for(let i=-2;i<=2;i++){
      const u=px+i*16;
      line(u-6,py+3,u,py-1,gold);line(u,py-1,u+6,py+3,gold);
      star(u,py+3,2,bright);
    }
    if(charging||intro)glow(bx,by-size*.45,size,charging?"#ff4f2388":"#ffb33488");
    const figure=figures[stage(b)]||figures[0];
    if(stat)paintDomain(c,figure,b,w,h,bx,h*.64,size,t,mode,f,event,quiet);
    else if(rank)paintMight(c,figure,b,w,h,bx,by,size,t,mode,f,event,quiet);
    else{
    c.save();c.translate(bx,by);c.scale(scale,scale);c.translate(-53,-119);
    if(won)c.globalAlpha=mode==="victory"?1-f*.72:.18;
    if(enemy&&!quiet&&event.attack==="Spear thrust"){
      c.translate(53,105);c.rotate(-a*.19);c.translate(-53,-105);
    }
    c.drawImage(cape,round(sin(t*3)*2),0);
    c.drawImage(body,0,0);
    c.drawImage(shield,round(sin(t*2)),round(sin(t*2)-(guard?3:0)));
    if(enemy&&event.attack==="Charging"){
      glow(28,74,34,"#ffc753");
      for(let j=0;j<8;j++)star(28+14*cos(t+j*PI/4),74+14*sin(t+j*PI/4),2,bright);
    }
    if(b.boss<b.max*.55){line(23,76,30,87,ink);line(30,87,23,96,ink);line(24,77,31,87,bright)}
    glow(79,18,charging?32:16,"#ff7821a8");
    for(let i=0;i<13;i++)r(78+sin(i+t*3)*6,23-(t*29+i*7)%26,1,2,bright);
    if(intro&&!quiet&&f<.62)for(let i=0;i<38;i++)line(i*13%99,115,i*13%99,100-i*7%74,"#ffb14088",2);
    if(hit&&f>.4&&f<.8)glow(53,64,55,"#ffeb9bc0");
    c.restore();
    }
    const ascent=rising&&!quiet?Math.min(1,Math.max(0,(f-.12)*1.45)):1;
    if(rising){
      r(0,0,w,h,"#07041af0");
      for(let j=0;j<(quiet?10:50);j++){
        const drift=(t*.23+j*.067)%1;
        const u=px+sin(j*17+drift)*w*.46*(1-drift);
        const v=h-drift*h;
        r(u,v,2,j%5+1,j%2?gold:bright);
      }
    }
    const lift=round((rising?ascent*h*.28:b.assisted?12+sin(t*3)*2:0)+(ult?18*a:0));
    const hx=round(px+(hit?a*18:enemy&&(event.dodged||event.reflected)?a*25:enemy&&event.hurt?-a*4:0)),hy=py-lift;
    oval(px,py,26,4,"#110921b0");
    if(enemy&&(event.reflected||event.dodged)){
      c.save();c.globalAlpha=.45;c.filter="brightness(0)";c.drawImage(player,px-25,hy-49,50,50);c.restore();
    }
    if(b.assisted||ult){
      c.save();c.globalAlpha=ascent;
      glow(hx,hy-24,57,"#ffd345da");
      oval(hx,hy-46,17,4,gold);oval(hx,hy-46,15,3,ink);
      for(let j=0;j<24;j++)star(hx+sin(j*9)*26,hy+8-(j*7+t*32)%76,1,bright);
      for(const s of [-1,1])for(let j=0;j<3;j++){
        const u=hx+s*(19+j*5),v=hy-18+sin(t*3+j)*4;
        line(u,v,u+s*7,v-19,gold);
        star(u,v,2,bright);
      }
      c.restore();
    }
    if(ult&&stat)unleash(c,stat,hx,hy,t,f,colors[stat]);
    if(ult&&!stat){
      c.save();c.globalAlpha=.58;c.filter="sepia(1) brightness(2)";
      c.drawImage(body,hx-58,hy-133,135,135);c.restore();
    }
    hero(player,b.look,t*1000,!rising,0,0,hit?-a*1.4:null);
    c.drawImage(player,hx-25,hy-49,50,50);
    if(rising&&!quiet&&f<.55){c.save();c.globalAlpha=.82;c.filter="brightness(3) sepia(1)";c.drawImage(player,hx-25,hy-49,50,50);c.restore()}
    if(rising&&ascent>.4)for(const s of [-1,1])star(hx+s*4,hy-31,2,bright);
    if(b.pet){
      drawPet(pet,b.pet,t*1000,{quiet});
      c.drawImage(pet,px-48,py-20-round((won?4:enemy?3*a:0)*Math.abs(sin(t*5))),23,23);
    }
    if(guard||playerTurn&&["guard","brace"].includes(event.id)){
      for(let j=0;j<10;j++){
        const angle=t*2+j*PI/5,u=hx+cos(angle)*27,v=hy-22+sin(angle)*27;
        for(const s of [-1,1]){line(u,v-6,u+s*5,v,bright);line(u+s*5,v,u,v+6,gold)}
      }
    }
    if(hit||enemy&&event.reflected){
      const u=round(hx+(bx-hx)*Math.min(1,f*2)),v=round(hy-28+(by-size*.46-hy+28)*Math.min(1,f*2));
      const weapon=b.look.worn?.[5]?.name||"";
      const magic=event.magic||/staff|wand/i.test(weapon);
      glow(u,v,30,magic?"#9bdaff":gold);
      if(magic)star(u,v,10,"#c6faff");
      else if(/bow/i.test(weapon)){line(u-15,v+12,u,v,bright,2);line(u,v,u-7,v,bright);line(u,v,u,v+7,bright)}
      else if(/axe/i.test(weapon)){line(u-8,v+12,u+6,v-6,gold,3);oval(u+3,v-6,9,5,bright)}
      else for(let i=-23;i<=23;i++)r(u+i,v-i+i*i*.019,ult?6:2,3,bright);
    }
    if(playerTurn&&event.id==="renew")for(const s of [-1,1]){
      for(let j=0;j<36*f;j++){
        const u=hx+s*(14+sin(j*.25)*6);
        r(u,hy-j,2,2,"#7dffa8");if(!(j%8))oval(u+s*3,hy-j,3,1,"#afff90");
      }
    }
    if(playerTurn&&event.heal){
      for(let j=0;j<18;j++)star(hx+sin(j*7)*20,hy-(j*11+f*42)%60,2,"#78ffae");
    }
    if(playerTurn&&event.id==="clean"){glow(hx,hy-26,47,"#ffffff");r(hx-2,0,5,hy,"#fffde8")}
    if(!stat&&!rank&&enemy&&event.attack!=="Charging"&&event.attack!=="Immune"){
      const rain=event.attack.startsWith("Heaven")||event.attack.startsWith("Final");
      for(let i=rain?-3:0;i<=(rain?3:0);i++){
        const m=quiet?1:Math.max(0,Math.min(1,f*1.8-Math.abs(i)*.12));
        const u=px+i*18+(1-m)*(rain?32:bx-hx),v=hy-12-(1-m)*(rain?h:h*.43);
        line(u,v,u+14,v-38,gold,3);line(u,v,u+13,v-37,bright);star(u,v,4,bright);
      }
    }
  };
}
