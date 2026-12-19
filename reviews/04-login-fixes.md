# Story 04 (Login): review fix list

Scope: `tests-ai/login/` (12 files, 14 tests) against `stories/04-login.md` and `specs/04-login.md`.
Status: review only. No test file and no plan file has been edited.

Baseline: 14/14 first run, 70/70 in 5x parallel. Several tests can still pass while login is broken (see per-file notes).

## Decisions

| # | Question | Decision | Effect |
|---|---|---|---|
| 1 | Email case / whitespace | Expect success (case-insensitive, trimmed); `test.fail`; link to the story 03 case-sensitivity finding; add control that the exact email logs in | `email-variants` |
| 2 | Basket after logout | Checked by hand (Milena): an item added while logged in is gone after logout. By design, not a finding. Assert an empty anonymous basket (no `test.fail`) | `session-logout` |
| 3 | Basket-access intent | Assert the user's own basket (heading with the email) | `basket-access` |
| 4 | SQL injection in CI | Both: intended-behaviour `test.fail` with a submission control, plus a separate test asserting the exploit works, named as a finding | `injection-input` |
| 5 | Empty password message | Checked by hand (Milena): a message appears after leaving the field (blur): "Please provide a password." Not a finding. Assert it after blur, plus button disabled | `empty-fields` |
| 6 | Same error for unknown email and wrong password | Intended: prevents user enumeration. Recorded here, not in the plan | none (see "Recorded decisions") |

### Recorded decisions
- **Decision 6.** Unknown email and wrong password both show `Invalid email or password.` This is intended (no user enumeration). `unknown-email` and `wrong-password` should keep asserting the identical text. If a future change makes them differ, that is a regression, not a copy fix.

## Cross-cutting changes

1. **Stale header.** Line 1 says `// spec: specs/plan.md` in 8 files: account-shown, basket-access, email-variants, empty-fields, form-fields, login-success, unknown-email, wrong-password. Change to `// spec: specs/04-login.md`. Why: the plan is `specs/04-login.md`; the stale path breaks traceability.
2. **Positive control for the token watcher.** Every "no token stored" check assumes localStorage/cookie key `token`, and no test ever sees it present. Add the token-present assertion in `login-success` (see below). Why: otherwise a wrong key name makes the absence checks pass forever.
3. **Vacuous URL checks.** `toHaveURL(/#\/login/)` straight after the click passes before the response arrives. Always put it after the error-text wait, or wait for the login response first. Affects unknown-email, wrong-password, retry-after-failure.
4. **Shared login-response wait.** Where a test needs proof the form was submitted, use `page.waitForResponse(r => r.url().includes('/rest/user/login'))`, started before the click. Asserts status 200 (success) or 401 (failure). Why: this is the real submission control; URL and visible text alone are not.
5. **Optional, not required:** move the repeated seed steps (dismiss banner and cookie message) into a fixture. Maintenance only; they currently fail loudly, not silently.

## Per file

### form-fields.spec.ts: accept
- L20: `getByText('Remember me')` is redundant with the checkbox check at L19. Optional: remove.
- L23: optional, assert the registration link `href` contains `register`. Why: it is currently checked by name only.
- Header fix (cross-cutting 1).

### login-success.spec.ts: edit
- L28-30: replace the `.first()` product-button check. Why: `#/search` and the product list are visible to anonymous users, and `.first()` is a positional pick. A login that redirects without authenticating would pass.
- Wait for the login response (cross-cutting 4) and assert status 200.
- Assert the account menu shows the user's email (open `Show/hide account menu`, `Go to user profile` contains email).
- Assert `token` is present in localStorage (storageState). Why: this is the positive control for every "no token" assertion in the suite (cross-cutting 2).
- Header fix.

### account-shown.spec.ts: edit
- L35: `getByRole('menuitem', { name: 'Login' })` `toHaveCount(0)` has no control. It only works because the logged-out item's name is "Go to login page" and role-name matching is a case-insensitive substring. Use the exact name `Go to login page`.
- Add a logged-out control in the same test, before registering and logging in: open the menu and assert `Go to login page` is visible. Why: proves that locator can match, so `toHaveCount(0)` afterwards means something.
- L31 and L34 are fine.
- Header fix.

### basket-access.spec.ts: edit (Decision 3)
- L31-32: replace with an assertion that the basket heading shows the user's own email (`Your Basket (<email>)`). Why: `#/basket` opens for anonymous users, so the current URL check passes even if login is broken. It is the only version that proves something.
- Drop L32 (`not.toHaveURL(/#\/login/)`): it is redundant after `toHaveURL(/#\/basket/)`.
- Optional control: the heading text must not contain `anonymous`.
- Header fix.

### wrong-password.spec.ts: edit
- L28: vacuous, and it precedes the error wait. Move after L31 (error visible) or replace with the response wait.
- Wait for the login response and assert status 401. Why: proves the failure came from the server rejecting the credentials, not from a test mistake.
- L41-45: keep the token and cookie absence checks, and rely on the token-present assertion in `login-success` (cross-cutting 2).
- L36-38: good, the `Go to login page` visibility check is the control for the absent profile item. Keep.
- Decision 6: keep the exact text `Invalid email or password.`
- Header fix.

