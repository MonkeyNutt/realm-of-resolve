# Weapon Overhaul · final review

The local guest preview runs with `node preview.mjs 48272`. Open [Weapon Overhaul](http://127.0.0.1:48272/realm-of-resolve/weapon-review.html?final) or [Riverside Valley](http://127.0.0.1:48272/realm-of-resolve/?arsenal=final). This loopback preview disables the hosted endpoint and service worker. Combat, boss and milestone demonstrations have separate local saves. The final guest has 175 weapons in the bag, Frostveil in hand, an off-hand guard and all classes available. Production rewards never use the demo grants.

## Source and asset map

| Designs | Availability | Implementation |
|---|---|---|
| 140 standard | Dungeon by catalog world, eligible chest outcomes, rotating stock and selected forge recipes | weapon-catalog.mjs, weapon-loot.mjs, workshop.mjs, daily-chest.mjs, rules.js, weekly.mjs |
| 24 relics | Four per boss in the 5% band. Ownership settles on successful transfer | dungeon.js, expedition.mjs, relic-ui.mjs, depths.mjs |
| 12 seasonal | Three per season. Shop, Blacksmith or 2% boss band | weapon-loot.mjs, atelier.mjs |
| 20 Divine | Recorded Sanctuary totals. Dawnkeeper at 500 activities, 19 choices and a completion title and aura | divine-weapons.mjs, workshop.mjs, app.js |
| 12 Legacy | Original class at restoration, appearance only | heirlooms.mjs |
| 1 practice blade | The Awakening | shrine.mjs |

See [the reward tables](weapon-phase3.md) for prices and weighting. Stable weapon IDs live in the catalog. For new slots keep saved instance fields distinct from catalog metadata. Route item thumbnails through items.mjs and weapon-bag.mjs. Keep character rendering separate.

Artwork is drawn at runtime. The first 20 recipes are in weapon-samples.mjs. Additional drawings use weapon-forge-art.mjs, relic-art.mjs, eternal-art.mjs and heirlooms.mjs. Reload the gallery to regenerate 32 and 64 pixel canvases. Keep recipe ordering stable and run arsenal-test.mjs after catalog edits. weapon-effects.mjs, weapon-stage.mjs and combat.mjs share the preview and battle visuals. sw.js lists runtime dependencies.

## Integration and publication boundary

- save.js makes a pre-weapons backup and uses a revision-checked transaction for Divine weapon claims. Signed-in players need connectivity for those claims. Local guests can claim offline. quest-sync.mjs guards against losing committed choices. Existing weapon instances are upgraded in arsenal.mjs.
- weapon-review.sql is a proposed Supabase migration only. Generate it with `node weapon-profile-build.mjs` after changing catalog names or keys. It adds a trigger on hero saves, with no backfill. It preserves other profile fields and limits the main hand to catalog identifiers, canonical names, slot and applicable tier. Accepted friends can already see equipped gear independently of adventure statistics. A shown Legacy appearance replaces the underlying weapon in the projection. Unknown designs are omitted. Old saves without IDs can match catalog names.
- The isolated test loader supabase-local.mjs applies the SQL twice to a new in-memory database. weapon-sync-test.mjs checks concurrent claims and Friends. supabase-browser-test.mjs exercises interrupted persistence and device changes. chapter-offline-test.mjs uses a separate origin to install the real worker, remove an obsolete cache and reload without asset access. weapon-final-test.mjs checks the combined guest and mobile inventory.
- Before any approved release, compare the hosted database and gateway with the tested replica, including trigger ordering and reset handling. Include quest-sync.mjs with the trusted gateway if it is bundled separately. The SQL and gateway have not been deployed. No live credentials or production player data are used in these tests.
