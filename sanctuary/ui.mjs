import {item} from "../items.mjs";
import * as M from "./model.mjs";
import {render,artKey} from "./art.mjs";
import {lore} from "./lore.mjs";
import {worlds} from "../dungeon.js";
import {colors,today} from "../rules.js";
import {fx} from "../audio.js";
import {drawPet} from "./display.mjs";
import {now} from "./time.mjs";
const {species,tiers,config}=M;
const tabs=["Hall","Vault","Hatchery","Shrine","Boutique","Archives"];
const names=["Moss Hollow","Dusky Tomb","Reed Pond","Crystal Pass","Ember Gate","Star Keep","Rose Vale","Cobalt Bay","Copper Dawn","Moonlit Marsh","Pine Ridge","Storm Peak","Fireflies","Soul lights","Reed pollen","Snowfall","Cinders","Stardust","Rose petals","Sea spray","Gold sparks","Aurora","Forest Sanctuary","Wandering Fireflies","Enchanted Garden","Arcane Constellations","Ancient Sanctuary","Eternal Sanctuary"];
const price=[10,15,20,30,40,50,60,75,90,110,130,150,10,15,20,30,45,60,75,100,125,150];
const category=i=>i<12||[22,24,26,27].includes(i)?"bg":"fx";
const origin=i=>worlds[i]?.[0]??"Celestial Shrine";
const button=(a,label,active=false,disabled=false)=>`<button data-a="san ${a}" class="${active?"primary":""}" ${disabled?"disabled":""}>${label}</button>`;
const card=html=>'<div class="scard">'+html+'</div>';
const row=html=>'<div class="srow">'+html+'</div>';
const rank=t=>`<b style="color:${colors[t]}">${tiers[t]}</b>`;
const label=k=>{const [i,t]=k.split("/");return species[i]+" · "+rank(t)};
const pct=e=>Math.min(100,Math.max(0,100*(1-(e.end-now())/(config.hours[e.tier]*3600000))));
const duration=ms=>{const m=Math.ceil(ms/60000);return m>0?Math.floor(m/60)+"h "+m%60+"m":"Ready"};
const egg=(e,stage=0)=>`<canvas width="64" height="64" data-egg="${e.origin},${e.tier},${stage}" style="border-color:${colors[e.tier]}"></canvas>`;
const pet=(k,size=48,locked=false,style="")=>`<canvas width="${size}" height="${size}" data-variant="${k}" class="${style} ${locked?"unseen":""}"></canvas>`;
let tab=0,view=null,preview=null,sort=0,filter=-1,expanded=false,actionAt=0,auto=true,batch=false;
let started=0,progress=0,showing=null,finished=false;
const lengths=[3,4,6,8,12];
export function reset(){tab=0;view=null;preview=null;expanded=false;batch=false}
export function ready(s){return s.slots.some(e=>e&&e.end<=now())}
function hall(g){
 const s=g.sanctuary;
 if(view){
  const [id,t]=view.split("/").map(Number),record=s.owned[view],world=Math.floor(id/3);
  const known=tiers.some((_,i)=>s.owned[id+"/"+i]);
  return row(button("tab:0","All species")+button("full",expanded?"Shrink":"Expand"))+
    '<h3>'+species[id]+' · '+rank(t)+'</h3>'+
    '<div class="showcase '+(expanded?"expanded":"")+'">'+button(expanded?"full":"play",pet(view,96,!record,t===4?"celestial":"")+(expanded?"Close":""))+'</div>'+
    row(tiers.map((_,i)=>button("view:"+id+"/"+i,rank(i)+(s.owned[id+"/"+i]?" ✓":""),i===t)).join(""))+
    card('<b>'+origin(world)+'</b><p>'+(known?lore[id][0]+" "+lore[id][1+t]:"Discover this species to unlock its story.")+'</p>'+
     (t===4?"Real-life milestones after 100 active days. ":"")+
     (!record?"Undiscovered":`Hatched ×${record.count} · ${record.discovered!=null?new Date(record.discovered).toLocaleDateString():"Imported"}
      <p>${t===4&&g.won<world?"Reach "+origin(world)+" to equip.":s.equipped===view?"Equipped":"Tap the companion to interact."}</p>
      ${row(button("equip:"+view,s.equipped===view?"Unequip":"Equip",true,t===4&&g.won<world)+button("favorite",s.favorites.includes(view)?"Unfavorite":"Favorite")+button("tab:4","Cosmetics"))}`));
 }
 return worlds.map(([name],world)=>'<h3>'+name+'</h3><div class="species">'+[0,1,2].map(j=>{
   const id=world*3+j,owned=tiers.map((_,i)=>id+"/"+i).filter(k=>s.owned[k]);
   const k=owned.at(-1)??id+"/0";
   return button("view:"+k,pet(k,48,!owned.length)+species[id]+"<small>"+owned.length+"/5</small>",owned.includes(s.equipped));
 }).join("")+'</div>').join("");
}
function vault(s){
 const stacks=new Map();
 for(const e of s.vault){
  if(filter>=0&&filter!==e.tier)continue;
  const key=e.origin+"/"+e.tier;
  if(!stacks.has(key))stacks.set(key,{e,n:0});
  stacks.get(key).n++;
 }
 return '<h3>'+item('egg')+'Egg Vault · '+s.vault.length+'</h3><small>Bosses on floor 5 · hidden walls · Divine milestones</small>'+
 row(button("filter","Tier · "+(tiers[filter]??"All"))+button("sort","Sort · "+["Oldest","Rarity","Origin"][sort]))+
 '<div class="sgrid">'+[...stacks.values()].sort(({e:a},{e:b})=>[a.uid-b.uid,b.tier-a.tier,a.origin-b.origin][sort]).map(({e,n})=>card(
 egg(e)+rank(e.tier)+" × "+n+"<br>"+origin(e.origin)+"<small>"+new Date(e.found).toLocaleDateString()+" · "+config.hours[e.tier]+"h</small>"+
 button("start:"+e.uid,"Incubate",true,!s.slots.some((a,i)=>!a&&config.slots[i]<=s.progress.quests)))).join("")+'</div>'+
 (!stacks.size?"<p>No matching eggs.</p>":"")+button("tab:2","Manage incubators");
}
function hatchery(g){
 const s=g.sanctuary;
 return '<h3>Hatchery</h3><small>'+item('gold')+g.gold+' gold · '+item('dust')+s.dust+' dust · Priority boosts today '+(s.day===today(g)?Math.round(s.used/60000):0)+'/180 min</small>'+
 row(button("batch","Hatch ready eggs",true,!ready(s))+button("skipdup",s.skip?"Show duplicates":"Skip duplicate animations"))+
 s.slots.map((e,i)=>{
  const heading='<b>Pedestal '+(i+1)+'</b> ';
  if(config.slots[i]>s.progress.quests)return card(heading+" · "+s.progress.quests+" / "+config.slots[i]+" quests");
  const priority=button("priority:"+i,s.priority===i?"Priority":"Set priority",s.priority===i);
  if(!e)return card(heading+row(priority+button("tab:1","Open vault")));
  return card(heading+rank(e.tier)+" · "+origin(e.origin)+
    '<div class="plinth" data-index="'+i+'">'+egg(e,Math.floor(pct(e)/25))+'</div><progress max="100" value="'+pct(e)+'"></progress>'+
    '<b>'+duration(e.end-now())+'</b> · '+new Date(e.end).toLocaleString()+
    (now()>=e.end?row(button("hatch:"+i,"Hatch",true)):row(priority)+
     (e.tier===4?"Real-life acceleration only.":'<small>Resource minutes · '+e.paid+' / '+config.hours[e.tier]*30+'</small>'+
     config.prices.map(([m,gold,dust],j)=>{
      const off=e.end-now()<m*60000||e.paid+m>config.hours[e.tier]*30;
      return row(m+' min '+button("pay:"+i+":"+j+":gold",item("gold")+gold+" gold",false,off||g.gold<gold)+button("pay:"+i+":"+j+":dust",item("dust")+dust+" dust",false,off||s.dust<dust));
     }).join(""))));
 }).join("");
}
function shrine(s){
 return '<h3>Celestial Shrine</h3>'+card('Active days · '+s.progress.active+' / 100<br>Complete a real-life quest on 100 distinct days. Three quests sustain a streak. Finish every scheduled quest for a perfect day.<p>'+s.held.length+' rewards held for future cosmetics.</p>')+
 M.goals(s).map(([name,metric,target,id],i)=>card('<b>'+(i>=12?"Recurring · "+metric:name)+'</b><small>'+s.progress[metric]+' / '+target+' '+metric+' · '+(species[id]??"Random")+' Divine</small>'+
 (s.claims[name]?"Claimed":button("divine:"+i,"Claim",true,s.progress.active<100||s.progress[metric]<target)))).join("");
}
function shop(s){
 return '<h3>Boutique · '+item('dust')+s.dust+' dust</h3>'+
 row(button("effects",s.quiet?"Enable particles":"Disable particles")+button("clear","Clear cosmetics"))+
 '<div class="showcase">'+pet(s.equipped??Object.keys(s.owned)[0]??"0/0",96,!Object.keys(s.owned).length)+'</div>'+
 (preview!==null?card(names[preview]+" · "+(s.cosmetics.includes(preview)?button("wear:"+preview,s[category(preview)]===preview?"Remove":"Apply"):button("buy:"+preview,item("dust")+price[preview]+" dust",true,s.dust<price[preview]))):"")+
 ["bg","fx"].map(type=>'<h3>'+(type==="bg"?"Backgrounds":"Particles")+'</h3><div class="sgrid">'+names.map((name,i)=>category(i)!==type||i>=22&&!s.cosmetics.includes(i)?"":button("preview:"+i,name+"<small>"+(s[type]===i?"Equipped":s.cosmetics.includes(i)?"Owned":price[i]+" dust")+"</small>",preview===i)).join("")+'</div>').join("");
}
function archive(s){
 const tally=M.totals(s);
 return '<h3>Archives</h3>'+M.collection.map(([m,n,title])=>card(title+" · "+tally[m]+"/"+n+" "+m)).join("")+
 '<h3>Discovery log</h3>'+Object.entries(s.owned).map(([k,r])=>button("view:"+k,(s.favorites.includes(k)?"★ ":"")+label(k)+" × "+r.count)).join("");
}