### unknown-email.spec.ts: accept (nit)
- L21: move `toHaveURL` after the error assertion at L24 (cross-cutting 3).
- Decision 6: the text must stay identical to `wrong-password`.
- Header fix.

### empty-fields.spec.ts: edit (Decision 5)
- After L26, also fill the password and assert `#loginButton` `toBeEnabled()`. Why: L23 and L29 assert `toBeDisabled()`; without a control they would pass if the button were always disabled. Restore the empty password after the control if step 2 continues.
- Add an empty-password step: with a valid email filled, click into Password, leave it empty, then leave the field (blur, e.g. click the email field). Assert the message `Please provide a password.` is visible and the Log in button is disabled. Why: Decision 5, checked by hand; the message only appears after leaving the field, so the test must blur.
- Header fix.

### email-variants.spec.ts: edit (Decision 1)
- L46, L52, L58: the tests pin rejection from the "Observed:" comments. Change to expect login to succeed for upper-case, lower-case and trimmed (`  email  `) variants, and mark each with `test.fail`. Reference the story 03 finding (case-different emails register as separate accounts) in the `FINDING` note and in the annotation description.
- Add the control before the variant attempt: the exact registered email logs in. Why: without it, a rejection could come from a setup problem or typo rather than case handling.
- L13-18: `expectRejected` is no longer used for the variants. Replace with a success check (login response 200, account menu shows the email) and delete the now-dead helper.
- L14: the `loginButton` visibility check was a weak "not blank" check; it goes with the helper.
- L31: replace the `replace(/[a-f]/g, (c, i) => …)` expression with an explicit mixed-case literal prefix plus the uuid, e.g. `` `MixedCase-${randomUUID()}@Example.com` ``. Why: the index callback is hard to read and adds nothing.
- Important: `test.fail` passes on any failure. Split into a plain control test (exact email logs in) and `test.fail` variant tests, so a broken setup shows as a failure of the control, not as an "expected" failure.
- Header fix.

### password-visibility.spec.ts: accept
- L29: `toHaveValue(secret)` is true whether the field is masked or not. Delete or keep as harmless. The real check is the `type` attribute at L28.

### retry-after-failure.spec.ts: edit
- L35: vacuous; place after the error wait, or use the 401 response wait.
- L42: only checks the URL. Wait for the 200 login response and assert the account menu shows the email. Optionally assert the error text is gone. Why: `#/search` alone does not prove authentication.

### session-logout.spec.ts: edit (Decision 2)
- Split into two tests: (a) session persists on reload, (b) logout ends the session. Why: the test bundles two behaviours, so a failure in the first hides the second.
- (a): L39 `toHaveURL(/#\/search/)` after reload is redundant; remove.
- (b): remove `page.keyboard.press('Escape')` (L55); the Logout click closes the menu, and the key press is a timing dependency.
- (b): while logged in, add a named product to the basket (not via `.first()`) and assert the basket shows it. This is the positive control: without it, "empty basket after logout" is trivially true.
- (b): after logout, open `#/basket` and assert heading `Your Basket (anonymous)` and **no** row for the product added while logged in. No `test.fail`: Decision 2, checked by hand, the item is removed on logout.
- (b): L47-50 are fine (`Login` visible in the menu is the control for the absence checks). Optional: assert `token` is gone from localStorage after logout, placed before the basket check.

### injection-input.spec.ts: edit (Decision 4)
Two tests in this file.
1. **Intended behaviour, `test.fail`** (keep the current assertions L28-33):
   - Before the intended assertions, wait for the login response (cross-cutting 4) as the submission control, so the test cannot "fail as expected" because the form was never submitted.
   - L33: add a control that the menu is open (`Go to login page` visible) before asserting `Go to user profile` has count 0.
   - Keep the `test.fail` reason text, and add a comment that `test.fail` passes on any failure, so the control above is required.
2. **Separate finding test** named `FINDING: SQL injection logs in as admin`: submit `' OR 1=1--`, assert the login response is 200, `token` is present in localStorage, and the account menu shows `admin@juice-sh.op`. It passes while the vulnerability exists and fails when it is fixed. When fixed, delete this test and remove `test.fail` from the first.

Suite stays green while the finding is open.

## Suggested order of work
1. Cross-cutting items 1-4 (trivial and mechanical).
2. `login-success` first, since the other tests rely on its token control.
3. `basket-access`, `account-shown`, `wrong-password`, `retry-after-failure`, `empty-fields`.
4. `email-variants`, `injection-input`, `session-logout`.

## Expected result
- About 17-18 tests (new: SQL-injection finding test, session-logout split, email-variants control test, empty-password step).
- `test.fail` tests: email variants (3), injection intended-behaviour test. All must report "expected failure", not "unexpected pass".
- Verify: `--retries=0`, then 5x parallel.