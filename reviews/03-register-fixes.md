# Story 03 (register): review fix list

Reviewed: `tests-ai/register/` against `stories/03-register.md` and `specs/03-register.md`.
No test files were edited while writing this list. Line numbers refer to the files as first reviewed (commit 57773db).
The reviewer did not run the tests or the app.

**Status of the global changes.** In the previous turn, before this list was written, the global changes below were already applied to all 11 files (not run: app was down, no `tsc`). Everything under "Per file" other than the globals is still to do.

## Global changes (human decision, applied to every file)
1. Navigate with `openRegisterPage(page)`. The popup dismissal clicks come after it. As applied, the old `page.goto('/')` before the popup clicks was removed.
2. Replace every dropdown-opening block, including the `toPass` retries, with `selectFirstSecurityQuestion(page)`.
3. Replace every `Date.now()` email with `uniqueEmail('<prefix>')`.
4. Use relative URLs instead of `http://localhost:3001`.
5. Spec header in every file: `// spec: specs/03-register.md`.

Notes:
- The helper file is `tests-ai/register/helper.ts` (singular). The imports use `./helper`. The decision text said `helpers.ts`.
- `form-fields` cannot use `selectFirstSecurityQuestion` for its step 2, because it must keep the list open to count 14 options. The `toPass` block stays there. A second helper (`openSecurityQuestionList`) would let it follow the global rule. Human to decide.
- `test.fail()` passes when the test fails for any reason. Every `test.fail` test below puts its controls (a positive control, then asserting preconditions) before the one intended assertion, so it can only fail at that assertion.

## Summary

| File | Decision |
|---|---|
| already-customer-link.spec.ts | accept (globals only) |
| form-fields.spec.ts | accept (globals only) |
| password-mismatch.spec.ts | accept (globals only) |
| register-success.spec.ts | edit (globals only) |
| register-then-login.spec.ts | edit (globals only) |
| password-advice.spec.ts | edit |
| duplicate-email.spec.ts | edit + new `test.fail` test |
| empty-form.spec.ts | edit |
| invalid-email.spec.ts | edit |
| password-length.spec.ts | edit, split into 3 tests |
| required-security-fields.spec.ts | edit, split, new `test.fail` test |

## Per file

### already-customer-link.spec.ts: accept
- **Changes:** globals only.
- **Why:** it asserts the `#/login` URL and both login fields, so it fails if the link breaks.

### form-fields.spec.ts: accept
- **Changes:** globals only (see the note above about the list-open block).
- **Why:** positive count of 14 options, first-option text, disabled button and link href all match plan 1.1.

### password-mismatch.spec.ts: accept
- **Changes:** globals only.
- **Why:** the error is shown and then hidden, and Register is disabled and then enabled with the same other fields. That proves the mismatch caused the disabled state.

### register-success.spec.ts: edit
- **Changes:** globals only (`uniqueEmail('user')`, relative URL, `selectFirstSecurityQuestion`).
- **Why:** the assertions are sound (URL, exact snackbar text, button enabled before the click). The only defect was the possible email collision.

### register-then-login.spec.ts: edit
- **Changes:** globals only (`uniqueEmail('user')`, relative URL, `selectFirstSecurityQuestion`).
- **Why:** the assertions are good (`#/search`, account menu contains the email). The collision risk was the only defect.

### password-advice.spec.ts: edit
- **Changes:**
  1. Globals.
  2. Delete the "contains at least 8 characters" assertion (L30).
  3. Also delete the other per-rule text assertions (upper, digit, special, L27–29). Keep one advice line as the toggle indicator (the existing `advice` locator, "contains at least one lower character"). Reading of "only test that the advice toggles", so say if you want the rule lines kept.
  4. Add a comment: advice content is not asserted; see the finding "advice says 8 characters, hint says 5–40".
  5. Keep the hidden, visible, hidden sequence and the form-values-preserved checks.
- **Why:** the "8" contradicts the "5–40" hint and would pin whichever is wrong. The toggle is what the plan asks for, and the hidden, visible, hidden sequence is its own positive control.

### duplicate-email.spec.ts: edit + new test
- **Changes:**
  1. Globals.
  2. In the existing test, after the first registration, assert the success snackbar is visible. This is the positive control for the two `toBeHidden` checks (L36 and L40).
  3. Add a second test, "Duplicate email differing only in case is rejected":
     - Register `const email = uniqueEmail('dup')` and assert the redirect to `#/login` and the snackbar visible (controls).
     - Open the register page again and submit `email.toUpperCase()` with valid data.
     - Intended assertions: the URL stays `#/register`, "Email must be unique" is shown, and no success snackbar.
     - Mark it `test.fail(true, 'FINDING: email uniqueness is case-sensitive; Test@test.com is accepted as a second account when test@test.com exists')`, with a comment naming the same finding.
