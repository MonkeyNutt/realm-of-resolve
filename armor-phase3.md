# Phase 3 · Standard and seasonal armor

Run `node preview.mjs 48276` and open http://127.0.0.1:48276/realm-of-resolve/?arsenal=armor-season. Under Sets, all 152 standard and seasonal appearances are discovered. A smaller selection is physically in the bag. Each preview URL uses separate local storage. The preview disables cloud saves.

- `?arsenal=armor-shop&season=Spring` opens the Item Shop with gold.
- `?arsenal=armor-forge&season=Winter` opens the Blacksmith with materials and five Village Sentinel pieces recorded.
- `?arsenal=armor-boss&season=Summer#boss0` starts a weakened final boss with a guaranteed seasonal hit on this preview server. Extract to keep the item. The season override and forced hit are absent from normal game code.

## Content and rules

The hand-authored armor-patterns.mjs maps each stable catalog key to its origin, cuts, motif, colors and text. armor-weave.mjs draws integer pixel layers and signature effects. armor-art.mjs keeps approved samples first and shares the same designs with the collection, hero and icons. Run `node armor-sheet-test.mjs --shots` to check icon uniqueness and export two PNG sheets beside the repository.

Standard armor replaces eligible armor outcomes. An asterisk allows all regions, numbers 0 through 5 select home dungeons and a leading exclamation mark excludes non-dungeon sources. Universal recipes appear under Goblin Caves. Eligible Common through Rare recipes open on discovery. At five pieces the last recipe costs four materials instead of five. The shop rotates daily, with a Rare every fifth day and a preference for incomplete sets every third day.

Each active season adds six Uncommon shop offers at 24 gold each, six Rare material recipes and six Epic boss pieces. Floor five uses the 5% seasonal band and leaves the first 12% for Phase 4. The weapon stream is unchanged. Pending pieces prevent duplicate guaranteed picks. Discovery requires successful banking. The four seasonal titles and optional Eternal Cycle aura derive from permanent discoveries.

Run the armor-reward, armor-season, armor-inventory and armor-sheet test scripts with Node. The browser tests use isolated local previews. Boss-exclusive collections, later cinematic work and hosted integration remain separate phases.
