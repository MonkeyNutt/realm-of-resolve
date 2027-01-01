import {monster} from "./monsters.mjs";
import {bossSets,defeated,seasonalTitles,positions,progress,seasons,titles,ready,pieces,sets,known,count,visible,current,piece,applySet,assign,equipOwned,favorite,saveOutfit,useOutfit,migrateArmor} from "./armor.mjs";
import {render as portrait,slots} from "./armor-art.mjs";
import {armorStamp} from "./items.mjs";
import {hero} from "./art.js";
import {canWear} from "./arsenal.mjs";
import {samples,sprite} from "./weapon-samples.mjs";
import {season} from "./weapon-loot.mjs";
const esc=x=>String(x).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
const btn=(cmd,text,on=false,disabled=false)=>'<button data-a="armor '+cmd+'"'+(on?' class="primary"':'')+(disabled?' disabled':'')+'>'+text+'</button>';
const row=s=>'<div class="arRow">'+s+'</div>';
const color={Common:"#fff8e0",Uncommon:"#86ee82",Rare:"#71c5ff",Epic:"#dc96ff",Divine:"#ffab52",Legacy:"#59fce1"};
const tabs=["Bag","Equipped","Sets","Outfits"];
const filters=["All","Owned","Incomplete","Favorites","Seasonal","Boss"];
let tab=0,detail=null,filter=0,dir=0,walking=false,rotating=false,armed=false,reveal=-9000,last=-200,frame=null,attack=-1000;
const flavor=[
 "Every hero once wore something ordinary.",
 "The iron still bears the dents of a hundred nights on watch.",
 "His hat has seen more kingdoms than most kings.",
 "A spark in the lining lights the way home.",
 "The smallest cap on the shoulder wakes before sunrise.",
 "The crest stands tall long after the dust settles.",
 "The forge fell silent. Winter finished the blade.",
 "Count the tails before you trust the smile.",
 "He keeps a place at court for every midnight guest.",
 "One wing remembers heaven. The other remembers why it fell.",
 "The hunter returned alone. Something else wore his skin.",
 "He sought to understand the universe. The universe looked back.",
 "The ocean returned his ship, his crew and his treasure. It kept whatever was left of his humanity.",
 "They promised him an army. They never said where it would live.",
 "A single heartbeat. A thousand mouths.",
 "The Elder Dragon fell beneath your blade. His constellation remains.",
 "Before there was a kingdom to defend, there was a single spark worth protecting.",
 "The Pale Hunger fears no light. But there are places even it refuses to enter.",
 "He remembers the road. He remembers the blade. He cannot remember where he left his head.",
 "When darkness stood before him, he took another step forward."
];
export {titles};
const source=d=>d.group==="seasonal"?d.source:d.family+" · "+d.source;
const lore=d=>flavor[d.art]||d.visual.lore;
let family="",region=-1;
function seasonDetails(g){
 const awards=seasonalTitles(g);
 return '<article class="arSlot"><b>'+season(g)+' active</b><small>Returning annually · Shop / Blacksmith / Bosses</small>'+
 progress(g).map((n,i)=>'<small>'+seasons[i]+' · '+n+'/18</small>').join("")+
 '<small>'+awards.join(" · ")+'</small>'+(awards.length===5?btn("cycle",g.armor.cycle?"Remove cycle aura":"Wear cycle aura"):"")+'</article>';
}
export function facts(g,p){
 const d=p.set;
 return '<p>'+lore(d)+'</p><small>'+source(d)+' · '+count(g,d)+'/6</small>'+
 row(btn("piece "+p.id,"Apply Appearance",false,!known(g,p)||!!g.run?.fight)+btn("detail "+d.id,"View Set"));
}
function stage(d){
 return '<div class="arStage"><canvas id="arHero" width="80" height="80"></canvas>'+
 row(btn("left","◀")+btn("spin",rotating?"Stop":"Rotate",rotating)+btn("right","▶")+btn("walk",walking?"Idle":"Walk",walking)+(d?"":btn("attack","Attack")))+'</div>';
}
function collection(g){
 const latest=sets.get(g.armor.latest);
 const all=ready.filter(d=>visible(g,d));
 const groups=bossSets.filter((pool,i)=>(region<0||region===i)&&(defeated(g,i)||pool.some(d=>count(g,d))));
 const vault=groups.map(pool=>'<h3>'+pool[0].source+' · '+pool.reduce((n,d)=>n+count(g,d),0)+'/24</h3><div class="arCards">'+pool.map(d=>count(g,d)?
 btn("detail "+d.id,armorStamp(d.parts.find(p=>known(g,p)))+'<span>'+d.name+'</span><small>'+count(g,d)+'/6</small>'):
 '<button disabled><span>?</span>Unknown set<small>0/6</small></button>').join("")+'</div>').join("");

 const list=all.filter(d=>(!family||d.family===family)&&[true,count(g,d)>0,count(g,d)<6,g.armor.favorites.includes(d.id),d.group==="seasonal"][filter]);
 return '<h3>Armor sets · '+all.filter(d=>count(g,d)===6).length+'/'+all.length+' complete</h3>'+
 row(filters.map((f,i)=>btn("filter "+i,f,i===filter)).join(""))+
 (filter===5?((region>=0?btn("filter 5","All defeated bosses"):"")+(vault||"<p>Defeat a dungeon boss to uncover its armor.</p>")):
 '<select id="armorCollection" aria-label="Filter armor family"><option value="">All families</option>'+
 [...new Set(all.filter(d=>filter!==4||d.group==="seasonal").map(d=>d.family))].map(f=>'<option '+(family===f?"selected":"")+'>'+f+'</option>').join("")+'</select>'+
 (filter===4?seasonDetails(g):"")+
 (!filter&&!family&&latest&&count(g,latest)===6?row(btn("detail "+latest.id,"Latest completion · "+latest.name)):"")+
 '<div class="arCards">'+list.map(d=>'<button data-a="armor detail '+d.id+'">'+
 (count(g,d)?armorStamp(d.parts.find(p=>known(g,p))):'<span>?</span>')+'<span style="color:'+color[d.tier]+'">'+(g.armor.favorites.includes(d.id)?"★ ":"")+d.name+'</span><small>'+d.tier+' · '+count(g,d)+'/6</small></button>').join("")+'</div>'+
 (!list.length?'<p>No matching sets.</p>':""));
}
function showSet(g,d){
 const n=count(g,d),fav=g.armor.favorites.includes(d.id),locked=!!g.run?.fight;
 const wearable=g.gear.some(it=>piece(it)?.set===d&&canWear(g,it));
 return row(btn("list","‹ Sets")+btn("fav",fav?"★ Favorite":"☆ Favorite",fav))+
 '<h3 style="color:'+color[d.tier]+'">'+d.name+'</h3><small>'+d.tier+' · '+source(d)+' · '+n+'/6</small>'+
 (n?stage(d):"<p>Undiscovered</p>")+
 (n?'<p>'+lore(d)+'</p><small>'+d.visual.effect+' · '+(n===6?"Unlocked":"Complete all six pieces")+'</small>':"")+
 '<div class="arPieces">'+d.parts.map(p=>'<button data-a="armor piece '+p.id+'" '+(!known(g,p)||locked?'disabled':'')+'>'+
 (known(g,p)?armorStamp(p):'<span>?</span>')+'<small>'+(known(g,p)&&p.description?p.description:slots[p.index])+'</small></button>').join("")+'</div>'+
 '<small>Tap an owned piece to apply its appearance.</small>'+
 row(btn("apply","Apply Appearance",true,n!==6||locked)+btn("wear","Equip Owned Pieces",false,!wearable||locked))+
 (n===6?row(btn("replay",d.family==="Sovereign"?"Show Transformation":"Replay Reveal")+(d.visual.weapon?btn("pair",armed?"Hide weapon":d.visual.weapon,armed):"")):"")+
 (armed&&d.visual.resonance?'<small>Resonance · '+d.visual.resonance+'</small>':"");
}
function fitting(g){
 const a=g.armor;
 return stage()+row(btn("helmet",a.helmet?"Show helmet":"Hide helmet")+btn("cape",a.cape?"Show cape":"Hide cape"))+
 row(btn("effects",a.effects?"Effects on":"Effects off",a.effects)+btn("safe","Reduced horror",a.safe))+
 positions.map((slot,i)=>{
  const it=g.worn[slot],p=current(g,i);
  return '<section class="arSlot"><small>'+slots[i]+' · '+esc(it?.name||"Empty")+'</small><label>Appearance'+
   '<select data-appearance="'+slot+'"><option value="">Use equipped appearance</option>'+
   ready.map(d=>d.parts[i]).filter(q=>known(g,q)).map(q=>'<option value="'+q.id+'" '+(a.look[slot]===q.id?"selected":"")+'>'+q.name+'</option>').join("")+'</select></label>'+
   (p?'<small>Visible · '+((i===0&&a.helmet||i===5&&a.cape)?"Hidden":p.name)+'</small>':"")+'</section>';
 }).join("")+btn("clear","Reset appearances");
}
function outfits(g){
 return stage()+'<small>Save cosmetic looks only. Empty slots follow equipped gear. Includes visibility, effects and the Legacy weapon toggle when available.</small>'+
 [0,1,2].map(i=>{
  const p=g.armor.outfits[i];
  return '<section class="arSlot"><label>Outfit '+(i+1)+'<input id="arName'+i+'" maxlength="24" value="'+esc(p?.name||"Outfit "+(i+1))+'"></label>'+
  row(btn("save "+i,p?"Overwrite":"Save current")+(p?btn("use "+i,"Apply",true)+btn("rename "+i,"Rename")+btn("delete "+i,"Delete"):""))+'</section>';
 }).join("");
}
export function reset(){region=-1;family="";tab=filter=dir=0;detail=frame=null;walking=rotating=armed=false}
export function panel(g,bag,worn){
 migrateArmor(g);
 if(detail&&!visible(g,detail))detail=null;
 const body=detail?showSet(g,detail):tab===0?bag():tab===1?fitting(g)+worn():tab===2?collection(g):outfits(g);
 return '<div class="arTabs">'+tabs.map((s,i)=>btn("tab "+i,s,tab===i&&!detail)).join("")+'</div><div class="arPanel">'+body+'</div>';
}
export function change(g,input){
 if(g.run?.fight)return;
 const slot=Number(input.dataset.appearance),p=pieces.get(input.value);
 if(!positions.includes(slot))return;
 if(!input.value)delete g.armor.look[slot];
 else if(p?.slot===slot)assign(g,p);
}
export function action(g,command,arg,{render,save,toast,confirmBox}){
 const a=g.armor,n=Number(arg);
 const update=()=>{save();render(true)};
 const reset=()=>{dir=0;walking=rotating=armed=false;reveal=-9000;frame=null};
 if(command==="tab"||command==="list"||command==="detail"){
  detail=command==="detail"?sets.get(arg):null;tab=command==="tab"?n:2;reset();
  if(detail&&detail.id===a.latest&&count(g,detail)===6)reveal=performance.now();
  render();return;
 }
 if(command==="vault"){tab=2;filter=5;region=n;family="";detail=null;reset();render();return}
 if(command==="filter"){region=-1;filter=n;family="";render(true);return}
 if(command==="family"){family=document.getElementById("armorCollection").value;render();return}
 if(command==="cycle"&&seasonalTitles(g).length===5){a.cycle=!a.cycle;update();return}
 if(command==="fav"&&detail){
  if(!favorite(g,detail))return toast("Choose up to three favorite sets.");
 }else if(command==="replay"||command==="attack"){
  if(command==="replay")reveal=performance.now();else attack=performance.now();
  document.getElementById("arHero")?.scrollIntoView({block:"nearest"});return;
 }
 else if(["left","right","spin","walk","pair"].includes(command)){
  if(command==="walk")walking=!walking;
  else if(command==="spin")rotating=!rotating;
  else if(command==="pair")armed=!armed;
  else{rotating=false;dir=(dir+(command==="left"?3:1))%4}
  render(true);return;
 }else if(g.run?.fight)return toast("Equipment is locked in battle.");
 else if(command==="piece"){
  if(!assign(g,pieces.get(arg)))return;
  detail=null;tab=1;reset();save();render();return;
 }else if(command==="apply"&&detail){
  if(!applySet(g,detail))return;
  detail=null;tab=1;reset();save();render();return;
 }else if(command==="wear"&&detail){
  equipOwned(g,detail);toast("Equipped owned pieces. Appearance overrides kept.");
 }else if(["helmet","cape","effects","safe"].includes(command))a[command]=!a[command];
 else if(command==="clear"){a.look={};a.helmet=a.cape=false}
 else if(command==="use"){
  if(!useOutfit(g,n))return toast("This outfit needs an unavailable appearance.");
  toast("Outfit applied");
 }else if(["save","rename","delete"].includes(command)&&[0,1,2].includes(n)){
  const name=document.getElementById("arName"+n).value.trim().slice(0,24);
  if(command!=="delete"&&!name)return toast("Enter an outfit name.");
  if(command==="rename")a.outfits[n].name=name;
  else if(command==="save"&&!a.outfits[n])saveOutfit(g,n,name);
  else return confirmBox(command==="save"?"Overwrite outfit?":"Delete outfit?",esc(a.outfits[n].name),()=>{
    if(command==="save")saveOutfit(g,n,name);else delete a.outfits[n];
    update();
  });
 }else return;
 update();
}
export function paint(g,t,still){
 const el=document.getElementById("arHero");
 if(!el||el.drawn&&t-last>=0&&t-last<95)return;
 el.drawn=true;last=t;
 const facing=rotating&&!still?Math.floor(t/770)%4:dir;
 const elapsed=performance.now()-attack;
 const swing=elapsed>=0&&elapsed<550&&!still?Math.sin(Math.PI*elapsed/550)*1.6:null;
 if(!detail)return hero(el,g,t,facing===2,[0,1,0,-1][facing],walking?Math.round(2*Math.sin(t/110)):0,swing,false,true);
 if(armed&&detail.visual.weapon&&!frame){
  frame=Object.assign(document.createElement("canvas"),{width:32,height:32});
  sprite(frame,samples.findIndex(s=>s[0]===detail.visual.weapon),1000);
 }
 const dt=performance.now()-reveal;
 if(detail.family==="Sovereign"&&count(g,detail)===6&&dt<2400&&(!still||dt<1400)){
  const c=el.getContext("2d"),v=still?1:Math.sin(Math.PI*dt/2400);
  const w=bossSets.findIndex(pool=>pool.includes(detail));
  c.clearRect(0,0,80,80);c.save();c.translate(40,40);c.scale(.72+.2*v,.72+.2*v);
  c.fillStyle=detail.visual.p[6];
  for(let i=0;i<36;i++){const a=i*Math.PI/18+(still?0:dt/900);c.fillRect(Math.round(38*Math.cos(a)),Math.round(38*Math.sin(a)),2,2)}
  const t0=still?1000:dt;
  for(let i=0;i<18;i++){
   const x=(i*31)%74-37,y=Math.floor((t0/25+i*19)%68)-32;
   if(w===0)c.fillRect(x,y,3,4);
   if(w===1)c.fillRect(x,-y,2,7);
   if(w===2)c.fillRect(x,Math.round(y+4*Math.sin(i+t0/120)),2,3);
   if(w===3){c.fillRect(x-2,y,5,1);c.fillRect(x,y-2,1,5)}
   if(w===4)c.fillRect(x,-y,2,i%7+1);
   if(w===5){c.fillRect(x,y,1,1);if(i%3===0)c.fillRect(x-1,y,3,1)}
  }
  monster(c,w*12+11,0,36,still?0:dt,true,2,false);c.restore();return;
 }
 portrait(el,detail.parts.map(p=>known(g,p)?detail.art:-1),{t:t/1000,dir:facing,safe:g.armor.safe,walking:walking&&!still,
  burst:!still&&dt<2400?Math.sin(dt*Math.PI/2400):0,fx:g.armor.effects,weapon:armed?frame:null,season:season(g)});
}
