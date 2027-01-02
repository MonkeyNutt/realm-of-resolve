import {legacies,applySet,migrateArmor} from "./armor.mjs";
import {render as portrait} from "./armor-art.mjs";
import {score,accent,letter} from "./audio.js";
import {spirit} from "./elowen.mjs";
import {drawSpirit,rays} from "./guardian.mjs";
import {panorama} from "./first-light.mjs";
import {hero} from "./art.js";
import {restore,owned,names,title,weapon,trail} from "./heirlooms.mjs";
import {classes} from "./rules.js";

const lines=[
  "At last...",
  "I remember.",
  "We were entrusted with protecting this place.",
  "And yet, when the darkness came... I forgot what I was protecting.",
  "You carry something I thought this world had lost.",
  "Resolve.",
  "Then perhaps our vigil was not in vain.",
  "Take this, traveler.",
  "And should you reach the castle...",
  "Tell them...",
  "We held the gate.",
  "That was...",
  "...",
  "It seems we have a great deal of work ahead of us.",
  "But for now, traveler, I think you've earned a little rest."
];
const farewell=[
  "The First Light remembers you.",
  "These were once worn by those who stood against the Hunger, long before our stories were forgotten.",
  "They have waited for someone worthy to carry them again.",
  "Wear them proudly, Keeper.",
  "Your journey has only just begun.",
  "There is no need to change everything today.",
  "Even the smallest step forward is still a step.",
  "And when you're ready for the next one...",
  "I'll be here."
];
const clamp=x=>Math.max(0,Math.min(1,x));
const sprite=()=>Object.assign(document.createElement("canvas"),{width:48,height:48});
const btn=(key,text)=>`<button data-end="${key}">${text}</button>`;
function animateScene(canvas,g,index,clock,elapsed,still,few,actor,guide){
  const c=canvas.getContext("2d"),t=still?1200:clock;
  const bloom=index>=11?index>11?1:clamp(elapsed/1800):0;
  panorama(canvas,20+t/1000,bloom>.4?10:2,still,true);
  const w=canvas.width,h=canvas.height,center=Math.floor(w/2);
  const ground=Math.floor(h*(canvas.clientHeight<540?.59:.67));
  canvas.style.filter="saturate("+(.42+bloom*.92)+")";
  c.imageSmoothingEnabled=false;
  function box(col,x,y,a=1,b=1){
    c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),a,b);
  }
  const growth=still?Number(index>=11):bloom;
  for(let x=0;x<w;x+=18){
    const y=ground-15;
    box("#14142b",x,y,18,h-y);
    for(let j=0;j<6;j++){
      box(j%2?"#3d3b58":"#504963",x+1+(j%2)*8,y+j*9,17,8);
      box("#78718d",x+1+(j%2)*8,y+j*9,15,1);
    }
    if(Math.abs(x-center)>w*.35){
      const top=y-24-x%35;
      box("#191b36",x,top,13,y-top);
      box("#4c4965",x+1,top,8,y-top);
      box("#8c7890",x-2,top,17,3);
      box("#d1b980",x+2,top+6,2,5);
    }
    if(growth){
      for(let j=0;j<12;j++){
        const a=x+j+2,b=Math.floor((3+(a*7)%9)*growth);
        box(j%3?"#579654":"#9fc56d",a,y-b,1,b+1);
        if(b>4&&j%5===0)box(j%2?"#ffd780":"#fff1dd",a-1,y-b,3,2);
      }
    }
  }
  c.save();c.globalAlpha=.35+.65*growth;rays(c,t,w,h,!!growth,few);c.restore();
  const k=Math.min(1,w/210,h/230);
  const x=center+44*k,y=ground-4;
  c.save();c.translate(x,y);c.scale(k,k);
  if(bloom<1){
    const kneel=still?1:index===0?clamp(elapsed/650):1;
    drawSpirit(c,0,14*kneel,t,index<2?1:3,true,{kneel:kneel>.6,disarmed:true,bow:index===6,offering:index>=7,dissolve:bloom});
  }
  c.save();
  const fall=still||index?1:clamp(elapsed/800);
  c.translate(-32,-30+fall*26);c.rotate(Math.PI*(1-.49*fall));c.translate(-16,-24);
  weapon(c,-1);c.restore();
  if(index<2||index===11&&!still){
    for(let j=0;j<(few?8:68);j++){
      const a=j*3.7,b=(j%19)+((t/18+j*6)%50);
      box(j%3?"#ffd678":"#fff9cd",Math.sin(a)*b*.7,-b,2,2);
    }
  }
  c.restore();
  if(index>=11){
    const role=g.awakening?.claim?.role??g.role,d=legacies[role];
    const phase=still||index>11?5:Math.floor(elapsed/350);
    const armor={...g.armor,helmet:phase===4?false:g.armor?.helmet,look:{...g.armor?.look},seen:{...g.armor?.seen}};
    for(const p of d.parts)if(phase>=[4,2,1,1,2,3][p.index]){
      armor.look[p.slot]=p.id;armor.seen[p.id]=true;
    }
    hero(actor,{...g,armor,awakening:{...g.awakening,claim:{id:"awakening.first-light.v1",role},showLegacy:phase>=5}},t,false);
    if(!still&&!few)for(let j=0;j<20;j++)box(j%2?"#ffce5e":"#80ffff",center-48*k+Math.sin(j*12+t/700)*28*k,ground-((t/30+j*9)%70)*k,2,2);
  }else hero(actor,g,t,false);
  const size=Math.round(60*k);
  c.drawImage(actor,Math.round(center-48*k-size/2),ground-size,size,size);
  if(index>=7&&index<=10){
    const f=clamp((index-7+(still?1:clamp(elapsed/1400)))/3);
    const px=center+(10-58*f)*k,py=y-(51+24*Math.sin(f*3.14))*k;
    for(let i=-7;i<=7;i++){
      const a=Math.floor((7-Math.abs(i))*.65);
      box("#ffe493",px-a-1,py+i,2*a+3);box(i<0?"#aefff8":"#11ecdf",px-a,py+i,2*a+1);
    }
  }
  if(index===11&&(still||elapsed>1250&&elapsed<3200)){
    const px=center+Math.floor(w*.28),py=ground-42;
    box("#080920",px-5,py,11,21);box("#080920",px-8,py+9,17,16);
    for(let i=-6;i<=6;i+=3)box("#141129",px+i,py-5+Math.abs(i)%4,2,7);
    box("#cecdd6",px-3,py+5,1,2);box("#cecdd6",px+2,py+5,1,2);
  }
  spirit(guide,t/1000,index===11?"Concerned":index>12?"Happy":"Serious",index===11?"Castle":"Hover",still,few);
  c.drawImage(guide,center-Math.round(18*k),ground-Math.round(44*k),Math.round(36*k),Math.round(36*k));
}
export function ending({g,save,hub,mode,still=false,few=false,speed="Normal"}){
  const dialog=document.createElement("dialog");
  dialog.id="restoration";
  dialog.setAttribute("aria-label","Restoration · The Awakening");
  const q=s=>dialog.querySelector(s),actor=sprite(),guide=sprite();
  let page="",i=0,frame,last=0,start=0,shown=0,role=g.role,closed=false;
  const replay=mode==="replay";
  function close(){
    closed=true;cancelAnimationFrame(frame);
    window.removeEventListener("conflict",close);
    score();dialog.close();dialog.remove();
  }
  function set(next,html){
    page=next;start=performance.now();shown=0;
    dialog.className=next+(still?" still":"");
    dialog.innerHTML=html;
    dialog.querySelector(".talk,button")?.focus({preventScroll:true});
    if(q(".talk"))q(".talk").focus({preventScroll:true});
  }
  function line(){
    const bye=page==="farewell",elowen=bye||i===5||i>10;
    const text=bye?farewell[i]:lines[i];
    const talk=`<button class="talk" data-end="next" aria-label="${elowen?"Elowen":"Aurel"}. ${text} Continue">
      <canvas width="96" height="96" aria-hidden="true"></canvas><span><b>${elowen?"Elowen":"Aurel"}</b><span class="spoken"></span><small>Continue ▸</small></span></button>`;
    if(!bye&&i===8)accent("tower");
    set(bye?"farewell":"film",(bye?'<canvas width="48" height="48" class="drift"></canvas>':'<canvas class="pan" aria-hidden="true"></canvas>')+
      btn("skip",bye?"Skip farewell":"Skip scene")+talk);
    const portrait=q(".talk canvas"),c=portrait.getContext("2d");
    if(!elowen)drawSpirit(c,48,93,1200,i<2?1:3,true);
    if(!bye)animateScene(q(".pan"),g,i,performance.now(),still?2300:0,still,few,actor,guide);
  }
  function advance(){
    const bye=page==="farewell",script=bye?farewell:lines;
    if(shown<script[i].length){shown=script[i].length;q(".spoken").textContent=script[i];return}
    if(++i<script.length)return line();
    if(bye){
      if(still)return objectives();
      set("departing",'<canvas width="48" height="48" class="drift"></canvas>'+btn("close","Continue"));
      return;
    }
    set("finalTitle",`<section><h2>REALM OF RESOLVE</h2><p>Your adventure begins.</p>${btn("skip",replay?"Return":"Continue")}</section>`);
  }
  function rewards(){
    if(replay)return close();
    if(!owned(g)){
      const previous={gold:g.gold,story:g.story,awakening:g.awakening,armor:structuredClone(g.armor)};
      g.awakening={...g.awakening};
      if(!restore(g)){Object.assign(g,previous);return close()}
      try{save()}catch{
        Object.assign(g,previous);
        set("prize",`<section class="slab" role="alert"><h2>Save interrupted</h2>
          <p>Free some device storage and retry. Your reward is still waiting.</p>
          ${btn("skip","Retry save")}${btn("close","Exit tutorial")}</section>`);
        page="failed";
        return;
      }
      hub();
    }
    migrateArmor(g);role=g.awakening.claim.role;
    set("prize",`<section class="slab">
      <small>STORY COMPLETED</small><h2>The Awakening</h2>
      <b>A Light in the Darkness</b><p>Awaken to the realm and free Aurel from The Pale Hunger.</p>
      <em>100 gold received</em>
      <b>Legacy Awakened · ${legacies[role].name}</b>
      <small>Six armor looks and one weapon look</small>
      <div class="relic"><canvas width="32" height="32"></canvas>
      <div><small>LEGACY · ${classes[role][0]}</small><br><b>${names[role]}</b><p>Heirlooms of the First Light</p></div></div>
      ${btn("weapon",g.awakening.showLegacy?"Weapon equipped":"Equip weapon")}
      <b>${title}</b>${btn("title",g.title===title?"Title equipped":"Equip title")}
      ${btn("full","Apply Full Appearance")}${btn("inspect","Inspect")}
      ${btn("continue","Keep Current Look · Continue Journey")}</section>`);
    weapon(q("canvas").getContext("2d"),role);
    q('[data-end="weapon"]').disabled=!!g.awakening.showLegacy;
    q('[data-end="title"]').disabled=g.title===title;
  }
  function objectives(){
    const done=g.awakening.objectives||{};
    const goal=["movement","reading","focused work","healthy habits","a work skill","planning","a personal goal"][g.awakening.focusGoal]||"your goals";
    const items=[
      ["Complete a real quest for "+goal,g.total>0],
      ["Visit Ever-Eve",done.town||done.guild||g.guildLife?.completed],
      ["Explore Goblin Caves",done.map||g.depth>0],
      ["Visit the Adventurers Guild",done.guild||g.guildLife?.completed],
      ["Equip a weapon",done.weapon||g.worn[5]||g.awakening.showLegacy],
      ["Discover the Sanctuary",done.pets||Object.keys(g.sanctuary.owned).length]
    ];
    const all=items.every(([,v])=>v);
    set("goals",`<section class="slab"><h2>First steps in the valley</h2>
      <p>${all?"Look how far you’ve come, traveler. Keep that light with you.":"Elowen’s suggestions · No deadline. Come back through Settings."}</p>
      ${items.map(([label,v])=>`<div class="task">${v?"<em>Done</em>":"◇"} ${label}</div>`).join("")}
      ${btn("close","Explore the valley")}</section>`);
  }
  function gallery(){
    set("collection",`<section class="slab"><h2>Heirlooms of the First Light</h2>
      <small>LEGACY · COSMETIC PREVIEW</small>
      <canvas width="144" height="52"></canvas><b>${names[role]}</b>
      <div class="roles">${classes.map(([name],id)=>btn("role "+id,name)).join("")}</div>
      ${btn("close","Close")}</section>`);
    q('[data-end="role '+role+'"]').disabled=true;
  }
  function action(key){
    if(key==="close")return page==="departing"?objectives():close();
    if(key==="next")return advance();
    if(key==="skip")return page==="farewell"?objectives():rewards();
    if(key==="inspect"){
      set("inspect",'<section class="slab"><h2>'+legacies[role].name+'</h2><canvas width="80" height="80" style="width:200px;image-rendering:pixelated"></canvas>'+btn("receipt","Back")+'</section>');
      portrait(q("canvas"),Array(6).fill(legacies[role].art),{t:1});return;
    }
    if(key==="receipt")return rewards();
    if(key==="full"){
      applySet(g,legacies[role]);g.armor.path=role;g.armor.helmet=g.armor.cape=false;g.awakening.showLegacy=true;save();return action("continue");
    }
    if(key==="weapon"){g.armor.path=null;g.awakening.showLegacy=true;(g.awakening.objectives??={}).weapon=true;save();return rewards()}
    if(key==="title"){g.title=title;save();return rewards()}
    if(key==="continue"){
      g.awakening.checkpoint="complete";save();hub();i=0;page="farewell";line();return;
    }
    if(key.startsWith("role ")){role=+key.split(" ")[1];gallery()}
  }
  function draw(t){
    if(closed)return;
    frame=requestAnimationFrame(draw);
    if(t-last<50)return;
    last=t;
    const elapsed=t-start;
    if(page==="departing"){
      if(elapsed>2100)return objectives();
      spirit(q(".drift"),elapsed/1000,"Happy","Depart",false,few);
    }else if(page==="film"||page==="farewell"){
      const text=page==="film"?lines[i]:farewell[i];
      shown=Math.min(text.length,Math.max(shown,speed==="Instant"?text.length:Math.floor(elapsed/({Fast:16,Slow:72}[speed]||36))));
      if(shown<text.length&&shown>q(".spoken").textContent.length)letter();
      q(".spoken").textContent=text.slice(0,shown);
      q(".talk small").textContent=shown<text.length?"Reveal ▸":"Continue ▸";
      if(page==="film")animateScene(q(".pan"),g,i,t,still?2300:elapsed,still,few,actor,guide);
      if(page==="farewell")spirit(q(".drift"),t/1000,"Happy","Hover",still,few);
      if(page==="farewell"||i===5||i>10){
        spirit(guide,t/1000,i===11?"Concerned":i===12?"Mysterious":"Happy",shown<text.length?"Talk":"Hover",still,few,true);
        const c=q(".talk canvas").getContext("2d");
        c.clearRect(0,0,96,96);c.imageSmoothingEnabled=false;c.drawImage(guide,0,0,96,96);
      }
    }else if(page==="prize"||page==="collection"){
      const c=q("canvas").getContext("2d");
      c.clearRect(0,0,144,52);c.save();
      if(page==="collection"){
        trail(c,role,still?.85:(elapsed%1250)/1250,106,26);
        c.translate(1,2);c.scale(1.5,1.5);
      }
      weapon(c,role,still?0:t);c.restore();
    }
  }
  dialog.onkeydown=e=>{
    e.stopPropagation();
    if(e.repeat&&(e.key===" "||e.key==="Enter"))e.preventDefault();
  };
  dialog.oncancel=e=>{
    e.preventDefault();
    if(page==="film"||page==="finalTitle")rewards();
    else if(page==="prize")action("continue");
    else close();
  };
  dialog.onclick=e=>{
    const key=e.target.closest("[data-end]")?.dataset.end;
    if(key)action(key);
  };
  document.body.append(dialog);dialog.showModal();
  window.addEventListener("conflict",close);
  try{
    if(mode==="gallery")gallery();
    else if(mode==="objectives")objectives();
    else if(mode==="rewards")rewards();
    else {score("finale","transition");line()}
    draw(performance.now());
  }catch(err){close();throw err}
}
