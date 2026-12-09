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

The Bengali-first privacy, terms and account-deletion pages include English below and native language anchors. They are versioned Draft 1.0, dated 9 December 2026, and await legal review. The owner's latest facts override the older `reference/legal/` drafts; see `reference/legal/WEBSITE_SOURCE_NOTES.md`. Effective date, deletion timing, retention and other unresolved decisions are visible `[CONFIRM: …]` markers listed in PLACEHOLDERS.md.

## Releases

```sh
node scripts/update-release.mjs 0.9.2 YOUR_64_CHARACTER_SHA256
npm run check
```

Use the SHA-256 of the actual released APK. The script validates both arguments, updates the single version badge and checksum, and keeps the GitHub Releases link. Review the changes, commit to `main`, and publish only when authorized.

## GitHub Pages

In the repository, choose **Settings > Pages > Deploy from branch > main > / (root)**, then Save. No GitHub Actions workflow is needed. Relative asset links support a project repository URL. `.nojekyll` is included. The root `404.html` is the custom error page; its relative links assume the site root, so nested unknown URLs can require returning to the root manually.

## Launch checklist

- Resolve every item in [PLACEHOLDERS.md](PLACEHOLDERS.md), including legal review, effective date, `[Y]` and all CONFIRM decisions.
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
