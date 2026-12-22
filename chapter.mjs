import {state as guild,locals,periods,weather,festivals} from "./guild-life.mjs";
import {state as workshop,materials,item} from "./workshop.mjs";
import {achievements} from "./rules.js";


// Scene, speaker, testimony, summary, two optional follow-ups.
export const scenes=[
 ["A bowl at the gate",1,"Your cart is the first to reach us in months. You came looking for work? Good. Hold this bowl while I patch the roof. We can talk about saving kingdoms after supper.",
 "Elara gives you a place at the Guild. An ancient blight has cut the kingdom’s roads. The last grain wagons went into the Goblin Caves.",[3,"Patch the roof"],[4,"Divide the grain"]],
 ["A crown of tin",0,"Inside the Goblin King’s crown you find a list of children. Every stolen sack is marked with a name. The black roots took their fields before they reached ours.",
 "The King raided caravans to feed his people. A royal burial seal on a grain sack points toward the Forgotten Crypt.",[4,"Organize shared stores"],[9,"Escort the next cart"]],
 ["The last roll call",7,"Listen. The Skeleton Lord is still reading the names. He held the dead here because the corruption follows a soul out of the tomb. That last name was my grandmother’s.",
 "The Lord kept the dead in quarantine. Beneath the last coffin, black water runs uphill toward the Poison Swamp.",[7,"Copy the names"],[11,"Keep the vigil"]],
 ["Three thirsty mouths",5,"The Ancient Hydra drank poison so its hatchlings could swim. Each head forgot a little more of the nest. Look at the clean patch where it curled around those eggs.",
 "The poison flows out of a frozen aqueduct. A Keeper’s brass key is caught in the reeds.",[6,"Tend the hatchlings"],[5,"Bottle a sample"]],
 ["A winter borrowed",11,"The Frost Giant froze the mountain to hold the black water still. His hands were buried in the ice up to the wrists. I thought he was reaching for us. He was holding on.",
 "The ice is melting from below. The Infernal Fortress is firing its furnaces day and night.",[2,"Brace the sluices"],[9,"Mark a safe crossing"]],
 ["Orders in ash",2,"The Demon General wanted to burn the roots out. His orders say to keep feeding the fire, even if the villages go with it. This seal on the back belongs to the royal court.",
 "The fire drove the roots deeper. One line survives on the reverse of the order. Bring the last key to Dragon’s Keep.",[0,"Send the orders to the Guild"],[7,"Preserve the seal"]],
 ["The weight of a door",10,"The Elder Dragon lays its scarred wing across the gate. “I closed the roads. The roots grow from the throne, and every road carried them farther. I needed someone who could break my guard and still choose to stop.”",
 "The Dragon guarded a quarantine. You leave the royal gate sealed and carry its warning home. At dusk, every household puts a light in the window. Chapter One ends in Ever-Eve.",[1,"Gather the townsfolk"],[10,"Light the first candle"]]
];
export const sites=[
 ["Western Forest Trail",9,"The barricade is lashed together with wagon axles. Garrick holds out a hand. “We found the same bootprints on both sides. Nobody crosses until we know why.”"],
 ["Northern Mountain Pass",11,"Snow drifts through a collapsed arch. Orin taps the stone. “There’s a bell under there. Sometimes it answers.”"],
 ["Castle Road",0,"A wax seal joins the royal gates. Aldren lowers his lantern. “That’s the only light we’ve seen in the tower for seven winters.”"]
];
export const works=[
 ["Twin footbridges",0,0,0],["Spring fountain",0,1,1],["Copper lanterns",0,2,0],
 ["Painted gables",1,3,3],["Orchard",1,4,0],["Market stalls",2,5,4],
 ["Founders’ statue",2,6,6],["Town walls",3,7,7],["Garden seats",3,8,0],
 ["Festival garlands",4,9,10],["Clock tower",5,10,13]
];
export function state(g){
 const s=g.chapter??={};
 s.version??=1;s.pages??=[];s.built??=[];s.found??=[];s.log??=[];s.fairs??=[];
 return s;
}
export const cleared=g=>Math.max(g.won||0,...Array.from({length:6},(_,i)=>g.expeditions?.heads?.includes(i)?i+1:0));
export function record(g){
 if(!g.day)return;
 const s=state(g);
 for(const title of new Set([...achievements(g),...g.guildLife?.titles||[],...g.expeditions?.titles||[]])){
   if(!s.log.some(a=>a.title===title))s.log.push({title,date:s.started?g.day:null});
 }
 s.started=true;
}
export function next(g){
 const i=state(g).pages.length;
 return i<=cleared(g)&&i<scenes.length?i:-1;
}
export function decision(g,i,choice){
 if(i!==next(g)||![0,1,2].includes(choice))return;
 const npc=scenes[i][4+choice]?.[0];
 state(g).pages.push({choice,day:g.day});
 if(npc!=null)guild(g).people[npc].xp+=2;
 return true;
}
const supplies=[
 [["herbs","herb","The moss will keep the rain out. Grab the ladder."],["gold","gold","A little flour for every door on the street."]],
 [["herbs","herb","We’ll plant the seeds on both sides of the river."],["potions","potion","I’ll take the first watch."]],
 [["ether","ether","A drop of this will bring the faded ink back."],["herbs","herb","We’ll burn these until sunrise."]],
 [["potions","potion","The smallest one has already opened an eye."],["ether","ether","Now the water will stay clear in the bottle."]],
 [["gold","gold","That buys enough nails for the sluice."],["herbs","herb","The scent will lead us through the fog."]],
 [["gold","gold","The courier leaves tonight."],["ether","ether","The seal has a second imprint beneath it."]],
 [["potions","potion","A hot drink for the night watch. You’re one of us now."],["herbs","herb","I saved the blue candle for you."]]
];
export function supply(g,i){
 const [key,name,reply]=supplies[i][state(g).pages[i].choice],amount=key==="gold"?5:1;
 return {key,amount,reply,label:amount+" "+name};
}
export function help(g,i,npc){
 const p=state(g).pages[i],target=scenes[i]?.[4+p?.choice]?.[0];
 if(!p||p.done||target==null||target!==npc)return;
 const {key,amount}=supply(g,i);
 if(!(g[key]>=amount))return;
 g[key]-=amount;p.done=true;guild(g).people[npc].xp+=3;guild(g).rep+=4;
 return true;
}
export function errand(g,i){
 const p=state(g).pages[i];
 return scenes[i]?.[4+p?.choice];
}
export function cost(g,i){
 const [,wins,total,id]=works[i],gold=25+i*10,n=2+Math.floor(i/4);
 const ready=cleared(g)>=wins&&g.total>=total&&state(g).pages.length>wins;
 return {gold,n,id,ready,label:gold+" gold · "+n+" "+materials[id],need:"Read “"+scenes[wins][0]+"” · "+total+" activities"};
}
export function build(g,i){
 if(!works[i]||state(g).built.includes(i))return;
 const {gold,n,id,ready}=cost(g,i),stock=workshop(g).stock;
 if(!ready||g.gold<gold||!(stock[id]>=n))return;
 g.gold-=gold;stock[id]-=n;state(g).built.push(i);return true;
}
export function discover(g,name,cosmetic){
 const s=state(g);
 if(s.found.includes(name))return;
 s.found.push(name);
 if(cosmetic)g.gear.push({...item(cosmetic,10,3,3),unique:true});
 return true;
}
export function fair(g){
 const key=periods(g.day).event,s=state(g);
 if(s.fairs.includes(key)||!g.herbs)return;
 s.fairs.push(key);g.herbs--;guild(g).people[5].xp+=3;
 discover(g,"Lantern maker","Lamplighter mantle");return true;
}
export function encounter(g){
 return (Math.floor(Date.parse(g.day)/86400000))%7===3;
}
export const fairName=g=>festivals[weather(g).season];
export function routeKnown(g,i){return state(g).pages.length>i*2}
export function report(g,i){
 if(!sites[i]||!routeKnown(g,i))return;
 return discover(g,sites[i][0]+" survey");
}
export function inspect(g,x,y,phase){
 const s=state(g);
 if(s.built.includes(10)&&s.pages.length===7&&phase===0&&x===-1&&y===-21&&s.found.includes("The mill race")&&s.built.length===11)
   return discover(g,"The thirteenth chime","Hourless cloak")?"A silver thread settles on your shoulders.":null;
 if(Math.abs(x)+Math.abs(y)===2&&Math.min(Math.abs(x),Math.abs(y))===0)return "well";
 if(x===0&&y===14&&s.found.includes("The mill race"))return "tunnel";
}
export const resident=i=>locals[i][0];
