# Verification — 9 December 2026

The site remains plain HTML/CSS with no build step, required JavaScript, or runtime packages. Local validation used installed FFmpeg and headless Chrome 158 via its DevTools protocol. No testing package was installed. Browser screenshots and results are in ignored `.local-qa/`.

## Current checks

- `npm run check`: passes for five site pages. Original design/source exports under `reference/` are excluded from site validation.
- Checker regression coverage: 16 positive/negative cases. Missing image alt/width/height, broken files/anchors/responsive/social images, absent Open Graph/Twitter/favicon metadata all fail. Normal site validation passes; launch validation fails as expected.
- All five pages tested at 390, 768 and 1280px with page JavaScript disabled and reduced motion: no horizontal overflow, header overlap, broken image loads, or visible links/summaries under 48px. Each page has one h1 and no script elements.
- All footers include the approved logo, wordmark, © 2026 SG SOFTLAB, working contact email, Telegram group/channel and links to privacy, terms and account deletion.
- Both languages remain readable. `#en` anchors on all three legal pages navigate to English below Bengali with the sticky header cleared.
- Unknown occupancy is hidden at all three widths. Changing only `data-seats-taken` to `125` displays `125 / 500` and a 25% fill in Chrome; no site script is involved.
- With normal motion, all four existing story screens reach full opacity at their corresponding panel. Brand icons in them load successfully. The desktop story/motion layout edits present before this task remain in the working tree.
- Approved derivatives were generated without redrawing or recolouring the artwork. `og.png` is 1200×630 with the supplied feature graphic centred, undistorted, on #002777. Source provenance and generation instructions are in `assets/img/README.md`.

- Release links: the APK is published on this public repo (`officialmastermosai/mastermosai-website`). `npm run check` fails on any mention of the private app repo and when the download URL, file name, version badge and SHA-256 line disagree on the version. The download button is marked pending until the release exists (see README, Releases).

## Remaining launch blockers

| Page | Ordinary markers | CONFIRM occurrences |
| --- | ---: | ---: |
| index.html | 4 | 0 |
| privacy.html | 0 | 14 |
| terms.html | 2 | 10 |
| account-deletion.html | 0 | 10 |
| 404.html | 0 | 0 |

Total: one ordinary occurrence (`[Y]`) and no legal `[CONFIRM]` markers.

## Intentional design/source changes

- Approved mascot logo icons replace M boxes in site branding and the existing demo phone headers. Icon colour is the original #0031CD; site navy/gold are #002777/#FFC21A. Artwork itself is preserved.
- Capacity/deadline now reflect the owner's 500 seats and 15 January 2027. Free-day length stays unresolved; occupancy has no invented percentage and is configured once.
- Legal drafts use the owner's updated facts over conflicting older documents. The old instant/all-data deletion promise, seven-business-day deadline, blanket no-processing claim and outdated package identifier were not carried forward. Dates/version are draft metadata; effective date remains a marker.
- Account deletion is a separate bilingual page. No table/column names from internal source drafts appear in public legal text. In-app deletion steps are retained because the source files document them; timing and exceptions follow the newest facts.
- The phone illustrations and fourth assistant panel are still design demos. **Part E was deferred explicitly by the owner** for a follow-up. Screenshot originals are ignored in Git.

Real-device testing and a Lighthouse mobile score of at least 90 remain launch checks; no real-device or Lighthouse score is claimed.
