# Ever-Eve development preview

Run `node preview.mjs` from this directory with Node 24. Open http://127.0.0.1:48172/realm-of-resolve/#town or remove the fragment to start at the hub. This loopback-only guest demo initializes a separate save with 250 gold, substitutes an inactive remote configuration and disables service worker installation. Use a dedicated browser profile. Keep preview.mjs and town-test.mjs out of any release build.

Move with arrows, WASD or the virtual stick. Tap ground to walk, tap a sign to approach and enter, or press Space or A on screen beside a destination. Tap the counter sign to use a service. Exit returns to the street and Hub returns to the forest.

## Phase 1 checkpoint

- [x] Town portal, movement, signs, eight interiors, existing service navigation, route placeholders and return to hub.
- [x] Windows Chrome guest smoke test via node town-test.mjs. Checks corner blocking, navigation, keyboard, purchase and reload. Also run node sanctuary/test.mjs and node sanctuary/browser-test.mjs.
- [x] Art sources in village.mjs use deterministic native canvas drawing. Existing art.js and Sanctuary display supply hero and companion layers.
- [ ] Further polish building silhouettes, scenery depth, route barriers, pet following around corners and movement animation. Check real touch devices, offline cache and equipped variants.
- [ ] Blacksmith and Carpenter currently expose existing gear and room actions. Dedicated crafting, construction and the expanded housing system are pending.
- [ ] Phases 2–6, backend tests and release review remain pending. No save schema changes in this checkpoint.

## Phase 2 checkpoint

Run `node preview.mjs 48173` and open http://127.0.0.1:48173/realm-of-resolve/#town for a new local guest with 250 gold, sample extracted materials and rare discovery plans. Only the preview server creates this fixture. No production save or remote account is required.

- Visit Blacksmith > Forge, craft a sabre, open Bag to equip it and save a named look under Wardrobe. Protected looks hold item identifiers. Updating a look captures the current outfit and worn pieces.
- Try the Item Shop's daily offers and tool plan. Seasonal capes appear in the first seven days of a month. Alchemy > Dungeon recipes uses region materials. Blacksmith pays one extra gold for weapons and armor.
- Carpenter > Build offers furniture, a three-day greeting unlock, and timed construction. A restored home gains a workshop. Furniture has fixed display locations until Phase 4.
- At the Guild, accept First Delivery. Extract any Goblin Caves floor and turn in for 35 gold and glow recipes. Enter the dungeon through the hub. Gather beside a node. Retreat discards unbanked materials.
- Equipment is cosmetic, including old gear. Preserve legacy properties but ignore power and set bonuses. Base chest chance 9%, cracked wall cache 15%, regular enemy 3.5%, boss relic 5%. New Divine equipment uses Sanctuary real-life progress counters only. Initial requirements are 500 activities, 180 active days or a 365-day streak for the three separate pieces.
- Asset sources are art.js and village.mjs. The two new modules separate the model (workshop.mjs) and UI (atelier.mjs). Save data is additive at workshop.version 1 and run.cargo/nodes. Existing local records get a pre-ever-eve backup before upgrade.
- Run node workshop-test.mjs, node town-test.mjs and the four Sanctuary test scripts. Chrome tests need Windows Chrome. Local storage tests do not verify production database compatibility. Verify older clients, cross-device timers, balances and real touch devices before release.
- Phases 3–6 pending. This build uses the existing dungeon map and encounters, plus a first contract and one daily NPC greeting. Full Guild boards, relationships and home layout editing arrive in later phases.

## Phase 3 checkpoint

Run `node preview.mjs 48174` and open http://127.0.0.1:48174/realm-of-resolve/phase3.html. This local menu, demo.mjs and the guest server are development fixtures. The main preview simulates 750 activities and supplies all dungeon unlocks, a companion, potions and energy. Each boss link uses a separate guest record and scales sample attributes by region. Reopening a finished boss demo starts another sample. These fixtures do not run in index.html on normal static hosting.

New expeditions use expedition.mjs for the 27 × 23 room layout, fog, movement, combat and progression. Old active saves retain their original layout and combat. Shared code handles entry costs, item extraction and Sanctuary awards. New fights use classless attributes. Roles still select the hero appearance. Use the Guild to train outside a run. Purchases use a skill point before gold. A reset refunds Phase 3 purchases and preserves prior unlocks.

- Use arrows, WASD, joystick or tap. Step onto foes to engage. Sneak prevents automatic adjacent engagements. Red bars mark required encounters. Pack controls cover potion use and egg protection. Pause is free.
- Fight includes a riskier heavy attack, defense and counter. The Skills menu includes the equipped ultimate after the activity threshold. Break the king's shield, target bone pillars and hydra heads, defend hammer falls, counter twin blades and track changing elemental weaknesses.
- Monsters use original procedural pixel poses in monsters.mjs. Roaming and detailed sprites use different drawing passes and shared anatomical families. Patrols advance on player turns. First victories add standards in town and trophy records in the house. Free trophy placement belongs to Phase 4.
- Run node expedition-test.mjs and node expedition-browser-test.mjs plus Phase 2 regressions. The first simulates 3,000 floors and complete expeditions with test attributes. The second checks all 144 rendered sprites for exact duplicates, browser navigation and combat at narrow widths with temporary Chrome profiles.
- Open checks before release include real touchscreen play, balance across actual progression ranges, offline upgrades, sync between devices, and compatibility with production persistence. No production deployment or backend change in this checkpoint.

