# Review: Story 08 product reviews (tests-ai/08-product-reviews/)

Scope: 15 spec files plus helper.ts, against stories/08-product-review.md and specs/08-product-reviews.md. No test files were edited. Tests were read, not run. I did not verify app behaviour, so where I say "the app does X" I am relying on the tests and review-log.csv.

## Summary

| File | Plan | Verdict |
|---|---|---|
| read-reviews | 1.1 | edit |
| no-reviews | 1.2 | accept |
| anonymous-no-form | 1.3 | edit |
| dialog-close | 1.4 | edit |
| write-review | 2.1 | accept |
| review-persists | 2.2 | accept |
| review-visibility | 2.3 | edit |
| multiple-reviews | 2.4 | accept |
| like-review | 2.5 | edit |
| empty-review | 3.1 | accept |
| whitespace-review | 3.2 | accept (see Decisions) |
| max-length | 3.3 | edit |
| special-chars | 3.4 | accept |
| double-submit | 3.5 | edit |
| logged-out-submit | 3.6 | reject |

No test is skipped, none uses `test.fail`, none has a silent guard. The one real failure on record (review-log.csv: 14/15) was a shared-data collision, and the cause is still in the suite (see cross-cutting).

## Cross-cutting issues

- Shared mutable data is the main risk. Every writing test adds reviews to Apple Juice, and every reading test hard-codes the pristine state of Apple Juice: `Reviews (2)` in read-reviews:23, anonymous-no-form:18-19, dialog-close:21; exactly 2 list items and like count 0 in read-reviews:25-35. These fail whenever a writer ran first, in the same parallel run or in an earlier run against the same app instance. Fix: have the writing tests use a different product from the reading tests (for example Apple Pomace is taken, so pick a third product), or reset the app before each run, and document which one is chosen.
- The seed block (goto, close welcome banner, dismiss cookie) is copy-pasted in read-reviews:8-10, no-reviews:8-10, anonymous-no-form:8-10 and dialog-close:8-10, while the other files use `dismissBanners` from helper.ts. The product-card locator is also repeated in 4 files and duplicates `openProduct`. Fix: use `dismissBanners` and `openProduct` everywhere.
- helper.ts:24-26 uses CSS ids (`#email`, `#password`, `#loginButton`), and hard-codes the password. Fix: use `getByLabel`/`getByRole` as the rest of the suite does, or reuse the login helper from the story 04 suite.
- The literal `160` and `n/160` counter are hard-coded in empty-review:18, whitespace-review:16 and max-length. The plan marked 160 as "verify". Fix: keep it in one constant in helper.ts.
- `Apple Juice (1000ml)` is typed as a literal in 4 files instead of `APPLE_JUICE`.
- The tests never use the plan's `seed.spec.ts` as a Playwright project dependency; they re-implement it. Fix: not required, but keep the helper as the single copy.

## helper.ts

- Mostly good: unique user per test via API, UUID review text, `submitReview` waits for a 201 PUT and the list item, so success is observed rather than assumed.
- `expandReviews` (55-61) has a conditional click, but it asserts `aria-expanded=true` afterwards, so it cannot skip silently. Fine.
- `reviewCount` (64-67) returns NaN if the text is missing. Comparisons with NaN are false, so `toBe(before)` would fail loudly, but `toBeGreaterThan` would too. Acceptable.
- `submitReview` (73) matches the PUT by URL suffix. Fine, but it hides the payload. No payload assertion exists anywhere (see Decisions).

## Per file

