# Review: Story 07 customer feedback (tests-ai/07-customer-feedback/)

Scope: 18 spec files against stories/07-customer-feedback.md and specs/07-customer-feedback.md. No test files were edited. Tests were read, not run.

## Summary

| File | Verdict |
|---|---|
| open-from-menu | accept |
| initial-state | edit |
| comment-counter | accept |
| comment-max-length | edit |
| rating-slider | accept |
| comment-required | edit |
| comment-whitespace | edit |
| captcha-correct | accept |
| captcha-wrong | edit |
| captcha-invalid-input | edit |
| captcha-regenerates | edit |
| submit-success | edit |
| rating-untouched | accept (see Decisions) |
| submit-payload | edit |
| submit-logged-in | edit |
| double-submit | edit |
| comment-special-chars | edit |
| server-error | edit |

No test is skipped and none has a silent guard. Two use `test.fail` (comment-whitespace, double-submit). Both are covered below.

## Cross-cutting issues (apply to every file)

- The seed steps (goto, close welcome banner, dismiss cookie) are copy-pasted into all 18 files. The CAPTCHA read-and-solve block is copy-pasted into 14 files. Fix: extract a shared helper, for example `openFeedbackForm(page)` and `solveCaptcha(page)`, and call it everywhere.
- The CAPTCHA regex is inconsistent. captcha-correct, captcha-wrong, double-submit, special-chars, server-error, submit-* and rating-untouched allow only `[\d+\-*\s]`. comment-required, comment-whitespace and comment-max-length (partly) allow `/()`. If the app ever emits another operator, half the suite fails and half does not. Fix: a single helper with one parser.
- `page.locator('code').first()` is used everywhere, and `page.locator('code')` without `.first()` in 4 files. This is a positional or tag-only locator tied to markup. Fix: add a locator for the CAPTCHA container, or a `data-testid` if the app can take one.
- `Function(...)` / `new Function(...)` evaluates text read from the page. Fix: use a small arithmetic parser in the helper, with explicit `*` precedence.
- `getByText('Thank you for your feedback.')` is used without `.first()` in submit-success, submit-logged-in and server-error. special-chars and double-submit use `.first()` for the same text, which suggests duplicate snackbar and aria-live nodes. This risks a strict-mode violation. Fix: scope it to the snackbar, for example `page.getByRole('status')` or the snack-bar container, in one helper.
- Absence assertions (`toHaveCount(0)`) are evaluated immediately and never wait. See captcha-wrong, captcha-invalid-input and server-error.

## Per-file

### open-from-menu.spec.ts: accept
- Step 1's expectation ("Sidenav opens with a 'Contact' section") is not asserted (line 14). Fix: assert the Contact heading is visible after opening the sidenav.
- The link is found by its aria-label ("Go to contact us page"), not by the visible 'Customer Feedback' text from the plan (line 17). This is acceptable, but a nit.
- Partial accessible names such as 'Field for entering the' (lines 21-24) are fine, but they are looser than the names used elsewhere. Fix: use the full names for consistency.

### initial-state.spec.ts: edit
- The plan expects a rating label of '1★'. It is not asserted (line 25 checks only the slider value). Fix: add `getByText('1★')`.
- `captchaCode.locator('..')` (line 28) depends on the DOM parent of `<code>`. Fix: use a text locator for 'CAPTCHA: What is'.
- `getByText('0/160')` (line 24) is global. Fix: scope it to the comment field's form group.

### comment-counter.spec.ts: accept
- A single check that '10/160' appears after typing 'Great shop'. It matches the plan. No positive-control problem.
- Optional: also assert the counter was '0/160' before typing, so the test proves the change.

### comment-max-length.spec.ts: edit
- The test bundles truncation and the 160-character submit (lines 20-41). Fix: split into two tests or at least two `test.step`s.
- Lines 28-30 rely on Tab landing on the slider, then ArrowRight. This is focus-order dependent. Fix: `slider.focus()` or `slider.press('ArrowRight')`.
- Line 41 only checks the snackbar. It does not prove 160 characters were stored or sent. Fix: assert `postDataJSON().comment` has the 160 'b's (plus the author suffix) with a 201 response.
- Line 22 asserts truncation as "observed" behaviour. The plan allows truncation or a validation error, so this is fine. Record it as a decision (see below).

