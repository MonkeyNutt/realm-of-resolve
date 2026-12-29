# Divine Guardians | Phase 1

Run from the repository root with Node 24 and Chrome.

- `node guardian-review/server.mjs` serves http://127.0.0.1:48248/guardian-review/ on loopback. Append #compare for the sheet.
- `node guardian-review/test.mjs` uses the isolated Chrome harness adapted from awakening-test.mjs. Set CHROME to a different executable if needed. Add --shots for local screenshots one directory above the checkout.
- `node guardian-review/test.mjs --bake` rebuilds sprites from the committed artwork using bake.mjs. Reload the gallery after rebuilding. Chrome's resampler may vary between versions.
- art/ contains the original generated 1774 by 887 PNG pairs. The left square holds the full figure, the right a separately composed portrait. See prompts.json for the art direction. Regeneration is stochastic. Preserve the originals for deterministic positioning.
- sprites/ holds native transparent battle figures and 256 px portraits. The bake thresholds alpha, removes pale matte on Kronvek and trims spill on Valthor. When replacing artwork, inspect both sheets and adjust the masks in actors.mjs. Cut coordinates, pivot offsets, particle anchors and the reduced-horror star field use native pixels.
- gallery.mjs, index.html and style.css are review-only. Arrows select figures. Study pairs the portrait with the six-second idle. Battle shows a synthetic hero for framing only. Compare uses a shared clock. Fit adapts to available space. At explicit scales scroll the stage on narrow screens. Reduced motion freezes the pose and hides particles. Mature effects restores the original maw on Nihlyx.
- No schema change, migration, SQL, live settings, account, cache or reset changes. The Pages exclusion in _config.yml covers this directory. Roll back by reverting the Phase 1 commit on the feature branch and stopping the local server. Combat logic, audio, entrances, transformations, progression and the remaining roster await later gates.
