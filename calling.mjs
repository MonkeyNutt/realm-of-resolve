import {callingAudio} from "./audio.js";
const [title,message,invitation,...lines]=[
  "A DIVINE CALLING",
  "Something beyond the mortal realm has witnessed your accomplishment.",
  "The Archivist awaits you within The Chronicle.",
  "Ah\u2026 there you are.",
  "I wondered how long it would take before they noticed you.",
  "Come closer. There is something within these walls that even I had begun to believe was little more than a legend.",
  "Long before this library was built, before Ever-Eve bore its name, there existed a place between the Light and the Dark.",
  "A place where neither could reign supreme.",
  "Its keepers have watched civilizations rise and fall. They have witnessed the courage of kings and the despair of entire kingdoms.",
  "And yet, it was something you accomplished beyond this realm that drew their attention.",
  "They have opened the way."
];

export function witnessed(g){
  return g.monthly?.history?.some(q=>q?.id&&q.eligible===true&&
    Number.isFinite(q.completed)&&q.completed>0&&!q.overdue&&!q.abandoned&&
    (q.deadline==null||q.completed<=q.deadline))??false;
}
export function checkpoint(g,save,stage,line=0){
  g.divineCalling={version:1,stage,line};
  save();
}
const clamp=x=>Math.min(1,Math.max(0,x));
function light(c,x,y,r,color){
  const grad=c.createRadialGradient(x,y,0,x,y,r);
  grad.addColorStop(0,color);grad.addColorStop(1,"transparent");
  c.fillStyle=grad;c.fillRect(x-r,y-r,r*2,r*2);
}
function eclipse(c,x,y,r){
  light(c,x,y,r*2.4,"#ffb449");
  for(const [offset,radius,color] of [[0,r+1,"#ffae48"],[0,r,"#fff7bb"],[1,r-1,"#0a091f"]]){
    c.fillStyle=color;
    for(let j=-radius;j<=radius;j++){
      const w=Math.round(Math.sqrt(radius*radius-j*j));
      c.fillRect(x+offset-w,y+j,2*w+1,1);
    }
  }
}
function symbol(c,t){
  c.clearRect(0,0,240,126);
  c.save();c.translate(120,63);
  light(c,0,0,72,"#675584");
  const join=clamp((t-900)/1450);
  for(let i=0;i<90;i++){
    c.fillStyle=i%3?"#b4b4ff88":"#ffe7a588";
    c.fillRect(i*87%223-111,i*i*7%121-60,1,1);
  }
  c.globalAlpha=1-join;
  for(let y=-53;y<Math.min(54,t/8-53);y++){
    const x=Math.round(Math.sin(y*.23)*3+Math.sin(y*.06)*4+y*.13);
    c.fillStyle="#ec9b4544";c.fillRect(x-4,y,9,1);
    c.fillStyle="#fff2a9";c.fillRect(x,y,2,1);
  }
  c.globalAlpha=clamp((t-600)/350);
  for(let i=0;i<64;i++){
    const a=Math.PI*i/32,r=32+13*Math.cos(4*a),s=i%2?1:-1;
    const spread=Math.sin(Math.PI*clamp((t-600)/1750));
    const x=Math.sin(a)*r*join+s*spread*(18+i%41);
    const y=Math.cos(a)*r*join+(i*19%97-48)*(1-join);
    c.fillStyle=i<32?"#ffe293":"#b38aff";
    c.fillRect(Math.round(x),Math.round(y),2,2);
  }
  if(join>.1)eclipse(c,0,0,Math.round(16*join));
  c.restore();
}
export function calling(g,save,still,visit){
  const dialog=document.createElement("dialog");
  dialog.id="calling";
  dialog.setAttribute("aria-labelledby","callingTitle");
  dialog.innerHTML='<canvas width="240" height="126"></canvas><div><h2 id="callingTitle">'+title+'</h2><p>'+message+'</p><p>'+invitation+'</p><button>Visit The Chronicle</button> <button>Later</button></div><button>Skip</button>';
  document.body.append(dialog);
  const c=dialog.querySelector("canvas").getContext("2d"),copy=dialog.querySelector("div");
  const [go,later,skip]=dialog.querySelectorAll("button");
  copy.hidden=true;
  let frame,start=performance.now();
  callingAudio("fade");
  function finish(){
    cancelAnimationFrame(frame);
    symbol(c,2400);
    copy.hidden=false;skip.hidden=true;
    callingAudio("bell");
    go.focus();
  }
  function tick(now){
    if(now-start>=2400)return finish();
    symbol(c,now-start);frame=requestAnimationFrame(tick);
  }
  function leave(travel){
    cancelAnimationFrame(frame);callingAudio("restore");
    checkpoint(g,save,"invited");dialog.remove();
    if(travel)visit();
  }
  go.onclick=()=>leave(true);later.onclick=()=>leave(false);
  skip.onclick=finish;
  dialog.oncancel=e=>{e.preventDefault();if(copy.hidden)finish();else leave(false)};
  dialog.onkeydown=e=>e.stopPropagation();
  dialog.showModal();
  if(still)finish();else frame=requestAnimationFrame(tick);
}

