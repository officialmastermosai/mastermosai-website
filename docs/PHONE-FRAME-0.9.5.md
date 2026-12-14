# One phone per feature position

The card 8 bug was reproduced at 1920 × 1080 using a `file://` URL, Bengali, normal motion and a fresh unsigned-in headless Chrome profile. The new browser assertion failed with **2 visible phone frames**, each offset 69 px from the column centre.

## Cause and fix

The last feature's screen assignment contained both `assistant` and `reminder`. The renderer wrapped each image in a separate `.feature-phone`, and `.feature-pair` laid those frames out side by side in both sticky and static presentations. Both files were copies of the same home placeholder. This was a data/rendering mistake, rather than the hidden per-card fallback leaking into the sticky layer.

Every feature now has one active screen assignment. Card 8 uses the assistant screen and retains all reminder text. The reminder image remains in the screen catalog as a reserved replacement; no file or feature copy was removed.

The desktop story now contains **one persistent phone frame** around all eight image layers. Only images cross-fade and scale as the user scrolls; transitions cannot introduce additional frames. Static and mobile cards contain one centered inline frame each. Pairing classes and half-width frame rules were removed.

## Regression coverage

`npm run check` rejects multiple active screen assignments and validates one shared story frame plus one inline frame for each of the eight cards. Generated markup must match the catalog.

Run `npm run check:layout` for the browser regression. It launches a new unsigned-in headless Chrome profile and writes browser state, JSON results and screenshots only under ignored `.local-qa/one-phone-095/`. It uses no signed-in browser. Supply `-- --chrome <executable>` if Chrome is installed elsewhere.

The suite covers file and HTTP URLs at 360, 390, 768, 1280 and 1920 px, Bengali/English, JavaScript enabled/disabled and normal/reduced motion. The 1920 px case uses a 1080 px viewport height. For each of the eight positions it counts all sticky frames plus the active card's frames that intersect the viewport after ancestor clipping and effective opacity; the count must be **1**. It also checks centering, readable copy, overflow, loaded images, tap targets and the preserved countdown/Telegram counts. Neighboring cards may legitimately enter the viewport at their own positions; they are not counted as duplicates of the active position.

At every desktop transition midpoint, the suite asserts two blended image layers but still exactly one visible physical frame. Reduced-motion cases verify static content; JavaScript-disabled cases retain readable copy and the CSS scroll story where supported. Screenshots include the original failure and the repaired last card at every width.

Both `npm run check` and `npm run check:layout` passed. The browser run passed all **80 combinations / 640 feature positions**, plus **168 desktop transition midpoints**, with one centered frame per active position. The original two-frame screenshot and repaired screenshots were visually reviewed. Countdown, privacy and release-updater files are unchanged; all work remains uncommitted on `feat/site-0.9.5`.
