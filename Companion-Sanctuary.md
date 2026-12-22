# Realm of Resolve — Companion Sanctuary overhaul

## Codex implementation prompt

Implement this specification in MonkeyNutt/realm-of-resolve. Use the repository as the source of truth for the existing game. Work in phases on a dedicated companion-overhaul branch. Keep production unchanged until I explicitly approve the completed preview. Stop for my art review after the first 15 designs and before producing the other 75. Ask only about unresolved decisions that affect the next phase. Report progress, tests and outstanding risks at each checkpoint. Preserve the game's pixel-art style, offline play, guest saves, cloud sync and mobile usability. All companions remain cosmetic. No purchases with real money.

## 1. Workflow and scope

- Start in C:/Users/Chase/Desktop/irl_rpg/realm-of-resolve/live. Ignore the old standalone IRL_RPG builds. Check status, repository instructions, origin and current production revision. Fetch main, preserve local edits, branch from current main or resume the existing feature branch. Record the rollback revision. Push feature work only to that branch after verifying Pages won't deploy it. No force pushes.
- Inspect index.html, app.js, rules.js, dungeon.js, art.js, style.css, audio.js, save.js, remote.js, config.js, sw.js and the manifest. Trace every acquisition, render, title, equipment, profile and save path. Serve the native browser modules over HTTP. Use isolated test profiles and fake sync data. Never test destructive migration on live saves.
- Inspect ../Reference Images including PETS.gif, Pets.jfif and Pets2.jfif, plus existing companion art. If unavailable use repository art and describe missing references. Create original artwork. Use existing generation tools if present, otherwise supply reproducible editable sources and a generation guide.
- Phase order: audit and tests, data and migration, rewards and incubation, art approval gate, remaining assets and animations, Sanctuary and hatching, achievements and cosmetics, Friends, QA and private preview. Keep commits reviewable. No production deployment during development.

## 2. Collection and migration

18 species × five tiers = 90 individually collectible variants. Retain the six dungeon order below. Use stable species and tier keys, unique egg IDs and versioned configuration. Keep all probabilities, durations, costs, limits, reward tables and thresholds centralized. Use integer units for time and probability. No direct companion grants outside migration and hatching. No egg crafting, combining, rarity upgrades, rerolls or direct pet purchases. Defer bonding and wearables.

Back up each pre-update save locally before migration. Provide a tested restore path. Support legacy v1 and v2 through a new version, including reloads, sync imports, conflicts and suspended runs. Validate before replacing a save. Migration must be atomic and idempotent.

- Remove IDs 0–6 without compensation, including the streak phoenix award path. Map owned IDs 7–24 in roster order to Common only, deduplicating. Preserve equipped species as Common if still owned, otherwise unequip. Mark imported ownership separately, with no invented discovery date or hatch count.
- Remove every old generic egg, reset companion dust to zero and remove crown ownership, toggle, rendering, purchase and refunds. Strip old pending pet and egg rewards from active runs while retaining unrelated loot, map and progress. Ensure stale clients cannot restore removed items or wipe new saves.
- Start all new achievement counters at zero, including active days, new streaks, quest counts, Legendary counts and perfect days. No retroactive awards. Preserve existing non-companion streaks, awards, quest history, currencies, equipment, progression, identity, settings, Friends and sync metadata. Count imported species as owned in the collection. See defaults below for milestone tracking.
- Remove old drop, hatch, reward, label and shop paths. Audit unrelated rewards for accidental egg sources. Update help text and versioned offline caches. Handle older Friends profiles safely.

## 3. Egg discovery and rewards

Only dungeon bosses, hidden walls and Divine achievements award eggs. Regular enemies give neither pets nor eggs. No luck-stat modifiers. Keep unrelated loot probabilities intact.

| Floor | 1 | 2 | 3 | 4 | 5 |
|---|---:|---:|---:|---:|---:|
| Boss base chance | 2% | 3% | 4% | 5% | 10% |

Confirmed during implementation: keep bosses on floor 5 only. Reserve floor 1–4 chances for future use. Only bosses and hidden walls may award dungeon eggs. Real-life Divine milestones are the sole exception.

Persistent player-wide boss pity uses failures BEFORE the roll. Add 0 percentage points at 0–19, 2 at 20–29, 5 at 30–39, 10 at 40–48. At 49 prior misses guarantee the 50th attempt. Persist once per boss across dungeon changes, retreat, death and reload. Reset only on boss egg award. Wall eggs never affect pity.

