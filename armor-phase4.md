# Boss armor
Use node preview.mjs 48277 and /realm-of-resolve/?arsenal=armor-vault for all 24 sets. armor-book shows partial discovery. armor-win#boss0 and armor-king#boss0 stage one-hit battles, armor-loss#boss0 stages defeat with loot. Fixtures are local only.

The shared expedition ticket still drives the original 5% plate/crest path, including the skip on a weapon index. The original weapon stream is unchanged. A separate deterministic draw after the weapon draws gives 12% exclusive, 5% seasonal. The run stores its roll marker and items. Completed sets have 20% of their usual weight and normalize naturally after full completion. Death discards pending discoveries. Existing successful retreat and banking behavior applies.

Run node armor-boss-test.mjs, node armor-boss-browser-test.mjs --shots and node armor-sheet-test.mjs --shots. In 50,000 tickets there were 6048 boss pieces, 2478 seasonal pieces and 7456 weapons, including 1321 simultaneous armor and weapon events.
