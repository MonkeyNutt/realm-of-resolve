import * as Arsenal from "./arsenal.mjs";
import {armorSafety} from "./items.mjs";
import * as Armor from "./armor-ui.mjs";
import * as Bag from "./weapon-bag.mjs";
import {item,equipment} from "./items.mjs";
import * as Supply from "./daily-chest.mjs";
import * as Provisions from "./provisions.mjs";
import * as Legacy from "./heirlooms.mjs";
import * as Guide from "./guide-data.mjs";
import {spirit as spiritTip} from "./elowen.mjs";
import {river} from "./valley.mjs";
import * as Relics from "./relic-ui.mjs";
import * as Combat from "./combat.mjs";
import * as C from "./chapter.mjs";
import * as Book from "./chronicle.mjs";
import {illustrate} from "./atlas.mjs";
let sceneId=0,leaf=0,notes=[];
import * as Life from "./guild-life.mjs";
import * as Guild from "./guild-ui.mjs";
import {portrait} from "./villagers.mjs";
import {homeVisits} from "./config.js";
import {enter as enterHome} from "./house.mjs";
import * as X from "./expedition.mjs";
import * as Depths from "./depths.mjs";
import {monster} from "./monsters.mjs";
import {modes as weaponModes} from "./weapon-effects.mjs";
import * as Gifts from "./divine-weapons.mjs";
import * as Wk from "./workshop.mjs";
import * as Atelier from "./atelier.mjs";
import {mount} from "./town.mjs";
import {clock as spikeClock} from "./spikes.mjs";
const legacyClock=spikeClock();
let blockRepeat=false;
window.addEventListener("keyup",()=>blockRepeat=false);
document.addEventListener("visibilitychange",()=>legacyClock(0,true));
let stopTown, visit = {};
let contractTab='daily';
const atGuild=()=>visit.room?.id===2||visit.room?.suite==='guild';
import * as Sanctuary from "./sanctuary/model.mjs";
import * as UI from "./sanctuary/ui.mjs";
import {drawPet,valid} from "./sanctuary/display.mjs";
import {now} from "./sanctuary/time.mjs";
import * as R from "./rules.js";
import * as Monthly from "./monthly.mjs";
import {describe} from "./quest-sync.mjs";
import * as Activity from "./activity.mjs";
import * as Weekly from "./weekly.mjs";
import {weeklyUI} from "./weekly-ui.mjs";
import * as D from "./dungeon.js";
import * as A from "./art.js";
import * as S from "./save.js";
import {calling,witnessed} from "./calling.mjs";
import { music, unlock, fx, prefs } from "./audio.js";
const $ = (s) => document.querySelector(s),
  app = $("#app"),
  bg = $("#forest");
let g = S.game || Sanctuary.upgrade(R.fresh()),
  screen = g.name ? "hub" : "create",
  history = [],
  busy = false,
  noticeTimer,
  social = null,
  lastSync = "",
  selected = null,
  lookup = null,
  edit = -1,
  slot = 0,
  cast = "",
  question = null,
  previousReady = false;
