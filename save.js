import {remote,copySyncKey} from "./remote.js";export {copySyncKey};
import { migrate } from "./rules.js";
export const owner = localStorage.getItem("owner") || "";
const slot = "realm." + (owner || "guest");
export const read = () => JSON.parse(localStorage.getItem(slot) || "null");
const initial = read();
export let game = initial?.game ? migrate(initial.game) : null,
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
        game = data.game;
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
  if (!old?.dirty)
    localStorage.setItem(
      k,
      JSON.stringify({ ...data, stamp: crypto.randomUUID(), dirty: false }),
    );
  localStorage.setItem("owner", data.owner);
  location.reload();
}
export function resolve(local) {
  rev = conflict.rev;
  if (!local) game = conflict.game;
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
