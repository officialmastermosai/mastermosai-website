# Landing page screenshots

The single screenshot data list is `assets/screens/catalog.json` → `screens`. Feature copy and screen assignments are in the same file. `npm run render:features` writes static cards into `index.html`; `npm run check` rejects stale generated markup. The page remains readable without JavaScript. Do not edit the generated card block directly.

All eight files in `assets/screens/` come from the owner's real 0.9.5 PNG captures. The initial import used the eight specifically named PNGs in `Website_Screens_0.9.5/`. On 14 December 2026, only `new/01-home.png` and `new/05-weak.png` were read for the retake update. Sources remain read only; no other capture directories were accessed for this update. Visual inspection found no personal names, email addresses or phone numbers. Source PNGs are not public assets.

Every output is **1080 × 2340 px**, WebP, **at most 150,000 bytes**. Replace an active file under its existing name to update both presentations. Width/height attributes reserve that slot. Bengali alt text now describes the real screen. Only the first feature image is eager; subsequent images are lazy.

Crop coordinates are zero-based source pixels: **x, y, width, height**. Retaken sources 01 and 05 are 1080 × 2244, with the status bar already removed. Unchanged sources 02–04 and 06–07 are 1080 × 2340; source 08 is 1080 × 600.

| Output | Source crop | Placement in 1080 × 2340 slot | Encoding | Bytes |
| --- | --- | --- | --- | ---: |
| `01-home.webp` | `0, 0, 1080, 2112` | Native width; 114 px navy above/below | WebP quality 85 | 124,378 |
| `02-subjects.webp` | `0, 96, 1080, 2112` | Native width; 114 px navy above/below | WebP quality 80 | 147,598 |
| `03-mocks.webp` | `0, 96, 1080, 2112` | Native width; 114 px navy above/below | Lossless | 112,298 |
| `04-practice.webp` | `0, 96, 1080, 2112` | Native width; 114 px navy above/below; actual Mistake book screen | Lossless | 68,718 |
| `05-weak.webp` | `24, 472, 1032, 312` | Resized proportionally to 1080 × 327, centred at y=1006 | Lossless | 47,522 |
| `06-revision.webp` | `0, 96, 1080, 2112` | Native width; 114 px navy above/below | Lossless | 31,028 |
| `07-assistant.webp` | `0, 96, 1080, 2112` | Native width; 114 px navy above/below | Lossless | 71,320 |
| `08-reminder.webp` | Entire `1080 × 600` source | Unscaled at x=0, y=870; 870 px navy above/below | Lossless | 21,798 |

Every feature has exactly one active screen assignment. The last card uses `07-assistant.webp`; its reminder explanation remains in the copy. `08-reminder.webp` remains a prepared replacement: to use it instead, change the last feature's sole screen ID from `assistant` to `reminder` and run `npm run render:features`. Do not add a second screen ID. Home is shared by the task/exam-plan cards and now also used by the hero. The desktop story cross-fades images inside one shared phone frame; static card previews have one frame each. Both presentations are generated from the same catalog, so swapping an active file updates both. Mobile previews normally show the upper part of each screen; 05 and 08 use a centred focus in the catalog so their real detail remains visible rather than showing only navy padding. Desktop frames display the full image. Future captures must use content without personal data, secrets or environment values.

## Measured crop details

For the two retakes, no top crop was applied. Pixel inspection measured the black Android navigation region beginning at **y=2112**, continuing to the bottom at 2244; its three navigation glyphs occupy rows **2160–2195**. Both sources were first cropped to the 1080 × 2112 application area, removing the entire 132 px system bar. The home capture retains its application tab bar and all header content.

For the six unchanged captures, the original treatment remains: sources 02–04 and 06–07 were cropped below the 96 px status region and above the bottom system-navigation region at y=2208. In 04 the system bar shares the cream background, so the crop line lies in the clear gap between the bottom action and the system glyphs. Source 08 retains its separate settings-row treatment.

Removing system bars makes app content shorter than the phone slot. Plain **#002777** navy padding preserves the complete app width and UI proportions without stretching or cropping app text. Artwork-heavy 01/02 use lossy compression to meet the budget; the remaining six are lossless. Metadata is omitted. No UI was generated, redrawn or reworded.

The 05 crop contains only the weak sub-chapter revision card and a small surrounding margin. It excludes the streak/missed-day message, nearby heading, daily-task panel and navigation. Resizing uses ordinary whole-pixel rounding; its bottom canvas margin is one pixel larger than the top.

The 14 December retakes were supplied to reflect the new build's **26 December 2026** exam date and **12 days left**, both visually confirmed in the source images. The new home asset includes these labels. The isolated weak-card UI is unchanged between captures: processing the retaken source produces a byte-identical WebP to the previous focused card. No image text or dates were edited. All other six screenshot hashes remain unchanged.

The 08 crop retains the supplied language/reminder settings area and captured switch/time state. It was not expanded into a fabricated full settings screen. The original row pixels remain unchanged inside the navy canvas.

## Local review and checks

Before/after evidence stays ignored under `.local-qa/screens-095/`, never committed:

- `01-home-before.png`, `01-home-after.webp`, `01-home-before-after.png`.
- `08-reminder-before.png`, `08-reminder-after.webp`, `08-reminder-before-after.png`.
- Combined comparisons show the supplied original on the left and the processed derivative on the right. Old placeholder copies and crop measurements are kept there too.

The exact two pre-retake WebPs are additionally preserved as `01-home-old.webp` and `05-weak-old.webp` under ignored `.local-qa/retake-2026-12-14/`. That folder also holds retake crop/size measurements, screenshot hash verification, date-audit results and final desktop/mobile browser captures. No backup image is added to the public asset folders.

Retake verification on 14 December 2026 passed `npm run check` and all 80 layout combinations (640 feature positions and 168 transition midpoints). A final unsigned-in headless browser review passed at 1920 × 1080 desktop and 390 × 900 mobile, including the updated home screen and centred weak-card detail. The other six screenshot hashes and the countdown, privacy and release-updater files remain unchanged.

`npm run check` validates files, WebP encoding, exact catalog dimensions, image budgets, generated cards and existing site constraints. `npm run check:layout` covers all five widths over file/HTTP URLs, both languages, JavaScript on/off and reduced motion, including one centred frame per position and image cross-fades. Fresh unsigned-in headless Chrome is used; its evidence stays in `.local-qa/`.

After the real-image replacement, both commands passed: 80 layout combinations, 640 feature positions and 168 desktop transition midpoints. A pixel comparison also confirms the original 08 settings row is unchanged in the lossless output and that the surrounding canvas is exactly #002777. All eight files meet the 150,000-byte budget and omit EXIF/XMP metadata. Work remains uncommitted on `feat/site-0.9.5`.

## Release checklist

Recheck the APK's actual download size **every release**. The landing page currently says approximately 30 MB, Android 9 or above, and a 64-bit phone. Update that static copy when the release artifact warrants it.

The feature tour and local download metadata now describe 0.9.5. On 14 December 2026 the existing release updater was run with the owner's SHA-256 `9F2448551ABDFCB32CD9120E47D4881B9B15DAE3268572948CF32E3DB14C41E8` and `--live`. The button now links to `https://github.com/officialmastermosai/mastermosai-website/releases/download/v0.9.5/mastermosai-0.9.5.apk`, and the pending note is removed. The updater's behavior is unchanged; use the real artifact checksum for each later release.
