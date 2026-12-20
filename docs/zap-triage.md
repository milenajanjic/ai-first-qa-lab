# ZAP baseline triage
 
<!-- DRAFT: decisions and reasons are suggestions. Check each one and rewrite the reasons in your own words before committing. -->
 
## Scan
 
| | |
|---|---|
| Tool | ZAP 2.17.1, baseline scan (passive: it reads responses, it does not attack) |
| Target | Juice Shop in CI, `http://localhost:3000` |
| Run | 2026-12-20, report only (`fail_action: false`) |
| Coverage | 93 URLs, all GET, no API endpoints. The standard spider sees little of a single-page app. |
 
## Alerts
 
Decision values: **WARN** (known, accepted for this lab, stays visible in every report), **IGNORE** (no security relevance here), **FAIL** (breaks CI).
 
Juice Shop is deliberately insecure and will not be fixed, so known alerts cannot be FAIL: CI would stay red forever. They are WARN with a reason. The gate is for alert types that are not on this list.
 
| ID | Alert | Risk | Where | Relevant here? | Decision | Reason |
|---|---|---|---|---|---|---|
| 10038 | Content Security Policy header not set | Medium | All pages, `/ftp` | Yes | WARN | No second line of defence against XSS. The search XSS from story 01 would be blocked or limited by a CSP. Known, cannot be fixed in a third-party app. |
| 10098 | Cross-domain misconfiguration (`Access-Control-Allow-Origin: *`) | Medium | Root, static files, `robots.txt`, `sitemap.xml` | Yes, limited | WARN | Any site can read public responses. Browsers still protect logged-in data. It matters here because public data includes the `/ftp` files found manually. |
| 90004 | Cross-Origin-Embedder-Policy / Cross-Origin-Opener-Policy missing | Low | 5 pages | Low | WARN | Missing isolation headers. Hardening, no direct exploit seen. |
| 10110 | Dangerous JS functions (`bypassSecurityTrustHtml(`) | Low | `main.js`, one chunk | Yes | WARN | Angular's XSS protection switched off on purpose. Likely mechanism behind the story 01 search XSS. Stage 5 test will cover the effect. |
| 10109 | Modern web application | Info | Root | No (tool hint) | IGNORE | Says the client spider would explore more. Acted on: second run with the AJAX spider (`-j`). |
| 10049 | Storable and cacheable / storable but non-cacheable content | Info | `robots.txt`, static files | No | IGNORE | Only public, non-personal files. |
 
## Not reported by ZAP, found manually
 
ZAP visited these URLs (they are in its URL list) but raised no alert. Each was checked by hand without logging in, and each becomes a `test.fail` FINDING test in the security tests.
 
| Finding | Evidence | Planned test |
|---|---|---|
| Error page leaks a stack trace | `/ftp/coupons_2013.md.bak` returns 403 with framework and version (Express ^4.22.1), install path, internal file names and line numbers | A forbidden file returns an error without stack-trace lines |
| Directory listing on `/ftp` | Lists `incident-support.kdbx`, `package-lock.json.bak`, `encrypt.pyc`, `coupons_2013.md.bak`, `quarantine/` with sizes and dates | `GET /ftp` returns no file list |
| Confidential document readable without login | `/ftp/acquisitions.md` is marked "confidential, do not distribute" and describes planned acquisitions with stock-market impact | `GET /ftp/acquisitions.md` without login returns 401, 403 or 404 |
 
## How this becomes a gate
 
1. Generate a rules file with every rule ZAP knows (`-g`), so nothing is left on a default.
2. Set the alerts above to WARN or IGNORE, with the reason as a comment.
3. Set every other rule to FAIL, so a new kind of problem breaks CI.
4. Run with `-I` (warnings don't fail the run) and `fail_action: true`.
5. Check once that a rule set to FAIL really turns CI red, then undo it.
 
## What this shows
 
<!-- 2-3 sentences in your words: e.g. that the scanner covered headers and client code quickly, but the three most serious findings came from looking at what it collected. -->
 