import {restoreForge} from "./sanctum-art.mjs";
import {arena} from "./sentinel-art.mjs";
import {recordTurn} from "./sentinel-record.mjs";
import {domains,virtues,titles,guardian,finishers,arenas,figureId} from "./domains.mjs";
import {choice} from "./patterns.mjs";
import {stage} from "./might.mjs";
import {options,intent} from "./sentinel.mjs";
import {now} from "./sanctuary/time.mjs";
import {prefs,libraryMusic,sentinelSound} from "./audio.js";

export function trial(el,g,save,still,request,leave,replay=null){
  const dlg=document.createElement("dialog");
  dlg.id="sentinel";
  dlg.setAttribute("aria-label","Valthor \u00b7 Trial of Strength");
  dlg.innerHTML='<div class="field"><canvas></canvas><div class="foe"></div><div class="banner"></div><div class="vitals"></div></div><section aria-live="polite"></section><div class="tools"></div>';
  el.append(dlg);
  const find=s=>dlg.querySelector(s),panel=find("section"),tools=find(".tools");
  const practice=g.divine.practice?.request===request;
  const slot=practice?"practice":"active";
  const receipt=()=>g.divine[slot]?.request===request?g.divine[slot]:g.divine.victories.find(v=>v.request===request);
  if(practice||replay)dlg.dataset.kind=practice?"Free rematch":"Replay";
  let b=replay==="intro"?{...receipt().battle,phase:"intro",assisted:false,scars:0,boss:receipt().battle.max,turn:0}:receipt().battle,shown=b,mode="",event={},timer,frame,started=0,length=0,closed=false,paused=false;
  const {stat,rank}=receipt(),domain=domains[stat],virtue=virtues[stat],m=guardian(receipt()),{seal}=m,portraitURL="divine/"+m.id+"-portrait.png";
  const paint=arena(find("canvas"),rank,stat);
  dlg.setAttribute("aria-label",m.name+" / Trial of "+virtue);
  dlg.style.setProperty("--might",m.color);
  let speed=prefs.divineSpeed||1,quiet=still||prefs.still||prefs.low;
  dlg.classList.toggle("quiet",quiet);
  function node(parent,tag,text,cls=""){
    const n=document.createElement(tag);n.className=cls;n.textContent=text;parent.append(n);return n;
  }
  function button(parent,text,fn,cls=""){
    const n=node(parent,"button",text,cls);n.onclick=fn;return n;
  }
  function stop(){
    closed=true;clearTimeout(timer);cancelAnimationFrame(frame);dlg.remove();
    libraryMusic("sanctum");leave();
  }
  function persist(action){
    if(replay)return false;
    try{
      const result=recordTurn(g,slot,request,b,action,now());
      save(result.patch);b=result.b;event=result.event||{};return true;
    }
    catch{
      clearTimeout(timer);panel.replaceChildren();
      node(panel,"p","Save unavailable. Your previous checkpoint is intact.");
      button(panel,"Return to monument",stop);
      return false;
    }
  }
  function hud(state){
    function bar(parent,name,value,max,color){
      const row=node(parent,"div",name+"  "+value+" / "+max,"meter");
      row.style.setProperty("--fill",100*value/max+"%");row.style.setProperty("--tone",color);
    }
    const top=find(".foe"),low=find(".vitals");top.replaceChildren();low.replaceChildren();
    if(state.twins&&!state.assisted){
      const split=rank===5?3:2;
      bar(top,rank===5?"Light":"Sol",state.twins[0],Math.ceil(state.max/split),"#bd6340");
      bar(top,rank===5?"Dark":"Nox",state.twins[1],Math.ceil(state.max/split),"#7045ae");
    }else bar(top,m.name,state.boss,state.max,"#bd4d40");
    for(let j=1;j<m.phases;j++){const tick=node(top.firstChild,"i","");tick.style.left=100*j/m.phases+"%"}
    bar(low,"HP",state.hp,state.p.hp,"#308464");bar(low,"MP",state.mp,state.p.mp,"#3568ac");
    bar(low,"Resolve",state.resolve,100,"#966017");
  }
  function scene(name,duration=0){
    clearTimeout(timer);panel.replaceChildren();panel.scrollTop=0;
    find(".banner").textContent="";mode=dlg.dataset.mode=name;
    if(!["player","delay","enemy"].includes(name))shown=b;
    started=performance.now();length=duration/speed;
  }
  function later(fn){timer=setTimeout(fn,length)}
  function skip(fn){button(panel,"Skip",()=>{clearTimeout(timer);fn()},"skip")}
  function title(text){node(panel,"h2",text)}
  function cue(text){find(".banner").textContent=text}
  function lines(script,done,kind){
    scene(kind);
    const portrait=node(panel,"img","","face");
    portrait.src=rank===5?"divine/"+figureId(b)+"-portrait.png":portraitURL;portrait.alt=m.name;
    const text=node(panel,"p","");
    let i=0;
    const next=button(panel,"Continue",()=>{if(++i===script.length)done();else speak()});
    function speak(){
      text.textContent=script[i];next.textContent=i===script.length-1?"Continue":"Next";
      if(!prefs.muteText)sentinelSound("voice");
    }
    speak();skip(done);
  }
  function intro(){
    scene("intro",quiet?2400:m.intro);libraryMusic("sentinel-silence");
    title(m.name.toUpperCase());node(panel,"p","The "+m.title+" / "+m.rank+" of "+domain+"\nTrial "+(rank+1)+" of "+virtue);
    if(stat)node(panel,"small",arenas[stat]+" / "+m.entrance);
    sentinelSound("entry",rank+6*stat);
    const speak=()=>{
      if(rank||stat)return lines([m.greeting,stat?receipt().accomplishment.name+". Your resolve brought you here.":"Show me what you carry into this arena."],begin,"speech");
      const q=receipt().accomplishment;
      const script=["Strength begins the moment you refuse to surrender."];
      if(q.stat===0&&q.target===16&&q.unit==="sessions"&&q.kind===1)
        script.push("Sixteen times you returned to the forge of your own making. Each time, you chose effort over comfort.");
      script.push("Your strength was earned long before you stood before me.","Now, show me your resolve.");
      lines(script,begin,"speech");
    };
    skip(begin);later(speak);
  }
  function begin(){
    if(replay)return stop();
    if(persist("begin"))commands();
  }
  function commands(tab="Main"){
    scene("turn");hud(b);
    libraryMusic(stat&&!b.assisted?"sentinel-domain-"+stat:b.assisted?"sentinel-rise":b.hp<b.p.hp*.3?"sentinel-low":b.turn%3===2?"sentinel-charge":"sentinel");
    const choices=options(b);
    const warning=intent(b);
    node(panel,"strong","Your turn "+(b.turn+1)+" \u00b7 "+warning+(b.burn?" \u00b7 Burn "+b.burn:""),"intent");
    if(stat&&!b.assisted)node(panel,"small",choice(b)+(m.phases>1?" / "+(stage(b)+1)+" of "+m.phases:""));
    if(!stat&&rank&&!b.assisted)node(panel,"small",["","Stone plates "+b.plates+" / 4",Math.floor(b.turn/3)%2?"Ground stance - physical strikes":"Sky stance - magic strikes",b.chains?"Attack to break chains: "+b.chains:"Chains can bind your skills","Heat "+b.heat+"/4 - Brace to vent","Gravity increases at each fracture"][rank]+" / Phase "+(stage(b)+1)+" of "+m.phases);
    if(!stat&&!rank&&!b.turn&&tab==="Main")node(panel,"small","Brace against charged attacks. What you earned cannot be taken away.");
    if(tab==="Divine")node(panel,"small","Spend Resolve to strike, defend, recover or counter a hit.");
    if(b.assisted)cue("Empowered \u00b7 "+(b.empowered+1)+" / 3");
    const grid=node(panel,"div","","moves");
    for(const action of choices){
      const [id,name,cost,locked,tip]=action;
      const group=["attack","brace","shade","safe","reroll","decree"].includes(id)?"Main":/^s\d/.test(id)?"Skills":"Divine";
      if(!b.assisted&&group!==tab)continue;
      const btn=button(grid,name,()=>move(id));btn.dataset.move=id;
      node(btn,"small",cost);
      btn.disabled=!!locked;
      if(tip){btn.title=tip;btn.setAttribute("aria-label",name+" \u00b7 "+cost+" \u00b7 "+tip)}
    }
    if(!b.assisted){
      if(tab==="Main"){
        button(grid,"Skills",()=>commands("Skills"));
        const divine=button(grid,"Divine",()=>commands("Divine"));
        if(choices.some(o=>o[5]&&!o[3]))divine.className="lit";
      }else button(grid,"Back",()=>commands());
    }
  }
  function move(id){
    if(mode!=="turn"||paused)return;
    const old=b;
    if(!persist(id))return;
    const e=event;
    scene("player",quiet?460:id==="titan"?3400:options(old).find(o=>o[0]===id)[5]?1350:720);
    title(id==="titan"?finishers[stat]:e.label);
    sentinelSound(id==="titan"?"titan":e.hit?"hit":"ward");
    const detail=[e.note,e.hit?(e.critical?"Critical ":"")+"\u2212"+e.hit+" HP":"",e.heal?"+"+e.heal+" HP":"",id==="clean"?"Burn cleared":"",id==="brace"?"+5 MP":"",id==="counter"?"Counter ready":""].filter(Boolean).join(" \u00b7 ");
    node(panel,"p",detail||"Defense raised");
    later(()=>{
      hud({...old,boss:old.boss-e.hit,hp:old.hp+e.heal,mp:b.mp});
      scene("delay",540);title(detail||"Guarded");
      later(()=>{
        if(!b.boss&&!e.reflected)return victory();
        shown={...old,boss:old.boss-e.hit};
        scene("enemy",quiet?650:m.specials.includes(e.attack)?(rank===5?5100:3100):e.attack.startsWith("Heaven")?2150:e.attack==="Charging"?1450:930);
        title(m.name+" \u00b7 "+e.attack);
        const feedback=e.dodged?"Dodged":e.reflected?"Reflected \u00b7 "+e.reflected+" damage":e.hurt?
          (e.blocked?"Blocked \u00b7 ":"")+"\u2212"+e.hurt+" HP":b.assisted?"Immune":"Brace next turn";
        node(panel,"p",feedback+(e.burn?" \u00b7 Burn \u2212"+e.burn:""));
        sentinelSound(e.attack==="Charging"?"ward":m.specials.includes(e.attack)||e.attack.startsWith("Heaven")?"titan":"hit",rank+6*stat);
        later(()=>{
          hud(b);
          if(!b.boss)return victory();
          if(b.phase==="rise")return rise();
          if(e.transition)return transform(e.transition);
          commands();
        });
      });
    });
  }
  function transform(index){
    scene("transform",quiet?850:2600);sentinelSound("titan");
    shown=b;title(m.specials[index]);
    if(rank===5){
      const img=node(panel,"img","","medal");
      img.src="divine/"+figureId(b)+"-portrait.png";img.alt=m.name;
    }
    node(panel,"p",m.name+" / Phase "+(index+1)+" of "+m.phases);
    later(()=>commands());skip(()=>commands());
  }
  function rise(){
    scene("rise",quiet?1400:3800);libraryMusic("sentinel-silence");hud(b);
    title("Divine Intervention");node(panel,"p",receipt().accomplishment.name);
    const speak=()=>lines(["You misunderstand, mortal. This trial was never meant to determine whether you were worthy.","You proved that long before you arrived.","Rise. Your resolve has already spoken."],begin,"rise");
    later(speak);skip(begin);
  }
  function victory(){
    scene("victory",quiet?650:2200);hud(b);libraryMusic("sentinel-silence");sentinelSound("ward");
    title(practice?"Rematch complete":"Trial complete");
    if(practice){
      later(()=>lines(receipt().newMastery?["You stood unshaken beneath the weight of heaven. I will remember it."]:["Your seal endures. Return to "+domain+" whenever you wish."],reward,"victory"));
      skip(reward);return;
    }
    if(rank||stat){later(()=>lines([b.assisted?m.rise:m.win],ceremony,"victory"));skip(ceremony);return}
    later(()=>lines(b.assisted?["You rose when all that remained was the will to continue.","There is no lesser form of victory. Take my seal."]:
      ["Unshaken. Even before the weight of heaven itself.","Take my seal, mortal. You have earned it twice over."],ceremony,"victory"));
    skip(ceremony);
  }
  function ceremony(){
    scene("seal",quiet?1300:3500);sentinelSound("seal",rank+6*stat);
    const img=node(panel,"img","","medal");img.src=portraitURL;img.alt=seal;
    const next=rank===5&&!replay?awaken:reward;
    title(seal);later(next);skip(next);
  }
  function awaken(){
    scene("awakening",quiet?2100:4900);
    const crest=node(panel,"canvas","","medal");crest.width=crest.height=112;
    title(stat?domain+" awakens":"The forge awakens");
    node(panel,"p","Six seals of "+domain+"\n"+titles[stat]+" / Aura unlocked");
    sentinelSound("seal",rank+6*stat);later(reward);skip(reward);
  }
  function reward(){
    scene("reward");
    const v=receipt();
    const img=node(panel,"img","","medal");img.src=portraitURL;img.alt=seal;
    if(replay||practice){
      title(replay?seal:v.newMastery?"Mastery earned":"Rematch complete");
      node(panel,"strong",v.newMastery?"Unshaken":receipt().guardian);
      if(v.newMastery)sentinelSound("seal",rank+6*stat);
      node(panel,"p",replay?"Victory replay":"Your original seal remains. No additional XP, gold or equipment.");
      button(panel,"Return to "+domain,()=>{
        if(practice&&g.divine.practice?.request===request){
          try{save({divine:{...g.divine,practice:null,revision:g.divine.revision+1}})}
          catch{return node(panel,"p","Could not save. Try again.")}
        }
        stop();
      });
      return;
    }
    title(seal);node(panel,"p",m.name+" / "+m.rank+" of "+domain+"\n"+v.accomplishment.name);
    node(panel,"strong","+"+m.xp+" Adventurer XP / +"+m.gold+" gold");
    node(panel,"p",domain+" "+(rank+1)+" / 6 - "+(rank===5?titles[stat]+" & aura":"Seal earned")+(v.unassisted?"\nMastery earned":"")+"\nDivine Ascension / 1 sealed entitlement");
    button(panel,"Return to "+domain,()=>{
      if(g.divine.pending===request){
        try{save({divine:{...g.divine,pending:null,revision:g.divine.revision+1}})}
        catch{return node(panel,"p","Could not save. Try again.")}
      }
      stop();
    });
  }
  function resume(){
    paused=false;
    if(replay&&b.phase==="intro")event={};
    if(b.phase==="intro")intro();
    else if(b.phase==="rise")rise();
    else if(b.phase==="victory")victory();
    else commands();
  }
  function pause(){
    if(paused)return resume();
    paused=true;scene("pause");libraryMusic("sentinel-silence");
    title(replay?"Replay paused":"Trial paused");node(panel,"p",replay?"Playback does not change progress.":"Your last turn is saved. Return through the Scales or a monument.");
    button(panel,"Continue",resume);button(panel,replay?"End replay":"Leave trial",stop);
  }
  button(tools,"Pause",pause);
  const rate=button(tools,speed+"\u00d7",()=>{
    speed=speed===1?1.5:speed===1.5?2:1;
    rate.textContent=speed+"\u00d7";prefs.divineSpeed=speed;localStorage.setItem("sound",JSON.stringify(prefs));
  });
  dlg.onkeydown=e=>e.stopPropagation();
  dlg.oncancel=e=>{e.preventDefault();pause()};
  dlg.showModal();resume();
  let last=0;
  function tick(time){
    if(!dlg.isConnected||closed){clearTimeout(timer);return}
    frame=requestAnimationFrame(tick);
    if(time-last<(quiet?90:32))return;
    last=time;
    if(mode==="awakening")restoreForge(panel.querySelector("canvas"),quiet?2:(time-started)/1000,stat);
    paint(shown,time,mode,length?Math.min(1,(time-started)/length):0,event,quiet);
  }
  frame=requestAnimationFrame(tick);
}