const esc = (s) =>
  String(s ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const btn = (action, label, cls = "", off = false) =>
  `<button type="button" data-a="${esc(action)}" class="${cls}" ${off ? "disabled" : ""}>${label}</button>`;
const nav = (id, label, cls = "") => btn("go " + id, label, cls);
const icon = (i) => i===1?item("energy"):i===2?item("gold"):
  `<canvas aria-hidden="true" class="icon" width="8" height="8" data-icon="${i}"></canvas>`;
const sprite = (type = "hero", id = 0, cls = "") =>
  `<canvas class="sprite ${cls}" width="48" height="48" data-type="${type}" data-id="${id}" aria-hidden="true"></canvas>`;
const bar = (v, max, col = "#56c19c") =>
  `<div class="meter"><i style="width:${Math.min(100, (100 * v) / max)}%;background:${col}"></i></div>`;
const select = (id, items, n) =>
  `<select id="${id}" aria-label="${id}">${items.map((a, i) => `<option value="${i}" ${n === i ? "selected" : ""}>${esc(a)}</option>`).join("")}</select>`;
const list = (items, fn) => items.map(fn).join("");
const card = (text, cls = "") => `<div class="card ${cls}">${text}</div>`;
const row = (s) => `<div class="row">${s}</div>`;
const rarity = (i) =>
  `<span style="color:${R.colors[i]}">${R.rarity[i]}</span>`;

const town = [
  "Item Shop",
  "Alchemy Shop",
  "Adventurer’s Guild",
  "Sanctuary",
  "Personal House",
  "Hall of Heroes",
];
const locations = ["shop", "alchemy", "guild", "petShop", "house", "hall"];
const titles = {
  chronicle:"Chronicle",story:"Chapter One",atlas:"World map",projects:"Town works",road:"The high roads",festival:"Festival",well:"The fountain",
  contracts:"Contracts", tracking:"Guild journal", directory:"Town life",conversation:"Conversation",council:"Map Room",
  forge:"Blacksmith",wood:"Carpenter",brew:"Apothecary",studio:"Workshop",wardrobe:"Wardrobe",appearance:"Appearance",stores:"Materials",divine:"Divine",
  library: "Quest library",
  edit: "Edit activity",
  board: "Quest Board",
  prepare: "Prepare expedition",
  dungeons: "Dungeons",
  town: "Ever-Eve",
  character: "Character",
  inventory: "Inventory",
  skills: "Shared skill tree",
  pets: "Sanctuary",
  journal: "Journal",
  records: "Statistics",
  bestiary: "Bestiary",
  settings: "Settings",
  account: "Save & sync",
  friends: "Friends",
  inspect: "Hero profile",
  privacy: "Sharing",
  map: "Explore",
  battle: "Battle",
  ...Object.fromEntries(locations.map((s, i) => [s, town[i]])),
};
function toast(text,stamp) {
  clearTimeout(noticeTimer);
  $("#notice").textContent = text;
  if(stamp)$("#notice").insertAdjacentHTML("afterbegin",item(stamp));
  noticeTimer = setTimeout(() => ($("#notice").textContent = ""), String(text).includes("\n")?5200:3000);
}
const helpFor={board:"quests",edit:"quests",library:"quests",character:"stats",skills:"combat",inventory:"gear",wardrobe:"gear",stores:"craft",dungeons:"dungeon",shop:"gear",wood:"home",alchemy:"craft",brew:"craft",forge:"craft",guild:"guild",contracts:"guild",pets:"eggs",petShop:"eggs",house:"home",friends:"friends",account:"cloud",hall:"titles",journal:"titles"};
let baseline=Guide.snapshot(g),observedHero=g;
let away=!!g.day&&R.today(g)>=R.shift(g.day,7);
let freshAccount=!!S.owner&&sessionStorage.getItem("resolve.new")==="1";
let quietSince=0,tipUntil=0,tipGiven=false;
async function openGuide(topic,adviceOpen=false){
  const origin=screen;
  $("#guideTip")?.remove();
  try{
    const {guide}=await import("./guide.mjs");
    if(origin!==screen||question||S.conflict||$("dialog[open]"))return;
    guide({g,topic,away,adviceOpen,opening:startOpening,ending:startEnding,
      save:()=>S.store(g),quiet:storyAccess().quiet||prefs.still||prefs.low||matchMedia("(prefers-reduced-motion: reduce)").matches});
  }catch(error){console.error(error);toast("Close this screen and try the guide again.")}
}
function guideVisit(next){
  $("#guideTip")?.remove();quietSince=0;
  if(next!=="hub")tipGiven=false;
  if(!g.day||!g.name||S.conflict)return;
  let changed=false;
  if(["town","shop","forge","wood","alchemy"].includes(next))changed=Guide.discover(g,next);
  if(next==="conversation"&&Life.locals[visit.contact]){
    const people=(g.guide??={}).people??=[];
    if(!people.includes(visit.contact)){people.push(visit.contact);changed=true}
  }
  if(changed)S.store(g);
}
function invite(){
  if(g.divineCalling||!g.name||!g.day||!witnessed(g)||document.hidden||
    question||S.conflict||$("dialog[open]")||$(".flight")||g.sanctuary?.reveals?.length||
    g.run?.fight||$("#notice")?.textContent||$("#awakening")||$(".questReceipt"))return false;
  $("#guideTip")?.remove();
  calling(g,save,prefs.still||prefs.low||matchMedia("(prefers-reduced-motion: reduce)").matches,()=>{
    visit.library=true;go("town");
  });
  return true;
}
// Never grab focus for optional tips.
function guideTick(){
  const time=Date.now();
  if(screen!=="hub"||document.hidden||busy||question||S.conflict||$("dialog[open]")||$(".flight")||g.sanctuary?.reveals?.length||g.run?.fight){
    quietSince=0;$("#guideTip")?.remove();return;
  }
  if(invite())return;
  if(tipGiven||time<tipUntil||g.guide?.disabled)return;
  quietSince||=time;
  if(time-quietSince<3000)return;
  const welcome=away&&!g.guide?.welcomed?.includes(g.day);
  if(!welcome&&!g.guide?.queue?.length)return;
  const id=welcome?null:Guide.takeTip(g);
  if(!welcome&&!id)return;
  if(welcome)(g.guide??={}).welcomed=[g.day];
  tipGiven=true;tipUntil=time+30000;
  const [topic,name,text]=welcome?["","Welcome back","The stars have moved a little since we last spoke. Shall we continue?"]:Guide.lessons[id];
  const note=document.createElement("aside");
  note.id="guideTip";note.setAttribute("role","status");
  note.innerHTML='<canvas width="48" height="48"></canvas><div><b>'+name+'</b><p>'+text+'</p><button>Read more</button> <button>Dismiss</button></div>';
  const [more,dismiss]=note.querySelectorAll("button");
  more.onclick=()=>openGuide(topic,welcome);dismiss.onclick=()=>note.remove();
  document.body.append(note);
  spiritTip(note.querySelector("canvas"),1.4,id==="defeat"?"Concerned":id==="wall"?"Mysterious":id==="extract"||id==="level"||id==="hatch"?"Excited":"Happy","Hover",true,true);
  setTimeout(()=>note.remove(),14000);
  S.store(g);
}
function save() {
  if (g.name && g.day) {
    if(freshAccount){Guide.discover(g,"account");freshAccount=false}
    baseline=g===observedHero?Guide.changes(g,baseline):Guide.snapshot(g);
    observedHero=g;
    C.record(g);S.store(g);
  }
}
function go(next, replace = false) {
  if(next==="hub"){activeGoals=null;trials.reset();endeavors.reset()}
  guideVisit(next);
  if(Legacy.owned(g)&&["map","town","guild","pets"].includes(next)){
    const done=g.awakening.objectives??={};
    if(!done[next]&&(next!=="map"||g.run?.world===0)){done[next]=true;S.store(g)}
  }
  if(next==="appearance")look={hair:g.hair,dye:g.dye,expression:g.expression??0};
  if(next==="well")notes=[];
  if (!replace && screen !== next) history.push(screen);
  if (next === "hub") history = [];
  screen = next;
  cast = "";
  render();
  if (next === "friends" || next === "privacy") refresh();
}
function back() {
  if(screen==="defeat")return go("hub");
  if(!question&&screen==="board"&&activeGoals?.back())return;
  if(!question&&screen==="story"&&!C.state(g).pages[sceneId])return confirmBox("Read later?","This scene will stay in your Journal.",()=>go(history.pop()||"hub",true),"Read later");
  if (question) {
    question = null;
    render(true);
    return;
  }
  if (["map", "battle"].includes(screen)) go("hub");
  else go(history.pop() || (g.day ? "hub" : "create"), true);
}
function confirmBox(title, desc, fn, yes = "Confirm", cancel="Cancel") {
  question = { title, desc, fn, yes, cancel };
  render(true);
}
function swatches(name, cols, selected=g[name]) {
  return `<div class="swatches">${list(cols, (col, i) => `<button type="button" aria-label="${name} ${i + 1}" data-a="${name} ${i}" class="${selected === i ? "selected" : ""}" style="background:${col}"></button>`)}</div>`;
}
let look;
function faceControls(value){
  return `<label>Hair style${select("hair", A.hairStyles, value.hair)}</label>
<label>Expression${select("expression", A.expressions, value.expression??0)}</label>`;
}
function appearance(){
  const options=(key,names)=>names.map((name,id)=>
    `<button data-a="pickLook ${key} ${id}" aria-pressed="${look[key]===id}">${sprite(key+"Option",id)}${name}</button>`).join("");
  return `<div class="lookPreview"><div class="preview">${sprite("look")}</div>
  <div><b>${A.hairStyles[look.hair]} · ${A.expressions[look.expression]}</b>
  <small>Headgear hidden for preview</small>${btn("applyLook","Save changes","good")}</div></div>
  <h3>Hair style</h3><div class="lookOptions">${options("hair",A.hairStyles)}</div>
  <h3>Expression</h3><div class="lookOptions">${options("expression",A.expressions)}</div>
  <label>Hair color${swatches("hairTint",A.hair,look.dye)}</label>`;
}
function storyAccess(){
  try{return JSON.parse(localStorage.getItem("realm.awakening.access"))||{}}catch{return {}}
}
let introResult="skip";
async function startOpening(replay=false,gallery=false){
  const origin=screen;
  try{
    const {opening}=await import("./awakening.mjs");
    if(screen!==origin||$("#awakening"))return;
    opening({replay,gallery,finish(result){
      if(replay||gallery)return;
      if(result==="cloud")go("account");
      else introResult=result;
    }});
  }catch(error){
    console.error(error);
    toast("Opening unavailable. You can continue or retry from Settings.");
  }
}
async function startEnding(mode){
  try{
    const {ending}=await import("./restoration.mjs");
    if($("#restoration")||S.conflict)return;
    const access=storyAccess();
    ending({g,save:()=>S.store(g),hub:()=>go("hub"),mode,
      still:access.quiet||prefs.still||matchMedia("(prefers-reduced-motion: reduce)").matches,
      few:access.few||prefs.low,speed:access.speed});
  }catch(err){console.error(err);toast("Return to Settings to retry Restoration.")}
}
const pastSteps=()=>Legacy.owned(g)||["firstLight","restoration"].includes(g.awakening?.checkpoint);
const pendingSteps=()=>g.awakening?.status==="active"&&!pastSteps();
async function startShrine(gallery=false,resume=false){
  const origin=screen;
  try{
    const {shrine}=await import("./shrine-ui.mjs");
    if(screen!==origin||$("#shrine")||question||S.conflict)return;
    const access=storyAccess();
    shrine({hero:g,resume,ending:()=>startEnding("film"),save:()=>S.store(g),gallery,fx,
      still:access.quiet||prefs.still||matchMedia("(prefers-reduced-motion: reduce)").matches,
      low:access.few||prefs.low});
  }catch(err){console.error(err);toast("Try The First Light again from Settings.")}
}
async function startSteps(mode){
  const origin=screen;
  try{
    const {firstSteps}=await import("./first-steps.mjs");
    if(screen!==origin||$("#steps")||question||S.conflict)return;
    firstSteps({g,mode,go,startShrine,save:()=>S.store(g),questFields,esc,checkDate});
  }catch(error){
    console.error(error);
    toast("First Steps unavailable. Try again from Settings.");
  }
}
function create() {
  return `<div class="entry"><h1 class="logo">REALM <span>of</span><br>RESOLVE</h1><div class="panel create"><div class="head"><h2>Choose your hero</h2>${nav("account", S.owner ? "Account" : "Cloud saves")}</div><div class="inside stack">
${S.owner && !g.name && !S.conflict && localStorage.getItem("realm.guest") ? btn("import", "Bring my guest hero into this account", "good") : ""}
<div class="dresser"><div class="preview">${sprite()}<h3>Adventurer</h3></div><div class="stack">
<label>Hero name<input id="heroName" autocomplete="off" maxlength="20" placeholder="Enter a name" value="${esc(g.name)}"></label>
<label>Gender${select("gender", ["Unspecified", "Woman", "Man", "Nonbinary"], g.gender)}</label>
${faceControls(g)}
</div></div>
<div class="two"><label>Skin tone${swatches("skin", A.skin)}</label><label>Hair color${swatches("dye", A.hair)}</label></div>
<label>Outfit${swatches("outfit", A.cloth)}</label>
${btn("begin", "Choose activities  ›", "action")}</div></div></div>`;
}
const quietChest=()=>prefs.low||prefs.still||matchMedia("(prefers-reduced-motion: reduce)").matches;
function showSupply(recover){
  const receipt=g.dailySupply;
  if(!receipt||receipt.day!==g.chest)return;
  Supply.reveal(receipt,{fx,still:quietChest(),recover,finish(){
    delete g.dailySupply;
    try{save()}catch(err){g.dailySupply=receipt;throw err}
    render();
  }});
}
function hub() {
  let p = R.derived(g),
    r = g.run;
  let hot = (s, name, cls, sign = "", extra = "") =>
    nav(s, `<span class="sign ${sign}">${name}</span>${extra}`, "hot " + cls);
  return `<div class="hud">${list([r ? r.hp : p.hp, g.energy, g.gold, g.streak], (n, i) => `<span aria-label="${["HP", "Energy", "Gold", "Streak"][i]} ${n}">${icon(i)}${n}${i < 2 ? `<small>/${i ? 100 : p.hp}</small>` : ""}</span>`)}</div>
<div class="valleyFrame"><div class="valley"><canvas id="river" aria-hidden="true"></canvas>
${hot("dungeons", r ? "Resume" : "Dungeons", "left", "violet")}
${hot("town", "Town", "right", "blue",UI.ready(g.sanctuary)?"<sup>Hatch ready</sup>":"")}
${hot("board", "Quest Board", "low left", "", `<sup>${Math.min(3, g.done.length)}/3${g.curse ? " · Curse" : ""}</sup>`)}
${Supply.shortcut(g,quietChest())}
${nav("character", sprite() + `<span class="name">${esc(g.name)} · Lv.${g.lv}</span>` + (g.sanctuary.equipped ? sprite("pet", 0, "petHere") : ""), "hot centerHero")}</div></div>
<nav class="tabs">${list(["character", "inventory", "skills", "friends", "journal", "settings"], (s, i) => nav(s, icon(4 + i) + (s === "skills" ? "Skills" : titles[s])))}</nav>`;
}
function dailyPrize(){
  const prize=g.dailyLog?.chest;
  const count=R.boardCount(g);
  const chest=`<svg viewBox="0 0 22 18" width="44" height="36" shape-rendering="crispEdges" aria-hidden="true">
    <path fill="#100e22" d="M1 4h2V2h16v2h2v13H1z"/>
    <path fill="#86432d" d="M2 5h2V3h14v2h2v10H2z"/>
    <path fill="#cf7441" d="M4 4h14v2H4zM3 10h16v2H3z"/>
    <path fill="#ffbd4b" d="M3 4h2v11H3zM17 4h2v11h-2zM2 7h18v2H2zM9 7h4v5H9z"/>
    <path fill="#fff0ab" d="M4 3h2v2H4zM16 3h2v2h-2zM9 7h4v1H9z"/>
    <path fill="#49233a" d="M10 9h2v2h-2z"/>
  </svg>`;
  return `<div class="line dailyPrize"><div>${chest}</div><div class="grow">
    <b>${prize?"Perfect Day":"Normal Chest · "+count+"/5"}</b><br>
    ${prize?rarity(prize.tier)+" · "+esc(prize.name)+"<br><small>Added to your bag</small>":
    "<small>Finish all five board quests for equipment and +20 energy.</small>"}
    </div>${prize?nav("inventory","Bag"):""}</div>`;
}
function showReceipt(result){
  const tabs=$(".trialTabs");
  if(!tabs)return;
  tabs.insertAdjacentHTML("afterend",`<dialog class="questReceipt" aria-labelledby="rewardTitle">
    <b id="rewardTitle">${result.chest?item("loot"):item("energy")}${esc(result.title)}</b>
    ${result.lines.map(line=>"<small>"+esc(line)+"</small>").join("")}
    <div class="row">${result.chest?btn("go inventory","Open Bag","good"):""}${btn("dismissReceipt","Done")}</div>
    </dialog>`);
  const receipt=tabs.nextElementSibling;
  receipt.oncancel=e=>{e.preventDefault();run("dismissReceipt")};
  receipt.showModal();
  receipt.querySelector('[data-a="dismissReceipt"]').focus({preventScroll:true});
}
const goalTools={showReceipt,btn,bar,icon,select,esc,render,save,toast,fx,confirmBox,now,
  finishDaily(hero,quest){
    Sanctuary.completed(hero,quest.diff,quest.id,now());
  }
};
const trials=weeklyUI(goalTools),endeavors=weeklyUI(goalTools,true);
let activeGoals=null;
app.addEventListener("input",e=>{activeGoals?.preview(e)});
function quests() {
  let qrow = (q) => {
    let done = g.done.includes(q.id),
      r = R.reward(g, q.id),
      stat = g.stats[q.stat];
    return card(`<div class="bar"><b>${icon(q.stat+3)} ${esc(q.name)}</b><small>${esc(q.target)}</small></div>
<small>${R.difficulty[q.diff]} · ${R.stats[q.stat]}${q.custom ? " · Custom" : ""}</small>
${done ? "<div><em>Completed</em> · Lv." + stat.lv + " · " + stat.x + "/" + R.need(stat.lv) + " XP" + bar(stat.x, R.need(stat.lv)) + "</div>" : row(btn("claim " + q.id, `+${r.x} XP · +${r.e} energy`, "good") + (q.custom ? "" : btn("reroll " + q.id, "Reroll", "", !g.rolls)))}`);
  };
  return `<div class="bar"><b>Daily goal ${Math.min(g.done.length, 3)}/3</b><span>Board ${R.boardCount(g)}/5</span><span>${g.energy}/100 energy</span></div>
<div>${bar(Math.min(g.done.length, 3), 3)}<small>${g.streak} day streak · +${R.bonus(g)}% XP · Grace ${g.grace === R.monday(g.day) ? "used" : "available"} · ${g.rolls} rerolls</small></div>
${g.curse ? '<p class="warn">Curse of Neglect · −10% combat stats. Complete three today to recover.</p>' : ""}
<small>Any three daily quests grant +10 energy and 5 Luck XP. Resets at 3 AM.</small>
${dailyPrize()}
${row(btn("new", "+ Custom quest", "primary") + nav("library", "Quest library"))}
${g.board.length < 5 ? `<p>Enable ${5-g.board.length} more in your Quest library for today’s board.</p>` : ""}
<div>${list(g.board, qrow)}</div>
${R.extras(g).length ? "<h3>Extra quests</h3>" + list(R.extras(g), qrow) : ""}
<small>${g.day} · ${esc(g.zone)}</small>`;
}
function library() {
  return `<p>Choose the activities that fit your life. Edit targets, difficulty and days. At 3 AM, five are drawn at random from your enabled activities for that day. Finish any three to keep your streak.</p>
${g.day?`<b>Eligible today · ${g.templates.filter(q=>R.eligible(g,q)).length}</b>`:""}
${!g.day ? btn("launch", "Enter the forest", "action") : "<small>Assigned quests stay fixed today. New activities can fill empty slots. Extra custom quests count toward your streak, but only board quests earn the chest.</small>"}
${btn("new", "+ Add an activity", "good")}
<div>${list(g.templates, (q) => card(`<div class="line"><div class="grow">${esc(q.name)} · ${esc(q.target)}<br><small>${R.stats[q.stat]} · ${R.difficulty[q.diff]} · ${q.once || [..."SMTWTFS"].map((d, i) => (q.days.includes(i) ? d : "–")).join("")}</small></div>${btn("toggle " + q.id, q.on ? "On" : "Off", q.on ? "good" : "off")}${btn("edit " + q.id, "Edit")}</div>`))}</div>`;
}
function questFields(q) {
  return `<label>Activity<input maxlength="54" id="activity" value="${esc(q.name)}" placeholder="Go for a run"></label>
<label>Target<input id="target" maxlength="36" value="${esc(q.target)}" placeholder="1 mile"></label>
<label>Stat${select("stat", R.stats, q.stat)}</label><label>Difficulty${select(
    "diff",
    R.difficulty.map((v, i) => v + " · " + R.xp[i] + " XP"),
    q.diff,
  )}</label>`;
}
function editor() {
  let q = g.templates[edit] || {
    name: "",
    stat: 2,
    diff: 0,
    days: "0123456",
    target: "",
    once: true,
  };
  return `${questFields(q)}
<label>Schedule${select("repeat", ["Recurring on selected days", "One time today"], q.once ? 1 : 0)}</label>
<div class="row">${list([..."SMTWTFS"], (d, i) => `<label>${d}<input type="checkbox" id="day${i}" ${q.days.includes(i) ? "checked" : ""}></label>`)}</div>
${btn("write", "Save activity", "action")}`;
}
let destination=0;
function mist(i){
  const seconds=Provisions.remaining(g,i);
  return seconds?'<span class="mist" data-rest="'+i+'">'+Math.floor(seconds/60)+'m '+String(seconds%60).padStart(2,"0")+'s</span>':"";
}
function dungeons(){
  const r=g.run;
  return `<p>${icon(1)} ${g.energy}/100 · 10 energy per new run</p>
  <small>Extract at the stairs to clear a floor. Retreat between battles to keep your haul. Defeat costs this run’s loot and closes that dungeon for 30 minutes.</small>
  ${r?card(`<b>${D.worlds[r.world][0]} · Floor ${r.floor}</b><p>${r.hp} HP · ${item("gold")}${r.gold} gold · ${item("loot")}${r.items.length} gear · ${r.xp} XP at risk</p>${row(btn("resume","Resume run","primary")+btn("retreat","Retreat","warn",!!(r.pack&&r.fight)))}`):""}
  ${list(D.worlds,([name,,,,boss,col],i)=>btn("start "+i,`<div class="line">${sprite("codex",i*12+11,"tiny")}<div class="grow"><span style="color:${col}">${name}</span><br><small>${boss} · 5 floors</small></div>${i>g.won?"Locked":mist(i)||"Prepare"}</div>`,"",!!r||i>g.won))}`;
}
function defeatScreen(){
  const d=Provisions.defeat(g),timer=mist(d.world);
  const loot=[[d.gold,"gold"],[d.xp,"XP"],[d.gear,"gear"],[d.materials,"material","materials"],
    [d.eggs,"egg","eggs"],[d.bottles,"sealed bottle","sealed bottles"]]
    .filter(([n])=>n).map(([n,one,many])=>item(({gold:"gold",egg:"egg",gear:"chest",material:"ore","sealed bottle":"potion"})[one])+n+" "+(n===1?one:many||one)).join(" · ");
  return `<div class="fallen">
    <svg viewBox="0 0 160 44" shape-rendering="crispEdges" aria-hidden="true">
      <defs><linearGradient id="dusk" x2="0" y2="1"><stop stop-color="#19172e"/><stop offset="1" stop-color="#c35d69"/></linearGradient></defs>
      <path fill="url(#dusk)" d="M0 0H160V44H0Z"/>
      <circle fill="#ffbf96" cx="80" cy="23" r="15"/>
      <path fill="#63344f" d="M0 8L30 31L41 21L62 36H105L124 18L138 30L160 9V44H0Z"/>
      <path fill="#34233e" d="M0 16L21 32H36V25H40V18H43V14H46V28H50V34L66 38H100L114 33V23H117V20H120V26H125V16H128V33L160 17V44H0Z"/>
      <path fill="#171428" d="M0 29L37 39H57L75 33H88L106 39H128L160 30V44H0Z"/>
      <path fill="#2e1d37" d="M78 36V18H72V14H78V4H83V14H89V18H83V36Z"/>
      <path fill="#ffe49d" d="M79 5H82V8H79ZM73 15H88V17H73Z"/>
      <path fill="#fff3e3" d="M79 18H82V34H79Z"/><path fill="#9496c3" d="M81 18H82V34H81Z"/>
      <path fill="#bd3154" d="M78 11H83V14H77L70 18L64 16L57 19L63 13H70Z"/>
    </svg>
    <h2>Defeated</h2><b>${D.worlds[d.world][0]} · Floor ${d.floor}</b>
    <small>${d.enemy==null?"Fell to a spike trap":"Fell in battle against "+X.names[d.enemy]}</small>
    <div class="fallLoss"><b>Expedition losses</b><p>${loot||"No loot collected"}</p>
    <small>Stored gold and gear are safe. ${d.returned?d.returned+" unused "+(d.returned===1?"bottle returned":"bottles returned")+" to your cabinet.":""}</small></div>
    <p>${timer?"The Pale Hunger lingers<br>Reopens in "+timer:"The passage is open again."}</p>
    ${btn("leaveFall dungeons","View dungeons","action")}${btn("leaveFall hub","Return to hub")}
  </div>`;
}
function prepareDungeon(){
  const i=destination,[name,,,,boss,col]=D.worlds[i],p=R.derived(g),j=X.journal(g);
  const known=X.names.slice(i*12,i*12+11).filter((_,k)=>j.book[i*12+k]);
  const bosses=D.worlds.filter((_,k)=>j.book[k*12+11]?.wins||k<g.won).map(w=>w[4]);
  const timer=mist(i),base=1+i*5;
  const gear=R.slots.flatMap((slot,k)=>g.worn[k]?[equipment(g.worn[k])+esc(slot)+" · "+esc(g.worn[k].name)]:[]);
  return `<div class="briefing" style="--realm:${col}">
    ${sprite("codex",i*12+11,"tiny")}<div><b>${name}</b><small>5 floors · ${boss}</small>
    <small>Suggested level ${base}–${base+4} · You’re Lv ${g.lv}</small></div></div>
    ${timer?card("<b>The Pale Hunger lingers</b><br>Reopens in "+timer,"warn"):""}
    <div class="line"><b>${p.hp} HP · ${p.mp} MP</b><small>${p.atk} ATK · ${p.armor} DEF</small></div>
    ${card(Provisions.cabinet(g,(n,label,off,kind)=>btn("pack "+n,label,"supplyBtn",off).replace("<button",'<button aria-label="'+(n%2?"Add ":"Remove ")+kind+'"')))}
    ${btn("depart "+i,timer?"Entrance sealed":g.energy<10?"Need 10 energy":"Enter dungeon · 10 energy","action",!!timer||g.energy<10||!!g.run)}
    <small>${item("energy")}${g.energy} energy available · Defeat forfeits all new loot, including eggs. Your stored gold is safe.</small>
    ${card("<b>Equipment</b><p>"+(gear.join("<br>")||"No gear equipped")+"</p><b>Known enemies</b><p>"+(known.join(" · ")||"None encountered")+"</p><b>Defeated bosses</b><p>"+(bosses.join(" · ")||"None defeated")+"</p>")}`;
}
function explore() {
  let r = g.run,
    p = R.derived(g),
    e = D.enemy(r);
  if (e) return battle();
  return `<div class="bar"><b>${D.worlds[r.world][0]} · ${r.floor}/5</b><span>HP ${r.hp}/${p.hp} · MP ${r.mp}</span></div>
<canvas class="map" width="176" height="144" aria-label="Dungeon. Move with arrow keys or the directional pad."></canvas>
<div class="bar"><small>${item("gold")}${r.gold} gold · ${item("loot")}${r.items.length} gear · ${Wk.count(r.cargo)} materials · ${r.xp} XP · ${r.finds?.length || 0} eggs</small>${btn("drink", "Heal ×" + g.potions, "", !g.potions || r.hp >= p.hp)}</div>
${(r.finds||[]).map(e=>btn("protect "+e.uid,rarity(e.tier)+(r.safeEgg===e.uid?" · Protected":" · Protect"),"",r.safeEgg===e.uid)).join("")}
${D.ready(r) ? row(btn("bank", r.floor === 5 ? "Claim victory" : "Extract loot", "primary") + (r.floor < 5 ? btn("next", "Next floor", "good") : "")) : ""}
<div class="pad"><span></span>${btn("move -17", "▲")}<span></span>${btn("move -1", "◀") + btn("move 0", "Wait") + btn("move 1", "▶")}<span></span>${btn("move 17", "▼")}</div>
<small>${esc(r.logs[0])} · Gold lines mark stairs. Move into a glinting wall to search. One egg survives retreat. Cross flat plates. Red warns of rising spikes. Wait until fully retracted. ${r.floor === 5 ? "Defeat the boss to exit." : ""}</small>`;
}
function battle() {
  if(g.run.expedition)return Depths.battle(g,cast);
  let r = g.run,
    p = R.derived(g),
    e = D.enemy(r),
    w = D.worlds[r.world],
    i = r.world * 3 + e.kind;
  let menu =
    cast === "skills"
      ? list(g.moves, (id) =>
          btn(
            "act " + id,
            R.skills[id][0] +
              " · " +
              R.skills[id][1] +
              " MP<br><small>" +
              R.skills[id][2] +
              "</small>",
            "",
            r.mp < R.skills[id][1],
          ),
        )
      : cast === "items"
        ? btn("act -3", "Heal 30 ×" + g.potions, "", !g.potions) +
          btn("act -4", "Full MP ×" + g.ether, "", !g.ether)
        : btn("act -1", "Attack", "primary") +
          btn("cast skills", "Skills") +
          btn("cast items", "Items") +
          btn("act -2", "Flee");
  return `<div class="stage"><canvas width="224" height="144"></canvas>${sprite("back") + sprite("monster", i, "foe")}
<div class="health">${w[e.kind + 2]} · Lv.${e.lv}<div id="eh">${bar(e.hp, e.max, "#ed5867")}${e.hp}/${e.max} HP</div></div>
<div class="health me">${esc(g.name)} · Lv.${g.lv}<div id="ph">${bar(r.hp, p.hp)}${r.hp}/${p.hp} HP · ${r.mp} MP</div></div></div>
<div class="${D.charged(e) ? "warn" : ""}">${D.charged(e) ? "Charged strike incoming! Brace now." : w[6] + " · Your turn"}</div>
<div class="two">${menu}</div>${cast ? btn("cast", "Back") : ""}`;
}
function statCard() {
  let p = R.derived(g);
  return `<div class="line ${Armor.titles(g).includes("The Eternal")?"eternalFrame":""}">${sprite("hero", 0, "big")}<div class="grow"><b>${esc(g.name)}</b><br>${R.classes[g.role][0]} Lv.${g.lv}<br><em>${g.title}</em>${bar(g.x, g.lv * 50)}<small>${g.x}/${g.lv * 50} Adventurer XP</small></div></div>
${divineProfile(publicHonors(g.divine,true))}
<div>HP ${p.hp} · MP ${p.mp} · Attack ${p.atk} · Magic ${p.magic} · Armor ${p.armor} · Speed ${p.speed.toFixed(1)}<br>Crit ${Math.round(100 * p.crit)}% · Dodge ${Math.round(100 * p.dodge)}%</div>
${g.curse ? '<span class="warn">Curse of Neglect · Complete three quests today</span>' : ""}
${row(nav("guild", "Guild") + nav("skills", "Skills") + nav("hall", "Titles"))}
${list(g.stats, (v, i) => `<div><div class="bar">${R.stats[i]} Lv.${v.lv}<small>${v.x}/${R.need(v.lv)} XP</small></div>${bar(v.x, R.need(v.lv), "#9580fb")}<small>${R.benefits[i]}</small></div>`)}
<h3>Appearance</h3>${swatches("outfit", A.cloth)}${g.awards.includes(60) ? btn("cloak", "Toggle streak cape") : ""}${g.awards.includes(365) ? btn("aura", "Toggle aura") : ""}`;
}
function guild() {
  return (
    nav("skills", "Combat training · " + g.points + " points", "good") +
    "<small>Choose a look for expeditions. Legacy class bonuses apply only to older runs.</small>"+
    list(R.classes, ([name, pass, req], i) =>
      card(
        `<div class="line">${sprite("class", i, "tiny")}<div class="grow"><b>${name}</b> · ${g.run&&!g.run.expedition?pass:"Style"}<br><small>${Object.entries(
          req,
        )
          .map(([k, n]) => R.stats[k] + " " + g.stats[k].lv + "/" + n)
          .join(
            " · ",
          )}</small></div>${btn("role " + i, g.role === i ? "Active" : R.unlocked(g, i) ? "Switch" : "Locked", "", g.role === i || !R.unlocked(g, i) || !!g.run?.fight)}</div>`,
      ),
    )
  );
}
function skills() {
  if(!g.run||g.run.expedition)return Depths.training(g,slot);
  return `<p>${g.points} points · Select a slot, then choose a skill.</p><div class="two">${list(g.moves, (id, i) => btn("select " + i, i + 1 + " · " + R.skills[id][0], i === slot ? "primary" : ""))}</div><div>${list(R.skills, ([name, mp, desc, parent], i) => card(`<div class="line"><div class="grow"><b>${name}</b> · ${mp} MP<br><small>${desc}${parent != null ? " · From " + R.skills[parent][0] : ""}</small></div>${g.known.includes(i) ? btn("equipSkill " + i, g.moves.includes(i) ? "Slotted" : "Equip", "", g.moves.includes(i) || !!g.run?.fight) : btn("learn " + i, "1 point", "good", !g.points || !g.known.includes(parent))}</div>`))}</div>`;
}

function itemInfo(it) {
  return it ? equipment(it)+rarity(it.tier)+" · "+esc(it.name)+"<br><small>"+R.slots[it.slot]+" · Cosmetic · Lv."+(it.lv||1)+"</small>" : "<small>Empty</small>";
}
function inventory(shop = false) {
  if(!shop)return Armor.panel(g,()=>inventoryContents(),()=>Bag.worn(g).replace("<details ","<details open "));
  return inventoryContents(true);
}
function inventoryContents(shop=false){
  return row(nav("wardrobe","Wardrobe")+nav("stores","Materials"))+`<p>${icon(2)} ${g.gold} · ${item("potion")}${g.potions} potions · ${item("ether")}${g.ether} ethers · ${item("herb")}${g.herbs} herbs</p>
${
  shop
    ? `<small>Charisma discount ${Math.round(R.derived(g).discount * 100)}% · Town supplies</small>${row(btn("buy 0", item("potion")+"Potion · " + R.price(g, 10)) + btn("buy 1", item("ether")+"Ether · " + R.price(g, 15)) + btn("buy 2", item("herb")+"Herb · " + R.price(g, 5)))}${btn("gift", "Daily greeting · " + (1 + Math.floor(g.stats[6].lv / 3)) + " herbs", "good", g.gift === g.day)}`
    : `<small>Tap equipment to inspect it. Real-life progress powers your attacks.</small>
${Legacy.owned(g)?`<div class="relic"><canvas data-heirloom width="32" height="32"></canvas><div><b>${Legacy.names[g.awakening.claim.role]}</b><br><em>Legacy · Appearance only</em><br>${btn("legacy",g.awakening.showLegacy?"Remove appearance":"Equip appearance")}</div></div>`:""}
${Bag.worn(g)}`
}
${Bag.bag(g)}`;
}
function hall() {
  return `<p>Best streak ${g.best} · Deepest floor ${g.depth} · Campaign ${g.won}/6</p>
${Legacy.owned(g)?card("<h3>Story achievements</h3><b>A Light in the Darkness</b><p>Awaken to the realm and free Aurel from The Pale Hunger.</p>"):""}
${Armor.achievements(g)}
<h3>Titles earned</h3>${row(
    [...Armor.titles(g),...(g.eternalArsenal?[Gifts.title]:[]),...(Legacy.owned(g)?[Legacy.title]:[]),...R.achievements(g),...(g.divine?.titles||[]),...(g.expeditions?.titles||[]),...(g.guildLife?.titles||[])]
      .map((t) => btn("title " + t, t, t === g.title ? "primary" : ""))
      .join(""),
  )}
<h3>Milestones</h3>${list(
    [
      [3, "5% stat XP"],
      [7, "10% stat XP"],
      [14, "15% stat XP"],
      [30, "20% stat XP"],
      [60, "Golden cape"],
      [100, "Unwavering Resolve · see Shrine"],
      [365, "Solar aura"],
    ],
    ([n, text]) =>
      card(n + " days · " + text + (g.best >= n ? " <em>Reached</em>" : "")),
  )}`;
}
function settings() {
  return `<p>${S.status} · ${esc(g.zone)}</p>${nav("account", "Save & sync", "good")}
${btn("guide","Elowen’s Guide","primary")}
${btn("awakening","The Awakening · Replay opening")}
${btn("steps",pendingSteps()?"First Steps · Resume":pastSteps()?"First Steps · Practice replay":"First Steps · Start tutorial")}
${btn("shrine",g.awakening?.checkpoint==="firstLight"?"The First Light · Continue":"The First Light · Practice")}
${Legacy.owned(g)?btn("ending","Replay the ending")+btn("objectives","First-day objectives"):g.awakening?.checkpoint==="restoration"?btn("ending","Continue Restoration"):""}
${btn("goals","Personal goals")}
${["music", "fx"].map((k, i) => `<label>${i ? "Effects" : "Music"}<input type="range" min="0" max="100" id="${k}" value="${prefs[k]}"></label>`).join("")}
${btn("armorEffects","Armor Effects · "+weaponModes[prefs.armorEffects||0])}
${btn("weaponEffects","Weapon Effects · "+weaponModes[prefs.weaponEffects||0])}
${btn("low","Low effects · "+(prefs.low?"On":"Off"))}
${btn("textSound","Dialogue sounds · "+(prefs.muteText?"Off":"On"))}
${btn("motion", "Reduced motion · " + (prefs.still ? "On" : "Off"))}
<small>Keyboard: arrows or WASD to move, space to wait, Escape to return. Tap an adjacent square to move. Saves automatically on this browser.</small>`;
}
function account(){return `<p>${S.status}</p>
${S.owner ? `<p>Friend code · ${esc(S.owner)}</p>
<strong>Private sync key</strong>
<p>Keep your key in a password manager. Anyone with it can read or change this save. Never share it with friends.</p>
${btn("copyKey","Copy private sync key","good")}
${S.conflict ? `<p class="warn">Two saves changed. Choose one to continue. The other is backed up on this device. Rewards are never combined.</p>${list([g,S.conflict.game],(v,i)=>S.choiceBlocked(i===0)?"<small>Unavailable to protect a reset or permanent story reward.</small>":btn("resolve "+i,`Keep ${i?"cloud":"device"} · ${esc(v?.name)} · ${describe(v)} · ${v?.run?"Floor "+v.run.floor:"Home"}`))}` : ""}
${btn("sync","Sync now")}${btn("logout","Sign out") }` :
`<p>Play on phone and desktop with a free cloud save. You can copy your guest hero into a new account after creating it.</p>
${btn("newCloud","Create cloud save","primary")}
<small>Creating a cloud save stores your hero and activities on Supabase once you create or import a hero. Keep a copy of the private key. There is no password reset.</small>
<h3>Already have a hero?</h3>
<label>Private sync key<input id="syncKey" type="password" autocomplete="off" placeholder="RR-…" maxlength="70"></label>
${btn("connectCloud","Load cloud save","good")}
<small>On your other device open Settings → Save &amp; sync → Copy private sync key.</small>`}
`;}
let lastFriendCount;
async function refresh() {
  social = null;
  selected = null;
  lookup = null;
  render();
  try {
    if (S.owner) {
      social = await S.api("friends");
      if(lastFriendCount!=null&&social.list?.length>lastFriendCount&&Guide.discover(g,"friend"))S.store(g);
      lastFriendCount=social.list?.length;
      lastSync = new Date().toLocaleTimeString();
    }
  } catch (e) {
    toast(e.message);
  }
  if (["friends", "privacy"].includes(screen)) render();
}
import {roster as divineRoster,publicHonors} from "./domains.mjs";
function divineProfile(p){
  if(!p||!Number.isInteger(p.count)||p.count<1||p.count>42)return "";
  const seals=(Array.isArray(p.seals)?p.seals:[]).slice(0,3).map(k=>{
    const m=Number.isInteger(k)&&divineRoster.flat()[k];
    return m?'<img src="divine/'+m.id+'-portrait.png" alt="'+esc(m.seal)+'">':"";
  });
  const frame=["Celestial Bronze","Celestial Silver","Celestial Gold"].indexOf(p.border)+1;
  const sky=["Starfall","Beyond the Stars"].indexOf(p.background)+1;
  return '<div class="publicSeals frame'+frame+' sky'+sky+'">'+esc(p.title||"Divine Guardians")+" / "+p.count+" of 42 / "+Number(p.mastered||0)+" mastered"+seals.join("")+"</div>";
}
function profile(v) {
  if (!v) return "Sync your hero first.";
  return `<div class="line ${v.armor?.eternal?"eternalFrame":""}">${sprite("friend", 0, "big")}<div class="grow"><b>${esc(v.name)}</b><br>${R.classes[v.role][0]} ${v.lv ? "Lv." + v.lv : ""}<br>${esc(v.title)}${valid(v.companion?.variant) ? sprite("friendPet",0,"tiny")+Sanctuary.species[parseInt(v.companion.variant)]+" · "+rarity(Number(v.companion.variant.split("/")[1])) : ""}</div></div>
${divineProfile(v.divine)}
${v.streak != null ? card("Streak · " + v.streak + " days") : ""}
${v.lv ? card("Deepest floor " + v.depth + " · " + v.won + "/6 regions · " + v.bosses + " bosses<br>" + v.achievements.join(" · ")) : ""}
${v.stats ? card(v.stats.map((s, i) => R.stats[i] + " " + s.lv).join(" · ")) : ""}
<h3>Equipment</h3>${
    Object.values(v.worn||{})
      .map((it) => card(itemInfo(it)))
      .join("") || "Starter outfit"
  }`;
}
function friends() {
  if(globalThis.localHouse)return nav("residence","House visits · Guestbook");
  if (!S.owner)
    return `<p>Save your hero to an account to add friends and inspect their characters. Your real-life activity details stay private.</p>${nav("account", "Cloud saves", "primary")}`;
  return (homeVisits?nav("residence","Visit a friend · Guestbook"):"")+`<div class="bar"><b>${esc(S.owner)}</b>${btn("copy", "Copy code")}</div>
<div class="line"><input id="code" aria-label="Friend code" placeholder="Exact friend code" maxlength="16">${btn("lookup", "Find")}</div>
${lookup ? card(esc(lookup.name) + row(btn("request " + lookup.code, "Send request", "good") + btn("block " + lookup.code, "Block"))) : ""}
${row(nav("privacy", "Sharing") + btn("refresh", "Refresh"))}<small>${social ? "Last synced " + lastSync : "Waiting for server"}</small>
${
  social
    ? ["friend", "received", "sent", "block"]
        .map((state, j) => {
          let people = social.list.filter((l) => l.status === state);
          if (!people.length && j) return "";
          return (
            `<h3>${["Friends", "Received", "Sent", "Blocked"][j]} · ${people.length}</h3>` +
            people
              .map((v) =>
                card(
                  (j === 0
                    ? btn(
                        "inspect " + v.code,
                        `<div class="line">${sprite("avatar", social.list.indexOf(v), "tiny")}<div class="grow">${esc(v.name)} · ${esc(v.profile.title)}<br><small>${R.classes[v.profile.role][0]} ${v.profile.lv ? "Lv." + v.profile.lv + " · Floor " + v.profile.depth : ""}</small></div></div>`,
                        "wide",
                      )
                    : esc(v.name)) +
                    row(
                      j === 3
                        ? btn("unblock " + v.code, "Unblock")
                        : (j === 1
                            ? btn("accept " + v.code, "Accept", "good")
                            : "") +
                            btn(
                              "remove " + v.code,
                              ["Remove", "Decline", "Cancel"][j],
                            ) +
                            btn("block " + v.code, "Block", "warn"),
                    ),
                ),
              )
              .join("")
          );
        })
        .join("")
    : ""
}`;
}
function view() {
  switch (screen) {
    case "account":
      return account();
    case "friends":
      return friends();
    case "inspect":
      return profile(selected);
    case "privacy":
      return (
        "<small>Accepted friends only. Name, class, title, outfit, pet and gear are always visible. Your quests are private.</small>" +
        list(["Streak", "Stat levels", "Adventure progress"], (s, i) =>
          btn(
            "share " + i,
            s + " · " + (g.share[i] ? "Visible" : "Hidden"),
            g.share[i] ? "good" : "",
          ),
        ) +
        "<h3>Saved profile preview</h3>" +
        btn("refresh", "Refresh preview") +
        profile(social?.self)
      );
    case "board":
      return (S.owner?`<small id="questSync" aria-live="polite">Save · ${esc(S.status)}</small>`:"")+trials.tabs(g,activeGoals===trials,R.boardCount(g),activeGoals===endeavors)+(activeGoals?activeGoals.view(g):quests());
    case "library":
      return library();
    case "edit":
      return editor();
    case "shop":
      return Atelier.market(g)+inventory(true);
    case "forge":
      return Atelier.page(g,screen)+"<h3>Armorer’s counter</h3><small>+1 gold for weapons and armor</small>"+Bag.bag(g);
    case "wood": case "studio": case "brew": case "wardrobe": case "stores": case "divine":
      return Atelier.page(g,screen);
    case "alchemy":
      return nav("brew","Dungeon recipes")+`<p>${item("herb")}${g.herbs} herbs · ${item("gold")}${g.gold} gold</p>${btn("craft 0", item("potion")+"Brew potion · 2 herbs") + btn("craft 1", item("ether")+"Brew ether · 3 herbs") + btn("buy 0", item("potion")+"Buy potion · " + R.price(g, 10)) + btn("buy 1", item("ether")+"Buy ether · " + R.price(g, 15))}`;
    case "guild":
      return Guild.reception(g,atGuild())+nav("bestiary","Bestiary")+(atGuild()?Atelier.delivery(g):"")+guild();
    case "contracts": return Guild.board(g,contractTab,atGuild());
    case "tracking": return Book.errands(g)+Guild.tracker(g);
    case "directory": return Book.links(g)+Guild.directory(g);
    case "conversation": return Book.errands(g,visit.contact)+Guild.conversation(g,visit.contact);
    case "council": return card("Field atlas · "+Life.rankName(g))+D.worlds.map(([name],i)=>card(name+" · "+(g.won>i?"Cleared":g.won===i?"Open":"Locked"))).join("")+nav("bestiary","Bestiary")+btn("life loft","Council loft · S Hero","",Life.state(g).rank<6);
    case "petShop":
    case "pets":
      return UI.page(g);
    case "house":
      return (g.expeditions?.heads||[]).map(w=>card(sprite("codex",12*w+11)+"Mounted · "+D.worlds[w][4])).join("")+Atelier.goods(g)+`<p>Tap a spot to cycle decorations.</p><div class="three town">${list(g.room, (v, i) => btn("decorate " + i, v ? sprite(v === 1 ? "hero" : "building", v === 2 ? 4 : Math.max(0,v - 3)%6) : "·"))}</div>`;
    case "hall":
      return nav("divine","Divine collection")+Book.links(g)+hall();
    case "chronicle": C.record(g);return Book.archive(g,esc);
    case "story": return Book.scene(g,sceneId,leaf);
    case "projects": return Book.projects(g);
    case "road": return Book.road(g,visit.road);
    case "atlas": return Book.atlas(g);
    case "festival": return Book.festival(g);
    case "well": return Book.well(g,notes);
    case "inventory":
      return inventory();
    case "skills":
      return skills();
    case "settings":
      return settings();
    case "character":
      return row(nav("wardrobe","Wardrobe")+nav("appearance","Appearance"))+statCard();
    case "appearance": return appearance();
    case "journal":
      return Book.links(g)+nav("tracking","Guild quests") + (
        nav("records", "Your statistics") +
        nav("hall", "Titles & achievements") +
        nav("bestiary", "Bestiary") +
        nav("library", "Quest library")
      );
    case "records":
      return (
        `<p>${g.total} quests · ${g.kills.reduce((a, b) => a + b, 0)} monsters · ${Object.keys(g.sanctuary.owned).length}/90 pets</p>` +
        list(g.counts, (n, i) => R.stats[i] + " · " + n + bar(n, g.total || 1))
      );
    case "bestiary":
      return Depths.bestiary(g)+"<h3>Legacy records</h3>"+list(g.kills, (n, i) =>
        card(
          `<div class="line">${sprite("monster", i, "tiny " + (n ? "" : "locked"))}${n ? D.worlds[Math.floor(i / 3)][2 + (i % 3)] + " × " + n : "Undiscovered"}</div>`,
        ),
      );
    case "prepare":return prepareDungeon();
    case "dungeons":
      return dungeons();
    case "map":
    case "battle":
      return explore();
  }
}
function render(keep = false) {
  armorSafety(g.armor?.safe);
  legacyClock(0,true);
  stopTown?.();
  stopTown = null;
  if (screen === "hub") visit = {};
  if(screen==="residence"&&!question){
    const network=globalThis.localHouse&&location.hostname==="127.0.0.1"?async(op,data)=>{
      const result=await fetch("./house-api",{method:"POST",headers:{"Content-Type":"application/json","X-Guest":localHouse.token},body:JSON.stringify({op,data})});
      const body=await result.json();
      if(body.error)throw Error(body.error);
      return body;
    }:homeVisits&&S.owner?(op,data)=>S.api("home_"+op,data):null;
    stopTown=enterHome(app,g,visit,{save,decorated:()=>Guide.discover(g,"home"),toast,network,go,still:prefs.still||matchMedia("(prefers-reduced-motion: reduce)").matches,
      leave:()=>{if(history.length)back();else go("town",true)}});
    music("town",g);return;
  }
  if (screen === "town" && !question) {
    stopTown = mount(app, visit, g, page => run("go " + page),
      prefs.still || prefs.low || matchMedia("(prefers-reduced-motion: reduce)").matches,save,fx);
    music(screen, g);
    return;
  }
  if (!question && ["map", "battle"].includes(screen))
    screen = g.run ? (g.run.fight ? "battle" : "map") : Provisions.defeat(g)?"defeat":"hub";
  if(screen==="defeat"){
    app.innerHTML='<div class="scrim"><section class="panel" aria-label="Defeated"><div class="inside">'+defeatScreen()+'</div></section></div>';
    music("dungeons",g);
    return;
  }
  if(!question&&g.run?.expedition&&screen==="map"){
    stopTown=Depths.roam(app,g,{save,render,toast,fx,still:prefs.still||matchMedia("(prefers-reduced-motion: reduce)").matches});
    music(screen,g);
    return;
  }
  if(!question&&g.run?.expedition&&screen==="battle"){
    app.innerHTML=battle();music(screen,g);paint(performance.now());return;
  }
  // Transactions rebuild the item lists. Expand them before restoring scroll.
  const openStock = keep ? new Set(Array.from(app.querySelectorAll("details[data-stock][open]"), el => el.dataset.stock)) : null;
  let old = $(".inside")?.scrollTop || 0,
    focus = document.activeElement?.getAttribute("data-a");
  document.body.classList.toggle("still", prefs.still);
  if (!question && ["hub", "create"].includes(screen))
    app.innerHTML = screen === "create" ? create() : hub();
  else
    app.innerHTML = `<div class="scrim"><section class="panel" aria-label="${question?.title || titles[screen]}"><div class="head"><h2>${question?.title || titles[screen]}</h2>${btn("back", question ? question.cancel||"Cancel" : ["map", "battle"].includes(screen) ? "Pause" : "Back")}</div><div class="inside stack">${question ? question.desc + btn("yes", question.yes, "action") : view()}</div></section></div>`;
  if(screen==="board"&&activeGoals)activeGoals.preview();
  if (openStock?.size) {
    for (const list of app.querySelectorAll("details[data-stock]"))
      list.open = openStock.has(list.dataset.stock);
  }
  if (keep && $(".inside")) $(".inside").scrollTop = old;
  if(!question&&helpFor[screen]&&g.name&&g.day&&!g.sanctuary?.reveals?.length)
    app.querySelector(".head")?.insertAdjacentHTML("beforeend",btn("guide "+(screen==="board"&&activeGoals?(activeGoals===trials?"trials":"endeavors"):helpFor[screen]),"Help","gb-help"));
  if (keep && focus)
    Array.from(document.querySelectorAll("button"))
      .find((b) => b.dataset.a === focus)
      ?.focus({ preventScroll: true });
  document
    .querySelectorAll("[data-icon]")
    .forEach((el) => A.icon(el, Number(el.getAttribute("data-icon"))));
  document.body.classList.toggle("calmArmor",!!(prefs.armorEffects||prefs.still||prefs.low||g.armor?.effects===false));
  Bag.bind();
  music(screen, g);
  paint(performance.now());
}
function paint(time) {
  if (stopTown) return;
  let t =
    prefs.still || matchMedia("(prefers-reduced-motion: reduce)").matches
      ? 1200
      : time;
  let scale = Math.max(
    1.5,
    Math.round(Math.min(innerWidth / 198, innerHeight / 180) * 2) / 2,
  );
  let width = Math.round(innerWidth / scale),
    height = Math.round(innerHeight / scale);
  if (bg.width !== width || bg.height !== height) {
    bg.width = width;
    bg.height = height;
    document.documentElement.style.setProperty("--px", scale + "px");
  }
  Bag.paint(t);
  if(screen==="inventory")Armor.paint(g,t,quietChest());
  const relic=$("[data-heirloom]");
  if(relic){const ctx=relic.getContext("2d");ctx.clearRect(0,0,32,32);Legacy.weapon(ctx,g.awakening.claim.role,t)}
  const valley=$("#river");
  if(valley)river(valley,g,t,prefs.low||t===1200);
  else A.forest(bg,t);
  document.querySelectorAll("[data-type]").forEach((el) => {
    let type = el.getAttribute("data-type"),
      id = el.getAttribute("data-id"),
      i = Number(id),
      other = selected || social?.self;
    if(type==="look"||type==="hairOption"||type==="expressionOption"){
      if(type!=="look"&&el.dataset.drawn)return;
      const model={...g,...look,role:0,worn:{},armor:undefined,aura:false};
      if(type==="look")A.hero(el,model,t);
      else{
        model[type==="hairOption"?"hair":"expression"]=i;
        const face=document.createElement("canvas");
        face.width=face.height=48;
        A.hero(face,model,1200);
        el.getContext("2d").drawImage(face,6,0,36,30,0,4,48,40);
        el.dataset.drawn="1";
      }
    }
    else if(type==="vista"){if(!el.dataset.drawn){illustrate(el,g,i);el.dataset.drawn="1"}}
    else if(type==="resident")portrait(el,i,t,Life.bond(g,i)>=1);
    else if(type==="codex"){
      const c=el.getContext("2d");
      c.clearRect(0,0,el.width,el.height);
      c.save();
      if(el.width===48)c.scale(.54,.54);
      monster(c,i,44,76,t,true);
      c.restore();
    }
    else if (type === "pet") drawPet(el,g.sanctuary.equipped,t,g.sanctuary);
    else if (type === "friendPet") {
      const pet=other?.companion;
      drawPet(el,pet?.variant,t,{bg:pet?.background,fx:pet?.effect,quiet:g.sanctuary.quiet});
    }
    else if(type==="design") A.design(el,Wk.recipe(g,i),t);
    else if(type==="fitting") A.hero(el,Atelier.preview(g,i),t);
    else if (type === "class") A.hero(el, { ...g, role: i, worn: {} }, t);
    else if (type === "building") A.building(el, i);
    else if (type === "avatar") A.hero(el, {...social.list[i].profile,armor:{...social.list[i].profile?.armor,safe:g.armor?.safe}}, t);
    else if (type === "friend") A.hero(el, {...other,armor:{...other.armor,safe:g.armor?.safe}}, t);
    else if (["hero", "back"].includes(type)) A.hero(el, g, t, type === "back");
    else
      A.creature(
        el,
        i,
        t,
        type === "monster",

      );
  });
  if (!question && ["petShop","pets"].includes(screen)) UI.paint(g,t,render,save,t===1200);
  if (screen==="hub" && UI.ready(g.sanctuary)!==previousReady) {
    previousReady=UI.ready(g.sanctuary);render();return;
  }
  if($("#duel canvas")&&g.run&&!$("#duel").inert)Depths.paintBattle($("#duel canvas"),g,t);
  if ($(".map") && g.run&&!g.run.expedition){
    const paused=screen!=="map"||question||document.hidden||busy||g.run.fight!=null||$("dialog[open]");
    const msg=D.spikeTick(g,legacyClock(time,paused),fx);
    if(msg){
      if(msg.startsWith("Spikes")){blockRepeat=true;fx("spikeHit")}
      toast(msg);save();render(true);return;
    }
    A.mapArt($(".map"),g,t,t===1200);
  }
  if ($(".stage") && g.run) A.arena($(".stage canvas"), g, t);
}

function clamp() {
  if (g.run) {
    let p = R.derived(g);
    g.run.hp = Math.min(g.run.hp, p.hp);
    g.run.mp = Math.min(g.run.mp, p.mp);
  }
}
function checkDate() {
  if(Monthly.sync(g,now())){
    save();
    if(screen==="board"&&activeGoals===endeavors&&!question&&!$("#trialPreview")&&!$("#trialAmount"))render();
  }
  if (g.day && R.rollover(g,R.today(g,new Date(now())))) {
    if(Weekly.syncWeek(g))trials.reset();
    question = null;
    clamp();
    save();
    render();
    toast("A new quest board awaits.");
    return true;
  }
}
const pause = (ms) =>
  new Promise((resolve) => setTimeout(resolve, prefs.still ? 40 : ms));
async function fight(n) {
  const before=g.run.items.length;
  let r = g.run,
    e = D.enemy(r),
    p = R.derived(g);
  if(r.expedition){
    const view=Combat.snapshot(g),turn={};
    const out=X.act(g,n,turn);
    if(!out)return;
    if(!g.run)Guide.discover(g,"defeat");
    save();
    const still=prefs.still||matchMedia("(prefers-reduced-motion: reduce)").matches;
    try{
      await Combat.play($("#duel"),view,turn,Depths.paintBattle,fx,still,prefs.low);
      await Relics.finds(g,before,still);
    }finally{
      cast="";render();
    }
    if(out.msg&&screen!=="defeat"){toast(out.msg);celebrate(out.msg)}
    return;
  }
  let out = D.act(g, n);
  if (!out) return;
  save();
  if (!out.flee) {
    let stage = $(".stage"),
      me = $(".stage .sprite"),
      foe = $(".foe");
    me.classList.add("lunge");
    foe.classList.add("blast");
    fx(n < 1 ? "attack" : "spell");
    stage.insertAdjacentHTML(
      "beforeend",
      `<span class="float">${out.hit ? (out.crit ? "Crit! " : "") + "−" + out.hit : out.heal ? "+" + out.heal : "Guard"}</span>`,
    );
    let effect = document.createElement("i");
    effect.className = [1, 4, 8].includes(n)
      ? "bolt"
      : out.hit
        ? "slash"
        : "ward";
    const finish=g.workshop?.placed?.effect;
    const color=finish!=null?Wk.hues[Math.floor(finish/Wk.patterns.length)]:Wk.hues[g.worn[5]?.world]??R.colors[g.worn[5]?.tier];
    if(color&&out.hit){
      effect.style.background=color;
      effect.style.boxShadow="0 0 16px 5px "+color;
    }
    stage.append(effect);
    $("#eh").innerHTML =
      bar(e.hp, e.max, "#ed5867") + (e.hp ? e.hp + " HP" : "Defeated");
    $("#ph").innerHTML =
      bar(out.after, p.hp) + out.after + " HP · " + r.mp + " MP";
    await pause(580);
    if (e?.hp > 0) {
      me.classList.add("blast");
      foe.classList.add("lunge");
      fx("attack");
      stage.insertAdjacentHTML(
        "beforeend",
        `<span class="float hurt">${out.hurt ? "−" + out.hurt : "Dodge"}</span>`,
      );
      $("#ph").innerHTML =
        bar(Math.max(0, r.hp), p.hp) +
        Math.max(0, r.hp) +
        " HP · " +
        r.mp +
        " MP";
      await pause(580);
    } else fx("win");
  }
  await Relics.finds(g,before,quietChest());
  if (out.msg) {toast(out.msg);celebrate(out.msg)}
  cast = "";
  render();
}
function celebrate(message){
  const tier=R.rarity.findIndex(t=>message.includes(t+" egg"));
  if(tier<2)return;
  fx(["","","portal","level","divine"][tier]);
  const notice=$("#notice");
  if(!prefs.low&&!prefs.still&&!matchMedia("(prefers-reduced-motion: reduce)").matches)
    notice.animate([{boxShadow:"0 0 4px "+R.colors[tier]},{boxShadow:"0 0 45px 6px "+R.colors[tier]},{boxShadow:"none"}],1100);
}
async function handle(action) {
  let [a, b] = action.split(" "),
    n = Number(b);
  if (a === "back") {
    back();
    return;
  }
  if (a === "yes") {
    let q = question;
    question = null;
    await q.fn();
    return;
  }
  if (question) return;
  if(screen==="board"&&(["tabDaily","tabWeekly","tabMonthly"].includes(a))){
    activeGoals=a==="tabWeekly"?trials:a==="tabMonthly"?endeavors:null;trials.reset();endeavors.reset();
    $("#notice").textContent="";
    render();return;
  }
  if(screen==="board"&&activeGoals&&a.startsWith("trial"))return activeGoals.action(g,a,n);
  switch (a) {
    case "purchase":case "make":{
      if(a==="purchase"?screen!=="shop":!["forge","studio"].includes(screen))return;
      const result=Atelier.armorTrade(g,a,b);
      if(!result)return toast("That piece is unavailable.");
      save();render(true);toast(result);return;
    }
    case "armorClaim":{
      const d=Armor.selection(g,n,action.split(" ")[2]);
      if(!d||screen!=="inventory")return;
      return confirmBox(d.name,"Claim all six appearances? This choice is permanent.",async()=>{
        const ok=await S.claimSupply(g,()=>{
          const next=structuredClone(g);
          return Armor.chooseArmor(next,n,d.id)?next:false;
        },"claim Divine armor");
        if(ok)return Armor.action(g,"detail",d.id,{save,render,toast,confirmBox});
        render();toast("Choice unavailable");
      },"Claim set");
    }
    case "armor":
      if(screen!=="inventory")go("inventory");
      return Armor.action(g,b,action.split(" ")[2],{save,render,toast,confirmBox});
    case "guide":return openGuide(b);
    case "book": {
      const i=Number(action.split(" ")[2]),s=C.state(g);
      if(b==="read"&&C.scenes[i]&&(s.pages[i]||C.next(g)===i)){
        sceneId=i;leaf=0;return go("story");
      }
      if(b==="continue"){leaf=1;return render()}
      const finish=choice=>{
        if(C.decision(g,sceneId,choice)){save();fx("quest")}
        back();
      };
      if(b==="skip")return confirmBox("Skip this scene?",C.scenes[sceneId][3]+" You can replay it in the Chronicle. The optional errand will be skipped.",()=>finish(2),"Skip");
      if(b==="choose"&&leaf&&screen==="story")return finish(i);
      if(b==="help"&&screen==="conversation"&&C.help(g,i,visit.contact))toast("+3 friendship · +4 reputation");
      if(b==="fund"&&C.works[i])return confirmBox(C.works[i][0],C.cost(g,i).label+" · Permanent town improvement",()=>{
        if(C.build(g,i)){save();fx("repair");toast("Restored · "+C.works[i][0])}
        render(true);
      },"Build");
      if(b==="festival")return go("festival");
      if(b==="light"&&C.fair(g)){fx("quest");toast("Festival offering · +3 friendship")}
      if(b==="visitor"&&C.encounter(g)&&C.discover(g,"The bellmaker’s tune","Chimesilk cape"))toast("The bellmaker leaves you a Chimesilk cape.");
      if(b==="road"&&C.routeKnown(g,i)){visit.road=i;return go("road")}
      if(b==="survey"&&C.report(g,i))toast("Filed in the Chronicle");
      if(b==="region"&&i<=C.cleared(g))return confirmBox(D.worlds[i][0],D.worlds[i][4]+" · "+(i<C.cleared(g)?"Cleared":"Open")+(s.pages[i]?" · "+C.scenes[i][3]:""),()=>go("dungeons"),"Dungeon list");
      if(b==="note"){
        notes.push(["Spring","Sea","Sky"][i]);fx("water");
        if(notes.length===3){
          if(notes.join()==="Sky,Spring,Sea"){
            C.discover(g,"The mill race","Riverglass cape");toast("The stone slips aside.");
          }else toast("The stones fall silent.");
          notes=[];
        }
      }
      if(b==="pass"&&s.found.includes("The mill race")){
        visit.passage=true;fx("water");return back();
      }
      break;
    }
    case "life": {
      const arg=action.split(" ")[2],s=Life.state(g);
      if(b==="tab"){contractTab=arg;return render()}
      if(b==="find"&&screen==="directory"){visit.destination=Number(arg);return back()}
      if(b==="invite"&&screen==="conversation"&&Life.bond(g,visit.contact)>=3){visit.invite=visit.contact;return back()}
      if(b==="loft"&&screen==="council"&&s.rank>=6){visit.loft=true;return back()}
      if(b==="clock")s.clock=s.clock===3?-1:s.clock+1;
      else if(b==="south")s.south=!s.south;
      else {
        const message=Life.act(g,b,arg,atGuild()&&["contracts","guild"].includes(screen),screen==="conversation"?visit.contact:-1);
        if(!message)return toast("Check the requirements");
        if(b==="accept")Guide.discover(g,"guild");
        toast(message);
      }
      break;
    }
    case "eternalAura":
      if(g.eternalArsenal)g.eternalAura=!g.eternalAura;
      break;
    case "divinePick":{
      const d=Gifts.designs.find(d=>d.id===action.split(" ")[2]);
      if(!d||!Gifts.available(g,n))return;
      const goal=Gifts.goals[n];
      return confirmBox(d.name,equipment({slot:5,tier:4,weaponId:d.id})+" Divine · "+d.family+
       "<p>"+esc(d.lore)+"</p>"+goal.label+" · "+goal.n+"<p>"+
       (d.classes.includes(g.role)?"Your class can equip this.":"Switch to a compatible class to equip this.")+" This choice is permanent.</p>",async()=>{
         let ok;
         try{ok=await S.claimWeapon(g,next=>Gifts.claim(next,n,d.id))}catch(e){render();throw e}
         render();toast(ok?d.name+" claimed":"Choice unavailable");
       },"Claim weapon");
    }
    case "legacy":
      if(!Legacy.owned(g))return;
      g.awakening.showLegacy=g.armor.path!=null||!g.awakening.showLegacy;g.armor.path=null;
      if(g.awakening.showLegacy)(g.awakening.objectives??={}).weapon=true;
      break;
    case "objectives":return startEnding("objectives");
    case "ending":return startEnding(Legacy.owned(g)?"replay":"film");
    case "shrine":go("hub");return startShrine();
    case "goals":return startSteps("goals");
    case "steps":return startSteps(pendingSteps()?"resume":pastSteps()?"replay":"start");
    case "awakening":
      return startOpening(true);
    case "go":
      if (["town", "dungeons"].includes(b)) fx("portal");
      if (b === "pets" || b === "petShop") UI.reset();
      if(b==="inventory")Armor.reset();
      go(b);
      return;
    case "pickLook":
      if(screen!=="appearance"||!["hair","expression"].includes(b))return;
      look[b]=Number(action.split(" ")[2]);
      return render(true);
    case "hairTint":
      look.dye=n;
      return render(true);
    case "applyLook":
      Object.assign(g,look);save();toast("Appearance saved");return back();
    case "skin":
    case "dye":
    case "outfit":
      g[a] = n;
      break;
    case "begin":
      g.name = g.name.trim();
      if (!g.name) return toast("Give your hero a name.");
      go("library");
      return;
    case "launch":
      if(!g.day)Armor.initialize(g);
      if(!g.day&&!g.awakening)g.awakening={
        version:1,status:introResult==="skip"?"skipped":"active",
        checkpoint:"firstSteps",openingSeen:introResult==="watched"
      };
      R.rollover(g);
      save();
      fx("portal");
      go("hub");
      if(pendingSteps())return startSteps("start");
      if(C.next(g)===0){sceneId=leaf=0;go("story")}
      return;
    case "toggle":
      g.templates[n].on = !g.templates[n].on;
      if (g.day) R.fill(g);
      break;
    case "new":
    case "edit":
      edit = a === "new" ? -1 : n;
      go("edit");
      return;
    case "write": {
      let days = [..."0123456"].filter((d) => $("#day" + d).checked).join(""),
        once = +$("#repeat").value ? R.today(g) : "",
        name = $("#activity").value.trim();
      if (!name || (!days && !once)) return toast("Add a name and a schedule.");
      let id = edit < 0 ? g.templates.length : edit;
      g.templates[id] = {
        id,
        name,
        days,
        once,
        custom: g.templates[id]?.custom ?? true,
        on: true,
        diff: +$("#diff").value,
        stat: +$("#stat").value,
        target: $("#target").value.trim(),
      };
      if (g.day) R.fill(g);
      save();
      back();
      return;
    }
    case "reroll":
      if (!R.reroll(g, n)) return toast("Enable more activities to reroll.");
      break;
    case "claim": {
      let r = R.reward(g, n),
        day = g.day;
      if (!r) return;
      const source=Activity.dailySource(r.q);
      confirmBox(
        "Quest complete?",
        `<p>${esc(r.q.name)} · ${esc(r.q.target)}</p><b>+${r.x} ${R.stats[r.q.stat]} XP · +${r.e} energy · +${2+r.q.diff} gold</b>${r.over ? '<p class="warn">' + r.over + " energy over the cap will be lost.</p>" : ""}${Activity.fields(g,source,esc)}`,
        () => {
          if(day!==g.day||!R.reward(g,n))return render();
          let measures;
          try{measures=Activity.measurements()}catch(error){render();return toast(error.message)}
          const result=Activity.submit(g,source,day+"/"+n,1,measures,now(),n);
          if(result){
            Sanctuary.completed(g,r.q.diff,n,now());
            save();
            fx(result.chest?"chest":"quest");
            render();
            return showReceipt(result);
          }
          render();
        },
        "I completed it",
      );
      return;
    }
    case "start":
      if(g.run||!D.worlds[n]||n>g.won)return;
      destination=n;
      return go("prepare");
    case "pack":
      if(screen==="prepare"&&Provisions.adjust(g,n)){save();render(true)}
      return;
    case "leaveFall":
      if(screen!=="defeat")return;
      history=[];
      return go(b==="dungeons"?"dungeons":"hub",true);
    case "depart":
      if(screen!=="prepare"||destination!==n)return;
      if (!D.start(g,n,undefined,X.floor,X.width)) return;
      Guide.discover(g,"dungeon");
      fx("portal");
      save();
      go("map", true);
      return;
    case "resume":
      go("map", true);
      return;
    case "retreat":
      confirmBox(
        "Retreat?",
        g.run.pack?"Keep your loot and earned XP, including eggs and sealed bottles. You won’t clear this floor or receive the extraction bonus.":"Leave unprotected loot and XP behind. Your protected egg and starting gold are safe.",
        () => {
          toast(D.finish(g, "retreat"),"loot");
          save();
          go("hub");
        },
      );
      return;
    case "move": {
      let msg = D.move(g, n);
      if (msg) {toast(msg);celebrate(msg)}
      if(msg.includes("Spikes")){blockRepeat=true;fx("spikeHit")}
      else fx(msg === "Battle" ? "portal" : msg ? "chest" : "step");
      break;
    }
    case "fieldEther":
      if(g.run?.pack?.ether&&!g.run.fight&&g.run.mp<R.derived(g).mp){g.run.pack.ether--;g.run.mp=R.derived(g).mp}
      break;
    case "drink":
      if (!g.run.fight&&(g.run.pack||g).potions&&g.run.hp<R.derived(g).hp) {
        (g.run.pack||g).potions--;
        g.run.hp = Math.min(R.derived(g).hp, g.run.hp + 30);
      }
      break;
    case "next":
      if(g.run.expedition)D.descend(g,X.floor,X.width);else D.descend(g);
      fx("portal");
      break;
    case "bank": {
      let lv = g.lv;
      const bossRun=g.run.floor===5;
      toast(D.finish(g, "bank"),"loot");
      if(!g.run)Guide.discover(g,"extract");
      fx(g.lv > lv ? "level" : "win");
      save();
      go("hub");
      if(bossRun&&C.next(g)>=0){sceneId=C.next(g);leaf=0;go("story")}
      return;
    }
    case "target":
      if(g.run.group.includes(n)){g.run.fight=n;g.run.part=0}
      break;
    case "part":
      g.run.part=n;
      break;
    case "study":case "readKit":case "writeKit":case "resetTree":case "ultimate":
      if(!X.train(g,a,n,document.querySelector("#kit"+n)?.value))return toast("Check training requirements.");
      toast(a==="writeKit"?"Loadout saved":"Training updated");
      break;
    case "cast":
      cast = b || "";
      render();
      return;
    case "act":
      await fight(n);
      return;
    case "viewItem":case "viewWorn":
      return Bag.inspect(g,a==="viewItem"?g.gear[n]:g.worn[n],{screen,run,still:quietChest()});
    case "starGear":case "starWorn":{
      const it=a==="starGear"?g.gear[n]:g.worn[n];
      if(!it)return;
      it.favorite=!it.favorite;
      break;
    }
    case "role":
      if (!g.run?.fight && R.classes[n]&&R.unlocked(g,n))Arsenal.changeClass(g,n);
      break;
    case "select":
      slot = n;
      render(true);
      return;
    case "learn":
      if (
        g.points &&
        g.known.includes(R.skills[n][3]) &&
        !g.known.includes(n)
      ) {
        g.points--;
        g.known.push(n);
        fx("level");
      }
      break;
    case "equipSkill":
      if (g.known.includes(n) && !g.moves.includes(n) && !g.run?.fight)
        g.moves[slot] = n;
      break;
    case "wear": {
      let it = g.gear[n];
      if(!Arsenal.wear(g,n))return;
      if(it.slot===5&&Legacy.owned(g))(g.awakening.objectives??={}).weapon=true;
      fx("equip");
      break;
    }
    case "removeGear":
      if(!Arsenal.remove(g,n))return;
      break;
    case "checkBuild":
      render(true);
      return;
    case "region":
      Atelier.region(n);
      render(true);
      return;
    case "sale": case "smithSale": case "salvage": case "deleteLook": case "build": {
      if(a==="smithSale"&&screen!=="forge")return;
      const it=g.gear[n],building=a==="build",deleting=a==="deleteLook";
      if(!building&&!deleting&&Wk.protectedItem(g,it))return;
      const desc=building?"Spend the listed materials and gold to begin construction?":deleting?"Remove this saved look? Your items will stay in your bag or equipped.":esc(Arsenal.label(it))+(a==="salvage"?" → "+Wk.materials[(it.world??0)*3+(it.tier>=3?2:it.slot%2)]:" → "+Wk.value(it,a==="smithSale"&&it.slot<=6)+" gold");
      confirmBox(building?"Upgrade house":deleting?"Delete look":a==="salvage"?"Dismantle":"Sell",desc,()=>{
        if((building||deleting||g.gear[n]===it)&&Wk.act(g,a,n,now()))save();
        render(true);
      });
      return;
    }
    case "divine":
      if(n===0){
        const ok=await S.claimWeapon(g,next=>Wk.act(next,"divine",0,now()));
        render();toast(ok?"Dawnkeeper claimed":"Claim unavailable");return;
      }
      // Other Divine workshop rewards use the original armor flow.
    case "policy": case "saveLook": case "wearPreset": case "lock": case "plan": case "stock":
    case "visit": case "delivery": case "complete": case "place": case "crafting":
      if(a==="delivery"&&!atGuild())return toast("Visit Guild reception");
      if(!Wk.act(g,a==="wearPreset"?"applyLook":a,a==="policy"?b:n,now(),$("#look"+n)?.value))return toast("Check requirements or enter a name.");
      if(a==="crafting")Life.progress(g,"craft");
      if(a==="crafting")toast(Wk.recipe(g,n).name+" crafted");
      break;
    case "buy":
    case "craft": {
      let price = a === "buy" ? R.price(g, [10, 15, 5][n]) : 2 + n,
        key = a === "buy" ? "gold" : "herbs";
      if (g[key] < price) return toast("Not enough " + key);
      g[key] -= price;
      if(a==="craft")Life.progress(g,"craft");
      g[["potions", "ether", "herbs"][n]]++;
      fx("chest");
      toast("Added to inventory",["potion","ether","herb"][n]);
      break;
    }
    case "gift":
      if (g.gift !== g.day) {
        g.gift = g.day;
        g.herbs += 1 + Math.floor(g.stats[6].lv / 3);
      }
      break;
    case "san":
      if(b==="tab:4")Guide.discover(g,"boutique");
      UI.act(g,b,{render,save,toast:msg=>{toast(msg);celebrate(msg)},confirmBox});
      return;
    case "protect":
      Sanctuary.protect(g.run,n);
      break;
    case "title":
      g.title = action.slice(6);
      break;
    case "cloak":
    case "aura":
      g[a] = !g[a];
      break;
    case "decorate":
      Guide.discover(g,"home");
      g.room[n] = (g.room[n] + 1) % 9;
      break;
    case "chest":{
      if(screen!=="hub"||!g.day||g.chest>=g.day)return;
      const trigger=$(".dailyBox");
      trigger.disabled=true;
      try{
        const claimed=await S.claimSupply(g,()=>{
          const time=now();
          if(g.day!==R.today(g,new Date(time)))return null;
          return Supply.roll(g,time);
        });
        if(claimed){render();showSupply(false)}
        else checkDate();
      }finally{if(trigger.isConnected)trigger.disabled=false}
      return;
    }
    case "armorEffects":
      prefs.armorEffects=((prefs.armorEffects||0)+1)%3;localStorage.setItem("sound",JSON.stringify(prefs));break;
    case "weaponEffects":
      prefs.weaponEffects=((prefs.weaponEffects||0)+1)%3;localStorage.setItem("sound",JSON.stringify(prefs));break;
    case "low":
      prefs.low=!prefs.low;localStorage.setItem("sound",JSON.stringify(prefs));break;
    case "textSound":
      prefs.muteText=!prefs.muteText;localStorage.setItem("sound",JSON.stringify(prefs));break;
    case "motion":
      prefs.still = !prefs.still;
      localStorage.setItem("sound", JSON.stringify(prefs));
      render();
      return;
    case "import":
      confirmBox(
        "Import guest?",
        "Copy this browser’s guest hero to your empty account.",
        () => {
          g = S.guestHero();
          save();
          go("hub");
        },
      );
      return;
    case "newCloud":await S.switchUser("register","","");return;
case "connectCloud":await S.switchUser("login","",$("#syncKey").value);return;
case "copyKey":await S.copySyncKey();toast("Private key copied · keep it safe");return;
case "logout": if(S.read()?.dirty){toast("Sync before signing out");return}
confirmBox("Sign out?", "Save your private key first. There is no recovery without it.",async()=>{await S.logout()},"I saved my key");return;
case "unusedLogout":
      await S.logout();
      return;
    case "dismissReceipt":$(".questReceipt")?.remove();invite();return;
    case "resolve":
      if(S.conflict)confirmBox("Keep "+(n===0?"device":"cloud")+" save?",
        "Only the selected hero will continue. The other copy will remain in this browser as a backup.",()=>S.resolve(n===0),"Keep selected save");
      return;
    case "sync":
      await S.sync();
      render();
      toast(S.status);
      return;
    case "share":
      g.share[n] = !g.share[n];
      save();
      social = null;
      render();
      await pause(450);
      await refresh();
      return;
    case "refresh":
      await refresh();
      return;
    case "copy":
      await navigator.clipboard.writeText(S.owner);
      toast("Copied friend code");
      return;
    case "lookup":
      lookup = await S.api("lookup", {
        code: $("#code").value.trim().toUpperCase(),
      });
      render();
      return;
    case "inspect":
      selected = social.list.find((v) => v.code === b).profile;
      go("inspect");
      return;
    case "request":
    case "accept":
    case "remove":
    case "block":
    case "unblock":
      await S.api(a, { code: b });
      if(a==="accept"&&Guide.discover(g,"friend"))S.store(g);
      await refresh();
      return;
  }
  clamp();
  save();
  render(true);
}
async function run(a) {
  if (busy || checkDate()) return;
  busy = true;
  try {
    unlock();
    fx();
    await handle(a);
  } catch (e) {
    console.error(e);
    toast(e.message);
  } finally {
    busy = false;
  }
}
app.addEventListener("click", (e) => {
  let el = e.target.closest("[data-a]");
  if (el) return run(el.dataset.a);
  if (e.target.matches(".map")) {
    let b = e.target.getBoundingClientRect(),
      i =
        g.run.pos +
        Math.floor(((e.clientX - b.left) * 11) / b.width) -
        5 +
        D.W * (Math.floor(((e.clientY - b.top) * 9) / b.height) - 4);
    if (D.dist(i, g.run.pos) === 1) run("move " + (i - g.run.pos));
  }
});
app.addEventListener("change",e=>{
  if(e.target.id==="armorCollection")return run("armor family");
  if(e.target.matches("[data-appearance]")){Armor.change(g,e.target);save();render(true);return}
  if(Bag.change(e.target)){render(true);document.getElementById(e.target.id)?.focus({preventScroll:true})}
});
app.addEventListener("input", (e) => {
  let el = e.target;
  if (el.id === "heroName") g.name = el.value;
  if (el.id === "activity" && /\brun/i.test(el.value)) $("#stat").value = "2";
  if (["hair", "gender", "expression"].includes(el.id)) g[el.id] = +el.value;
  if (["music", "fx"].includes(el.id)) {
    prefs[el.id] = +el.value;
    localStorage.setItem("sound", JSON.stringify(prefs));
    unlock();
    fx();
  }
});
app.addEventListener("submit", async (e) => {
  e.preventDefault();
  try {
    await S.switchUser(
      e.submitter?.value || "login",
      $("#loginName").value,
      $("#password").value,
    );
  } catch (err) {
    toast(err.message);
  }
});
window.addEventListener("keydown", (e) => {
  if($("#inspectGear"))return;
  if (e.key === "Escape" && screen !== "hub" && screen !== "create")
    return run("back");
  if (screen !== "map" || question || g.run?.expedition) return;
  let d = {
    ArrowUp: -17,
    ArrowDown: 17,
    ArrowLeft: -1,
    ArrowRight: 1,
    w: -17,
    s: 17,
    a: -1,
    d: 1,
    " ": 0,
  }[e.key];
  if (d !== undefined) {
    e.preventDefault();
    if(e.repeat&&blockRepeat)return;
    run("move " + d);
  }
});
window.addEventListener("conflict", () => {
  toast("Save conflict · choose a save in Settings");
  if (!busy) go("account");
});
const newDay=g.day&&R.rollover(g,R.today(g,new Date(now())));
const newWeek=g.day&&Weekly.syncWeek(g);
if (Monthly.sync(g,now())||newDay||newWeek) {
  clamp();
  save();
}
render();
if(screen==="hub"&&g.dailySupply?.day===g.chest&&g.dailySupply)showSupply(true);
else if(globalThis.guidePreview)openGuide();
else if(globalThis.legacyGallery)startEnding("gallery");
else if(screen==="hub"&&g.awakening?.checkpoint==="rewards"&&Legacy.owned(g))startEnding("rewards");
else if(screen==="hub"&&g.awakening?.checkpoint==="restoration")startEnding("film");
else if(globalThis.shrinePreview)startShrine(globalThis.shrinePreview==="gallery");
else if(screen==="hub"&&g.awakening?.status==="active"&&g.awakening.checkpoint==="firstLight"&&g.awakening.lightStage&&!sessionStorage.getItem("resolve.new"))startShrine(false,true);
else if(globalThis.elowenStudio)startOpening(true,true);
else if(screen==="create"&&!S.owner&&!S.game)startOpening();
else if(screen==="hub"&&pendingSteps()&&!sessionStorage.getItem("resolve.new"))startSteps("resume");
setInterval(() => {
  if (!document.hidden) paint(performance.now());
}, 100);
setInterval(() => {
  if (!document.hidden && !busy) {
    checkDate();
    if(screen==="board")activeGoals?.tick(g);
    music(screen, g);
  }
}, 10000);
setInterval(()=>{
  if(!question&&["dungeons","prepare","defeat"].includes(screen)){
    for(const el of app.querySelectorAll("[data-rest]")){
      const seconds=Provisions.remaining(g,+el.dataset.rest);
      if(!seconds){render(true);break}
      el.textContent=Math.floor(seconds/60)+"m "+String(seconds%60).padStart(2,"0")+"s";
    }
  }
  const label=$("#questSync");
  if(label&&label.textContent!=="Save · "+S.status)label.textContent="Save · "+S.status;
  guideTick();
},1000);
if(sessionStorage.getItem('resolve.new')){sessionStorage.removeItem('resolve.new');go('account')}
if ("serviceWorker" in navigator)
  navigator.serviceWorker.register("./sw.js").catch(() => {});
