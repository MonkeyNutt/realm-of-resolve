import * as Spikes from "./spikes.mjs";
import {level as weaponLevel} from "./weapon-effects.mjs";
import {armorLevel} from "./weapon-effects.mjs";
import {recognition} from "./armor.mjs";
import {collection,resonance} from "./relic-ui.mjs";
import {dpad} from "./dpad.mjs";
import {item} from "./items.mjs";
import {equipped,trail as legacyTrail} from "./heirlooms.mjs";
import {pose,point,overlay,moveLabel} from "./combat.mjs";
import * as Guild from "./guild-ui.mjs";
import * as X from "./expedition.mjs";
import * as D from "./dungeon.js";
import * as A from "./art.js";
import * as R from "./rules.js";
import * as W from "./workshop.mjs";
import {monster} from "./monsters.mjs";
import {route} from "./walk.mjs";
import {drawPet,followPose} from "./sanctuary/display.mjs";

const btn=(action,label,off=false)=>`<button data-a="${action}" ${off?"disabled":""}>${label}</button>`;
const safe=s=>s.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll('"',"&quot;");
const canvas=()=>Object.assign(document.createElement("canvas"),{width:48,height:48});
const surfaces=[
 ["#333e3d","#485547","#584435","#96b766"],
 ["#383148","#50445e","#302536","#cbabd2"],
 ["#254545","#356257","#26363a","#b9d940"],
 ["#3c586d","#547b92","#304164","#a5f0ff"],
 ["#4d3037","#684046","#342334","#ff8243"],
 ["#373561","#534e79","#29213e","#f9ca60"]
];
function terrain(r){
 const el=canvas();
 el.width=X.width*20;el.height=X.height*20;
 const c=el.getContext("2d"),[a,b,d,light]=surfaces[r.world];
 function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
 for(let i=0;i<r.tiles.length;i++){
   const {x,y}=X.xy(i),wall=r.tiles[i]==="#"||r.tiles[i]==="?";
   c.save();c.translate(x*20,y*20);
   rect(0,0,20,20,a);
   for(let j=0;j<4;j++){
     const l=j%2*10,k=Math.floor(j/2)*10;
     rect(l+1,k,9,9,b);rect(l+1,k,8,1,"#ffffff16");
     rect(l+1+(i+j)%6,k+4,3,1,a);
   }
   if(wall){
     rect(0,0,20,20,"#110f21");
     rect(1,1,18,17,d);rect(0,0,20,8,b);rect(1,1,17,2,light+"88");
     rect(i%3*5+4,0,1,8,a);rect(0,9,20,1,"#141329");
     rect(10,9,2,9,"#191626");rect(2,11,6,2,"#ffffff19");
     if(i%5===1){
       for(let j=0;j<4;j++)rect(j*4,0,3,4+(i*j)%10,light+"99");
     }
     if(i%11===0){rect(8,9,4,8,"#261629");rect(7,6,6,6,"#f67a30");rect(9,4,2,6,"#ffffaa")}
   }
   c.restore();
 }
 return el;
}
function drawMap(c,r,layer,actor,pet,pos,trail,t,lesson,still){
 const {width:w,height:h}=c.canvas;
 const dx=Math.round(w/2-pos.x*20-10),dy=Math.round(h*.49-pos.y*20-10);
 c.fillStyle="#090918";c.fillRect(0,0,w,h);
 c.save();c.translate(dx,dy);c.drawImage(layer,0,0);
 const at=(i)=>[i%X.width*20,Math.floor(i/X.width)*20];
 const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
 for(let i=0;i<r.tiles.length;i++){
   const [x,y]=at(i),d=X.distance(i,r.pos);
   if(!r.seen[i]){rect(x,y,20,20,"#090918");continue}
   const tile=r.tiles[i];
   if(tile==="$"||tile===">"){
     if(tile===">")for(let j=0;j<5;j++)rect(x+2+j,y+3+j*3,16-j*2,2,"#ffdf82");
     else{rect(x+2,y+5,16,12,"#382038");rect(x+3,y+6,14,9,"#a65729");rect(x+3,y+9,14,2,"#fed86e");rect(x+9,y+8,3,6,"#fff3b0")}
   }
   if(tile==="?"||i===r.search?.at&&r.search.reward){
     for(let j=0;j<9;j++)rect(x+8+Math.round(Math.sin(j)*2),y+4+j,2,2,j===3?"#fff":"#ffd589");
   }
   if(Spikes.plate(tile)&&!lesson)Spikes.draw(c,r,i,x+2,y+2,still);
   if(tile==="1"||tile==="2"){
     rect(x+3,y+3,14,14,"#362c68");
     for(let k=0;k<Number(tile);k++)rect(x+7+4*k,y+5,2,10,"#ffe3ff");
   }
   if(r.nodes[i]!=null){
     const n=r.nodes[i];
     for(let j=0;j<3;j++)rect(x+4+j*4,y+7-j%2*4,3,9+j%2*4,["#81ec85","#8fd3ff","#ffc961"][n]);
     rect(x+7,y+4,2,2,"#fff");
   }
   if(d>3)rect(x,y,20,20,"rgba(5,5,22,"+Math.min(.79,(d-3)*.16)+")");
 }
 for(const e of r.foes){
   if(X.distance(e.pos,r.pos)>7||!r.seen[e.pos])continue;
   const [x,y]=at(e.pos);
   if(lesson)lesson.foe(c,e,x+10,y+17,t);
   else monster(c,e.species,x+10,y+17,t);
   if(X.required(e))rect(x+5,y-5,10,2,"#ff7251");
 }
 const light=c.createRadialGradient(pos.x*20+10,pos.y*20+10,20,pos.x*20+10,pos.y*20+10,104+Math.sin(t/240)*3);
 light.addColorStop(0,"#ffe69b0c");light.addColorStop(1,"#0404195c");
 rect(0,0,layer.width,layer.height,light);
 lesson?.light(c,r,t);
 if(pet)c.drawImage(pet,Math.round(trail.x*20),Math.round(trail.y*20),20,20);
 c.drawImage(actor,Math.round(pos.x*20-3),Math.round(pos.y*20-8),26,26);
 c.restore();
 if(!lesson)Spikes.impact(c,r,still);
 return {dx,dy};
}
export function roam(root,g,{save,render,toast,still,fx,lesson}){
 const r=g.run,[name]=D.worlds[r.world],abort=new AbortController();
 const on=(el,event,fn)=>el.addEventListener(event,fn,{signal:abort.signal});
 root.innerHTML=`<section id="depth"><canvas aria-label="Dungeon floor"></canvas>
 <header><b>${lesson?"The First Light":name+" · "+r.floor+"/5"}</b>${btn("back","Pause")}</header>
 <aside></aside><canvas id="radar" width="81" height="69" aria-label="Explored paths"></canvas><div id="pad3"></div><footer><button id="sneak"></button><button id="waitTurn">Wait</button><button id="supplies">Bag</button></footer>
 <div id="exit3"></div><div id="pack" hidden></div></section>`;
 const q=s=>root.querySelector(s),el=q("canvas"),c=el.getContext("2d"),actor=canvas(),pet=canvas();
 let layer=terrain(r),frame,last=0,scale=1,origin,from=X.xy(r.pos),trail=X.xy(r.trail??r.pos+1),start=-500,path=[],axis=[0,0],up=false,side=0;
 const elapsed=Spikes.clock();
 let resetPad;
 let tapKey="";
 const keys=new Set(),pad=q("#pad3"),pack=q("#pack");
 function status(){
   const map=q("#radar").getContext("2d");
   map.clearRect(0,0,81,69);
   r.tiles.forEach((tile,i)=>{
     if(!r.seen[i]||tile==="#")return;
     map.fillStyle=tile===">"?"#ffd06a":tile==="$"?"#ffab4c":"#738294";
     map.fillRect(i%27*3,Math.floor(i/27)*3,3,3);
   });
   map.fillStyle="#7fffc0";map.fillRect(r.pos%27*3-1,Math.floor(r.pos/27)*3-1,5,5);
   q("aside").textContent=r.hp+" HP · "+r.mp+" MP · "+r.gold+" gold";
   q("#sneak").textContent=r.sneak?"Sneaking":"Sneak";
   if(lesson)return lesson.status(q);
   const lock=r.foes.find(X.required);
   q("#exit3").innerHTML=D.ready(r)?btn("bank",r.floor===5?"Claim victory":"Extract")+(r.floor<5?btn("next","Descend"):""):
     lock?"Defeat "+X.names[lock.species]+" · "+bearing(r.pos,lock.pos):"Golden stairs · "+bearing(r.pos,r.exit);
   function bearing(a,b){
     const p=X.xy(a),dest=X.xy(b);
     return [dest.y===p.y?"":dest.y<p.y?"North":"South",dest.x===p.x?"":dest.x<p.x?"West":"East"].join(" ");
   }
 }
 function stop(){tapKey="";keys.clear();axis=[0,0];path=[];resetPad?.()}
 on(window,"blur",stop);
 on(document,"visibilitychange",()=>{
   elapsed(0,true);stop();
   if(document.hidden&&!lesson&&g.run===r&&r.spikes)save();
 });
 on(window,"keydown",e=>{
   if(pack.hidden&&["arrowup","arrowdown","arrowleft","arrowright","w","a","s","d"].includes(e.key.toLowerCase())){
     e.preventDefault();if(e.repeat)return;
     tapKey=e.key.toLowerCase();keys.add(tapKey);path=[];last=0;
   }
 });
 on(window,"keyup",e=>keys.delete(e.key.toLowerCase()));
 function walk(d,time){
   const old=r.pos,changes=["?","$"].includes(r.tiles[old+d]);
   const previous=r.spikes?.flash;
   const msg=lesson?lesson.walk(d):X.step(g,d);
   const struck=!lesson&&previous!==r.spikes?.flash;
   if(struck){
     stop();fx("spikeHit");
     toast("Spikes · −"+r.spikes.lost+" HP");
     if(r.trail!=null&&old===r.pos){trail=X.xy(old);from=X.xy(r.trail);start=still?-500:time}
   }
   if(g.run&&r.pos!==old){
     const a=X.xy(old),b=X.xy(r.pos);
     if(start>=0)trail=from;from=a;start=time;up=b.y<a.y;side=Math.sign(b.x-a.x);
     if(changes)layer=terrain(r);
   }
   if(!struck&&msg&&msg!=="Battle"&&(g.run||!r.pack))toast(msg);
   if(!struck&&msg)fx(msg==="Battle"?"portal":"chest");
   save();
   if(!g.run||r.fight){render();return}
   if(old===r.pos||r.pos===r.exit)path=[];
   if(lesson&&msg)stop();
   status();
 }
 q("#waitTurn").onclick=()=>{stop();walk(0,performance.now())};
 q("#sneak").onclick=()=>{r.sneak=!r.sneak;save();status()};
 q("#supplies").onclick=()=>{
   stop();elapsed(0,true);pack.hidden=false;
   pack.innerHTML=lesson?lesson.pack():`${Guild.tracker(g,true)}<h3>Field pack · ${W.count(r.cargo)} materials</h3>
    <p>${item("loot")}${r.items.length} gear · ${r.xp} XP · ${item("gold")}${r.gold} gold</p>
    ${btn("drink",item("potion")+"Heal 30 · "+(r.pack||g).potions,!(r.pack||g).potions||r.hp>=R.derived(g).hp)}
    ${r.pack?btn("fieldEther",item("ether")+"Restore MP · "+r.pack.ether,!r.pack.ether||r.mp>=R.derived(g).mp)+'<small>Sealed until exit: '+r.bottles.potions+' potions, '+r.bottles.ether+' ethers · '+item('egg')+r.finds.length+' eggs at risk</small>':""}
    ${r.pack?'':r.finds.map(e=>btn("protect "+e.uid,R.rarity[e.tier]+(r.safeEgg===e.uid?" · Protected":" · Protect"))).join("")}
    <small>Tap a visible tile or use arrows / WASD. Sneak to pass patrols. Touch foes to fight. Cross flat plates. Red lights warn one second before spikes rise. Wait until fully retracted. Search sparkling walls. Light I before II.</small>
    <button id="close3">Continue</button>${btn("retreat","Retreat")}`;
   lesson?.inspect(pack);
   q("#close3").onclick=()=>pack.hidden=true;
 };
 on(el,"pointerdown",e=>{
   if(!origin||!pack.hidden)return;
   const x=Math.floor((e.clientX/scale-origin.dx)/20),y=Math.floor((e.clientY/scale-origin.dy)/20);
   const i=X.index(x,y);
   if(x<0||x>=X.width||!r.seen[i])return;
   const pass=(a,b)=>a>=0&&a<X.width&&r.seen[X.index(a,b)]&&r.tiles[X.index(a,b)]!=="#";
   if(r.tiles[i]==="#"){
     if(X.distance(i,r.pos)===1)walk(i-r.pos,performance.now());
     else toast("Stand beside the wall to search");
     return;
   }
   path=route(X.xy(r.pos),{x,y},pass)||[];
 });
 resetPad=dpad(pad,on,(v,name)=>{axis=v;if(name){path=[];tapKey="arrow"+name;last=0}},true);
 function tick(time){
   frame=requestAnimationFrame(tick);
   const paused=!pack.hidden||lesson?.paused()||document.hidden||r.fight!=null||g.run!==r||!!document.querySelector("dialog[open]");
   const delta=elapsed(time,paused);
   if(paused)return;
   if(!lesson&&delta){
     const previous=r.spikes?.flash,at=r.pos;
     const msg=X.spikeTick(g,delta,fx);
     if(msg){
       if(previous!==r.spikes.flash){
         stop();fx("spikeHit");from=X.xy(at);trail=X.xy(r.trail??at);start=time;
       }
       status();toast(msg);save();
     }
   }
   if(time-last>=170){
     const k=(a,b)=>Number(keys.has(a)||keys.has("arrow"+b)||tapKey===a||tapKey==="arrow"+b);
     const dx=axis[0]||k("d","right")-k("a","left"),dy=axis[1]||k("s","down")-k("w","up");
     const dest=path.shift(),d=dest?X.index(dest.x,dest.y)-r.pos:dx+dy*X.width;
     tapKey="";
     if(d){last=time;walk(d,time);if(!g.run||r.fight)return}
   }
   scale=Math.max(1,Math.round(Math.min(innerWidth/225,innerHeight/190)));
   const w=Math.ceil(innerWidth/scale),h=Math.ceil(innerHeight/scale);
   if(el.width!==w||el.height!==h){el.width=w;el.height=h;c.imageSmoothingEnabled=false}
   const t=still?1200:time,f=still?1:Math.min(1,(time-start)/145),dest=X.xy(r.pos);
   const lerp=(a,b)=>({x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f});
   A.hero(actor,g,t,up,side,f<1&&!g.aura?Math.round(Math.sin(t/75)*4):0);
   if(g.sanctuary.equipped){
     const pose=followPose(pet,from.x-trail.x,from.y-trail.y,t,still||f>=1);
     drawPet(pet,g.sanctuary.equipped,t,{quiet:true,...pose});
   }
   origin=drawMap(c,r,layer,actor,g.sanctuary.equipped?pet:null,lerp(from,dest),start<0?X.xy(r.trail??r.pos+1):lerp(trail,from),t,lesson,still);
 }
 status();frame=requestAnimationFrame(tick);
 return ()=>{abort.abort();cancelAnimationFrame(frame)};
}

