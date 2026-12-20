# Story 10 review: Change password

Reviewed `tests-ai/10-change-password/` (10 files) against `specs/10-change-password.md` and `stories/10-change-password.md`, using `prompts/reviewer.md`. No test files were edited. I did not run the tests; this is a read-only review.

Story acceptance criteria:
1. When logged in, I can change my password from account settings.
2. I enter the current password, then the new one twice.
3. After the change, the new password logs in and the old one does not.

## Summary

| File | Verdict | Main issue |
|---|---|---|
| navigate.spec.ts | edit | UI registration; no assertion that login succeeded before the menu clicks |
| happy-path.spec.ts | edit | UI registration; the final assertion would also pass if the logout had not happened |
| old-password-rejected.spec.ts | edit | UI registration; "Logged out" is not actually asserted |
| wrong-current.spec.ts | edit | UI registration only; the assertions are good |
| mismatch.spec.ts | edit | UI registration only; the assertions are good |
| validation.spec.ts | edit | UI registration; 40-char boundary and error-clears are not asserted; four behaviours in one test |
| same-password.spec.ts | edit | Pins current app behaviour instead of a requirement (see Q4); UI registration |
| repeat-change.spec.ts | edit | Asserts correct behaviour that the NOTE says fails; needs `test.fail`/`fixme` plus an annotation (see Q3); UI registration |
| special-chars.spec.ts | edit | Same as repeat-change; one password bundles many special characters (see Q3); UI registration |
| unauthenticated.spec.ts | reject | The absence assertions cannot fail (wrong locator names, see below); the test has no real target user |

Plan paths say `tests-ai/change-password/...` but the files live in `tests-ai/10-change-password/`. The names match, so this is cosmetic.

---

## Answers to the five questions

### 1. Registration through the UI form

Nine of the ten files register through the form. Only `unauthenticated.spec.ts` doesn't, because it never creates a user.

These files all repeat the same block: `/#/register`, three fills, click the combobox `'Selection list for the'`, click the option `"Mother's maiden name?"`, fill the answer, click "Button to complete the registration", then log in through the form.

| File | Registration lines |
|---|---|
| navigate.spec.ts | 17-25 |
| happy-path.spec.ts | 18-26 |
| old-password-rejected.spec.ts | 18-26 |
| wrong-current.spec.ts | 18-26 |
| mismatch.spec.ts | 18-26 |
| validation.spec.ts | 17-25 |
| same-password.spec.ts | 17-25 |
| repeat-change.spec.ts | 19-27 |
| special-chars.spec.ts | 18-26 |

Why it is fragile: the combobox is clicked immediately, but the security-question options load after the page opens. The option click races that load. `05-checkout/helper.ts` (`registerViaUi`, line 77-81) handles this with a `toPass()` retry. None of these files do.

The helper is at `tests-ai/05-checkout/helper.ts`, not `tests-ai/checkout/`. `08-product-reviews/helper.ts` has the same functions.

Both existing `createUser` functions hardcode the password `Passw0rd!123` and take no password argument. These tests need `Old12345!`, because the plan fixes it and the "old password rejected" assertions use it. The helper can't be reused as-is. Either add an optional `password` parameter to `createUser`, or write a local variant in the new helper. The same `/api/Users` POST without a security question returned 201 for the checkout tests.

The checkout `loginViaUi` also can't be used for the failure paths. It asserts a 200 response and `not.toHaveURL(/#\/login/)`, so it only suits the successful setup login. The failed-login steps need inline form fills.

### 2. Duplicated code that belongs in one helper

Counts are from grep across the 10 files.

| Copied step | Files | Suggested helper |
|---|---|---|
| Dismiss welcome banner and cookie message | 10 | `dismissBanners` (exists in checkout and product-reviews helpers) |
| Register through UI, then log in through UI (about 12 lines) | 9 | `setupLoggedInUser(page, request, password = OLD)` using the API |
| Unique email built from `Date.now()` and `Math.random()` (prefix differs per file) | 9 | Fold into `createUser` and use `randomUUID` like the other helpers |
| Change Password page locators (current, new, repeat, "Button to confirm the change") | 10 | `openChangePassword(page)` returning the four locators |
| Goto page, fill three fields, click Change | happy, old-password, wrong-current, same, special, repeat (twice) | `changePassword(page, { current, next, repeat })` |
| Success text `'Your password was successfully changed.'` | 6 files, 7 uses | `const CHANGED = ...` or `expectChanged(page)` |
| Logout via account menu then `page.goto('/#/login')` | 6 (happy, old-password, wrong-current, same, special, repeat) | `logout(page)` |
| Login form locators and attempt (email, password, `Login`) | 9 | `attemptLogin(page, email, password)` that does not assert the outcome, plus `expectLoginRejected(...)` for `'Invalid email or password.'` |
| Constants `Old12345!`, `New12345!`, `Smith` | 9 | exported constants |

