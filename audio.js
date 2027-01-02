import {configure,level} from "./weapon-effects.mjs";
import { phase } from "./art.js";
export let prefs = JSON.parse(
  localStorage.getItem("sound") || '{"music":25,"fx":40,"still":false}',
);
let ctx,
  channel,
  step = 0,
  track = 0,
  last = 0;
const songs = [
  "057c9753",
  "479c9742",
  "02475974",
  "0358a753",
  "037a7532",
  "0479cb74",
  "03573752",
  "03275320",
  "05783570",
  "057c8735",
  "03697a63",
  "057ac975",
  "037a7832",
  "037cba76",
];
function tone(note, len, vol, type, delay = 0, music = false) {
  if (!ctx || !vol || document.hidden) return;
  let o = ctx.createOscillator(),
    v = ctx.createGain(),
    t = ctx.currentTime + delay;
  o.type = type;
  o.frequency.value = 220 * 2 ** (note / 12);
  v.gain.setValueAtTime(vol * 0.0008, t);
  v.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(v).connect(music ? channel : ctx.destination);
  o.start(t);
  o.stop(t + len + 0.01);
}
export function unlock() {
  if (!globalThis.AudioContext)return;
  if (!ctx) {
    try {ctx = new AudioContext()} catch {return}
    channel = ctx.createGain();
    channel.connect(ctx.destination);channel.gain.value=theme?0:1;
  }
  if (ctx.state === "suspended") ctx.resume().catch(() => {});
}
// Story samples load only after a gesture. Ignore late decodes from an old scene.
let theme="", waitingCue, loop, generation=0, lastTick=0, alternate=false;
const samples=new Map(), effects=new Set();
async function sample(name,music=false){
  const volume=music?prefs.music:prefs.fx;
  if(!ctx||!volume||document.hidden||!theme)return;
  const id=generation;
  try{
    if(!samples.has(name))samples.set(name,fetch("./story-"+name+".wav")
      .then(r=>{if(!r.ok)throw Error();return r.arrayBuffer()})
      .then(data=>ctx.decodeAudioData(data)));
    const buffer=await samples.get(name);
    if(!buffer||id!==generation||document.hidden||(music&&loop))return;
    const source=ctx.createBufferSource(),gain=ctx.createGain();
    source.buffer=buffer;source.loop=music;
    gain.gain.value=volume/100*(name.startsWith("text")?.14:name==="aurel"?.48:.85);
    source.connect(gain).connect(ctx.destination);
    source.onended=()=>{effects.delete(source);source.disconnect();gain.disconnect()};
    if(music)loop=source;else effects.add(source);
    source.start();
  }catch{if(id===generation)samples.set(name,null)}
}
export function score(next="",cue){
  if(next===theme)return;
  generation++;
  loop?.stop();loop=null;
  for(const effect of effects)effect.stop();
  effects.clear();
  if(theme)samples.delete(theme);
  theme=next;waitingCue=ctx?null:cue;
  if(channel)channel.gain.value=theme?0:1;
  if(!theme){samples.clear();return}
  sample(theme,true);
  if(cue)sample(cue);
}
export function accent(name){sample(name)}
export function letter(){
  const now=performance.now();
  if(prefs.muteText||now-lastTick<225)return;
  lastTick=now;alternate=!alternate;
  sample(alternate?"text1":"text2");
}
function resumeStory(){
  if(library!=null&&!document.hidden&&ctx?.state==="suspended")unlock();
  if(theme&&!document.hidden&&!loop){
    unlock();
    sample(theme,true);
    if(ctx&&waitingCue){sample(waitingCue);waitingCue=null}
  }
}
for(const event of ["pointerdown","keydown","visibilitychange"])
  document.addEventListener(event,resumeStory,true);

