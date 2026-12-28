import {illustration} from "./guide-art.mjs";
import {pages,chapters,lessons,advice,resetTips} from "./guide-data.mjs";
import {archive,fragments} from "./echoes.mjs";
import {spirit} from "./elowen.mjs";
import {drawSpirit} from "./guardian.mjs";
import {portrait} from "./villagers.mjs";
import {hero,building,icon} from "./art.js";
import {weather,seasons} from "./guild-life.mjs";
import {owned} from "./heirlooms.mjs";

const button=(id,name,extra="")=>`<button data-book="${id}" ${extra}>${name}</button>`;
const canvas=(kind="elowen",size=48)=>`<canvas data-illustration="${kind}" width="${size}" height="${size}" aria-hidden="true"></canvas>`;
const tabs=["Index","Favorites","Recent","Echoes","Tips"];
const icons=[4,1,5,7];
const card=(name,text)=>`<div class="gb-note"><b>${name}</b><p>${text}</p></div>`;
const row=(op,name,detail,art)=>button(op,`${art}<span>${name}<small>${detail}</small></span><b>›</b>`,'class="gb-row"');

export function guide({g,save,topic,opening,ending,quiet,away,adviceOpen=false}){
  const el=document.createElement("dialog");
  el.id="guidebook";el.setAttribute("aria-label","Elowen’s Guide");
  if(quiet)el.className="quiet";
  el.innerHTML=`<section class="binding"><header>${canvas()}<div><small>REALM OF RESOLVE</small><h2>Elowen’s Guide</h2></div>${button("close","Close")}</header>
    <nav>${tabs.map((label,i)=>button("tab "+i,label)).join("")}</nav>
    <div class="gb-page" tabindex="-1"></div></section>`;
  const q=s=>el.querySelector(s),leaf=q(".gb-page");
  let book=g.guide||{},tab=0,category=-1,query="",article="",demo=-1,raf,last=0,emotion="Curious",position=0;
  const entries=()=>{
    const items={};
    for(const [key,[group,name,text,hint,path]] of Object.entries(pages))
      items[key]={name,text,hint,path,group,kind:chapters[group]};
    for(const [key,[name,text,art,id]] of Object.entries(archive(g)))
      items[key]={name,text,art,id,kind:"Echoes of the Realm"};
    return items;
  };
  function persist(){
    g.guide=book;save();
  }
  function close(){
    cancelAnimationFrame(raf);window.removeEventListener("conflict",close);
    el.close();el.remove();
  }
  function put(html){
    leaf.innerHTML=html;
    leaf.scrollTop=0;
    if(!quiet)leaf.animate?.([{opacity:.4,transform:"translateX(5px)"},{opacity:1,transform:"none"}],{duration:160});
    leaf.focus({preventScroll:true});
    for(const [i,node] of [...el.querySelectorAll("nav button")].entries())node.setAttribute("aria-pressed",String(tab===i));
  }
  function artFor(key,entry){
    if(entry.art==="npc")return canvas("npc"+entry.id,64);
    if(entry.art==="lore")return canvas("art-notes");
    if(entry.art)return canvas(entry.art);
    if(key==="trials"||key==="endeavors")return canvas("art-quests");
    if(["eggs","quests","xp","dungeon","combat","gear","cloud","titles","faq"].includes(key))return canvas("art-"+key);
    if(["home","town","guild","craft"].includes(key))return canvas("building"+({home:4,town:0,guild:2,craft:1}[key]));
    if(key==="stats"||key==="start")return canvas("hero");
    return canvas("icon"+icons[entry.group],8);
  }
  function draw(t){
    raf=requestAnimationFrame(draw);
    if(t-last<100)return;
    last=t;
    for(const art of el.querySelectorAll("canvas")){
      const k=art.dataset.illustration,clock=quiet?1200:t;
      if(k.startsWith("art-"))illustration(art,k.slice(4),clock,demo);
      else if(k.startsWith("icon"))icon(art,+k.slice(4));
      else if(k.startsWith("building"))building(art,+k.slice(8));
      else if(k.startsWith("npc"))portrait(art,+k.slice(3),clock);
      else if(k==="hero")hero(art,g,clock);
      else if(k==="knight"||k==="ending"){
        const c=art.getContext("2d");c.clearRect(0,0,48,48);c.save();c.scale(.52,.52);
        drawSpirit(c,46,90,clock,owned(g)?3:1,true);c.restore();
      }else if(k==="shadow"){
        const c=art.getContext("2d");c.fillStyle="#0d1124";c.fillRect(0,0,48,48);
        c.fillStyle="#716993";
        for(let i=0;i<5;i++)c.fillRect(11+i*6,10+i%2*5,4,12);
        c.fillRect(11,21,28,3);c.fillStyle="#c9e5ef";c.fillRect(16,29,4,3);c.fillRect(29,29,4,3);
      }else spirit(art,clock/1000,emotion,"Hover",quiet,quiet);
    }
  }
  function results(){
    const data=entries(),term=query.trim().toLowerCase();
    let keys=tab===1?book.favorites||[]:tab===2?book.recent||[]:Object.keys(data);
    keys=keys.filter(key=>{
      if(!Object.hasOwn(data,key))return false;
      const v=data[key];
      if(tab===3&&!v.art)return false;
      if(tab===0&&!term&&(v.art||category>=0&&v.group!==category))return false;
      return [v.name,v.text,v.kind,v.hint,...(v.path||[])].join(" ").toLowerCase().includes(term);
    });
    q(".gb-results").innerHTML=`<small>${keys.length} ${keys.length===1?"entry":"entries"}</small>`+
      keys.map(key=>row("read "+key,data[key].name,data[key].kind,artFor(key,data[key]))).join("")+
      (!keys.length?`<p>${term?"No matching entries.":tab===1?"Bookmark an entry to keep it here.":tab===2?"Open a guide page to start your reading history.":"Your travels will fill these pages."}</p>`:"");
  }
  function index(){
    article="";demo=-1;emotion="Curious";
    if(tab===4)return tips();
    const recover=tab===3&&owned(g)&&Object.keys(fragments).some(id=>!book.lore?.[id]);
    put(`<div class="gb-heading"><h3>${tab===3?"Echoes of the Realm":tab===0?"Explore the guide":tabs[tab]}</h3>
      ${tab===0?button("advice",away?"Welcome back":"Daily advice"):""}</div>
      <input type="search" aria-label="Search guide" placeholder="Search these pages…" maxlength="80">
      ${tab===0?'<div class="gb-categories">'+chapters.map((name,i)=>button("category "+i,canvas("icon"+icons[i],8)+name,'aria-pressed="'+(i===category)+'"')).join("")+"</div>":""}
      ${recover?button("recover","Review recovered shrine notes"):""}
      <div class="gb-results"></div>`);
    q("input").value=query;results();
    q("input").oninput=e=>{query=e.target.value;results()};
  }
  function read(key,log=true){
    const data=entries();
    if(!Object.hasOwn(data,key))return index();
    const entry=data[key];
    if(!article)position=leaf.scrollTop;
    article=key;demo=-1;
    if(log){
      book.recent=[key,...(book.recent||[]).filter(k=>k!==key)].slice(0,12);persist();
    }
    const marked=book.favorites?.includes(key);
    put(`<div class="gb-heading">${button("back","‹ Pages")}${button("mark",marked?"Bookmarked":"Bookmark",'aria-pressed="'+!!marked+'"')}</div>
      <div class="gb-cover">${artFor(key,entry)}<div><small>${entry.kind}</small><h2>${entry.name}</h2></div></div>
      <p>${entry.text}</p>${entry.hint?card("Elowen",entry.hint):""}
      ${entry.path?button("demo","Show Me","class=gb-primary"):""}
      ${["opening","ending"].includes(entry.art)?button("play","Replay cinematic","class=gb-primary"):""}`);
  }
  function demonstrate(){
    const entry=entries()[article],path=entry.path;
    demo++;
    if(demo===path.length)return read(article,false);
    put(`<div class="gb-heading">${button("cancel","‹ Return to article")}<small>Simulation only</small></div>
      <h2>${entry.name}</h2><p>Practice here without changing your hero. Select the glowing step.</p>
      <div class="gb-demo">${artFor(article,entry)}<div>${path.map((label,i)=>button("demo",i<demo?"✓ "+label:label,i===demo?'class="gb-active"':"disabled")).join("")}</div></div>
      ${card("Step "+(demo+1)+" of "+path.length,notes[article][demo])}`);
    q(".gb-active").focus({preventScroll:true});
  }
  function tips(){
    const ids=Object.keys(lessons).filter(key=>book.seen?.[key]);
    put(`<h3>Contextual tips</h3><p>Elowen waits for a quiet moment in Riverside Valley. Resetting tips leaves story progress and rewards alone.</p>
      ${button("toggle",book.disabled?"Enable tips":"Disable tips")}${button("reset","Reset all tips")}
      <small>Discovered lessons · ${ids.length}</small>
      ${ids.map(id=>button("tip "+id,lessons[id][1]+" ›")).join("")}`);
  }
  function tip(id){
    if(!book.seen?.[id]||!Object.hasOwn(lessons,id))return tips();
    const [topic,name,text]=lessons[id];
    emotion=expression(id);
    put(button("back","‹ Tips")+card(name,text)+button("read "+topic,"Read related page")+button("forget "+id,"Reset this tip"));
  }
  function counsel(){
    const {actual,season,sky}=weather({day:g.day,guildLife:structuredClone(g.guildLife)});
    const sight={
      Clear:"You can see all the way to the castle.",Mist:"Mist is curling over the river.",
      Snow:"Snow is gathering on the bridge.",Thunder:"I can hear thunder beyond the hills.",
      Rain:"Listen to the rain on the water.",Leaves:"The river is carrying fallen leaves.",
      Blossom:"Petals are drifting over the river.",Fireflies:"Look for fireflies by the bank."
    };
    const greeting=seasons[season]+" "+["dawn","daylight","evening","night"][actual]+" in Riverside Valley. "+sight[sky]+" ";
    emotion="Happy";
    put(button("back","‹ Pages")+card(away?"Welcome back":"Today’s advice",away?"Ah, there you are. The stars have moved a little since we last spoke. Shall we continue?":greeting+advice(g))+
      (away?button("remind","Where did I leave off?"):"")+`<small>Use these ideas whenever you like. There’s no deadline.</small>`);
  }
  el.onkeydown=e=>{e.stopPropagation();if(e.repeat&&["Enter"," "].includes(e.key))e.preventDefault()};
  el.oncancel=e=>{e.preventDefault();if(demo>=0)read(article,false);else if(article)index();else close()};
  el.onclick=e=>{
    const command=e.target.closest("[data-book]")?.dataset.book;
    if(!command)return;
    const [action,id]=command.split(" ");
    switch(action){
      case "close":return close();
      case "tab":tab=+id;category=-1;query="";return index();
      case "category":category=category===+id?-1:+id;query="";return index();
      case "back":index();leaf.scrollTop=position;return;
      case "read":return read(id);
      case "demo":return demonstrate();
      case "cancel":return read(article,false);
      case "mark":{
        const list=book.favorites??=[];
        book.favorites=list.includes(article)?list.filter(k=>k!==article):[article,...list];
        persist();return read(article,false);
      }
      case "advice":return counsel();
      case "remind":return put(button("back","‹ Pages")+card("Your journey",g.run?"Your expedition is waiting in Dungeons.":g.awakening?.status==="active"?"Continue your tutorial in Settings.":advice(g)));
      case "toggle":book.disabled=!book.disabled;book.queue=[];persist();return tips();
      case "tip":return tip(id);
      case "forget":delete book.seen[id];book.queue=book.queue?.filter(a=>a.id!==id)||[];persist();return tips();
      case "reset":return put(card("Reset all tips?","Elowen can explain each action the next time it happens.")+button("confirm","Reset tips only")+button("back","Cancel"));
      case "confirm":resetTips(book);persist();return tips();
      case "recover":
        if(owned(g)){book.lore={...book.lore,gate:true,alcove:true,oath:true};persist();index()}
        return;
      case "play":{
        const clip=archive(g)[article]?.[2];
        if(clip==="opening")opening(true);
        if(clip==="ending")ending("replay");
      }
    }
  };
  document.body.append(el);el.showModal();window.addEventListener("conflict",close);
  try{
    if(adviceOpen)counsel();
    else if(topic&&Object.hasOwn(pages,topic))read(topic);
    else index();
    draw(performance.now());
  }catch(err){close();throw err}
}
export function expression(id){
  if(["rare","hatch","divine","level","extract"].includes(id))return "Excited";
  if(id==="defeat")return "Concerned";
  if(id==="wall")return "Mysterious";
  return "Happy";
}

