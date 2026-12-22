import {now,resumeClock} from "./sanctuary/time.mjs";
import {remote,copySyncKey} from "./remote.js";export {copySyncKey};
import { upgrade, showcase } from "./sanctuary/model.mjs";
function prepare(key,record){
  if(!record?.game)return record;
  const game=upgrade(record.game);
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
let rev = initial?.rev || 0,
  dirty = !!initial?.dirty,
  busy = false,
  stamp = initial?.stamp || "",
  serial = 0;
export async function api(action, body = {}) {
  return remote(action,{owner,...body});
}
export function store(g) {
  if (read()?.stamp && read().stamp !== stamp) {
    location.reload();
    throw Error("Save changed in another tab.");
  }
  g.sanctuary.lastSeen=now();
  g.companion=showcase(g);
  game = g;
  serial++;
  dirty = !!owner;
  persist();
  if (owner) {
    status = "Saving";
    void sync();
  }
}
function persist() {
  stamp = crypto.randomUUID();
  localStorage.setItem(slot, JSON.stringify({ rev, dirty, stamp, game }));
}
function olderSchema(current,incoming){
  return current?.version===3 && incoming?.version!==3 ||
    current?.chapter?.version && !(incoming?.chapter?.version>=current.chapter.version);
}
export async function sync() {
  if (!owner || busy || conflict) return;
  busy = true;
  let id = serial,
    s = stamp;
  try {
    if (dirty) {
      let data = await api("save", { game, rev });
      if (read()?.stamp !== stamp) return;
      rev = data.rev;
      dirty = id !== serial;
      persist();
    } else {
      let data = await api("load", { rev });
      if (data.rev !== rev && s === stamp && read()?.stamp === stamp) {
        if(olderSchema(game,data.game)){
          conflict=data;
          status="Conflict";
          window.dispatchEvent(new Event("conflict"));
          return;
        }
        game = prepare(slot,data).game;
        rev = data.rev;
        persist();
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
        conflict = await api("load");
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
  rev = conflict.rev;
  if (!local) {
    localStorage.setItem(slot+".before-conflict."+stamp,JSON.stringify(read()));
    game = prepare(slot,conflict).game;
  }
  conflict = null;
  dirty = local;
  persist();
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
