import {pen} from "./sanctum-art.mjs";
import {might,stage} from "./might.mjs";
const {sin,cos,round,PI}=Math;
const gold="#ffce6c",sun="#fff5c8";
export const sizes={ghoruun:192,seraphyne:192,mordrakk:192,solkaris:192,azhurak:256};
const parts={
  ghoruun:[[33,63,.12,[0,0,54,0,55,38,35,56,28,88,0,88]],[104,63,-.12,[86,0,143,0,143,88,116,86,104,50,89,36]]],
  seraphyne:[[51,58,.13,[0,0,56,0,61,32,50,55,23,63,0,54]],[97,57,-.13,[89,0,150,0,150,60,124,60,98,48,86,29]],[47,87,-.07,[0,71,51,89,39,137,0,147]],[101,87,.07,[100,88,153,68,154,148,107,136]]],
  mordrakk:[[40,67,.08,[0,35,34,41,48,63,33,82,20,80,13,121,0,133]],[109,65,-.08,[107,45,150,27,154,127,133,114,120,80,103,73]]],
  solkaris:[[42,51,.11,[0,40,37,42,44,56,23,93,0,95]],[92,48,-.11,[94,40,141,39,141,87,106,91,89,57]],[68,25,.16,[36,0,103,0,104,32,72,39,38,33]]],
  azhurak:[[43,67,.09,[0,24,31,24,52,63,42,80,7,67]],[114,67,-.09,[110,51,131,34,156,28,154,72,112,80]]],
  starbone:[[41,51,.06,[0,0,31,0,32,41,51,49,37,61,31,118,0,120]],[103,56,-.08,[102,43,118,21,148,22,148,74,107,65]]],
  sundering:[[26,90,.18,[0,67,38,69,39,100,0,123]],[120,90,-.18,[106,71,150,68,149,109,109,105]]]
};
function surface(n){
  const c=document.createElement("canvas");c.width=c.height=n;return c.getContext("2d");
}
export async function loadFigure(id,url="divine/"){
  const image=new Image();image.src=url+id+".png";await image.decode();
  const n=image.width,body=surface(n),frame=surface(n),k=.92*n/175,p=round(.04*n);
  body.drawImage(image,0,0);
  const pieces=(parts[id]||[]).map(([x,y,angle,poly])=>{
    const part=surface(n);
    for(const c of [body,part]){
      c.save();c.beginPath();
      for(let i=0;i<poly.length;i+=2)c.lineTo(round(p+poly[i]*k),round(p+poly[i+1]*k));
      c.clip();if(c===body)c.clearRect(0,0,n,n);else c.drawImage(image,0,0);c.restore();
    }
    return {x:p+x*k,y:p+y*k,angle,part:part.canvas};
  });
  const offset={voltrion:16,infinity:14,iris:12,division:12,balance:8,thetwinflames:11,kismet:9,reverse:14,aetherion:15,omnyth:16,zephriel:18,sylphara:12,orwyn:10,luneth:15,thessara:12,ilyndra:10,vaelith:13,caldira:12,pendrith:10,axiom:14,drazhul:15,piphras:10,moirath:10,meliora:15,corvane:16,belladrya:11,caeloria:10,elaris:20,nymara:14,veskar:10,aurellion:12,ydraeth:9,heartwood:10,genesis:7,ghoruun:17,seraphyne:14,mordrakk:14,solkaris:20,azhurak:12,starbone:11,sundering:15}[id]||0;
  return function(t,a=0){
    frame.clearRect(0,0,n,n);frame.imageSmoothingEnabled=false;
    frame.save();frame.translate(round(offset*k),0);
    frame.drawImage(body.canvas,0,0);
    for(const [i,o] of pieces.entries()){
      frame.save();frame.translate(o.x,o.y);
      frame.rotate(o.angle*(sin(t*PI*(id==="solkaris"?1:2/3)+Math.floor(i/2))*.53+a*2));
      frame.drawImage(o.part,-o.x,-o.y);frame.restore();
    }
    frame.restore();return frame.canvas;
  };
}
export function paintMight(c,figure,b,w,h,x,y,size,t,mode,f,event,quiet){
  if(!figure)return;
  const {oval,star,line,r,glow}=pen(c),rank=b.rank,m=might[rank],color=m.color;
  const entrance=mode==="intro"&&!quiet,enemy=mode==="enemy",swing=enemy&&!quiet?sin(f*PI):0;
  const charge=b.turn%3===2&&!b.assisted,phase=stage(b);
  const power=m.specials.includes(event.attack);
  const drop=entrance?Math.max(0,1-f*1.8):0,mid=y-size*.47;
  const u=round(x-(rank===2?drop*w*.86:0)),v=round(y+(rank===1||rank===3?drop:-drop)*size+(rank!==1?sin(t*2)*3:0));
  if(rank===5){
    oval(x,h*.25,round(h*.23),round(h*.23),"#113061");
    for(let i=0;i<36;i++){
      const a=i*7,d=h*.23*(.2+i%5*.15);
      oval(x+cos(a)*d,h*.25+sin(a)*d,7,2,"#5bc9cf70");
      if(phase)line(x,h*.25,x+cos(a)*d*phase,h*.25+sin(a)*d*phase,"#ffab7070");
    }
  }
  glow(x,mid,size*.85,color+(charge||phase?"ba":"75"));
  for(let j=0;j<24;j++){
    const angle=j*PI/12+t*.3,d=size*(.44+.05*sin(j*7+t));
    const sx=x+cos(angle)*d,sy=mid+sin(angle)*d;
    if(rank===1)r(sx,y-(j*19+t*22)%(size*.72),3,4,"#612b32");
    if(rank===2)line(sx,sy,sx+3,sy+6,color,2);
    if(rank===3&&j%6===0)for(let i=0;i<25;i++){
      oval(sx+sin(i*.25+t)*5,sy+i*5,2,3,gold);oval(sx+sin(i*.25+t)*5,sy+i*5,1,2,"#331535");
    }
    if(rank===4)line(sx,sy,sx+cos(angle)*12,sy+sin(angle)*12,sun);
    if(rank===5)star(sx,sy,phase+1,color);
  }
  c.save();c.beginPath();c.rect(0,0,w,y+4);c.clip();
  const d=round(size*(rank===4?1-drop:.99));
  if(mode==="victory")c.globalAlpha=1-f*.68;
  if(mode==="transform")c.filter="brightness(1.8)";
  c.drawImage(figure(t,swing),round(u-d*.5),v-d,d,d);
  c.restore();
  if(rank===1)for(let i=0;i<b.plates;i++)oval(x-15+i*10,y,4,3,gold);
  if(rank===4)for(let i=0;i<b.heat;i++)star(x-15+i*10,y,3,sun);
  if(phase)for(let i=0;i<10;i++)star(x+sin(i*13+t)*size*.4,y-(i*27+t*37)%size,2,color);
  if(mode==="player"&&event.hit&&f>.39&&f<.72)glow(x,mid,size*.45,"#fff6c9a8");
  if(!enemy||event.attack==="Immune"||event.attack==="Charging")return;
  const tx=w*.27,ty=h*.82,k=quiet?1:Math.min(1,f*1.6),ax=x+(tx-x)*k,ay=mid+(ty-mid)*k;
  if(rank===1){
    for(const side of [-1,1]){
      oval(ax+side*12,ay,12,11,"#452736");
      for(let j=0;j<4;j++)oval(ax+side*12-8+j*5,ay+6,3,6,"#975634");
      if(power)for(let j=0;j<10;j++)line(tx,ty,tx+side*j*5,ty+sin(j)*9,gold);
    }
  }else if(rank===2){
    for(let i=0;i<(power?8:2);i++){
      const a=i*2.35+f*3;line(ax-31*cos(a),ay-31*sin(a),ax+31*cos(a),ay+31*sin(a),color,3);
      line(ax-31*cos(a),ay-31*sin(a),ax+31*cos(a),ay+31*sin(a),sun);
    }
  }else if(rank===3){
    for(let j=0;j<26;j++){
      const q=j/25;oval(x+(ax-x)*q+6*sin(q*8+t),mid+(ay-mid)*q,3,4,gold);
      oval(x+(ax-x)*q+6*sin(q*8+t),mid+(ay-mid)*q,2,2,"#13091d");
    }
  }else{
    const radius=round((power?32:10)*(1-.48*sin(k*PI)));
    glow(ax,ay,radius*2,color);oval(ax,ay,radius,radius,rank===5?"#246891":gold);
    for(let i=0;i<18;i++)line(ax,ay,ax+radius*cos(i*3.4),ay+radius*sin(i*3.4),rank===5?"#7edab6":sun);
    if(f>.6)glow(tx,ty,60,color);
  }
}
