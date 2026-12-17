# Baseline: human-steered tests

The before-measurement for the agent comparison in Stage 4.

**What "human-steered" means here:** I decide what to test and how. AI assists with writing the code, and I review, run and fix every test. Stage 3 compares this with agents that decide on their own from user stories.

**Rules**
- Time runs from starting a test until it passes locally, including debugging.
- Flake rate is measured on the whole suite with `--retries=0`.
- All tests are written before the suite is measured.

## Tests

| # | File | Test | Type | Setup | How written | Minutes | Notes |
|---|---|---|---|---|---|---|---|
| 1 | search.spec.ts | Search shows matching products and hides others | Focused | None | Human-steered, AI-assisted | | |
| 2 | basket.spec.ts | Visitor can add a product to the basket | Focused | None | Human-steered, AI-assisted | | |
| 3 | register.spec.ts | New user can register | Focused | None | Human-steered, AI-assisted | | |
| 4 | register.spec.ts | Registration is blocked when passwords do not match | Negative | None | Human-steered, AI-assisted | | Validation only appears after leaving the field |
| 5 | login.spec.ts | Registered user can log in | Focused | User created through the API | Human-steered, AI-assisted | | First API setup |
| 6 | login.spec.ts | Login with wrong password is rejected | Negative | User created through the API | Human-steered, AI-assisted | | Error message doesn't reveal whether the email exists |
| 7 | checkout.spec.ts | Visitor → register → purchase | Journey | None, on purpose | Codegen + human-steered cleanup | | About half the recorded lines were noise |

## Testing decisions I made

These are the judgement calls behind the suite. In Stage 4, each agent-generated suite is checked against this list.

| Decision | Why |
|---|---|
| Test the visitor journey (add to basket **before** registering) | That's how real customers shop; it also checks the basket survives registration and login |
| One journey test plus small focused tests | Journey proves the whole flow; focused tests show exactly what broke |
| Include negative cases (mismatched passwords, wrong login) | A suite that only checks happy paths misses the most common user errors |
| Negative tests isolate one cause, checked by breaking the test on purpose | Otherwise a negative test can pass for an unrelated reason |
| Assert that non-matching products are **not** shown | Without it, a broken search that shows everything would still pass |
| Assert on specific elements (basket **row**, account menu item), not text anywhere on the page | Page text matched the wrong element and gave a false pass or a strict-mode error |
| Create login users through the API | Faster and less flaky than registering through the UI for every test |
| Skip popups with cookies in a fixture | One place to maintain instead of clicks in every test |
| Wait for real state (URL, API response), never fixed sleeps | Sleeps are slow and still flaky |
| Unique test data per run (`crypto.randomUUID()`) | Parallel runs collide otherwise |

## Suite flake measurement

| Date | Command | Workers | Runs | Passed | Failed | Flake rate | Notes |
|---|---|---|---|---|---|---|---|
| 2026-12-17 | `npx playwright test --repeat-each=10 --retries=0` | 5 (local) | 70 | 70 | 0 | 0% | Whole suite 51s wall-clock |
| | Same, in CI | 1 | 70 | | | | |

## Run time per test (local, 10 runs each)

| # | Test | Avg | Range |
|---|---|---|---|
| 1 | Search | 0.8s | 0.5–1.4s |
| 2 | Basket (visitor) | 1.6s | 0.8–3.7s |
| 3 | Register (UI) | 1.5s | 0.9–2.8s |
| 4 | Register blocked | 0.8s | 0.5–1.3s |
| 5 | Login (user via API) | 1.0s | 0.5–2.6s |
| 6 | Login wrong password | 1.0s | 0.4–2.6s |
| 7 | Journey | 14.5s | 12.7–16.7s |

The journey takes about 10× longer than any focused test. The first run of each test is the slowest (warm-up).

## Test #7 stabilisation history

| Run | Command | Result | Cause found |
|---|---|---|---|
| 1 | `checkout --repeat-each=5 --retries=0` | 0/5 | Security-question dropdown empty: questions load from the API after the page opens |
| 2 | Same | 1/5 | Duplicate emails: `Date.now()` gave the same value in parallel workers |
| 3 | Same | 5/5 | — |

## Time to write

| Scope | Time | Tests | Avg per test | Notes |
|---|---|---|---|---|
| Whole suite | 52 min 56 s | 7 | ~7.6 min | One stopwatch run, debugging and stabilisation included; not split per test |

## Problems found while writing tests

| Date | Test | What happened | Cause | Fix |
|---|---|---|---|---|
| 2026-12-17 | Setup | WebKit failed: `Unknown setting: PushAPIEnabled` | Browser build didn't match the Playwright version | Run Chromium only for now |
| 2026-12-17 | CI | First CI run failed | No Juice Shop in CI and no `BASE_URL` | Juice Shop as a service container, `BASE_URL` set in the workflow |
| 2026-12-17 | #7 | Codegen recording full of noise | Popup clicks, CapsLock presses, CSS field clicks, typo fixes, exploring | Cleaned up, swapped in role-based locators |
| 2026-12-17 | #7 | Basket assertion passed but Checkout button not found | Cart clicked 29ms after Login, during the redirect; `getByText` matched the product list | Wait for URL after navigation; assert the basket **row** |
| 2026-12-17 | #7 | Dropdown didn't open; 0/5 in parallel | Security questions load from the API after the page opens | `waitForResponse` on the questions endpoint before using the dropdown |
| 2026-12-17 | #7 | Registration rejected; 1/5 in parallel | Same email generated in parallel workers | `crypto.randomUUID()` for test emails |
| 2026-12-17 | #5 | Login check failed 5/5: strict mode violation | Email appears in both the side nav and the account menu | Scoped assertion to the "Go to user profile" menu item |
| 2026-12-17 | #4 | "Passwords do not match" not found 5/5 | Error only appears after leaving the field; `fill()` stays in it | `.blur()` after filling; confirmed by hand |
| 2026-12-17 | #4 | Disabled-button check passed for the wrong reason | Form was incomplete (no security question), so the button was disabled anyway | Fill every other field validly; mutation check confirmed the test fails when passwords match |
| 2026-12-17 | #3 | "New user can register" disappeared from the suite | Replaced instead of kept while pasting a fix into the same file | Restored; caught by counting runs in the report (70 vs 80) |

## Known debt

- The security-question wait exists in both `register.spec.ts` (helper) and `checkout.spec.ts` (inline). Move it into `fixtures.ts`.