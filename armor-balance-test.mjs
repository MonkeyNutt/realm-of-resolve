import {bossArmor,dress} from "./armor-loot.mjs";
import {piece} from "./armor.mjs";
import assert from "node:assert/strict";
let seed=30238;
const roll=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
function sample(kind,world,n=500){
 const lengths=[];
 for(let j=0;j<n;j++){
  const g={armor:{seen:{}},run:{world,items:[]},day:"2027-03-01"};
  let left=kind==="boss"?24:6,turns=0,duplicates=0;
  while(left&&turns<10000){
   turns++;
   const it=kind==="standard"?dress(g,{slot:0,tier:0,world},roll(),true):bossArmor(g,roll(),roll(),roll());
   const p=piece(it);
   if(p?.set.group!==kind||kind==="standard"&&p.set.id!=="village-sentinel")continue;
   if(g.armor.seen[p.id])duplicates++;
   else{g.armor.seen[p.id]=true;left--}
  }
  assert(!left);lengths.push({turns,duplicates});
 }
 lengths.sort((a,b)=>a.turns-b.turns);
 console.log(kind,world,"mean",Math.round(lengths.reduce((a,b)=>a+b.turns,0)/n),"p95",lengths[Math.floor(.95*n)].turns,"max",lengths.at(-1).turns,"mean duplicates",(lengths.reduce((a,b)=>a+b.duplicates,0)/n).toFixed(1));
}
for(let i=0;i<6;i++)sample("boss",i);
sample("seasonal",0);
sample("standard",0);
