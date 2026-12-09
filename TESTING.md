# Local verification and design comparison

Tested with installed headless Chrome 158 using its DevTools protocol and a local Node static server. No browser package, npm dependency, or site JavaScript was added. Screenshots and machine-readable results are in ignored `.local-qa/` scratch space.

## Checks

- `node scripts/check.mjs`: passes for all four site pages. After the Telegram link update, placeholder occurrences: 404 7, index 17, privacy 8, terms 8.
- `node scripts/check.mjs --launch`: expected failure while placeholders, four `noindex` tags, two draft legal banners, and `robots.txt`'s Disallow remain.
- Checker and release updater passed 15 positive/negative cases, including missing anchors/assets, inline styles, absent alt/lang/viewport, invalid release arguments, and an update/restore of the supplied release.
- Telegram update: verified all 16 links, both legal contact sections, exact labels/URLs, and removal of resolved placeholder markers. Five checker cases cover valid attribute ordering and missing target/security attributes; launch diagnostics contain no resolved Telegram tokens.
- Checked widths 360, 390, 412, 768, and 1280 with page JavaScript disabled: no horizontal page overflow, clipped heading/paragraph boxes, header overlap, or visible link/summary targets shorter than 48px.
- Also checked privacy, terms, and 404 at 360px. Each has one h1 and no horizontal overflow.
- With reduced motion, all content is visible; the marquee wraps, story panels use individual static screens, and animation/transition is disabled.
- With normal motion, each desktop panel reaches opacity 1 on its corresponding named screen, and the phone sticks at 110px. Swipe cards remain opaque in the horizontally scrolling rail. FAQ uses native details/summary.
- Additional breakpoint checks at 599, 600, 759, 760, 899, 900, and 1024px found no page overflow or header collision. Phone header/chip blur computes to `none`.
- Simulated rejection of timeline `@supports` conditions: all four static story screens are displayed, no reveal elements have zero opacity, and no horizontal overflow occurs.

## Section-by-section comparison

| Section | Result / intentional difference |
| --- | --- |
| Announcement | Exact phone and desktop copy preserved. Tiny labels raised to 12px; desktop link has a 48px target. |
| Header | Phone logo and download CTA preserved; desktop nav appears at 900px. Interactive logo and download target are at least 48px high. Header blur is desktop only. |
| Hero | Exact copy, phone illustration, gradients, CTA ordering, and desktop floating chips retained. One shared semantic h1. Removed the mobile export's `overflow:hidden` from the timeline ancestor. |
| Marquee | Same repeated copy and reference motion. Under reduced motion it wraps so every item remains visible. |
| Features | Phone scroll-snap cards keep all four SVG icons and miniature screens. Cards fit 360px screens; mini screen height grows to avoid clipping after raising small text to 12px. Card body copy is raised from 15px to 16px. Card headings reveal; the cards themselves stay visible because their horizontal scroll container cannot supply the page's vertical reveal timeline. |
| Desktop story | Only shown from 900px. Four panels, sticky phone, reference keyframes, timeline scope, named view timelines, and cross-fades retained. A stacking animation puts the fully visible screen above partly faded adjacent screens, preventing overlaid UI text. Unsupported timelines or reduced motion show a static screen with each panel so all four remain available. |
| Early Free Access | Both reference copy variants and desktop third benefit retained. Link tokens are explicitly visible alongside CTA labels. Reference 35% seat fill is decorative and documented for owner replacement with actual occupancy. |
| Three steps | Exact responsive copy and numbered treatment retained. Desktop timeline draw uses the supplied animation. |
| PSC Clerkship band | Phone/desktop heading, copy, gradient, and desktop PSC badge retained. Desktop glow is constrained to the card's right edge. |
| Community | Two-card layout retained. Owner-supplied Telegram group/channel links and labels replace the original group/page placeholders. Body text raised from 15px to 16px. |
| Download | Exact responsive labels, provided release URL, version, and checksum retained. Long checksum wraps. Stable element IDs allow release updates. |
| FAQ | Exact responsive questions/answers, with native details/summary. Added visible plus/minus affordances and 48px minimum summary targets. |
| Footer | Same brand, email placeholder, and desktop waves. Telegram group/channel links appear in all footers and both legal contact sections, using a new tab and `noopener noreferrer`. Legal destination tokens are visible. Increased phone bottom clearance for the sticky bar and device safe area. |
| Sticky phone bar | Shown below 760px, including safe-area padding. Original side-by-side label and CTA retained. |

## Ambiguities resolved

- The references disagree on some copy and CTA order; CSS selects the supplied phone or desktop variant. At 760–899px the phone content/swipe layout continues with tablet spacing and without the sticky bottom bar. The desktop story begins at 900px.
- The exports contain 9–15px text and 28–44px interactive targets. Explicit accessibility minimums take precedence: body copy is 16px, miniature illustration text/metadata is at least 12px, and interactive targets are at least 48px. Screen illustration content is decorative (`aria-hidden`).
- Preserve the design exports unchanged. Structural/launch checks target the actual site HTML and exclude source exports, which contain inline styles and a missing design-tool runtime. This exception is documented in README and checker output.
- The privacy request forbids drafting legal body text while requiring mention of Google Fonts. The draft body stays `[PRIVACY TEXT]`; a factual heading records the Google Fonts integration.

Real-phone testing and Lighthouse mobile scoring remain owner launch checks; no real-device or Lighthouse score is claimed.
