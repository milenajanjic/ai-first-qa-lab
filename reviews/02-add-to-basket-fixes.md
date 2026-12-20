# Story 02 (Add to basket): fix list from the independent review

Story: `stories/02-add-to-basket.md`. Plan: `specs/02-add-to-basket.md`. Tests: `tests-ai/add-to-basket/`.

Nothing has been applied yet. This file only lists the changes. Line numbers refer to the files as reviewed.

## Decisions at a glance

| File | Decision |
|---|---|
| add-single-confirmation.spec.ts | edit (anchor counter regex only) |
| add-multiple-products.spec.ts | edit (anchor counter regex only) |
| basket-persistence.spec.ts | edit (anchor counter regex only) |
| add-button-per-product.spec.ts | edit |
| basket-contents.spec.ts | edit |
| add-same-twice.spec.ts | edit |
| edge-cases.spec.ts | edit (split into two tests) |
| add-from-page-2-and-expensive.spec.ts | edit (`test.fail()`, correct total, named product) |
| add-from-detail-dialog.spec.ts | rejected, file already deleted |

## Counter regex anchoring (applies to every file that uses it)

Replace each unanchored counter match such as `/Your Basket\s*1/` with an end-anchored one, e.g. `/Your Basket\s*1$/`. For loops, use `new RegExp(\`Your Basket\\s*${n}$\`)`.

**Why:** the unanchored form also matches 10, 12 and so on, so a wrong counter could pass. Anchor the end only. Do not anchor the start, because the button text may have an icon label before "Your Basket".

**Check:** run the file once after the change to confirm `toHaveText` still matches the normalised button text.

---

## 1. add-single-confirmation.spec.ts

**Changes**
- Lines 15 and 25: end-anchor the counter regex (`/Your Basket\s*0$/`, `/Your Basket\s*1$/`).
- No other change.

**Why:** accept-level test. The only weakness is the unanchored regex.

## 2. add-multiple-products.spec.ts

**Changes**
- Line 27: change `new RegExp(\`Your Basket\\s*${index + 1}\`)` to `new RegExp(\`Your Basket\\s*${index + 1}$\`)`.
- Line 29: change to `/Your Basket\s*3$/`.
- No other change.

**Why:** accept-level test. The only weakness is the unanchored regex.

## 3. basket-persistence.spec.ts

**Changes**
- Lines 21 and 32: end-anchor the counter regex (`/Your Basket\s*1$/`).
- No other change.

**Why:** accept-level test. The only weakness is the unanchored regex.

## 4. add-button-per-product.spec.ts

**Changes**
1. Line 1: change the header comment `// spec: specs/plan.md` to `// spec: specs/02-add-to-basket.md`.
2. After the page-2 "16 – 30 of 46" check (line 24), add a check that page 2 really shows different products:
   - Capture the product names on page 1 before clicking Next page, for example `await page.locator('.mat-mdc-card-title').allTextContents()`.
   - On page 2, assert that the first name on page 2 is not in the page-1 list.
   - Prefer a role- or text-based locator for the name over the CSS class. If none exists, use the name element inside each article.
3. Delete the redundant per-article loops (lines 18–20 and 27–29), or keep them and drop the separate `addButtons` count. Keep one of the two checks, not both.
4. Leave the hard-coded 15 and 46 as they are, since the plan states them. Add a comment saying they depend on the seed data.

**Why:**
- Wrong header path: traceability to the plan is lost.
- Page 2 is currently checked only by count and text. A pager that failed to re-render would still pass.
- The duplicated checks add no coverage.

## 5. basket-contents.spec.ts

**Changes**
1. Lines 13–18: after clicking Add to Basket and before opening the basket, wait for the add to finish. Add `await expect(page.getByRole('button', { name: 'Show the shopping cart' })).toHaveText(/Your Basket\s*1$/);` (define `basketButton` once and reuse it on line 18).
2. Line 27: remove `.last()`. Replace the line with `await expect(row.getByText('Apple Juice (1000ml)', { exact: true })).toBeVisible();`. This targets the name cell by text and ignores the image cell, whose alt text produced the original strict-mode error.
   - If `getByText` still matches more than one node, drop the line instead. The row is already filtered by name on line 25, so the line is redundant.
3. Line 21: leave the URL check as is.

**Why:**
- No wait between Add and opening the basket is a race. If the add request is still in flight, the basket page can load empty and the test fails intermittently.
- `.last()` is a positional pick that was added by the heal (commit e57eceb) only to silence a strict-mode error.
- The line it sits on duplicates the row filter.

## 6. add-same-twice.spec.ts

