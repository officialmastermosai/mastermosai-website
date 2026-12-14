# MastermosAI

Plain static Bengali marketing site for the Android exam-prep beta. No framework, build step, or npm dependencies. The only JavaScript is the shared days/hours/minutes countdown in `assets/js/countdown.js`, used by `index.html`, `404.html` and `terms.html`; without it a prompt to enable JavaScript shows. The desktop and phone specifications are preserved in `reference/`.

## Preview and checks

From this folder, run `python -m http.server 8000` and open `http://localhost:8000`. Alternatively, use `npx serve .` (downloads a preview utility if it is not installed).

```sh
npm run check
npm run check:launch
```

The regular check validates every site HTML file, including nested pages. The original design exports in `reference/` are reported separately and excluded: their inline styles, missing export runtime, and placeholders are intentionally preserved. `.local-qa/` is ignored scratch space for local browser tests. Launch checks must currently fail.

Checks cover image alt text and dimensions, internal anchors/files and image sources (including responsive/social images), Open Graph, Twitter card, favicons, Telegram security attributes, and remaining ordinary/`[CONFIRM: …]` markers. Approved brand assets are pre-generated in `assets/img/`; the optional FFmpeg authoring command is `node scripts/prepare-brand-assets.mjs`. No asset command is needed to serve or deploy the website.

Google Fonts supplies Hind Siliguri 400–700 and Noto Serif Bengali 700 with `display=swap` and system fallbacks. This sends font requests to Google; the draft privacy page identifies that integration. Self-hosting the fonts is a later option.

The privacy, terms and account-deletion pages open in Bengali; add `#en` for English (`#bn` for Bengali). Language switching is pure CSS (`:target`), with a two-button switch at the top of each page. Privacy is version 1.2 (beta), effective and last updated 14 December 2026. Terms and account deletion remain version 1.0 (beta), effective and last updated 9 December 2026. There are no open `[CONFIRM]` items (see PLACEHOLDERS.md). The page generator is not part of the site: edit the HTML directly, keeping both language blocks in the same section order.

## Releases

The APK is published as a GitHub Release on **this** public repo (`officialmastermosai/mastermosai-website`), never on the private app repo. No page or doc may link to the private repo; `npm run check` fails if one does.

- Releases page: https://github.com/officialmastermosai/mastermosai-website/releases
- Direct APK pattern: `https://github.com/officialmastermosai/mastermosai-website/releases/download/v<version>/mastermosai-<version>.apk`
- Current: version 0.9.5, SHA-256 `9F2448551ABDFCB32CD9120E47D4881B9B15DAE3268572948CF32E3DB14C41E8`

**The local download button is configured LIVE for 0.9.5.** It points directly to `https://github.com/officialmastermosai/mastermosai-website/releases/download/v0.9.5/mastermosai-0.9.5.apk`; the pending styling and note have been removed. The metadata uses the owner's supplied checksum. For future releases:

1. Create the release on this repo with tag `v<version>` and attach the APK named exactly `mastermosai-<version>.apk`.
2. Compute the SHA-256 of that file, then run:

```sh
node scripts/update-release.mjs 0.9.5 YOUR_64_CHARACTER_SHA256 --live
npm run check
```

`--live` points the button straight at the APK and removes the pending note. For a later version, run the same command with the new version and checksum (keep `--live`; without it a pending button stays pending). `npm run check` fails if the download URL, file name, version badge and SHA-256 line disagree on the version, and `npm run check:launch` fails while the button is still pending. Review, commit to `main`, and publish only when authorized.

## GitHub Pages

In the repository, choose **Settings > Pages > Deploy from branch > main > / (root)**, then Save. No GitHub Actions workflow is needed. Relative asset links support a project repository URL. `.nojekyll` is included. The root `404.html` is the custom error page; its relative links assume the site root, so nested unknown URLs can require returning to the root manually.

## Launch checklist

- Resolve every item in [PLACEHOLDERS.md](PLACEHOLDERS.md), including legal sign-off and `[Y]`.
- Set the real seat count as documented below; keep it hidden while unknown.
- Remove every `noindex` meta tag and the `Disallow: /` line in `robots.txt`; remove the legal draft banners after approval.
- Run `npm run check:launch` successfully.
- Test on a real Android phone, including safe-area padding, installation guidance, swipe cards, keyboard navigation, reduced motion, and a browser without scroll timelines.
- Run Lighthouse mobile and achieve at least 90 before launch.

See [TESTING.md](TESTING.md) for local verification and the section-by-section design comparison. No push or deployment has been performed.

## Early Free Access configuration

Capacity is 500 and free access for everyone ends on 15 January 2027 23:59 IST (Asia/Kolkata), or when 500 seats are taken, whichever is earlier. The shared script in `assets/js/countdown.js` uses `2027-01-15T23:59:00+05:30` and updates on load and every minute. Every public deadline display shows days, hours and minutes (Bengali digits in Bengali, correct English plurals), omitting days below one day and hours below one hour, using the existing `#bn` / `#en` language mechanism. At expiry it shows "Early Free Access শেষ হয়েছে" / "Early Free Access has ended" and hides every element marked `data-join`. Ticking text has a timer label without live announcements or animation.

`index.html` contains one `.seat-status` element with `data-seats-taken="[Y]"`. The entire count and progress bar stay hidden while this value is `[Y]` or empty. When the actual count is known, replace only that attribute value with an integer from `0` to `500`, e.g. `data-seats-taken="125"`. CSS derives both `125 / 500` and the 25% fill from that single attribute. No inline styles, duplicate count, manual percentage, or JavaScript are needed. Browsers without typed CSS `attr()` show the configured count without the progress graphic.

## App screenshots

Real app captures live in `assets/img/screens/` (540 px wide WebP, status and navigation bars cropped). Originals stay local in `reference/screens/` (git-ignored). Home-page styles are in `assets/css/home.css`; shared styles in `assets/css/site.css`. `current.jpg` was not supplied, so there is no Current Affairs feature card.
