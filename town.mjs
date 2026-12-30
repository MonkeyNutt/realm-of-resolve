import {records,readBook} from "./resolve-book.mjs";
import {monument,collect} from "./monuments.mjs";
import {ground,build,stops,sky as cosmos,living as celestial} from "./sanctum-art.mjs";
import {cross,panel} from "./sanctum.mjs";
import {checkpoint,legend,threshold} from "./calling.mjs";
import {hall,living,speak} from "./archive-art.mjs";
import {libraryMusic} from "./audio.js";
import {inspect,next as nextScene} from "./chapter.mjs";
import {locals,state as life,weather} from "./guild-life.mjs";
import {schedule,drawResident,sky,climateLabel} from "./villagers.mjs";
import {scenery} from "./village.mjs";
import {route,slide} from "./walk.mjs";
import {hero} from "./art.js";
import {drawPet} from "./sanctuary/display.mjs";

const places=["Item Shop","Alchemy","Guild","Sanctuary","My House","Hall of Heroes","Blacksmith","Carpenter"].map((name,id)=>({
  name,id,x:id%2?6:-6,y:[4,4,-4,-4,12,12,-12,-12][id],
  page:["shop","alchemy","guild","petShop","house","hall","forge","wood"][id],
  action:["Trade","Brew","Reception","Companions","Decorate","Records","Forge","Build"][id]
}));
places.push({id:8,archive:true,x:-6,y:21,name:"The Chronicle",action:"Read book"});
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const canvas=()=>Object.assign(document.createElement("canvas"),{width:48,height:48});

