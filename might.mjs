import {guardians,ranks} from "./divine.mjs";
export const might=[
  ["#ffb342",6400,19,10,5],
  ["#ff7937",7500,26,15,10,"Continental Divide",["Basalt knuckle","Fault line","Caldera fist"],
    "I remember every stone I have carried. Which of yours would you set down?",
    "You broke the mountain without breaking your stride.","You rose where even stone would have lain still."],
  ["#ff6682",9000,33,20,15,"Scarlet Tempest",["Feather dart","Crosscut","Wing shear","Crimson dive"],
    "Steel cannot hold the sky. Show me how you intend to reach it.",
    "You read the wind before I moved. My blades salute you.","Even in free fall you found your wings."],
  ["#c99bff",12000,39,25,20,"Burden of Kings",["Iron writ","Fetter lash","Hollow toll","King's reach"],
    "I wore these chains so others might walk free. Strike without fear.",
    "You saw the links that held me. For a moment, I was free.","You bore my crown and rose beneath its weight.","Crown of Ash"],
  ["#ffed75",15000,46,30,25,"Solar Extinction",["Corona","Sun lance","Dawn flare","Fire arc","Zenith"],
    "What remains of your purpose when the last light goes out?",
    "I dimmed the heavens. Your purpose did not waver.","From a single ember you rekindled the dawn.","Red Giant"],
  ["#76eaff",21000,54,50,50,"The Weight of Worlds",["Orbit","Gravity well","Sky fracture","Starfall","Core pulse","World rend"],
    "I have watched mountains crumble beneath the weight of centuries. Yet here you stand, carrying burdens no mountain could bear.",
    "A world rested on your shoulders. You carried it home.","When the world fell away, you made a place to stand.","Celestial Rupture","Last Horizon"]
].map(([color,intro,hp,xp,gold,signature,attacks,greeting,win,rise,second,third],rank)=>{
  const [name,title]=guardians[0][rank].split(", the ");
  return {name,title,id:name.toLowerCase(),rank:ranks[rank],seal:"Seal of the "+title,color,intro,hp,xp,gold,attacks,greeting,win,rise,
    specials:[signature,second,third].filter(Boolean),phases:rank===5?3:rank>=3?2:1};
});
export const playable=a=>Number.isInteger(a?.stat)&&a.stat>=0&&a.stat<7&&!!might[a.rank];
export function stage(b){
  return Math.min(might[b.rank||0].phases-1,Math.floor((b.max-b.boss)*might[b.rank||0].phases/b.max));
}
export const limit=b=>17+(b.rank||0)*6;
export function forecast(b){
  const m=might[b.rank],phase=stage(b),i=Math.floor(b.turn/3);
  const name=m.specials[phase];
  const hint=["","Break plates with hits",i%2?"Ground \u00b7 Use physical":"Sky \u00b7 Use magic",
    b.chains?"Break chains with Attack":"Chains bind skills", "Heat "+b.heat+"/4 \u00b7 Brace cools", "Gravity \u00d7"+(phase+1)][b.rank];
  if(b.turn%3===1)return "Charging \u00b7 "+name+" next";
  if(b.turn%3===2)return name+" \u00b7 Guard or counter!";
  return m.attacks[i%m.attacks.length]+" \u00b7 "+hint;
}
export function adjust(b,id,e){
  if(!e.hit)return;
  if(b.rank===1&&b.plates){
    b.plates=Math.max(0,b.plates-(id==="strike"?2:1));
    e.hit=Math.ceil(e.hit*.62);e.note=b.plates?b.plates+" plates left":"Armor shattered";
  }
  if(b.rank===2){
    const sky=Math.floor((b.turn-1)/3)%2===0,correct=sky===!!e.magic;
    e.hit=Math.min(b.boss,Math.ceil(e.hit*(correct?1.55:.8)));
    e.note=correct?"Stance broken":"Glancing blow";
  }
  if(b.rank===3&&b.chains){
    b.chains--;e.note=b.chains?"One chain left":"Chains shattered";
  }
  if(b.rank===5&&stage(b)===2)e.hit=Math.min(b.boss,Math.ceil(e.hit*1.4));
}