### rating-slider.spec.ts: accept
- Covers 1 to 5, the upper bound, the way back down, the lower bound and the N★ label. This matches the plan.
- Minor: `getByText('4★')` and similar are global text matches. The labels are specific enough.

### comment-required.spec.ts: edit
- There is no positive control. Submit is asserted disabled with an empty comment (line 33), but nothing in the test shows that the same form enables once a comment is typed. It could be disabled for another reason, such as a CAPTCHA parse error. Fix: after the blur check, fill a comment and assert Submit is enabled.
- Line 38 pins the exact text 'Please provide a comment.', which was not in the plan (the plan says "a required-field validation indication"). Fix: keep it if the message is a known requirement, otherwise match on the invalid state (`aria-invalid` or the mat-error element).
- Line 32 uses the Result field as the blur target. This works, but it is incidental.

### comment-whitespace.spec.ts: edit
- `test.fail` (line 10) makes the test pass whenever anything inside throws, such as a CAPTCHA parse failure, a locator change or a navigation failure. It would hide unrelated breakage. It will also go red ("expected to fail but passed") the day the bug is fixed, which is good but noisy. Fix: drop the `test.fail` and the CAPTCHA machinery. Assert the precondition (the form is otherwise valid, with a positive control that Submit is enabled with a real comment), then assert disabled with the whitespace comment. Tag the test with a known-issue annotation.
- Line 38 is the only assertion. There is no check of what the server does with the whitespace comment. The plan says "document actual behaviour", so recording the POST status would be useful.
- The assertion encodes the ideal behaviour, not the observed behaviour. That is the right direction, and it is not weakened to the app.

### captcha-correct.spec.ts: accept
- The negative control exists: Submit is disabled with a comment and a moved slider but no result (line 19), then enabled after the correct answer (line 28). The assertions are meaningful.
- Nit: the `.first()` CAPTCHA locator and the duplicated seed steps (see cross-cutting).
- Note: it proves the button enables on any number, not on the correct number. This is covered by captcha-wrong at the server.

### captcha-wrong.spec.ts: edit
- Line 45 pins `401`, which is an observed value. The plan says only "disabled or an error shown; not accepted". Fix: assert `!response.ok()` and, if 401 is the real contract, say so in a comment.
- There is no positive control for the zero-count check (line 47). A broken GET /api/Feedbacks (an empty body, a different shape, the comment not including the "(anonymous)" suffix) would also give 0. Fix: first submit one valid feedback with a unique comment and assert `countMatching()` is 1 (or build the control into the helper), then assert 0 for the wrong CAPTCHA.
- Line 46 `toHaveCount(0)` runs right after the response. It could pass before a snackbar would have rendered. Fix: wait for the error state or the form to settle, then assert.
- Line 14 uses `Date.now()` for uniqueness. Parallel workers can collide. Fix: use `testInfo.testId` or a random suffix.
- `page.request.get('/api/Feedbacks')` shares the browser context. Confirm it does not need auth.

### captcha-invalid-input.spec.ts: edit
- Lines 36-38 and 43: the negative-number step was changed to match what the app does. The test enables Submit with '-5000' and then asserts the server rejects it. The plan asks for "Submit disabled or submission rejected" in each case. `-5000` is rejected, so that part is consistent. However:
  - `response.ok()` is false (line 43) accepts any failure, including a 500 or a network error. Fix: assert 401 or 4xx specifically.
  - The result of '-5000' being a wrong answer is assumed. A real CAPTCHA with answer -5000 is impossible, so this is fine. Say so in a comment.
