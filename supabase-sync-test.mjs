import {replica} from "./supabase-local.mjs";
import assert from "node:assert/strict";
import {fresh,rollover} from "./rules.js";
import {upgrade} from "./sanctuary/model.mjs";
import {quote} from "./divine.mjs";
import {recordTurn,practice} from "./sentinel-record.mjs";
import {changes} from "./guardian-outbox.mjs";
import {randomBytes} from "node:crypto";

const {db,request,rpc}=await replica();
const count=async table=>(await db.query("select count(*)::int n from realm_data."+table)).rows[0].n;
const expect=data=>{assert(!data.error,data.error);return data};
async function create(name){
  const token=randomBytes(32).toString("hex");
  const {owner}=expect(await request({action:"register",token,payload:{}}));
  const call=(action,payload={})=>request({action,token,payload:{owner,...payload}});
  const g=upgrade(fresh());g.name=name;g.zone="UTC";rollover(g);
  g.share=[true,true,true];g.hair=6;g.expression=3;
  g.sanctuary.owned["0/0"]={count:1,discovered:Date.now()};
  Object.assign(g.sanctuary,{equipped:"0/0",bg:2,fx:12});
  g.monthly={history:[{stat:1,id:"walk",name:"Private objective",eligible:true,completed:Date.now()-2000}]};
  expect(await call("save",{rev:0,game:g}));
  return {owner,call,token};
}
try{
  assert.equal(await count("heroes"),0);
  await assert.rejects(()=>db.transaction(tx=>tx.exec("set local role anon; select public.realm_verified(null,null,null)")),/permission denied/);
  const a=await create("Alder"),b=await create("Briar");
  assert.equal(await count("heroes"),2);
  const friends=async who=>expect(await who.call("friends")).list;
  assert.equal((await a.call("load",{owner:b.owner})).status,401);
  assert.equal((await a.call("lookup",{code:b.owner})).name,"Briar");
  expect(await a.call("request",{code:b.owner}));
  const inbound=(await friends(b))[0];
  assert(!inbound.profile&&inbound.status==="received");
  expect(await b.call("accept",{code:a.owner}));
  for(const who of [a,b]){
    const friend=(await friends(who))[0];
    assert.equal(friend.status,"friend");
    assert.equal(friend.profile.hair,6);assert.equal(friend.profile.expression,3);
    assert.deepEqual(friend.profile.companion,{variant:"0/0",background:2,effect:12});
  }
  console.log("PASS registration, owner isolation, request, acceptance, appearance and companion profile");
  const before=expect(await a.call("login"));
  const offer=quote(before.game,Date.now(),1,"walk","local-trial");
  const start={rev:before.rev,offer};
  let row=expect(await a.call("guardian_start",start));
  assert.equal(expect(await a.call("guardian_start",start)).rev,row.rev);
  assert.equal(row.game.divine.debits.length,1);
  assert.equal((await a.call("save",before)).status,409);
  const old=structuredClone(row);
  const play=(n,slot="active")=>{
    const commands=[];
    for(let i=0;i<n;i++){
      const game=row.game,d=game.divine,entry=d[slot];
      if(!entry||entry.battle.phase==="victory")break;
      const battle=entry.battle;
      const move=battle.phase==="turn"?battle.empowered===2?"titan":"attack":"begin";
      const prior={...game};
      Object.assign(game,recordTurn(game,slot,entry.request,battle,move,Date.now()).patch);
      commands.push(...changes(d,game.divine,prior,game));
    }
    return commands;
  };
  async function save(commands=[]){
    const data=expect(await a.call("save",{...row,commands}));
    row=expect(await a.call("load"));assert.equal(row.rev,data.rev);
  }
  const offline=play(3);await save(offline);
  assert.equal(row.game.divine.active.battle.turn,2);
  assert.equal((await a.call("save",old)).status,409);
  assert.equal((await a.call("save",{...row,game:{...row.game,divine:null}})).status,409);
  const forged=structuredClone(row.game);forged.divine.victories.push({stat:6,rank:5,seal:"Fake"});
  await assert.rejects(()=>rpc("realm",{action:"save",token:a.token,payload:{owner:a.owner,rev:row.rev,game:forged}}));
  const commands=play(55),victory={...row,commands};
  const wrong=structuredClone(commands);
  wrong.at(-1).boundary[1].gold++;
  assert.equal((await a.call("save",{...row,commands:wrong})).status,400);
  row.game.gold+=7; // unrelated earnings before reconnect
  await save(commands);
  assert.equal((await a.call("save",victory)).status,409);
  assert.equal(row.game.gold,before.game.gold+5+7);
  assert.equal(row.game.divine.victories.length,1);
  assert.equal(row.game.divine.victories[0].entitlement.id,"life-1");
  assert.equal(row.game.monthly.history[0].sealed,offer.request);
  console.log("PASS online confirmation, offline turns, stale saves, direct ledger protection and exactly one payout");
  const d=row.game.divine;
  row.game.divine={...d,pending:null,revision:d.revision+1};
  await save(changes(d,row.game.divine));
  const active=row.game.divine;
  Object.assign(row.game,practice(row.game,false,"rematch",0,1));
  await save([...changes(active,row.game.divine),...play(45,"practice")]);
  assert.equal(row.game.gold,before.game.gold+5+7);
  assert.equal(row.game.divine.victories.length,1);
  const earned=row.game.divine;
  row.game.divine={...earned,display:{seals:[6,6,41],title:"Divine Initiate"},aura:"equilibrium",revision:earned.revision+1};
  await save(changes(earned,row.game.divine));
  const friend=(await friends(b))[0].profile;
  assert.deepEqual(friend.divine.seals,[6]);assert.equal(friend.divine.title,"Divine Initiate");
  assert.equal(friend.divine.aura,null);
  assert(!JSON.stringify(friend).includes("Private objective"));
  row.game.share[2]=false;await save();
  assert(!(await friends(b))[0].profile.divine);
  expect(await b.call("remove",{code:a.owner}));assert.equal((await friends(a)).length,0);
  expect(await a.call("block",{code:b.owner}));assert.equal((await friends(b)).length,0);
  assert((await b.call("lookup",{code:a.owner})).error);
  expect(await a.call("unblock",{code:b.owner}));
  assert.equal(await count("links"),0);
  assert.equal((await b.call("load")).rev,1);
  console.log("PASS rematch, featured seals, private objectives, sharing, removal, block/unblock and unchanged second save");
}finally{await db.close()}
