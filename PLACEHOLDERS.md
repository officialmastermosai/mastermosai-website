# Owner decisions before launch

Remaining placeholders stay visible. Unresolved link placeholders use `href="#placeholder"`, `class="is-placeholder"`, and a matching `data-placeholder`. They lead to the footer placeholder area until the owner supplies real destinations. The draft legal pages exist locally but the public policy/terms links remain unresolved as requested.

Telegram destinations are resolved throughout the site, including every footer and both legal contact sections:

- `[TELEGRAM GROUP LINK]` / `[GROUP LINK]`: [Telegram গ্রুপে যোগ দিন](https://t.me/+6cRujT2aFfs0MGM1).
- `[OFFICIAL PAGE LINK]`: [Telegram চ্যানেল](https://t.me/+un8qQnurWCw2OTZl), with button text “চ্যানেলে যোগ দিন”.

Every Telegram link opens in a new tab with `target="_blank" rel="noopener noreferrer"`. These resolved destinations have no placeholder classes or attributes; the checker reports only the remaining site placeholders and verifies the Telegram link attributes.

| Placeholder | Where it appears | Owner decision |
| --- | --- | --- |
| `[N]` | `index.html`: Early Free Access benefit; phone and desktop FAQ answers | Number of free days and when the clock starts. |
| `[Y]` | `index.html`: `data-seats-taken` on the hidden Early Free Access seat component | Actual seats taken. Set this one attribute to an integer 0–500; CSS derives the count and fill. See README. |
| `[TERMS LINK]` | `index.html`: Early Free Access expiry note; all four pages: footer | Approved terms URL, potentially `terms.html` after finalization. |
| `[PRIVACY POLICY LINK]` | All four pages: footer | Approved privacy URL, potentially `privacy.html` after finalization. |
| `[CONTACT EMAIL]` | All four pages: footer | Monitored support/contact email address. |
| `[PRIVACY TEXT]` | `privacy.html`: draft legal body | Final approved privacy policy. Its Google Fonts heading records that the website loads fonts from Google. |
| `[TERMS TEXT]` | `terms.html`: draft legal body | Final approved terms, including the Early Free Access expiry behavior. |

**Product/legal decision:** Early Free Access terms must explicitly say what happens when the free time ends. Both designs currently say “সময়সীমা শেষ হলে অ্যাক্সেস বন্ধ হবে।” Confirm that this is the intended product behavior, how the end time is calculated, and what the user can do afterward. No prices, renewals, or payment promises have been added.

Capacity is resolved to 500; the deadline is 15 January 2027. Current site HTML counts: `index.html` 8; `privacy.html` 4; `terms.html` 4; `404.html` 3 — **19 occurrences, 7 distinct placeholders**. The original references remain unchanged and are not launch inputs.

After filling these values, remove placeholder classes/attributes, replace the draft legal banners with approved content, remove indexing blocks, and pass `npm run check:launch`.
