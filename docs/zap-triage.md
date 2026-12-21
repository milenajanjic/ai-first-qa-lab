# ZAP baseline triage
 
<!-- DRAFT: decisions and reasons are suggestions. If you already rewrote parts of the first version in your own words, keep your wording and only add what is new here (run 2, new alerts, new manual findings). -->
 
## Scans
 
Both runs: ZAP 2.17.1, baseline scan (passive: it reads responses, it does not attack), Juice Shop in CI at `http://localhost:3000`, report only (`fail_action: false`).
 
| | Run 1: standard spider | Run 2: plus AJAX spider (`-j`) |
|---|---|---|
| Date | 2026-12-20 | 2026-12-21 |
| Endpoints on Juice Shop | 93 | 164 |
| Methods | 100% GET | 97% GET, 2% POST |
| API responses (JSON) | none | 7%, e.g. `/rest/products/search`, `/rest/admin/application-configuration` |
| Alerts (High / Medium / Low / Info) | 0 / 2 / 3 / 3 | 1 / 4 / 7 / 4 |
| Duration | <!-- fill in --> | 3 min |
 
The standard spider sees little of a single-page app. The AJAX spider drives a browser through the app and found the API endpoints. **Run 2 is the configuration kept for CI.**
 
Run 2 also lists GitHub sites in the report. ZAP did not attack them: the browser loaded resources from the GitHub links in Juice Shop's menu. All alerts are on `localhost`.
 
## Alerts
 
Decision values: **WARN** (known, accepted for this lab, stays visible in every report), **IGNORE** (informational, or a verified false positive with no security meaning here), **FAIL** (breaks CI).
 
Juice Shop is deliberately insecure and will not be fixed, so known alerts cannot be FAIL: CI would stay red forever. Security rules stay WARN even when today's instance is harmless, so a real case on another page would still show up. IGNORE is only for informational alerts and verified false positives.
 
| ID | Alert | Risk | Where | Relevant here? | Decision | Reason |
|---|---|---|---|---|---|---|
| 10028 | Off-site redirect | High | `/redirect?to=https://github.com/...` | Not for a simple case | WARN | Checked by hand: `/redirect?to=https://example.com` returns 406 "Unrecognized target URL", so there is an allow-list. A bypass was not tested. Kept as WARN so a real open redirect elsewhere still shows. |
| 10038 | Content Security Policy header not set | Medium | All pages, `/ftp` | Yes | WARN | No second line of defence against XSS. The search XSS from story 01 would be blocked or limited by a CSP. |
| 10098 | Cross-domain misconfiguration (`Access-Control-Allow-Origin: *`) | Medium | Root, static files, `robots.txt`, `sitemap.xml` | Yes, limited | WARN | Any site can read public responses. Browsers still protect logged-in data. It matters here because public data includes the `/ftp` files and the admin configuration found manually. |
| 10020 | Missing anti-clickjacking header | Medium | `socket.io` only | Low | WARN | Only on socket.io responses, which are not pages that can be framed. |
| 3 | Session ID in URL rewrite | Medium | `socket.io/?sid=...` | Low | WARN | `sid` is socket.io's connection ID, not a login token. |
| 90004 | Cross-Origin-Embedder-Policy / Cross-Origin-Opener-Policy missing | Low | 5 pages | Low | WARN | Hardening, no direct exploit seen. |
| 10110 | Dangerous JS functions (`bypassSecurityTrustHtml(`) | Low | `main.js`, `about.component`, one chunk | Yes | WARN | Angular's XSS protection switched off on purpose. Likely mechanism behind the story 01 search XSS. |
| 10063 | Permissions-Policy header not set | Low | `socket.io` | Low | WARN | Hardening. |
| 2 | Private IP disclosure | Low | `/rest/admin/application-configuration` | Yes, but misnamed | WARN | The IP is minor. The real problem on this endpoint is what else it returns without login (see manual findings). |
| 10021 | X-Content-Type-Options header missing | Low | `socket.io` | Low | WARN | Hardening. |
| 10096 | Timestamp disclosure (Unix) | Low | Product data | No | IGNORE | False positive: the numbers are Steam Workshop IDs in product descriptions, not timestamps. |
| 10109 | Modern web application | Info | Root | No (tool hint) | IGNORE | Says a browser-based spider would explore more. Acted on with `-j`. |
| 10112 | Session management response identified | Info | `/rest/continue-code` | No | IGNORE | Informational. |
| 10049 | Storable and cacheable / storable but non-cacheable content | Info | `robots.txt`, static files | No | IGNORE | Only public, non-personal files. |
 
## Found manually, not named by ZAP
 
ZAP visited every URL below. It raised no alert for the first three and named the wrong problem for the fourth. Each was checked by hand without logging in, and each becomes a `test.fail` FINDING test in the security tests.
 
| Finding | Evidence | ZAP's view | Planned test |
|---|---|---|---|
| Error pages leak stack traces, app-wide | 403 on `/ftp/coupons_2013.md.bak` and 406 on `/redirect?to=https://example.com` both show framework and version (Express ^4.22.1), install path, internal file names (`fileServer.js`, `redirect.js`, `insecurity.js`) and line numbers | Visited, no alert | Error responses contain no stack-trace lines |
| Directory listing on `/ftp` | Lists `incident-support.kdbx`, `package-lock.json.bak`, `encrypt.pyc`, `coupons_2013.md.bak`, `quarantine/` with sizes and dates | Visited, no alert | `GET /ftp` returns no file list |
| Confidential document readable without login | `/ftp/acquisitions.md` is marked "confidential, do not distribute" and describes planned acquisitions with stock-market impact | Visited, no alert | `GET /ftp/acquisitions.md` without login returns 401, 403 or 404 |
| Admin configuration readable without login | `/rest/admin/application-configuration` returns the full app configuration, including **security-question answers** (used for password reset), deleted products, OAuth client ID with every allowed redirect host and IP, and internal flags | Low, "private IP disclosure" | The endpoint without login returns 401 or 403 |
 
One ZAP alert did not hold up: the only **High** (off-site redirect) is rejected by an allow-list for an arbitrary domain.
 
## How this becomes a gate
 
1. Generate a rules file with every rule ZAP knows (`-g`), so nothing is left on a default.
2. Set the alerts above to WARN or IGNORE, with the reason as a comment.
3. Set every other rule to FAIL, so a new kind of problem breaks CI.
4. Run with `-I` (warnings don't fail the run) and `fail_action: true`.
5. Check once that a rule set to FAIL really turns CI red, then undo it.
 
## What this shows
 
<!-- 2-3 sentences in your words: e.g. that the AJAX spider nearly doubled coverage and found the API, that the scanner's only High was a false positive and its Low hid the most serious finding, and that the four most serious findings came from reading what it collected. -->
 