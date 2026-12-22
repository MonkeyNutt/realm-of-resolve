import * as H from "./residence.mjs";
import * as W from "./workshop.mjs";
// Local server fixture, never imported by the production shell.
import * as X from "./expedition.mjs";
import * as S from "./sanctuary/model.mjs";
export function residenceFixture(game,id){
   game=S.upgrade(game);
   const iris=id==="iris",starter=id==="newcomer";
   game.name=iris?"Iris":starter?"Pip":"Rowan";
   game.outfit=iris?3:0;game.gold=750;
   game.workshop.tier=starter?1:5;
   game.workshop.owned=[5,6,7,8];
   game.expeditions=X.journal(game);
   game.expeditions.heads=starter?[]:[0,1,2,3,4,5];
   for(const w of game.expeditions.heads)game.expeditions.book[12*w+11]={wins:2,tests:[]};
   const home=H.home(game);
   home.name=iris?"Moonfall":starter?"Rose Cottage":"Briar Hall";
   if(iris){home.style.fill(1);home.shared=true}
   for(const id of ["0/0","3/1","9/0","17/3","14/2"])game.sanctuary.owned[id]={count:1,discovered:1};
   game.sanctuary.equipped=iris?"3/1":"14/2";
   home.pets=iris?["17/3","9/0"]:["0/0","3/1","9/0"];
   const statue=home.pieces.find(p=>p.kind==="medal");
   if(statue)H.place(home,statue,0,9,5);
   game.gear=[W.item("Ember sabre",5,3,4),W.item("Rime plate",1,2,3),W.item("Briar shield",6,2,0),W.item("Moonstone",7,3,1)];
   if(!starter){
     game.expeditions.plaques={};
     for(const w of game.expeditions.heads)game.expeditions.plaques[w]={first:"2026-11-"+(10+w),best:7+w};
     H.arrange(home);
     for(const [kind,i] of [["rack",0],["stand",1],["shield",2],["case",3]])H.display(game,home.pieces.find(p=>p.room===7&&p.kind===kind),game.gear[i]);
   }
   return game;
}
