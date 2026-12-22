// Local, disposable review build. Never include real accounts or cloud configuration.
import fs from "node:fs";
import path from "node:path";
const read=f=>fs.readFileSync(f,"utf8");
const css=(read("style.css")+read("sanctuary/style.css")).replace(/url\((\w+.woff2)\)/g,(_,file)=>"url(data:font/woff2;base64,"+fs.readFileSync(file).toString("base64")+")");
const sources={};
for(const f of ["rules.js","art.js","audio.js","dungeon.js","app.js","save.js","remote.js","sanctuary/art.mjs","sanctuary/model.mjs","sanctuary/lore.mjs","sanctuary/ui.mjs","sanctuary/display.mjs","sanctuary/time.mjs"]){
 let s=f==="remote.js"?'export function remote(){throw Error("Offline preview")}export function copySyncKey(){}':read(f);
 s=s.replace(/from\s*["'](\.[^"']+)["']/g,(_,spec)=>'from "' + path.posix.join(path.posix.dirname(f),spec)+'"');
 if(f==="app.js")s=s.split('if ("serviceWorker"')[0]+`
 g.name="Preview";g.won=6;g.gold=20000;R.rollover(g);
 const demo=g.sanctuary;
 demo.dust=2000;
 Object.assign(demo.progress,{quests:2600,active:150,streak:120});
 for(let id=0;id<18;id++)for(let t=0;t<5;t++)
   demo.owned[id+"/"+t]={count:1,discovered:Date.now()};
 demo.equipped="2/2";
 for(let i=0;i<5;i++){
  const e={uid:++demo.serial,id:i*3,tier:i,origin:i===4?6:i,found:Date.now()};
  delete demo.owned[e.id+"/"+i];
  demo.vault.push(e);
  Sanctuary.start(demo,e.uid,i,Date.now()-(i===2?configTime(i)-180000:configTime(i)));
 }
 function configTime(i){return Sanctuary.config.hours[i]*3600000}
 for(let id=0;id<18;id++)demo.vault.push({id,uid:++demo.serial,origin:Math.floor(id/3),tier:id%4,found:Date.now()});
 go("pets");
 document.title="Sanctuary preview · temporary hero";
 document.querySelector("head").insertAdjacentHTML("beforeend","<style>.san header b::after{content:\u0027 · Preview\u0027}</style>");
 if(location.hash==="#test"||window.name==="suite"){
  const check=(v,m)=>{if(!v)throw Error(m)};
  const click=async a=>{await run("san "+a);paint(800)};
  for(let i=0;i<6;i++){
   await click("tab:"+i);check($(".san"),"tab "+i);
   check($(".inside").scrollWidth<=$(".inside").clientWidth+1,"overflow "+i);
  }
  await click("tab:2");
  await click("hatch:0");await click("skip");await click("quick");
  check(demo.equipped==="0/0","equip");
  await click("tab:1");await click("start:6");check(demo.slots[0]?.uid===6,"start");
  await click("tab:3");await click("divine:0");check(demo.held.length===1,"hold");
  await click("tab:4");await click("preview:1");await click("buy:1");await run("yes");await click("wear:1");
  check(demo.bg===1,"shop");
  await click("tab:0");
  for(let i=0;i<18;i++)for(let j=0;j<5;j++){
   await click("view:"+i+"/"+j);check($(".showcase canvas"),"view");
  }
  document.title="PASS "+innerWidth;parent.postMessage(document.title,"*");
 }
 if(/^egg[0-4]$/.test(window.name)){
  const index=Number(window.name.at(-1));
  demo.slots[index].end=Date.now()-1;
  await run("san hatch:"+index);
  let sawEgg=false,sawSplit=false,sawShape=false;
  const timer=setInterval(()=>{
   const shell=document.querySelector(".burst [data-egg]");
   const pet=document.querySelector(".hatchling");
   if(shell&&pet){
     const alpha=(canvas,x,y)=>canvas.getContext("2d").getImageData(x,y,1,1).data[3];
     sawEgg ||= shell.style.opacity==="1"&&alpha(shell,32,30)>0;
     sawSplit ||= +shell.style.opacity>0 && +shell.style.opacity<1 && alpha(shell,32,30)===0;
     sawShape ||= +pet.style.opacity===1 && alpha(pet,0,0)===0 &&
       pet.getContext("2d").getImageData(0,0,96,96).data.some((v,i)=>i%4===3&&v>0);
   }else{
     clearInterval(timer);
     parent.postMessage(window.name+(sawEgg&&sawSplit&&sawShape&&document.querySelector(".ceremony h3")?" PASS":" FAIL"),"*");
   }
  },50);
 }
 if(/^#egg[0-4]$/.test(location.hash)){
  const index=Number(location.hash.at(-1));
  demo.slots[index].end=Date.now()-1;
  await run("san hatch:"+index);
 }
 if(location.hash==="#hatch")UI.act(g,"tab:2",{render,save,toast,confirmBox});
`;
 sources[f]=s;
}
const body=read("index.html").replace(/<link[^>]+>/g,"").replace("</head>","<style>"+css+"</style></head>").replace(/<script type="module"[^]*<\/script>/,()=>`<script>
const mem=new Map(),storage={getItem:k=>mem.get(k)||null,setItem:(k,v)=>mem.set(k,v),removeItem:k=>mem.delete(k)};
window.onerror=m=>document.title=m;
window.onunhandledrejection=e=>parent.postMessage(document.title="ERROR "+e.reason,"*");
const sources=${JSON.stringify(sources).replaceAll("<","\\u003c")};
const map=document.createElement('script');map.type='importmap';
const imports={};
for(const [k,v] of Object.entries(sources))imports[k]=URL.createObjectURL(new Blob(['const localStorage=storage,sessionStorage=storage;\\n',v],{type:'text/javascript'}));
map.textContent=JSON.stringify({imports});document.head.append(map);
import("app.js").catch(e=>{document.title="ERROR "+e.message;document.body.append(e.stack);parent.postMessage(document.title,"*")});
</script>`);
fs.writeFileSync("../Sanctuary-Preview.html",body);

const suite='<title>Checking</title><body><script>const source='+JSON.stringify(body).replaceAll("<","\\u003c")+';document.title="";onmessage=e=>document.title+=e.data+" ";for(const width of [320,375,430,1060]){let frame=document.createElement("iframe");frame.name="suite";frame.width=width;frame.height=800;frame.srcdoc=source;document.body.append(frame)}</script>';
if(process.argv.includes("--suite"))fs.writeFileSync("../Sanctuary-tests.html",suite);

if(process.argv.includes("--hatch-suite"))fs.writeFileSync("../Sanctuary-tests.html",suite.replace("[320,375,430,1060]","[0,1,2,3,4]").replace('frame.name="suite";frame.width=width','frame.name="egg"+width;frame.width=375'));
