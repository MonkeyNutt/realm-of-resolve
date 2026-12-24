import {score,accent} from "./audio.js";
import {weapon} from "./heirlooms.mjs";
import * as Depths from "./depths.mjs";
import * as Combat from "./combat.mjs";
import * as X from "./expedition.mjs";
import * as D from "./dungeon.js";
import * as R from "./rules.js";
import * as L from "./shrine.mjs";
import {drawSpirit,rays,forms} from "./guardian.mjs";
import {spirit} from "./elowen.mjs";

const button=(action,name)=>`<button data-a="${action}">${name}</button>`;
const at=X.index;
function guidance(r){
  const {x,y}=X.xy(r.pos);
  if(r.checkpoint==="restored")return r.pos===r.exit?button("depart","Extract · Leave the shrine"):"The seal is broken. Take the golden stairs north.";
  if(r.checkpoint==="gate")return (matchMedia("(pointer:coarse), (max-width:600px)").matches?"Right stick or tap":"Arrows, WASD or click")+" · Approach the Pale Wisp north.";
  if(!r.opened){
    if(y>13)return "Courtyard clear · Go north, then east to the chest.";
    if(x<11)return "Hidden alcove · Return east for the training chest.";
    return "Armory · Chest east. Search the glint west for a secret.";
  }
  if(r.checkpoint==="armory")return "Open Bag to inspect the blade and heal.";
  if(y>=11)return x===13?"Head north. Red spikes strike on your next step.":"Return to the middle of the hall, then go north.";
  if(y>=7)return "Crumbling Path · Go around spikes or Wait when red.";
  return "Shrine of Light · Approach the statue from below.";
}
function combatLesson(g){
  const r=g.run,e=D.enemy(r);
  const labels={"-1":"Attack","1":"Spark · 3 MP","-5":"Heavy strike","-6":"Defend · +5 MP","-7":"Counter"};
  let hint;
  if(e.kind!==2)hint=e.turn?"Spark uses mana. Lightning hits its weakness.":"Try a basic attack. Watch for the Wisp’s reply.";
  else if(e.phase===1)hint="Aurel, Guardian of the First Light · Break his corrupted shell.";
  else if(!r.guarded)hint='<b class="danger">Heavy strike! Defend now to survive.</b>';
  else hint="Blocked! Only "+r.blocked+" damage. Counter his twin blades.";
  return {hint:hint+"<br>",choices:L.allowed(g).map(id=>button("act "+id,labels[id])).join("")};
}

