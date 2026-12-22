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
return http.createServer((req,res)=>{
  const path=req.url.split("?")[0];
  if(!path.startsWith(prefix))return res.writeHead(302,{Location:prefix}).end();
  const f=path.slice(prefix.length)||"index.html";
  if(!/^(sanctuary\/)?[\w-]+\.(?:m?js|html|woff2|png|css|webmanifest)$/.test(f)||!fs.existsSync(f))return res.writeHead(404).end();
  res.setHeader("Content-Security-Policy","connect-src 'self'");
  res.setHeader("Content-Type",({html:"text/html; charset=utf-8",js:"text/javascript",mjs:"text/javascript",css:"text/css",woff2:"font/woff2",png:"image/png"})[f.split(".").pop()]||"application/json");
  if(f==="save.js")return res.end(fs.readFileSync(f,"utf8").replace('const slot = "realm." + (owner || "guest");','const slot = globalThis.demoSlot || "realm.guest";'));
  if(f==="index.html")return res.end(fs.readFileSync(f,"utf8").replace('src="app.js"></script>',`>
    import {seed,enter} from "./demo.mjs";seed(${JSON.stringify(game)});
    ${script}
    if(!globalThis.testFlow)await enter();
    if(location.hash==="#town") document.querySelector('[data-a="go town"]').click();
    </script>`));
  if(f==="config.js")return res.end('export const endpoint="/disabled",publishable=""');
  if(f==="sw.js")return res.writeHead(404).end();
  res.end(fs.readFileSync(f));
}).listen(port,"127.0.0.1");
}
if(import.meta.main)start(Number(process.argv[2])||48172);
