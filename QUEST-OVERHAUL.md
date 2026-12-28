# Realm of Resolve · Quest Overhaul review

The quest board has three tabs. Daily draws five eligible activities from the player's scheduled library at 3 AM in the chosen time zone. Any three daily completions maintain the streak. Extra quests can count toward three, but only the five board quests earn a Perfect Day. Weekly and Monthly are optional and do not affect health or streaks.

## Rewards

| Board | Difficulty | Base stat XP | Gold | Energy | Chest |
| --- | --- | ---: | ---: | ---: | --- |
| Daily | Easy | 10 | 2 | 5 | — |
| Daily | Medium | 25 | 3 | 10 | — |
| Daily | Hard | 50 | 4 | 15 | — |
| Daily | Legendary | 150 | 5 | 30 | — |
| Weekly | Minor | 40 | 12 | — | Uncommon |
| Weekly | Standard | 60 | 18 | — | Rare |
| Weekly | Challenging | 80 | 24 | — | Epic |
| Weekly | Heroic | 120 | 36 | — | Legendary |
| Monthly | Minor | 160 | 40 | — | Normal at halfway |
| Monthly | Standard | 240 | 60 | — | Normal at halfway |
| Monthly | Challenging | 320 | 80 | — | Normal at halfway |
| Monthly | Heroic | 480 | 120 | — | Normal at halfway |

- Daily streaks of 3, 7, 14 and 30 days add 5%, 10%, 15% and 20% XP respectively. The third completion adds 10 energy and 5 Luck XP. Perfect Day adds 20 energy and a Normal Chest. Energy caps at 100.
- Weekly resets Monday at 3 AM. All three trials together earn one extra Legendary Chest. Normal rolls 70% Common, 25% Uncommon, 5% Rare. Uncommon and Rare chests have a 25% chance to upgrade one tier. Epic and Legendary give Epic equipment. Legendary favors missing pieces for the rolled dungeon.
- Monthly slots require distinct stats. At 25%, 50% and 75%, gain 10% base XP, a Normal Chest and 10% base gold respectively. Completion pays the table amounts. After 30 elapsed days, remaining completion XP and gold drop 5 percentage points immediately and per overdue day, down to 25%. Late goals remain playable and permanently lose Divine eligibility.
- Early finishes lock until the original deadline. Abandonment imposes a 24-hour cooldown. Replacements cannot repay checkpoints already granted within the slot's reward window.

## Goal setup

Weekly suggestions compare the target to 3 sessions, 120 minutes, 2 hours, 6 miles, 10 km, 100 pages, 30,000 steps or 1 book. Monthly uses four times those thresholds. Below 60% is Minor, through 150% Standard, through 250% Challenging, and higher is Heroic. Milestones, numerical targets and unknown units default to Standard. Players can override difficulty for 24 hours. Editing preserves the original clock.

Use the same activity name and stat for shared progress. Case and spacing are normalized. A blank quantity never supplies distance or time. Logging from a longer goal requires confirming any matching daily target. Only one Chronicle event is counted per submission.

## Saves and future features

The existing private hero JSON carries the additional quest fields. No new tables, grants or SQL migration are required by the repository save contract. Existing saves initialize new fields as needed. Historical progress that was never recorded cannot be reconstructed. Cooldowns and deadlines use elapsed time with the existing server clock sample when available. The application guards against repeated claims and uses the existing revision checks. Conflicting versions require a choice, with the other version backed up in the browser. No automatic balance merge is performed.

The Chronicle has activity totals and completion snapshots. On-time accomplishments remain eligible for future Divine Guardians. The monthly allowance resets on the first and is never spent here. There is no new library location, Guardian battle or Divine equipment distribution.

## Files across the six phases

- Quest rules and history — rules.js, weekly.mjs, monthly.mjs, activity.mjs
- UI and help — app.js, weekly-ui.mjs, style.css, guide-data.mjs, guide.mjs, guild-ui.mjs
- Save protection and offline assets — save.js, quest-sync.mjs, sw.js
- Local fixtures — preview.mjs, demo.mjs, quest-preview.mjs
- Checks — daily-test.mjs, weekly-test.mjs, monthly-test.mjs, activity-test.mjs, quest-sync-test.mjs, awakening-test.mjs, chapter-offline-test.mjs, sanctuary/browser-test.mjs

## Local review

Run `node preview.mjs 48246` and open `http://127.0.0.1:48246/realm-of-resolve/?activity=final`. Finish Strength training for a combined reward summary. Use `?activity=run&device=A` for the simulated two-device flow. These saves stay separate from the live game.

The local quest tests passed, including the combined completion, Guide, simulated sync and offline scenarios. The Sanctuary smoke test needed its outdated HTML injection point updated and passed on rerun. Node tests cover rollovers, DST, edit and checkpoint protections, retry handling, old saves and simulated sync. The Chrome scenarios in awakening-test.mjs use --quest-final, --daily, --weekly, --monthly, --activity and --quest-sync. The offline test uses the real service worker. Live Supabase behavior, real cross-device authentication and long-term save capacity have not been verified. The Chronicle grows with activity history. Monitor payload size before a large rollout.