Roll once per generated floor at 0.5%, at most one egg, independent of wall count. Pick a reachable searchable wall beside walkable ground. Exclude unusable boundaries. Predetermine and save location and reward using stable randomness. Supply faint cracks, glow or occasional particles. Allow manual adjacent wall searches with touch and keyboard, one search per wall per generated floor. Persist searched walls. Avoid spoilers or reroll exploits. Reveal rarity immediately on discovery, never species. Common and Uncommon get simple color-coded notices. Rare and Epic get distinctive blue or purple effects and sound. Divine achievements get a golden celebration.

One protected egg per run. Show which egg is safe. On death or retreat retain only the protected egg. On successful extraction retain all. No double grants. See proposed swap behavior below.

| Tier | Boss and wall share | Timer | Max resource reduction per egg | Duplicate dust |
|---|---:|---:|---:|---:|
| Common | 70.1% | 6h | 3h | 5 |
| Uncommon | 22% | 12h | 6h | 15 |
| Rare | 6.5% | 24h | 12h | 50 |
| Epic | 1.4% | 72h | 36h | 200 |
| Divine | 0% | 168h | none | protected |

Use the same tier distribution everywhere. The Common share includes the 0.1% formerly assigned to Divine. Fix tier and hidden species at acquisition, including Divine eggs. No rerolls on transfer, incubation, skip, reload, batch or reveal. Never expose species in egg UI, accessibility labels, filenames in UI, or notifications. Offline save contents cannot be made fully secret.

### Dungeon weights in percent

| Egg origin | Goblin | Crypt | Swamp | Frozen | Infernal | Dragon |
|---|---:|---:|---:|---:|---:|---:|
| Goblin Caves | 100 | 0 | 0 | 0 | 0 | 0 |
| Forgotten Crypt | 50 | 50 | 0 | 0 | 0 | 0 |
| Poison Swamp | 25 | 25 | 50 | 0 | 0 | 0 |
| Frozen Ruins | 13 | 12 | 25 | 50 | 0 | 0 |
| Infernal Fortress | 6 | 7 | 12 | 25 | 50 | 0 |
| Dragon’s Keep | 2 | 4 | 7 | 12 | 25 | 50 |

Select the dungeon by row, then choose one of its three species uniformly. Never award a species from above the origin, even if the player later progresses. Divine eggs are the sole exception.

## 4. Vault, incubation and hatching

Store unlimited individual eggs. Stack visually by origin and rarity, retaining each record, source, acquisition time, hidden variant and unique ID. Keep Divine egg identities hidden. Track run loot → vault → incubating → ready in slot → claimed. Do not auto-incubate or auto-hatch. Ready eggs occupy slots until manually hatched.

Unlock slots at 0, 100, 500, 1,000 and 2,500 new completed real-life quests. Use absolute timestamps and persisted reductions. Progress offline, reconcile with trusted server time when available, handle backward jumps conservatively without removing legitimately earned progress, avoid double counting on resume or sync, and respect local date boundaries and DST. Document offline limitations. Never require a server for guest play.

One selectable priority slot. Only its actively incubating egg benefits from real-life quest completions. Easy 5 minutes, Medium 15, Hard 30, Legendary 60. Limit to 180 minutes per day. No spillover, banking or bonus to other slots. Divine accepts only this method. Apply each quest event once.

| Reduction | Gold OR | Companion Dust |
|---|---:|---:|
| 15m | 250 | 2 |
| 1h | 900 | 7 |
| 3h | 2,500 | 18 |
| 6h | 4,500 | 32 |

Show exact cost, remaining time and limits. Block overspending, wasted purchases beyond time or cap, negative balances and repeated charges. Spending either currency counts toward the same per-egg cap. No real money.

Show an illustrated pedestal, egg, rarity border, progress, remaining time, completion estimate, development stage, priority, daily allowance, acceleration controls and slot unlock requirements. Show readiness from hub and sanctuary. Progress includes acceleration. Stages at 0%, 25%, 50%, 75%, 100% show intact movement, glowing markings, fine cracks, expanding luminous cracks, then pulsing ready state.

Manual Hatch launches a skippable cinematic with tap-to-crack or automatic playback. Chamber → rocking pedestal egg → light through cracks → shell fragments → silhouette → animated reveal → name, rarity and discovery status → equip if eligible, inspect or continue. Target 3/4/6/8/12 seconds by tier. Escalate from a soft chime through green magic, blue beams, violet storm and celestial golden gateway. Respect mute and reduced motion. Batch only ready eggs, pausing on new discoveries, Epic and Divine. Re-evaluate ownership after every claim. Shorten duplicates with optional skip. Display dust and total times hatched.

