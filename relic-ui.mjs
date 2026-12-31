import {relicPools,discovered} from "./weapon-loot.mjs";
import {named,weapons,roles} from "./weapon-catalog.mjs";
import {sampleIndex,sprite} from "./weapon-samples.mjs";
import {monster} from "./monsters.mjs";
import {relicColors} from "./relic-art.mjs";
import {equipment} from "./items.mjs";

const design=it=>it?.slot===5?(weapons.get(it.weaponId)||named.get(it.name)):null;
export function firstFind(g,start){
 const items=g.run?.items||[];
 return items.slice(start).map(design).find(d=>d?.group==="relic"&&!discovered(g,d)&&
   !items.slice(0,start).some(it=>design(it)===d));
}
export function collection(g,world){
 const pool=relicPools[world],known=pool.filter(d=>discovered(g,d));
 const wins=g.expeditions?.book?.[12*world+11]?.wins||g.kills?.[world*3+2];
 if(!wins&&!known.length)return "";
 const shadow='<svg width="28" height="30" viewBox="0 0 14 15" aria-hidden="true"><path fill="#161426" stroke="#75618a" d="M1 2L7 1L13 2V9L7 14L1 9Z"/><path stroke="#b89fd6" fill="none" d="M5 5Q7 2 9 5L7 8M7 9V10"/></svg>';
 return '<section class="benchCard relicRecord"><b>Boss relics · '+known.length+'/4</b>'+
   pool.map(d=>'<div class="line">'+(known.includes(d)?equipment({weaponId:d.id,tier:3,slot:5})+'<small style="color:#debaff">'+d.name+'</small>':shadow+'<small>Unknown relic</small>')+'</div>').join("")+'</section>';
}
export function resonance(c,g,t,group){
 const d=design(g.worn?.[5]);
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
 box.id="relicReveal";box.setAttribute("aria-label","Boss relic found");
 box.style.cssText="width:min(92vw,390px);max-height:93dvh;overflow:auto;background:radial-gradient(ellipse at 50% 32%,"+color+"27,transparent 54%),#131125;color:#fff3cd;border:3px solid "+color+";text-align:center;padding:16px;box-shadow:0 0 0 100vmax #050311aa;margin:auto";
 box.innerHTML='<small style="color:'+color+'">B O S S　 R E L I C</small><br><canvas width="112" height="96" style="width:min(65vw,28vh);image-rendering:pixelated"></canvas>'+
 '<div hidden><h2 style="margin:0">'+d.name+'</h2><small style="color:#ddaaff">Epic · '+d.family+'</small><p>Run loot · Extract or retreat safely to keep it.</p>'+
 '<section hidden><b>'+d.source+'</b><p>'+ (d.lore||d.notes)+'</p><small>'+d.classes.map(i=>roles[i][0]).join(" · ")+'</small></section>'+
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
     sprite(tile,sampleIndex(d.id),still?0:t);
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
