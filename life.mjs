import {guardians} from "./divine.mjs";
import {might} from "./might.mjs";

export const life=[
  ["#ff99bc","Blossom Cascade","Even the smallest seed remembers the sun.","You gave the garden time to flower.","Even under snow a root still lives.","Petal dart","Budburst"],
  ["#a5e36a","Rootquake","I feel each footfall through the roots. Yours came back.","You stood where mountains bend.","The forest caught you. Stand again.","Briar tusk","Spore cloud"],
  ["#6decff","Ocean's Embrace","Every tide returns. What brought you back to this shore?","You found the stillness beneath the wave.","The tide carried you home.","Foam lance","Undertow"],
  ["#d1ef62","Garden of Decay","I keep what the living discard. Even endings feed this garden.","You found life among my ruins.","A fallen leaf becomes soil. Begin again.","Nightshade","Black pollen","Carrion Bloom"],
  ["#ffdd91","Eternal Rebirth","I have burned a thousand times. Still I open my wings.","You walked through the ashes with me.","The ember is enough. Breathe.","Cinder plume","Dawn talon","Emerald Pyre"],
  ["#56ffd4","Cycle of Creation","I remember the first rain. I have waited through ages to hear your story.","A new age takes root in your footsteps.","From a single seed the world begins again.","Wild canopy","Heartwood","Winter of Ages","First Spring"]
].map(([color,signature,greeting,win,rise,a,b,c,d],rank)=>{
  const [name,title]=guardians[1][rank].split(", the ");
  return {...might[rank],color,name,title,id:name.toLowerCase(),seal:"Seal of the "+title,greeting,win,rise,
    attacks:[a,b],specials:[signature,c,d].filter(Boolean)};
});