A single `helper.ts` in `10-change-password/` would cut each file by about 25 lines. Per-file differences would remain: the password values and the assertions.

### 3. NOTE comments on observed bugs

I did not judge whether the bugs are real.

**repeat-change.spec.ts**, NOTE at lines 62-63, assertion at lines 64-67.
- **What it asserts:** After the second change (New12345! to Newer12345!) in the same session, the success text is visible and all three fields are empty. Later it expects Old and New to be rejected and Newer to log in.
- **What the note claims:** On the live app the second change in the same session is rejected with `'Current password is not correct.'`. The note says the session still validates against the original password.
- **Consequence:** As written, this test fails on the live app at line 64. The remaining assertions (old and new rejected, newer works) are never reached, so they are unverified.
- **Suggested fix:** The file has no `test.fail()`/`test.fixme()` and no annotation, so a red result is indistinguishable from a regression. Mark it expected-fail with a linked finding, and move the NOTE text into the annotation.

**special-chars.spec.ts**, NOTE at lines 43-44, assertion at line 45.
- **What it asserts:** Changing to `P@ss w0rd!#%&<>"` shows the success text, and after logout, login with that exact password reaches `#/search`.
- **What the note claims:** The live app rejects the change with `'New and repeated password do not match.'`, because the new password is sent unencoded in the query string and `#` and `&` truncate it.
- **Consequence:** As written, this fails at line 45. The login assertions are not reached.
- **Suggested fix:** Same as above. Also, one password mixes space, `@`, `!`, `#`, `%`, `&`, `<`, `>`, `"`. Even on a green run it couldn't show which character matters, and now it can't show which one breaks. Parametrise, one character class per case, so the failing class is visible. The note names `#` and `&`.

### 4. Scenario 7 (new password same as current)

It records the app's behaviour and does not assert a requirement.

- The plan's expectation is: "Record actual behavior (accepted or rejected)... Flag as a finding if silently accepted." The story has no requirement on this.
- `same-password.spec.ts:38-39` comments `FINDING: the app silently accepts...` and then hard-asserts `'Your password was successfully changed.'`. That pins the current behaviour. If the app starts rejecting reuse, the test fails, even though that would arguably be better.
- The "login with Old12345! afterward works" assertion passes whether the change was accepted or rejected, because the password is the same either way. It proves nothing about the change.
- So the only thing the test discriminates on is the success text.
- Suggested fix: decide whether reuse should be rejected. If yes, assert the rejection and expect the test to fail today. If undecided, drop the hard assertion and record the observed outcome as an annotation or `test.info()` note. Under the plan's wording, a characterisation test should not fail on either outcome.

### 5. Session state after a successful change

No test asserts it, and the plan has no scenario for it. Whether the user stays logged in or is logged out is covered only by accident.

- Six files click "Show/hide account menu" and then the "Logout" menuitem right after the success message (`happy-path.spec.ts:49-50`, `old-password-rejected.spec.ts:39-40`, `same-password.spec.ts:42-43`, `special-chars.spec.ts:48-49`, `repeat-change.spec.ts:70-71`, `wrong-current.spec.ts:43-44`, the last without a change).
- Clicking "Logout" implies the user is still logged in, because the menuitem only exists for a logged-in user. That is an incidental side effect, not an assertion. If the app started logging users out after a change, those clicks would time out with an unrelated message.
- `repeat-change.spec.ts` navigates to the form again and fills it, which also relies on the session persisting. Per the NOTE, the second change fails in that same session.
- "Logged out" at `old-password-rejected.spec.ts:42-44` is checked by `goto('/#/login')` and a visible `Login` heading. That heading is visible whether or not the user is logged out, so it's not a real check.
- Related weak spot: `happy-path.spec.ts:57-58` checks that the user's email is in the account menu after the new-password login. If the logout had silently failed, the old session would show the same email, so this does not prove the new password worked. Assert the login response (200) or `Logout` having cleared the session first.
- Suggested addition: one small test (or step in happy-path) that, right after the success message, asserts the account menu still shows the user's email and `Logout`, or asserts the opposite if that is the intended behaviour. This needs a product decision, since the story is silent.

---

## Per-file findings

### navigate.spec.ts: edit
- Lines 17-25: UI registration (Q1).
- Line 28-30: no wait or assertion that login succeeded before opening the account menu. Other files assert `toHaveURL(/#\/search/)`. Add the same check, otherwise a failed login shows up as a menu timeout.
- The assertions themselves match plan 1.1: URL, heading, three fields, button disabled.
- Fix: replace setup with the helper and assert login.

### happy-path.spec.ts: edit
- Lines 18-26: UI registration.
- Line 57-58: email in the account menu does not prove the new password was used (Q5).
- Assertions for steps 1 and 2 are correct. Good use of `toBeEnabled` before the click.
- Fix: replace setup, and wait for the login response or assert the logged-out state before logging in.