export function shrine({hero,save,still,low,fx,ending,gallery=false,resume=false}){
  const dialog=document.createElement("dialog");
  dialog.id="shrine";
  dialog.setAttribute("aria-label","The First Light · Training");
  dialog.innerHTML='<div class="room"></div><div class="shrine-note" role="status"></div><div class="scene" hidden></div>';
  const q=s=>dialog.querySelector(s),room=q(".room"),scene=q(".scene");
  const record=!gallery&&hero.awakening?.checkpoint==="firstLight";
  const initial=record&&L.checkpoints.includes(hero.awakening.lightStage)?hero.awakening.lightStage:"gate";
  let last=initial,g=L.trainingHero(hero,initial),stop,anim,timer,busy=false,closed=false,form=0,view="";
  function persist(){
    if(record){
      const lore=(hero.guide??={}).lore??={};
      const found=!lore.gate||g.run.discovered&&!lore.alcove||g.run.checkpoint==="restored"&&!lore.oath;
      lore.gate=true;
      if(g.run.discovered)lore.alcove=true;
      if(g.run.checkpoint==="restored")lore.oath=true;
      if(!found&&last===g.run.checkpoint)return;
      hero.awakening.lightStage=g.run.checkpoint;
      save();last=g.run.checkpoint;
    }
  }
  function clear(){
    stop?.();stop=null;cancelAnimationFrame(anim);
    clearTimeout(timer);q(".shrine-note").textContent="";
  }
  function exit(){
    closed=true;clear();window.removeEventListener("conflict",exit);
    score();dialog.close();dialog.remove();
  }
  function notify(msg){
    clearTimeout(timer);q(".shrine-note").textContent=msg;
    timer=setTimeout(()=>q(".shrine-note").textContent="",2600);
  }
  const lesson={
    walk:d=>L.walk(g,d),paused:()=>!scene.hidden,
    pack:()=>`<h3>Training pack</h3>${g.run.opened?`<div class="practiceItem"><canvas width="32" height="32" aria-label="Practice blade"></canvas><div><b>${g.worn[5].name}</b><br><em>Equipped · Training only</em></div></div>`:"Empty weapon slot"}
      <p>Temporary gear and potions stay in these ruins. Heal between encounters.</p>
      ${g.run.opened&&g.potions?button("drink","Drink potion · Heal 30"):""}
      <button id="close3">Continue</button>`,
    inspect(pack){
      q(".shrine-note").textContent="";
      const blade=pack.querySelector("canvas");
      if(blade)weapon(blade.getContext("2d"),-1);
    },
    status(find){
      const r=g.run;
      const {x,y}=X.xy(r.pos);
      const place=y>=18?"Awakening Gate":y>=14?"Courtyard":y>=11?(x<=10?"Side chamber":"Old Armory"):y>=7?"Crumbling Path":"Shrine of Light";
      find("header b").textContent=place;
      find("aside").textContent="Training · "+r.hp+" HP · "+r.mp+" MP";
      find("#exit3").innerHTML=guidance(r);
      find("#sneak").hidden=true;
    },
    foe(c,e,x,y,t,big){
      drawSpirit(c,x,y,t,e.kind!==2?-1:big?e.phase:0,big);
    },
    arena(c,t){rays(c,t,224,156,false,low)},
    light(c,r,t){
      const healed=r.checkpoint==="restored";
      const pos=X.xy(r.pos);
      c.save();c.translate(pos.x*20-110,pos.y*20-120);
      rays(c,t,240,260,healed,low);c.restore();
      for(const [x,y] of [[10,19],[15,18],[9,16],[16,14],[18,10],[11,9],[15,7],[11,5],[15,5],[10,3],[16,3]]){
        if(!r.seen[at(x,y)])continue;
        const a=x*20+10,b=y*20+12;
        for(let i=-2;i<=2;i++){
          const h=11-Math.abs(i)*3;
          c.fillStyle=i<0?"#cefff7":i===0?"#43fff1":"#159fab";
          c.fillRect(a+i,b-h,1,h+4);
        }
        c.fillStyle="#8affdf";c.fillRect(a-4,b,2,3);c.fillRect(a+4,b-2,2,4);
      }
      if(!healed&&r.seen[L.altar]){
        for(let j=0;j<4;j++)for(let i=0;i<38;i++){
          c.fillStyle=i%5?"#d4c7ded9":"#fff9df";
          c.fillRect(222+j*25+Math.round(4*Math.sin(i/5+j)),95+i,2,2);
        }
      }else if(healed)drawSpirit(c,249,97,t,3);
    }
  };
  function panel(kind,title,text,controls){
    clear();view=kind;scene.hidden=false;
    room.inert=true;
    scene.innerHTML=`<section><h2>${title}</h2><canvas width="112" height="100"></canvas><p>${text}</p><div>${controls}</div></section>`;
    const canvas=q(".scene canvas"),c=canvas.getContext("2d");
    if(kind==="pause"||kind==="error")canvas.hidden=true;
    const sprite=document.createElement("canvas");sprite.width=sprite.height=48;
    function tick(time){
      const t=still?1200:time;
      c.clearRect(0,0,112,100);
      if(kind==="rescue"){

        spirit(sprite,t,"Concerned","Worry",still,low);
        c.imageSmoothingEnabled=false;c.drawImage(sprite,8,2,96,96);
      }else{
        rays(c,t,112,100,form===3,low);
        drawSpirit(c,56,95,t,form,true);
      }
      if(!still)anim=requestAnimationFrame(tick);
    }
    if(!canvas.hidden)tick(performance.now());
    q(".scene button")?.focus({preventScroll:true});
  }
  function studio(){
    panel("gallery",form<0?"Pale Wisp":"Aurel · "+forms[form],"Training portraits",
      ["Pale Wisp",...forms].map((name,i)=>button("form "+(i-1),name)).join("")+button("exit","Close"));
  }
  function render(){
    if(closed)return;
    clear();view="";scene.hidden=true;room.inert=false;
    if(!g.run.fight){
      score("ruins","transition");
      stop=Depths.roam(room,g,{save:persist,render,toast:notify,still,fx,lesson});
      return;
    }
    score(D.enemy(g.run).kind===2?"aurel":"ruins","corruption");
    room.innerHTML=Depths.battle(g,"",combatLesson(g));
    const canvas=q(".arena3 canvas");
    function tick(time){
      Depths.paintBattle(canvas,g,still?1200:time,null,lesson);
      if(!still)anim=requestAnimationFrame(tick);
    }
    tick(performance.now());
  }
  async function attack(id){
    const snapshot=Combat.snapshot(g);
    const turn=L.lessonTurn(g,id);
    if(!turn)return;
    busy=true;cancelAnimationFrame(anim);
    try{
      await Combat.play(q("#duel"),snapshot,turn,(...args)=>Depths.paintBattle(...args,lesson),fx,still,low);
    }finally{busy=false}
    if(closed)return;
    persist();
    if(g.run.rescued){
      accent("elowen");
      panel("rescue","Elowen","Careful! I would rather not spend another thousand years waiting for someone to answer. Defend when you see Heavy strike.",button("return","Try again")+button("exit","Leave training"));
    }else if(g.run.checkpoint==="restored"){
      form=3;
      score("ruins","purify");
      panel("freed","Aurel · Purified","The pale threads fall away. Sunlight reaches the shrine again.",button("return","Find the golden stairs"));
    }else render();
  }
  function pause(){
    if(busy||gallery)return;
    panel("pause","The First Light","Practice only. Your inventory, energy and normal expedition stay untouched.",
      button("return","Resume")+button("restart","Restart floor")+(record?button("skip","Skip tutorial"):"")+button("exit","Exit training"));
  }
  function error(err){
    console.error(err);
    panel("error","Training interrupted","Your normal expedition is safe.",button("retry","Retry checkpoint")+button("restart","Restart floor")+(record?button("skip","Skip tutorial"):"")+button("exit","Exit training"));
  }
  dialog.onkeydown=e=>{if(e.key==="Escape"||!scene.hidden||g.run.fight)e.stopPropagation()};
  dialog.oncancel=e=>{
    e.preventDefault();
    if(gallery||view==="end"||view==="error")exit();
    else if(view==="pause")render();
    else pause();
  };
  dialog.onclick=async e=>{
    const value=e.target.closest("[data-a]")?.dataset.a;
    if(!value||busy)return;
    const [a,n]=value.split(" ");
    try{
      if(a==="exit")return exit();
      if(a==="skip"&&record){
        const prior=hero.awakening;
        hero.awakening={...prior,status:"skipped",checkpoint:"firstSteps"};
        delete hero.awakening.lightStage;
        try{save()}catch(err){hero.awakening=prior;throw err}
        return exit();
      }
      if(a==="form"){form=+n;return studio()}
      if(a==="back")return pause();
      if(a==="return")return render();
      if(a==="restart"||a==="retry"){
        g=L.trainingHero(hero,a==="retry"?last:"gate");persist();return render();
      }
      if(a==="drink"){L.drink(g);persist();render();notify("Healed · Follow the northern path.");return}
      if(a==="act")return await attack(+n);
      if(a==="depart"&&g.run.checkpoint==="restored"&&g.run.pos===g.run.exit){
        if(record){hero.awakening.checkpoint="restoration";save();exit();return ending()}
        form=3;
        panel("end","Training complete","You extracted safely. The training items stay behind.",button("exit","Return to Riverside Valley"));
      }
    }catch(err){error(err)}
  };
  document.body.append(dialog);dialog.showModal();
  window.addEventListener("conflict",exit);
  try{if(gallery)studio();else if(resume)pause();else render()}catch(err){error(err)}
}
