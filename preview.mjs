import {lab} from "./guardian-lab.mjs";
import {residenceFixture} from "./home-fixture.mjs";
import {homes} from "./home-demo.mjs";
import {state} from "./workshop.mjs";
// Local-only guest demo. No hosted credentials or remote calls.
import http from "node:http";
import fs from "node:fs";
import {fresh,rollover} from "./rules.js";
const game=fresh();
Object.assign(game,{name:"Rowan",gold:250,total:750});
rollover(game);
// Simulated prior extractions in the loopback demo only.
const fixture=state(game);
fixture.plans=[0,1,2,3,4,5];
fixture.stock=Object.fromEntries(Array.from({length:18},(_,id)=>[id,id%3===2?4:14]));
const prefix="/realm-of-resolve/";
export function start(port=48172,script='await import("./app.js");') {
const trials=lab();
const social=homes();
social.handle(social.accounts.get("iris").token,"share",{enabled:true,home:residenceFixture(game,"iris").home});
return http.createServer((req,res)=>{
  const path=req.url.split("?")[0];
  if(!path.startsWith(prefix))return res.writeHead(302,{Location:prefix}).end();
  const f=path.slice(prefix.length)||"index.html";
  if(req.headers.host!=="127.0.0.1:"+req.socket.localPort&&req.headers.host!=="localhost:"+req.socket.localPort)return res.writeHead(403).end();
  if(f==="trial-api")return trials(req,res);
  if(f==="house-api")return social.respond(req,res);
  const local=social.accounts.get(new URL(req.url,"http://localhost").searchParams.get("player"));
  if(!/^((?:sanctuary|divine)\/)?[\w-]+\.(?:m?js|html|wav|woff2|png|css|webmanifest)$/.test(f)||!fs.existsSync(f))return res.writeHead(404).end();
  res.setHeader("Content-Security-Policy","connect-src 'self'");
  res.setHeader("Content-Type",({wav:"audio/wav",html:"text/html; charset=utf-8",js:"text/javascript",mjs:"text/javascript",css:"text/css",woff2:"font/woff2",png:"image/png"})[f.split(".").pop()]||"application/json");
  if(f==="monuments.mjs")return res.end(fs.readFileSync(f,"utf8")
    .replace("if(playable(active)&&(!owner||guardianSync))", "if(!simulated&&playable(active)&&!owner)")
    .replace("if(playable(reserved))", "if(!simulated&&playable(reserved))")
    .replace("const stat=target.id;", "const stat=target.id,simulated=['blessing','favor'].includes(new URLSearchParams(location.search).get('archive'));")
    .replace(
    "// Preview-only simulation is injected by the loopback server.",
    `const finish=button("Test only - simulate victory",()=>{
      if(g.divine.active?.request!==active.request)return;
      const divine=structuredClone(g.divine);
      divine.victories.push({...divine.active,status:"sealed",unassisted:true});
      divine.active=null;divine.revision++;
      const monthly=structuredClone(g.monthly);
      for(const q of monthly.history)if(q.id===active.goal)q.sealed=active.request;
      store(g,save,{divine,monthly});draw();
    });
    finish.className="simulate";finish.scrollIntoView({block:"nearest"});`));
  if(f==="dungeon.js")return res.end(fs.readFileSync(f,"utf8").replace("bossArmor(g,rand(stream),rand(stream),rand(stream))",'bossArmor(g,({"armor-boss":.14,"armor-win":.05,"armor-loss":.05,"armor-king":.05})[new URLSearchParams(location.search).get("arsenal")]??rand(stream),rand(stream),rand(stream))'));
  if(f==="weapon-loot.mjs")return res.end(fs.readFileSync(f,"utf8").replace("if(x>=rates[type])return;",'if(type==="boss"&&/^relic[0-9]+$/.test(new URLSearchParams(location.search).get("arsenal")))return relicPools[g.run.world][Number(new URLSearchParams(location.search).get("arsenal").slice(5))%4];if(x>=rates[type])return;').replace("function season(g){",'function season(g){const demo=new URLSearchParams(location.search).get("season");if(["Spring","Summer","Autumn","Winter"].includes(demo))return demo;'));
  if(f==="app.js")return res.end(fs.readFileSync(f,"utf8").replace("Supply.roll(g,time)","Supply.roll(g,time,globalThis.dailyPreviewRng)"));
  if(f==="valley.mjs")return res.end(fs.readFileSync(f,"utf8").replace("const climate=weather(g);","const climate=globalThis.riversideDemo||weather(g);"));
  if(f==="remote.js")return res.end(fs.readFileSync(f,"utf8").replace("async function remote(action,body){","async function remote(action,body){if(globalThis.demoTransport)return globalThis.demoTransport(action,structuredClone(body));"));
  if(f==="save.js")return res.end(fs.readFileSync(f,"utf8").replace('const owner = localStorage.getItem("owner")','const owner = globalThis.demoOwner').replace('const slot = "realm." + (owner || "guest");','const slot = globalThis.demoSlot || "realm.guest";'));
  if(f==="index.html")return res.end(fs.readFileSync(f,"utf8").replace('>import "./reset.js"; import "./app.js";</script>',`>
    ${local?"globalThis.localHouse="+JSON.stringify({id:local.code,token:local.token})+";":""}
    globalThis.elowenStudio=location.hash==="#elowen";
    const {seed,enter}=await import("./demo.mjs");seed(${JSON.stringify(game)});
    const demoSync=await import("./quest-preview.mjs");demoSync.setup();
    ${script}
    await demoSync.controls();
    if(!globalThis.testFlow)await enter();
    if(location.hash==="#town") document.querySelector('[data-a="go town"]').click();
    </script>`));
  if(f==="config.js")return res.end('export const endpoint="/disabled",publishable="",homeVisits=false');
  if(f==="sw.js")return res.writeHead(404).end();
  res.end(fs.readFileSync(f));
}).listen(port,"127.0.0.1");
}
if(import.meta.main)start(Number(process.argv[2])||48172);
