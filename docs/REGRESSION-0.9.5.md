# Landing page regression repair

The subsequent [one-phone fix](PHONE-FRAME-0.9.5.md) supersedes the paired-screen-frame details in this earlier repair report. There is now one shared desktop frame and one inline frame per card; the reminder file is retained as a reserved replacement.

Compared committed HEAD (`2034add`), the first 0.9.5 working version, and the repaired working version at 390 and 1280 px. HEAD was exported with `git archive` into a temporary directory outside the repository for the requested baseline comparison. Browser profiles and every comparison screenshot are kept only in ignored `.local-qa/regression-095/`. Fresh unsigned-in headless Chrome was used with sync/extensions disabled and external font requests blocked consistently in every version.

The temporary HEAD export was removed after the final comparison; comparison evidence remains inside the repository only.

## Visual audit and repairs

| Area | Regression against HEAD | Repair |
| --- | --- | --- |
| Desktop feature narrative | The sticky shared phone and its named scroll timelines were removed. Eight large independent rows replaced the changing-screen story. | Restored a sticky 264 px phone stage linked to all eight feature steps. Adjacent screens cross-fade as their steps pass the viewport centre. |
| Feature motion | A reveal on the entire card replaced separate text/phone treatment; HEAD's `.97` scale screen transition was absent. | Reused HEAD's `scFirst`, `scMid`, `scLast` keyframes, linear easing, `.97` scale and 24 px reveal. Fade ranges scale with the taller steps needed for the new content. |
| Desktop card proportions | Cards became 1072 px wide and 480 px high, with 64 px inner spacing; most text and phone previews occupied little of the card. | In the animated story, compact text cards are 460 px wide beside the shared phone, as in HEAD. Static alternating cards remain the progressive fallback. |
| Mobile feature rhythm | The native swipe rail was removed in favour of eight tall stacked cards. At the measured 390 px viewport, the feature section grew from about 1206 px to 6505 px; extra content explains some growth, but the layout multiplied it. | Restored a native, keyboard-accessible horizontal rail with eight equal-height cards. Phone previews lead each card, as in HEAD. The section returns to about the original page rhythm while retaining every feature. |
| Feature phone scale | Desktop screens shrank from 264 px to 180 px. | Restored the 264 px sticky stage; static cards use larger framed previews. The last step shows the assistant/reminder pair. |
| Phone frame and depth | The gradient frame, 8 px bezel, gold edge and deep shadow became a flat 5 px navy frame with a much lighter shadow. | Restored the navy frame gradient, 8 px bezel, gold edge and HEAD's `0 24px 48px rgba(0,0,0,.35)` story shadow. Current placeholders retain their natural aspect ratio, avoiding empty bands inside the desktop frames. |
| Feature card accents | The gold gradient hairline and gradient icon treatment disappeared. Numbers sat in flat navy blocks. | Restored gold hairlines, gradient numbered tiles, feature-specific line icons and subtle card depth. |
| Feature typography | Serif feature titles were replaced by the body font. | Restored the Bengali heading font and HEAD-like title/body hierarchy. |
| Hero composition | Narrowing the copy column forced the desktop headline from two lines to three, moved the phone inward and changed the balance. | Restored HEAD's `1fr auto` geometry and 56 px large-screen gap. The trust facts remain beneath the actions. |
| Hero spacing | Bottom padding changed from 84 to 64 px on mobile, and 140 to 80 px at 1280 px. The extra headline line and chip row nevertheless made the hero taller. | Restored the original responsive padding. The 1280 px hero again measures about 768 px tall, matching HEAD. Mobile chips are hidden as in HEAD, keeping the trust row without an extra chip row. |
| Hero chip material | Glass chips around the phone became small, opaque pills below it. | Restored translucent glass, gold borders, blur and shadow. Chips sit outside the frame, above/below it, so they never cover phone content. |
| Extra-features strip | HEAD's bordered icon tiles became a plain bullet strip. | Kept the required compact strip, with bordered pills, a subtle gold wash, rounded panel and restrained shadow. |
| Mobile access bar/footer rhythm | Removing duplicate timers also removed the whole persistent access bar and its reserved footer clearance. | Restored the navy/gold mobile access bar with a static app label and internal access link. It contains no countdown or Telegram link. Footer clearance is restored. |

The hero's blue/radial gradient, animated waves, floating hero phone, marquee, gold main button shadow, Early Free Access gradient/shadow, installation steps, exam panel and download panel styling had remained intact; those effects were preserved. There was no need to invent replacements for them.

The fewer Telegram actions, fewer countdowns, larger main access countdown, three new FAQs and shorter legal footnote are intentional content requirements. Duplicate Telegram buttons, footer Telegram links and extra live countdowns were not restored.

## Progressive behavior

Desktop scroll-driven screens are enabled only with CSS timeline support and no reduced-motion request. Named timelines are explicitly given zero inset after their shorthands, matching HEAD and keeping the cross-fade centred despite sticky-header scroll padding. The visible phone remains pinned through the story.

On mobile, the rail scrolls natively. A small IntersectionObserver enhancement reveals text and phone separately with the same 24 px/`.97` visual language. It attaches the observer before opting into hidden reveal states. Without JavaScript, or without the observer API, all card content remains visible. Motion preference changes remove that enhancement. With reduced motion, animations/transitions are disabled and the desktop falls back to static alternating cards.

All feature screens, duplicated story presentation and card previews are generated from the same catalog; file replacements still update every appearance. No countdown code, privacy content or release-updater behavior was changed. The owner-approved pending download metadata remains unchanged.

## Screenshot inventory

All files below are in `.local-qa/regression-095/`, never committed:

- `head-{390,1280}-{hero,features,story,spacing,full}.png`: committed reference.
- `before-{390,1280}-{hero,features,story,spacing,full}.png`: first 0.9.5 implementation before this repair.
- `after-{390,1280}-{hero,features,story,spacing,full}.png`: repaired implementation.
- `after-1280-transition.png`: an intermediate adjacent-screen blend.
- `after-1280-feature-8.png`: assistant/reminder step.
- JSON measurements and layout/motion results are alongside the images.

Normal-motion viewport captures show the restored story. Full-page captures use reduced motion so the static fallback and section spacing can be reviewed without hidden reveal frames. Exact heights are from this deterministic font-fallback environment; real font rendering may vary.

## Verification

- `npm run check` passes, including the eight generated cards/screens, image budgets, two countdown placements, spaced assistant name, links and original countdown timing cases.
- 32 layout/motion combinations pass: 360, 390, 768 and 1280 px × Bengali/English × normal/reduced motion × JavaScript on/off. Each combination traverses all eight feature steps.
- No horizontal page overflow, clipped copy, card overlap, header collision, broken images, phone/chip overlap or visible link/summary targets smaller than 44 × 44 px was found. Exactly two live countdown placements and two Telegram links remain.
- Desktop checks verify the matching screen is fully visible at every step, other screens are hidden, the phone stays pinned through the middle of the story, and two adjacent screens blend at the midpoint without a blank gap. This also works with JavaScript disabled.
- Reduced-motion checks verify no text animation or transform. Simulated missing CSS timeline support passes at all four widths with JavaScript disabled; all inline previews and text remain readable. The native mobile rail responds to keyboard arrows without JavaScript.
- The countdown script, privacy page and release updater were hash-checked and remain unchanged from before the repair. No commit, push or tag was made. `.local-qa` remains ignored.

The initial frame comparisons caught lost motion that the earlier implementation's static/full-opacity checks had missed. The repair checks now sample intermediate blends as well as fully revealed states.