const gauge=(cur,max,color)=>`<div class="gauge"><i style="width:${Math.min(100,100*cur/max)}%;background:${color}"></i></div>`;
const advice=[
 "Use Heavy or Counter to break the shield.",
 "Target the pillars before Bone surge.",
 "Sever all three heads to stop healing.",
 "Defend against Hammer fall.",
 "Counter Twin blades to avoid both hits.",
 "Airborne weaknesses shift every turn."
];
export function battle(g,menu,lesson){
 const r=g.run,e=D.enemy(r),p=R.derived(g),j=X.journal(g),ult=X.ultimates[j.ultimate],boss=e.kind===2;
 const group=X.group(r),rec=j.book[e.species];
 const weakness=rec.tests.includes(X.weakness(e))||rec.wins>=X.threshold(e.species)[2]?
   " · Weak to "+X.elements[X.weakness(e)]:"";
 let choices;
 if(menu==="fight")choices=btn("act -1","Attack")+btn("act -5","Heavy · exposed")+btn("act -6","Defend · +5 MP")+btn("act -7","Counter");
 else if(menu==="skills")choices=g.moves.map(id=>{
   const [name,cost,element]=X.arts[id];
   return btn("act "+id,name+" · "+(r.cool[id]?r.cool[id]+" turns":cost+" MP")+"<br><small>"+X.elements[element]+"</small>",!!r.cool[id]||r.mp<cost);
 }).join("")+(g.total>=ult[2]?btn("act -9",ult[0]+" · "+r.charge+"%",r.charge<100):"");
 else if(menu==="items")choices=btn("act -3",item("potion")+"Potion · "+(r.pack||g).potions,!(r.pack||g).potions)+btn("act -4",item("ether")+"Ether · "+(r.pack||g).ether,!(r.pack||g).ether);
 else choices=btn("cast fight","Fight")+btn("cast skills","Skills")+btn("cast items","Bag")+btn("act -2","Run",!X.canFlee(r));
 const targets=group.length>1?group.map(a=>btn("target "+a.pos,X.names[a.species]+" · "+a.hp,a===e)).join(""):
   e.pillars?btn("part 0","Lord",!r.part)+btn("part 1","Pillars · "+e.pillars,!!r.part):
   e.heads.map((v,i)=>btn("part "+i,v?"Head "+(i+1):"Severed",!v||r.part===i)).join("");
 return `<section id="duel" class="${r.intro?boss?"regal":e.mini?"elite":"arrive":""}">
 <header><div class="grow"><b>${lesson?e.lessonName:X.names[e.species]}</b> · ${lesson?"Training":X.rank(e)} ${boss?'<span class="duelPhase">· '+e.phase+'/2</span>':""}
 ${gauge(e.hp,e.max,"#ec6460")}<span class="enemyHP">${e.hp}/${e.max} HP</span>${weakness}</div>${btn("back","Pause")}</header>
 <div class="arena3"><canvas width="224" height="156"></canvas>
 <output></output></div>
 <article>
 ${lesson?lesson.hint:r.intro&&boss?"<b>“"+(recognition(g,r.world)||X.lines[r.world])+"”</b><br>":""}
 <strong>Incoming · ${group.map(a=>moveLabel(a,X.intent(a))).join(" / ")}</strong> ${boss&&!lesson?" · "+advice[r.world]:""}
 <div class="benchRow">${targets}</div>
 <div class="vitals"><div>HP <span class="playerHP">${r.hp}/${p.hp}</span>${gauge(r.hp,p.hp,"#6cd19b")}</div><div>MP <span class="playerMP">${r.mp}/${p.mp}</span>${gauge(r.mp,p.mp,"#60b7ed")}</div></div>
 <div class="benchGrid">${lesson?lesson.choices:choices}${menu?btn("cast","Back"):""}</div>
 </article></section>`;
}
export function paintBattle(el,g,t,step,lesson){
 const r=g.run;
 if(!r?.fight)return;
 A.arena(el,g,t);
 const c=el.getContext("2d"),actor=canvas(),pet=canvas(),group=X.group(r);
 c.imageSmoothingEnabled=false;
 const col=D.worlds[r.world][5];
 for(let i=0;i<8;i++){
   const x=i*32-6,y=14+(i*13)%34;
   c.fillStyle="#15132a";c.fillRect(x,y,13,95-y);
   c.fillStyle=col+"66";c.fillRect(x,y,3,93-y);
   c.fillStyle=col+"99";c.fillRect(x-2,y,17,4);
   if(r.world===0||r.world===2){
     c.fillStyle=col+"99";
     for(let j=0;j<5;j++)c.fillRect(x+j*3,y,2,(i+j*5)%18+3);
   }else if(r.world===3){
     c.fillStyle="#caf8ff";c.fillRect(x-3,y,20,4);
   }else if(r.world===4){
     c.fillStyle="#f56636";c.fillRect(x+12,y+7,3,90-y);
   }else{
     c.fillStyle=r.world===1?"#483c65":"#85345e";c.fillRect(x+3,y+4,8,25);
     c.fillStyle=col;c.fillRect(x+6,y+5,2,16);
   }
   if(i%2===1){
     c.fillStyle="#ffe695";c.fillRect(x+3,y+9,4,6+Math.round(Math.sin(t/80)));
   }
 }
 lesson?.arena(c,t);
 group.forEach((e,i)=>{
   if(!e.hp&&!(step?.impact&&step.targets?.some(h=>h.pos===e.pos)))return;
   const loc=point(i,group.length),offset=pose(step,e.pos,loc,{x:51,y:112});
   c.save();c.translate(loc.x+Math.round(offset.x||0),loc.y+32+Math.round(offset.y||0));
   if(offset.flash)c.filter="brightness(6) grayscale(1)";
   if(!e.hp)c.globalAlpha=1-step.u;
   if(group.length===3)c.scale(.8,.8);
   if(lesson)lesson.foe(c,e,0,0,t,true);
   else monster(c,e.species,0,0,t,true,e.phase,e.shield);
   if(group.length>1&&e.pos===r.fight){c.fillStyle="#ffda80";c.fillRect(-12,5,24,2)}
   c.restore();
 });
 const target=point(group.findIndex(e=>e.pos===r.fight),group.length);
 const motion=pose(step,null,{x:51,y:112},target);
 if(!lesson&&!weaponLevel())resonance(c,g,t,group,!armorLevel());
 A.hero(actor,g,t,true,0,0,motion.swing);
 c.save();
 if(motion.flash)c.filter="brightness(6) grayscale(1)";
 c.drawImage(actor,15+Math.round(motion.x||0),74+Math.round(motion.y||0),74,74);
 c.restore();
 if(g.sanctuary.equipped){
   drawPet(pet,g.sanctuary.equipped,t,{quiet:true});
   c.drawImage(pet,85,110,35,35);
 }
 overlay(c,step,group);
 if(!weaponLevel()&&step?.type&&!step.foe&&!step.still&&!step.low&&!step.hold&&!step.impact&&step.turn.power)legacyTrail(c,equipped(g),step.u,target.x,target.y);
}
export function training(g,selected){
 const j=X.journal(g),disabled=!!g.run;
 return `<p>${g.points} points · ${g.gold} gold</p><small>Pick a slot, then a technique. Study spends one point first or 25 gold. Mastery grows with activities. ${disabled?"Finish your run to edit.":""}</small>
 <div class="benchGrid">${g.moves.map((id,i)=>btn("select "+i,X.arts[id][0],i===selected)).join("")}</div>
 <h3>Loadouts</h3>${[0,1,2].map(i=>'<div class="benchRow"><input maxlength="22" id="kit'+i+'" aria-label="Loadout '+(i+1)+'" value="'+safe(j.saved[i]?.name||"Build "+(i+1))+'">'+btn("writeKit "+i,"Save",disabled)+btn("readKit "+i,"Wear",disabled||!j.saved[i])+'</div>').join("")}
 <h3>Ultimates</h3>${X.ultimates.map(([name,el,n],i)=>btn("ultimate "+i,name+" · "+(g.total<n?n+" activities":j.ultimate===i?"Equipped":X.elements[el]),disabled||g.total<n||i===j.ultimate)).join("")}
 ${X.branches.map((name,k)=>'<h3>'+name+'</h3>'+X.arts.map(([label,cost,element,mult,tree,parent,cd],id)=>{
   if(tree!==k)return "";
   const known=g.known.includes(id),gate=X.gate(g,id);
   return '<article class="benchCard"><b>'+label+' · '+X.elements[element]+'</b><small>'+cost+' MP · Mastery '+X.mastery(g,id)+'/5'+(cd?' · '+cd+' turn cooldown':'')+
    '<br>'+([4,8,12].includes(id)?"All foes · ":"")+(id===16?"Heal":id===17?"Strike and defend":R.skills[id]?.[2]||"Elemental strike")+(parent!=null?" · From "+X.arts[parent][0]:"")+'</small>'+
    (known?btn("equipSkill "+id,g.moves.includes(id)?"Equipped":"Equip",disabled||g.moves.includes(id)):btn("study "+id,gate||"Study",disabled||!!gate||!g.points&&g.gold<25))+'</article>';
 }).join("")).join("")}
 ${btn("resetTree","Reset training · refund purchases",disabled)}`;
}
export function bestiary(g){
 const j=X.journal(g);
 return D.worlds.map(([name],world)=>{
   const entries=X.names.slice(world*12,world*12+12);
   return '<details><summary>'+name+' · '+entries.filter((_,i)=>j.book[world*12+i]).length+'/12</summary>'+collection(g,world)+entries.map((label,n)=>{
     const id=world*12+n,rec=j.book[id];
     if(!rec)return "<p>Undiscovered</p>";
     const [lore,stats,weak,loot,master]=X.threshold(id),e=X.enemy({world,pack:{},pressure:0,floor:n===11?5:1},n,0,n===9);
     const wins=rec.wins;
     return '<div class="benchCard"><canvas data-type="codex" data-id="'+id+'" width="88" height="80"></canvas><b>'+label+' · '+wins+' wins</b>'+
       (wins>=lore?'<small>'+ (n===11?X.lines[world]:["Roams the outer halls.","Guards the paths between chambers.","Hunts along narrow passages."][n%3])+'</small>':"")+
       (wins>=stats?'<small>'+X.rank(e)+' · '+e.max+' base HP</small>':"")+
       (wins>=weak?'<small>Weak to '+X.elements[X.weakness(e)]+' · Resists '+X.elements[X.resist(e)]+'</small>':"")+
       (wins>=loot?'<small>Loot · '+W.pools[world].join(", ")+'</small>':"")+
       (wins>=master?"<b>Mastered"+(n===11?" · "+X.trueNames[world]:"")+"</b>":"<small>Mastery · "+wins+"/"+master+"</small>")+'</div>';
   }).join("")+'</details>';
 }).join("");
}
