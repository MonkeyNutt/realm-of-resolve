# Armor art review

Run `node preview.mjs 48274` in the game folder and open http://127.0.0.1:48274/realm-of-resolve/armor-review.html. The isolated viewer reads no hero data. It uses the local fonts and existing weapon renderer. Use Save sheet in each tab for PNGs or run `node armor-review-test.mjs --shots` with Chrome to regenerate armor-{sets,equipment,directions,scale}.png in the parent folder. No external art pipeline or imported pixels.

The production art source is armor-art.mjs. Its six review indices correspond to physical slots 0,1,2,3,4,10. They are local art indices only, never persistence keys. Canvas layers use an 80×80 transparent inspection field with 48-unit avatar proportions and extra silhouette clearance. The isolated icon renderer produces 40×40 canvases with expanded studies of compressed details. The comparison shows native pixels and 60% reduction. Use the final game's clipping and projection in integration.

Select a card for four directions, walk, rotate, weapon sprite, effects, reveal, reduced horror, and six slot selectors. Try a mix and Restore set exercise the appearance lock. Weapon pairings on standard gear are styling suggestions. Reveals are short effect studies. This is an art mannequin, not the live avatar, final combat grip, full cinematic, equipment bag, reward or persistence implementation. Do not include review controls in the shipped UI.

No source weights or save fields changed. Before integration verify the weapon baseline (boss relic 5%, seasonal 2%, standard 8%) and separate legacy plate/crest path against main. The planned 12%/5% dedicated armor bands are future phases.
