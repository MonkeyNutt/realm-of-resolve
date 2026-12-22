// Guild records are additive. Period keys come from the save's monotonic local day.
export const ranks=["F Initiate","E Wayfarer","D Adventurer","C Vanguard","B Knight","A Champion","S Hero","SS Legend","SSS Mythic","EX Paragon of Resolve"];
export const bonds=["Stranger","Acquaintance","Friend","Trusted Friend","Kindred Spirit"];
export const levels=[0,3,9,18,32];
export const seasons=["Winter","Spring","Summer","Autumn"];
export const phases=["Dawn","Day","Dusk","Night"];
export const festivals=["Frostlight","Seedtime","Sunfair","Harvest"];
// Name, profession, daily greeting, errand, personal story, favorite gift.
export const locals=[
 ["Aldren","Guildmaster","I still check every rope myself. A title won’t catch you when you fall.","Prove the crossing","The first badge I carried was cut from a broken shield. The other half belongs to Orin.","herbs"],
 ["Elara","Registrar","The board is fresh. I left the low hooks free for shorter adventurers.","A clean ledger","I learned to write by copying expedition reports. Now people come back to correct my spelling.","ether"],
 ["Bram","Blacksmith","A good blade rings like a bell. Hear that little echo?","Temper the iron","I used to forge door hinges for the castle. One day the orders just stopped.","potions"],
 ["Fenwick","Carpenter","Give that floorboard a tap. I can tell which tree it came from.","A chair for two","My first project was the bench by the old bridge. My father sat there every evening.","herbs"],
 ["Maribel","Merchant","I always save the last apple for the road home.","Market rounds","I kept a stall open through the first winter. Half my customers paid me in songs.","potions"],
 ["Sylva","Alchemist","Stand over here. That blue bottle just sneezed.","A careful brew","The luminous moss in the caves is a colony. Imagine all those little lights working together.","herbs"],
 ["Rowan","Sanctuary keeper","Keep your footsteps soft. Something just settled down for a nap.","A quiet walk","My first companion followed me for three weeks before I could get close enough to see its face.","herbs"],
 ["Cedric","Historian","Leave room in the margins. That’s where history hides.","Pages in stone","The castle archive has a copy of every book in this hall. Except one.","ether"],
 ["Mira","Traveling merchant","I can pack an entire stall onto one mule. He has opinions about that.","The long road","I found a silver coin with a city on it that no cartographer recognizes.","ether"],
 ["Garrick","Town guard","One lap before breakfast. Two if the fog rolls in.","Gate patrol","I once challenged a scarecrow to give the password. To my credit, it didn’t.","potions"],
 ["Pip","Young explorer","I made a map! The fountain is too big because it’s my favorite part.","A tiny expedition","There’s a loose stone in the fountain. I leave little paper boats for visitors under it.","herbs"],
 ["Orin","Retired adventurer","Sit a moment. The road will wait.","The old watch","Aldren and I once walked the northern pass in a blizzard with just half a compass.","potions"]
];
export const tasks=[
 ["Road patrol","hunt","Defeat enemies",2,9],
 ["The bounty","boss","Defeat a dungeon boss",1,0],
 ["Supply lines","gather","Extract materials",3,2],
 ["Hollow stone","secret","Find cracked-wall caches",1,7],
 ["On the bench","craft","Craft or brew items",1,3],
 ["Small victories","activity","Complete real-life activities",1,1],
 ["Keep the flame","streak","Extend your daily streak",1,11],
 ["Down the stairs","floor","Clear dungeon floors",1,8],
 ["Market news","talk","Greet residents",2,4],
 ["Unusual tracks","investigate","Defeat elite or unusual creatures",1,6],
 ["A kind gesture","gift","Give a favorite gift",1,10],
 ["Town lanterns","help","Help at the seasonal fair",1,5],
 ["The deep watch","mini","Defeat minibosses",1,0],
 ["Hidden histories","rune","Open paired rune caches",1,7]
];
const personal=[7,5,4,4,8,4,3,7,2,0,8,9];
const trials=[8,4,7,0,12,1,13,9,1];
const reputation=[0,10,35,80,150,250,400,650,950,1400];
const depth=[0,1,3,5,9,14,19,24,29,30];
const activities=[0,1,5,15,30,60,120,250,500,1000];
export const benefits=["Open board","Wayfarer cape","Map room and enamel pin recipe","Advanced field contracts","Knight banner","Training stipend","Council loft","Legend crest","Mythic regalia","Paragon standard"];
export const rankName=g=>ranks[g.guildLife?.rank||0];
function hash(text){
 let n=71;
 for(const c of text)n=(Math.imul(n,31)+c.charCodeAt(0))>>>0;
 return n;
}
export function state(g){
 const s=g.guildLife??={};
 s.version??=1;s.rank??=0;s.rep??=0;s.completed??=0;
 s.people??=[];
 for(let i=0;i<locals.length;i++)(s.people[i]??={}).xp??=0;
 s.boards??={};s.titles??=[];s.decor??=[];s.clock??=-1;s.south??=false;
 return s;
}
export const bond=(g,i)=>levels.filter(n=>(g.guildLife?.people?.[i]?.xp||0)>=n).length-1;
export function weather(g,date=new Date()){
 const s=state(g),hour=date.getHours(),actual=hour<5||hour>=21?3:hour<9?0:hour<17?1:2;
 const phase=s.clock<0?actual:s.clock,season=(Math.floor((Number(g.day.slice(5,7))%12)/3)+(s.south?2:0))%4;
 const roll=hash(g.day+"-"+Math.floor(hour/3)+"-sky")%10;
 const sky=roll<4?"Clear":roll===4?"Mist":season===0?"Snow":roll===9?"Thunder":roll<7?"Rain":season===3?"Leaves":season===1?"Blossom":"Fireflies";
 return {phase,actual,season,sky};
}
export function periods(day){
 const d=new Date(day+"T00:00:00Z");
 d.setUTCDate(d.getUTCDate()-(d.getUTCDay()+6)%7);
 const month=Number(day.slice(5,7)),year=Number(day.slice(0,4));
 return {daily:day,weekly:d.toISOString().slice(0,10),permanent:"forever",event:(month===12?year+1:year)+"-"+Math.floor(month%12/3)};
}
function pool(key,rank){
 const ids=[0,2,4,5,7,8,10,11,3,6];
 if(key==="weekly"||rank>=3)ids.push(1,9,12,13);
 if(key==="daily")ids.splice(ids.indexOf(6),1);
 return ids;
}
function order(ids,key){
 const result=[...ids];
 for(let i=result.length-1;i>0;i--){
   const j=hash(key+"-"+i+"!"+hash(key))%(i+1);
   [result[i],result[j]]=[result[j],result[i]];
 }
 return result;
}
function job(type,key,stamp,slot){
 const [name,metric,description,base,npc]=tasks[type];
 const weekly=key==="weekly";
 const stars=type===1?5:[3,9,12,13].includes(type)?4:Math.min(5,1+hash(stamp+name)%3+(weekly?2:0));
 const goal=base*(weekly?type===1?1:3:1);
 return {id:[key,stamp,slot,type].join("_"),type,name,metric,description,goal,stars,npc,progress:0,status:"open"};
}
export function boards(g){
 const s=state(g);
 for(const [key,stamp] of Object.entries(periods(g.day))){
   const b=s.boards[key];
   if(b&&b.stamp>=stamp)continue;
   const ids=key==="permanent"?[7,1,3,12,13]:key==="event"?[11,10]:order(pool(key,s.rank),stamp+key);
   const rows=ids.slice(0,5).map((id,i)=>job(id,key,stamp,i));
   if(key==="permanent")rows.forEach((a,i)=>a.goal=[5,6,10,5,5][i]);
   s.boards[key]={stamp,rows,rerolled:false,alternate:ids[5]};
 }
 return s.boards;
}
export function pending(g){
 return Object.values(boards(g)).flatMap(b=>b.rows).filter(a=>a.status==="active");
}
export function trial(g){
 const s=state(g),i=s.rank+1;
 if(i===10)return null;
 return {rank:i,rep:reputation[i],depth:depth[i],total:activities[i],ready:s.rep>=reputation[i]&&g.depth>=depth[i]&&g.total>=activities[i]};
}
function tick(a,key,n){
 if(a&&a.metric===key)a.progress=Math.min(a.goal,a.progress+n);
}
export function progress(g,key,n=1){
 if(!g.guildLife||!g.day||n<=0)return;
 const s=state(g);
 for(const a of pending(g))tick(a,key,n);
 tick(s.trial,key,n);
 for(const person of s.people){
   tick(person.quest,key,n);
   if(key==="activity"&&person.talk===g.day&&person.bonus!==g.day){
     person.bonus=g.day;person.xp++;
   }
 }
}
function prize(g,key,title,slot=10){
 const s=state(g);
 if(s.titles.includes(title))return;
 s.titles.push(title);
 g.gear.push({set:"Guild",name:title,slot,tier:3,stat:0,power:0,lv:1,up:0,cosmetic:true,unique:true,world:key%6});
}
export function reward(a){return {gold:a.stars*9,rep:3+a.stars*2}}
function decorate(s,key,kind,world){
 if(!s.decor.some(a=>a.key===key))s.decor.push({key,kind,world:world%6});
}
export function act(g,operation,arg,atGuild=false,contact=-1){
 const s=state(g),b=boards(g),person=s.people[contact];
 const key=arg?.split("_")[0],board=b[key],a=board?.rows?.find(j=>j.id===arg);
 if(operation==="accept"||operation==="reroll"){
   if(!atGuild||!a||a.status!=="open")return;
   const limited=key==="daily"||key==="weekly";
   if(operation==="reroll"){
     if(!limited||board.rerolled||board.rows.filter(j=>j.status!=='open').length>=3)return;
     const i=board.rows.indexOf(a);
     board.rows[i]=job(board.alternate,key,board.stamp,i);board.rerolled=true;
     return "New posting";
   }
   if(limited&&board.rows.filter(j=>j.status!=="open").length>=3)return;
   a.status="active";return "Accepted · "+a.name;
 }
 if(operation==="turnin"){
   if(!a||a.status!=="active"||a.progress<a.goal||(!atGuild&&contact!==a.npc))return;
   a.status="done";s.completed++;
   const {gold,rep}=reward(a);g.gold+=gold;s.rep+=rep;
   s.people[a.npc].xp+=2;
   if(key==="event")decorate(s,"fair"+board.stamp,"flowers",weather(g).season);
   if(key==="permanent")prize(g,a.type,a.name+" Veteran",7);
   if(a.stars===5)g.points++;
   return "+"+gold+" gold · +"+rep+" reputation";
 }
 if(operation==="trial"){
   const t=trial(g);
   if(!atGuild||!t?.ready)return;
   if(!s.trial){
     s.trial=job(trials[s.rank],"trial",g.day,t.rank);
     return "Promotion trial started";
   }
   if(s.trial.progress<s.trial.goal)return;
   s.rank++;delete s.trial;
   s.titles.push(ranks[s.rank]);
   if([1,7,8].includes(s.rank))prize(g,s.rank,benefits[s.rank],s.rank===7?0:10);
   if(s.rank===4||s.rank===9)decorate(s,"rank"+s.rank,"banner",s.rank);
   if(s.rank===5)g.points+=3;
   return "Promoted · "+ranks[s.rank];
 }
 if(operation==="pin"&&atGuild&&s.rank>=2&&!s.pin&&g.workshop?.stock[1]>=2){
   s.pin=true;g.workshop.stock[1]-=2;prize(g,3,"Enamel pin",7);return "Enamel pin crafted";
 }
 if(!person)return;
 const name=locals[contact][0];
 if(operation==="talk"&&person.talk!==g.day){
   person.talk=g.day;person.xp+=2;progress(g,"talk");return name+" · +2 friendship";
 }
 if(operation==="gift"&&person.gift!==g.day){
   const gift=locals[contact][5];
   if(!g[gift])return;
   g[gift]--;person.gift=g.day;person.xp+=2;progress(g,"gift");return name+" · +2 friendship";
 }
 if(operation==="fair"&&s.fair!==g.day){
   s.fair=g.day;person.xp+=2;progress(g,"help");return "Lanterns lit · +2 friendship";
 }
 if(operation==="personal"){
   const level=bond(g,contact),stage=person.finished||0;
   if(stage>=2||level<(stage?4:1))return;
   if(!person.quest){
     person.quest=job(stage?3:personal[contact],"personal",g.day,contact);
     return "Request accepted";
   }
   if(person.quest.progress<person.quest.goal)return;
   person.finished=stage+1;delete person.quest;person.xp+=4;s.rep+=5;
   if(!stage)decorate(s,"friend"+contact,["chair","plant","lamp","books"][contact%4],contact);
   else prize(g,contact,name+"’s Keepsake",7);
   return "Request complete · +4 friendship · +5 reputation";
 }
}
export function extraction(g,r){
 if(!g.guildLife)return;
 progress(g,"floor",r.floor);progress(g,"hunt",r.kills.length);
 progress(g,"boss",r.kills.filter(i=>i%3===2).length);
 progress(g,"gather",Object.values(r.cargo||{}).reduce((a,b)=>a+b,0));
 for(const key of ["secret","rune","investigate","mini"])progress(g,key,r.guildCounts?.[key]||0);
}
export function track(g){
 if(!g.guildLife)return [];
 const s=state(g);
 return [...pending(g),s.trial,...s.people.map(a=>a.quest)].filter(Boolean);
}