export function legend(dialog,g,save,reveal){
  const next=dialog.querySelector("button"),skip=document.createElement("button");
  skip.textContent="Skip";
  next.after(skip);
  function page(i){
    checkpoint(g,save,"legend",i);
    dialog.querySelector("p").textContent=lines[i];
    next.textContent=i===lines.length-1?"Open the way":"Continue";
    next.disabled=true;
    setTimeout(()=>{next.disabled=false;if(dialog.open)next.focus()},350);
  }
  function end(){
    checkpoint(g,save,"opening");
    dialog.remove();reveal();
  }
  next.onclick=()=>{
    const i=g.divineCalling.line+1;
    if(i>=lines.length)end();else page(i);
  };
  skip.onclick=end;
  dialog.oncancel=e=>{e.preventDefault();end()};
  page(g.divineCalling.line||0);
}

// Coordinates use the Chronicle's native 16 pixel tiles.
export function threshold(c,ms,elapsed){
  const progress=clamp((elapsed-900)/1700);
  c.save();c.translate(0,-81);
  if(elapsed<2800)light(c,0,-14,60,"#fff4b4");
  if(progress){
    const w=Math.round(25*progress);
    c.fillStyle="#090921";
    for(let i=-w;i<=w;i++)c.fillRect(i,-12-Math.round(Math.sqrt(w*w-i*i)),1,55+Math.round(Math.sqrt(w*w-i*i)));
    for(let i=0;i<65;i++){
      const x=i*47%51-25;
      if(Math.abs(x)>=w)continue;
      c.fillStyle=["#fff0ad","#baa4f3","#728aca"][i%3];
      c.fillRect(x,Math.floor((ms/160+i*13)%62)-21,1,1);
    }
    for(const s of [-1,1]){
      const x=s<0?-w-6:w;
      for(let j=0;j<9;j++){
        const y=-11+j*6;
        c.fillStyle="#201735";c.fillRect(x,y,7,6);
        c.fillStyle=s<0?"#efbc60":"#534879";c.fillRect(x,y,6,5);
        c.fillStyle=s<0?"#fff3b6":"#9986b9";c.fillRect(x,y,2,5);
      }
      for(let i=0;i<=w+6;i++){
        const h=Math.round(Math.sqrt((w+6)**2-i*i));
        c.fillStyle=s<0?"#dc9849":"#42355f";c.fillRect(s*i,-12-h,1,8);
        c.fillStyle=s<0?"#fff7bc":"#9485c5";c.fillRect(s*i,-12-h,1,2);
      }
      c.fillStyle="#dac49c";c.fillRect(x-2,-13,11,3);c.fillRect(x-2,41,11,3);
    }
    if(progress>.52)eclipse(c,0,Math.round(Math.sin(ms/850)*2),Math.round(11*progress));
    c.fillStyle="#f1d592";c.fillRect(-w-6,44,w*2+13,2);
  }
  if(elapsed<3000){
    const f=clamp((elapsed-360)/2450);
    c.globalAlpha=1-f;
    for(let i=0;i<52;i++){
      c.fillStyle=["#efaffa","#7adfff","#fff6c3","#936cff"][i%4];
      c.fillRect(Math.round((i%2?1:-1)*(i%12+f*(17+i%42))),Math.round(-i*7%35+f*(i%3?37:-19)),3,4);
    }
  }
  c.restore();
}