export function mount(root,state,g,openPage,still,save,fx) {
  const events=new AbortController(),on=(el,type,fn)=>el.addEventListener(type,fn,{signal:events.signal});
  root.innerHTML='<div id="eve"><canvas aria-label="Ever-Eve walking map"></canvas><header><button id="leave"></button><b></b><button id="guide">Guide</button></header><div id="stick"><i></i></div><button id="act">A</button><div id="hint" role="status"></div></div>';
  const el=root.firstChild,view=el.querySelector("canvas"),ctx=view.getContext("2d"),player=canvas(),pet=canvas();
  const find=s=>el.querySelector(s),stick=find("#stick"),keys=new Set();
  let book,reading=false,opening=null;
  function finishGlass(){
    opening=null;el.classList.remove("opening");
    find("#skipGlass")?.remove();
    checkpoint(g,save,"open");
    scene(room,{x:0,y:3});
    hint("Walk around the book to the Divine Sanctum.");
  }
  function openGlass(){
    reading=false;clear();
    if(still)return finishGlass();
    opening=performance.now();
    el.classList.add("opening");
    const skip=document.createElement("button");
    skip.id="skipGlass";skip.textContent="Skip";skip.onclick=finishGlass;
    el.append(skip);skip.focus();
  }
  let room,p,follower,targets,layer,scale,cx,cy,path=[],goal,axis=[0,0],pointer,frame,last=0,up=false,side=0,lock=false,timer;
  let climate=weather(g),people=schedule(g),updated=0;
  const almanac=document.createElement("button");
  almanac.id="climate";
  almanac.textContent=climateLabel(g);
  el.append(almanac);
  const directory=()=>openPage("directory");
  almanac.onclick=directory;
  function hint(s){
    find("#hint").textContent=s;
    clearTimeout(timer);
    timer=setTimeout(()=>find("#hint").textContent="",3200);
  }
  const movement=new Set(["arrowup","arrowdown","arrowleft","arrowright","w","a","s","d"]);
  const taps=new Map();
  function clear(){
    taps.clear();
    keys.clear();axis=[0,0];pointer=null;path=[];goal=null;
    stick.firstChild.style.transform="";
  }
  function passage(replay=false){
    clear();reading=true;
    cross(el,g,save,still,replay,()=>{
      reading=false;clear();
      if(!replay)scene({sanctum:true,name:"Divine Sanctum"},{x:0,y:4});
    },events.signal);
  }
  function overview(target){
    clear();reading=true;lock=true;
    if(target&&target!==stops[8]){
      collect(g,save,hint);
      return monument(el,target,still,g,save,dest=>{
        reading=false;clear();
        if(dest==="might"){Object.assign(p,{x:-19,y:2});follower={x:-18,y:2};lock=true}
        else if(dest)walk(dest,dest);
      });
    }
    panel(el,target,still,dest=>{
      reading=false;clear();
      if(dest==="replay")passage(true);
      else if(dest)walk(dest,dest);
    });
  }
  function scene(next,pos){
    clear();lock=true;room=state.room=next;p=state.pos={...pos};follower={x:p.x,y:p.y+1};
    book=room?.archive?records(g):null;
    libraryMusic(room?.sanctum?"sanctum":book?.stage);
    layer=room?.sanctum?build():book?hall(book.stage):scenery(places,room,g.workshop,g.expeditions?.heads,g.home,g.chapter?.built,climate.season);
    find("b").textContent=room?.name||"Ever-Eve";
    almanac.hidden=!!room;
    find("#guide").textContent=room?.sanctum?"Map":room?"Guide":nextScene(g)>=0?"People •":"People";
    find("#leave").hidden=!!room;
    find("#leave").textContent=room?"":"Hub";
    find("#hint").textContent="";
    el.querySelectorAll(".sign").forEach(b=>b.remove());
    targets=room?[{x:0,y:-1,name:room.action}]:
      [...places,{x:0,y:-22,name:"Castle Road"},{x:-3,y:-19,name:"Forest Trail"},{x:3,y:-19,name:"Mountain Pass"}];
    if(book)targets=[{x:0,y:0,name:"Read book"},{x:5,y:0,name:"Archivist"}];
    if(book&&g.divineCalling?.stage==="open")targets.push({x:0,y:-2,name:"Divine Sanctum",portal:true});
    if(room?.id===2){
      targets.push({x:-4,y:-1,name:"Board",page:"contracts"},{x:4,y:-1,name:"Train",page:"skills"},
        {x:-4,y:4,name:"Bestiary",page:"bestiary"},{x:4,y:4,name:"Members",page:"lounge"});
    }
    if(room?.suite)targets=[{x:0,y:-1,name:room.action,page:room.page}];
    if(room?.sanctum){targets=stops;collect(g,save,hint)}
    for(const t of targets){
      const b=document.createElement("button");
      b.className=room?"sign":"sign post";b.textContent=!room&&t.id===4?g.home?.name||t.name:t.name;
      if(!room&&t.id===4)b.classList.add('property');
      if(t.portal)b.id="sanctum";
      if(t.archive)b.id="archiveDoor";
      b.onclick=()=>walk(t,t);
      el.append(b);
    }
    if(book&&g.divineCalling){
      const stage=g.divineCalling.stage;
      if(stage==="opening")openGlass();
      if(stage==="invited"||stage==="legend"){
        reading=true;
        speak(el,"",still,()=>{reading=false});
        legend(find("#archivist"),g,save,openGlass);
      }
    }
  }
  function exit(){
    if(room?.sanctum)return scene(places[8],{x:2,y:-1});
    if(room?.suite==="guild")scene(places[2],{x:4,y:3});
    else if(room)scene(null,{x:room.x,y:room.y+1});
    else openPage("hub");
  }
  function use(t){
    clear();
    if(!t)return hint("Tap a sign to walk there");
    if(t.page==="well")return openPage("well");
    if(t.npc!=null){
      state.contact=t.npc;return openPage("conversation");
    }
    if(room){
      if(room.sanctum){
        if(t===stops[9])return exit();
        if(dist(p,t)<1.5){p.x=t.x;p.y=t.y+2}
        return overview(t);
      }
      if(book){
        lock=true;
        if(t.portal){
          return passage();
        }
        reading=true;fx("tap");
        if(t.x)return speak(el,book.line,still,()=>{reading=false;clear()});
        return readBook(el,g,book,still,fx,()=>{reading=false;clear()});
      }
      if(t.page==="lounge"){
        if(life(g).rank<2)return hint("Reach D Adventurer to enter the Map Room.");
        return scene({id:5,suite:"guild",name:"Map Room",page:"council",action:"Atlas"},{x:0,y:3});
      }
      return openPage(t.page||room.page);
    }
    if(t.id==null){state.road=t.x<0?0:t.x>0?1:2;return openPage("road")}
    if(t.id===4){
      state.pos={x:t.x,y:t.y+1};state.room=null;state.roomIndex=0;
      return openPage("residence");
    }
    scene(t,{x:0,y:3});
  }
  const nearest=()=>targets.find(t=>dist(p,t)<(room?.sanctum?2.35:1.45))||(!room&&people.find(t=>dist(p,t)<1.45));
  function open(x,y){
    if(room?.sanctum)return ground(x,y);
    if(book&&targets[2]&&y===-2&&Math.abs(x)<=2)return true;
    if(book)return Math.abs(x)<=6&&y>=-2&&y<=6&&!(y<0&&(Math.abs(x)<=1||x===5));
    if(room)return Math.abs(x)<=6&&y>=-1&&y<=6;
    return Math.abs(x)<=9&&y>=-22&&y<=23&&
      !(Math.abs(x)<=1&&Math.abs(y)<=1)&&
      !places.some(t=>Math.abs(x-t.x)<=3&&y<t.y&&y>=t.y-5);
  }
  function walk(dest,t){
    taps.clear();
    if(room?.sanctum&&t&&t!==stops[9])dest={x:t.x,y:t.y+2};
    const result=route(p,dest,open);
    if(!result)return hint("Path blocked");
    path=[{x:Math.round(p.x),y:Math.round(p.y)},...result];goal=t;
  }
  if(state.library){
    delete state.library;scene(places[8],{x:0,y:3});
  }else if(state.passage){
    delete state.passage;scene(null,{x:0,y:14});hint("The mill race empties behind the gardens.");
  }else if(state.destination!=null){
    const i=state.destination;delete state.destination;
    scene(null,state.room?{x:0,y:3}:state.pos||{x:0,y:3});walk(people[i],people[i]);
  }else if(state.invite!=null){
    const i=state.invite;delete state.invite;
    const t=people[i];
    scene({id:4,suite:"home",x:t.x,y:t.y,name:locals[i][0]+"’s cottage",action:"Talk",page:"conversation",host:i},{x:0,y:3});
  }else if(state.loft){
    delete state.loft;scene({id:2,suite:"guild",name:"Council loft",action:"Ranks",page:"guild"},{x:0,y:3});
  }else scene(state.room||null,state.pos||{x:0,y:3});
  const toDoor=()=>{clear();if(room?.sanctum)return walk(stops[9],stops[9]);walk({x:0,y:6})};
  find("#leave").onclick=()=>{if(!room)exit()};
  find("#guide").onclick=()=>room?.sanctum?overview():room?hint("Walk to the lit doorway below to leave, or tap it. A or Space interacts."):directory();
  function interact(){
    if(!room){
      const result=inspect(g,Math.round(p.x),Math.round(p.y),climate.phase);
      if(result==="well")return openPage("well");
      if(result==="tunnel"){fx("water");return scene(null,{x:0,y:2})}
      if(result){save();fx("quest");return hint(result)}
    }
    use(nearest());
  }
  find("#act").onclick=interact;
  on(view,"pointerdown",e=>{
    if(opening!==null||reading)return;
    const x=(e.clientX/scale+cx)/16,y=(e.clientY/scale+cy)/16;
    if(room&&!room.sanctum&&Math.abs(x)<=1.5&&y>=5.45&&y<=7.6)return toDoor();
    if(book&&targets[2]&&Math.abs(x)<2&&y>=-8&&y< -3.25)return walk(targets[2],targets[2]);
    if(book&&Math.abs(x-5)<1&&y>=-3&&y<0)return walk(targets[1],targets[1]);
    if(book&&Math.abs(x)<1.7&&y>=-3.2&&y<0)return walk(targets[0],targets[0]);
    if(!room&&Math.abs(x)<1.4&&y>=-2&&y<1)return walk({x:0,y:2},{page:"well"});
    const t=(!room&&people.find(a=>Math.abs(a.x-x)<.75&&y<=a.y+.4&&y>a.y-1.7))||targets.find(t=>Math.abs(t.x-x)<(room?2:3)&&y<=t.y+.6&&y>t.y-(room?2:5));
    walk(t||{x:Math.round(x),y:Math.round(y)},t);
  });
  on(window,"blur",clear);
  on(document,"keydown",e=>{
    if(opening!==null){
      if(e.key==="Escape"){e.stopImmediatePropagation();finishGlass()}
      return;
    }
    if(reading)return;
    if(e.key==="Escape"&&room){e.stopImmediatePropagation();toDoor();return}
    if(e.target.tagName==="BUTTON"&&e.key==="Enter")return;
    if([" ","Enter","e"].includes(e.key)){e.preventDefault();if(!e.repeat)interact();return}
    const k=e.key.toLowerCase();
    if(!movement.has(k)||e.altKey||e.ctrlKey||e.metaKey)return;
    e.preventDefault();
    // Keep quick taps visible even when keyup arrives before the next frame.
    if(!e.repeat)taps.set(k,performance.now()+95);
    keys.add(k);
  });
  on(window,"keyup",e=>keys.delete(e.key.toLowerCase()));
  function drag(e){
    if(e.pointerId!==pointer)return;
    const b=stick.getBoundingClientRect(),x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2,d=Math.hypot(x,y);
    axis=d<6?[0,0]:[x/d,y/d];
    stick.firstChild.style.transform="translate("+axis[0]*24+"px,"+axis[1]*24+"px)";
  }
  on(stick,"pointerdown",e=>{pointer=e.pointerId;stick.setPointerCapture(pointer);drag(e)});
  on(stick,"pointermove",drag);
  on(stick,"lostpointercapture",clear);
  on(stick,"pointercancel",clear);
  function tick(time){
    frame=requestAnimationFrame(tick);
    if(opening!==null&&time-opening>=3200)finishGlass();
    if(opening!==null)clear();
    const step=Math.min(.045,(time-last)/1000)*6;last=time;
    for(const [k,end] of taps)if(performance.now()>=end)taps.delete(k);
    const down=k=>keys.has(k)||taps.has(k);
    const key=(k,a)=>Number(down(k)||down("arrow"+a));
    let dx=axis[0]+key("d","right")-key("a","left"),dy=axis[1]+key("s","down")-key("w","up");
    if(reading){dx=dy=0}
    if(dx||dy){path=[];goal=null}
    else if(path.length){dx=path[0].x-p.x;dy=path[0].y-p.y}
    const prevX=p.x,prevY=p.y;
    const d=Math.hypot(dx,dy);
    if(path.length&&d<=step){
      Object.assign(p,path.shift());
      if(!path.length&&goal)return use(goal);
    }else if(d){
      slide(p,dx/d*step,dy/d*step,open);

      const t=nearest();
      if(!t||dist(p,t)>.65)lock=false;
      if(!path.length&&!goal&&!lock&&t&&t.npc==null&&dist(t,p)<.45)return use(t);
    }
    if(room&&!room.sanctum&&Math.abs(p.x)<=1.05&&p.y>=5.85)return exit();
    const mx=p.x-prevX,my=p.y-prevY;
    const moving=Math.hypot(mx,my)>.0001;
    if(moving){
      side=Math.abs(mx)>=Math.abs(my)-.00001?Math.sign(mx):0;
      up=my<0;
    }
    const gap=dist(p,follower);
    if(gap>1.15)slide(follower,(p.x-follower.x)*step/gap,(p.y-follower.y)*step/gap,open);
    if(gap>3)follower={...p};
    const w=innerWidth,h=innerHeight;
    scale=Math.max(w<410&&h>500?2:1,Math.floor(Math.min(w/205,h/260)));
    if(room?.sanctum)scale=Math.max(1,Math.min(w/226,h/275));
    if(book)scale=Math.max(1,Math.min(w/191,h/311));
    const W=Math.ceil(w/scale),H=Math.ceil(h/scale);
    if(view.width!==W||view.height!==H){view.width=W;view.height=H;ctx.imageSmoothingEnabled=false}
    cx=Math.round(p.x*16-W/2);cy=Math.round(p.y*16-H*.54);
    if(book){
      cx=Math.round(Math.max(-161,Math.min(161-W,p.x*10-W/2)));
      if(W>322)cx=-Math.floor(W/2);
      cy=-Math.round(H/2+3);
    }
    ctx.fillStyle="#121324";ctx.fillRect(0,0,W,H);
    if(room?.sanctum)cosmos(ctx,W,H,still?1:time/1000,cx,cy);
    ctx.drawImage(layer,-512-cx,-512-cy);
    const ms=still?1200:time;
    if(book){ctx.save();ctx.translate(-cx,-cy);
      if(targets[2]||opening!==null)threshold(ctx,ms,opening===null?Infinity:time-opening);
      living(ctx,ms,book.stage);
      ctx.restore()}
    if(room?.sanctum){
      ctx.save();ctx.translate(-cx,-cy);
      celestial(ctx,ms/1000,g.divine?.victories);
      for(let j=0;j<8;j++){
        const age=(ms/800+j/8)%1;
        ctx.fillStyle=j%2?"#ffe49c":"#b1afff";
        ctx.fillRect(Math.round(p.x*16+Math.sin(j*5)*7-mx*age*80),Math.round(p.y*16-4+age*10-my*age*80),1,1);
      }
      ctx.restore();
    }else if(room){
      ctx.save();ctx.translate(-cx,96-cy);
      ctx.fillStyle="#26192d";ctx.fillRect(-19,-3,38,14);
      ctx.fillStyle="#b37541";ctx.fillRect(-18,-2,36,11);
      ctx.fillStyle="#ffd576";ctx.fillRect(-16,-1,32,9);
      ctx.fillStyle="#fff5ba";ctx.fillRect(-14,0,28,7);
      ctx.fillStyle="#84402d";
      for(let i=0;i<4;i++){ctx.fillRect(-6+i*2,i+1,4,2);ctx.fillRect(3-i*2,i+1,4,2)}
      ctx.restore();
    }
    const stride=moving&&!still&&!room?.sanctum&&!g.aura?Math.round(4*Math.sin(ms/85)):0;
    hero(player,g,ms,up,side,stride);
    const sprite=(img,q,size,lift=0)=>ctx.drawImage(img,Math.round(q.x*16-cx-size/2),Math.round(q.y*16-cy-size+4-lift),size,size);
    if(time-updated>10000){
      if(updated&& !room && Math.abs(p.x)<3 && Math.abs(p.y)<4)fx("brook");
      updated=time;climate=weather(g);people=schedule(g);almanac.textContent=climateLabel(g);
    }
    if(!room){
      ctx.save();ctx.translate(-cx,-cy);
      for(const resident of people){
        drawResident(ctx,resident,ms);
        const x=resident.x*16,y=resident.y*16;
        if(dist(p,resident)<2.5){
          ctx.textAlign="center";ctx.font="10px body";ctx.fillStyle="#1c132e";ctx.fillRect(x-23,y-40,46,11);
          ctx.fillStyle="#ffde89";ctx.fillText(resident.name,x,y-32);
        }
      }
      ctx.restore();
    }
    if(room?.host!=null||room?.id===2&&!room.suite){
      ctx.save();ctx.translate(-cx,-cy);
      drawResident(ctx,{npc:room.host??1,x:1.6,y:-.2},ms);
      ctx.restore();
    }
    const companion=()=>{if(g.sanctuary.equipped){drawPet(pet,g.sanctuary.equipped,ms,{quiet:true});ctx.save();if(room?.sanctum){ctx.shadowColor="#ffdc91";ctx.shadowBlur=5}sprite(pet,follower,22);ctx.restore()}};
    if(follower.y<=p.y)companion();
    if(g.divine?.aura==="might"){
      const ember=still?0:ms;
      ctx.save();ctx.translate(Math.round(p.x*16-cx),Math.round(p.y*16-cy));
      for(const s of [-1,1]){
        for(let i=0;i<10;i++){
          ctx.fillStyle=i%3?"#ff7829":"#ffdf7a";
          ctx.fillRect(s*(3+i),Math.round(1+Math.sin(i*1.5+s)*1.5),2,1);
        }
      }
      ctx.restore();
      for(let j=0;j<12;j++){
        ctx.fillStyle=j%2?"#ffbd51":"#e54b29";
        ctx.fillRect(Math.round(p.x*16-cx+10*Math.sin(j*7+ember/790)),Math.round(p.y*16-cy-(j*13+ember/82)%25),2,2);
      }
    }
    sprite(player,p,26,room?.sanctum?6+(still?0:2*Math.sin(ms/350)):still?0:g.aura?3+Math.sin(time/350):moving?Math.abs(Math.sin(time/85))*2:0);
    if(follower.y>p.y)companion();
    if(!room)sky(ctx,W,H,cx,cy,ms,still?{...climate,sky:"Clear"}:climate,places);
    el.querySelectorAll(".sign").forEach((b,i)=>{
      const t=targets[i];
      if(room?.sanctum){
        const x=(t.x*16-cx)*scale,y=(t.y*16-cy-(t===stops[8]?57:t===stops[9]?30:77))*scale;
        b.style.left=x+"px";b.style.top=y+"px";
        b.hidden=x<32||x>w-32||y<56||y>h-100;
        return;
      }
      // Anchor outdoor boards by their feet, clear of the doors.
      if(book){
        b.style.left=((t.x?Math.min(t.x*16,W/2-46/scale):0)-cx)*scale+"px";
        const top=((t.portal?-129:t.x?-65:targets[2]?-10:-68)-cy)*scale;
        b.style.top=(t.portal?Math.max(74,top):top)+"px";
        return;
      }
      const x=room?t.x*(scale===1?26:w<370?13:16):t.id==null?t.x*(scale===1?22:16):Math.sign(t.x)*60;
      const y=t.y*16+(room?-31:t.id==null?0:12);
      b.style.left=(x-cx)*scale+"px";
      b.style.top=(y-cy)*scale+"px";
    });
  }
  frame=requestAnimationFrame(tick);
  return ()=>{libraryMusic();events.abort();clearTimeout(timer);cancelAnimationFrame(frame)};
}
