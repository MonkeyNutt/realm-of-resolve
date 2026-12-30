import {journal,practice,recover} from "./sentinel-record.mjs";
import {trial} from "./sentinel-ui.mjs";
import {roster,guardian,domains,forms} from "./domains.mjs";
import {collection} from "./honors.mjs";
import {playable} from "./might.mjs";
import {start} from "./sentinel.mjs";
import {summary,quote,commit,guardians,ranks} from "./divine.mjs";
import {islands,stops} from "./sanctum-art.mjs";
import {objective} from "./resolve-book.mjs";
import {now} from "./sanctuary/time.mjs";
import {owner,guardianSync,reserveTrial} from "./save.js";
import {callingAudio} from "./audio.js";

function store(g,save,patch){
  const old=Object.fromEntries(Object.keys(patch).map(k=>[k,g[k]]));
  Object.assign(g,patch);
  try{save()}catch(e){Object.assign(g,old);throw e}
}
export function collect(g,save,hint){
  if(owner&&!guardianSync)return;
  try{
    const n=commit(g,now(),null,patch=>store(g,save,patch));
    if(n&&summary(g,now()).total<42){
      hint("\u2726  +"+n+" Divine Favor \u00b7 Milestones honored at the Scales");
      callingAudio("bell");
    }
  }catch{hint("Could not save Favor. Revisit the Sanctum to retry.")}
}
async function prepareArt(stat,rank){
  const ids=[roster[stat][rank].id,...(rank===5?forms[stat]:[])];
  if(!ids.includes("valthor"))ids.push("valthor");
  try{
    await Promise.all(ids.flatMap(id=>["","-portrait"].map(suffix=>{
      const img=new Image();img.src="divine/"+id+suffix+".png";return img.decode();
    })));
  }catch{throw Error("Could not load this Guardian. Reconnect and retry. Your opportunity is safe.")}
}
const art={...roster.flat().map(m=>m.id),7:"thornmaw",13:"raikora",21:"malachar",26:"kronvek",35:"nihlyx",41:"equinox"};
// Undiscovered Guardians are silhouettes of their battle sprites.
function silhouette(parent,id,still){
  const box=document.createElement("div");
  box.className="omen";parent.append(box);
  const figure=document.createElement(art[id]?"img":"canvas");
  if(art[id])figure.src="divine/"+art[id]+".png";
  else{
    figure.width=figure.height=88;
    const c=figure.getContext("2d");
    c.fillStyle="#080920";
    const r=(x,y,w,h)=>c.fillRect(Math.round(x),Math.round(y),w,h);
    const line=(x,y,a,b,w)=>{for(let i=0;i<=45;i++)r(x+(a-x)*i/45,y+(b-y)*i/45,w,w)};
    for(let i=-9;i<=9;i++){
      const w=Math.round(Math.sqrt(82-i*i));r(44-w,24+i,w*2,1);
    }
    for(let i=0;i<47;i++){
      const w=Math.round(8+Math.max(0,9-i)+i*(id===12?.03:.25));
      r(44-w,31+i,w*2,1);
    }
    for(const s of [-1,1]){
      line(44+s*12,34,44+s*20,46,5);
      if(id===6){
        line(44+s*5,20,44+s*20,7,3);
        for(let i=0;i<3;i++)line(44+s*(8+i*5),18-4*i,44+s*(8+i*5),9-4*i,2);
      }else if(id===12){
        for(let i=0;i<35;i++)r(42+i,30+Math.sin(i/6)*6+s*3,4,5);
        line(44+s*17,49,44+s*35,29,2);
      }else if(id===18){
        for(let i=0;i<12;i++)line(44+s*13,36,44+s*(37-i),10+i*4,3);
        line(44+s*6,21,44+s*13,9,4);
      }else if(id===24){
        r(44+s*18-9,33,18,32);line(44+s*18,68,44+s*9,59,3);
      }else if(id===30){
        line(43,22,44+s*14,6,5);line(44+s*14,6,44+s*25,17,3);
        r(42+s*25,16,6,6);r(40+s*30,36,9,13);
      }else if(id===36){
        line(44+s*5,18,44+s*21,63,7);line(44+s*13,29,44+s*31,17,2);
        line(44+s*30,18,44+s*15,57,3);
      }else line(44+s*13,40,44+s*32,10+id%25,4);
    }
  }
  box.append(figure);
  if(!still)figure.animate([{transform:"translateY(3px)"},{transform:"translateY(-4px)"}],{duration:1800,iterations:Infinity,direction:"alternate",easing:"ease-in-out"});
}
export function monument(el,target,still,g,save,leave){
  const dlg=document.createElement("dialog");
  dlg.id="celestial";dlg.className="monument";el.append(dlg);
  const stat=target.id;
  dlg.style.setProperty("--accent",target.color||"#ffd888");
  function add(tag,text,parent=dlg){
    const node=document.createElement(tag);node.textContent=text;parent.append(node);return node;
  }
  function button(text,fn,parent=dlg){
    const b=add("button",text,parent);b.onclick=fn;return b;
  }
  function fold(title){
    const d=add("details","");add("summary",title,d);return d;
  }
  function close(dest){dlg.remove();leave(dest)}
  dlg.oncancel=e=>{e.preventDefault();if(dlg.classList.contains("confirming"))draw();else close()};
  dlg.onkeydown=e=>e.stopPropagation();
  function fight(id,replay=null){
    dlg.remove();
    trial(el,g,patch=>store(g,save,patch),still,id,()=>leave(islands[stat]||stops[7]),replay);
  }
  function restore(slot){
    const d=g.divine,record=d[slot];
    try{
      const battle=recover(record);
      store(g,save,{divine:{...d,[slot]:{...record,battle},revision:d.revision}});
      fight(record.request);
    }catch(e){draw(null,e.message)}
  }
  function rematches(v,ledger){
    const card=add("section","");card.className="returnTrial";
    const icon=add("img","",card);
    icon.src="divine/"+guardian(v).id+"-portrait.png";icon.alt=v.seal;
    add("strong",guardian(v).name,card);
    add("small",v.unassisted?"Mastered \u00b7 Unshaken":"Seal earned \u00b7 Mastery available",card);
    if(ledger.practice){
      const p=ledger.practice;
      button(p.battle?.phase==="victory"?"Rematch result":"Resume rematch",()=>p.log?restore("practice"):fight(p.request),card).className="rematch";
    }else{
      add("small","Free rematch \u00b7 No XP, gold or items",card);
      const label=add("label","Play introduction",card);
      const intro=document.createElement("input");intro.type="checkbox";label.prepend(intro);
      button("Free rematch",()=>{
        try{
          const patch=practice(g,intro.checked,undefined,v.rank,v.stat);
          store(g,save,patch);fight(patch.divine.practice.request);
        }catch(e){draw(null,e.message)}
      },card).className="rematch";
    }
    const clips=add("div","",card);
    button("Introduction",()=>fight(v.request,"intro"),clips).className="replayIntro";
    button("Victory replay",()=>fight(v.request,"victory"),clips).className="replayWin";
  }
  function draw(selection=null,error=""){
    const prev=dlg.querySelector(".divineCollection"),opened=prev?.open,scroll=dlg.scrollTop;
    dlg.replaceChildren();dlg.scrollTop=0;
    dlg.classList.toggle("confirming",!!selection);
    const at=now(),s=summary(g,at),{ledger,eligible,available,favor,wins,total,cost}=s;
    const {active,victories}=ledger;
    const rank=wins[stat],matched=eligible.filter(q=>q.stat===stat);
    add("small",stat==null?"DIVINE SANCTUM":target.stat+" \u00b7 "+rank+" / 6 seals");
    add("h2",stat==null?"Celestial Scales":target.name);
    if(error)add("p",error).role="alert";
    add("b","Blessing  "+(available?"1 / 1":"0 / 1")+"     \u2726     Favor  "+favor).className="purse";
    add("small","Resets "+s.reset+" at 00:00 \u00b7 "+ledger.zone);
    if(ledger.pending)button("View victory",()=>fight(ledger.pending));
    if(active){
      add("p","Reserved \u00b7 "+active.guardian+"\n"+active.accomplishment.name+" \u00b7 "+active.cost+" \u00b7 "+active.period);
      const resume=button("Resume encounter",async()=>{
        if(playable(active)&&(!owner||guardianSync)){
          try{await prepareArt(active.stat,active.rank)}catch(e){return draw(null,e.message)}
          if(!resume.isConnected)return;
          if(active.log&&!active.battle)return restore("active");
          if(!active.battle)return draw(null,"This reservation needs its original checkpoint.");
          return fight(active.request);
        }
        draw();
        const note=add("p","Your encounter is saved. Combat begins in a later phase. No further cost.");
        note.scrollIntoView({block:"nearest"});
        // Preview-only simulation is injected by the loopback server.
      });
      resume.className="resume";
      if((!owner||guardianSync)&&active.log)button("Recover saved turn",()=>restore("active")).className="recover";
    }
    const won=victories.filter(v=>v.stat===(stat??ledger.practice?.stat)&&playable(v)&&v.seal&&v.battle);
    const first=ledger.practice?won.find(v=>v.request===ledger.practice.original):won.at(-1);
    if(!selection&&first&&(ledger.practice||rank===6||won.length===1&&!cost))rematches(first,ledger);
    if(stat==null){
      add("p",total+" / 42 victories \u00b7 "+victories.filter(v=>v.unassisted).length+" unassisted");
      const list=add("section","");list.className="domains";
      for(const p of islands){
        const count=eligible.filter(q=>q.stat===p.id).length;
        button(p.name+"   "+wins[p.id]+"/6"+(count&&wins[p.id]<6?" \u00b7 "+count+" eligible":""),()=>close(p),list);
      }
      const goals=fold("Favor milestones");
      goals.open=true;
      for(const m of s.progress)add("div",m.label+" \u00b7 "+m.count+(m.next?" / "+m.next:" \u00b7 Complete"),goals);
      add("small","One Favor per threshold. Spend at most one per month after your Blessing.",goals);
      collection(dlg,ledger,patch=>{store(g,save,{divine:{...ledger,...patch,revision:ledger.revision+1}});draw()},still);
      if(total===42)list.before(dlg.querySelector(".divineCollection"));
      if(opened){dlg.querySelector(".divineCollection").open=true;requestAnimationFrame(()=>dlg.scrollTop=scroll)}
      if(!owner)add("small","Local hero \u00b7 Back up your progress before changing devices.");
    }else{
      const n=stat*6+rank;
      add("div","\u25c6 ".repeat(rank)+"\u25c7 ".repeat(6-rank)).className="sockets";
      if(rank<6){
        silhouette(dlg,n,still);
        add("strong",guardians[stat][rank]);
        add("small",ranks[rank]+" \u00b7 Encounter "+(rank+1)+" of 6");
      }
      if(selection){
        const q=matched.find(q=>q.id===selection.goal);
        if(!q||cost!==selection.cost)return draw(null,"The offer changed. Choose again.");
        add("p",q.name+"\n"+objective(q));
        add("p","Spend 1 "+cost+" for "+s.period+"? This reserves the goal permanently. No exchange or expiry.");
        const after=cost==="Blessing"&&s.extra&&favor>0&&total<41;
        add("small",after?"After victory, 1 Favor start remains with a different goal.":"No further new starts this month.");
        const confirm=button("Confirm battle",async()=>{
          confirm.disabled=true;
          try{
            if(owner&&!guardianSync)throw Error("Cloud confirmation requires the verified online service.");
            confirm.textContent="Preparing arena...";
            await prepareArt(stat,rank);
            if(!confirm.isConnected||!dlg.open)return;
            const reserved=owner?await reserveTrial(g,selection):commit(g,now(),selection,patch=>{
              if(playable(patch.divine.active))patch.divine.active=journal({...patch.divine.active,battle:start(g,selection.request,rank,stat)});
              store(g,save,patch);
            });
            if(playable(reserved))return fight(reserved.request);
            draw();
          }catch(e){draw(null,e.message)}
        });
        confirm.className="confirm";
        button("Cancel",()=>draw()).focus({preventScroll:true});
        return;
      }
      const blocked=rank===6?"Domain complete. No further cost.":owner&&!guardianSync?"Cloud confirmation requires the verified online service.":active?"Finish the reserved encounter before starting another.":!matched.length?"Complete an on-time "+target.stat+" Endeavor to qualify.":!cost?"No further starts this month.":null;
      if(blocked)add("p",blocked);
      else add("p","Choose an accomplishment \u00b7 1 "+cost);
      for(const q of matched){
        const label=q.name+" \u00b7 "+new Date(q.completed).toLocaleString("en-US",{timeZone:ledger.zone,dateStyle:"short",timeStyle:"short"})+"\n"+objective(q);
        const b=button(label,()=>{
          try{draw(quote(g,now(),stat,q.id))}catch(e){draw(null,e.message)}
        });
        b.disabled=!!blocked;b.className="offering";
      }
      if(won.length){
        if(first?.masteryDate)add("small","Unshaken since "+new Date(first.masteryDate).toLocaleDateString());
        add("small","Divine Ascension \u00b7 Sealed rights: "+won.length+" / 6");
        const rights=fold("Divine Ascension / Update 4");
        add("p","Helmet / Chest / Legs / Boots / Cape / Weapon\nEach seal reserves one future item. All six guarantee the set. No piece has been drawn yet.",rights);
      }
      if(first&&stat!=null){
        const aura=domains[stat].toLowerCase();
        if(rank===6)button((ledger.aura===aura?"Remove ":"Equip ")+aura+" aura",()=>{
          store(g,save,{divine:{...ledger,aura:ledger.aura===aura?null:aura,revision:ledger.revision+1}});draw();
        });
        if(!ledger.practice&&rank!==6&&!(won.length===1&&!cost))rematches(first,ledger);
        if(!ledger.practice)for(const v of won.filter(v=>v!==first)){
          const group=fold(guardian(v).name+" - free rematch");
          rematches(v,ledger);group.append(dlg.lastChild);
        }
      }
      const past=fold("Victories and seals");
      for(const v of victories.filter(v=>v.stat===stat))add("p",v.guardian+(v.unassisted?" \u00b7 Unassisted":"")+"\n"+v.accomplishment.name,past);
      if(!rank)add("p","No victories yet.",past);
      add("small","Earn a seal to unlock free rematches. Equipment remains sealed.",past);
      const inscription=fold("Inscription");
      add("p",target.text,inscription);
      for(const m of s.progress)add("div",m.label+" \u00b7 "+(m.next?m.count+" / "+m.next:"Complete"),inscription);
      button("View Scales",()=>close(stops[7]));
    }
    button("Close",()=>close());
  }
  draw();dlg.showModal();
}