Commit each hatch exactly once, separately from animation. Persist pending reveals for interruption recovery. Double taps, skips, reloads and sync retries must never lose an egg or double its reward. Increment variant hatch count on every hatch. Automatically convert exact duplicates to dust. Other rarities are separate discoveries.

## 5. Divine progression

Only real-life achievements can create Divine eggs. Require at least 100 distinct active days with one or more real-life quests completed after migration. Missed days do not erase active days. Hold earlier earned milestones until eligible. Track these independently of the old game counters. Unlock Divine species from any dungeon. Allow viewing immediately after hatching. Require the associated dungeon to be unlocked for equipping, enforced in UI and game logic.

| Achievement | New progress required | Divine egg |
|---|---|---|
| Unwavering Resolve | 100-day streak | Random |
| Iron Discipline | 180-day streak | Random |
| Eternal Resolve | 365-day streak | Cavefang Direwolf |
| Beyond Mortal Limits | 730-day streak | Elder Star Dragon |
| A Thousand Victories | 1,000 quests | Random |
| Relentless Pursuit | 2,500 quests | Random |
| Living Legend | 5,000 quests | Cryptbound Pegasus |
| Mythic Resolve | 10,000 quests | Infernal War Drake |
| Legendary Discipline | 250 Legendary quests | Random |
| Ascendant | 500 Legendary quests | Glacierhorn Yeti |
| Perfect Season | 100 perfect days | Random |
| Master of Consistency | 365 perfect days | Stormscale Drake |

Repeat random rewards every 2,500 quests beyond 10,000, every 365 consecutive days beyond 730 and every 500 Legendary quests beyond 500. First repeats at 12,500, 1,095 and 1,000 respectively. Give each milestone and repeat a durable unique claim key. Never re-award the same streak threshold after a reset.

Exclude all owned and already reserved Divine variants, including unhatched eggs. Protect outstanding named rewards. Do not silently reroll predetermined eggs. Once all 18 are collected stop issuing Divine eggs, grant Keeper of the Celestials once and substitute configurable alternative rewards. Avoid inventing a dust payout. See open decisions.

### Collection milestones

| Requirement | Reward |
|---|---|
| First companion | Companion Keeper title |
| 5 variants | Forest Sanctuary background |
| 10 variants | Wandering Fireflies effect |
| 18 distinct species | Beastmaster title |
| 25 variants | Enchanted Garden background |
| 45 variants | Arcane Constellations effect |
| 60 variants | Ancient Sanctuary background |
| 75 variants | Master Collector title |
| 18 Divine variants | Keeper of the Celestials title |
| All 90 | Eternal Menagerie title and exclusive animated Sanctuary background |

## 6. Art direction and approval gate

Keep species identities recognizable and redraw every tier. Deliver 90 individually designed variants, each with a detailed 96×96 inspection/hatching sprite and an independently optimized 48×48 gameplay/list sprite. Use crisp transparent pixel art, controlled outlines, fine single-pixel detail, clustered highlights, limited palettes and material-specific shading. Preserve legibility against light and dark scenes. No emoji, placeholders, palette swaps, blurry interpolation, mechanical enlargement or indiscriminate downsampling.

Common is charming and simple. Uncommon adds features and subtle green accents. Rare develops anatomy and luminous blue details. Epic changes the silhouette dramatically and incorporates purple magic. Divine has unique celestial anatomy with shared gold ornamentation. Retain natural colors. Follow existing UI rarity colors and labels. Increase size modestly. Keep player and controls unobscured.

**Approval gate** — Complete all five tiers of Cavefang Direwolf, Mosscap Scavenger and Elder Star Dragon at both resolutions. Show labeled sheets at actual size and nearest-neighbor zoom, representative movement and equipped previews. Wait for my feedback before the other 75. Review final sheets and fix inconsistent quality.

