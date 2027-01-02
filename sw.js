const prefix = "resolve-" + self.registration.scope + "::";
const version = prefix + "spike-traps-nunito-1";
const shell = ["./spikes.mjs","./armor-patterns.mjs","./armor-weave.mjs","./armor-loot.mjs","./armor-art.mjs","./armor.mjs","./armor-catalog.mjs","./armor-ui.mjs","./armor.css","./weapon-effects.mjs","./divine-weapons.mjs","./eternal-art.mjs","./relic-art.mjs","./relic-ui.mjs","./weapon-loot.mjs","./weapon-forge-art.mjs","./arsenal.mjs","./weapon-catalog.mjs","./weapon-bag.mjs","./weapon-samples.mjs","./weapon-stage.mjs","./daily-chest.mjs","./dpad.mjs","./items.mjs","./provisions.mjs","./guardian-outbox.mjs","./domains.mjs","./life.mjs","./honors.mjs","./patterns.mjs","./domain-art.mjs","./might.mjs","./might-art.mjs","./sentinel-record.mjs","./sentinel.mjs","./sentinel-ui.mjs","./sentinel-art.mjs","./divine.mjs","./monuments.mjs","./sanctum.mjs","./sanctum-art.mjs","./calling.mjs","./resolve-book.mjs","./archive-art.mjs","./quest-sync.mjs","./activity.mjs","./monthly.mjs","./weekly.mjs","./weekly-ui.mjs","./reset.js","./remote.js","./config.js",
  "./",
  "./index.html",
  "./guide-art.mjs","./guide-data.mjs","./guide.mjs","./echoes.mjs","./guide.css","./restoration.mjs","./restoration.css","./heirlooms.mjs","./guardian.mjs","./shrine.mjs","./shrine-ui.mjs","./shrine.css","./first-steps.mjs","./steps.css","./awakening.mjs","./awakening.css","./elowen.mjs","./first-light.mjs",
  "./app.js","./valley.mjs","./valley-portrait.png","./valley-wide.png","./chapter.mjs","./atlas.mjs","./chronicle.mjs", "./town.mjs","./guild-life.mjs","./guild-ui.mjs","./villagers.mjs","./house.mjs","./interior.mjs","./residence.mjs","./house.css","./expedition.mjs","./depths.mjs","./combat.mjs","./monsters.mjs","./depths.css", "./workshop.mjs", "./atelier.mjs", "./walk.mjs", "./village.mjs",
  "./style.css",
  "./art.js",
  "./audio.js",
  "./dungeon.js",
  "sanctuary/style.css","./sanctuary/model.mjs","./sanctuary/art.mjs","./sanctuary/display.mjs","./sanctuary/time.mjs","./sanctuary/ui.mjs","./sanctuary/lore.mjs",
  "./rules.js",
  "./save.js",
  "./manifest.webmanifest",
  "./icon.png",
  "./small.png",
  "./nunito.woff2",
  "./title.woff2",
];
self.addEventListener("install", (e) =>
  e.waitUntil(caches.open(version).then((c) => c.addAll(shell.map(path => new Request(path, {cache:"reload"})))).then(() => self.skipWaiting())),
);
self.addEventListener("activate", (e) =>
  e.waitUntil(
    caches
      .keys()
      .then(async (names) => {
        const windows = await self.clients.matchAll({type:"window"});
        await Promise.all(
          names
            .filter((n) => n.startsWith(prefix) && n !== version)
            .map((n) => caches.delete(n)),
        );
        await self.clients.claim();
        await Promise.allSettled(windows.map(client => client.navigate(client.url)));
      }),
  ),
);
self.addEventListener("fetch", (e) => {
  let u = new URL(e.request.url);
  // Optional audio never delays installation. Cache only played clips.
  if(e.request.method==="GET"&&((u.href.startsWith(self.registration.scope+"story-")&&u.pathname.endsWith(".wav"))|| (u.href.startsWith(self.registration.scope+"divine/")&&u.pathname.endsWith(".png")))){
    e.respondWith((async()=>{
      const cache=await caches.open(version);
      const hit=await cache.match(e.request);
      if(hit)return hit;
      const result=await fetch(e.request);
      if(result.ok)await cache.put(e.request,result.clone()).catch(()=>{});
      return result;
    })());
    return;
  }
  if (
    u.origin === location.origin &&
    e.request.method === "GET" &&
    shell.some(path => new URL(path, self.registration.scope).pathname === u.pathname)
  )
    e.respondWith(caches.open(version).then(cache => cache.match(u.pathname)).then((r) => r || fetch(e.request)));
});