### old-password-rejected.spec.ts: edit
- Lines 18-26: UI registration.
- Line 42-44: "Logged out" is not asserted (Q5).
- Lines 55-56 reject old password, and lines 59-63 accept new. The positive control for the rejection is present, so the rejection assertion can't pass trivially. This covers story criterion 3.
- Fix: replace setup, and replace the heading check with something that only holds when logged out.

### wrong-current.spec.ts: edit
- Lines 18-26: UI registration.
- Assertions are sound: error shown, then new password rejected, old password still works. The order (new first, then old) is right.
- Fix: replace setup only.

### mismatch.spec.ts: edit
- Lines 18-26: UI registration.
- Good positive control: step 1 shows the error and a disabled button, step 2 hides the error and enables the button, so `toBeHidden` at line 53 can match.
- Fix: replace setup only.

### validation.spec.ts: edit
- Lines 17-25: UI registration.
- Four behaviours bundled in one test (empty, 3-char, 4/5-char boundary, 40-char, empty current). A failure in step 2 hides steps 3 and 4.
- Lines 66-68: the 40-char limit is checked by input truncation only. The plan says "max length of 40 enforced". There's no assertion that exactly 40 chars is accepted (button enabled, with a matching repeat). The current check would also pass if the limit were 39.
- Line 61-63: the 5-char case asserts the button is enabled but not that the length error is gone, and at line 57 the same error locator is asserted with `.first()`, which would match the earlier error.
- Line 70-76: the final `toBeDisabled` has no preceding `toBeEnabled` immediately before the clear at line 73, so it is the only evidence of the empty-current rule. Add the enabled assertion first, as a control.
- The plan also asks for an empty-new-with-current-filled check, which is at line 43-44 only for the button.
- Fix: split into separate tests per rule, add the 40-char accept case, and assert the length error disappears at 5 chars.

### same-password.spec.ts: edit
- Lines 17-25: UI registration.
- Q4: pins current behaviour, and the login assertion cannot fail either way.
- Fix: see Q4.

### repeat-change.spec.ts: edit
- Lines 19-27: UI registration.
- Q3: the test fails at line 64 per its own NOTE, which hides the later assertions.
- Also bundles two behaviours (two consecutive changes, plus field clearing after each). Split field clearing into its own check.
- The `for (const rejected of ...)` loop at line 73-80 is good: both old passwords are rejected, and the final login proves the controls.
- Fix: mark expected-fail with a linked finding and split the field-clearing check.

### special-chars.spec.ts: edit
- Lines 18-26: UI registration.
- Q3: fails at line 45 per its NOTE.
- Fix: parametrise by character, and mark expected-fail where known.

### unauthenticated.spec.ts: reject
- **The absence assertions cannot fail.** Lines 32-33 use `toHaveCount(0)` on `menuitem` names `/Privacy & Security/` and `/Change Password/`. The logged-in menu items are actually named `'Show Privacy and Security Menu'` and `'Go to change password page'` (see `navigate.spec.ts:32-33`). The first has "and", not "&", and the second is lowercase with a case-sensitive regex. Neither regex matches those names, so the count is 0 even if the entries were present. The "Go to login page" positive control at line 31 proves the menu opened, not that these locators can match.
- **The test has no target user.** It submits the form with `Old12345!` for an account that doesn't exist, in a session with no login. The server rejecting that request says nothing about whether an unauthenticated request could change a real user's password. Create a user via the API, then attempt the change while logged out, and assert afterwards that the user's password is unchanged (the old password still logs in).
- Line 25: `getByRole('alert')` `toBeVisible()` accepts any alert, not specifically the rejection. The comment says the text is `"[object Object]"` but doesn't assert it. As written it is only a weak check that something is shown.
- Line 23: `toBeHidden` on the success text has a weak positive control, since that text is never shown in this file. The alert at line 25 partly covers it.
- The plan allows "redirected to login or the form cannot be used". The test records the observed behaviour (form rendered, no redirect) in a comment but asserts neither.
- Fix: use the real menuitem names for the absence checks, with a logged-in positive control proving they match, and add the unchanged-password check for a real user.

---

## Cross-cutting

- **Coverage of the story:** All three acceptance criteria are covered at least once: happy-path (1, 2, 3 for new), old-password-rejected (3 for old), mismatch/validation/wrong-current (2). No test covers the session-state question (Q5), which the story doesn't specify.
- **Assertions that follow the app, not the requirement:** `same-password.spec.ts` (Q4). `unauthenticated.spec.ts` records observed behaviour in comments but doesn't assert it.
- **Known failing tests:** `repeat-change` and `special-chars` would fail on the live app by their own notes, and neither is marked. Until they are, the folder cannot show a green run without edits.
- **Robustness:** Role-name locators are used throughout, which is good. The truncated combobox name (`'Selection list for the'`) is the one fragile locator, and it goes away with the API setup. Emails are unique per run, so there are no data collisions. The 10-file folder would run fully parallel, so the API helper's `randomUUID` emails are the safe choice.