| Dungeon | Species | Common | Uncommon | Rare | Epic | Divine | Tap interaction |
|---|---|---|---|---|---|---|---|
| Goblin Caves | Mosscap Scavenger | Round cave mushroom, stolen button | Moss fringe, brass trinket | Blue luminous gills, layered cap | Violet spore garden, jeweled satchel | Celestial cap, floating golden treasure | Hides beneath cap |
| Goblin Caves | Cinderfang Whelp | Scrappy clay-red hatchling | Orange cheek stripes, ember tail | Cobalt horn tips, plated chest | Obsidian winglets, violet fire | White-gold fire, crystal horns | Sneezes flame |
| Goblin Caves | Cavefang Direwolf | Gray pup with moss patches | Forest fur, chipped blade charm | Broad shoulders, pale blue eyes, silver plates | Spectral mane, obsidian rune armor | Silver spirit fur, gold armor, constellation mane | Lowers head and growls |
| Forgotten Crypt | Tomb Moth | Ivory wings, tiny skull spots | Scalloped mint wing rims | Blue ghost antennae, skull masks | Violet trailing wings, spectral dust | Angelic wings, gold eye patterns | Releases glowing dust |
| Forgotten Crypt | Gravekeeper Spider | Compact charcoal body, bone spot | Dangling brass charms | Blue eyes, bone carapace | Violet silk mantle, articulated blade legs | Ivory shell, floating sacred charms | Descends on silk |
| Forgotten Crypt | Cryptbound Pegasus | Skeletal foal, folded pinions | Bony feathers, spectral forelock | Exposed ribs, blue mane, solemn gaze | Violet soul wings, ghost tack | Radiant bone wings, celestial mane | Rears and spreads wings |
| Poison Swamp | Bog Bubble Slime | Translucent lime dome, reed | Floating bubbles, curling shoot | Blue inner pool, lily crown | Violet suspended orbs, flowering reed | Liquid starlight, miniature stars | Squishes and blows bubbles |
| Poison Swamp | Mireback Toad | Squat olive body, grumpy brow | Acid spots, sturdy toes | Blue throat sac, moss ridges | Violet toxin vents, mushroom armor | Jade skin, sacred golden markings | Flicks tongue |
| Poison Swamp | Venomroot Hydra | Three small intertwined green necks | Serrated poisonous frills | Dark scales, venom fangs, blue eyes | Thorn coils, violet venom crests | Three gold crowns, celestial venom | Heads argue independently |
| Frozen Ruins | Snowpuff Hare | Round white fur, icy ear tips | Mint ear crystals, fluffy tail | Blue frost rosette, sparkling paws | Aurora scarf of fur, violet ice ears | Moonlit coat, orbiting snow crystals | Hops |
| Frozen Ruins | Rimeclaw Lynx | Blue-white kitten, short tail | Icicle ear tufts | Alert angular mask, luminous paws | Violet ice shoulder blades, long ruff | Aurora coat, radiant snow paws | Swipes at snowflake |
| Frozen Ruins | Glacierhorn Yeti | Stocky blue-gray cub | Frosted fists, horn buds | Faceted blue horns, snow mantle | Amethyst ice gauntlets, blizzard mane | Prismatic horns, celestial snow | Pounds chest |
| Infernal Fortress | Coalimp | Charcoal body, huge ears, flame tail | Cracked coal horns, copper grin | Blue flame core, ember claws | Violet plume, batlike wings | White flame tail, tilted halo | Flips mischievously |
| Infernal Fortress | Ashen Hellhound | Lean soot hound, coal muzzle | Ember cracks, armored hide | Blue furnace eyes, sharp dorsal plates | Purple smoke mane, obsidian jaws | Solar fire, golden armor | Snarls and exhales smoke |
| Infernal Fortress | Infernal War Drake | Rust scales, folded wings | Iron horns, glowing belly | Heavy plates, molten seams, blue steel tips | Fortress-like spines, violet lava channels | Radiant volcanic armor, white-hot seams | Breathes fire |
| Dragon’s Keep | Crownling Wyrm | Tiny golden coil, crown crest | Jade brow gem, pearl belly | Sapphire coronet, layered neck fins | Amethyst diadem, ribbon whiskers | Floating ornate crown, pearl scales | Adjusts crown |
| Dragon’s Keep | Stormscale Drake | Sleek teal glider | Lightning horns, bright stripes | Electric blue wing edges, forked tail | Violet storm sails, branching bolts | Golden lightning, translucent storm wings | Summons lightning spark |
| Dragon’s Keep | Elder Star Dragon | Indigo serpent, star freckles | Crescent horns, fine mane | Luminous blue mane, constellation scales | Nebula fins, violet comet tail | Galaxy scales, celestial wings, orbiting stars | Forms a swirling galaxy |

### Movement and effects

All tiers breathe and blink or use anatomical equivalents. Uncommon adds characteristic appendage movement. Rare adds glow and a unique idle action. Epic adds particles and showcase animation. Divine adds celestial aura and a signature action. Each species has its tap interaction at every tier. Animate individual features. Use full animation on inspection and simpler movement in play. Give all 36 Epic and Divine variants distinct equipped effects such as spores, frost trails, solar embers or constellation paths. Provide independent particle controls. Keep reduced-motion and audio settings effective. Cache frames, animate only visible items and test performance on phones.

