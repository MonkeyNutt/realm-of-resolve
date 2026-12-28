import * as L from "./guild-life.mjs";
import {climateLabel,schedule} from "./villagers.mjs";
import {species} from "./sanctuary/model.mjs";

const escape=s=>String(s).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
const btn=(a,t,d=false)=>`<button data-a="${a}" ${d?"disabled":""}>${escape(t)}</button>`;
const op=(a,t,d=false)=>btn("life "+a,t,d);
const list=(a,fn)=>a.map(fn).join("");
const grid=s=>'<div class="benchGrid">'+s+'</div>';
const picture=i=>`<canvas data-type="resident" data-id="${i}" width="64" height="64"></canvas>`;
const badge=g=>`<div class="guildBadge"><b>${L.rankName(g).split(" ")[0]}</b><div>${L.rankName(g)}<small>${L.state(g).rep} reputation · ${L.state(g).completed} contracts</small></div></div>`;
const track=a=>`<small>${a.description} · ${a.progress}/${a.goal}</small><div class="meter"><i style="background:#71dcb1;width:${Math.min(100,100*a.progress/a.goal)}%"></i></div>`;
export function reception(g,here){
 const s=L.state(g),t=L.trial(g);
 let ui=badge(g)+grid(btn("go contracts","Contract board")+btn("go tracking","Active quests"));
 if(!here)return ui+"<small>Visit the Guild in Ever-Eve to accept contracts or start a trial.</small>";
 if(t)ui+='<article class="benchCard"><b>Next · '+L.ranks[t.rank]+'</b><small>'+L.benefits[t.rank]+'</small>'+
   (s.trial?track(s.trial)+op("trial","Complete promotion",s.trial.progress<s.trial.goal):
   '<small>Reputation '+s.rep+'/'+t.rep+' · Depth '+g.depth+'/'+t.depth+' · Activities '+g.total+'/'+t.total+'</small>'+
   op("trial","Begin trial · "+L.tasks[[8,4,7,0,12,1,13,9,1][s.rank]][2],!t.ready))+'</article>';
 if(s.rank>=2&&!s.pin)ui+=op("pin","Craft enamel pin · 2 Goblin iron",!(g.workshop?.stock[1]>=2));
 return ui+'<details><summary>Rank rewards</summary>'+list(L.ranks,(n,i)=>'<p>'+n+' · '+L.benefits[i]+'</p>')+'</details>';
}
function card(a,here,contact=-1){
 const r=L.reward(a);
 return `<article class="benchCard posting"><div class="bar"><b>${a.name}</b><span aria-label="${a.stars} stars">${"★".repeat(a.stars)}</span></div>
 ${track(a)}
 <small>${r.gold} gold · ${r.rep} reputation · ${L.locals[a.npc][0]}${a.stars===5?" · Skill point":""}${a.id.startsWith("event")?" · Fair decor":a.id.startsWith("permanent")?" · Title & keepsake":""}</small>
 ${a.status==="done"?"<b>Collected</b>":a.status==="active"?(a.progress===a.goal?(here||a.npc===contact?op("turnin "+a.id,"Collect reward"):"<b>Return to the Guild or "+L.locals[a.npc][0]+"</b>"):"<b>In progress</b>"):""}`;
}
export function board(g,tab,here){
 const boards=L.boards(g),b=boards[tab],limit=tab==="daily"||tab==="weekly",n=b.rows.filter(a=>a.status!=="open").length;
 return badge(g)+grid(list(Object.keys(boards),k=>op("tab "+k,({daily:"Daily",weekly:"Weekly",permanent:"Permanent",event:L.festivals[L.weather(g).season]+" fair"})[k],k===tab)))+
   (limit?"<b>"+n+"/3 chosen · "+(b.rerolled?"Reroll used":"1 free reroll")+"</b><small>Collect before "+(tab==="daily"?"3 AM":"Monday at 3 AM")+" in your game time zone. Dungeon objectives count on extraction.</small>":tab==="event"?"<small>Help a resident prepare the fair through conversation. Collect before the season changes.</small>":"<small>These challenges never expire.</small>")+
   (here?"":"<small>Visit the Guild counter to accept a posting.</small>")+
   list(b.rows,a=>card(a,here)+(a.status!=="open"||!here?"":grid(op("accept "+a.id,"Accept",limit&&n>=3)+(limit?op("reroll "+a.id,"Reroll",b.rerolled||n>=3):"")))+"</article>");
}
export function tracker(g,compact=false){
 const s=L.state(g);
 const rows=L.pending(g).map(a=>compact?a.name+" "+a.progress+"/"+a.goal:card(a,false)+"</article>");
 if(s.trial)rows.push("Promotion · "+s.trial.description+" "+s.trial.progress+"/"+s.trial.goal);
 s.people.forEach((p,i)=>{if(p.quest)rows.push(L.locals[i][0]+" · "+p.quest.description+" "+p.quest.progress+"/"+p.quest.goal)});
 if(g.workshop?.accepted&&!g.workshop.paid)rows.push("First Delivery · "+(g.workshop.returned?"Return to Guild":"Extract from Goblin Caves"));
 if(compact)return rows.length?'<small>'+rows.join(" · ")+"</small>":"";
 return badge(g)+(rows.length?rows.join("<br>"):"<small>Accept a contract at the Guild in Ever-Eve.</small>")+btn("go contracts","Browse postings");
}
export function directory(g){
 const s=L.state(g),climate=L.weather(g);
 return '<b>'+climateLabel(g)+'</b><small>Local routine · '+L.phases[climate.actual]+'. Tap Find to walk to that resident. Signs lead into buildings. A or Space interacts.</small>'+
 grid(op("clock","Light · "+(s.clock===-1?"Auto":L.phases[s.clock]))+op("south",s.south?"Southern hemisphere":"Northern hemisphere"))+
 btn("go tracking","Track contracts")+
 list(schedule(g),p=>'<div class="line townPerson">'+picture(p.npc)+'<div class="grow"><b>'+p.name+'</b><br><small>'+p.zone+' · '+L.bonds[L.bond(g,p.npc)]+'</small></div>'+op("find "+p.npc,"Find")+'</div>');
}
export function conversation(g,i){
 const s=L.state(g),person=s.people[i],level=L.bond(g,i),[name,job,line,request,story,gift]=L.locals[i],spoke=person.talk===g.day;
 const equipment=g.worn[5]||g.worn[1],pet=g.sanctuary.equipped;
 let extra="";
 if(pet&&[6,10,4].includes(i))extra="I see you brought your "+species[parseInt(pet)]+".";
 else if(equipment&&[2,8].includes(i))extra="Is that "+escape(equipment.name)+"? Let me see the finish.";
 else if(g.expeditions?.heads?.length&&[7,9,11].includes(i))extra="I saw the new standards on the avenue. Those victories are yours.";
 else if(s.rank>0)extra="We’ve heard about your promotion, "+L.rankName(g)+".";
 const next=L.levels[level+1],stage=person.finished||0;
 let text=`<div class="talkPortrait">${picture(i)}<div><b>${name}</b><p>${job}</p><small>${L.bonds[level]}${next?" · "+person.xp+"/"+next:""}</small></div></div>
 <article class="benchCard">“${spoke&&level>=2?story:line}” <small>${extra}</small></article>`+
 grid(op("talk",spoke?"Greeted today":"Greet · +2",spoke)+op("gift","Gift · 1 "+gift,person.gift===g.day||!g[gift]))+
 op("fair","Help light the "+L.festivals[L.weather(g).season]+" fair · +2",s.fair===g.day)+
 "<small>Complete an activity after greeting for a daily friendship bonus. Friendship never decays.</small>";
 if(stage<2&&level>=(stage?4:1)){
   text+="<h3>"+(stage?"A secret between friends":request)+"</h3>";
   text+=person.quest?track(person.quest)+op("personal","Finish request",person.quest.progress<person.quest.goal):op("personal","Ask about the request");
 }
 if(level>=2)text+="<small>"+(i===3?"Companion nest plans unlocked.":i===4?"Enjoy a 10% supply discount.":"Friendship story unlocked.")+"</small>";
 if(level>=3)text+=op("invite","Visit "+name+"’s home");
 return text+list(L.pending(g).filter(a=>a.npc===i),a=>card(a,false,i)+"</article>");
}
