# Landing page 0.9.5 verification — 13 December 2026

This records the initial implementation. The subsequent [regression repair](REGRESSION-0.9.5.md) restores HEAD's scroll story and visual details, and supersedes the vertical mobile layout and motion conclusions below.

All work is uncommitted on `feat/site-0.9.5`. Earlier uncommitted countdown and privacy v1.2 work was preserved. The countdown script, `privacy.html`, and `scripts/update-release.mjs` are byte-for-byte unchanged from the start of this task.

## Checks completed

- `npm run check` passes (on Windows PowerShell, invoked through `npm.cmd` because the npm PowerShell shim is blocked by execution policy).
- The checker now validates eight unique generated cards, the single screen catalog, existing WebP files, Bengali alt text, a 150 KB screen budget and a 200 KB budget for all public images. It validates two countdown placements, each with Bengali/English alternatives, the spaced assistant name and assistant wording. Existing countdown and legal checks remain.
- Eight positive/negative feature-checker regression cases pass, including missing cards/screens, oversized images, stale generated markup, countdown count and wording. Test mutations were restored.
- The existing countdown browser suite passes: 198 timing/language/viewport cases covering index, terms and 404. The existing legal browser checks run across three legal pages, Bengali/English and 360/390/768 px, with no reported overflow or small block targets.
- The updated landing page passes 16 viewport/language/motion combinations: 360, 390, 768 and 1280 px; Bengali and English; reduced and normal motion. All have eight equal-height cards, two visible timers, loaded images, no horizontal overflow, no header collision, no phone/chip overlap, and visible link/summary targets at least 44 × 44 px.
- Cards remain present without page JavaScript; FAQ disclosure works. Every card's reveal reaches full opacity when scrolled into view. Hero text is visible at the initial scroll position.
- Twelve foreground/background palette pairs meet the AA normal-text threshold of 4.5:1; the lowest measured pair is muted text on cream at 5.22:1. This is a palette check, not an accessibility certification or a test of text inside screenshots.
- Full-page screenshots were visually reviewed at 390 and 1280 px. Browser work used newly created unsigned-in headless Chrome profiles with extensions/sync disabled. Existing browser profiles were not used. External font requests were blocked for deterministic QA; the existing font declarations and links remain unchanged.

Local browser harnesses, screenshots and results remain ignored under `.local-qa/`; none are staged or committed. The existing four-card story tests target markup that this update replaces; their old swipe/sticky-phone assertions are superseded by the eight-card viewport/reveal checks above. No real-device or Lighthouse result is claimed.

## Appearance

At 390 px, the hero stacks the headline, full-width actions, trust facts and phone, with chips beneath the phone. Feature cards form a vertical list, with readable copy above a complete phone screen. The last card pairs the assistant and reminder slots. The large access countdown wraps inside its card; download requirements and FAQ fit without sideways scrolling.

At 1280 px, the hero places copy and trust facts beside the phone. The eight feature rows alternate text and phone placement, with numbered headers and consistent heights. Cream cards, navy text and yellow accents retain the brand. There are two Telegram CTAs and two countdown placements.

## Deliberate limits

The existing three public app images are placeholders for the eight named screen files, not new captures of 0.9.5. See [SCREENSHOTS.md](SCREENSHOTS.md) for replacement instructions. Home is reused for the task/plan cards; the last card displays both assistant and reminder slots.

The feature tour describes 0.9.5. At the owner's direction, the existing pending 0.9.1 download version, URL, filename and checksum remain together until a real newer APK/checksum is available. No release has been published.

The unknown seat count remains hidden, and existing noindex/launch restrictions remain. No commits, pushes or tags were made.
