import {designs as allDesigns,slots,icon,render} from "./armor-art.mjs";
import {samples,sprite} from "./weapon-samples.mjs";
const designs=allDesigns.slice(0,20);
const $=s=>document.querySelector(s),grid=$("#grid"),sheet=$("#sheet"),modal=$("dialog");
const color={Tutorial:"#e3c492",Common:"#fff8e0",Uncommon:"#86ee82",Rare:"#71c5ff",Epic:"#dc96ff",Boss:"#ed9aff",Divine:"#ffab52",Seasonal:"#97ddea",Legacy:"#59fce1"};
function tile(n=80){const e=document.createElement("canvas");e.width=e.height=n;return e}
const set=i=>Array(6).fill(i),weapon=tile(32),hero=$("#hero");
let view=0,id=0,look=set(0),t=1,dir=0,walk=false,fx=true,spin=false,held=false,safe=false,reveal=-9;
let paused=matchMedia("(prefers-reduced-motion: reduce)").matches;
const cards=designs.map(({name,tier},i)=>{
 const btn=document.createElement("button"),e=tile();
 btn.className="tile";btn.innerHTML='<small style="color:'+color[tier]+'">'+tier+'</small>';
 const span=document.createElement("span");span.textContent=name;
 btn.append(e,span);grid.append(btn);btn.onclick=()=>open(i);return e;
});
function build(mode){
 let cols=mode===0?5:mode===3?4:1;
 const w=[1100,936,1020,960][mode],h=[940,2210,3330,858][mode];
 sheet.width=w;sheet.height=h;
 const c=sheet.getContext("2d");c.imageSmoothingEnabled=false;
 function text(str,x,y,size=21,k="#fff4d6"){
  c.fillStyle=k;c.font=size+"px label, monospace";c.textAlign="center";c.fillText(str,x,y);
 }
 c.fillStyle="#0b0d1a";c.fillRect(0,0,w,h);
 text("REALM OF RESOLVE     /     "+["ARMOR ATELIER","EQUIPMENT","TURNAROUNDS","GAME SCALE"][mode]+"     /     PHASE 01",w/2,35,25,"#efcf8e");
 const headings=mode===1?slots:mode===2?["Front","Right","Back","Left"]:[];
 headings.forEach((s,i)=>text(s,275+i*(mode===1?116:202),74,20,"#8bd9d0"));
 designs.forEach(({name,tier},i)=>{
  const W=w/cols,H=[220,106,162,160][mode],x=i%cols*W,y=(headings.length?84:52)+Math.floor(i/cols)*H;
  c.fillStyle=i%2?"#181c32":"#1e2039";c.fillRect(x+3,y+3,W-6,H-6);
  const cx=x+(cols===1?109:W/2);
  text(tier.toUpperCase(),cx,y+(cols===1?H/2-6:23),16,color[tier]);
  text(name,cx,y+(cols===1?H/2+17:H-13),name.length>20?16:19);
  if(mode===1)slots.forEach((_,j)=>c.drawImage(icon(i,j,safe),235+j*116,y+13,80,80));
  else{
   const e=tile();
   for(let j=0;j<(mode===2?4:1);j++){
    render(e,set(i),{dir:j,t:1,safe,fx:mode!==3});
    if(mode===3){
     c.drawImage(e,cx-92,y+36,80,80);c.drawImage(e,cx+29,y+52,48,48);
     text("1:1",cx-51,y+124,15);text("60%",cx+53,y+124,15);
    }else c.drawImage(e,mode===2?195+j*202:cx-80,y+(mode===2?1:28),160,160);
   }
  }
 });
 $("#save").href=sheet.toDataURL();$("#save").download="armor-"+["sets","equipment","directions","scale"][mode]+".png";
}
const tabs=[...document.querySelectorAll("nav button")].slice(0,4);
function switchView(i){
 view=i;tabs.forEach((b,j)=>b.setAttribute("aria-pressed",j===i));
 grid.style.display=i?"none":"grid";sheet.style.display=i?"block":"none";sheet.hidden=!i;build(i);draw();
}
tabs.forEach((b,i)=>b.onclick=()=>switchView(i));
const controls=slots.map((name,i)=>{
 const row=document.createElement("label"),input=document.createElement("select");row.textContent=name;
 input.add(new Option("Hidden",-1));designs.forEach((d,j)=>input.add(new Option(d.name,j)));
 input.onchange=()=>{look[i]=Number(input.value);refresh()};row.append(input);$("#parts").append(row);return input;
});
const direction=[...document.querySelectorAll("#dirs button")];
direction.forEach((b,i)=>b.onclick=()=>{spin=false;dir=i;refresh()});
function refresh(){
 controls.forEach((s,i)=>s.value=look[i]);
 $("#status").textContent=look.every(v=>v===id)?designs[id].effect:"Mixed appearance";
 $("#show").disabled=!look.every(v=>v===id)||!fx;
 for(const [s,v] of Object.entries({spin,walk,fx,weapon:held}))$("#"+s).setAttribute("aria-pressed",v);
 $("#pause").textContent=$("#stop").textContent=paused?"Resume":"Pause";
 $("#safe").checked=$("#soft").checked=safe;draw();
}
function open(i){
 id=(20+i)%20;look=set(id);dir=0;spin=false;reveal=-9;
 $("h2").textContent=designs[id].name;
 $("#weapon").textContent=designs[id].weapon;
 sprite(weapon,samples.findIndex(s=>s[0]===designs[id].weapon),1000);
 if(!modal.open)modal.showModal();refresh();
}
$("#close").onclick=()=>modal.close();$("#next").onclick=()=>open(id+1);$("#prev").onclick=()=>open(id-1);
$("#mix").onclick=()=>{look=[7,19,2,6,12,15];refresh()};
$("#reset").onclick=()=>open(id);
$("#walk").onclick=()=>{walk=!walk;refresh()};
$("#spin").onclick=()=>{spin=!spin;refresh()};
$("#weapon").onclick=()=>{held=!held;refresh()};
$("#fx").onclick=()=>{fx=!fx;refresh()};
$("#show").onclick=()=>{reveal=t;paused=false;refresh()};
$("#stop").onclick=$("#pause").onclick=()=>{paused=!paused;refresh()};
$("#soft").onchange=$("#safe").onchange=e=>{safe=e.target.checked;switchView(view);refresh()};
function draw(){
 if(!view&&!modal.open)cards.forEach((e,i)=>render(e,set(i),{t,safe}));
 if(!modal.open)return;
 const face=spin?Math.floor(t*1.4)%4:dir;
 direction.forEach((b,j)=>b.setAttribute("aria-pressed",j===face));
 const burst=Math.max(0,Math.sin(Math.min(1,(t-reveal)/2.4)*Math.PI));
 render(hero,look,{t,dir:face,walking:walk,safe,fx,burst,weapon:held?weapon:null});
}
await document.fonts.ready;
switchView(0);refresh();
setInterval(()=>{if(!paused&&!document.hidden&&(!view||modal.open)){t+=.1;draw()}},100);
