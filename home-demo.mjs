// Loopback-only simulated identities. A visitor can only send a preset guestbook action.
import {randomUUID} from "node:crypto";
import {messages,snapshot} from "./residence.mjs";
export function homes(){
 const accounts=new Map(),sessions=new Map(),entries=[],pairs=new Set(["iris:rowan"]);
 for(const id of ["iris","rowan","newcomer"]){
   const a={name:id==="iris"?"Iris":id==="rowan"?"Rowan":"Pip",code:id,token:randomUUID()};
   accounts.set(id,a);sessions.set(a.token,a);
 }
 const clock=()=>Date.now();
 function handle(token,op,data,time=clock()){
   const me=sessions.get(token);
   if(!me)throw Error("Guest unavailable");
   const allowed=a=>a&&pairs.has([me.code,a.code].sort().join(":"));
   if(op==="update"){
     if(!me.home)throw Error("Home is private");
     me.home=snapshot(data.home);return {};
   }
   if(op==="share"){
     if(typeof data.enabled!=="boolean")throw Error("Invalid setting");
     me.home=data.enabled?snapshot(data.home):null;
     return {};
   }
   const owner=data.friend?accounts.get(data.friend):me;
   if(!owner||owner!==me&&(!allowed(owner)||!owner.home))throw Error("This home is private");
   if(op==="access")return {};
   if(op==="visit"&&owner!==me)return {home:owner.home};
   const day=new Date(time).toISOString().slice(0,10);
   const log=entries.filter(a=>a.owner===owner.code);
   const used=log.filter(a=>a.day===day&&a.code===me.code).map(a=>a.type);
   if(op==="book")return {entries:log.slice(-30).reverse().map(({day,name,type})=>({day,name,type})),used,
     friends:[...accounts.values()].filter(allowed).map(a=>({code:a.code,name:a.name,shared:!!a.home}))};
   if(op!=="note"||me===owner||!Number.isInteger(data.type)||!messages[data.type])throw Error("Invalid action");
   if(used.some(i=>Math.min(2,i)===Math.min(2,data.type)))throw Error("Already sent today");
   entries.push({code:me.code,owner:owner.code,day,type:data.type,name:me.name});
   return {};
 }
 return {accounts,handle,pairs,async respond(req,res){
   res.setHeader("Content-Type","application/json");
   try{
     if(req.method!=="POST"||req.headers.origin!=="http://"+req.headers.host)throw Error("Local requests only");
     let raw="";
     for await(const chunk of req){raw+=chunk;if(raw.length>200000)throw Error("Too large")}
     const {op,data}=JSON.parse(raw);
     res.end(JSON.stringify(handle(req.headers["x-guest"],op,data)));
   }catch(e){res.writeHead(403);res.end(JSON.stringify({error:e.message}))}
 }};
}
