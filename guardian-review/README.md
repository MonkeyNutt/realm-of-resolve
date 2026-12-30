# Divine Guardians | Phase 1

For the current full roster and final review see [DIVINE-REVIEW.md](../DIVINE-REVIEW.md). Earlier phase instructions below are historical.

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

## Phase 5 | Valthor, the Gilded Sentinel

Start node preview.mjs 48252 and open http://127.0.0.1:48252/realm-of-resolve/?archive=valthor. The disposable hero walks to the Might monument. Choose Iron Resolve and confirm the Blessing. The second guest at ?archive=sentinel is independent. Reload either to resume at the monument. Only the older blessing and favor fixtures allow simulated fights for unfinished domains. Production and the two Valthor fixtures block reservations for unavailable Guardians.

sentinel.mjs owns the deterministic turn reducer. At confirmation, the local ledger snapshots the appearance, chosen skill rows and mastery, pet, class-adjusted derived attributes, full encounter HP and MP, and request-derived seed. It never spends normal health, potions, energy or equipment. Each button commits its whole turn before effects. Pause and reload resume from that boundary, including any mandatory intervention. Victory updates the existing hero's Adventurer XP, gold, sealed accomplishment, titles, victory and future entitlement together. An interrupted ceremony can be viewed again without settling twice. Version 1 battle data lives inside divine.active and then divine.victories. divine.pending identifies an unacknowledged ceremony. No backend or schema deployment.

Tuning lives in options and resolveTurn. Valthor has 19 times mean physical and magical power in HP. The six-turn pattern alternates thrusts, charges and spear rain. Every third turn is dangerous. Brace costs nothing, restores 5 MP and blocks 80 percent. A hit earns 12 Resolve, taking damage earns 7, effective defense adds 13 or 31 against spear rain. Resolve caps at 100. Celestial Guard, Radiant Strike, Renewal, Purification, Counter and Titan cost 10, 30, 35, 10, 40 and 100 respectively. They unlock on turns one through six. A turn 18 decree ends indefinite stalling. Fatal damage triggers the three-turn finish. The seal, 10 XP, 5 gold, Divine Initiate and sealed entitlement are identical for both outcomes. Unshaken records independent mastery.

sentinel-art.mjs paints the arena, articulated cape and shield, player, companion and effects. The portrait is copied from the approved Phase 1 bake. sentinel-ui.mjs controls presentation, pause, skip and 1x/1.5x/2x timing. audio.js synthesizes the Might score and cues with existing preferences. App, book, monument, town and offline shell integrations stay on the feature branch.

Run node sentinel-test.mjs, node sentinel-browser-test.mjs --shots and node sentinel-browser-test.mjs --smart --shots. Screenshots are optional. Use temporary Chrome profiles. Local testing only. Rematches and cross-device recovery are later work. For rollback revert the Phase 5 commit on the feature branch and retain separate copies of any preview saves. No SQL or live reset.

## Phase 6 | Valthor rematches, mastery and recovery

Run node preview.mjs 48253 in the checkout. Each of the following loopback preview URLs uses a separate, persistent guest save. Use a new browser profile to repeat a scenario from scratch.

- http://127.0.0.1:48253/realm-of-resolve/?archive=intervention starts with the original Blessing reserved in a prior month. Resume encounter and use Brace against Final decree. Reload during the animation and choose Recover saved turn to see the same intervention. Play three empowered actions to finish. Reopen an interrupted reward with View victory.
- http://127.0.0.1:48253/realm-of-resolve/?archive=rematch starts with the seal already earned. Use Free rematch to pursue Unshaken. Introduction and Victory replay are read-only. The optional introduction checkbox applies to a new rematch.
- http://127.0.0.1:48253/realm-of-resolve/?archive=valthor starts at confirmation for a fresh first trial.

demo.mjs creates both scenario histories with the real ledger and combat reducer. No host clock changes or special lethal button. The game never consumes a second opportunity for recovery. sentinel-record.mjs adds a version 1 journal (base state, original request ID and ordered actions) inside an encounter and persists it with each resolved turn. An existing Phase 5 save starts its journal at the first intact checkpoint it advances from. Rebuild uses the same battle rules and seed. Missing or incompatible evidence is not a reason to charge again, grant mastery or reroll. Keep the version 1 resolver available for these journals on future balance changes.

divine.practice is separate from divine.active. A rematch result persists until acknowledged. Only the first unassisted victory adds masteryDate and Unshaken. Later victories preserve the original date, debit, XP, gold, entitlement and seal. A first mastery on rematch also stores masteryRequest. The original battle remains available for its cinematic. quest-sync.mjs guards against losing earned mastery or an active turn in an older snapshot. Browser checks use temporary local profiles. No live or cross-device service is exercised, and cloud settlement remains gated.

Run node rematch-test.mjs and node rematch-browser-test.mjs --shots. Also run sentinel-test.mjs, divine-test.mjs, quest-sync-test.mjs, monthly-test.mjs, archive-test.mjs and combat-test.mjs with Node. The service worker includes the new journal module. No SQL migration or account reset. For rollback retain the Phase 6 guest snapshot separately and revert the feature commit before opening an older preview. Older clients do not know how to resume practice.
## Phase 7 / Might review

Run node preview.mjs 48254 and node guardian-review/server.mjs 48255 separately.
Use /realm-of-resolve/?archive=ghoruun on the first server. Substitute valthor,
seraphyne, mordrakk, solkaris or azhurak. Each guest has separate browser storage
and prior seals earned by simulating earlier months locally. Select the eligible
Strength accomplishment, confirm, then use Attack, Brace, Skills or Divine.
Rematches are free. The sixth seal awakens the forge and unlocks the aura at
the Might monument. The account service remains disabled for these previews.

Use /guardian-review/?might#compare and /guardian-review/?forms#compare on
the second server. The latter includes two review-only transformations.
All three playable stages use the armored figure pending art approval.
Source art and prompts are under guardian-review. Rebuild with
node guardian-review/might-test.mjs --bake --shots. Only base sprites and
portraits are copied to divine. Check with node might-test.mjs and
node might-browser-test.mjs --shots. Chrome tests use new temporary profiles.
No schema migration. Keep preview saves separate from earlier versions.