function reveal(s,won){
 const a=s.reveals[0],t=Number(a.variant.split("/")[1]);
 if(showing!==a.uid){
  showing=a.uid;progress=0;started=performance.now();auto=true;finished=a.done||a.duplicate&&s.skip;
  if(!finished)fx(["hatch","quest","portal","level","divine"][t]);
 }
 if(!finished)return '<div class="ceremony" style="--r:'+colors[t]+'">'+rank(t)+
 '<div class="burst">'+Array.from({length:12},(_,i)=>'<i style="--angle:'+i*30+'deg"></i>').join("")+button("tap",egg({origin:a.origin,tier:t},3))+pet(a.variant,96,false,"hatchling")+'</div>'+
 row(button("tap","Crack shell")+button("auto",auto?"Pause":"Play")+button("skip","Skip"))+'</div>';
 return '<div class="ceremony" style="--r:'+colors[t]+'"><h3>'+(a.duplicate?"Already discovered":"New discovery")+'</h3>'+pet(a.variant,96)+label(a.variant)+
 '<p>Hatched '+a.count+' times'+(a.dust?" · "+item("dust")+"+"+a.dust+" dust":"")+'</p>'+
 row(button("quick","Equip",false,t===4&&Math.floor(parseInt(a.variant)/3)>won)+button("inspect","Inspect")+button("continue",batch?"Continue batch":"Continue",true))+'</div>';
}
export function page(g){
 const s=g.sanctuary;
 if(s.reveals.length){return reveal(s,g.won)}
 return '<div class="san"><header><canvas width="48" height="48" data-type="building" data-id="3" aria-hidden="true"></canvas><div><b>Companion Sanctuary</b><small>'+Object.keys(s.owned).length+'/90 variants · '+item('egg')+s.vault.length+' eggs · '+item('dust')+s.dust+' dust</small></div></header>'+
 '<div class="snav">'+tabs.map((x,i)=>button("tab:"+i,x+(i===2&&ready(s)?" !":""),i===tab)).join("")+'</div>'+
 [()=>hall(g),()=>vault(s),()=>hatchery(g),()=>shrine(s),()=>shop(s),()=>archive(s)][tab]()+'</div>';
}
export function act(g,arg,{render,save,toast,confirmBox}){
 const s=g.sanctuary,[cmd,v,j,c]=arg.split(":"),i=Number(v);
 const update=(keep=false)=>{save();render(keep)};
 const launch=()=>{
   const at=s.slots.findIndex(e=>e&&e.end<=now());
   if(at<0){batch=false;return}
   M.claim(s,at,now());
   while(s.reveals[0]?.duplicate && Number(s.reveals[0].variant.split("/")[1])<3 && s.skip && s.slots.some(e=>e&&e.end<=now())){
    s.reveals.shift();M.claim(s,s.slots.findIndex(e=>e&&e.end<=now()),now());
   }
 };
 switch(cmd){
 case "tab":tab=i;view=null;preview=null;expanded=false;break;
 case "view":tab=0;view=v;break;
 case "play":actionAt=performance.now();return;
 case "full":expanded=!expanded;break;
 case "equip":M.equip(g,v);break;
 case "favorite":s.favorites=s.favorites.includes(view)?s.favorites.filter(k=>k!==view):[...s.favorites,view];break;
 case "sort":sort=(sort+1)%3;break;
 case "filter":filter=filter===4?-1:filter+1;break;
 case "start":{
  const index=s.slots.findIndex((a,n)=>!a&&config.slots[n]<=s.progress.quests);
  if(M.start(s,i,index,now())){tab=2;toast("Incubating on pedestal "+(index+1))}
  break;
 }
 case "priority":s.priority=i;break;
 case "skipdup":s.skip=!s.skip;break;
 case "pay":{
   const [mins,coins,dust]=config.prices[j];
   confirmBox("Accelerate egg?",(c==="gold"?coins:dust)+" "+c+" for "+mins+" minutes.",()=>{
     if(!M.speed(g,i,j,c,now()))toast("Purchase no longer available");
     update(true);
   });return;
 }
 case "divine":{
   const msg=M.divine(s,M.goals(s)[i][0],now());
   if(msg){toast(msg);fx("win");if(msg==="Divine egg"){tab=1;filter=4}}
   break;
 }
 case "batch":batch=true;launch();break;
 case "hatch":batch=false;M.claim(s,i,now());break;
 case "tap":progress+=.26;return;
 case "auto":auto=!auto;break;
 case "skip":progress=1;return;
 case "inspect":case "continue":case "quick":{
   const a=s.reveals.shift();
   if(cmd==="quick"){M.equip(g,a.variant);toast("Companion equipped");}
   if(cmd==="inspect"){batch=false;view=a.variant;tab=0}
   if(batch)launch();
   break;
 }
 case "effects":s.quiet=!s.quiet;break;
 case "clear":s.bg=s.fx=preview=null;break;
 case "preview":preview=i;break;
 case "wear":if(s.cosmetics.includes(i))s[category(i)]=s[category(i)]===i?null:i;preview=null;break;
 case "buy":confirmBox("Buy "+names[i]+"?",price[i]+" dust",()=>{
  if(s.dust>=price[i]&&!s.cosmetics.includes(i)){s.dust-=price[i];s.cosmetics.push(i)}
  update();
 });return;
 }
 update(["priority","favorite","equip","skipdup"].includes(cmd));
}
function paintEgg(el,time,phase=null){
 const [id,t,stage]=el.dataset.egg.split(",").map(Number);
 const c=el.getContext("2d"),shell=["#699448","#cec7a9","#52b967","#93d5fc","#743239","#996ec9","#ffe6ad"][id];
 c.clearRect(0,0,64,64);
 const box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),w,h)};
 c.save();
 if(phase!==null){
  const rock=Math.sin(phase*35)*Math.min(1,phase*3);
  c.translate(32,52);c.rotate(rock*.16);c.translate(-32,-52);
 }else c.translate(stage>=2?Math.round(Math.sin(time/90)*(stage-1)):0,Math.round(Math.sin(time/480)));
 for(let y=-21;y<=21;y++){
  const radius=Math.round(Math.sqrt(1-y*y/455)*(16+y/6));
  box(31-radius,31+y,radius*2+3,1,"#181426");box(32-radius,31+y,radius*2,1,shell);
  box(32+Math.floor(radius*.47),31+y,Math.ceil(radius*.53),1,"#20133d66");
  if(y<0)box(33-radius,31+y,Math.floor(radius*.4),1,"#ffffff55");
 }
 for(let x=23;x<43;x+=7)for(let y=24;y<=42;y+=8){
  const a=x+(y%16?1:-1);
  if(id===0){box(a,y,5,3,"#34633a");box(a,y,2,1,"#ffdf73")}
  if(id===1){box(a,y,4,4,"#77708d");box(a+1,y+1,2,2,"#93fff8")}
  if(id===2){box(a,y,4,4,"#82e755");box(a,y,2,2,"#efff9a")}
  if(id===3||id===6){box(a,y,1,6,"white");box(a-2,y+2,5,1,id===6?"#dd8d20":"white")}
  if(id===4)for(let j=0;j<8;j++)box(a+Math.sin(j)*2,y+j,2,1,"#ff9140");
  if(id===5){box(a,y,6,1,"#533b77");box(a+2,y+1,2,2,"#efb95d")}
 }
 if(stage)for(let j=0;j<stage*9;j++)box(30+Math.sin(j/3)*4,16+j,2,1,stage===1?colors[t]:"#281833");
 if(stage>=3)for(let j=0;j<21;j++)box(21+j,32+Math.sin(j)*2,1,2,colors[t]);
 if(stage===4){c.globalAlpha=.5+.45*Math.sin(time/140);box(30,14,3,36,colors[t])}
 c.restore();
}
// Split the shell along a stepped fracture, keeping the ornament on each shard.
function paintHatch(burst,a,tier,phase){
 const shell=burst.querySelector("[data-egg]");
 shell.dataset.egg=[a.origin,tier,Math.min(4,Math.floor(phase*8))].join(",");
 paintEgg(shell,0,Math.min(.55,phase));
 const split=Math.min(1,Math.max(0,(phase-.51)/.22));
 const reveal=Math.min(1,Math.max(0,(phase-.74)/.19));
 if(split>0){
  const c=shell.getContext("2d"), image=c.getImageData(0,0,64,64);
  c.clearRect(0,0,64,64);
  const gap=Math.round(split*32);
  for(let x=0;x<64;x++){
   const y=30+Math.round(4*Math.sin(x*.62));
   c.putImageData(image,-Math.floor(gap/4),-gap,x,0,1,y);
   c.putImageData(image,Math.floor(gap/4),gap,x,y,1,64-y);
  }
 }
 shell.style.opacity=1-split;
 const pet=burst.querySelector(".hatchling");
 // No landscape or cosmetic layers here. Brightness must affect only the pet.
 drawPet(pet,a.variant,phase*4200,{quiet:true});
 pet.style.opacity=Math.min(1,split*1.6);
 pet.style.filter="brightness("+reveal+") drop-shadow(0 0 6px var(--r))";
 pet.style.transform="translateY("+Math.round(18*(1-split))+"px) scale("+(.76+.24*split)+")";
 burst.style.setProperty("--power",Math.min(1,phase*1.8));
 burst.style.setProperty("--scatter",split);
 burst.style.setProperty("--sparks",Math.sin(Math.PI*split));
}
let lastRefresh=0;
export function paint(g,t,renderPage,save,still){
 const s=g.sanctuary,clock=performance.now();
 const burst=document.querySelector(".burst");
 if(burst){
   const a=s.reveals[0],tier=Number(a.variant.split("/")[1]);
   if(auto)progress+=Math.min(clock-started,250)/((a.duplicate?1.4:lengths[tier])*1000);
   started=clock;
   if(progress>=1||a.duplicate&&s.skip||still){
    finished=true;a.done=true;save();fx(tier>=2?"win":"hatch");renderPage();return;
   }
   paintHatch(burst,a,tier,progress);
   return;
 }else if(tab===2&&!s.reveals.length&&clock-lastRefresh>1000&&!document.querySelector('[data-a="yes"]')){
   lastRefresh=clock;
   for(const bar of document.querySelectorAll(".plinth")){
     const e=s.slots[Number(bar.dataset.index)];
     if(!e)continue;
     const progress=bar.nextElementSibling;
     if((progress.value<100)!==(pct(e)<100)){renderPage(true);return}
     progress.value=pct(e);progress.nextElementSibling.textContent=duration(e.end-now());
     bar.querySelector("canvas").dataset.egg=[e.origin,e.tier,Math.floor(pct(e)/25)].join(",");
   }
 }
 const inside=document.querySelector(".inside");
 if(!inside)return;
 const bounds=inside.getBoundingClientRect();
 for(const el of inside.querySelectorAll("[data-variant],[data-egg]")){
  const rect=el.getBoundingClientRect();
  if(rect.bottom<bounds.top||rect.top>bounds.bottom)continue;
  if(el.dataset.egg){paintEgg(el,t);continue}
  if(el.classList.contains("unseen")){
    if(!el.dataset.drawn){
      const key=el.dataset.variant;
      drawPet(el,key,0,{silhouette:colors[Number(key.split("/")[1])]});
      el.dataset.drawn="1";
    }
    continue;
  }
  el.dataset.drawn="1";
  const k=el.dataset.variant, demo=tab===4&&preview!==null?{...s,[category(preview)]:preview}:s;
  const a=actionAt&&clock-actionAt<1400?Math.sin((clock-actionAt)*Math.PI/1400):0;
  const tier=Number(k.split("/")[1]);
  const idle=el.width===96&&tier>=2&&t%10000<1350?Math.sin(Math.PI*(t%10000)/1350):0;
  drawPet(el,k,t,el.width===96?{...demo,bg:demo.bg??Math.floor(parseInt(k)/3)}:{quiet:true},still?0:a||idle);
 }
}
