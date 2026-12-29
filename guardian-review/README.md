# Divine Guardians | Phase 1

Run from the repository root with Node 24 and Chrome.

- `node guardian-review/server.mjs` serves http://127.0.0.1:48248/guardian-review/ on loopback. Append #compare for the sheet.
- `node guardian-review/test.mjs` uses the isolated Chrome harness adapted from awakening-test.mjs. Set CHROME to a different executable if needed. Add --shots for local screenshots one directory above the checkout.
- `node guardian-review/test.mjs --bake` rebuilds sprites from the committed artwork using bake.mjs. Reload the gallery after rebuilding. Chrome's resampler may vary between versions.
- art/ contains the original generated 1774 by 887 PNG pairs. The left square holds the full figure, the right a separately composed portrait. See prompts.json for the art direction. Regeneration is stochastic. Preserve the originals for deterministic positioning.
- sprites/ holds native transparent battle figures and 256 px portraits. The bake thresholds alpha, removes pale matte on Kronvek and trims spill on Valthor. When replacing artwork, inspect both sheets and adjust the masks in actors.mjs. Cut coordinates, pivot offsets, particle anchors and the reduced-horror star field use native pixels.
- gallery.mjs, index.html and style.css are review-only. Arrows select figures. Study pairs the portrait with the six-second idle. Battle shows a synthetic hero for framing only. Compare uses a shared clock. Fit adapts to available space. At explicit scales scroll the stage on narrow screens. Reduced motion freezes the pose and hides particles. Mature effects restores the original maw on Nihlyx.
- No schema change, migration, SQL, live settings, account, cache or reset changes. The Pages exclusion in _config.yml covers this directory. Roll back by reverting the Phase 1 commit on the feature branch and stopping the local server. Combat logic, audio, entrances, transformations, progression and the remaining roster await later gates.

## Phase 2 | The Divine Calling

Run `node preview.mjs 48249` and visit http://127.0.0.1:48249/realm-of-resolve/?archive=calling for an isolated veteran with a verified completion. The demo resumes on refresh. Use another browser profile for a fresh viewing. To play through a new completion use ?monthly=1, log eight more sessions for Iron Resolve and dismiss the receipt. These scenarios use different preview saves. ?archive=late contains a late result.

The hub waits for an eligible history snapshot and a quiet screen. The board also checks after receipt dismissal. calling.mjs owns the visual sequence and dialogue, audio.js the fade and bell, town.mjs the opening, collision and return point. No battle can start yet, so the doorway stays at its base brightness. The preview ends at the threshold.

The additive game.divineCalling object (version 1) stores stage and line. Absent means unseen. The invitation is acknowledged on dismissal. The legend resumes at its saved line on a library visit. An interrupted opening restarts the glass animation. Open persists for future visits. No history rewrite, reward, Blessing, Favor or entitlement changes. The existing game save version and reset marker are unchanged. No SQL or data migration. Roll back by reverting the Phase 2 feature commit. Older code ignores the optional field.

Run node calling-test.mjs with local Chrome plus node archive-test.mjs, node town-test.mjs, node monthly-test.mjs and node quest-sync-test.mjs. The service worker includes calling.mjs but excludes test fixtures. No live synchronization or production rollout is part of this review.

## Phase 3 | First crossing and Divine Sanctum

Run node preview.mjs 48250 from the checkout, then open http://127.0.0.1:48250/realm-of-resolve/?archive=sanctum to start in The Chronicle with a companion and the doorway unlocked. Choose Divine Sanctum. Move with arrows, WASD, the joystick, or taps. Space or A interacts. Map routes to the selected destination. Chronicle is the southern return. Replay is available through Map and Vaelis.

The 54-second sequence in sanctum.mjs uses captions, the game's hero renderer and three approved transparent figures copied byte-for-byte from guardian-review/sprites to divine/ for silhouette scenes. Regenerate with the Phase 1 process and copy the corresponding files if artwork changes. sanctum-art.mjs draws the island layer, marble, monuments, bridges and moving figures directly on canvas. audio.js supplies original synthesized ambience using existing volume controls. The town renderer owns the movement loop and the service worker includes the new dependencies.

The optional sanctumVisit version 1 field tracks discovered and crossed separately from divineCalling. If interrupted before first arrival, revisit the doorway to restart the film. Skip counts as arrival. Subsequent entries last 1.5 seconds. Replay preserves the hero's position and writes no reward or crossing state. No schema migration, SQL, account changes or reset. Revert this feature commit for rollback. Phase 4 owns monument transactions, currency and progression.

Run node sanctum-test.mjs --full for the complete replay, node sanctum-test.mjs --controls for arrow and touch input, and node calling-test.mjs and node town-test.mjs for regressions. Add --shots for screenshots. Chrome uses a temporary local profile and the preview server. The server does not contact production.

## Phase 4 | Blessings, Favor and reservations

Run node preview.mjs 48251. The disposable heroes at http://127.0.0.1:48251/realm-of-resolve/?archive=blessing and ?archive=favor have two accomplishments for each domain. The second has already used a Blessing. Select Divine Sanctum in the library and use Map to visit Scales or an island. Choose a record, confirm, resume and choose Test only - simulate victory. The simulation exists only in the loopback server response. It advances a test seal without granting game rewards. A separate browser profile gives fresh examples.

divine.mjs owns the version 1 divine record. Its zone is pinned at first grant or debit. Its revision, grants, debits, active reservation and victory list persist alongside monthly history. Milestone IDs use permanent category and ordinal keys. Keep the existing levels in order when extending. A debit pins a stable request ID, accomplishment, generation, objective, rank, source and original period. Archived completion eligibility stays intact. Legacy records without IDs need valid acceptance and deadline evidence. The monthly board reads the same summary. quest-sync.mjs flags missing ledger history. No reset, migration SQL or remote changes.

monuments.mjs displays the record and commits guest changes using the existing stamped single-save write. The trial silhouettes include the seven approved figures from the Phase 1 bake and procedural locked outlines until their full art phases. The additional four approved PNGs were copied from guardian-review/sprites. No battle, real seal settlement, rematch, entitlement or victory payout is implemented in this phase.

Run node divine-test.mjs and node blessing-test.mjs --shots. The first simulates a canonical owner and two clients in memory. It does not establish server security. Before any cloud release implement an authenticated transactional authority with owner, generation, server period, expected revision and request identity checks, a unique receipt for each period and cost, a unique debit per accomplishment and one open encounter. Reject legacy uploads that discard the ledger. Recover ambiguous results by request ID before retry. Cloud starts remain blocked pending that work. Local storage and the existing clock cannot resist deliberate manipulation or guarantee cross-device transactions. No live backend tested. For branch rollback revert the Phase 4 commit and keep local fixture saves isolated. Do not downgrade a real ledger to a client that can overwrite it.