**Changes**
1. Line 25: remove `await expect(page.getByText('Placed Apple Juice (1000ml) into basket.')).toBeVisible();` after the second click. It can be satisfied by the first snackbar if that one is still on screen.
2. Replace it with a wait that proves the first snackbar is gone, placed between the first and second clicks, so the second confirmation is a new element:
   - After line 21, add `await expect(page.getByText('Placed Apple Juice (1000ml) into basket.')).toBeHidden();`.
   - Then click the second time and assert the snackbar is visible again, plus the counter `/Your Basket\s*2$/`.
   - The positive control for the `toBeHidden` is the `toBeVisible` on line 20 of the same test (same locator).
3. If the snackbar's auto-dismiss time makes the hidden wait slow or flaky, use the fallback: drop the second snackbar check and rely on the counter and the basket quantity. Say so in a comment.
4. Anchor the counter regex on lines 21 and 24.

**Why:** plan step 1 says to wait for each confirmation. As written, the second confirmation assertion proves nothing, because the first snackbar has the same text.

## 7. edge-cases.spec.ts

**Changes**
1. Split the single test into two tests in the same `describe`, each with its own page load and dismissals:
   - `Empty basket shows no products and a zero total`: steps from lines 14–19.
   - `Limited-stock product cannot be added beyond stock`: steps from lines 21–39.
2. In the empty-basket test:
   - Remove line 19 (`Checkout` disabled). It is not in the story or the plan, it was added from observed behaviour, and it is a different behaviour.
   - Add the plan's "no errors" expectation: assert that no error text or snackbar appears, e.g. `await expect(page.getByText(/error/i)).toHaveCount(0);`.
   - Positive control for that zero-count: the heading and "Total Price: 0¤" are visible in the same test, so the page rendered. Keep both assertions after the error check is added.
   - Keep the row count of 1 on line 17 with a comment that it is the header row, or replace it with a check that there are no rows containing product text.
3. In the limited-stock test:
   - Line 32: match the out-of-stock message loosely, e.g. `/out of stock/i`, instead of the full sentence. The plan only requires "rejected with an error message or quantity capped".
   - Keep the counter check on line 33 and the quantity-1 row check on lines 36–38. They are the real "not exceeding stock" assertions.
   - Line 39: keep the price assertion only if the plan or story names the price. Otherwise read the price from the product card before adding and assert the total against that value.
   - Replace the `Back to homepage` hop on line 22 with a fresh `page.goto('/')` plus the seed dismissals, since the empty-basket step no longer runs first.
4. Update the comment on line 30 so it records the behaviour as expected by the plan, not just observed.
5. Anchor the counter regexes on lines 28 and 33.

**Why:**
- Two unrelated behaviours in one test means a failure in the first hides the second.
- The Checkout assertion tests something the plan never asked for.
- The plan's "no errors" check is missing.
- The exact message and price are hard-coded from observation.

## 8. add-from-page-2-and-expensive.spec.ts

**Changes**
1. Add `test.fail()` as the first statement of the test body (or use `test.fail(true, '...')`), with a comment above it, for example:
   `// KNOWN BUG: the basket page shows the raw floating-point sum (92.97999999999999¤) instead of a rounded total (92.98¤). Remove test.fail() when the display bug is fixed.`
2. Line 48: change the assertion to the intended behaviour, `await expect(page.getByText('Total Price: 92.98¤')).toBeVisible();`, and delete the "Observed live" comment on line 47.
3. Lines 26–28: stop using `.first()`. Pick the page-2 product by name instead:
   - `const lemon = page.getByRole('article').filter({ hasText: 'Lemon Juice (500ml)' });`
   - assert it has count 1 and shows `2.99¤`, then click its `Add to Basket`.
   - Remove the claim that it is the first product on the page.
4. Line 27: the `toContainText('Lemon Juice (500ml)')` check on the first article goes away with the `.first()` pick.
5. Anchor the counter regexes on lines 21 and 31.
6. Make sure the failure of this test comes only from the total. All the earlier assertions (snackbars, counters, rows, prices) must still pass, or `test.fail()` will hide unrelated breakage.
   - Check this once by temporarily running with the intended total replaced by the observed one.

**Why:**
- The test asserted the buggy output as the expected result, so it could never report the bug.
- `test.fail()` keeps the suite green while the bug exists and turns red when it is fixed, which is the signal to remove the marker.
- `.first()` plus a hard-coded name depends on page-2 ordering.

---

## Not in this list

- **Scenario 1.10 (add from the detail dialog):** the test was rejected and deleted. The plan expectation (add button in the dialog) is now uncovered. Record the finding that the dialog has no add button, or rewrite the plan scenario.
- **Scenario 1.7 (adjust quantity and remove):** there is still no test file. The +/- and delete behaviour has no coverage.
- **Shared setup:** every file repeats the banner and cookie dismissal inline. A shared fixture or `beforeEach` would remove the duplication. Not requested, so not listed as a change.

Note (Milena): 1.10 is not a coverage gap. It was rejected as out of story scope. 1.7 belongs to story 06.