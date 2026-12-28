const reset = "resolve.reset.quest-overhaul-1";
if (!localStorage.getItem(reset)) {
  localStorage.removeItem("resolve.cloud.v1");
  localStorage.removeItem("owner");
  for (const key of Object.keys(localStorage)) {
    if (key.startsWith("realm.") && key !== "realm.awakening.access")
      localStorage.removeItem(key);
  }
  localStorage.setItem(reset, "done");
}
if (!sessionStorage.getItem(reset)) {
  sessionStorage.removeItem("resolve.new");
  sessionStorage.setItem(reset, "done");
}