const notes={
 start:["Find the sign in Riverside Valley.","Start a quest for something you want to do.","Keep the goal easy to check."],
 quests:["Open the board’s custom quest editor.","Give the activity a concrete target.","Choose which stat to train.","Keep it just for today.","Saving creates a quest. It does not complete it."],
 xp:["This example stat is almost ready to level.","A real Easy quest starts at 10 XP before bonuses.","Extra XP carries over to the next level."],
 stats:["Open Character from the bottom bar.","Look at the classes you can use.","Compare bonuses before choosing."],
 dungeon:["Select the portal.","Set aside ten energy for entry.","Deal with required enemies first.","Bring your run loot home."],
 combat:["Read the enemy’s intent.","Find defense in the Fight menu.","Guard and restore up to five mana.","Now plan your next attack."],
 gear:["Find equipment in your bag.","Check its slot and level.","Preview the new look.","The previous item returns to your bag."],
 eggs:["Visit the Sanctuary.","Choose an egg in the Vault.","Use an available slot.","Review the timer and priority.","Claim only when the timer ends."],
 town:["Follow the Town sign.","Look for a building’s sign.","Use the action prompt.","Approach the merchant to see the menu."],
 home:["Visit your home.","Choose an item you own.","Select a new spot.","Leave the doorway clear."],
 guild:["Visit the counter in town.","Choose a contract period.","Check what counts.","Accept before doing the task.","Check Guild quests in the Journal."],
 craft:["Find the alchemist.","Check your herb supply.","Review the recipe.","That’s the yield. No herbs were spent."],
 friends:["Open Friends with a cloud hero.","Use the public friend code only.","Check you found the right hero.","In the game, wait for acceptance. No request was sent here."],
 cloud:["Open Settings on the original device.","Store the private key safely. No key is copied here.","Use the existing account option.","Check the hero before choosing between conflicting saves."],
 titles:["Open your Journal.","Review the titles you have earned.","Select a title to display it."],
 faq:["Open the Settings tab.","Choose up to three interests.","These guide suggestions only."]
};
