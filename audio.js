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
  if(theme&&!document.hidden&&!loop){
    unlock();
    sample(theme,true);
    if(ctx&&waitingCue){sample(waitingCue);waitingCue=null}
  }
}
for(const event of ["pointerdown","keydown","visibilitychange"])
  document.addEventListener(event,resumeStory,true);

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
export function fx(id = "tap") {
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