- Decimal and 'abc' (lines 29-31) are asserted disabled, with the positive control only at the very end ('-5000' enables). That is acceptable. It does not prove that the earlier disabled states were caused by the Result input rather than by something else. Fix: add one valid integer answer before the loop, or reuse a valid-answer control step.
- Line 46 `toHaveCount(0)` is not awaited properly (see cross-cutting). Add a wait for the form state after the rejected response.
- The test bundles four inputs. Fix: `test.step` per input, or parameterise.

### captcha-regenerates.spec.ts: edit
- It does not do what the plan says. The plan navigates away and back. The test does `page.reload()` (line 24). Fix: navigate to /#/about (or the search page), then back to /#/contact, and also keep one reload case.
- Line 37 `new Set(expressions).size > 1` is probabilistic. Six random short expressions could all be identical, and the test fails randomly. Fix: assert a weaker, deterministic property, or retry up to N loads until a difference appears.
- Lines 30-34 (parseability, `Number.isInteger`) are weak and always true for the regex.
- It has no assertion that the form is empty on reload, which is the point of "regenerated".

### submit-success.spec.ts: edit
- Line 47 ("a new CAPTCHA expression is shown") only checks that the text looks like an expression. The old expression is never captured, so an unchanged CAPTCHA would pass. Fix: capture the expression before submitting and assert the text differs after (retry-safe, with a note that equal draws are possible; prefer `expect.poll` on the captchaId or the network call for a new captcha).
- Line 39 does not use `.first()` (see cross-cutting).
- The plan also resets the rating, but the test never checks the slider after the reset. Fix: assert the rating returns to 1.
- The 'Great shop' comment is non-unique and not verified as stored. Fine for a UI test.

### rating-untouched.spec.ts: accept (flagged)
- The test is accurate to the plan and has a positive control (line 37, Submit enabled after ArrowRight then ArrowLeft with the value back at 1).
- Line 28 asserts as intended behaviour something the plan itself calls "observed". If the product intends a default of 1 to count as a rating, this test locks in a bug. See Decisions.
- Minor: step 2 does not submit, so "enabled with rating 1" is not proven to submit with rating 1. Fix: add a submit and check `rating: 1` in the request.

### submit-payload.spec.ts: edit
- The title says "stored", but nothing checks storage. Only the request and the response status are checked. Fix: assert the response body (`data.comment`, `data.rating === 3`) or GET /api/Feedbacks for a unique comment.
- Line 37 pins `'Unique comment (anonymous)'`, an app implementation detail that the plan said to "verify". Fix: use `toContain('Unique comment')` and a separate, intentional check of the author suffix.
- Line 40 compares `captcha` to the string of the computed answer. This is correct.
- Line 17: 'Unique comment' is not unique across parallel runs. Fix: add a random suffix.
- Line 33 awaits the response after the click. Set up `waitForResponse` before the click (it is, via `responsePromise`; fine).

### submit-logged-in.spec.ts: edit
- Registration and login are done through the UI inside the test (lines 16-33). That is slow, bundles a second feature, and duplicates the register flow from the story 03/04 tests. Fix: register through the API (POST /api/Users) and set the token, or use a shared fixture.
- `getByRole('option').first()` (lines 23-25) picks a security question by position and wraps the click in `toPass`. Fix: pick a named option, or use the API route above.
- Line 13: the email uses `Date.now()`, which can collide in parallel runs. Fix: add a random suffix.
- Line 40: `'***' + email.slice(3)` re-implements the app's masking formula in the test. It would pass for any implementation that matches the formula. Acceptable only if the spec states that rule. Fix: assert against a fixed, literal expected value (a known email) or the documented rule.
- Line 57: it only checks the snackbar. It does not check that the author in the request is the masked email. Fix: assert `postDataJSON().comment` ends with the masked address.
- The 'Logged in feedback' comment is not unique.

