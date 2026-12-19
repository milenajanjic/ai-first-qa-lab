# Story 01 (search): review fix list

Reviewed: `tests-ai/search/` against `stories/01-search.md` and `specs/01-search.md`.
No test files were edited. Line numbers refer to the files as reviewed.

## Summary

| File | Decision |
|---|---|
| search-partial.spec.ts | accept |
| search-no-match.spec.ts | edit |
| search-case.spec.ts | edit |
| search-url.spec.ts | edit |
| search-match.spec.ts | edit |
| open-search.spec.ts | edit |
| search-empty.spec.ts | edit |
| search-refine.spec.ts | edit |
| search-special-chars.spec.ts | reject (kept rejected; see "Stage 5 input") |

Cross-cutting: every file hard-codes catalog data (46 products, names, prices).
Acceptable on a seeded Juice Shop, but fragile. Several "Observed:" comments mean
an assertion was adapted to the app; treat them as possible product bugs.

## Per file

### search-partial.spec.ts: accept
- **Changes:** none required. Optional: scope the textbox locator (line 15) so `.first()` is not needed.
- **Why:** it asserts the exact set of 3 products, the paginator ("1 – 3 of 3") and the absence of the not-found message, so it fails if matching breaks.

### search-no-match.spec.ts: edit
- **Changes:**
  1. Before the 'zzzzqqq' search, search 'apple' and assert `page.locator('main article')` has count 3.
  2. Then search 'zzzzqqq' with the same locator and assert count 0 (line 23).
- **Why:** a count of 0 passes trivially if the locator never matches anything. The positive control proves the locator works and guards against stale results.

### search-case.spec.ts: edit
- **Changes:**
  1. Inside the loop (after line 21), assert the heading `Search Results - <term>` before checking the products.
  2. Replace the URL regex on line 22 with an escaped or anchored check that does not rely on `${term}$` interpolation.
- **Why:** on the second iteration the 3 results from 'APPLE' may still be on screen, so the product assertions can pass before the new search has rendered (stale pass).

### search-url.spec.ts: edit
- **Changes:**
  1. Line 28: use `page.goto('/#/search?q=apple')` so it uses `baseURL`.
  2. Remove `dismissPopups` (lines 16-25), or dismiss the popups the same way as the other files.
  3. Line 36: anchor the URL regex, e.g. `/#\/search\?q=apple$/`.
- **Why:** the hard-coded host breaks portability. The helper uses non-waiting `isVisible()`, can silently skip a popup that has not rendered yet, and adds nothing because the assertions pass with a popup in the way.

### search-match.spec.ts: edit
- **Changes:**
  1. Remove the price assertion (line 29).
  2. Assert that `main article` has count 1 and that this article contains "Apple Pomace" and an "Add to Basket" button.
  3. Replace the single `Banana Juice` check (line 33) with the exactly-one-article assertion.
- **Why:** the price is not in the story or its criteria and breaks on any data change, and it bundles a second behaviour. "Exactly one article" is a stronger check for unrelated products than naming one.

### open-search.spec.ts: edit
- **Changes:**
  1. Before clicking 'Open search' (line 14), assert the closed state: the textbox is not visible or not focusable.
  2. After the click, assert the textbox can be focused, instead of only `fill` plus `toHaveValue`.
  3. Scope the textbox locator (line 15) rather than using a page-global `getByRole('textbox')`.
- **Why:** plan step 1 expects the textbox to be "not usable yet", but the closed state is never checked, so this passes even if the search box is always open.

### search-empty.spec.ts: edit
- **Changes:**
  1. Assert only the plan's contract: no error, the app is still on a working page, and either a product list is shown or the page is unchanged.
  2. Drop the pinned count of 15 and the CSS locator `mat-card.mat-mdc-card` (line 22).
  3. Keep `All Products` and the `/#\/search$/` URL only as separately labelled characterization assertions (own test or tag), not as requirements.
  4. Ask the product owner what an empty search should do, and promote it to a real check once answered.
- **Why:** the story and plan leave this behaviour undefined, so pinning it only locks in today's behaviour. 15 is the page size, and the CSS locator is tied to the layout.

### search-refine.spec.ts: edit
- **Changes:**
  1. Split into two tests: (a) refine a search from the results page (apple, then zzzzqqq), and (b) close search after searching 'juice'.
  2. In (a), confirm the textbox is still open before reusing it (line 22).
  3. In (b), assert the intended outcome: the textbox is visibly collapsed or `toBeHidden`. Do not assert `tabindex="-1"` (line 36).
  4. If the app does not collapse the box, report it as a possible product bug instead of loosening the assertion.
  5. Check that 'Open search' is not visible while search is open, so line 32 is not vacuous.
- **Why:** the `tabindex` check was substituted after `toBeHidden` failed (comment, lines 33-35). It checks an implementation detail rather than the plan's "textbox collapses". Two behaviours in one test also hide each other's failures.

### search-special-chars.spec.ts: reject
- **Changes:** none now. Do not heal or loosen. The replacement tests are in "Stage 5 input".
- **Why:**
  - Lines 45-46 assert that the term is injected as HTML, which contradicts the plan's "displayed as plain text, not interpreted as HTML". This enshrines a likely XSS bug as passing.
  - Lines 20-23 stub `window.alert`, which makes the dialog check (line 56) vacuous. A `<script>` string set via innerHTML never executes, so this test cannot detect XSS.
  - Lines 25-33 contain a conditional guard that silently skips opening search.
  - Lines 36-40 pin "1 – 15 of 46" although the plan allows either outcome.
  - Line 58 ("Back to homepage" visible) is not a meaningful crash check.
  - Three scenarios are bundled into one test.

## Coverage gap (new test, not an edit)
- Add one test: a term that appears only in a product description, not in any name, should return no results (story: "products whose name matches"). Juice Shop may also search descriptions; this has not been checked.

## Stage 5 input

Proposal for replacing `search-special-chars.spec.ts` with three independent tests.
Each test opens search itself, with no conditional guards.

1. **Whitespace-only search does not break the page**
   - Search '   '.
   - Assert: no error state; either the product list or the not-found message is shown (the plan allows either).
   - Do not pin "1 – 15 of 46". Record the actual behaviour as a characterization note.

2. **HTML in the search term is shown as literal text, not interpreted**
   - Search `<img src=x onerror="window.__xss=1">`. Do not stub `alert`, and register no dialog handler.
   - Assert: `window.__xss` is undefined, and the heading shows the literal string as text.
   - Expected outcome: likely to fail today, since the app appears to inject the term as HTML. Mark it with `test.fail()` and a comment linking the bug report, so it flips to a visible failure when the bug is fixed.
   - Report to a human as a possible product bug (XSS via the search term).

3. **SQL-like input is treated as plain text**
   - Search `' OR 1=1 --`.
   - Assert: the heading shows the literal string; "No results found" is shown; zero product articles, using a locator proven elsewhere (see the positive control in `search-no-match`).
   - Assert: the page is still usable (the 'Open search' control or the search box still works).
   cost_or_tokens: "$1.24 API-equivalent (1.7 stalled again + 1.8-1.10)"