Egg families use mossy stone and gold, spectral bone, bubbling venom, frosted crystal, volcanic fissures, scaled runes, and celestial gold and ivory for Divine. Show origin with shells and rarity with borders and readable labels. Preserve each identity across five stages.

## 7. Companion Sanctuary

Replace the Pets hub location with an illustrated Sanctuary building and accessible tabs. Preserve existing navigation, offline functionality and phone layout.

- Companion Hall groups three species cards per dungeon. Show totals out of 90, per-species progress out of five and highest owned variant. Selecting a species opens all five tiers. Undiscovered species show silhouette, name and dungeon. Discovered species expose rarity silhouettes and descriptions. Divine silhouettes use gold and show achievement information. Only acquired variants reveal full art.
- Inspection includes animated scene, dungeon background, fullscreen, tier selector, name, rarity, origin, biography, variant lore, first discovery date when known, hatch count, status, favorite, tap interaction, cosmetics and equip/unequip. Write 18 distinct biographies and 90 evolving descriptions. Keep dungeon-locked Divine variants inspectable with explicit requirements.
- Egg Vault has illustrated stackable inventory with filters, sorting, totals and incubation selection. Hatchery implements section 4. Celestial Shrine shows progress, milestones, eligibility and claims without spoiling egg contents. Collection Archives shows private discovery history, counts and milestones.
- Boutique sells backgrounds and particle effects for dust only. Include previews, clear ownership, confirmation, equip and removal. Keep milestone exclusives out of the shop. No wearable accessories, frames for sale or bond levels in this release.
- Friends may see ONLY equipped species, rarity, unique idle animation, equipped background and particle effect as new companion information. Preserve unrelated existing Friends features. Use validated cosmetic IDs. Never transmit private collection details, favorites, eggs, counters or real-life activities in public profiles. Respect viewing device preferences.

## 8. Decisions to confirm before the affected phase

These are proposed defaults where the design rounds left details open. Keep the confirmed numbers and choices above intact.

1. Automatically protect the first egg, allow swapping before leaving, return the previous one to unbanked loot and start incubation only after the run. Use one account-wide daily quest reduction budget across priority changes. Define a perfect day as completing every scheduled real-life quest on a day with at least one scheduled quest. Use the game's established day boundary. Track new collection achievements from post-migration hatches only, including re-hatched imported variants, while displaying all owned variants in the collection.
2. Reserve all six named Divine species for their milestones. When only reserved species remain, hold random entitlements until an eligible species exists or the collection completes. This makes the 730-day streak necessary for full completion. Confirm this consequence. If flexibility is preferred, allow random eggs to use named species only when exhausted and substitute an undiscovered Divine for a later conflicting named reward. Confirm the post-completion substitute reward before shipping. Never issue duplicates or erase earned entitlements.
3. Propose a balanced launch catalogue and dust prices before implementing the Boutique. Suggested scale is 12 backgrounds and 10 effects. Do not assume prices or alternative Divine rewards are approved.

## 9. Acceptance and release

- Automate deterministic tests with injected rolls and clock. Cover every row sum, forbidden higher origins, tier bounds, floor rates, pity boundaries, wall reachability and one-search persistence. Check bank, swap, death, retreat and reload. Verify boss and wall independence. Test no non-egg acquisition and no Divine dungeon rolls.
- Verify all 90 variants, both sprite sizes, all six dungeon themes, equipped display, 18 interactions, 36 effects and five stages. Inspect touch layouts at 320, 375 and 430 CSS pixels and desktop. Check scrolling, focus, safe areas, long names, disabled actions, particle settings, accessibility and loading performance.
- Test timers offline and online, day boundaries, repeated claims, caps, priority switches, overlapping achievements, Divine reservations, dungeon locks, exact duplicate conversion, batch pauses, interruption recovery, inventory stacking and cosmetic ownership. Verify no combat or stat changes.
- Use copies or fixtures for fresh, v1, v2, migrated guest and synced saves, mixed old IDs, active runs, old clients, conflicts, repeated migration, cache updates and restore. Verify unrelated data survives. Inspect public profile payloads. Report actual results and separate simulated checks from device tests. Do not claim unavailable server verification.
- Provide a working isolated preview, artwork sheets, changed-file summary, test report, remaining limitations, migration notice and rollback plan covering deployed code AND upgraded saves. Wait for explicit final approval. Only then merge into main, publish, verify the Pages run and compare deployed files at https://monkeynutt.github.io/realm-of-resolve/ with the approved revision. Verify offline cache refresh without clearing saves.