- **Why:** without the control, a changed snackbar text would make the hidden checks pass vacuously. Decision 5 was checked by hand: the case variant is accepted and creates a second account, so the test asserts the intended rejection and is expected to fail until the app is fixed.

### empty-form.spec.ts: edit
- **Changes:**
  1. Globals.
  2. Keep the three extra messages ("Please provide an email address.", "Please provide a password.", "Please repeat your password."). Decision 4: the app shows them, so the plan was wrong, not the test. Update `specs/03-register.md` to list them.
  3. After the "Register disabled" assertion, try to submit the empty form by pressing Enter in a field, then assert `posts` is still empty.
  4. Add the positive control for the watcher in the same test: fill a valid form (`uniqueEmail('empty')`, `selectFirstSecurityQuestion`), click Register, wait for `#/login`, and assert `posts` has length 1.
  5. Keep the touch-only question click plus Escape (it does not select).
- **Why:** nothing ever submits, so `posts.length === 0` is true even if the form posted on submit, and the watcher was never shown to match a real request.

### invalid-email.spec.ts: edit
- **Changes:**
  1. Globals.
  2. After the loop, enter a valid email (`uniqueEmail('invalid')`), blur, and assert the error "Email address is not valid." is gone and Register is enabled.
- **Why:** the disabled button could be disabled for another reason, such as a failed question selection. The valid-email control proves the email is the cause.

### password-length.spec.ts: edit, split into three tests
- **Changes:**
  1. Globals. Replace the `mat-error` CSS locator (L16) with `getByText('Password must be 5-40 characters long.')`.
  2. **Test A, "Password length lower boundary":** steps 1–2 only (4 characters rejected with Register disabled, 5 accepted with Register enabled). Keep the control: the error is visible at 4 and gone at 5 with the same locator.
  3. **Test B, "Password length upper boundary":** fill 40 characters in password and repeat. Assert no length error and Register enabled. Then `pressSequentially` one more character into password and assert the value is still 40 characters long (the 41st is blocked) and Register is still enabled.
  4. **Test C, "Password counter matches the limit":** fill 40 characters, assert the value has length 40 (control), then assert the counter reads `40/40`. Mark it `test.fail(true, 'FINDING: password counter shows x/20 while the hint says 5-40 and the input accepts 40')`, with a comment naming the finding.
  5. Delete the `maxlength` attribute check and the `40/20` and `20/20` assertions (L44–52).
- **Why:** those assertions only passed while the counter bug existed and pinned it as correct. The real boundary at 40/41 was untested. Splitting keeps each test to one behaviour.

### required-security-fields.spec.ts: edit, split, new test
- **Changes:**
  1. Globals (`selectFirstSecurityQuestion` replaces the L34–35 click pair).
  2. Step 2: after selecting a question with an empty answer and asserting Register is disabled, fill a real answer (`'Anna'`) and assert Register is enabled. This is the control for the disabled state.
  3. Remove step 3 from this test.
  4. Add a test "Whitespace-only security answer is rejected": fill the other fields validly and select a question. Fill a real answer and assert Register is enabled (control). Replace it with `'   '` and blur. Intended assertions: the error "Please provide an answer to your security question." is shown and Register is disabled. Mark it `test.fail(true, 'FINDING: whitespace-only security answer is accepted; a blank answer makes password reset trivial to abuse')`, with a comment naming the same finding. Add it to the Stage 5 list.
- **Why:** L46–47 asserted that whitespace is accepted, so the test passed while the bug existed and would fail once it was fixed. Decision 1: it is a bug, so the intended assertion is rejection, expected to fail for now.

## Decisions taken (from the human)

| # | Question | Decision |
|---|---|---|
| 1 | Whitespace-only security answer accepted? | Bug. Own test, intended assertion (rejected), `test.fail()` with a comment. |
| 2 | Counter `/20` vs hint 5–40 vs maxlength 40 | Counter is a bug: own `test.fail()` test. Add the real boundary test: 40 valid, 41 blocked. |
| 3 | Advice "at least 8" vs "5–40" | Test only that advice toggles and form values are kept. The human logs the inconsistency as a finding. |
| 4 | Empty-field messages | Checked by hand: the app shows them. Keep them; the plan was wrong. |
| 5 | Case-insensitive duplicate email | Checked by hand: `test@test.com` and `Test@test.com` both register. New `test.fail()` test in `duplicate-email.spec.ts`. |
| 6 | Server-side validation | Out of scope here (Stage 5). |

## Stage 5 input
- Whitespace-only security answer is accepted (a blank answer makes password reset trivial to abuse).
- Case-variant duplicate email creates a second account (account confusion and takeover risk).
- Server-side validation of registration (invalid email, short and long passwords, missing question or answer, mismatched passwords) via the API directly, not only the disabled button.

## Findings to log
- Password counter reads `x/20` while the hint says 5–40 and the input accepts 40.
- Password advice says "at least 8 characters" while the hint says 5–40.
- Email uniqueness is case-sensitive.
- Whitespace-only security answer is accepted.
