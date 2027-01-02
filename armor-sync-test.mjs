import {replica} from "./supabase-local.mjs";
import {randomBytes} from "node:crypto";
import assert from "node:assert/strict";
import {fresh,rollover} from "./rules.js";
import {upgrade} from "./sanctuary/model.mjs";
import {initialize,chooseArmor,applySet,saveOutfit,migrateArmor,legacies,divines} from "./armor.mjs";
import {claimId} from "./heirlooms.mjs";
const {db,request}=await replica();
async function create(name){
 const token=randomBytes(32).toString("hex");
 const {owner}=await request({action:"register",token,payload:{}});
 const call=(action,payload={})=>request({action,token,payload:{owner,...payload}});
 const g=upgrade(fresh());g.name=name;rollover(g);initialize(g);g.share=[false,false,false];
 g.sanctuary.progress.quests=750;
 g.awakening={claim:{id:claimId,role:3},showLegacy:true};
 g.stats[0].lv=15;migrateArmor(g);g.armor.path=1;
 applySet(g,legacies[1]);saveOutfit(g,0,"private-outfit");
 assert.equal((await call("save",{rev:0,game:g})).rev,1);
 return {call,owner};
}
try{
 const a=await create("Juniper"),b=await create("Birch");
 const profile=async u=>(await u.call("friends")).list[0]?.profile;
 await a.call("request",{code:b.owner});assert(!await profile(b));await b.call("accept",{code:a.owner});
 for(const user of [a,b]){
  const p=await profile(user);
  assert.equal(p.worn[5].weaponId,"daybreak-greatsword");
  assert.equal(Object.keys(p.armor.seen).length,5);
  assert(!p.armor.look[0]&&!/private-outfit|claims|paths|quests-750/.test(JSON.stringify(p)));
 }
 const device=await a.call("load");
 const requests=[0,1].map(i=>{
  const game=structuredClone(device.game);assert(chooseArmor(game,0,divines[i].id));applySet(game,divines[i]);return game;
 });
 const race=await Promise.all(requests.map(game=>a.call("save",{rev:device.rev,game})));
 assert.equal(race.filter(r=>r.status===409).length,1);
 const saved=await a.call("load"),game=saved.game;
 assert.equal(Object.keys(game.armor.claims).length,1);
 assert.equal((await profile(b)).armor.look[1],game.armor.look[1]);
 assert(!chooseArmor(game,0,divines[2].id));assert.equal(game.armor.outfits[0].name,"private-outfit");
 delete game.armor.outfits[0];game.armor.cape=true;
 assert.equal((await a.call("save",{rev:saved.rev,game})).rev,3);
 assert(!(await profile(b)).armor.look[10]);assert(!(await a.call("load")).game.armor.outfits[0]);
 const invalid=structuredClone(game);invalid.armor.claims["quests-2000"]=divines[2].id;
 for(const p of divines[2].parts)invalid.armor.seen[p.id]=true;
 await assert.rejects(a.call("save",{rev:3,game:invalid}),/Unearned armor/);
 assert.equal((await a.call("load")).rev,3);
 await a.call("remove",{code:b.owner});assert(!await profile(b));
 console.log("PASS local two-account armor sync, concurrent spend, private presets, projected looks, locked claim and removal");
}finally{await db.close()}
