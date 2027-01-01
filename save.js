import {migrateArmor} from "./armor.mjs";
import {track,migrateWeapons} from "./arsenal.mjs";
import {acknowledged,missingRecords} from "./quest-sync.mjs";
import {now,resumeClock} from "./sanctuary/time.mjs";
import {changes} from "./guardian-outbox.mjs";
import {remote,copySyncKey,guardianSync} from "./remote.js";export {copySyncKey,guardianSync};
import { upgrade, showcase } from "./sanctuary/model.mjs";
import {owned} from "./heirlooms.mjs";
function prepare(key,record){
  if(!record?.game)return record;
  if(key.startsWith("realm.")&&record.game.name&&!localStorage.getItem(key+".pre-guardians")){
    try{localStorage.setItem(key+".pre-guardians",JSON.stringify(record))}
    catch{throw Error("Free storage before opening this save. The original is unchanged.")}
  }
  const game=upgrade(record.game);
  if(!game.weaponVersion&&game.name&&!localStorage.getItem(key+".pre-weapons")){
    localStorage.setItem(key+".pre-weapons",JSON.stringify(record));
  }
  if(!game.armor&&game.name&&!localStorage.getItem(key+".pre-armor"))localStorage.setItem(key+".pre-armor",JSON.stringify(record));
  migrateArmor(game);
  migrateWeapons(game);
  track(game);
  if(!game.chapter&&!localStorage.getItem(key+".pre-chapter"))
    localStorage.setItem(key+".pre-chapter",JSON.stringify(record));
  if(game.home&&!game.guildLife&&!localStorage.getItem(key+".pre-guild"))
    localStorage.setItem(key+".pre-guild",JSON.stringify(record));
  if(!game.home && game.workshop && !localStorage.getItem(key+".pre-estate"))
    localStorage.setItem(key+".pre-estate",JSON.stringify(record));
  if(!game.workshop && !localStorage.getItem(key+".pre-ever-eve"))
    localStorage.setItem(key+".pre-ever-eve",JSON.stringify(record));
  if(record.game.version!==3){
    const backup=key+".pre-sanctuary."+String(record.rev??0)+"."+String(record.stamp??"import");
    if(!localStorage.getItem(backup))localStorage.setItem(backup,JSON.stringify(record));
  }
  if(game.day && game.name && !game.awakening)
    game.awakening={version:1,status:"bypassed"};
  game.companion=showcase(game);
  return {...record,game};
}
export const owner = localStorage.getItem("owner") || "";
const slot = "realm." + (owner || "guest");
export const read = () => JSON.parse(localStorage.getItem(slot) || "null");
const initial = prepare(slot,read());
resumeClock(initial?.game?.sanctuary);
if(initial?.game && read().game.version!==3)localStorage.setItem(slot,JSON.stringify(initial));
export let game = initial?.game ? initial.game : null,
  status = owner ? "Connecting" : "Local guest",
  conflict = null;
let commands=initial?.commands||[];
let rev = initial?.rev || 0,
  dirty = !!initial?.dirty,
  busy = false,
  stamp = initial?.stamp || "",
  serial = 0;