## Phase 4 checkpoint

Run `node preview.mjs 48175` from this directory and open http://127.0.0.1:48175/realm-of-resolve/phase4.html. Rowan and Iris are simulated accepted friends with decorated estates. Iris starts shared for the demonstration. Pip has a private starter cottage. The local server deliberately lets testers select either identity, so it is strictly for simulated guests on loopback. Local layouts persist per browser, while preview access records and notes live in server memory. Do not deploy the preview server or its guest fixtures.

- Town entry now opens the residence. Select Rooms for unlocked interiors, tap items to inspect and move them, and use House for shopping, appearance, companion selection and construction. Storage supports search, categories and favorites. The old decoration grid remains under House.
- The additive home version 1 derives unlocks from workshop.tier. Original room data is retained. New trophy records track first win date and fastest known turns. The renderer uses native pixel drawing in interior.mjs and village.mjs, with shared hero, monster and companion artwork.
- Tests: node estate-test.mjs and node estate-browser-test.mjs. Local simulations cover placement, access denial after revocation, visitor projections, daily guestbook limits, display protection, room traversal, decoration, sharing and reload. Prior workshop, town, dungeon and Sanctuary regressions passed. No physical phone or real cloud writes tested.
- Planning estimate: 16,400 gold and 107 targeted extractions. At one extraction and 130 net gold per day with material yields of 4/4/1, approximately 127 days, plus construction and region gating. These rates are assumptions to playtest.
- The production feature switch homeVisits remains false. estate-review.sql is a separate migration draft based on the local sync-repair schema. It has not been executed. Before any deployment, review against the actual schema on staging, test grants, access revocation, rate limits, database constraints, offline updates and simultaneous devices with isolated accounts. Sharing transmits a display snapshot, not the owner's raw save. A visitor's access is rechecked every five seconds and on each server operation.
- Phases 5 and 6 and release approval remain pending.

## Phase 5 checkpoint

Run `node preview.mjs 48176` and open http://127.0.0.1:48176/realm-of-resolve/phase5.html. The two local guests have independent local storage slots. The Initiate has the requirements for the first trial. The Hero can enter both member rooms and visit residents at home. Guest progression is simulated, and the preview disables remote access and the service worker.

- Guild records are additive under guildLife version 1. Daily and Monday periods follow the existing save day. Seasonal fairs change in December, March, June and September. The hemisphere changes presentation while the period identifier stays fixed. Collect before expiry. Dungeon credit is awarded on successful extraction.
- The town directory routes to twelve residents. Four time blocks change their locations while essential services stay open. Light overrides affect visuals only. Daily greetings, gifts, activities and fair help build friendship. Individual requests and rank trials persist across dates.
- Run `node guild-test.mjs`, `node guild-browser-test.mjs` and `node town-test.mjs`. Browser tests use disposable Chrome profiles. Production cloud conflict handling, physical devices and offline installation still need release testing. Phase 6 and publishing are pending.

## Phase 6 checkpoint

Run `node preview.mjs 48177` from this directory and open http://127.0.0.1:48177/realm-of-resolve/phase6.html. Keep this loopback demo and its simulated identities off public hosts. Arrival, Builder and Keeper are separate local guests. Keeper's two links share a save. Opening scenes and the finale can be replayed from the Chronicle after completion.

- Implemented Chapter One, optional errands, trophy records, a chart with three closed approaches, seasonal activities and eleven funded town projects. Town works can be funded through People, Journal or Hall of Heroes. Returning players catch up in order based on existing clears. The light setting changes presentation. Festival eligibility follows the game calendar.
- Chapter state version 1 is additive. The first read of an earlier save makes a local pre-chapter backup. Undated achievements appear as previously earned. Subsequent dates are recorded when observed on save. Replays leave rewards and decisions unchanged. A skipped choice omits its optional errand. Prices and supply costs are provisional.
- Story data and checks live in chapter.mjs. Chronicle screens use chronicle.mjs and atlas.mjs. Town and interface integration touches app.js, town.mjs, village.mjs, audio.js and style.css. Storage and caching use save.js and sw.js. Local guest routes use demo.mjs and phase6.html.
- Passed `node chapter-test.mjs`, `node chapter-browser-test.mjs`, `node chapter-offline-test.mjs` and the mocked `node sanctuary/sync-test.mjs`. Browser fixtures exercised 320 and 430 px portrait and 820 px landscape. The service worker test refuses all asset requests after installation and checks the chosen errand on reload. The preview itself disables service workers for rapid iteration.
- Regression checks passed for town navigation, Guild, workshop, estate, expeditions and Sanctuary. Mocked cloud revisions cover schema regressions. Still pending physical phone checks, real concurrent devices, interrupted remote writes and backend staging checks described above. No backend migration or publishing performed. Review before release.
