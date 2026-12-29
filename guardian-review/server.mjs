import http from "node:http";
import fs from "node:fs";
export function start(port=48248){
  return http.createServer((req,res)=>{
    const path=req.url.split("?")[0];
    if(path==="/")return res.writeHead(302,{Location:"/guardian-review/"}).end();
    const file=path==="/guardian-review/"?"guardian-review/index.html":path.slice(1);
    if(!/^(?:guardian-review\/(?:art\/|sprites\/)?[\w-]+\.(?:html|css|mjs|png)|(?:sanctuary\/)?[\w-]+\.m?js)$/.test(file)
      ||!fs.existsSync(file))return res.writeHead(404).end();
    res.setHeader("Content-Security-Policy","default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; connect-src 'none'");
    res.setHeader("Content-Type",({html:"text/html",css:"text/css",png:"image/png"})[file.split(".").pop()]||"text/javascript");
    fs.createReadStream(file).pipe(res);
  }).listen(port,"127.0.0.1");
}
if(import.meta.main)start(Number(process.argv[2])||48248);
