import {current,level,ranged,gesture,strike,sound} from "./weapon-effects.mjs";
import {hues,patterns} from "./workshop.mjs";
import {names,group} from "./expedition.mjs";

export function style(foe,move){
 if(["Bone surge","Skyfire"].includes(move))return "magic";
 if(["Hammer fall","Twin blades"].includes(move))return "melee";
 const id=foe.species;
 if(id%12===7||[17,18,23,33,38,50,58,62,70].includes(id))return "magic";
 if(id%12===6||[26,27,35,68,71].includes(id))return "ranged";
 return "melee";
}
export function moveLabel(foe,move){
 if(!["Pounce","Slash"].includes(move))return move;
 return ({ranged:"Shot",magic:"Spell"})[style(foe,move)]||move;
}
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const colors=["#ffeab6","#ff854c","#8feaff","#fff473","#b1ff54","#f5b184","#82ffcb","#fff1ab","#d798ff"];
export function stages(turn,foes){
 if(!turn.name)return [];
 const type=!turn.power?"support":turn.id===13?"ranged":turn.element?"magic":"melee";
 const player={type,label:turn.name,targets:turn.hits};
 const steps=[{...player,ms:300},{...player,impact:true,ms:250}];
 if(turn.replies.length)steps.push({...player,hold:true,ms:400,label:turn.phase?"Phase II":""});
 for(const [i,reply] of turn.replies.entries()){
   const foe=foes.find(e=>e.pos===reply.pos);
   if(i)steps.push({...steps.at(-1),impact:false,hold:true,ms:140,label:""});
   const enemy={foe,reply,type:style(foe,reply.move),label:(foe.lessonName||names[foe.species])+" · "+moveLabel(foe,reply.move)};
   steps.push({...enemy,ms:300},{...enemy,ms:250,impact:true});
   if(!reply.hp)break;
 }
 steps.push({...steps.at(-1),impact:false,hold:true,ms:150,label:""});
 return steps;
}
export function snapshot(g){
 const r=g.run;
 return {...g,run:{...r,group:[...r.group],foes:group(r).map(e=>({...e}))}};
}
function update(el,cur,max,suffix){
 el.textContent=cur+"/"+max+suffix;
 el.parentElement.querySelector(".gauge i").style.width=100*cur/max+"%";
}
export async function play(duel,view,turn,draw,fx,still,low){
 const r=view.run,canvas=duel.querySelector("canvas"),notice=duel.querySelector("output");
 const q=s=>duel.querySelector(s),enemy=pos=>r.foes.find(e=>e.pos===pos);
 function health(e){
   if(e.pos===r.fight)update(q(".enemyHP"),e.hp,e.max," HP");
   const target=q('[data-a="target '+e.pos+'"]');
   if(target)target.textContent=names[e.species]+" · "+e.hp;
 }
 const weapon=turn.power?current(view):null;
 const effect=view.workshop?.placed?.effect;
 const tint=effect!=null?hues[Math.floor(effect/patterns.length)]:hues[view.worn[5]?.world];
 duel.inert=true;
 duel.className=still?"quietTurn":"";
 let raf;
 try{
   for(const step of stages(turn,r.foes)){
     const {foe,reply,impact,type}=step;
     notice.textContent=step.label;
     if(impact&&turn.phase&&!reply)q(".duelPhase").textContent="· 2/2";
     if(reply?.regen&&!impact&&!step.hold){foe.hp+=reply.regen;health(foe)}
     if(impact){
       if(reply){
         update(q(".playerHP"),reply.hp,turn.max,"");
         if(!still&&!low&&foe.kind===2&&reply.damage&&["Hammer fall","Bone surge","Skyfire","Heavy strike","Twin blades","Frenzy"].includes(reply.move))
           canvas.animate?.([{transform:"translateX(-2px)"},{transform:"translateX(2px)"},{transform:"none"}],150);
       }else{
         for(const h of turn.hits){
           const e=enemy(h.pos);
           Object.assign(e,{hp:h.hp,phase:h.phase,shield:h.shield});health(e);
         }
         update(q(".playerHP"),turn.after,turn.max,"");
         update(q(".playerMP"),turn.mpAfter,turn.mana,"");
       }
       if(weapon&&!reply&&!turn.phase&&level()!==2)sound(weapon);
       else fx(!reply&&turn.phase?"portal":reply?.dodge?"step":type==="melee"?"attack":"spell");
     }
     const start=performance.now();
     function frame(){
       const u=Math.min(1,(performance.now()-start)/step.ms);
       draw(canvas,view,still?1200:performance.now(),{...step,u,still,low,turn,tint,weapon:step.foe?null:weapon});
       if(!still&&u<1)raf=requestAnimationFrame(frame);
     }
     frame();
     await wait(step.ms);
     cancelAnimationFrame(raf);
   }
 }finally{cancelAnimationFrame(raf);duel.inert=false}
}