### double-submit.spec.ts: edit
- `test.fail` (line 10) is the same problem as in comment-whitespace: any unrelated failure turns into a pass. Fix: remove it and keep a plain assertion with a known-issue annotation, or assert the observed behaviour explicitly (two POSTs) with a clear label.
- Line 39 reads `postCount` once, immediately after the snackbar. A late second POST could be missed, so "1" could pass while the bug exists. Fix: `expect.poll(() => postCount).toBe(1)` after a short settle, or count entries via GET with a unique comment.
- Line 38 `toHaveCount(1)` of the snackbar text is not a reliable proxy for the number of stored entries. Fix: count stored entries with a unique comment.
- 'Double click comment' is not unique across runs.

### comment-special-chars.spec.ts: edit
- "No script execution or page breakage" is not asserted. There is no `page.on('dialog')` handler and no console-error check. Line 36 only confirms that the Submit button is visible. Fix: register a dialog listener that fails the test, and check that the page shows the new comment (or the form) without an error.
- "Document how it is stored" is done through annotations (lines 41-42), which are not assertions. Line 43, `expect(sent.comment).toContain('&')`, checks what the client sent and nothing about storage. Fix: assert the stored value from the response (or GET) against an explicit expectation, such as sanitised or escaped, once the product decision is made.
- The emoji and quote characters are never asserted in the payload. Fix: `expect(sent.comment).toContain(comment)`.
- Line 35: `.first()` on the snackbar text.

### server-error.spec.ts: edit
- Line 47 asserts that the form keeps the user's comment. That matches "data is not cleared silently", and is fine.
- The plan also expects an error to be communicated, or at minimum no false confirmation. No assertion covers an error message. The annotation on line 46 documents only the comment value. Fix: after the 500, assert that either an error message is visible or record that none appears. Do not leave this undocumented.
- Line 42 `toHaveCount(0)` runs right after the response, so it passes before any success snackbar could render. There is no positive control in the same test showing the snackbar appears without the mock. Fix: wait for the page to settle, then assert absence. A second step can unroute the mock and submit again to prove the snackbar shows.
- The route regex (line 13) matches GET as well, but it continues those. Fine.
- `waitForResponse` is created before the click. Good.

## Decisions for the human

1. Rating default: should a comment plus a correct CAPTCHA be submittable without the user touching the rating slider (default 1)? rating-untouched.spec.ts currently locks in "disabled" as correct, and the user is not told why. If it is a bug, the test should assert enabled and be marked as a known issue.
2. Whitespace-only comments: should the form accept a comment made only of spaces? comment-whitespace currently asserts "disabled" (ideal), and the app does the opposite.
3. Duplicate submit: is a double-click producing two feedback entries a defect to fix, or accepted behaviour? This decides between a failing test, a known-issue annotation, and removing the test.
4. Comment over 160 characters: truncation (the current behaviour) or a visible validation error? The plan allows either, and the test pins truncation.
5. Special characters and markup: should the comment be stored as typed, or sanitised or escaped? Without an answer, comment-special-chars cannot assert anything about the stored value.
6. Server error: must the user see an error message when the submit fails (500), or is "no false success and the data is kept" enough?
7. Wrong or non-numeric CAPTCHA: is it intended that Submit stays enabled and the server rejects the answer (401), or should the UI block it? Today the tests accept both outcomes in some files and pin 401 in others.
8. Required-comment message: is the exact text 'Please provide a comment.' a requirement, or can tests match on the invalid state only?

## Human decisions (recorded)

1. Rating must be touched before Submit enables: accept as intended. Log a UX finding: nothing tells the user why Submit is disabled.
2. Whitespace-only comment: should be rejected (same decision as story 03). Keep `test.fail`, with positive controls before it.
3. Double-click creating two entries: defect. Keep `test.fail`; count POSTs after waiting, not once.
4. Above 160 characters: truncation is intended (same decision as story 05).
5. Markup in comments: stored and shown as plain text. Only check that no script runs and the page still works. Stored XSS belongs in Stage 5.
6. Failed submit must show an error. If none appears, that is a `test.fail` finding.
7. Wrong CAPTCHA: the server check is the real protection. Assert what the user sees (an error message), not the exact status code.
8. Exact "Please provide a comment." text is not a requirement. Match loosely.
