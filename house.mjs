import {cabinet,adjust} from "./provisions.mjs";
import * as H from "./residence.mjs";
import {painter,px,py} from "./interior.mjs";
import {route,slide} from "./walk.mjs";
import {species,tiers} from "./sanctuary/model.mjs";
import {state} from "./workshop.mjs";
const esc=s=>String(s).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll('"',"&quot;");
const btn=(op,text,disabled=false)=>`<button data-home="${esc(op)}" ${disabled?"disabled":""}>${esc(text)}</button>`;
const list=(a,fn)=>a.map(fn).join("");
const petName=k=>species[parseInt(k)]+" · "+tiers[k.split("/")[1]];

export function enter(root,g,session,{save,go,leave,toast,still,network,decorated}){
 const own=H.home(g),s=state(g),scope=new AbortController();
 const on=(el,k,f)=>el.addEventListener(k,f,{signal:scope.signal});
 let h=own,guest=false,room=session.roomIndex||0,frame,editing=null,path=[],keys=new Set(),axis=[0,0],last=0;
 let p,pets=[],panel="",filter="",category="All",fav=false,friend="",check=0,pending=false;
 root.innerHTML=`<section id="estate"><header><b></b>${btn("rooms","Rooms")}</header>
 <small id="subtitle"></small><div class="floor4"><canvas width="264" height="236" aria-label="Walkable residence"></canvas></div>
 <footer><div id="pad4"><i></i></div><div id="actions4"></div></footer><div id="drawer" hidden></div></section>`;
 const q=k=>root.querySelector(k),el=q("#estate"),view=q("canvas"),draw=painter(view),drawer=q("#drawer"),pad=q("#pad4");
 const pieces=()=>h.pieces.filter(a=>a.room===room);
 const blocked=(x,y)=>pieces().find(a=>a.x===x&&a.y===y);
 const open=(x,y)=>H.inside(x,y)&&!blocked(x,y);
 function stop(){path=[];axis=[0,0];keys.clear();pad.firstChild.style.transform=""}
 function header(){
   q("b").textContent=h.name;
   q("#subtitle").textContent=guest?"Visiting · "+H.rooms[room]:H.tiers[s.tier]+" · "+H.rooms[room];
   q("#actions4").innerHTML=editing?btn("cancel","Cancel move"):
     btn("use","Interact")+btn("social","Guestbook")+(guest?btn("return","Go home"):btn("chest","Storage")+btn("settings","House"));
 }
 function close(){drawer.hidden=true;drawer.innerHTML="";panel="";stop();header()}
 function show(title,html){
   stop();panel=title;drawer.hidden=false;
   drawer.innerHTML='<header><b>'+esc(title)+'</b>'+btn("close","Done")+'</header><div class="content4">'+html+'</div>';
 }
 function reset(id){
   room=id;if(!guest)session.roomIndex=id;
   editing=null;close();
   p={x:5,y:6,side:0,up:true};pets=[];
   const ids=[...h.pets];
   if(guest&&g.sanctuary.equipped)ids.push(g.sanctuary.equipped);
   for(const [i,k] of ids.entries()){
     const cells=[];
     for(let y=1;y<7;y++)for(let x=1;x<10;x++)if(open(x,y)&&x!==5)cells.push({x,y});
     const cell=cells[(i*11+4)%cells.length];
     if(cell)pets.push({...cell,id:k,next:0,play:0,follow:guest&&i===ids.length-1&&k===g.sanctuary.equipped});
   }
 }
 function saveHome(){
   if(guest)return;
   save();header();
   if(network&&own.shared)share(true,"update").catch(()=>toast("Saved locally. Visit sharing unavailable."));
 }
 async function share(enabled,op="share"){
   if(!network)return;
   await network(op,{enabled,home:enabled?H.snapshot(own):null});
 }
 function settings(){
   show("House",`<label>Property name <input id="homeName" maxlength="24" value="${esc(own.name)}"></label>`+
     btn("rename","Change sign")+btn("pets","Companions · "+own.pets.length+"/3")+btn("effects",own.quiet?"Enable effects":"Reduce effects")+
     btn("store","Furniture shop · "+g.gold+" gold")+btn("upgrade","Carpenter · upgrades")+btn("legacy","Legacy decorations")+
     '<h3>Finishes</h3><small>Tap to cycle each finish.</small><div class="benchGrid">'+list(H.finishes,(v,i)=>btn("finish:"+i,v+" · "+H.themes[h.style[i]]))+'</div>');
 }
 function chest(){
   show("Storage chest",'<input id="find4" placeholder="Search furnishings" aria-label="Search furnishings" value="'+esc(filter)+'">'+
     '<select id="groups4" aria-label="Category">'+list([...new Set(["All",...Object.values(H.items).map(a=>a[1])])],v=>'<option '+(v===category?"selected":"")+'>'+v+'</option>')+'</select>'+
     btn("fav",fav?"Show all":"Favorites only")+btn("arrange","Arrange trophies in hall",h.unlocked<=8)+
     '<div id="results4"></div>');
   q("#find4").oninput=e=>{filter=e.target.value;results()};
   q("#groups4").onchange=e=>{category=e.target.value;results()};
   results();
 }
 function results(){
   q("#results4").innerHTML=list(h.pieces,(a,i)=>{
     if(fav&&!h.favorites.includes(i)||category!=="All"&&H.items[a.kind][1]!==category||!H.title(a).toLowerCase().includes(filter.toLowerCase()))return "";
     return '<div class="benchRow">'+btn("piece:"+i,H.title(a)+" · "+(H.rooms[a.room]||"Stored"))+btn("star:"+i,h.favorites.includes(i)?"Unfavorite":"Favorite")+'</div>';
   })||"No matching items.";
 }
 function inspect(a){
   const i=h.pieces.indexOf(a),kind=a.kind;
   const info=kind==="head"&&!guest?H.plaque(g,a.world):kind==="medal"?"Awarded for real-life consistency":kind==="crystal"?"Dungeon discovery":H.items[kind][1];
   let text="<small>"+esc(info)+"</small>";
   if(a.gear)text+="<b>"+esc(a.gear.name)+" · "+tiers[a.gear.tier]+"</b>";
   if(!guest){
     if(kind==="chest")text+=btn("chest","Open storage");
     if(H.items[kind][2])text+=btn("shortcut:"+H.items[kind][2],"Use "+H.items[kind][0]);
     text+=btn("move:"+i,a.room<0?"Place here":"Move to this room");
     if(a.room>=0)text+=btn("turn:"+i,"Rotate · "+a.turn*90+"°")+btn("put:"+i,"Store");
     if(a.gear)text+=btn("clear:"+i,"Remove equipment");
     else if(a.room>=0&&H.items[kind][1]==="Displays"){
       text+="<h3>From your bag</h3>"+(list(g.gear,(it,j)=>!it.displayed&&H.fits(kind,it.slot)?btn("mount:"+i+":"+j,it.name+" · "+tiers[it.tier]):"")||"No matching equipment in your bag.");
     }
   }
   if(kind==="cabinet"&&!guest)return openCabinet(a);
   show(H.title(a),text);
 }
 function openCabinet(a){
   const id=h.pieces.indexOf(a);
   show("Potion cabinet",cabinet(g,(n,label,off)=>btn("bottle:"+n,label,off))+
     btn("move:"+id,a.room<0?"Place here":"Move cabinet")+
     (a.room<0?"":btn("turn:"+id,"Rotate")+btn("put:"+id,"Store")));
 }
 function interact(a){
   if(a?.kind)return inspect(a);
   if(a?.id){a.play=performance.now()+1500;toast(petName(a.id));return}
   toast("Tap furniture or a companion to inspect it.");
 }
 function toDoor(){
   stop();
   path=route(p,{x:5,y:7},open)||[];
 }
 function walk(x,y){
   if(!H.inside(x,y))return;
   if(editing){
     if(Math.round(p.x)===x&&Math.round(p.y)===y||!H.place(h,editing,room,x,y))return toast("Choose a free square with a clear route to the door.");
     editing=null;decorated?.();saveHome();reset(room);return;
   }
   const target=blocked(x,y)||pets.find(a=>Math.round(a.x)===x&&Math.round(a.y)===y);
   if(target)return interact(target);
   path=route(p,{x,y},open)||[];
 }
 function guestbook(data={}){
   const buttons=guest?list(H.messages,(msg,i)=>btn("note:"+i,msg,data.used?.includes(i)||i>=2&&data.used?.some(n=>n>=2))):
     btn("share",own.shared?"Friends only · make private":"Private · share with friends")+
     list(data.friends||[],f=>btn("visit:"+f.code,"Visit "+f.name,!f.shared));
   const notes=list(data.entries||[],v=>"<p>"+esc(v.name)+" · "+esc(H.messages[v.type])+"<br><small>"+esc(v.day)+"</small></p>");
   show("Guestbook",network?buttons+(notes||"<small>No visitors yet.</small>"):"<small>Private home. Online visits are disabled in this build.</small>");
 }
 async function social(){
   if(!network)return guestbook();
   guestbook(await network("book",{friend}));
 }
 async function visit(code){
   const data=await network("visit",{friend:code});
   if(scope.signal.aborted)return;
   friend=code;h=H.snapshot(data.home);guest=true;reset(0);
 }
 function backHome(){guest=false;friend="";h=own;reset(session.roomIndex||0)}
 async function action(value){
   const [op,v,k]=value.split(":"),i=Number(v),a=h.pieces[i];

   if(op==="close")return close();
   if(op==="rooms")return show("Rooms",'<div class="benchGrid">'+list(H.rooms,(name,n)=>btn("room:"+n,n<h.unlocked?name:"Tier "+H.limits.findIndex(l=>l>n)+" · Locked",n>=h.unlocked))+"</div>");
   if(op==="room"&&i<h.unlocked)return reset(i);
   if(op==="return"){editing=null;close();return toDoor()}
   if(op==="social")return social();
   if(op==="use")return interact([...pieces(),...pets].filter(a=>Math.hypot(p.x-a.x,p.y-a.y)<1.65)[0]);
   if(guest){
     if(op==="note"){await network("note",{friend,type:i});toast("Guestbook updated");await social()}
     return;
   }
   if(op==="share"){
     const next=!own.shared;
     await share(next);own.shared=next;save();return social();
   }
   if(op==="visit")return visit(v);
   if(op==="shortcut")return go(v);
   if(op==="upgrade")return go("wood");
   if(op==="legacy")return go("house");
   if(op==="settings")return settings();
   if(op==="bottle"){
     if(adjust(g,i))save();
     return openCabinet(h.pieces.find(p=>p.kind==="cabinet"));
   }
   if(op==="chest")return chest();
   if(op==="piece")return inspect(a);
   if(op==="cancel"){editing=null;close();return}
   if(op==="move"){editing=a;close();toast("Tap an empty square");return}
   if(op==="fav"){fav=!fav;return chest()}
   if(op==="star"){h.favorites=h.favorites.includes(i)?h.favorites.filter(id=>id!==i):[...h.favorites,i];saveHome();return results()}
   if(op==="arrange"){
     if(!H.arrange(h))return toast("Earn a trophy and clear the hall display spaces.");
     saveHome();return reset(8);
   }
   if(op==="put"){if(a.gear)H.unmount(g,a);a.room=-1;saveHome();return chest()}
   if(op==="turn"){a.turn=(a.turn+1)%4;saveHome();return close()}
   if(op==="mount"){if(H.display(g,a,g.gear[Number(k)]))saveHome();return inspect(a)}
   if(op==="clear"){H.unmount(g,a);saveHome();return inspect(a)}
   if(op==="rename"){h.name=H.clean(q("#homeName").value)||"My House";saveHome();return close()}
   if(op==="finish"){h.style[i]=(h.style[i]+1)%4;saveHome();const y=q(".content4").scrollTop;settings();q(".content4").scrollTop=y;return}
   if(op==="effects"){h.quiet=!h.quiet;saveHome();return settings()}
   if(op==="buy"){
     if(H.buy(g,v)){saveHome();toast("Added to storage")}
     return action("store");
   }
   if(op==="store")return show("Furniture · "+g.gold+" gold",list(Object.entries(H.shop),([kind,cost])=>btn("buy:"+kind,H.items[kind][0]+" · "+cost,g.gold<cost)));
   if(op==="pet"){
     if(!H.togglePet(g,v))return toast("Choose up to three companions.");
     saveHome();reset(room);return action("pets");
   }
   if(op==="pets")return show("Household · "+h.pets.length+"/3",list(Object.keys(g.sanctuary.owned),id=>btn("pet:"+id,(h.pets.includes(id)?"Remove · ":"Add · ")+petName(id)))||"Hatch your first companion to invite it home.");
 }
 on(el,"click",async e=>{
   const op=e.target.closest("[data-home]")?.dataset.home;
   if(!op||pending)return;
   pending=true;
   try{await action(op)}catch(err){toast(err.message)}finally{pending=false}
 });
 on(view,"pointerdown",e=>{
   const b=view.getBoundingClientRect();
   const x=Math.round(((e.clientX-b.left)*264/b.width-px(0))/22),fy=((e.clientY-b.top)*236/b.height-py(0))/21;
   const y=Math.round(fy);
   if(!editing&&Math.abs(x-5)<=1&&fy>=6.65&&fy<=7.8)return toDoor();
   if(!editing&&!blocked(x,y)&&fy>y&&blocked(x,y+1))return inspect(blocked(x,y+1));
   walk(x,y);
 });
 on(document,"keydown",e=>{
   if(e.key==="Escape"){
     e.stopImmediatePropagation();
     if(!drawer.hidden||editing){editing=null;close()}else toDoor();
     return;
   }
   if(!drawer.hidden)return;
   const key=e.key.toLowerCase();
   if(key===" "){e.preventDefault();action("use");return}
   if(["w","a","s","d","arrowleft","arrowright","arrowup","arrowdown"].includes(key)){
     e.preventDefault();keys.add(key);path=[];
   }
 });
 on(window,"keyup",e=>keys.delete(e.key.toLowerCase()));
 on(window,"blur",stop);
 function drag(e){
   const b=pad.getBoundingClientRect(),x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2,d=Math.max(Math.hypot(x,y),1);
   axis=d<5?[0,0]:[x/d,y/d];pad.firstChild.style.transform="translate("+axis[0]*20+"px,"+axis[1]*20+"px)";
 }
 on(pad,"pointerdown",e=>{pad.setPointerCapture(e.pointerId);path=[];drag(e)});
 on(pad,"pointermove",e=>{if(pad.hasPointerCapture(e.pointerId))drag(e)});
 on(pad,"lostpointercapture",stop);
 function tick(t){
   frame=requestAnimationFrame(tick);
   const dt=Math.min(.05,(t-last)/1000);last=t;
   const key=(k,a)=>Number(keys.has(k)||keys.has("arrow"+a));
   let dx=axis[0]+key("d","right")-key("a","left"),dy=axis[1]+key("s","down")-key("w","up");
   if(path.length){dx=path[0].x-p.x;dy=path[0].y-p.y}
   const len=Math.hypot(dx,dy),speed=dt*4;
   p.moving=len>.01;
   if(path.length&&len<=speed)Object.assign(p,path.shift());
   else if(len){p.side=Math.abs(dx)>=Math.abs(dy)?Math.sign(dx):0;p.up=dy<0;slide(p,speed*dx/len,speed*dy/len,open)}
   if(Math.abs(p.x-5)<.45&&p.y>=6.95){stop();if(guest)backHome();else leave();return}
   for(const [n,a] of pets.entries()){
     if(t>a.next){
       a.next=t+2300+n*400;
       a.rest=!a.follow&&Math.floor(t/4500+n)%4===0;
       const dest=a.follow?{x:Math.round(p.x),y:Math.round(p.y)}:{x:Math.floor(Math.random()*11),y:Math.floor(Math.random()*7)};
       a.path=open(dest.x,dest.y)?route(a,dest,open)||[]:[];
     }
     if(!a.rest&&a.path?.length){
       const x=a.path[0].x-a.x,y=a.path[0].y-a.y,d=Math.hypot(x,y);
       if(d<dt*1.7)Object.assign(a,a.path.shift());else if(d)slide(a,dt*1.7*x/d,dt*1.7*y/d,open);
     }
   }
   draw.draw(h,room,g,p,pets,still||own.quiet?1200:t,editing);
 }
 reset(room);
 frame=requestAnimationFrame(tick);
 if(network){
   if(own.shared)share(true,"update").catch(()=>toast("Sharing offline"));
   check=setInterval(async()=>{
     if(!guest)return;
     const code=friend;
     try{await network("access",{friend:code})}catch{
       if(!scope.signal.aborted&&guest&&code===friend){backHome();toast("Visit ended")}
     }
   },5000);
 }
 return ()=>{scope.abort();clearInterval(check);cancelAnimationFrame(frame)};
}
