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
