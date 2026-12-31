import * as W from "./workshop.mjs";
import {worlds} from "./dungeon.js";
import {valid} from "./sanctuary/display.mjs";
export const rooms=["Living room","Bedroom","Garden","Workshop","Dining room","Library","Companion room","Armory","Trophy hall","Basement","Training yard","Secret room"];
export const limits=[0,1,4,7,10,12];
export const tiers=["","Weathered Cottage","Restored Cottage","Adventurer’s Home","Hero’s Manor","Estate of Resolve"];
export const themes=["Hearth","Moonrise","Wildwood","Rosewood"];
export const finishes=["Floor","Walls","Rug","Lights","Windows","Roof","Door","Garden","Banners"];
export const messages=["Signed the guestbook","Admired your home","Beautiful trophy collection","Your companions are adorable","Love the decor"];
export const items={
 cabinet:["Potion cabinet","Utility"],chest:["Cedar chest","Storage"],mirror:["Gilded mirror","Utility","wardrobe"],books:["Oak bookcase","Utility","bestiary"],
 bed:["Canopy bed","Furniture"],table:["Farmhouse table","Furniture"],chair:["Carved chair","Furniture"],
 fire:["Hearth","Furniture"],plant:["Potted fern","Garden"],lamp:["Lantern","Lights"],banner:["Royal banner","Decor"],
 nest:["Companion nest","Companions"],anvil:["Smith's bench","Utility","studio"],rack:["Weapon rack","Displays"],
 stand:["Armor mannequin","Displays"],shield:["Shield mount","Displays"],case:["Crystal case","Displays"],
 target:["Practice target","Garden"],tree:["Orchard tree","Garden"],stone:["Vault stone","Decor"],
 medal:["Resolve statue","Achievements"],crystal:["Cave geode","Discoveries"],flowers:["Seasonal wreath","Seasonal"],
 head:["Trophy","Trophies"]
};
export const shop={plant:15,lamp:20,chair:25,table:45,flowers:32,tree:50,banner:35,nest:40,rack:55,stand:75,shield:45,case:65};
export const position=(kind,x,y,room=0)=>({kind,x,y,room,turn:0});
const starts=[
 [["chest",1,5],["mirror",9,1],["fire",5,0],["chair",3,3],["table",7,3],["plant",0,0],["books",1,1],["lamp",10,5]],
 [["bed",2,1],["mirror",8,1],["lamp",0,4]],
 [["tree",1,1],["tree",9,1],["plant",6,3]],
 [["anvil",5,1],["rack",1,2],["chest",9,2]],
 [["table",5,3],["chair",3,3],["chair",7,3],["fire",5,0]],
 [["books",1,1],["books",4,1],["books",8,1],["chair",4,4]],
 [["nest",2,2],["nest",8,2],["plant",5,0]],
 [["stand",1,1],["rack",4,1],["shield",7,1],["case",9,1]],
 [["banner",0,1],["banner",10,1],["lamp",1,4],["lamp",9,4]],
 [["chest",2,2],["stone",8,1]],
 [["target",2,1],["target",8,1],["rack",0,5]],
 [["crystal",2,2],["case",5,1],["stone",8,2]]
];
export function home(g){
 const s=W.state(g),h=g.home??={version:1,name:"My House",shared:false,pets:[],pieces:[],favorites:[],style:Array(9).fill(0),unlocked:0};
 while(h.unlocked<limits[s.tier]){
   const id=h.unlocked++;
   for(const [kind,x,y] of starts[id])h.pieces.push(position(kind,x,y,id));
 }
 function grant(key,kind,extra={}){
   if(!h.pieces.some(a=>a.key===key))h.pieces.push({...position(kind,0,0,-1),key,...extra});
 }
 // Append once so existing furniture indices and favorites stay valid.
 if(!h.pieces.some(a=>a.kind==="cabinet")){
   const piece=position("cabinet",0,0,-1);
   h.pieces.push(piece);
   if(!place(h,piece,0,8,5)){
     for(let i=0;i<88;i++)if(place(h,piece,0,i%11,Math.floor(i/11)))break;
   }
 }
 for(const d of g.guildLife?.decor||[])grant("guild:"+d.key,d.kind,{world:d.world});
 if(g.total>=30)grant("medal","medal");
 if(g.best>=100)grant("crown","medal",{world:5});
 if(g.depth>=1)grant("crystal","crystal");
 for(const w of g.expeditions?.heads||[])grant("boss"+w,"head",{world:w});
 for(const id of s.owned){
   const r=W.recipe(g,id);
   if(items[r.kind]){
     grant("craft"+id,r.kind,{world:r.world});
     if(s.placed[r.kind]===id){
       const piece=h.pieces.find(p=>p.key==="craft"+id);
       if(piece.room<0)for(let x=2;x<9;x++)if(place(h,piece,0,x,5))break;
       delete s.placed[r.kind];
     }
   }
 }
 return h;
}
export const title=p=>p.kind==="head"?worlds[p.world][4]+" head":(p.world==null?"":W.themes[p.world]+" ")+items[p.kind][0];
export const inside=(x,y)=>Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&x<11&&y>=0&&y<8;
export function place(h,p,room,x,y){
 if(!inside(x,y)||room<0||room>=h.unlocked||x===5&&y>=6)return false;
 const occupied=new Set(h.pieces.filter(a=>a!==p&&a.room===room).map(a=>a.x+a.y*11));
 if(occupied.has(x+y*11))return false;
 occupied.add(x+y*11);
 const reachable=new Set([82]);
 for(const v of reachable){
   for(const [i,j] of [[1,0],[-1,0],[0,1],[0,-1]]){
     const a=v%11+i,b=Math.floor(v/11)+j;
     if(inside(a,b)&&!occupied.has(a+b*11))reachable.add(a+b*11);
   }
 }
 if(reachable.size+occupied.size!==88)return false;
 Object.assign(p,{room,x,y});return true;
}
export function arrange(h){
 if(h.unlocked<=8)return false;
 const copy=structuredClone(h);
 const heads=copy.pieces.filter(p=>p.kind==="head");
 for(const p of heads)p.room=-1;
 if(!heads.length||!heads.every((p,i)=>place(copy,p,8,1+i%3*4,i<3?0:3)))return false;
 h.pieces=copy.pieces;return true;
}
export function togglePet(g,id){
 const h=home(g);
 if(h.pets.includes(id)){h.pets=h.pets.filter(k=>k!==id);return true}
 if(!valid(id)||!g.sanctuary.owned[id]||h.pets.length>=3)return false;
 h.pets.push(id);return true;
}
export function display(g,p,it){
 if(p.gear||!g.gear.includes(it)||it.displayed||!fits(p.kind,it.slot))return false;
 it.uid??=crypto.randomUUID();it.displayed=true;
 p.gear={uid:it.uid,name:it.name,slot:it.slot,tier:it.tier,world:it.world};
 return true;
}
export const fits=(kind,slot)=>kind==="case"||kind==="stand"&&[0,1,2,3,4,10].includes(slot)||kind==="rack"&&slot===5||kind==="shield"&&slot===6;
export function unmount(g,p){
 if(!p.gear)return;
 const it=g.gear.find(a=>a.uid===p.gear.uid);
 if(it)delete it.displayed;
 delete p.gear;
}
export function record(g,r,e,wins){
 const j=g.expeditions;
 (j.plaques??={});
 const plaque=j.plaques[r.world]??={};
 if(wins===1)plaque.first=g.day;
 plaque.best=Math.min(plaque.best??Infinity,e.turn+1);
}
import {relicPools,discovered} from "./weapon-loot.mjs";
export function plaque(g,w){
 const j=g.expeditions,id=w*12+11,n=j.book[id]?.wins||0,stats=j.plaques?.[w];
 const set=[worlds[w][4]+" Plate",worlds[w][4]+" Crest"];
 return "First victory "+(stats?.first||"unknown")+" · Wins "+n+" · Best "+(stats?.best?stats.best+" turns":"unknown")+" · Boss relics "+relicPools[w].filter(d=>discovered(g,d)).length+"/4 · Armor "+set.filter(name=>j.relics.includes(name)).length+"/2 · Mastery "+Math.min(100,n*20)+"%";
}
export function buy(g,kind){
 const h=home(g),cost=Object.hasOwn(shop,kind)?shop[kind]:0;
 if(!cost||g.gold<cost)return false;
 g.gold-=cost;
 const piece=position(kind,0,0,-1);
 if(kind==="flowers")piece.world=Math.floor((Number(g.day.slice(5,7))-1)/3);
 h.pieces.push(piece);return true;
}
export function clean(s){return String(s??"").replace(/[^\p{L}\p{M}\p{N} ’'-]/gu,"").trim().slice(0,24)}
// Rebuild a display-only record rather than serializing a player or their inventory.
export function snapshot(h){
 const bounded=(n,hi)=>Number.isInteger(n)&&n>=0&&n<=hi?n:0;
 return {name:clean(h.name)||"Cottage",unlocked:Math.max(1,bounded(h.unlocked,12)),
   style:finishes.map((_,i)=>bounded(h.style?.[i],3)),pets:[...new Set(h.pets.filter(valid))].slice(0,3),
   pieces:h.pieces.filter(p=>Object.hasOwn(items,p.kind)&&inside(p.x,p.y)&&Number.isInteger(p.room)&&p.room>=0&&p.room<h.unlocked)
   .slice(0,1056).map(p=>({kind:p.kind,room:p.room,x:p.x,y:p.y,turn:bounded(p.turn,3),
      world:p.world==null&&p.kind!=="head"?null:bounded(p.world,5),
      gear:p.gear?{name:clean(p.gear.name),slot:bounded(p.gear.slot,10),tier:bounded(p.gear.tier,4),world:bounded(p.gear.world,5)}:null}))};
}
