# The Awakening · local release candidate

Run `node preview.mjs 48230` and open http://127.0.0.1:48230/realm-of-resolve/?awakening=new in a fresh browser profile. This preview uses isolated local slots and disables the cloud endpoint and service worker. A tap or key starts audio. Options controls reading speed, motion, particles and dialogue sounds. Settings also includes music, effects and dialogue controls.

- Start a hero, try a goal and review a real quest. The training exercise uses simulated progress. The one-time quest stays on the board.
- Try `?light=floor` for movement and training. Open Bag after collecting the blade. Escape pauses. Reloading during the full tutorial offers a checkpoint once training progress is saved.
- Try `?restoration=ending` for the reward, then equip the weapon and title independently. Use `?restoration=gallery` for all class looks and `?guide=book` for advice, practice and archive pages.
- Existing heroes bypass the opening. Use Settings for voluntary lessons. Completed rewards survive chapter replay.

## Storage and recovery

Story audio from Sound uses eleven 24 kHz mono PCM clips, 4,680,484 bytes total. Original stereo WAVs and matching continuation files are outside the deployable directory. The awakening-6 worker caches played clips on demand. Unheard clips may be silent offline. Scene changes stop the old loop and release its decoded track. The core game can proceed when optional audio fails.

No database migration. The client uses the existing revision check, progressGeneration and the character's awakening.first-light.v1 record. Import into an empty account preserves its generation. Resolve one complete revision at a time. Conflicting balances never add. A generation change takes precedence over a claim. A cloud choice backs up the local snapshot before applying the selection. Local backups consume browser storage. Keep the tab open if a save fails and retry after freeing space.

The fixture models the existing server protocol. It does not prove server validation, guarantee protection against edited clients, or reconcile unrelated offline changes from the discarded snapshot. Before release, repeat registration, concurrent completion, stale writes after reset and reconnect against a disposable backend. Do not point tests at live accounts.

## Verification

Use Node 24 and local Chrome. Run `node awakening-test.mjs` and repeat with each of `--shrine`, `--restoration`, `--guide`, `--polish` and `--release`. Optional `--shots` writes images outside the repository. Run `node awakening-sync-test.mjs` and `node chapter-offline-test.mjs` separately. The latter uses the real worker with a disconnected fixture origin.

The paced Chrome run took 173 seconds, reaching creation at 40 seconds, training at 102 seconds and the finale at 122 seconds. This includes a 9 second hero entry pause, 9.5 seconds in the quest editor, an armory reload, optional exploration, rescue and a forced storage failure. Removing those two entry pauses gives about 155 seconds including detours. Automated movement, immediate combat choices and skipping the farewell make this faster than the 3–5 minute target. No forced delays were added. Confirm normal reading time with players.

Desktop Chrome covered narrow 320, 390 and 430 pixel layouts, landscape, tablet and desktop emulation, touch, keyboard, focus return, scene skipping, scaled motion, all eleven audio decodes, missing audio, single-loop playback, interrupted reward retry and a cold, warm and disconnected restart. Regression scripts covered character appearance, quests, chapter, combat, expeditions, housing, guild, town, workshop, valley, guide and Sanctuary. Physical phone keyboards, device safe areas, subjective audio balance, complete touch-only and keyboard-only runs and live Friends behavior still need independent review.

## Release and rollback

Keep this candidate local until separately approved. Record the prior production revision before release. To roll back Phase 6 alone, revert its commit on a review branch and give the worker a fresh cache version. For a full rollback restore the preceding production client with a fresh cache version. Retain story fields, generation checks and claims on every save path. Test old and completed snapshots through a write and reload first. If a previous client strips those fields, disable tutorial entry on the current client instead. Never clear player storage, revert database progress or reissue rewards.