export async function api(action, body = {}) {
  return remote(action,{owner,...body});
}
export function store(g) {
  if ((read()?.stamp||"") !== stamp) {
    location.reload();
    throw Error("Save changed in another tab.");
  }
  migrateArmor(g);
  migrateWeapons(g);
  track(g);
  g.sanctuary.lastSeen=now();
  g.companion=showcase(g);
  if(owner&&(g.chronicle||g.weekly||g.monthly))g.questWrite=crypto.randomUUID();
  const prior=commands;
  if(owner&&guardianSync){
    const previous=read()?.game;
    commands=commands.concat(changes(previous?.divine,g.divine,previous,g));
  }
  try{persist(g,!!owner)}catch(e){commands=prior;throw e}
  game = g;
  serial++;
  dirty = !!owner;
  if (owner) {
    status = "Saving";
    void sync();
  }
}
function persist(snapshot=game,pending=dirty,revision=rev) {
  const next=crypto.randomUUID();
  localStorage.setItem(slot, JSON.stringify({rev:revision,dirty:pending,stamp:next,game:snapshot,...(pending&&commands.length?{commands}:{})}));
  stamp=next;
}
function differentGeneration(current,incoming){
  return !!current && !!incoming &&
    (current.progressGeneration??null)!==(incoming.progressGeneration??null);
}
export function choiceBlocked(local){
  if(!conflict)return true;
  const cloud=conflict.game;
  if(differentGeneration(game,cloud))return local;
  if(local&&cloud?.chest&&(game?.chest||'')<cloud.chest)return true;
  if(local&&missingRecords(cloud,game))return true;
  const keep=local?game:cloud,discard=local?cloud:game;
  return !!discard && owned(discard) && !keep?.awakening?.claim?.id;
}
export function guestHero(){
  if(!owner||game?.name||conflict)throw Error("Only empty accounts can import.");
  const guest=prepare("realm.guest",JSON.parse(localStorage.getItem("realm.guest")))?.game;
  if(!guest?.name)throw Error("No guest hero found.");
  delete guest.progressGeneration;
  if(game?.progressGeneration!=null)guest.progressGeneration=game.progressGeneration;
  return guest;
}
function olderSchema(current,incoming){
  return missingRecords(current,incoming) || differentGeneration(current,incoming) || (current && incoming?.name && owned(current) && !owned(incoming)) ||
    current?.awakening?.version > (incoming?.awakening?.version??0) && incoming?.name && current.awakening.status!=="bypassed" ||
    current?.version===3 && incoming?.version!==3 ||
    current?.chapter?.version && !(incoming?.chapter?.version>=current.chapter.version);
}
export async function sync() {
  if (!owner || busy || conflict) return;
  busy = true;
  let id = serial,
    s = stamp;
  try {
    if (dirty) {
      const pending=read();
      if((pending?.stamp||"")!==stamp)return location.reload();
      const sent=pending.commands||[];
      let data = await api("save", { game:pending.game, rev,...(sent.length?{commands:sent}:{}) });
      if ((read()?.stamp||"") !== stamp) return;
      const current=id===serial?pending.game:read().game;
      if(data.reward&&id===serial){Object.assign(current,data.reward);Object.assign(game,data.reward)}
      const prior=commands;
      commands=commands.slice(sent.length);
      try{persist(current,id!==serial,data.rev)}catch(e){commands=prior;throw e}
      rev=data.rev;
      dirty=id!==serial;
    } else {
      let data = await api("load", { rev });
      if (data.rev !== rev && s === stamp && (read()?.stamp||"") === stamp) {
        if(olderSchema(game,data.game)){
          conflict=data;
          status="Conflict";
          window.dispatchEvent(new Event("conflict"));
          return;
        }
        const next=prepare(slot,data).game;
        persist(next,false,data.rev);
        game=next;
        rev=data.rev;
        location.reload();
        return;
      }
    }
    status = dirty ? "Pending" : "Synced";
  } catch (e) {
    status =
      e.status === 401
        ? "Sign in again"
        : e.status === 409
          ? "Conflict"
          : "Offline · pending";
    if (e.status === 409) {
      try {
        const latest=await api("load");
        if((read()?.stamp||"")!==stamp)return;
        // A response can be lost after a successful revision-checked write.
        // Only acknowledge the exact pending snapshot, never a sibling edit.
        const pending=read()?.game;
        if(acknowledged(pending,latest,rev)){
          commands=[];persist(pending,false,latest.rev);
          rev=latest.rev;dirty=false;status="Synced";
          return;
        }
        conflict = latest;
        window.dispatchEvent(new Event("conflict"));
      } catch {
        status = "Offline · pending";
      }
    }
  } finally {
    busy = false;
  }
  if (dirty && status === "Pending") void sync();
}
// A signed-in claim uses the existing revision-checked save. Do not expose a
// speculative reward or let an older tab overwrite a successful claim.
export function claimWeapon(hero,apply){
  return claimSupply(hero,()=>{
    const next=structuredClone(hero);
    if(!apply(next))return false;
    track(next);
    return next;
  },"claim this weapon");
}
export async function claimSupply(hero,build,action="open your daily chest"){
  const commit=async()=>{
    if(owner&&dirty&&!busy)await sync();
    if(conflict||busy||dirty||hero!==game||stamp!==(read()?.stamp||""))
      throw Error("Finish syncing your save before you "+action+".");
    if(owner&&!navigator.onLine)throw Error("Connect to "+action+".");
    busy=true;
    const before=stamp;
    try{
      if(owner){
        const current=await api("load",{rev});
        if(current.rev!==rev){location.reload();return false}
      }
      if(before!==stamp||before!==(read()?.stamp||""))throw Error("Save changed. Reload to continue.");
      const next=build();
      if(!next)return false;
      next.sanctuary.lastSeen=now();
      next.companion=showcase(next);
      let revision=rev;
      if(owner){
        next.questWrite=crypto.randomUUID();
        const saved=await api("save",{game:next,rev});
        revision=saved.rev;
        if(before!==stamp||before!==read()?.stamp){location.reload();return false}
      }
      persist(next,false,revision);
      rev=revision;serial++;
      Object.assign(hero,next);
      return true;
    }finally{busy=false}
  };
  try{
    return await (navigator.locks?navigator.locks.request("daily:"+slot,commit):commit());
  }catch(err){
    if(owner)void sync();
    throw err;
  }
}
export async function reserveTrial(hero,offer){
  if(!guardianSync||!owner||!navigator.onLine)throw Error("Connect to confirm this trial.");
  if(dirty&&!busy)await sync();
  if(dirty||busy||conflict||hero!==game||stamp!==read()?.stamp)throw Error("Finish syncing before starting a trial.");
  const before=stamp;
  busy=true;
  try{
    const result=await api("guardian_start",{offer,rev});
    if(before!==stamp||read()?.stamp!==before)throw Error("Your save changed. Sync to resume the trial.");
    if(result.game?.divine?.active?.request!==offer.request)throw Error("Reservation unavailable. Sync and retry.");
    const next={...hero,divine:result.game.divine,monthly:result.game.monthly};
    persist(next,false,result.rev);
    Object.assign(hero,next);rev=result.rev;status="Synced";
    return hero.divine.active;
  }finally{busy=false}
}
export async function switchUser(action, user, password) {
  let data = await api(action, { user, password }),
    k = "realm." + data.owner;
  let old = JSON.parse(localStorage.getItem(k) || "null");
  if (!old?.dirty && !olderSchema(old?.game,data.game))
    localStorage.setItem(
      k,
      JSON.stringify({ ...prepare(k,data), stamp: crypto.randomUUID(), dirty: false }),
    );
  localStorage.setItem("owner", data.owner);
  location.reload();
}
export function resolve(local) {
  if(choiceBlocked(local))return;
  if((read()?.stamp||"")!==stamp)return location.reload();
  let selected=game;
  if(local){
    localStorage.setItem(slot+".cloud-before-conflict."+stamp,JSON.stringify(conflict));
    if(selected.chronicle||selected.weekly||selected.monthly)selected.questWrite=crypto.randomUUID();
  }else{
    localStorage.setItem(slot+".before-conflict."+stamp,JSON.stringify(read()));
    selected = prepare(slot,conflict).game;
  }
  if(!local)commands=[];
  persist(selected,local,conflict.rev);
  game=selected;
  rev=conflict.rev;
  conflict = null;
  dirty = local;
  location.reload();
}
export async function logout() {
  await api("logout");
  localStorage.removeItem("owner");
  location.reload();
}
if (owner) {
  setInterval(sync, 12000);
  window.addEventListener("online", () => {
    void sync();
    setTimeout(sync, 600);
  });
  window.addEventListener("focus", sync);
  void sync();
}
window.addEventListener("storage", (e) => {
  if (e.key === slot || e.key === "owner") location.reload();
});
