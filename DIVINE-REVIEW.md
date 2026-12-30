# Divine Guardians | Local review of phases 7–12

Use Node 24. From the project root run `node preview.mjs 48258` and `node guardian-review/server.mjs 48257` in separate sessions. Both bind only to loopback. The preview replaces cloud configuration, disables the service worker and uses separate browser storage.

- [Choose one of 42 trials](http://127.0.0.1:48258/realm-of-resolve/trials.html). Each link opens a guest with real earlier-rank turn journals for that island. Choose an eligible completed Endeavor and confirm. Reopening a link returns to its own guest. Use Resume after a reload or a free rematch after a win.
- [Full collection](http://127.0.0.1:48258/realm-of-resolve/?archive=ascendant). At the Scales open Honors and choose Witness the balance. Use Continue to advance or replay from Honors. Select up to three seals. Auras are separate from the legacy aura and pet effects.
- [Primordial forms](http://127.0.0.1:48257/guardian-review/?primordials#compare). Each row on desktop follows one Guardian through three stages. Choose a name for a study or compare at native scale. Domain sheets are linked in the launcher.
- [Device and friend handoff](http://127.0.0.1:48258/realm-of-resolve/handoff.html). Offer the Endeavor as Alder. Play a turn, wait for it to resolve, pause and leave. Open Alder in a second tab to resume. After winning, feature the Elaris seal and inspect it as Briar. Change sharing as Alder and refresh Briar. These synthetic heroes live only in the local Node process. A restart clears their server state. The per-tab action queue is for interrupted transfers and preserves conflicting branches for diagnosis. Use fresh tabs after restarting.

## Controls and rules

Attack and Brace remain free. Use Skills for equipped abilities, Divine for Resolve abilities, the top-right speed control for 1×, 1.5× or 2× and Pause to leave safely. Attack or strike corresponds to A and Brace to B. Rune and wind cues describe turns, never reaction timers. A dangerous move always announces a defensive response. The first lethal hit stops damage at one HP. Two protected turns lead to the domain finisher. An assisted victory grants full rewards. Later unassisted wins add mastery only.

The 42 encounters use a shared engine. Each domain has its own arena, visual effects, abilities, turn prompts and completion reward. Several mechanics are expressed as contextual commands, stance cues and wards rather than separately targetable arena objects. Entrance illustrations use shared movement and effects with individual introductions. The synthesized domain themes use the existing audio system. The ending uses pixel portraits and guided scenes. The equipment panels show reserved rights only.

## Implementation map

- domains.mjs, life.mjs, might.mjs, patterns.mjs, sentinel*.mjs handle definitions, prediction, combat, recovery, victory and replay.
- domain-art.mjs, might-art.mjs, sanctum-art.mjs, art.js, town.mjs, audio.js and divine/ contain the shared renderer, 56 sprites and 56 separate portraits, domain cues and cosmetics. The source pairs and prompt manifests live under guardian-review/. Use node guardian-review/all-test.mjs --bake --shots to rebuild the new sheets after reviewing source changes. The original approved studies and Might have their own baking scripts.
- monuments.mjs, honors.mjs, app.js, style.css, guide-data.mjs, weekly-ui.mjs and resolve-book.mjs connect the Scales, Honors, Friends display, Guide and dates. save.js and quest-sync.mjs add backup and rollback protection. sw.js caches encounter art on demand.
- guardian-service.mjs executes commands against a trusted hero snapshot. guardian-lab.mjs, preview.mjs, demo.mjs, trials.html and handoff.html are local review tools. Exclude the lab, review source, tests, developer pages, server modules and SQL from public deployment.

## Test evidence and limits

Run node all-guardians-test.mjs, guardian-service-test.mjs, all-layout-test.mjs, primordial-browser-test.mjs, guardian-performance-test.mjs and handoff-browser-test.mjs individually. Browser checks use temporary Chrome profiles. The Primordial test shortens timers and follows real actions through victory. Layout checks rotate 320×568, 390×844, 1100×780 and 844×390 viewports. Physical devices, assistive technologies and active production sign-in are unverified. A 2.1-second headless browser sample recorded 128 animation callbacks, roughly 2.9 MB of reported JavaScript heap and 1.42 MB of art transfers including an asset retry. These are browser measurements. They do not measure sustained phone performance or actual canvas FPS.

## Backend and rollback

No production changes. The repository’s authenticated account path still disables new reward-bearing trials until a trusted online adapter is deployed. The local test service exercises the game engine and canonical command validation. It does not authenticate real accounts. The public display reads only the projected fields. The SQL is a review package, not a replacement public RPC.

The disposable PostgreSQL check uses PGlite 0.3.14, not a Supabase connection. Run `node guardian-postgres-check.mjs ../guardian-database-test/package/dist/index.js` or supply an installed package entry point. It creates a blank database, applies divine-review.sql twice, tests role restrictions, stale writes, replay and private profile projection, and restores a backup inside a transaction before rolling it back. SQLite tests separately exercise two owners and duplicate deliveries.

Before live release, connect an authenticated server adapter to the existing realm action boundary in staging. Resolve the owner from the private sync key, lock the current generation and revision, validate the command with guardian-service.mjs, and call the private commit helper with only server-derived game and projected profile. Integrate the legacy save route so old clients cannot alter previously recorded rewards or inject a ledger. Test resets, account deletion, backup retention, offline queues, two real signed-in test clients, hidden profiles and stale clients on the isolated deployment. Gate activation on those checks and separate publication approval.

Keep a pre-deployment hero backup. Roll back by first disabling new reservations and preserving pending actions and current snapshots. Do not restore an entire older save over a new reward or reset generation. Restore the matching verified revision only in an isolated rehearsal. Retain the private tables for reconciliation. For local review use a separate browser profile for the earlier branch instead of opening an older client over newer saves.
