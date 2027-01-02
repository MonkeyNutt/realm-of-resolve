import {airborne} from "./monsters.mjs";
// Times are active exploration milliseconds. No wall-clock timestamps in saves.
export const period=6500;
export const plate=t=>t==="!"||t==="^";
const adjacent=(a,b,w)=>Math.abs(a%w-b%w)+Math.abs(Math.floor(a/w)-Math.floor(b/w))===1;
export function state(r){
 if(!r.spikes||r.spikes.floor!==r.floor){
  r.spikes={floor:r.floor,time:0,offsets:{}};
  for(let i=0;i<r.tiles.length;i++)if(plate(r.tiles[i]))r.spikes.offsets[i]=r.tiles[i]==="^"?1000:0;
 }
 return r.spikes;
}
export function phase(r,i){
 const s=state(r),ms=s.time+(s.offsets[i]||0),t=ms%period;
 return {t,cycle:Math.floor(ms/period),warning:t>=3000&&t<4000,danger:t>=4000};
}

// Keep the old generator's RNG consumption. Redistribute its reserved sites
// after all chests, enemies, rune markers and gathering nodes have been placed.
export function place(r,w){
 let seed=(r.seed^0x835bc1^Math.imul(r.floor,0x923))>>>0;
 const pick=n=>Math.floor(((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)*n);
 const dirs=[1,-1,w,-w],tiles=r.tiles;
 for(let i=0;i<tiles.length;i++)if(plate(tiles[i]))tiles[i]=".";
 const s=r.spikes={floor:r.floor,time:0,offsets:{}};
 // Reject any site that cuts off even one previously reachable non-trap tile.
 function reachable(){
  const found=new Set([r.pos]);
  for(const i of found)for(const d of dirs){
   const j=i+d,t=tiles[j];
   if(t&&t!=="#"&&t!=="?"&&!plate(t)&&adjacent(i,j,w))found.add(j);
  }
  return found.size;
 }
 const initial=reachable(),target=2+pick(4);
 const open=tiles.flatMap((t,i)=>t==="."&&r.nodes?.[i]==null&&
  !r.foes.some(e=>e.pos===i)&&!dirs.some(d=>tiles[i+d]==="?"||tiles[i+d]==="$"||i+d===r.exit)&&
  Math.abs(i%w-r.pos%w)+Math.abs(Math.floor(i/w)-Math.floor(r.pos/w))>2?[i]:[]);
 let n=0;
 while(n<target&&open.length){
  const start=open[pick(open.length)],dir=dirs[pick(4)],type=pick(3),delay=pick(2000);
  for(let j=0;j<(type===2?3:type+1)&&n<target;j++){
   const i=start+dir*j,index=open.indexOf(i);
   if(index<0||j&&!adjacent(i,i-dir,w))break;
   open.splice(index,1);
   tiles[i]="!";
   if(reachable()!==initial-n-1){tiles[i]=".";break}
   s.offsets[i]=type===1&&j?(delay+3250)%period:delay;
   n++;
  }
 }
}

function hit(r,target){
 if(!plate(r.tiles[target.pos]))return false;
 const {cycle,danger}=phase(r,target.pos);
 if(!danger)return false;
 const hits=target===r?(r.spikes.hits??={}):(target.spikeHits??={});
 if(hits[target.pos]===cycle)return false;
 hits[target.pos]=cycle;
 return true;
}
export function player(r,w,max){
 if(r.fight!=null||state(r).time<r.spikes.immune||!hit(r,r))return "";
 const lost=Math.min(Math.max(0,r.hp-1),Math.ceil(max/10));
 r.hp-=lost;
 const s=r.spikes;
 s.immune=s.time+1500;s.flash=s.time;s.lost=lost;
 const at=r.pos,prev=r.trail;
 const safe=i=>r.tiles[i]==="."&&r.nodes?.[i]==null&&i!==r.exit&&!r.foes.some(e=>e.pos===i);
 const diagonal=Number.isInteger(prev)&&Math.abs(at%w-prev%w)===1&&Math.abs(Math.floor(at/w)-Math.floor(prev/w))===1;
 const dest=safe(prev)&&(adjacent(at,prev,w)||diagonal&&
  [at+prev%w-at%w,prev+at%w-prev%w].every(i=>r.tiles[i]!=="#"))?prev:
  [at-w,at+1,at+w,at-1].find(i=>adjacent(at,i,w)&&safe(i));
 if(dest!=null){r.trail=at;r.pos=dest}
 return "Spikes · −"+lost+" HP";
}
export function foe(r,e,defeat){
 if(r.fight!=null||e.kind===2||e.flying||airborne(e.species)||e.hp<=0||!hit(r,e))return "";
 e.hp=Math.max(0,e.hp-Math.ceil(e.max/10));
 return e.hp?"":defeat(e);
}
export function advance(r,delta,w,max,defeat,fx){
 if(!r||r.fight!=null||delta<=0||delta>300)return "";
 const s=state(r);
 s.time+=delta;
 let cue="";
 for(const key in s.offsets){
  const i=Number(key),t=phase(r,i).t;
  if(!r.seen?.[i]||Math.abs(i%w-r.pos%w)+Math.abs(Math.floor(i/w)-Math.floor(r.pos/w))>3)continue;
  if(t<delta||t>=3000&&t-delta<3000||t>=4000&&t-delta<4000)cue=t>=4000?"spikeUp":"spikeTick";
 }
 if(cue)fx?.(cue);
 const msg=plate(r.tiles[r.pos])?player(r,w,max()):"";
 let changed=!!msg,loot="";
 for(const e of [...r.foes]){
  const before=e.hp;
  loot+=foe(r,e,defeat);
  if(before!==e.hp)changed=true;
 }
 return changed?[msg,loot].filter(Boolean).join(" · ")||"Enemy struck by spikes":"";
}
export function clock(){
 let last;
 return (now,paused)=>{
  const dt=last==null?0:now-last;
  last=paused?null:now;
  return paused||dt>300?0:dt;
 };
}

export function draw(c,r,i,x,y,still){
 const {t,danger,warning}=phase(r,i);
 const box=(u,v,w,h,color)=>{c.fillStyle=color;c.fillRect(x+u,y+v,w,h)};
 box(1,3,14,12,"#100e1c");box(0,4,16,9,"#100e1c");
 box(1,4,14,9,"#54586a");box(2,3,12,1,"#9794a0");
 box(2,5,12,7,"#323343");box(2,13,12,1,"#292435");
 for(const a of [1,13])for(const b of [4,11]){
  box(a,b,2,2,"#232535");box(a,b,1,1,"#c2bfd1");
 }
 box(5,12,6,1,warning?"#ff3946":danger?"#b63731":"#8fa2aa");
 for(const u of [4,8,12]){
  box(u-2,8,4,3,"#171526");box(u-1,10,3,1,"#656077");
  if(warning){box(u-1,5,3,2,"#ff3345");box(u,5,1,1,"#ffc56b")}
  const travel=Math.min(1,(t-4000)/120,(6500-t)/500);
  const h=danger?(still?8:Math.max(1,Math.ceil(9*travel))):warning?2+(!still&&Math.floor(t/75)%2):0;
  if(!h)continue;
  if(h>2){
   box(u-1,12-h,3,h-2,"#667d94");
   box(u-1,12-h,1,h-2,"#c2daea");
   box(u+1,12-h,1,h-2,"#566379");
  }
  box(u,10-h,1,h,"#f4fcff");
  if(h>3)box(u,9,1,1,"#9caec6");
 }
}
export function impact(c,r,still){
 const s=r.spikes;
 if(s?.flash==null||s.time-s.flash>270)return;
 c.fillStyle=still?"#ff6262":"#fa162326";
 if(!still)c.fillRect(0,0,c.canvas.width,c.canvas.height);
 else c.fillRect(0,0,c.canvas.width,2);
}
