import * as C from "./chapter.mjs";
import {worlds} from "./dungeon.js";
import {state as workshop} from "./workshop.mjs";
import {weather,periods} from "./guild-life.mjs";
const button=(a,label,d=false)=>'<button data-a="'+a+'" '+(d?"disabled":"")+'>'+label+'</button>';
const act=(a,label,d)=>button("book "+a,label,d);
const list=(a,f)=>a.map(f).join("");
const card=s=>'<article class="benchCard tale">'+s+'</article>';
const art=i=>'<canvas class="vista" data-type="vista" data-id="'+i+'" width="192" height="'+(i===3?112:88)+'"></canvas>';
const face=i=>'<canvas data-type="resident" data-id="'+i+'" width="64" height="64"></canvas>';
const speaker=(i,text)=>'<div class="talkPortrait">'+face(i)+'<div><b>'+C.resident(i)+'</b><p>'+text+'</p></div></div>';
export function links(g){
 const i=C.next(g);
 return (i>=0?act("read "+i,"Chapter I · "+C.scenes[i][0]):"")+button("go chronicle","Chronicle & history")+
 '<div class="benchGrid">'+button("go atlas","World map")+button("go projects","Restore town")+'</div>';
}
const notesByPlace=[
 "Three axles bear the same carpenter’s mark. Fenwick says the wagons left town thirty years apart.",
 "The bell rings under the snow at low tide. Cedric has drawn a river beneath the mountain in blue pencil.",
 "The royal wax holds a tiny print. A sparrow landed here while the seal was still warm."
];
function discovery(name,escape){
 const i=C.sites.findIndex(([place])=>name===place+" survey");
 const lore=i>=0?notesByPlace[i]:({
   "Lantern maker":"Sylva ties a wick with seven knots. One burns for each road, and the last for the way home.",
   "The mill race":"The old mill ledger lists no tolls for bread. Even in the lean years the wheel turned for everyone.",
   "The bellmaker’s tune":"The traveler whistles a melody older than the castle. The smallest bell on the cart sings along."
 })[name];
 return card("<b>"+escape(name)+"</b>"+(lore||""));
}
export function archive(g,escape){
 const s=C.state(g),i=C.next(g);
 return "<h3>Chapter I · The closed kingdom</h3>"+(s.pages.length===7?"<b>Chapter complete</b>":i>=0?act("read "+i,C.scenes[i][0]):"")+
 (s.pages.length>0&&s.pages.length<7&&i<0?"<p>Defeat "+worlds[s.pages.length-1][4]+" to continue.</p>":"")+
 list(s.pages,(p,j)=>card("<b>"+C.scenes[j][0]+"</b><small>"+escape(p.day)+"</small>"+C.scenes[j][3]+
 (C.errand(g,j)?"<small>"+C.errand(g,j)[1]+" · "+(p.done?"Delivered":"Bring "+C.supply(g,j).label+" to "+C.resident(C.errand(g,j)[0]))+"</small>":"")+act("read "+j,"Replay")))+
 "<h3>Trophy case</h3>"+list(worlds,([name,,,,boss],j)=>{
   const e=g.expeditions,stats=e?.plaques?.[j];
   return j<C.cleared(g)?card('<div class="line"><canvas width="48" height="48" class="sprite" data-type="codex" data-id="'+(12*j+11)+'"></canvas><b>'+boss+'</b></div>'+name+' · '+(e?.book?.[12*j+11]?.wins||g.kills?.[3*j+2]||1)+' victories<small>First win · '+escape(stats?.first||"Unrecorded")+' · Best · '+escape(stats?.best||"—")+' turns</small>'):"";
 })+"<h3>Achievement history</h3>"+list([...s.log].reverse(),a=>'<small>'+escape(a.date||"Previously earned")+' · '+escape(a.title)+'</small>')+
 (s.found.length?"<h3>Discoveries</h3>"+list(s.found,f=>discovery(f,escape)):"");
}
export function scene(g,i,page){
 const [name,npc,line,summary,...choices]=C.scenes[i],past=C.state(g).pages[i];
 return '<b>Chapter I · '+(i+1)+' / 7</b><h3>'+name+'</h3>'+
 (i?'<canvas width="48" height="48" class="sprite witness" data-type="codex" data-id="'+(i*12-1)+'"></canvas>':art(4))+
 (!page?speaker(npc,line)+act("continue","Continue")+(past?"":act("skip","Skip scene")):
 card(summary)+(past?button("back","Close replay"):"<small>Choose a person to help · +2 friendship and an optional errand</small>"+list(choices,([who,label],k)=>act("choose "+k,label+" · "+C.resident(who)))));
}
export function errands(g,npc){
 return list(C.state(g).pages,(p,i)=>{
   const e=C.errand(g,i);
   if(!e||npc!=null&&e[0]!==npc)return "";
   const {label,key,amount,reply}=C.supply(g,i);
   if(p.done)return npc!=null?card("<small>"+e[1]+" · Completed</small>"+reply):"";
   return card("<b>"+e[1]+"</b>"+(npc==null?"Bring "+label+" to "+C.resident(e[0]):act("help "+i,"Give "+label+" · +3 friendship · +4 rep",g[key]<amount)));
 });
}
export function atlas(g){
 const point=(x,y,a,label)=>'<button class="mapPoint" style="left:'+x/192*100+'%;top:'+y/112*100+'%" aria-label="'+label+'" data-a="book '+a+'"></button>';
 return '<div class="chart">'+art(3)+list([[42,48],[135,36],[96,18]],([x,y],i)=>C.routeKnown(g,i)?point(x,y,"road "+i,C.sites[i][0]):"")+
 list(worlds,([name],i)=>i<=C.cleared(g)?point(36+i*23,78+i%2*13,"region "+i,name):"")+'</div>'+
 "<small>Tap gold markers for road reports or numbers for dungeons. The castle roads remain closed.</small>"+
 button("go projects","Ever-Eve · town works")+list(C.sites,([name],i)=>C.routeKnown(g,i)?act("road "+i,name):"<small>Uncharted · read "+C.scenes[i*2][0]+"</small>")+
 '<div class="benchGrid">'+list(worlds,([name],i)=>i<=C.cleared(g)?act("region "+i,(i+1)+" · "+name):"")+"</div>";
}
export function road(g,i){
 const [name,npc,text]=C.sites[i];
 return art(i)+"<h3>"+name+"</h3>"+speaker(npc,text)+"<b>Road closed</b>"+
 (C.routeKnown(g,i)?C.state(g).found.includes(name+" survey")?card(notesByPlace[i]):act("survey "+i,"Add field notes"):"<small>Read "+C.scenes[i*2][0]+" to chart this entrance.</small>")+button("go atlas","View map");
}
export function projects(g){
 const s=C.state(g);
 return "<b>"+g.gold+" gold · "+s.built.length+" / 11 restored</b>"+act("festival",C.fairName(g)+" · join the celebration")+
 list(C.works,([name],i)=>{
   const c=C.cost(g,i),stock=workshop(g).stock[c.id]||0;
   return card("<b>"+name+"</b>"+(s.built.includes(i)?"<em>Restored</em>":!c.ready?"<small>"+c.need+"</small>":"<small>"+c.label+" · "+stock+" in stock</small>"+act("fund "+i,"Fund repairs",g.gold<c.gold||stock<c.n)));
 });
}
export function festival(g){
 const s=C.state(g);
 return art(4)+speaker(5,["Hang a blue lantern to guide travelers through the longest night.","Fold a flower for the orchard. Every branch gets a wish.","Float a sun boat under the footbridge.","Tie a ribbon to the last sheaf of grain."][season(g)])+
 act("light","Offer 1 herb · +3 friendship",!g.herbs||s.fairs.includes(periods(g.day).event))+
 (C.encounter(g)?act("visitor","Talk to the wandering bellmaker",s.found.includes("The bellmaker’s tune")):"");
}
const season=g=>weather(g).season;
export function well(g,notes){
 return speaker(7,"A mason carved a riddle into the rim. “Rain falls from the sky, rests in the spring, then runs down to the sea.”")+
 "<b>"+(notes.join(" · ")||"Three stones hum under your fingers.")+"</b>"+list(["Spring","Sea","Sky"],(label,i)=>act("note "+i,label))+
 (C.state(g).found.includes("The mill race")?act("pass","Follow the old watercourse"):"");
}
