# Guardian sync and Friends rehearsal

All tests use a new, empty, in-memory PostgreSQL instance. Each run creates Alder and Briar through the game's registration flow and drops the database on shutdown. No user rows, cloud credentials or hosted connections are required. Only use synthetic heroes in the local harness.

## Reproduce

Use a recent Node.js with import.meta.main and Chrome for the browser test. Use PGlite 0.3.14. Set PGLITE_MODULE to the installed ESM entry point (a file URL on Windows) or use the default ../guardian-database-test/package/dist/index.js.

- Run `node supabase-sync-test.mjs` for the database and gateway checks.
- Run `node supabase-browser-test.mjs` for the game in three isolated Chrome contexts.
- Optionally run `node supabase-local.mjs 48259` and open http://127.0.0.1:48259/ in a fresh browser profile. Stop the process to discard server state. Browser storage is separate.

## Results

Both suites passed locally. The database suite checked owner isolation, anonymous write restrictions, duplicate reservations, stale saves, journal replay, a rejected altered payout, separate offline gold, one reward, rematches, appearance and companion presentation, sharing, removal and blocking. The browser suite checked registration, friend search and acceptance, offline play after reservation, sign-in on a second simulated device, resumed turn and unchanged hatch deadline, victory, shared seal and title, privacy after refresh and the original device loading one victory.

## Release boundary

Never run supabase-fixture.sql on a shared project. It supplies empty test tables and copies of the account and profile functions. The harness applies divine-review.sql then guardian-adapter.sql twice to check repeatability.

The local server substitutes its own config and restricts connections to its own origin. Production config is unchanged. A future deployment requires a trusted server hosting guardian-gateway.mjs with a restricted RPC wrapper. Only the server may call realm_verified. Keep service credentials out of game files. Ordinary progression remains client-managed. The server replays Guardian actions and derives awards and profile honors. Reward trials require online reservation before offline turns.

Before enabling config.guardianEndpoint, rehearse migrations, reset and recovery, authentication, permissions and HTTP behavior on an approved isolated hosted deployment. This rehearsal covers copied PostgreSQL functions and local browser contexts only. Obtain separate release approval.
