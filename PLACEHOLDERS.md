# Owner decisions before launch

The approved Telegram group/channel links, 500-seat capacity, 15 January 2027 deadline, developer identity, contact email and legal-page destinations are resolved. All Telegram links use `target="_blank" rel="noopener noreferrer"`. See `reference/legal/WEBSITE_SOURCE_NOTES.md` for the owner's current facts and their precedence over older app drafts.

## Remaining ordinary placeholders

| Marker | Location | Decision |
| --- | --- | --- |
| `[N]` | `index.html`: Early Free Access benefit and both FAQ variants; `terms.html`: Bengali and English Early Free Access sections | Number of free days. It remains a launch blocker. |
| `[Y]` | `index.html`: single `data-seats-taken` attribute | Actual seats taken, 0–500. Count and bar are hidden while unknown; configure only this attribute as described in README. |
| `[CONTACT EMAIL]` | All site footers | Replace with the supplied contact email in Part D. |

## Legal confirmations

All three legal pages are **Draft pending legal review**, version Draft 1.0, last updated 9 December 2026. Their effective date is intentionally unconfirmed. Both language versions remain visible; anchors switch the reading position without JavaScript.

| Exact visible marker | Location |
| --- | --- |
| `[CONFIRM: effective date of the reviewed legal pages]` | [account-deletion.html#deletion-bn-identity](account-deletion.html#deletion-bn-identity), [account-deletion.html#deletion-en-identity](account-deletion.html#deletion-en-identity), [privacy.html#privacy-bn-who](privacy.html#privacy-bn-who), [privacy.html#privacy-en-who](privacy.html#privacy-en-who), [terms.html#terms-bn-identity](terms.html#terms-bn-identity), [terms.html#terms-en-identity](terms.html#terms-en-identity) |
| `[CONFIRM: where users find their support ID]` | [account-deletion.html#deletion-bn-email](account-deletion.html#deletion-bn-email), [account-deletion.html#deletion-en-email](account-deletion.html#deletion-en-email) |
| `[CONFIRM: account deletion completion time]` | [account-deletion.html#deletion-bn-email](account-deletion.html#deletion-bn-email), [account-deletion.html#deletion-en-email](account-deletion.html#deletion-en-email), [privacy.html#privacy-bn-retention](privacy.html#privacy-bn-retention), [privacy.html#privacy-en-retention](privacy.html#privacy-en-retention) |
| `[CONFIRM: server-side device and session record deletion scope]` | [account-deletion.html#deletion-bn-deleted](account-deletion.html#deletion-bn-deleted), [account-deletion.html#deletion-en-deleted](account-deletion.html#deletion-en-deleted), [privacy.html#privacy-bn-retention](privacy.html#privacy-bn-retention), [privacy.html#privacy-en-retention](privacy.html#privacy-en-retention) |
| `[CONFIRM: retention periods for platform logs, support mailbox, de-identified FAQs, admin audit logs and backups]` | [account-deletion.html#deletion-bn-exceptions](account-deletion.html#deletion-bn-exceptions), [account-deletion.html#deletion-en-exceptions](account-deletion.html#deletion-en-exceptions), [privacy.html#privacy-bn-retention](privacy.html#privacy-bn-retention), [privacy.html#privacy-en-retention](privacy.html#privacy-en-retention) |
| `[CONFIRM: current processing regions and international data transfers]` | [privacy.html#privacy-bn-processors](privacy.html#privacy-bn-processors), [privacy.html#privacy-en-processors](privacy.html#privacy-en-processors) |
| `[CONFIRM: consent withdrawal and rights-request process and response time]` | [privacy.html#privacy-bn-rights](privacy.html#privacy-bn-rights), [privacy.html#privacy-en-rights](privacy.html#privacy-en-rights) |
| `[CONFIRM: incident response and user breach-notification procedure]` | [privacy.html#privacy-bn-security](privacy.html#privacy-bn-security), [privacy.html#privacy-en-security](privacy.html#privacy-en-security) |
| `[CONFIRM: free-day start point, deadline time and timezone, and how the limits interact]` | [terms.html#terms-bn-early](terms.html#terms-bn-early), [terms.html#terms-en-early](terms.html#terms-en-early) |
| `[CONFIRM: copyright ownership and personal-use licence scope]` | [terms.html#terms-bn-content](terms.html#terms-bn-content), [terms.html#terms-en-content](terms.html#terms-en-content) |
| `[CONFIRM: liability limit and mandatory statutory exceptions]` | [terms.html#terms-bn-liability](terms.html#terms-bn-liability), [terms.html#terms-en-liability](terms.html#terms-en-liability) |
| `[CONFIRM: governing law and competent courts]` | [terms.html#terms-bn-law](terms.html#terms-bn-law), [terms.html#terms-en-law](terms.html#terms-en-law) |

## Counts

| Site page | Ordinary placeholders | CONFIRM occurrences |
| --- | ---: | ---: |
| `404.html` | 1 | 0 |
| `account-deletion.html` | 1 | 10 |
| `index.html` | 5 | 0 |
| `privacy.html` | 1 | 14 |
| `terms.html` | 3 | 10 |

Total: **11 ordinary placeholder occurrences** and **34 CONFIRM occurrences (12 distinct decisions)**. Source exports, source legal drafts and ignored screenshot originals are not launch inputs.

Keep `noindex` and `robots.txt` Disallow until launch. Resolve the markers, review all legal text, remove draft banners only after review, then pass `npm run check:launch`. The terms must explain how free access ends and how the day limit and deadline interact; no paid continuation or automatic renewal has been promised.