const hero={x:51,y:112};
export function point(i,count){
 return {x:count===1?163:count===2?111+i*72:64+i*64,y:i%2?55:64};
}
export function pose(s,pos,from,to){
 if(!s?.type||s.still||s.hold)return {};
 const active=s.foe?s.foe.pos===pos:pos==null;
 const hit=pos==null?s.reply:s.targets?.find(h=>h.pos===pos);
 const u=s.u;
 if(active){
   if(s.weapon&&pos==null&&level()!==2&&s.type==="melee"&&ranged(s.weapon)){
     return {swing:gesture(s.weapon.family,u,s.impact)};
   }
   if(s.type==="melee"){
     const reach=s.impact?(1-u)**3:Math.max(-.08,(u-.18)/.82)**2;
     const mix=reach*(s.foe?.kind===2 ? .72 : .62);
     return {x:(to.x-from.x)*mix,y:(to.y-from.y)*mix-Math.sin(mix*4)*5,
       swing:s.weapon&&level()!==2?gesture(s.weapon.family,u,s.impact):s.impact?1.8*(1-u):-.5+2.3*u*u};
   }
   return {y:-4*Math.sin((s.impact?1+u:u)*Math.PI/2)};
 }
 if(hit&&s.impact){
   const recoil=Math.sin(u*Math.PI)*(hit.dodge?13:6);
   return {x:pos==null?-recoil:recoil,y:hit.dodge?-recoil/2:0,flash:!s.low&&hit.damage&&u<.36};
 }
 return {};
}
export function overlay(c,s,foes){
 if(!s?.type)return;
 const {foe,reply,turn,type,impact,still,low,hold}=s;
 const u=hold?1:s.u;
 const at=pos=>point(foes.findIndex(e=>e.pos===pos),foes.length);
 const source=foe?at(foe.pos):hero;
 const destinations=foe?[hero]:s.targets.map(h=>at(h.pos));
 const color=foe?hues[Math.floor(foe.species/12)]:colors[turn.element]||colors[0];
 const tint=!foe&&type==="melee"?s.tint||color:color;
 const boss=foe?.kind===2;
 const dot=(x,y,n,col)=>{c.fillStyle=col;c.fillRect(Math.round(x-n/2),Math.round(y-n/2),n,n)};
 const pulse=(p,r,n)=>{for(let k=0;k<n;k++){
   const a=k*2*Math.PI/n+u;
   dot(p.x+Math.cos(a)*r,p.y+Math.sin(a)*r,2,tint);
 }};
 if(!still&&!impact&&!hold&&type==="support")pulse(hero,17+5*u,12);
 for(const dest of destinations){
   if(still||hold)continue;
   if(s.weapon&&level()!==2){
     strike(c,s.weapon,source,dest,u,impact,low||destinations.length>1&&dest!==destinations[0],s.tint);
     if(type==="melee")continue;
   }
   if(impact){
     if(!low&&!reply?.dodge&&u<.65)pulse(dest,5+u*(boss?40:26),boss?12:7);
   }else if(type==="melee"){
     if(u<.56)continue;
     const dir=foe?-1:1;
     for(let i=0;i<25;i++){
       const k=(u-.56)/.44-i/42;
       if(k<0)break;
       const x=dest.x+dir*(Math.sin(k*Math.PI)*17-12),y=dest.y-23+k*44;
       dot(x,y,i<15?(boss?8:6):3,tint);
       dot(x-dir*2,y,i<15?3:1,"#fffbe2");
     }
   }else{
     if(type==="magic"&&!low)pulse(source,7+u*13,10);
     for(let j=low?3:10;j>=0;j--){
       const k=Math.max(0,(u-.18)/.82-j*.031);
       const x=source.x+(dest.x-source.x)*k,y=source.y+(dest.y-source.y)*k-Math.sin(k*Math.PI)*(type==="magic"?18:6);
       dot(x,y,type==="magic"?Math.max(2,(boss?12:9)-j):j?3:6,tint);
       if(!j)dot(x,y,4,"white");
     }
   }
 }
 c.save();c.font="bold 10px monospace";c.textAlign="center";c.lineWidth=3;c.strokeStyle="#170e28";c.lineJoin="round";
 function label(p,lines,col){
   const y=p.y-(p===hero?32:24)-(still?0:Math.round(u*10));
   lines.filter(Boolean).forEach((line,i)=>{
     const x=Math.max(29,Math.min(195,p.x)),top=y+i*11;
     c.strokeText(line,x,top,59);c.fillStyle=col;c.fillText(line,x,top,59);
   });
 }
 if(!hold&&!impact&&reply?.regen)label(source,["+"+reply.regen],"#84ffad");
 if(impact||hold){
   for(const h of reply?[reply]:turn.hits){
     const crit=h.critical&&h.damage>0;
     label(reply?hero:at(h.pos),[h.dodge?"DODGE":h.block?"BLOCK":crit?"CRITICAL":"",h.strong?"WEAKNESS":"",h.dodge?"":h.damage?"−"+h.damage:h.block?"":"BREAK"],crit?"#ffd45c":reply&&!h.dodge?"#ff9993":"#ffffff");
   }
   if(!reply){
     const amount=turn.after-turn.hp;
     label(hero,[turn.guard?"GUARD":"",amount?"+"+amount:"",turn.mpAfter>turn.mp?"+"+(turn.mpAfter-turn.mp)+" MP":""],"#86ffae");
   }
 }
 c.restore();
}
