# Owner decisions before launch

Free access for everyone runs until 15 January 2027 23:59 IST or until 500 seats are taken, whichever is earlier; there is no per-user free-day count. The approved Telegram group/channel links, 500-seat capacity, 15 January 2027 deadline, developer identity, contact email and legal-page destinations are resolved. All Telegram links use `target="_blank" rel="noopener noreferrer"`. See `reference/legal/WEBSITE_SOURCE_NOTES.md` for the owner's current facts and their precedence over older app drafts.

## Remaining ordinary placeholders

| Marker | Location | Decision |
| --- | --- | --- |
| `[Y]` | `index.html`: single `data-seats-taken` attribute | Actual seats taken, 0–500. Count and bar are hidden while unknown; configure only this attribute as described in README. |

## Legal pages

`privacy.html`, `terms.html` and `account-deletion.html` have no open `[CONFIRM]` items. All 12 former decisions were resolved by the owner on 9 December 2026 and are written into the pages in both languages (version 1.0 beta, effective 9 December 2026):

| Decision | Resolved as |
| --- | --- |
| Effective date | 9 December 2026, version 1.0 (beta) |
| Support ID | App Profile page, "আপনার ID" (MA-XXXXXXXX) with a "কপি" button |
| Account deletion time | Completed within 30 days of the request at most |
| Device and session records | Deleted with the account, except what law or security/fraud prevention requires |
| Retention | Nothing kept longer than needed; platform logs follow the service providers' own retention |
| Processing regions | Supabase, Cloudflare and Google may process data on servers outside India |
| Rights and consent withdrawal | Email contact.mastermosai@gmail.com from the registered email; reply within 30 days |
| Breach | Users notified as the law requires; CERT-In informed within 6 hours where required |
| After the free period | Announced in the app and on the site before it ends; no charge for Early Free Access |
| Content licence | SG SOFTLAB and licensors own it; personal, non-commercial, non-transferable licence |
| Liability | Limited to the extent the law allows; mandatory exceptions remain |
| Governing law | Indian law; courts at Kolkata, West Bengal |

`scripts/check.mjs` fails if any `[CONFIRM]` or draft wording returns to these pages, or if a page lacks its version line, effective date, both language blocks, the `#bn`/`#en` anchors or the language switch.

## Counts

| Site page | Ordinary placeholders | CONFIRM occurrences |
| --- | ---: | ---: |
| `404.html` | 0 | 0 |
| `account-deletion.html` | 0 | 0 |
| `index.html` | 1 | 0 |
| `privacy.html` | 0 | 0 |
| `terms.html` | 0 | 0 |

Total: **1 ordinary placeholder occurrence** (`[Y]`) and **0 CONFIRM occurrences**. Source exports, source legal drafts and ignored screenshot originals are not launch inputs.

Keep `noindex` and `robots.txt` Disallow until launch; the legal pages need owner/legal sign-off before launch, then pass `npm run check:launch`.
