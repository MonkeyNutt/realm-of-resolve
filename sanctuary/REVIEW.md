# Companion Sanctuary review build

The local branch is companion-overhaul. Production baseline is f3f03bc. Do not merge or deploy until review approval.

## Try it safely

Open ../Sanctuary-Preview.html relative to the project root in Chrome or Edge. The preview runs entirely in memory, uses an offline replacement for the account API and has no production credentials. Reload to start over. It contains a demonstration hero with 85 variants, all five slots, four ready eggs, a nearly ready Rare, a stocked Vault, and spendable demo currency. Hatch the five missing variants to reveal all 90. Use the Hall to inspect, tap, favorite and equip. The preview is separate from the normal player starting state.

The atlas is ../Companion-Atlas.png. Each row runs from Common through Divine. The source is sanctuary/art.mjs. Paths use pairs of digits for coordinates and are rasterized directly at both 48 and 96 pixels. The renderer combines hand-authored silhouettes, tier-specific details and timed layers. There are no external sprite downloads. The original review-offline.html and review.png are the earlier 15-design checkpoint only.

## Build and verify

Run from the repository root with Node 24.

- node sanctuary/build-demo.mjs regenerates the standalone review file.
- node sanctuary/build-demo.mjs --suite produces a disposable four-width test page. Its title reports the outcomes after the browser loads.
- node sanctuary/sheet.mjs generates the atlas HTML. Capture the whole page at 1020 × 1420 with a pixel ratio of 1.
- node sanctuary/test.mjs checks migration, rolls, timers, loot and all 180 native frames.
- node sanctuary/progress-test.mjs checks achievements, all hatches, duplication, held milestones and reloads.
- node sanctuary/sync-test.mjs checks client sync with simulated responses only.
- node sanctuary/browser-test.mjs exercises the actual modules in a fresh Chrome profile on Windows at a local HTTP origin.

## Decisions incorporated

Only floor 5 currently has a boss. Other floor rates remain dormant. Normal enemies and treasure never award eggs. One hidden wall roll per floor is independent of treasure. The first egg is protected automatically and protection can be switched before leaving. Real-life Divine rewards are the sole additional source.

Three daily completions sustain the streak. One gives active-day credit. A perfect day requires all current scheduled quests. Counters begin with new completions and collection milestones use actual hatches. The priority reduction limit is shared across slots. Named species are protected until the random pool runs out. Overlapping milestones substitute an undiscovered species. After all species are owned or reserved, milestone keys are held for future cosmetics. Launch stock is 12 backgrounds and 10 effects, with separate milestone cosmetics.

## Migration and rollback

Existing players lose the seven legacy pets, old eggs, crown and old dust. Owned dungeon species import as Common. Save data migrates to v3 on load. Existing pre-update records are backed up in the same browser under realm.<owner-or-guest>.pre-sanctuary.<revision>.<stamp>. These contain private activity data. Keep them private. If storage is full, preserve the original and free space outside the game's storage before trying again.

Before production deployment verify the external service accepts and returns v3, rejects stale writers and includes only the public companion projection on accepted-friend profiles. No backend sources are in this repository. The companion object contains variant, background and effect only. A server Date header is used when exposed. Offline time is best effort and device clock changes cannot be fully prevented.

Rollback requires both code and data. Preserve the current v3 record separately first. Close all game tabs. In an isolated offline profile running f3f03bc, restore a copy of the matching pre-sanctuary record as realm.<owner-or-guest> and verify the hero, original pet IDs, inventory and progress. Do not overwrite a newer remote revision. Coordinate cloud rollback with the backend owner before reconnecting clients. Redeploy the baseline files with a fresh cache version only with explicit approval. Do not clear site storage.
