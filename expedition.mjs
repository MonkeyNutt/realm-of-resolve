import * as Spikes from "./spikes.mjs";
function tally(r,key){const counts=r.guildCounts??={};counts[key]=(counts[key]||0)+1}
import {record as recordTrophy} from "./residence.mjs";
import * as D from "./dungeon.js";
import * as W from "./workshop.mjs";
import * as S from "./sanctuary/model.mjs";
import * as R from "./rules.js";
import {now} from "./sanctuary/time.mjs";

export const width=27,height=23;
export const xy=i=>({x:i%width,y:Math.floor(i/width)});
export const index=(x,y)=>x+width*y;
export const dirs=[1,-1,width,-width];
export const distance=(a,b)=>Math.abs(a%width-b%width)+Math.abs(Math.floor(a/width)-Math.floor(b/width));
const pick=(r,n)=>Math.floor(D.rand(r)*n);
export const names=[
 "Moss Slime|Cave Imp|Briar Bat|Lantern Beetle|Shard Hound|Spear Scout|Powder Goblin|Mushroom Hexer|Iron Boar|Gatebreaker|Quartz Stag|Goblin King",
 "Grave Bat|Hollow Knight|Wax Spider|Tomb Rat|Bone Wolf|Pale Watcher|Bell Wraith|Grave Scribe|Casket Guard|Ossuary Keeper|Moon Reaper|Skeleton Lord",
 "Bog Slime|Marsh Fang|Reed Wasp|Swamp Toad|Mire Lynx|Briar Guard|Fen Archer|Spore Witch|Rot Turtle|Bog Matron|Orchid Viper|Ancient Hydra",
 "Ice Bat|Rime Knight|Frost Moth|Snow Mole|Tundra Wolf|Ice Warden|Frost Archer|Snow Oracle|Crystal Bear|Avalanche Titan|Aurora Elk|Frost Giant",
 "Fire Slime|Ember Imp|Ash Moth|Coal Scarab|Hellhound|Cinder Guard|Pyre Archer|Flame Caller|Furnace Boar|Molten Warden|Solar Phoenix|Demon General",
 "Ash Bat|Drake Knight|Sky Wyrm|Gilded Scarab|Star Lion|Royal Sentinel|Scale Archer|Storm Sage|Cloud Drake|Crown Guardian|Eclipse Wyrm|Elder Dragon"
].flatMap(s=>s.split("|"));
export const trueNames=["Grumwick","Vareth","Vythrassa","Haldrek","Azrath","Orionis"];
export const lines=["My shield has outlasted kingdoms.","Every stone remembers a name.","One throat sings. Three answer.","Listen for the mountain to crack.","Match my blade, if you dare.","You have come too far to turn back."];
export const elements=["Physical","Fire","Ice","Lightning","Poison","Earth","Wind","Light","Dark"];
export const branches=["Might","Precision","Arcana","Guardian","Vitality","Resolve"];
// name, mana, element, multiplier, tree, prerequisite, cooldown
export const arts=[
 ["Cleave",3,0,1.6,0],["Spark",3,3,1.6,2],["Mend",4,7,0,4],["Brace",0,0,0,3],
 ["Starfall",6,7,2,2,1,2],["Siphon",5,8,1,4,2,2],["Sanctuary",6,7,0,3,3,2],["Riposte",3,0,1,1,3,1],
 ["Nova",9,1,2.5,2,4,3],["Rend",8,0,3,0,0,2],["Gale",4,6,1.45,1],["Frost arc",4,2,1.4,2,1],
 ["Quake",6,5,1.7,0,0,2],["Venom dart",3,4,1.6,1,10],["Daybreak",4,7,1.6,5],
 ["Nightfall",5,8,2,5,14,2],["Second wind",5,6,0,4,2,2],["Stone guard",4,5,1,3,3,2]
];
export const ultimates=[["Sunburst",7,100],["Void tide",8,365],["Worldsplitter",5,1000]];
export function journal(g){
 return g.expeditions??={version:1,book:{},titles:[],heads:[],relics:[],saved:[],spent:[],ultimate:0};
}
export const mastery=(g,id)=>Math.min(5,1+Math.floor(Math.max(g.total/100,(g.counts?.[arts[id][4]]||0)/35)));
export const threshold=id=>id%12===11?[1,2,3,4,5]:[1,5,10,25,50];
export function gate(g,id){
 const a=arts[id];
 if(a[5]!=null&&!g.known.includes(a[5]))return "Learn "+arts[a[5]][0];
 if(id===9&&g.depth<3)return "Clear floor 3";
 if(id===8&&g.lv<2)return "Reach level 2";
 if(id===15&&g.total<25)return "25 activities";
 return "";
}
export function train(g,op,id,label){
 if(g.run)return false;
 const j=journal(g);
 if(op==="study"){
   if(!arts[id]||gate(g,id)||g.known.includes(id)||(!g.points&&g.gold<25))return false;
   const currency=g.points?"points":"gold";
   g[currency]-=g.points?1:25;
   j.spent.push({id,currency});g.known.push(id);
 }else if(op==="resetTree"){
   for(const a of j.spent)g[a.currency]+=a.currency==="points"?1:25;
   g.known=g.known.filter(k=>!j.spent.some(a=>a.id===k));
   j.spent=[];g.moves=[0,1,2,3];
 }else if(op==="ultimate"){
   if(!ultimates[id]||g.total<ultimates[id][2])return false;
   j.ultimate=id;
 }else if(op==="writeKit"&&id>=0&&id<3&&label?.trim()){
   j.saved[id]={name:label.trim().slice(0,22),moves:[...g.moves],ultimate:j.ultimate};
 }else if(op==="readKit"){
   const kit=j.saved[id];
   if(!kit||!kit.moves.every(n=>g.known.includes(n)))return false;
   g.moves=[...kit.moves];j.ultimate=kit.ultimate;
 }else return false;
 return true;
}
export function weakness(e){
 const id=e.species;
 return 1+((id*3+Math.floor(id/12)+(id===71&&e.phase===2?e.turn:0))%8);
}
export const resist=e=>1+(weakness(e)+3)%8;
export const rank=e=>e.kind===2?"Boss":e.mini?"Miniboss":e.species%12===10?"Exceptional":e.species%12>=8?"Elite":e.species%12>=5?"Uncommon":"Common";
export function enemy(r,n,pos,mini=false){
 const boss=n===11,lv=r.world*5+r.floor;
 const strong=mini||n>=5;
 const base=Math.ceil((13+lv*2.5)*(boss?3.6:mini?2.1:n>=8?1.4:1));
 const max=r.pack?Math.ceil(base*(boss?1.25:strong?1.15:1.10)*(1+r.pressure)):base;
 return {force:r.pack?(boss?1.20:strong?1.15:1.10)*(1+r.pressure):1,wandering:mini&&r.floor!==3,species:r.world*12+n,kind:boss?2:n%2,mini,lv,max,hp:max,pos,home:pos,turn:0,phase:1,
   shield:boss&&r.world===0,pillars:boss&&r.world===1?2:0,heads:boss&&r.world===2?[true,true,true]:[]};
}
export function reveal(r){
 for(let i=0;i<r.tiles.length;i++)if(distance(r.pos,i)<=7)r.seen[i]=true;
}
const rooms=[
 ["..###..",".......",".......",".......","..###.."],
 [".#...#.",".......",".......",".......",".#...#."],
 ["#.....#","..#.#..",".......","..#.#..","#.....#"],
 [".......",".#...#.",".......",".#...#.","......."]
];
function cacheSites(r,i){
 return dirs.map(d=>i+d).filter(p=>p>width&&p<width*(height-1)&&
   p%width>0&&p%width<width-1&&r.tiles[p]==="#"&&p!==r.search?.at);
}
export function floor(r){
 Object.assign(r,{expedition:1,tiles:Array(width*height).fill("#"),foes:[],seen:[],turn:0,safe:0,fight:null,
   group:[],logs:["Find the golden stairs"],cool:{},charge:r.charge||0,locks:[],runes:[],trail:null});
 const centers=[];
 for(let row=0;row<3;row++)for(let col=0;col<3;col++){
   const x=4+col*9,y=4+row*7;
   centers.push(index(x,y));
   const layout=rooms[pick(r,rooms.length)];
   layout.forEach((line,j)=>[...line].forEach((tile,i)=>r.tiles[index(x+i-3,y+j-2)]=tile));
 }
 // Every room joins an earlier room, plus two loops.
 function join(a,b){
   const d=a<b?(b-a===9?1:width):(a-b===9?-1:-width);
   for(let i=a;i!==b;i+=d)r.tiles[i]=".";
 }
 centers.forEach((a,i)=>{
   if(i)join(a,centers[i-(i<3||i%3&&pick(r,2)?1:3)]);
 });
 join(centers[6],centers[7]);join(centers[4],centers[5]);
 r.pos=centers[6];r.exit=centers[2];r.tiles[r.exit]=">";
 const open=r.tiles.flatMap((t,i)=>t==="."&&!centers.includes(i)&&distance(i,r.pos)>3?[i]:[]);
 for(const t of ["$","$","$","!","!","^","^"])r.tiles[open.splice(pick(r,open.length),1)[0]]=t;
 // Leave two possible cache cells so a later egg placement can reserve one.
 const walls=r.tiles.flatMap((t,i)=>t==="#"&&i>=width&&i<width*(height-1)&&
   i%width>0&&i%width<width-1&&distance(i,r.pos)>3&&
   dirs.some(d=>r.tiles[i+d]===".")&&!dirs.some(d=>r.tiles[i+d]==="$")&&
   cacheSites(r,i).length>=2?[i]:[]);
 r.tiles[walls[pick(r,walls.length)]]="?";
 W.sites(r,open);
 const mob=(n,c,mini=false)=>r.foes.push(enemy(r,n,centers[c],mini));
 mob(pick(r,5),3);mob(3+pick(r,6),7);mob(pick(r,9),1);
 mob(pick(r,100)<4?10:pick(r,8),0);
 if(r.floor===3||pick(r,100)<6)mob(9,4,true);
 if(r.floor===5)mob(11,2);
 if(r.floor===2||r.floor===4){
   r.runes=[centers[8],centers[5]];
   if(pick(r,2))r.runes.reverse();
   r.runes.forEach((p,i)=>r.tiles[p]=String(i+1));
   r.logs=["Optional rune cache · touch I before II"];
 }
 if(r.floor===4)r.foes[1].mandatory=true;
 const reached=new Set([r.pos]);
 for(const i of reached)for(const d of dirs)if(r.tiles[i+d]&&r.tiles[i+d]!=="#")reached.add(i+d);
 if(!reached.has(r.exit)||!centers.every(i=>reached.has(i)))throw Error("Disconnected expedition");
 Spikes.place(r,width);
 reveal(r);
}
export function encounter(g,e){
 const r=g.run;
 r.fight=e.pos;r.group=[e.pos];r.failures=0;r.part=0;r.intro=true;
 if(!e.mini&&e.kind!==2&&!e.mandatory&&e.species%12!==10&&pick(r,100)<25){
   const extra=r.foes.filter(a=>a!==e&&a.kind!==2&&!a.mini&&!a.mandatory&&distance(a.pos,e.pos)<11);
   r.group.push(...extra.slice(0,1+pick(r,2)).map(a=>a.pos));
 }
 for(const a of group(r))journal(g).book[a.species]??={wins:0,tests:[]};
 return "Battle";
}
export const group=r=>r.group.map(p=>r.foes.find(e=>e.pos===p)).filter(Boolean);
export const required=e=>e.kind===2||e.mandatory||e.mini&&!e.wandering;
export function spikeTick(g,delta,fx){
 const r=g.run;
 const msg=Spikes.advance(r,delta,width,()=>R.derived(g).hp,e=>reward(g,e),fx);
 if(msg){reveal(r);r.logs.unshift(msg)}
 return msg;
}
export function step(g,d){
 const r=g.run;
 if(!r||r.fight||![0,...dirs,width+1,width-1,-width+1,-width-1].includes(d))return "";
 const next=r.pos+d,t=r.tiles[next];
 if(!t)return "";
 if(distance(r.pos,next)===2&&[Math.sign(d)*width,d-Math.sign(d)*width].some(a=>r.tiles[r.pos+a]==="#"))return "";
 if(t==="#"){
   const egg=S.search(r,next,width,now());
   return egg===undefined?"":S.tiers[egg]+" egg!";
 }
 const hit=r.foes.find(e=>e.pos===next);
 if(hit)return encounter(g,hit);
 r.turn++;
 if(d)r.trail=r.pos;
 r.pos=next;reveal(r);
 let msg=W.gather(r,distance);
 if(t==="$"||t==="?"){
   const hidden=t==="?";
   r.gold+=6;
   if(!r.pack)r.herbs++;
   else{
     // Use a separate roll so the existing gear and egg sequence is unchanged.
     const roll=((Math.imul(next+1,2654435761)^r.seed)>>>0)/4294967296;
     if(roll<.20){r.herbs++;msg+=" Herb ·"}
     else if(roll<.32){
       const key=roll<.28?"potions":"ether";
       r.bottles[key]++;msg+=key==="ether"?" Sealed ether ·":" Sealed potion ·";
     }
   }
   msg+=" "+W.cargo(r,hidden?2:pick(r,2))+" · 6 gold";
   msg+=D.loot(g,"chest",R.derived(g).luck,hidden);
   if(hidden){
     tally(r,"secret");
     const sites=cacheSites(r,next);
     if(sites.length)r.tiles[sites[pick(r,sites.length)]]="$";
   }
   r.tiles[next]=".";
 }else if(t==="1"||t==="2"){
   if(t==="2"&&r.locks.length){tally(r,"rune");r.gold+=14;msg="Rune cache · 14 gold";r.tiles[next]="."}
   else if(t==="1"){r.locks.push(next);msg="First seal lit · find II";r.tiles[next]="."}
   else msg="Find rune I first";
 }else if(Spikes.plate(t)){
   msg+=Spikes.player(r,width,R.derived(g).hp);
   reveal(r);
 }
 if(r.safe>0)r.safe--;
 else for(const e of r.foes){
   if(e.kind===2||e.mandatory||e.mini&&r.floor===3)continue;
   const n=e.species%12,range=r.sneak?1:2+n%3;
   const delta=distance(e.pos,r.pos);
   if(delta===1&&!r.sneak)return encounter(g,e);
   if(r.turn%(1+n%3))continue;
   const options=dirs.map(a=>a+e.pos).filter(i=>(r.tiles[i]==="."||Spikes.plate(r.tiles[i]))&&i!==r.pos&&!r.foes.some(a=>a.pos===i));
   if(!options.length)continue;
   if(delta<=range)e.pos=options.sort((a,b)=>distance(a,r.pos)-distance(b,r.pos))[0];
   else if(n%3===0)e.pos=options[pick(r,options.length)];
   else if(n%3===1)e.pos=options.sort((a,b)=>distance(a,e.home)-distance(b,e.home))[0];
   else e.pos=options.find(i=>Math.abs(i-e.pos)===1)??e.pos;
   msg+=Spikes.foe(r,e,target=>reward(g,target));
 }
 if(msg)r.logs.unshift(msg.trim());
 return msg.trim();
}
export function intent(e){
 if(e.lessonCounter)return "Twin blades";
 if(e.kind===2){
   if(e.species===35&&e.turn%3===1&&e.pillars)return "Bone surge";
   if(e.species===47&&e.turn%3===1)return "Hammer fall";
   if(e.species===59&&e.turn%2)return "Twin blades";
   if(e.species===71&&e.phase===2)return "Skyfire";
 }
 return e.turn%3===2?"Heavy strike":e.phase===2?"Frenzy":e.species%2?"Slash":"Pounce";
}
export const canFlee=r=>!group(r).some(required);
function reward(g,e){
 const r=g.run,j=journal(g),id=e.species,boss=e.kind===2;
 const record=j.book[id]??={wins:0,tests:[]};record.wins++;
 r.foes=r.foes.filter(a=>a!==e);
 r.group=r.group.filter(p=>p!==e.pos);
 r.fight=r.group[0]??null;
 r.gold+=(8+e.lv)*(boss?4:1);r.xp+=boss?12:3;
 r.kills.push(3*r.world+e.kind);
 if(e.mini)tally(r,"mini");
 if(e.species%12>=8)tally(r,"investigate");
 let msg=names[id]+" defeated · "+W.cargo(r,boss?2:pick(r,2));
 const honor=(title,slot)=>{
   if(j.titles.includes(title)||r.honors?.includes(title))return;
   (r.pack?(r.honors??=[]):j.titles).push(title);
   (r.pack?r.items:g.gear).push({...W.item(title,slot,3,r.world),unique:true});
   msg+=" · "+title;
 };
 if(record.wins>=threshold(id)[4])honor(names[id]+" Master",7);
 if(id%12===10)honor(names[id]+" Seeker",10);
 if(boss){
   recordTrophy(g,r,e,record.wins);
   if(!j.heads.includes(r.world)){
     if(r.pack)r.head=true;
     else j.heads.push(r.world);
     (r.pack?(r.honors??=[]):j.titles).push(names[id]+" Slayer");
     msg+=" · Trophy earned · "+W.cargo(r,1,3);
   }
   const ticket=D.rand(r);
   msg+=D.equipmentDrop(g,"boss",ticket);
   if(ticket<.05){
     const pieces=[D.relics[r.world],names[id]+" Plate",names[id]+" Crest"];
     const pool=pieces.flatMap((name,i)=>Array(j.relics.includes(name)?1:5).fill(i));
     const i=pool[pick(r,pool.length)];
     if(i!==0){
       r.items.push({...W.item(pieces[i],i===1?1:7,3,r.world),unique:true});
       msg+=" · "+pieces[i];
     }
   }
   if(r.floor===5){
     const tier=S.defeat(g.sanctuary,r,e,()=>D.rand(r),now());
     if(tier!==undefined)msg+=" · "+S.tiers[tier]+" egg!";
   }
 }else msg+=D.loot(g,e.mini?"mini":id%12>=8?"elite":"regular",R.derived(g).luck);
 return msg;
}
export function act(g,id,turn,lesson){
 const r=g.run,e=D.enemy(r);
 if(!e)return;
 const bag=r.pack||g,p=R.derived(g),j=journal(g),ult=ultimates[j.ultimate];
 const a=arts[id],targets=group(r);
 if(id>=0&&(!a||!g.moves.includes(id)||r.mp<a[1]||r.cool[id]))return;
 if(id===-2&&!canFlee(r)||id===-3&&!bag.potions||id===-4&&!bag.ether||id===-9&&(g.total<ult[2]||r.charge<100))return;
 if(id<0&&![-1,-2,-3,-4,-5,-6,-7,-9].includes(id))return;
 if(turn)Object.assign(turn,{id,hits:[],replies:[],hp:r.hp,mp:r.mp,max:p.hp,mana:p.mp});
 r.intro=false;
 if(id===-2&&D.rand(r)<.45+.2*r.failures++){
   r.fight=null;r.group=[];r.safe=4;
   return {msg:"Escaped · four safe steps"};
 }
 for(const k of Object.keys(r.cool))r.cool[k]=Math.max(0,r.cool[k]-1);
 if(a){r.mp-=a[1];if(a[6])r.cool[id]=a[6]}
 const defend=[-6,3,6,17].includes(id),counter=[-7,7].includes(id);
 const element=id===-9?ult[1]:a?.[2]||0;
 let hit=0,hurt=0,heal=0,phase=false,weak=false,messages=[];
 if(id===-2)messages.push("Escape failed · odds improved");
 if(id===-3){bag.potions--;heal=30}
 if(id===-4){bag.ether--;r.mp=p.mp}
 if(defend)r.mp=Math.min(p.mp,r.mp+5);
 if([2,6,16].includes(id))heal=p.magic+9+mastery(g,id);
 if(id===-9)r.charge=0;
 const power=id===-9?3.5:id===-1?1:id===-5?1.7:id===-7?(intent(e)==="Twin blades"?2.6:1.1):a?.[3]||0;
 if(turn)Object.assign(turn,{element,power,name:a?.[0]||({1:'Attack',2:'Escape failed',3:'Potion',4:'Ether',5:'Heavy',6:'Defend',7:'Counter',9:ult[0]})[-id]});
 if(power)for(const target of [4,8,12,-9].includes(id)?targets:[e]){
   const rec=j.book[target.species];
   if(!rec.tests.includes(element))rec.tests.push(element);
   const strong=element===weakness(target);
   if(element===resist(target))messages.push("Resisted");
   weak||=strong;
   const mod=strong?1.5:element===resist(target) ? .65 : 1;
   const critical=D.rand(r)<p.crit;
   let damage=Math.ceil((element?p.magic:p.atk)*power*mod*(a?1+.05*(mastery(g,id)-1):1)*(critical?1.6:1));
   if(target.shield){
     if(id===-5||counter){target.shield=false;messages.push("Shield shattered")}
     else damage=Math.ceil(damage*.45);
   }
   if(target.pillars&&r.part===1){target.pillars--;messages.push("Pillar broken");damage=0;if(!target.pillars)r.part=0}
   if(target.heads.length&&target.heads[r.part]){
     target.heads[r.part]=false;messages.push("Head "+(r.part+1)+" severed");
   }
   if(target.phase===2&&target.species===47)damage=Math.ceil(damage*1.3);
   const before=target.hp;
   target.hp=Math.max(0,target.hp-damage);
   if(target.kind===2&&target.phase===1&&target.hp<=target.max/2){
     target.hp=Math.ceil(target.max/2);target.phase=2;target.shield=false;
     phase=true;messages.push(["Berserk","Spirit form","Venom crown","Armor shattered","Demon unleashed","Airborne"][r.world]);
   }
   turn?.hits.push({pos:target.pos,damage:before-target.hp,hp:target.hp,critical,strong,phase:target.phase,shield:target.shield});
   hit+=before-target.hp;
   if(!target.hp)messages.push(lesson?lesson.victory(r,target):reward(g,target));
 }
 if(id===5)heal=Math.ceil(hit/2);
 r.hp=Math.min(p.hp,r.hp+heal);
 if(turn)Object.assign(turn,{after:r.hp,mpAfter:r.mp,guard:defend,phase});
 for(const foe of group(r)){
   const move=intent(foe),before=foe.hp;
   const multiplier=({"Hammer fall":3,"Bone surge":1+foe.pillars,"Twin blades":2.2,"Heavy strike":1.8,Skyfire:1.6,Frenzy:1.35})[move]||1;
   if(foe.heads.length&&foe.turn%2===1)foe.hp=Math.min(foe.max,foe.hp+foe.heads.filter(Boolean).length*2);
   const blocked=defend ? .18 :counter?(move==="Twin blades"?0:.65):id===-5?1.28:1;
   const dodge=!lesson&&D.rand(r)<p.dodge;
   const damage=dodge?0:Math.ceil(Math.max(1,(4+foe.lv*.7)*(foe.force||1)*multiplier-p.armor*.6)*blocked);
   hurt+=damage;
   turn?.replies.push({pos:foe.pos,move,damage,dodge,block:!dodge&&blocked<1,regen:foe.hp-before,hp:Math.max(0,r.hp-hurt)});
   foe.turn++;
 }
 r.charge=Math.min(100,r.charge+(hit?12:0)+(weak?18:0)+((defend||counter)&&r.fight?18:0));
 r.hp-=hurt;
 if(r.hp<=0&&lesson)lesson.rescue(r);
 if(r.hp<=0)return {msg:D.finish(g,"death"),hurt,hit};
 if(!r.fight){r.safe=2;r.cool={}}
 const msg=[weak?"Weakness!":"",...messages].filter(Boolean).join(" · ");
 r.logs.unshift(msg||"Your turn");
 return {msg,hit,hurt,heal,phase};
}
