import {discover} from "./guide-data.mjs";
import * as Gifts from "./divine-weapons.mjs";
import {state as craftState} from "./workshop.mjs";
import {restore} from "./heirlooms.mjs";
const guideMode=new URLSearchParams(location.search).get("guide");
globalThis.guidePreview=guideMode==="book"||guideMode==="new";
const restoration=new URLSearchParams(location.search).get("restoration");
globalThis.legacyGallery=restoration==="gallery";
const light=new URLSearchParams(location.search).get("light");
if(["floor","gallery","armory"].includes(light))globalThis.shrinePreview=light;
const steps=new URLSearchParams(location.search).get("steps")==="1";
const awakening=new URLSearchParams(location.search).get("awakening")==="new";
const styling=new URLSearchParams(location.search).get("style");
const valley=new URLSearchParams(location.search).get("valley");
const samples={dawn:[0,1,"Blossom"],day:[1,2,"Clear"],night:[3,2,"Fireflies"],dusk:[2,3,"Leaves"],snow:[3,0,"Snow"],rain:[1,2,"Rain"]};
if(Object.hasOwn(samples,valley)){
 const [phase,season,sky]=samples[valley];globalThis.riversideDemo={phase,season,sky};
}
import {item,patterns} from "./workshop.mjs";
const duel=/^#duel-(solo|party|finish|boss|loss)$/.exec(location.hash)?.[1];
import * as Chapter from "./chapter.mjs";
const story=new URLSearchParams(location.search).get("chapter");
const demo=["arrival","builder","keeper"].includes(story);
import {state as guildState} from "./guild-life.mjs";
const guest=new URLSearchParams(location.search).get("guild");
const guild=["trainee","veteran"].includes(guest);
import {residenceFixture} from './home-fixture.mjs';
import * as D from "./dungeon.js";
import * as X from "./expedition.mjs";
import * as S from "./sanctuary/model.mjs";
const boss=/^#boss([0-5])$/.exec(location.hash);
import {fill,claim} from "./rules.js";
import {quote,commit} from "./divine.mjs";
import {start as trialStart} from "./sentinel.mjs";
import {journal as trialJournal,recordTurn} from "./sentinel-record.mjs";
const benchmark=["intervention","rematch"];
import {roster} from "./domains.mjs";
const trialGuests=roster.flat().map(m=>m.id).concat("ascendant","finale");
const domainIndex=id=>id==="ascendant"?7:id==="finale"?6:Math.max(0,Math.floor(trialGuests.indexOf(id)/6));
function seedTrials(game,count){
  // Isolated, prior-month trials leave today's real guest allowance ready for review.
  const write=p=>Object.assign(game,p);
  for(let j0=0;j0<(count>=42?count:count%6);j0++){
    const all=count>=42,stat=all?Math.floor(j0/6):Math.floor(count/6),i=j0%6;
    const time=Date.now()-((all?count:count%6)-j0)*36*M.day;
    const q={...M.templates.find(t=>t.stat===stat),id:"previous-"+j0,completed:time-100,deadline:time,eligible:true};
    game.monthly.history.push(q);
    const intent=quote(game,time,stat,q.id,"fixture-"+j0);
    commit(game,time,intent,write);
    game.divine.active=trialJournal({...game.divine.active,battle:trialStart(game,intent.request,i,stat)});
    for(let j=0;j<60&&game.divine.active;j++){
      const b=game.divine.active.battle;
      const id=b.phase!=="turn"?"begin":b.assisted&&b.empowered===2?"titan":"attack";
      write(recordTurn(game,"active",intent.request,b,id,time+j).patch);
    }
    game.divine.pending=null;
  }
}
function prepareTrial(game,scenario){
  // Walk a real trial to the last safe turn in a previous calendar month.
  const time=Date.now()-35*M.day,q=game.monthly.history[0];
  q.completed=time-M.day;q.deadline=time;
  const intent=quote(game,time,0,q.id,"local-benchmark");
  commit(game,time,intent,patch=>Object.assign(game,patch));
  game.divine.active=trialJournal({...game.divine.active,battle:trialStart(game,intent.request)});
  for(let i=0;i<26&&game.divine.active;i++){
    const b=game.divine.active.battle;
    if(scenario==="intervention"&&b.turn===17)break;
    const action=b.phase!=="turn"?"begin":!b.assisted?"brace":b.empowered===2?"titan":"attack";
    Object.assign(game,recordTurn(game,"active",intent.request,b,action,time+i).patch);
  }
  game.divine.pending=null;
}
import * as M from "./monthly.mjs";
import * as W from "./weekly.mjs";
const archive=new URLSearchParams(location.search).get("archive");
const activity=new URLSearchParams(location.search).get("activity");
const monthly=new URLSearchParams(location.search).get("monthly");
const weekly=new URLSearchParams(location.search).get("weekly")==="1";
const dailyMode=new URLSearchParams(location.search).get("daily");
const daily=dailyMode==="1"||dailyMode==="draw";
const target=new URLSearchParams(location.search).get("enemy");
const duelId=/^(?:[0-9]|[1-6][0-9]|7[01])$/.test(target)?Number(target):null;
import {samples as weaponSamples} from "./weapon-samples.mjs";
import {named,weapons} from "./weapon-catalog.mjs";
const bagDemo=new URLSearchParams(location.search).get("arsenal");
const chestParams=new URLSearchParams(location.search);
const petDemo=chestParams.get("follower");
const followerDemo=S.species.findIndex((_,i)=>String(i)===petDemo);
const dailyTier=["normal","uncommon","rare","epic","legendary","hatch"].indexOf(chestParams.get("chest"));
const polish=new URLSearchParams(location.search).get("polish");
const rebalance=new URLSearchParams(location.search).get("rebalance");
const spar=duel&&weapons.get(chestParams.get("spar"));
const slot=globalThis.demoSlot=spar?"preview.spar."+spar.id+"."+duel:bagDemo?"preview.weapons."+bagDemo+"."+(chestParams.get("season")||"local")+(boss?"."+boss[1]+"."+(chestParams.get("sample")||0):""):followerDemo>=0?'preview.follower.'+followerDemo:dailyTier>=0?'preview.chest.'+dailyTier+'.'+(chestParams.get('sample')||1):duelId!==null?"enemy.preview":polish?"preview.polish":rebalance?"rebalance."+rebalance:archive?"preview.library."+archive:activity?"preview.activity."+activity:monthly?"preview.monthly."+monthly:weekly?"preview.weekly":dailyMode==="draw"?"preview.sample":daily?"preview.daily":guideMode?"awakening.guide."+guideMode:restoration?"awakening.restore."+restoration:light?"awakening.light."+light:steps?"awakening.steps":awakening?"awakening.preview":styling==="new"?"look.new":styling==="edit"?"look.edit":valley?"river.guest":duel?"duel."+duel:demo?"chapter."+story:guild?"guild."+guest:globalThis.localHouse?"house."+localHouse.id:boss?"phase3.boss."+boss[1]:"realm.guest";
import {milestones,divines,chooseArmor,bossSets,ready as readyArmor,migrateArmor as seedArmor} from "./armor.mjs";
export function seed(game){
 if(awakening||styling==="new")return;
 // Disposable sample of today's pool. Never change the persistent preview hero.
 if(dailyMode==="draw"){
   const source=JSON.parse(localStorage.getItem("preview.daily")||"null");
   if(source?.game)game.templates=source.game.templates;
   game.board=[];
   fill(game);
   localStorage.setItem(slot,JSON.stringify({game,rev:1}));
   return;
 }
 if(guideMode){
   game=S.upgrade(game);
   game.awakening={version:1,status:"skipped"};
   if(guideMode==="book"){
     game.awakening={version:1,status:"active",checkpoint:"restoration",lightStage:"restored",openingSeen:true};
     restore(game);game.awakening.checkpoint="complete";
     game.guide={lore:{gate:true,oath:true},people:[0,1],seen:{hatch:true,quest:true,town:true},queue:[]};
     guildState(game).clock=3;
   }
   if(guideMode==="quest")game.stats[game.board[0].stat].x=99;
   if(guideMode==="tips")for(const id of ["quest","level","town"])discover(game,id);
 }
 if(steps||light||restoration){
   game=S.upgrade(game);
   game.awakening={version:1,status:"active",checkpoint:light?"firstLight":"firstSteps",openingSeen:true};
   if(light==="armory")game.awakening.lightStage="armory";
   if(restoration){game.awakening.checkpoint="restoration";game.awakening.lightStage="restored";guildState(game).clock=3}
   game.companion=S.showcase(game);
   guildState(game);
   Chapter.record(game);
 }
 if(styling==="edit")delete game.expression;
 if(duelId!==null){
   game=S.upgrade(game);
   const world=Math.floor(duelId/12),species=duelId%12;
   game.won=6;game.energy=100;game.lv=world*5+2;
   game.stats.forEach(stat=>stat.lv=world*2+4);
   D.start(game,world,73,X.floor,X.width);
   const r=game.run;
   r.floor=species===11?5:species===9?3:1;X.floor(r);
   const foe=X.enemy(r,species,r.foes[0].pos,species===9);
   r.foes=[foe];X.encounter(game,foe);
   localStorage.setItem(slot,JSON.stringify({game,rev:1}));return;
 }
 if(bagDemo==="chest"){
   const rolls=[.999,.9,.1,.49];globalThis.dailyPreviewRng=()=>rolls.shift()??Math.random();
 }
 const existing=JSON.parse(localStorage.getItem(slot)||"null");
 if(dailyTier>=0){
   const rolls=[[0,.85,.95,.99,.999,0][dailyTier],.999];
   globalThis.dailyPreviewRng=()=>rolls.shift()??Math.random();
   if(!existing){
     game=S.upgrade(game);game.won=3;
     if(dailyTier===5){
       game.sanctuary.serial=1;
       game.sanctuary.slots[0]={uid:1,id:0,tier:0,origin:0,source:"boss",found:Date.now()-7200000,start:Date.now()-7200000,end:Date.now()-100,paid:0};
     }
   }
 }
 if(bagDemo&&!existing){
   game=S.upgrade(game);
   Object.assign(game,{won:6,lv:25,hair:2,dye:4,weaponVersion:1});
   game.stats.forEach(stat=>stat.lv=12);
   const gear=weaponSamples.slice(0,["standard","relics"].includes(bagDemo)?weaponSamples.length:20).map(([name])=>{
     const d=named.get(name);
     return {...item(name,5,d.tier,d.world??5),weaponId:d.id};
   });
   game.gear.push(item("Rime cuirass",1,2,3),item("Reed pendant",7,2,2),item("Briar guard",6,1,0),
     item("Astral cape",10,3,5),item("Hollow helm",0,2,1),...gear, {...gear[6]}, {...gear[6]});
   if(bagDemo==="relics")game.gear=gear.filter(it=>named.get(it.name).group==="relic").map(it=>({...it,unique:true}));
   if(bagDemo==="standard")game.gear=gear.filter(it=>{
     const d=named.get(it.name);return d.seasonal||d.group==="standard";
   });
   else if(["shop","forge","chest","dungeons"].includes(bagDemo)){
     game.gear=[];game.gold=500;game.energy=100;delete game.chest;
   }
   if(["divine","eternity","heirlooms"].includes(bagDemo)||/^legacy\d+$/.test(bagDemo)){
     game.gear=[];game.worn={};craftState(game);
     if(bagDemo==="divine"||bagDemo==="eternity"){
       for(const {key,n} of Gifts.goals)game.sanctuary.progress[key]=n;
       if(bagDemo==="eternity")Gifts.designs.forEach((d,i)=>Gifts.claim(game,i,d.id));
     }else{
       game.role=Number(bagDemo.slice(6))||0;
       game.awakening={status:"active",checkpoint:"restoration",lightStage:"restored"};
       restore(game);game.awakening.checkpoint="complete";game.awakening.showLegacy=true;
       const blade=named.get("Gatekeeper’s practice blade");
       game.gear.push({...item(blade.name,5,0,0),weaponId:blade.id});
     }
   }
   if(bagDemo==="final"){
     game.stats.forEach(stat=>stat.lv=15);
     Object.assign(game,{energy:100,potions:10,ether:8,gold:500,role:0});
     game.awakening={status:"active",checkpoint:"restoration",lightStage:"restored"};
     restore(game);game.awakening.checkpoint="complete";game.awakening.showLegacy=false;
     game.sanctuary.owned["0/0"]={count:1,discovered:Date.now()};game.sanctuary.equipped="0/0";
     game.gear=[];game.worn={6:item("Briar guard",6,1,0)};
     for(const d of weapons.values()){
       if(!["standard","relic"].includes(d.group)&&!d.seasonal)continue;
       const it={...item(d.name,5,d.tier,d.world??0),weaponId:d.id};
       if(d.group==="relic")it.unique=true;
       if(d.id==="frostveil")game.worn[5]=it;else game.gear.push(it);
     }
     for(const {key,n} of Gifts.goals)game.sanctuary.progress[key]=n;
   }
   if(["armor","armor-all","armor-migration"].includes(bagDemo)){
     game.gear=[item("Rime cuirass",1,2,3),item("Reed pendant",7,2,2)];
     game.worn={5:gear[6]};
     game.stats.forEach(s=>s.lv=15);
     if(bagDemo!=="armor-migration"){
       seedArmor(game);
       game.awakening={status:"active",checkpoint:"restoration",lightStage:"restored"};
       restore(game);game.awakening.checkpoint="complete";
       game.energy=100;
       for(const d of readyArmor.slice(0,20)){
         if(["divine","legacy","tutorial"].includes(d.group)){
           for(const p of d.parts)game.armor.seen[p.id]=true;
           continue;
         }
         for(const p of d.parts){
           if((bagDemo==="armor"&&d.art===4&&p.index>=4)||(d.art===6&&p.index===1))continue;
           const it={...item(p.name,p.slot,["Common","Uncommon","Rare","Epic"].indexOf(d.tier),3),armorId:p.id};
           if(d.art===1)game.worn[p.slot]=it;
           else game.gear.push(it);
         }
       }
       game.gear.push(...gear.slice(0,3),{...game.gear[2]});
     }
   }
   if(["armor-season","armor-shop","armor-forge","armor-boss"].includes(bagDemo)){
     game.gear=[];game.worn={};game.gold=500;game.energy=100;
     seedArmor(game);
     craftState(game).stock=Object.fromEntries(Array.from({length:18},(_,i)=>[i,50]));
     for(const d of readyArmor){
       if(!["standard","seasonal"].includes(d.group))continue;
       if(bagDemo==="armor-season"){
         for(const p of d.parts){
           game.armor.seen[p.id]=true;
           const it={...item(p.name,p.slot,["Common","Uncommon","Rare","Epic"].indexOf(d.tier),0),armorId:p.id};
           if(d.id==="the-verdant-phoenix")game.worn[p.slot]=it;
           if(["sakura-ronin","the-harvest-horror","spartan","the-keeper-of-the-longest-night"].includes(d.id))game.gear.push(it);
         }
         if(d.id==="the-verdant-phoenix"){
           const w=named.get(d.visual.weapon);
           game.worn[5]={...item(d.visual.weapon,5,w.tier,w.world??0),weaponId:w.id};
         }
       }else if(d.id==="village-sentinel")for(const p of d.parts.slice(0,5))game.armor.seen[p.id]=true;
     }
   }
   if(["armor-vault","armor-book","armor-win","armor-king","armor-loss"].includes(bagDemo)){
     game.gear=[];game.worn={};seedArmor(game);
     if(!boss)for(const [i,pool] of bossSets.entries()){
       X.journal(game).book[12*i+11]={wins:1};
       for(const d of pool)for(const p of d.parts){
         if(bagDemo==="armor-book"&&(d!==pool[0]||p.index>1))continue;
         game.armor.seen[p.id]=true;
         if(d.family==="Sovereign")game.gear.push({...item(p.name,p.slot,3,i),armorId:p.id});
       }
     }
   }
   if(["armor-divine","armor-final"].includes(bagDemo)){
     game.gear=[];game.worn={};game.stats.forEach(s=>s.lv=15);
     game.awakening={status:"active",checkpoint:"restoration",lightStage:"restored"};
     restore(game);game.awakening.checkpoint="complete";craftState(game);seedArmor(game);
     for(const m of milestones)game.sanctuary.progress[m.key]=m.n;
     if(bagDemo==="armor-final"){
       Gifts.designs.forEach((d,i)=>Gifts.claim(game,i,d.id));
       divines.forEach((d,i)=>chooseArmor(game,i,d.id));
       for(const d of readyArmor)for(const p of d.parts)game.armor.seen[p.id]=true;
     }
   }
   if(bagDemo==="migration"){
     delete game.weaponVersion;
     game.gear=[item("Bone Main hand",5,2,1),item("Briar sabre",5,1,0),item("Rime cuirass",1,2,3)];
     game.worn[5]={...item("Hellglass",5,2,4),unique:true};
   }
 }
 if(polish&&!existing){
   game=S.upgrade(game);
   Object.assign(game,{hair:2,dye:4,herbs:8,energy:95,won:6,potions:6,ether:4});
   game.worn[5]=item("Briar blade",5,1,0);
   game.gear.push(item("Rime helm",0,2,3),item("Hollow cowl",0,3,1),item("Astral cape",10,2,5));
   game.sanctuary.owned["0/0"]={count:1,discovered:Date.now()};
   game.sanctuary.equipped="0/0";game.sanctuary.dust=75;
 }
 if(rebalance&&!existing){
   game=S.upgrade(game);
   game.energy=100;game.won=6;game.potions=10;game.ether=6;
   game.potionPlan={potions:3,ether:1};
   game.stats.forEach(s=>s.lv=4);
   game.worn[5]=item("Briar blade",5,1,0);
   game.worn[1]=item("Briar tunic",1,1,0);
   X.journal(game).book[0]={wins:2,tests:[]};
   if(rebalance.startsWith("spikes")){
     D.start(game,0,73,X.floor,X.width);
     const r=game.run,p=r.pos,w=X.width;
     game.sanctuary.owned["0/0"]={count:1,discovered:Date.now()};
     game.sanctuary.equipped="0/0";
     r.trail=p-1;
     if(rebalance!=="spikes-natural"){
       r.tiles=r.tiles.map(t=>t==="!"||t==="^"?".":t);
       r.spikes={floor:1,time:0,offsets:{}};
       for(const [step,offset] of [[1,0],[2,0],[-w-2,0],[-w-1,3250],[w+2,0]]){
         r.tiles[p+step]="!";r.spikes.offsets[p+step]=offset;
         delete r.nodes[p+step];
       }
       if(rebalance==="spikes-enemy"){
         const e=X.enemy(r,0,p+w+2);e.hp=1;r.foes.push(e);
       }
       if(rebalance==="spikes-one")r.hp=1;
     }
   }
   if(rebalance==="danger"||rebalance==="defeat"){
     D.start(game,0,73,X.floor,X.width);
     const r=game.run;
     r.hp=1;r.gold=45;r.bottles.potions=1;
     X.encounter(game,r.foes[0]);
   }
 }
 if(boss&&(["armor-boss","armor-win","armor-loss","armor-king"].includes(bagDemo)||/^relic\d+$/.test(bagDemo))&&existing)return;
 if(!duel&&existing&&(!boss||existing.game.run?.fight))return;
 if(archive){
   if(["sanctum","blessing","favor",...trialGuests,"sentinel",...benchmark].includes(archive)){
     game.divineCalling={version:1,stage:"open"};
     game=S.upgrade(game);game.sanctuary.owned["0/0"]={count:1,discovered:Date.now()};game.sanctuary.equipped="0/0";
   }
   if(archive==="calling"||archive==="late"){
     const t=Date.now()-(archive==="late"?34:7)*M.day;
     M.configure(game,0,{...M.templates[0],diff:1},t);
     for(let i=0;i<16;i++)M.record(game,{id:"sample-"+i,activity:"0|strength training",amount:1,kind:1,unit:"sessions"},Date.now()-20000+i);
   }
   if(["blessing","favor",...trialGuests,"sentinel",...benchmark].includes(archive)){
     game.sanctumVisit={version:1,discovered:true,crossed:true};
     for(let i=0;i<14;i++){
       const t=M.templates[i],completed=Date.now()-M.day*(2+i*16);
       M.state(game).history.push({...t,id:"preview-"+i,original:{...t},diff:i%4,completed,deadline:completed+M.day,eligible:true});
     }
     if(trialGuests.includes(archive))seedTrials(game,archive==="finale"?42:trialGuests.indexOf(archive));
     if(benchmark.includes(archive))prepareTrial(game,archive);
     if(archive==="favor")game.monthly.usedPeriod=M.blessing(game,Date.now()).period;
   }
   const n=archive==="full"?12:archive==="middle"?3:0;
   game.total=n*28;
   game.dailyLog.history={};
   for(let i=1;i<=n*8;i++)game.dailyLog.history[new Date(Date.now()-i*M.day).toISOString().slice(0,10)]={completed:i%2?3:4};
   for(let i=0;i<n;i++){
     const t=M.templates[[0,6,4,7,8,10][i%6]];
     M.state(game).history.push({...t,id:"example-"+i,original:{...t,...(i===2?{activity:"Run the woodland trails along the river before sunrise"}:{})},diff:i%4,completed:Date.now()-(i*22+2)*M.day,eligible:i%3!==1});
   }
 }
 if(activity){
   const t=Date.now(),finale=activity==="final",strength=activity==="strength"||finale;
   game.board=[4,0,1,3,8].map(i=>({...game.templates[i]}));
   const session={activity:"0|strength training",kind:1,unit:"sessions"};
   M.configure(game,0,{...M.templates[strength?0:4],diff:1},t-14*M.day);
   if(strength)M.record(game,{...session,id:"prior",amount:finale?12:7},t-8*M.day);
   W.configure(game,0,{...W.templates[strength?0:4],kind:1,target:4,unit:"sessions",diff:1},t);
   if(strength)M.record(game,{...session,id:"recent",amount:2},t);
   if(finale){
     for(const id of [0,1,3,8])claim(game,id,game.day);
     for(const [i,index] of [[1,6],[2,12]]){
       const q={...W.templates[index],diff:1};
       W.configure(game,i,q,t);
       W.record(game,{id:"done"+i,activity:W.key(q),amount:q.target,kind:q.kind,unit:q.unit},t);
     }
     M.record(game,{...session,id:"last",amount:1},t);
   }
 }
 if(monthly==="late"||monthly==="1"){
   const t=Date.now()-(monthly==="late"?34:7)*M.day;
   M.configure(game,0,{...M.templates[0],diff:1},t);
   M.record(game,{id:"example",activity:"0|strength training",amount:8,kind:1,unit:"sessions"},t+M.day);
 }
 if(globalThis.localHouse){
   game=residenceFixture(game,localHouse.id);
 }
 if(followerDemo>=0){
   game=S.upgrade(game);game.won=6;game.energy=100;
   for(let i=0;i<18;i++)for(let t=0;t<5;t++)game.sanctuary.owned[i+"/"+t]={count:1,discovered:Date.now()};
   game.sanctuary.equipped=followerDemo+"/2";
 }
 if(valley){
   game=S.upgrade(game);
   game.sanctuary.owned["0/0"]={count:1,discovered:Date.now()};
   game.sanctuary.equipped="0/0";
 }
 if(duel){
   game=S.upgrade(game);
   game.won=6;game.energy=100;game.potions=10;game.ether=8;
   game.stats.forEach(stat=>stat.lv=duel==="boss"?12:5);
   game.worn[5]=item("Ember sabre",5,3,4);
   if(spar){
     if(spar.group==="legacy"){
       game.role=[...weapons.values()].filter(d=>d.group==="legacy").indexOf(spar);
       game.awakening={status:"active",checkpoint:"restoration",lightStage:"restored"};
       restore(game);game.awakening.checkpoint="complete";game.awakening.showLegacy=true;
     }else{
       game.role=spar.classes[0];
       game.worn[5]={...item(spar.name,5,spar.tier,spar.world??0),weaponId:spar.id};
     }
   }
   if(!spar)game.workshop.placed.effect=4*patterns.length+patterns.findIndex(a=>a[2]==="effect");
   game.sanctuary.owned["0/0"]={count:1,discovered:Date.now()};
   game.sanctuary.equipped="0/0";
   game.moves=[1,13,4,2];game.known.push(13,4);
   D.start(game,duel==="boss"?3:0,73,X.floor,X.width);
   const r=game.run;
   if(duel==="boss"){
     r.floor=5;X.floor(r);r.pos=r.exit-1;X.reveal(r);
     const boss=r.foes.find(e=>e.kind===2);
     boss.turn=1;boss.hp=Math.ceil(boss.max*.5)+6;
     X.encounter(game,boss);
   }else{
     const ids=duel==="party"||duel==="finish"?[5,6,7]:[4];
     const foes=ids.map((id,i)=>X.enemy(r,id,r.foes[i].pos));
     r.foes.splice(0,foes.length,...foes);
     X.encounter(game,foes[0]);r.group=foes.map(e=>e.pos);
     for(const foe of foes){
       foe.hp=foe.max=spar?450:96;
       X.journal(game).book[foe.species]={wins:0,tests:[]};
     }
     if(duel==="finish")foes[0].hp=1;
     if(duel==="loss")r.hp=1;
   }
 }
 if(demo){
   game=S.upgrade(game);
   const n=story==="arrival"?0:story==="builder"?4:6;
   Object.assign(game,{won:n,depth:n*5,gold:1800,herbs:22,ether:12,potions:12});
   const j=X.journal(game);
   j.plaques={};
   for(let i=0;i<n;i++){
     j.heads.push(i);j.book[i*12+11]={wins:1,tests:[]};
     j.plaques[i]={first:game.day,best:10+i};
   }
   for(let i=0;i<n;i++)Chapter.decision(game,i,i%2);
   if(n===6)for(let i=0;i<11;i++)Chapter.build(game,i);
   guildState(game).clock=1;
 }
 if(guild){
   game=S.upgrade(game);
   const s=guildState(game),v=guest==="veteran";
   Object.assign(game,{depth:v?30:1,won:v?6:0,herbs:20,potions:20,ether:20});
   Object.assign(s,{rank:v?6:0,rep:v?500:10});
   if(v)s.people.forEach((p,i)=>p.xp=i%2?32:18);
   game.sanctuary.owned["0/0"]={count:1,discovered:Date.now()};
   game.sanctuary.equipped="0/0";
 }
 if(boss||location.hash==="#explore"||location.search==="?run=main"){
   game=S.upgrade(game);
   game.won=6;game.energy=100;game.potions=12;
   game.sanctuary.owned["0/0"]={count:1,discovered:Date.now()};
   if(followerDemo<0)game.sanctuary.equipped="0/0";
   if(boss){
     const w=Number(boss[1]);
     game.stats.forEach(stat=>stat.lv=3+w*2);
     D.start(game,w,73,X.floor,X.width);
     const r=game.run;r.floor=5;X.floor(r);r.pos=r.exit-1;X.reveal(r);
     S.placeWall(game.sanctuary,r,X.width,()=>D.rand(r));
     X.encounter(game,r.foes.find(e=>e.kind===2));
     if(["armor-boss","armor-win","armor-loss","armor-king"].includes(bagDemo)||/^relic\d+$/.test(bagDemo)){
       game.gear=[];game.worn={};game.weaponSeen={};
       const target=D.enemy(r);
       Object.assign(target,{phase:2,hp:1,shield:false,pillars:0});
       r.foes=[target];r.hp=180;
       if(["armor-win","armor-king"].includes(bagDemo)){r.pos=r.exit;r.hp=Math.min(r.hp,100)}
       if(bagDemo==="armor-king")for(const p of bossSets[w][3].parts){
         game.armor.seen[p.id]=true;game.armor.look[p.slot]=p.id;
       }
       if(bagDemo==="armor-loss"){
         D.equipmentDrop(game,"boss",.8);
         const guard=X.enemy(r,0,target.pos);
         Object.assign(guard,{hp:500,max:500,force:100,mandatory:true});
         r.foes=[guard];r.hp=1;X.encounter(game,guard);
       }
     }
   }
 }
 localStorage.setItem(slot,JSON.stringify({game,rev:1}));
}
export async function enter(){
 if(bagDemo&&!boss){
   if(bagDemo==="chest"||bagDemo==="final")return;
   const button=document.createElement("button");
   button.dataset.a="go "+(bagDemo==="armor-divine"?"hall":bagDemo==="armor-book"?"bestiary":bagDemo==="armor-shop"?"shop":bagDemo==="armor-forge"?"forge":["divine","eternity"].includes(bagDemo)?"divine":["shop","forge","dungeons"].includes(bagDemo)?bagDemo:"inventory");
   document.querySelector("#app").append(button);button.click();
   if(bagDemo==="armor-vault"){
     await new Promise(resolve=>setTimeout(resolve,250));
     for(const action of ["armor tab 2","armor filter 5"]){
       const selector='[data-a="'+action+'"]';
       for(let i=0;i<60&&!document.querySelector(selector);i++)await new Promise(requestAnimationFrame);
       document.querySelector(selector)?.click();
       await new Promise(resolve=>setTimeout(resolve,120));
     }
   }
   button.remove();return;
 }
 if(["inventory","pets","stores","shop","alchemy","dungeons"].includes(polish)){
   const button=document.createElement("button");button.dataset.a="go "+polish;
   document.querySelector("#app").append(button);button.click();return;
 }
 if(rebalance&&!rebalance.startsWith("spikes")){
   const button=document.createElement("button");
   button.dataset.a=new URLSearchParams(location.search).get("place")==="house"?"go residence":"go dungeons";
   document.querySelector("#app").append(button);button.click();return;
 }
 if(archive==="calling"&&!JSON.parse(localStorage.getItem(slot))?.game.divineCalling)return;
 if(archive){
   document.querySelector('[data-a="go town"]').click();
   await new Promise(resolve=>setTimeout(resolve,90));
   document.querySelector("#archiveDoor").click();
   if(trialGuests.includes(archive)||archive==="sentinel"||benchmark.includes(archive)){
     const waitFor=async selector=>{
       for(let i=0;i<240;i++){
         const el=document.querySelector(selector);if(el)return el;
         await new Promise(resolve=>setTimeout(resolve,80));
       }
     };
     (await waitFor("#sanctum"))?.click();
     await waitFor("#passage");
     while(document.querySelector("#passage"))await new Promise(resolve=>setTimeout(resolve,120));
     if(document.querySelector("#guide")?.textContent==="Map"){
       document.querySelector("#guide").click();
       document.querySelectorAll(".bridges button")[domainIndex(archive)]?.click();
     }
   }
   return;
 }
 if(weekly||monthly){
   document.querySelector('[data-a="go board"]')?.click();
   await new Promise(resolve=>setTimeout(resolve,60));
   document.querySelector(monthly?'[data-a="tabMonthly"]':'[data-a="tabWeekly"]')?.click();
 }
 if(activity||daily)document.querySelector('[data-a="go board"]')?.click();
 if(styling==="edit"){
   document.querySelector('[data-a="go character"]').click();
   await new Promise(resolve=>setTimeout(resolve,50));
   document.querySelector('[data-a="go appearance"]').click();
   return;
 }
 if(demo&&location.hash!=="#town"){
   const click=a=>document.querySelector('[data-a="'+a+'"]')?.click();
   click("go journal");
   await new Promise(resolve=>setTimeout(resolve,40));
   if(story==="builder")click("go projects");
   else (document.querySelector('[data-a^="book read "]')||document.querySelector('[data-a="go chronicle"]')).click();
   return;
 }
 if(guild&&location.hash==="#hall"){
   document.querySelector('[data-a="go town"]').click();
   await new Promise(resolve=>setTimeout(resolve,100));
   document.querySelectorAll(".post")[2].click();
   return;
 }
 if(globalThis.localHouse){
   const b=document.createElement("button");
   b.dataset.a="go residence";document.querySelector("#app").append(b);b.click();
   return;
 }
 if(rebalance?.startsWith("spikes")||duelId!==null||duel||boss||location.hash==="#explore"){
   document.querySelector('[data-a="go dungeons"]').click();
   await new Promise(resolve=>setTimeout(resolve,50));
   const resume=document.querySelector('[data-a="resume"]');
   if(resume)resume.click();
   else if(!boss){
     document.querySelector('[data-a="start 0"]').click();
     await new Promise(resolve=>setTimeout(resolve,50));
     document.querySelector('[data-a="depart 0"]').click();
   }
 }
}
