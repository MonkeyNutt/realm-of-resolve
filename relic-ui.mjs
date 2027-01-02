import {relicPools,discovered} from "./weapon-loot.mjs";
import {named,weapons,roles} from "./weapon-catalog.mjs";
import {sampleIndex,sprite} from "./weapon-samples.mjs";
import {monster} from "./monsters.mjs";
import {relicColors} from "./relic-art.mjs";
import {bossSets,count,piece,known as owned,matching} from "./armor.mjs";
import {armorLevel} from "./weapon-effects.mjs";
import {icon} from "./armor-art.mjs";
import {equipment} from "./items.mjs";

const design=it=>it?.slot===5?(weapons.get(it.weaponId)||named.get(it.name)):null;
export function firstFind(g,start){
 const items=g.run?.items||[];
 return items.slice(start).map(design).find(d=>d?.group==="relic"&&!discovered(g,d)&&
   !items.slice(0,start).some(it=>design(it)===d));
}
export async function finds(g,start,still){
 const weapon=firstFind(g,start);
 const p=g.run?.items.slice(start).map(piece).find(p=>p?.set.group==="boss"&&!owned(g,p));
 if(weapon)await reveal(weapon,still);
 if(p)await reveal({p,safe:g.armor?.safe,world:bossSets.findIndex(pool=>pool.includes(p.set)),name:p.name,family:p.set.name,source:p.description,lore:p.set.visual.lore},still||!!armorLevel()||g.armor?.effects===false);
}
export function collection(g,world){
 const pool=relicPools[world],known=pool.filter(d=>discovered(g,d));
 const wins=g.expeditions?.book?.[12*world+11]?.wins||g.kills?.[world*3+2];
 if(!wins&&!known.length)return "";
 const shadow='<svg width="28" height="30" viewBox="0 0 14 15" aria-hidden="true"><path fill="#161426" stroke="#75618a" d="M1 2L7 1L13 2V9L7 14L1 9Z"/><path stroke="#b89fd6" fill="none" d="M5 5Q7 2 9 5L7 8M7 9V10"/></svg>';
 const sets=bossSets[world];
 const armor=wins?'<section class="benchCard relicRecord"><b>Boss armor · '+sets.reduce((n,d)=>n+count(g,d),0)+'/24</b>'+
 sets.map(d=>'<div class="line">'+(count(g,d)?'<small>'+d.name+'</small>':shadow+'<small>Unknown set</small>')+'<small>'+count(g,d)+'/6</small></div>').join("")+
 '<button data-a="armor vault '+world+'">View Armor Sets</button></section>':"";
 return '<section class="benchCard relicRecord"><b>Boss relics · '+known.length+'/4</b>'+
   pool.map(d=>'<div class="line">'+(known.includes(d)?equipment({weaponId:d.id,tier:3,slot:5})+'<small style="color:#debaff">'+d.name+'</small>':shadow+'<small>Unknown relic</small>')+'</div>').join("")+'</section>'+armor;
}
export function resonance(c,g,t,group,showArmor=true){
 const d=design(g.worn?.[5]);
 if(showArmor&&group.some(e=>e.kind===2)&&g.armor?.effects!==false){
  const w=g.run.world,parts=matching(g,w);
  const full=parts.length===6&&parts.every(p=>p===parts[0]);
  c.save();c.fillStyle="#"+relicColors[w];
  for(let j=0;j<parts.length*(full?4:1);j++){
   const a=t/430+j*2.4,u=(t/1100+j*.37)%1;
   const x=24+Math.round(18*Math.cos(a)),y=132-Math.round(40*u);
   if(w===0){c.fillStyle=j%2?"#fff16b":"#4fff95";c.fillRect(x,y,2,3)}
   if(w===1)c.fillRect(x,y,2,2+Math.round(5*u));
   if(w===2)c.fillRect(x+Math.round(4*Math.sin(9*u)),y,3,3);
   if(w===3){c.fillRect(x-2,y,5,1);c.fillRect(x,y-2,1,5)}
   if(w===4){c.strokeStyle=c.fillStyle;c.strokeRect(x,y,2,4)}
   if(w===5)c.fillRect(x,111+Math.round(17*Math.sin(a)),2,2);
  }
  c.restore();
 }
 if(d?.group!=="relic"||d.world!==g.run.world||!group.some(e=>e.kind===2))return;
 c.save();c.fillStyle="#"+relicColors[d.world];
 for(let i=0;i<8;i++){
   const u=(t/1400+i/8)%1;c.globalAlpha=.75*Math.sin(u*Math.PI);
   c.fillRect(22+Math.round(Math.sin(i*7+u*4)*9),135-Math.floor(u*44),2,3);
 }
 c.restore();
}
export function reveal(d,still){
 const box=document.createElement("dialog"),color="#"+relicColors[d.world];
 box.id="relicReveal";box.setAttribute("aria-label",d.p?"Boss armor found":"Boss relic found");
 box.style.cssText="width:min(92vw,390px);max-height:93dvh;overflow:auto;background:radial-gradient(ellipse at 50% 32%,"+color+"27,transparent 54%),#131125;color:#fff3cd;border:3px solid "+color+";text-align:center;padding:16px;box-shadow:0 0 0 100vmax #050311aa;margin:auto";
 box.innerHTML='<small style="color:'+color+'">'+(d.p?"B O S S　 A R M O R":"B O S S　 R E L I C")+'</small><br><canvas width="112" height="96" style="width:min(65vw,28vh);image-rendering:pixelated"></canvas>'+
 '<div hidden><h2 style="margin:0">'+d.name+'</h2><small style="color:#ddaaff">Epic · '+d.family+'</small><p>Run loot · Extract or retreat safely to keep it.</p>'+
 '<section hidden><b>'+d.source+'</b><p>'+ (d.lore||d.notes)+'</p><small>'+(d.p?"Pending extraction · Lost on defeat":d.classes.map(i=>roles[i][0]).join(" · "))+'</small></section>'+
 '<button>Inspect</button> <button>Continue</button></div><button>Skip</button>';
 document.body.append(box);box.showModal();
 const q=s=>box.querySelector(s),[inspect,next,skip]=box.querySelectorAll("button");
 const c=q("canvas").getContext("2d"),tile=document.createElement("canvas");
 tile.width=tile.height=64;c.imageSmoothingEnabled=false;
 const start=performance.now();let done=still,frame;
 let last=-100;
 const draw=now=>{
   if(!box.open)return;
   if(done&&now-last<100){frame=requestAnimationFrame(draw);return}
   last=now;
   const t=now-start,p=done?1:Math.min(1,t/1450);
   c.clearRect(0,0,112,96);
   if(p<.65){
     monster(c,d.world*12+11,56,82,0,true,2,false);
     c.globalCompositeOperation="source-in";c.fillStyle="#080615";c.fillRect(0,0,112,96);
     c.globalCompositeOperation="source-over";
     c.clearRect(0,0,112,Math.max(0,p-.15)*192);
   }
   if(p>.48){
     if(d.p){tile.width=64;tile.getContext("2d").imageSmoothingEnabled=false;tile.getContext("2d").drawImage(icon(d.p.set.art,d.p.index,d.safe),0,0,64,64)}
     else sprite(tile,sampleIndex(d.id),still?0:t);
     c.save();c.beginPath();c.rect(0,0,112,(p-.48)*190);c.clip();c.drawImage(tile,16,8,80,80);c.restore();
   }
   if(p<1){
     c.fillStyle=color;
     for(let j=0;j<90;j++){
       const u=Math.min(1,Math.max(0,(p-.12-j%11*.031)*1.8)),a=j*2.4+u*3;
       if(!u||u===1)continue;
       const r=Math.sin(u*Math.PI)*32+15;
       c.fillRect(Math.round(56+Math.cos(a)*r),Math.round(12+j%11*7+Math.sin(a)*r*.55),2,2);
     }
   }else{done=true;skip.hidden=true;q("div").hidden=false}
   if(!still)frame=requestAnimationFrame(draw);
 };
 skip.onclick=()=>{done=true;skip.hidden=true;q("div").hidden=false;next.focus()};
 inspect.onclick=()=>{q("section").hidden=false;inspect.hidden=true;next.focus()};
 next.onclick=()=>box.close();draw(start);
 return new Promise(resolve=>{box.onclose=()=>{cancelAnimationFrame(frame);box.remove();resolve()}});
}
