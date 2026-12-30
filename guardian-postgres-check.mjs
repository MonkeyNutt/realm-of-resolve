// Run with Node and a local PGlite package. Never takes a connection URL.
import {readFileSync} from "node:fs";
import assert from "node:assert/strict";
import {transition,project} from "./guardian-service.mjs";
import {fresh} from "./rules.js";
import {quote} from "./divine.mjs";
const {PGlite}=await import(process.argv[2]||"@electric-sql/pglite");
const db=new PGlite();
const migration=readFileSync(new URL("divine-review.sql",import.meta.url),"utf8");
const time=Date.UTC(2026,10,22);
const query=async(s,params=[])=>(await db.query(s,params)).rows[0];
const read=async code=>query("select game,rev::integer,profile from realm_data.heroes where code=$1",[code]);
try{
  await db.exec("create role anon;create role authenticated;create schema realm_data;create table realm_data.heroes(code text primary key,game jsonb,rev bigint, profile jsonb);");
  for(const code of ["a","b"]){
    const game={...fresh(),name:code,progressGeneration:1,zone:"UTC",share:[false,false,true],monthly:{history:[{id:"walk",name:"Private objective",stat:1,eligible:true,completed:time-1}]}};
    await query("insert into realm_data.heroes values ($1,$2,0,'{}')",[code,JSON.stringify(game)]);
  }
  const prior=await read("a"),other=await read("b");
  await db.exec(migration);await db.exec(migration);
  assert.deepEqual(prior,await read("a"));
  for(const actor of ["anon","authenticated"]){
    const access=await query("select has_table_privilege($1,'realm_data.divine_checkpoints','select') as view,has_function_privilege($1,'realm_data.commit_divine(text,text,bigint,jsonb,jsonb,jsonb)','execute') as write",[actor]);
    assert(!access.view&&!access.write);
  }
  let row={...prior,actions:[]};
  const submit=async(cmd,next)=>query("select realm_data.commit_divine('a','1',$1,$2,$3,$4)::int as revision",[cmd.rev,JSON.stringify(cmd),JSON.stringify(next.game),JSON.stringify({divine:project(next.game,"friend")})]);
  const send=async cmd=>{
    const next=transition(row,cmd,time);
    const once=await submit(cmd,next);
    assert.deepEqual(await submit(cmd,next),once);
    assert.equal(once.revision,next.rev);
    row=next;
  };
  const start={op:"start",id:"offer",rev:0,generation:1,offer:quote(prior.game,time,1,"walk","offer")};
  await send(start);
  await assert.rejects(()=>submit({...start,id:"sibling"},row));
  assert.equal((await read("a")).rev,1);
  for(let i=0;i<35&&row.game.divine.active;i++){
    const a=row.game.divine.active,b=a.battle;
    const move=b.phase!=="turn"?"begin":b.empowered===2?"titan":"attack";
    await send({op:"turns",id:"move-"+i,request:"offer",rev:row.rev,generation:1,slot:"active",actions:[...a.log.actions,move]});
  }
  const winner=await read("a");
  assert.equal(winner.game.divine.victories.length,1);
  assert.equal(winner.game.gold,prior.game.gold+5);
  assert.equal(winner.profile.divine.count,1);
  assert(!JSON.stringify(winner.profile).includes("Private"));
  assert.deepEqual(other,await read("b"));
  await db.exec("begin;update realm_data.heroes h set game=b.prior_game,profile=b.prior_profile,rev=b.revision from realm_data.divine_checkpoints b where h.code=b.hero and h.code='a' and b.revision=0 and b.generation='1'");
  assert.deepEqual(prior,await read("a"));
  await db.exec("rollback");
  assert.deepEqual(winner,await read("a"));
  console.log("PASS isolated PostgreSQL migration twice, private grants, revision checks, domain victory, duplicate receipts, backup, restore, rollback");
}finally{await db.close()}
