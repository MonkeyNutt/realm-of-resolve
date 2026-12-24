import {locals} from "./guild-life.mjs";
import {owned} from "./heirlooms.mjs";

export const fragments={
  gate:["Gate inscription","At the threshold, two lines remain legible. “The road is long. Bring a light for the one who follows.”"],
  oath:["The guardian’s oath","A line is etched into a broken shield. “While the valley sleeps, I keep the watch.” A sunburst marks the signature."],
  alcove:["Shrine fragment","The little stone bears a carving of two hands sheltering a flame. A fleck of turquoise still shines beneath the dust."]
};
export function archive(g){
  const a=g.awakening||{},story=g.story?.awakening,complete=!!story?.completed&&owned(g);
  const found=g.guide?.lore||{};
  const rows={};
  if(a.openingSeen||complete){
    rows.opening=["The Awakening","A voice crossed the distance between worlds. Elowen asked who you were, and the valley stirred.","opening"];
    rows.elowen=["Elowen · Wandering Spirit","A small spirit who has waited an impossibly long time for someone to answer her call. She claims to remember the realm before The Pale Hunger."+(complete?" Whenever asked about the castle, she changes the subject.":""),"elowen"];
  }
  if(["firstLight","restoration","rewards","complete"].includes(a.checkpoint)||complete)
    rows.first=["First Steps","In Riverside Valley you learned how real actions can strengthen a hero. The Quest Board is where that work begins.","hero"];
  if(found.oath||complete)
    rows.aurel=["Aurel · Guardian of the First Light","A knight who kept watch at the shrine."+(complete?" Freed from The Pale Hunger, he left you a message to carry to the castle. “We held the gate.”":""),"knight"];
  if(complete){
    rows.ending=["Restoration","The shrine regained its color. One light shone in the distant castle. Elowen saw a figure by the trees.","ending"];
    rows.watch=["The crowned silhouette","Two dim eyes beneath a broken crown. Neither a name nor an explanation.","shadow"];
  }
  for(const [key,[name,text]] of Object.entries(fragments))if(found[key])rows[key]=[name,text,"lore"];
  locals.forEach(([name,role,greeting],i)=>{
    const person=g.guildLife?.people?.[i];
    if(g.guide?.people?.includes(i)||person?.xp>0)
      rows["npc"+i]=[name+" · "+role,"You met "+name+" in Ever-Eve."+(person?.xp>0?" “"+greeting+"”":"")+(person?.xp>=6?" Your friendship is growing.":""),"npc",i];
  });
  return rows;
}
