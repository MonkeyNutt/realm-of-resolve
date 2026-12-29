import {pen,sky,scales,keeper,stops,islands} from "./sanctum-art.mjs";
import {hero} from "./art.js";
import {libraryMusic} from "./audio.js";
const narration=["Before the first kingdoms rose, before the first blade was forged, there existed a balance.","Light gave birth to possibility.","Darkness gave meaning to its pursuit. Neither was meant to reign alone.","And so, the Guardians were created. To preserve the balance between them.","For countless ages, they have watched. And now, they have called upon a mortal.","They have called upon you."];
export function cross(el,g,save,still,replay,done,signal){
  const short=!replay&&g.sanctumVisit?.crossed;
  if(!replay){g.sanctumVisit={version:1,discovered:true,crossed:!!short};save()}
  libraryMusic("sanctum");
  const dlg=document.createElement("dialog");
  dlg.id="passage";
  dlg.innerHTML='<canvas></canvas><p aria-live="polite"></p><button>Skip</button>';
  el.append(dlg);
  const view=dlg.firstChild,c=view.getContext("2d"),caption=dlg.querySelector("p");
  const {r,oval,glow,star,line}=pen(c);
  const figures=["equinox","nihlyx","kronvek"].map(name=>{
    const img=new Image();img.src="divine/"+name+".png";return img;
  });
  const player=document.createElement("canvas");
  player.width=player.height=48;
  let frame,start=performance.now(),last=-100;
  function finish(){
    signal.removeEventListener("abort",abort);
    cancelAnimationFrame(frame);
    if(!replay&&!short){g.sanctumVisit.crossed=true;save()}
    dlg.remove();done();
  }
  const abort=()=>{cancelAnimationFrame(frame);dlg.remove()};
  signal.addEventListener("abort",abort,{once:true});
  dlg.onkeydown=e=>e.stopPropagation();
  dlg.oncancel=e=>{e.preventDefault();finish()};
  dlg.lastChild.onclick=finish;
  dlg.showModal();
  if(!short&&!replay&&!still)dlg.animate([{opacity:0},{opacity:1}],{duration:1250});
  function tick(now){
    frame=requestAnimationFrame(tick);
    if(now-last<40)return;
    last=now;
    const elapsed=(now-start)/1000;
    if(elapsed>=(short?1.5:54))return finish();
    const beat=Math.min(5,Math.floor(elapsed/9)),t=still?beat*9+5:elapsed,f=(t%9)/9;
    const scale=Math.max(1,Math.floor(Math.min(innerWidth/180,innerHeight/210)));
    const w=Math.ceil(innerWidth/scale),h=Math.ceil(innerHeight/scale);
    if(view.width!==w||view.height!==h){view.width=w;view.height=h}
    c.imageSmoothingEnabled=false;
    sky(c,w,h,t,0,-t*40);
    c.save();c.translate(Math.round(w/2),Math.round(h*.41));
    if(beat===0){
      for(let i=0;i<86;i++){
        const a=i*5.74,d=(i*27+t*(short?130:30))%220;
        line(Math.cos(a)*d,Math.sin(a)*d,Math.cos(a)*d*1.07,Math.sin(a)*d*1.07,i%2?"#ac9cff":"#ffc478");
      }
      hero(player,g,t*1000);c.drawImage(player,-24,-24+Math.round(6*Math.sin(t)),48,48);
    }else if(beat<3){
      const size=beat===1?Math.round(3+Math.min(1,f*3)*28):31;
      glow(0,0,size*3,"#ff982a");oval(0,0,size,size,"#ffbd4c");oval(-2,-2,size-2,size-2,"#fff3a7");
      if(beat===2)oval(90-Math.min(1,f*1.7)*88,-2,30,30,"#140f34");
      for(let j=0;j<70;j++){
        const a=j*.4+t,d=37+j*.86;
        star(d*Math.cos(a),d*Math.sin(a)*.6,j%8?1:2,beat===2&&j%2?"#bc84ff":"#ffe08a");
      }
      if(beat===1)for(let i=0;i<3;i++)oval(78*Math.sin(t*.65+i*2),60*Math.cos(t*.65+i*2),4+i,4+i,["#7cbddd","#f6a56c","#8d7dcb"][i]);
    }else if(beat===3){
      const index=Math.min(2,Math.floor(f*3)),img=figures[index];
      glow(0,0,118,"#b088ff");
      if(img.naturalWidth){
        c.filter="brightness(0.11)";
        const rise=Math.round(24*(1-f*3%1));
        if(index===0){
          for(const s of [-1,1]){
            c.save();c.translate(-8,rise);c.rotate(s*(1-f*3)*.38);
            c.drawImage(img,s<0?0:126,0,126,256,s<0?-78:0,-86,83,168);c.restore();
          }
        }else if(index===1)c.drawImage(img,-80,-68+rise,178,178);
        else c.drawImage(img,6,78,51,59,-70,20-Math.round((f*3-2)*90),140,162);
        c.filter="none";
        if(index===1){oval(3,-10+rise,7,Math.max(1,Math.round(6*Math.sin((f*3-1)*Math.PI))),"#ffcc58");r(2,-13+rise,2,7,"#100622")}
      }
    }else{
      for(const p of islands){
        const x=p.x*3.7,y=p.y*2.7+(beat===4?90*(1-f):0);
        line(0,0,x,y,"#b78852");oval(x,y,11,5,"#585381");r(x-3,y-14,7,14,p.color);star(x,y-16,3,p.color);
      }
      scales(c,t);
      if(beat===5){
        hero(player,g,t*1000,true);c.drawImage(player,-20,Math.round(-80+Math.min(1,f*2)*95),40,40);
        if(f>.53)glow(0,48,42,"#ffcd6580");
      }
    }
    if(beat>=3)for(let i=0;i<22;i++)oval(Math.sin(i*19+t*.21)*118,52+Math.cos(i)*15-(beat===4?f*90:0),29,10,"#bba9ee33");
    c.restore();
    const title=beat===5&&elapsed>50;
    const text=short?"":title?"THE DIVINE SANCTUM":narration[beat];
    if(caption.textContent!==text)caption.textContent=text;
    caption.classList.toggle("reveal",title);
  }
  frame=requestAnimationFrame(tick);
}
const topics=[
  ["The Guardians","They keep Light and Darkness in balance. Both belong here. Neither must rule alone."],
  ["Divine Blessing","Each month brings one Blessing. Finish a Monthly Endeavor on time to bring it before the matching monument. An unused accomplishment can wait."],
  ["Favor","Great milestones earn Favor. After your Blessing, one Favor and a different accomplishment may open another encounter that month. Favor does not expire."],
  ["Progress","Seven domains. Six Guardians in each. Follow the gold bridges to find the virtue you have strengthened. Your victories will restore these islands."],
  ["What if I falter?","The victory was earned beyond this realm. You cannot lose it here. Facing a Guardian without assistance is an optional test of mastery."]
];
export function panel(el,target,still,choose){
  const dialog=document.createElement("dialog");
  dialog.id="celestial";
  const map=!target,sage=target===stops[8];
  const title=map?"Golden bridges":sage?"Vaelis":target.name;
  const copy=map?"Choose a destination to follow the golden bridges.":sage?"You mortals fascinate me.\n\nYou possess so little time, yet you spend it attempting to become something greater than you were yesterday.\n\nPerhaps that is why the Guardians have taken an interest in you.":target.text||"Light and Darkness hang in the balance. Each of the seven islands bears six unlit seals.";
  dialog.innerHTML=(sage?'<canvas width="100" height="92"></canvas>':"")+'<h2>'+title+'</h2><small>'+(sage?"Keeper of the Scales":target?.stat||"The Divine Sanctum")+'</small><p></p><div></div><button>Close</button>';
  const p=dialog.querySelector("p");p.textContent=copy;
  el.append(dialog);
  function button(text,fn){
    const b=document.createElement("button");
    b.textContent=text;b.onclick=fn;dialog.querySelector("div").append(b);
  }
  let frame;
  function close(dest){cancelAnimationFrame(frame);dialog.remove();choose(dest)}
  if(map){
    const roads=dialog.querySelector("div");
    roads.className="bridges";
    const positions=[[1,3],[3,3],[1,4],[1,2],[2,1],[3,2],[3,4],[2,3],[2,4],[2,5]];
    stops.forEach((stop,i)=>{
      button(stop.name,()=>close(stop));
      const b=roads.lastChild,[x,y]=positions[i];
      b.style.gridColumn=x;b.style.gridRow=y;
      if(stop.color)b.style.borderColor=stop.color;
    });
  }
  if(sage){
    const c=dialog.firstChild.getContext("2d");
    c.translate(50,73);
    function draw(t){c.clearRect(-50,-73,100,92);keeper(c,t/1000);if(!still)frame=requestAnimationFrame(draw)}
    draw(0);
    for(const [name,text] of topics)button(name,()=>{p.textContent=text});
  }
  if(map||sage)button("Replay first crossing",()=>close("replay"));
  dialog.lastChild.onclick=()=>close();
  dialog.onkeydown=e=>e.stopPropagation();
  dialog.oncancel=e=>{e.preventDefault();close()};
  dialog.showModal();
}
