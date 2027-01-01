import * as R from "./rules.js";
import * as X from "./expedition.mjs";
import {enemy} from "./dungeon.js";
import {item} from "./workshop.mjs";

const at=X.index;
export const gate=at(13,20),chest=at(17,12),secret=at(10,12),altar=at(13,5);
export const checkpoints=["gate","armory","path","shrine","restored"];
// Only appearance crosses this boundary. This object never enters the save system.
export function trainingHero(hero,checkpoint="gate"){
  const g=R.fresh();
  for(const key of ["role","hair","expression","skin","dye","outfit","gender"])g[key]=hero[key]??0;
  g.sanctuary={equipped:null};g.moves=[1];g.potions=1;
  const r=g.run={seed:1729,world:0,floor:1,expedition:1,tiles:Array(X.width*X.height).fill("#"),
    turn:0,safe:0,pos:gate,exit:at(13,3),seen:[],foes:[],nodes:{},group:[],logs:[],cool:{},
    charge:0,fight:null,part:0,gold:0,finds:[],items:[],xp:0,locks:[],checkpoint};
  const p=R.derived(g);r.hp=p.hp;r.mp=p.mp;
  function room(x,y,w,h){
    for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)r.tiles[at(i,j)]=".";
  }
  room(13,3,1,18);room(11,19,5,3);room(10,15,7,3);
  room(11,11,8,3);room(7,11,3,3);room(12,7,3,3);room(10,2,7,3);
  r.tiles[secret]="?";r.tiles[chest]="$";r.tiles[at(13,8)]="^";r.tiles[r.exit]=">";
  const wisp={...X.enemy(r,6,at(13,18)),mandatory:true,lessonName:"Pale Wisp",max:22,hp:22};
  const knight={...X.enemy(r,11,altar),lessonName:"Aurel",shield:false,max:32,hp:32};
  const stage=checkpoints.indexOf(checkpoint);
  if(stage<1)r.foes.push(wisp);
  else{r.pos=at(13,12);r.hp-=5;r.mp-=3}
  if(stage>=2){
    equip(g);r.hp=p.hp;g.potions=0;r.pos=at(13,10);
  }
  if(stage>=3)r.pos=at(13,6);
  if(stage<4)r.foes.push(knight);
  X.reveal(r);
  return g;
}
function equip(g){
  g.run.tiles[chest]=".";g.run.opened=true;
  g.worn[5]={...item("Gatekeeper’s practice blade",5,0,0),weaponId:"gatekeepers-practice-blade"};
}
export function drink(g){
  const r=g.run;
  if(!r.opened||!g.potions||r.fight)return;
  r.hp=Math.min(R.derived(g).hp,r.hp+30);g.potions--;
  r.checkpoint="path";
}
export function walk(g,d){
  const r=g.run,next=r.pos+d,tile=r.tiles[next];
  if(tile==="#")return "";
  if(next===at(13,10)&&g.potions)return r.opened?"Open Bag and heal first.":"Find the chest to the east.";
  if(next===at(13,8)&&r.turn%3===2&&r.hp<=4)return "Elowen catches you. Wait or go around.";
  if((next===chest&&tile==="$")||(next===secret&&tile==="?")){
    r.tiles[next]=".";
    X.step(g,d);
    if(r.pos!==next){r.tiles[next]=tile;return ""}
    if(next===secret){r.discovered=true;return "A hidden alcove! Look for glints in stone."}
    equip(g);return "Practice blade found! Inspect it in Bag.";
  }
  const msg=X.step(g,d);
  if(r.fight){
    const foe=enemy(r);
    X.journal(g).book[foe.species].tests=[X.weakness(foe)];
    if(foe.kind===2){r.checkpoint="shrine";r.hp=Math.max(30,r.hp)}
  }

  if(r.pos===at(13,6)&&r.checkpoint==="path")r.checkpoint="shrine";
  return msg;
}

export function lessonTurn(g,id){
  const r=g.run,e=enemy(r),turn={};
  const boss=e.kind===2,heavy=boss&&e.phase===2&&!r.guarded;
  if(!allowed(g).includes(id))return;
  r.rescued=false;
  // The telegraphed strike is lethal without guard. Shield prevents an
  // accidental critical hit from bypassing the rescue demonstration.
  if(heavy){e.turn=2;e.lv=50;e.shield=true}
  const hp=r.hp;
  X.act(g,id,turn,{
    victory(run,target){
      run.foes=run.foes.filter(a=>a!==target);run.fight=null;run.group=[];
      run.checkpoint=boss?"restored":"armory";
      return boss?"The shrine awakens":"The courtyard is clear";
    },
    rescue(run){
      run.hp=hp;run.rescued=true;
      e.hp=16;e.turn=2;e.phase=2;
    }
  });
  if(boss&&r.fight){
    e.lv=1;e.shield=false;
    if(heavy&&!r.rescued){r.guarded=true;e.lessonCounter=true;r.blocked=turn.replies[0].damage}
    if(e.phase===2&&!r.guarded)e.turn=2;
  }
  return turn;
}
export function allowed(g){
  const r=g.run,e=enemy(r);
  if(!e)return [];
  if(e.kind!==2)return e.turn?[1]:[-1];
  if(e.phase===1)return [-5];
  return r.guarded?[-7]:[-6,-1];
}