let library,beat=0;
export function libraryMusic(stage){
  if(String(stage).startsWith("sentinel")&&String(library).startsWith("sentinel")){library=stage;return}
  if(stage!==library){library=stage;beat=0;last=0}
}
// One quiet eight-bar loop. Each restoration adds a voice at the same tempo.
function archiveBeat(){
  const n=beat++%48,i=n%6,b=Math.floor(n/6);
  const base=[0,-3,5,2,0,5,-3,-5][b],v=prefs.music;
  const third=[3,4,3,3,3,3,4,4][b];
  tone(base+[0,7,12,third+12,7,third][i],.72,v*.62,"triangle",0,true);
  if(library>=1&&i===1)tone([15,12,17,14,19,17,12,14][b],1.53,v*.55,"sine",0,true);
  if(library>=2&&!i)tone(base-12,2.35,v*.75,"triangle",0,true);
  if(library>=3&&i===4)tone(base+third+12,1.18,v*.34,"triangle",0,true);
  if(library>=4&&!i)tone(base+24,1.9,v*.25,"sine",0,true);
}
export function music(screen, g) {
  let n =
    ["map", "battle"].includes(screen) && g.run
      ? screen === "map"
        ? 6 + g.run.world
        : g.run.foes.some((e) => e.kind === 2 && e.pos === g.run.fight)
          ? 13
          : 12
      : [
            "town",
            "shop",
            "alchemy",
            "guild",
            "petShop",
            "house",
            "hall",
          ].includes(screen)
        ? 5
        : g.name
          ? phase() + 1
          : 0;
  if (n !== track) {
    track = n;
    step = last = 0;
  }
}
setInterval(() => {
  if (theme || !ctx || document.hidden || !prefs.music) return;
  if(typeof library==="string"&&library.startsWith("sentinel")){
    if(library==="sentinel-silence"||ctx.currentTime<last+.235)return;
    last=ctx.currentTime;
    const step=beat++%32,base=[-12,-17,-9,-14][step>>3],v=prefs.music;
    if(library.startsWith("sentinel-domain-")){
      const n=Number(library.slice(-1)),pattern=[
        [],[0,7,16,19,14,7,12,16],[12,15,19,22,24,19,15,10],[0,19,10,15,7,22,10,12],
        [0,12,7,12,3,15,10,15],[0,13,10,19,6,12,17,10],[0,7,12,15,16,12,7,19]
      ][n];
      const note=base+pattern[step%8];
      if(step%4===0)tone(base-5,.85,v*.55,"sine",0,true);
      tone(note,n===4?.15:.58,v*.47,n===2||n===4?"triangle":"sine",0,true);
      if(n===1||n===6||step%3===0)tone(note+12,.49,v*.26,"sine",.09,true);
      if(n===2)tone(note+7,.11,v*.21,"triangle",.12,true);
      return;
    }
    if(step%4===0||step%8===3){
      tone(-22,.26,v*1.1,"sine",0,true);tone(-29,.32,v,"triangle",.04,true);
      tone(base,.57,v*.69,"triangle",0,true);tone(base+7,.51,v*.42,"triangle",0,true);
    }
    if(step%2===0)tone(base+[12,19,15,14,12,7,10,15][step>>1&7],.54,v*.48,"sine",0,true);
    if(library==="sentinel-charge"||library==="sentinel-low")tone(-16+step%2*7,.18,v*.55,"triangle",0,true);
    if(library==="sentinel-rise")tone(base+[24,31,27,34][step%4],.7,v*.6,"triangle",0,true);
    return;
  }
  if(library==="sanctum"){
    if(ctx.currentTime<last+.49)return;
    last=ctx.currentTime;
    const i=beat++%32,root=[-5,-2,-9,-7][i>>3],v=prefs.music;
    if(i%8===0){
      tone(root-12,5,v*.75,"triangle",0,true);
      for(const pitch of [0,7,12,15.06])tone(root+pitch,4.6,v*.29,"sine",.05,true);
    }
    if(i%3===0)tone(root+[19,24,15,22,14][i%5],2.7,v*.46,"sine",0,true);
    return;
  }
  if(library!=null){if(ctx.currentTime>=last+.32){last=ctx.currentTime;archiveBeat()}return}
  let rate = track >= 12 ? 0.132 : track === 5 ? 0.18 : 0.245;
  if (ctx.currentTime < last + rate) return;
  last = ctx.currentTime;
  let n = step++,
    base = [0, -5, -2, -7][(n >> 3) % 4] + (track >= 6 ? -5 : 0) + (track % 3);
  let note = parseInt(songs[track][n % 8], 16);
  if (n % 8 !== 7)
    tone(
      base + note + (n % 32 > 23 ? 12 : 0),
      rate * 1.75,
      prefs.music * 0.54,
      "square",
      0,
      true,
    );
  if (n % 2 === 0)
    tone(
      base - 12 + (n % 4 ? 7 : 0),
      rate * 3,
      prefs.music,
      "triangle",
      0,
      true,
    );
  if (n % 8 === 0)
    tone(base + 12, rate * 5, prefs.music * 0.24, "triangle", 0, true);
}, 30);
// Short unpitched-feeling transients follow the existing effects volume.
const sweeps={
 Sword:[990,140],Greatsword:[395,48],"Dual Daggers":[1670,270],Scythe:[720,88],
 Staff:[250,1030],Battleaxe:[350,52],Warhammer:[155,32],"Spear / Lance":[1260,180],
 Bow:[840,255],Crossbow:[532,92],Wand:[820,1980],Grimoire:[318,644],Orb:[130,590],
 "Fist Weapons":[231,53],Instrument:[934,471],Katana:[1940,372],Halberd:[460,65],
 Whip:[1920,89],"Flail / Mace":[410,35],Chakrams:[1440,453]
};
export function weaponSound(d){
 if(!ctx||!prefs.fx||document.hidden||level()===2||!sweeps[d.family])return;
 const [from,to]=sweeps[d.family];
 function sweep(a,b,delay,volume){
   const start=ctx.currentTime+delay,o=ctx.createOscillator(),gain=ctx.createGain();
   o.type=a>b?"triangle":"sine";
   o.frequency.setValueAtTime(a,start);o.frequency.exponentialRampToValueAtTime(b,start+.095);
   gain.gain.setValueAtTime(.0001,start);
   gain.gain.exponentialRampToValueAtTime(volume*prefs.fx*.0008,start+.004);
   gain.gain.exponentialRampToValueAtTime(.0001,start+.13);
   o.connect(gain).connect(ctx.destination);o.start(start);o.stop(start+.14);
 }
 sweep(from,to,0,1);
 if(["Fist Weapons","Dual Daggers"].includes(d.family))sweep(from*.9,to,.065,.7);
 if(d.tier>=3&&level()===0)sweep(1960,610,.02,.23);
}
configure(prefs,weaponSound);
export function fx(id = "tap") {
  if(id==="spikeTick"){tone(16,.046,prefs.fx*.20,"triangle");return}
  if(id==="spikeUp"||id==="spikeHit"){
    tone(-11,.09,prefs.fx*(id==="spikeHit" ? .85 : .26),"triangle");
    tone(7,.055,prefs.fx*.23,"square",.03);return;
  }
  if(id==="brook"){tone(17,1.1,prefs.fx*.13,"sine");tone(24,.65,prefs.fx*.1,"sine",.32);return}
  let notes = {
    repair: [-7,0,7,12],
    water: [12,19],
    tap: [12],
    step: [-12, -17],
    chest: [0, 7, 12, 19],
    portal: [0, 3, 7, 10, 15, 19],
    equip: [15, 10],
    divine: [0,7,12,16,19,24,19,16,21,23,24,31],
    hatch: [5, 12, 9, 16, 24],
    attack: [-2, -5, -9, -14],
    spell: [5, 10, 15, 22],
    quest: [7, 12, 16],
    level: [0, 4, 7, 12, 16, 19],
    win: [0, 4, 7, 12, 7, 12, 16, 19],
  }[id];
  notes.forEach((n, i) =>
    tone(
      n,
      0.2,
      prefs.fx,
      id === "attack" ? "sawtooth" : "square",
      i * (id === "attack" ? 0.025 : 0.068),
    ),
  );
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden && ctx) ctx.suspend();
  else if (ctx) unlock();
});

export function callingAudio(action){
  if(action==="bell"){
    unlock();
    tone(11,2.8,prefs.fx,"sine");
    tone(23.1,1.6,prefs.fx*.48,"sine");
    tone(30.6,.8,prefs.fx*.26,"sine");
  }else if(channel){
    channel.gain.cancelScheduledValues(ctx.currentTime);
    channel.gain.setTargetAtTime(action==="fade"||theme?0:1,ctx.currentTime,.26);
  }
}

export function sentinelSound(name,rank=0){
  unlock();
  const v=prefs.fx;
  if(name==="voice"){tone(-11,.3,v*.6,"triangle");tone(-4,.35,v*.45,"sine",.09);return}
  const pitches={entry:[-19,-12,7,19],titan:[14,9,3,-17,-22],hit:[-7,-20],ward:[2,14,21],seal:[0,7,12,19,24]}[name];
  pitches.forEach((pitch,i)=>tone(pitch+[0,-7,5,-4,7,-12][rank%6]+[0,2,5,3,-2,1,7][Math.floor(rank/6)],name==="hit"?.21:1.2,v*.72,i%2?"triangle":"sine",i*(name==="hit"?.04:.13)));
}
