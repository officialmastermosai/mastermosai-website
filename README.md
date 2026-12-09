# MastermosAI

Plain static Bengali marketing site for the Android exam-prep beta. No framework, build step, or npm dependencies. The only JavaScript is a tiny inline progressive-enhancement countdown in `index.html`; without it the static date shows. The desktop and phone specifications are preserved in `reference/`.

## Preview and checks

From this folder, run `python -m http.server 8000` and open `http://localhost:8000`. Alternatively, use `npx serve .` (downloads a preview utility if it is not installed).

```sh
npm run check
npm run check:launch
```

The regular check validates every site HTML file, including nested pages. The original design exports in `reference/` are reported separately and excluded: their inline styles, missing export runtime, and placeholders are intentionally preserved. `.local-qa/` is ignored scratch space for local browser tests. Launch checks must currently fail.

Checks cover image alt text and dimensions, internal anchors/files and image sources (including responsive/social images), Open Graph, Twitter card, favicons, Telegram security attributes, and remaining ordinary/`[CONFIRM: …]` markers. Approved brand assets are pre-generated in `assets/img/`; the optional FFmpeg authoring command is `node scripts/prepare-brand-assets.mjs`. No asset command is needed to serve or deploy the website.

Google Fonts supplies Hind Siliguri 400–700 and Noto Serif Bengali 700 with `display=swap` and system fallbacks. This sends font requests to Google; the draft privacy page identifies that integration. Self-hosting the fonts is a later option.

The privacy, terms and account-deletion pages open in Bengali; add `#en` for English (`#bn` for Bengali). Language switching is pure CSS (`:target`), with a two-button switch at the top of each page. They are version 1.0 (beta), effective and last updated 9 December 2026, and have no open `[CONFIRM]` items (see PLACEHOLDERS.md). The page generator is not part of the site: edit the HTML directly, keeping both language blocks in the same section order.

## Releases

The APK is published as a GitHub Release on **this** public repo (`officialmastermosai/mastermosai-website`), never on the private app repo. No page or doc may link to the private repo; `npm run check` fails if one does.

- Releases page: https://github.com/officialmastermosai/mastermosai-website/releases
- Direct APK pattern: `https://github.com/officialmastermosai/mastermosai-website/releases/download/v<version>/mastermosai-<version>.apk`
- Current: version 0.9.1, SHA-256 `D85918AE5AAC354BE590732E9492DD7DAF9603E00C168E392BBFBD75AB73958E`

**The download button is currently PENDING.** It links to the releases page, is marked "শীঘ্রই" with a dashed outline, and a visible note says the release is not yet published. To switch it on:

1. Create the release on this repo with tag `v<version>` and attach the APK named exactly `mastermosai-<version>.apk`.
2. Compute the SHA-256 of that file, then run:

```sh
node scripts/update-release.mjs 0.9.1 YOUR_64_CHARACTER_SHA256 --live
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

Capacity is 500 and free access for everyone ends on 15 January 2027 23:59 IST (Asia/Kolkata), or when 500 seats are taken, whichever is earlier. The inline script in `index.html` (search `2027-01-15T23:59:00+05:30`) shows "আর মাত্র X দিন বাকি" in the banner, the Early Free Access card and the mobile CTA bar; after the date it shows "Early Free Access শেষ হয়েছে" and hides every element marked `data-join`.

`index.html` contains one `.seat-status` element with `data-seats-taken="[Y]"`. The entire count and progress bar stay hidden while this value is `[Y]` or empty. When the actual count is known, replace only that attribute value with an integer from `0` to `500`, e.g. `data-seats-taken="125"`. CSS derives both `125 / 500` and the 25% fill from that single attribute. No inline styles, duplicate count, manual percentage, or JavaScript are needed. Browsers without typed CSS `attr()` show the configured count without the progress graphic.

## App screenshots

Real app captures live in `assets/img/screens/` (540 px wide WebP, status and navigation bars cropped). Originals stay local in `reference/screens/` (git-ignored). Home-page styles are in `assets/css/home.css`; shared styles in `assets/css/site.css`. `current.jpg` was not supplied, so there is no Current Affairs feature card.
