// Standalone local replica. No production client, database URL, keys or player rows.
import http from "node:http";
import fs from "node:fs";
import {gateway} from "./guardian-gateway.mjs";
const read=f=>fs.readFileSync(new URL("./"+f,import.meta.url),"utf8");
export async function replica(){
  const {PGlite}=await import(process.env.PGLITE_MODULE||"../guardian-database-test/package/dist/index.js");
  const db=new PGlite();
  await db.exec(read("supabase-fixture.sql"));
  for(let i=0;i<2;i++)await db.exec(read("divine-review.sql")+read("guardian-adapter.sql")+read("weapon-review.sql")+read("armor-review.sql"));
  async function rpc(name,{action,token,payload,projection}){
    const normal=name==="realm";
    if(!normal&&name!=="realm_verified")throw Error("Unknown function");
    const params=normal?[action,token,JSON.stringify(payload)]:[token,JSON.stringify(payload),JSON.stringify(projection)];
    return db.transaction(async tx=>{
      await tx.exec("set local role "+(normal?"anon":"service_role"));
      const sql=normal?"select public.realm($1,$2,$3::jsonb) as result":"select public.realm_verified($1,$2::jsonb,$3::jsonb) as result";
      return (await tx.query(sql,params)).rows[0].result;
    });
  }
  return {db,rpc,request:body=>gateway(rpc,body)};
}
export async function serve(port=0){
  const local=await replica();
  const root="/realm-of-resolve/";
  const server=http.createServer(async(req,res)=>{
    const origin="http://127.0.0.1:"+req.socket.localPort;
    if(req.headers.host!==origin.slice(7))return res.writeHead(403).end();
    res.setHeader("Content-Security-Policy","default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self'; worker-src 'none'; frame-ancestors 'none'");
    res.setHeader("Cache-Control","no-store");
    const path=req.url.split("?")[0];
    if(!path.startsWith(root))return res.writeHead(302,{Location:root}).end();
    const f=path.slice(root.length)||"index.html";
    if(f==="rpc"){
      if(req.method!=="POST"||req.headers.origin!==origin||req.headers["content-type"]!=="application/json")return res.writeHead(403).end();
      let raw="";
      for await(const data of req){raw+=data;if(raw.length>2200000)return res.writeHead(413).end()}
      res.setHeader("Content-Type","application/json");
      try{res.end(JSON.stringify(await local.request(JSON.parse(raw))))}
      catch{res.writeHead(400).end('{"error":"Local database rejected this request."}')}
      return;
    }
    if(f==="sw.js"||!/^((?:sanctuary|divine)\/)?[\w-]+\.(?:m?js|html|wav|woff2|png|css|webmanifest)$/.test(f))
      return res.writeHead(404).end();
    res.setHeader("Content-Type",({wav:"audio/wav",html:"text/html; charset=utf-8",woff2:"font/woff2",png:"image/png",css:"text/css",webmanifest:"application/json"})[f.split(".").pop()]||"text/javascript");
    if(f==="config.js")return res.end('export const endpoint="./rpc",guardianEndpoint="./rpc",publishable="",homeVisits=false;');
    const url=new URL("./"+f,import.meta.url);
    if(!fs.existsSync(url))return res.writeHead(404).end();
    if(f==="index.html")return res.end(read(f).replace('import "./reset.js";','').replace("</body>",'<aside style="position:fixed;left:0;top:0;font-size:11px;pointer-events:none;z-index:900;background:#183644;color:white">LOCAL TEST · Synthetic heroes only</aside></body>'));
    fs.createReadStream(url).pipe(res);
  });
  server.on("close",()=>local.db.close());
  return server.listen(port,"127.0.0.1");
}
if(import.meta.main)await serve(Number(process.argv[2])||48259);
