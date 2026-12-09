# MastermosAI

Plain static Bengali marketing site for the Android exam-prep beta. No framework, build step, runtime JavaScript, or npm dependencies. The desktop and phone specifications are preserved in `reference/`.

## Preview and checks

From this folder, run `python -m http.server 8000` and open `http://localhost:8000`. Alternatively, use `npx serve .` (downloads a preview utility if it is not installed).

```sh
npm run check
npm run check:launch
```

The regular check validates every site HTML file, including nested pages. The original design exports in `reference/` are reported separately and excluded: their inline styles, missing export runtime, and placeholders are intentionally preserved. `.local-qa/` is ignored scratch space for local browser tests. Launch checks must currently fail.

Google Fonts supplies Hind Siliguri 400–700 and Noto Serif Bengali 700 with `display=swap` and system fallbacks. This sends font requests to Google; the draft privacy page identifies that integration. Self-hosting the fonts is a later option.

## Releases

```sh
node scripts/update-release.mjs 0.9.2 YOUR_64_CHARACTER_SHA256
npm run check
```

Use the SHA-256 of the actual released APK. The script validates both arguments, updates the single version badge and checksum, and keeps the GitHub Releases link. Review the changes, commit to `main`, and publish only when authorized.

## GitHub Pages

In the repository, choose **Settings > Pages > Deploy from branch > main > / (root)**, then Save. No GitHub Actions workflow is needed. Relative asset links support a project repository URL. `.nojekyll` is included. The root `404.html` is the custom error page; its relative links assume the site root, so nested unknown URLs can require returning to the root manually.

## Launch checklist

- Resolve every item in [PLACEHOLDERS.md](PLACEHOLDERS.md), including final legal text and what happens when free access expires. Replace each placeholder URL and remove its `is-placeholder` class and `data-placeholder` attribute.
- Review the illustrative seat bar's `35%` fill against the actual `[Y] / [X]` ratio.
- Remove every `noindex` meta tag and the `Disallow: /` line in `robots.txt`; remove the legal draft banners after approval.
- Run `npm run check:launch` successfully.
- Test on a real Android phone, including safe-area padding, installation guidance, swipe cards, keyboard navigation, reduced motion, and a browser without scroll timelines.
- Run Lighthouse mobile and achieve at least 90 before launch.

See [TESTING.md](TESTING.md) for local verification and the section-by-section design comparison. No push or deployment has been performed.