### read-reviews.spec.ts (1.1) - edit
- Lines 23, 25, 27-35: exact count of 2, two seeded reviews and like count 0 are state that other tests (and the generator's exploration, per the log) change. This is the failing test. Fix: read from a product no writer touches, or pre-check state via API and assert against that.
- Lines 29-30, 34-35: `toContainText('0')` on the like button is weak, because a count such as 10 also contains "0". Fix: match `/thumb_up\s*0$/` or read the count element.
- Line 20: `1.99¤` hard-codes price and currency glyph. Plan says price 1.99, so this is correct, but it is tied to locale. Low risk.
- Lines 8-10, 13-16: use the helpers.

### no-reviews.spec.ts (1.2) - accept
- Positive control is present: the empty-state message (26) is asserted next to `listitem` count 0 (27). Good.
- Plan said "open several products until one has no reviews"; the test picks Apple Pomace directly. This is a reasonable narrowing, but it assumes Pomace stays at zero. Fix: none required, add a comment. Seed duplication at 8-10 and 14-17 should use the helpers.

### anonymous-no-form.spec.ts (1.3) - edit
- Line 23: the button is looked up as `Submit`, but the real button is named `Send the review` (see helper.ts:74). This assertion passes with zero matches whether or not the form is there. Fix: use `Send the review`.
- Line 24: `locator('textarea')).toBeHidden()` also passes when there are no textareas, so it cannot fail for a missing element and does not prove anything. The comment on 21 says the textarea exists in the DOM; if so that is a layout fact, not intended behaviour. Fix: drop it, or assert it only if the form being in the DOM is intended.
- Line 22: `getByRole('textbox')).toHaveCount(0)` is the only real assertion. Positive control: the Reviews region (19) is visible, which shows the section loaded, but the same test never shows that the textbox appears for a logged-in user. Fix: add a short logged-in leg in the same test (or reference write-review.spec.ts in a comment) so zero is distinguishable from a broken locator.
- Line 18-19: hard-coded `Reviews (2)`, see cross-cutting.

### dialog-close.spec.ts (1.4) - edit
- Lines 21, 22: depends on `Reviews (2)` and the admin review text, see cross-cutting.
- Lines 29, 32-33: absence assertions have a positive control in the same test (heading of Apple Pomace at 28, empty message at 31). Good. But 29 runs immediately; it is correct because 28 already waited for the new heading.
- Line 30: `Reviews (0)` hard-coded for Apple Pomace. Fine if Pomace is never reviewed.
- Two behaviours (close and reopen, and per-product reviews) in one test is what the plan asks for. Accept as is.
- Fix: switch to the helpers and drop the Apple Juice count dependency (match `/^Reviews/` and check the admin text only).

### write-review.spec.ts (2.1) - accept
- Plan said the count becomes 3. The test checks "greater than before" (24) with an explanation. That is the right call under parallel runs, but it cannot detect a double increment. Acceptable here because double-submit covers duplicates.
- Line 22: asserts the snackbar text `You review has been saved.` ("You review", not "Your review"). The plan only said a snackbar "may appear (verify)". If the grammar is an app typo, the test locks it in. Fix: assert a looser pattern such as `/review has been saved/i`, unless the copy is specified. See Decisions.
- Lines 27-28: author email and like count (`toContainText('0')`, same weak substring issue as above). Fix: tighten the like count match.
- No assertion that the review is written to the right product or persisted; that is covered by the following two tests.

### review-persists.spec.ts (2.2) - accept
- Covers both parts of the plan (reopen, then full reload). Reload keeps the session, so it is the same logged-in user as asked.
- Weakness: the reopen at 19-22 could still show client-cached state; the reload at 25 is the real server check. Fine.

### review-visibility.spec.ts (2.3) - edit
- Line 29: `toHaveCount(0)` for the review on Apple Pomace has no guarantee that Pomace's reviews had loaded. `expandReviews` only waits for the expander attribute. The assertion can pass before the list is rendered. Fix: first wait for the Pomace empty-state message (as dialog-close does) and then assert absence.
- Lines 36-37: this acts as a positive control for the same review text, good, but it tests a different product, so it does not prove the Pomace check was meaningful. Fix: the Pomace empty-state wait above.
- Line 34: step 2 is done only as anonymous; the plan allows that. A second logged-in user is not tested. OK.
- Lines 19-24: logout via account menu is layout-bound (menu item names), acceptable. `Escape` at 24 is a blind key press; replace with checking the menu is closed.
- Bundles two behaviours (isolation across products, visibility across sessions) in one test. Acceptable since the plan scenario is one item, but split if the failure messages are hard to read.

### multiple-reviews.spec.ts (2.4) - accept
- Plan: count increases by 2. Test replaces this with "this user has exactly 2 listed" (26) and `>= 4` (27). The user-specific count is exact and parallel-safe, so it is the better assertion. The `>= 4` encodes the seeded 2 and would pass if the count went up by anything. Fix (optional): compare to `before + 2` with `expect.poll(...).toBeGreaterThanOrEqual`.
- Lines 20 and 22: author email checked twice; fine.

### like-review.spec.ts (2.5) - edit
- Plan says like the admin review; the test likes the user's own new review instead (comment at 11-13 explains it avoids breaking read-reviews). The reason is sound, but it is a scope change: this tests liking one's own review, not the seeded review, and the app may treat these differently. See Decisions.
- Lines 20, 24: `toContainText('0')` / `toContainText('1')` are substring checks; "1" would match 10, 11, and 0 matches 10. Fix: match the exact count.
- Lines 25-28: the "second click ignored" check uses `click({ force: true })` on a disabled button, which bypasses actionability and then asserts the text is still "1". That is fine for a client-side lock, but nothing checks the server side or that the like persisted. Fix: reload and re-open the product and assert the count is still 1, to show persistence.
- Bundles like, disabled state and repeat click. Acceptable for the plan but they could be split.

### empty-review.spec.ts (3.1) - accept
- Asserts the submit button is disabled (17), which the plan allows. The "count unchanged" check (19) is trivial, since nothing was submitted. It is harmless. Positive control exists across the suite (write-review has the enabled path), but not in this test. Fix (optional): fill a character and assert the button becomes enabled, then clear and assert disabled again, so "disabled" cannot be a permanent state.

### whitespace-review.spec.ts (3.2) - accept
- The plan said whitespace "should not be created (a defect if it is)". The generator checked and found the button disabled, so the test passes and there is no `test.fail`. That matches intended behaviour.
- Same missing control as empty-review: no case showing the button becoming enabled for real text. Fix: add a fill with a real character in the same test.
- Only the UI guard is tested, not the API. If the server accepts whitespace, only the UI blocks it. See Decisions.

### max-length.spec.ts (3.3) - edit
- Line 23: `fill(maxText + 'Z')` bypasses real typing; the result being truncated depends on how Playwright sets the value, and the test then treats truncation as the intended behaviour (plan allowed "blocked or truncated"). Fix: use `pressSequentially` for the last character so the browser's own maxlength handling is exercised.
- Lines 22-25: the 161st character is silently dropped, but the counter reads 160/160 both before and after, so nothing in the UI tells the user. The plan wanted "never silently lost". This assertion reads the current behaviour rather than checking for a warning. See Decisions.
- Three behaviours bundled: boundary accepted, over-limit handled, and the stored text displayed fully. Fix: split into at-limit and over-limit tests.
- Line 17: `expect(maxText).toHaveLength(160)` is a test-data sanity check, fine.

### special-chars.spec.ts (3.4) - accept
- Good: asserts literal text (27), no `<b>` or `<img>` elements (28-29), no script dialogs (30).
- Weak spot: line 30 runs straight after rendering. An `onerror` handler fires asynchronously after the image load fails, so the dialog check could run too early. Fix: add a short `expect.poll` or wait for network idle before reading `scriptDialogs`. The `img` count of 0 is the stronger check and already covers most of this.
- Only the single review is checked; a stored-XSS check would also reload the page and open the product again. Fix (optional): reload and reassert.

### double-submit.spec.ts (3.5) - edit
- Line 18: `toHaveCount(1)` passes as soon as the first review is rendered, before a second PUT could have completed, so a duplicate could appear after the assertion. Fix: wait for the PUT responses (count requests with `page.waitForResponse`, or `expect.poll` over the number of PUT calls) and then assert one review.
- Lines 20-25: the reopen check is the stronger assertion, but it also runs without waiting for pending requests. Fix: do it after the request count is settled.
- Positive control: count 1 means the review exists, so it is not vacuous.

### logged-out-submit.spec.ts (3.6) - reject
- The plan says: clear the token, then submit, then expect an error or login prompt, not a silent success. The test never submits. It clears cookies and storage, asserts the form is hidden (31-32), and then asserts no PUT was sent (35) and no review exists (36-37). The no-PUT and no-review assertions are true regardless of app behaviour because nothing was clicked. The scenario was rewritten to match what the generator saw (form removed), which is assertion-follows-app, not plan-follows-intent.
- The `page.on('request')` listener (20-22) is dead weight for the same reason.
- Line 31: hiding the form after clearing storage with no navigation or reload is itself surprising (the Angular app does not normally react to storage changes), which suggests timing or a polling mechanism that may not be stable.
- Fix: keep the field filled, clear the token, click Send, then assert either a visible error or login redirect AND that a reload of the product does not contain the text (with the positive control that the same flow with a valid token does save).

## Decisions for the human

- Whitespace-only review: is a UI-only block (disabled button) enough, or must the server reject it too? Decide whether an API-level test belongs in scope.
- Over-limit text: is silent truncation to 160 characters at the field acceptable, or should the UI show a warning? And should the server enforce 160, given the tests only check the UI?
- Snackbar copy: is "You review has been saved." a typo to be fixed in the app, or the approved text? That decides whether the test should assert the exact string.
- Liking: should a user be allowed to like their own review, and should a like persist across reload? like-review currently tests the own-review case only.
- Session expiry on submit: what should the user see (error message, redirect to login)? The test cannot assert it until that is defined; today the form just disappears.
- Test data strategy: reset the app per run, or dedicate separate products to readers and writers. Without a decision, read-reviews, anonymous-no-form and dialog-close will keep failing after any write test.
- Review payload: should the tests also check what is stored (author is the logged-in email, product id), for example via the API? Currently only the rendered UI is checked.
