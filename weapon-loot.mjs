import {roles,weapons,named} from "./weapon-catalog.mjs";

const designs=[...weapons.values()];
export const pools=Array.from({length:6},(_,world)=>[0,1,2,3].map(tier=>
 designs.filter(d=>d.group==="standard"&&d.world===world&&d.tier===tier)));
export function season(g){
 const month=Number(g.day?.slice(5,7))||12;
 return ["Winter","Spring","Summer","Autumn"][(Math.floor(month%12/3)+(g.guildLife?.south?2:0))%4];
}
export const seasonal=(g,tier)=>designs.find(d=>d.group===season(g)&&d.tier===tier);
export function weight(g,d){
 const known=g.weaponSeen?.[d.id]||[...g.gear||[],...Object.values(g.worn||{}),...g.run?.items||[]]
   .some(it=>it?.weaponId===d.id||it?.name===d.name);
 return (known?1:3)*(roles[g.role]?.[1]===d.family?5:d.classes.includes(g.role)?3:1);
}
export function choose(g,world,tier,x){
 const pool=pools[world][tier],weights=pool.map(d=>weight(g,d));
 let n=x*weights.reduce((a,b)=>a+b);
 return pool.find((_,i)=>(n-=weights[i])<0)||pool.at(-1);
}
export const rates={regular:.005,elite:.02,mini:.05,chest:.08,boss:.15};
export function drop(g,type,x,rarity,choice,relic){
 if(x>=rates[type])return;
 if(type==="boss"){
   // Keep the original owner-visible relic until Phase 4 expands this pool.
   if(x<.05)return named.get(relic);
   if(x<.07)return seasonal(g,3);
 }
 const tier=type==="boss"?2+Number(rarity<.25):
   type==="chest"&&rarity>=.95?3:rarity>=.80?2:rarity>=.5?1:0;
 return choose(g,g.run.world,tier,choice);
}
