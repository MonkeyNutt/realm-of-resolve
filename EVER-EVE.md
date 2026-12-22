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
