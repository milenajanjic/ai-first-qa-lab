# Review: Story 09 order history (tests-ai/09-order-history/)

Scope: 18 spec files, against stories/09-order-history.md and specs/09-order-history.md, using prompts/reviewer.md. No test files were edited. Tests were read, not run. My request to http://localhost:3001 returned nothing from this sandbox, so I did not check the live app. Anything below about app behaviour comes from the tests, specs/09-order-history.md and review-log.csv. Where I recall how Juice Shop behaves, I say so.

The working tree has one uncommitted edit, in browser-back.spec.ts:49. It scopes the 'Order History' text check to `app-order-history`, which tightens the assertion. I reviewed the working-tree version.

## Decisions (Milena, after reading this review)

These override the matching suggestions below.

1. **Stock:** no dynamic picking from `/api/Products`. Use a fixed product per test, taken from the products with `limitPerUser: null` and 36-62 in stock, plus a helper that fails loudly when stock is short. Fruit Press stays for expensive-product. The per-test assignment table is still to be filled in from that product list.
2. **Anonymous API (isolation-api:47):** assert `>= 400` and no data. If the status is 500, log it as a finding (internal error instead of 401).
3. **Track Your Order on someone else's order id:** parked for Stage 5 (IDOR), not part of this story.
4. **Sorting (multiple-orders:50-52):** verified manually (Milena): newest order is on top. Keep the assertion, but move it into its own test, separate from the content checks. The content checks should find each card by order id.
5. **"Observed" comments:** assert only what was seen first-hand. Remove or mark the rest.
6. **order-controls:24:** scope the Print button to the card.
7. **order-details:** add the order total assertion.
8. **direct-url-reload:** make the second step a real page load. Note: `page.goto('/#/order-history')` straight from `/#/search` is still a hash-only change, so it must start from a different document (for example `about:blank` first).
9. **Money assertions:** use the existing `moneyText()` helper, not substring `toContainText(money(x))`.

## Summary

| File | Plan | Verdict |
|---|---|---|
| open-from-menu | 1.1 | accept |
| empty-state | 1.2 | edit (minor) |
| direct-url-reload | 1.3 | edit |
| anonymous-access | 1.4 | accept, with one live confirmation (see Q3) |
| order-details | 2.1 | edit |
| total-with-delivery | 2.2 | edit |
| quantity-and-line-total | 2.3 | accept |
| matches-api | 2.4 | accept |
| order-controls | 2.5 | edit |
| multiple-orders | 3.1 | edit |
| new-order-appears | 3.2 | accept |
| basket-not-an-order | 3.3 | accept |
| isolation-ui | 4.1 | accept |
| isolation-api | 4.2 | edit |
| logout-clears | 4.3 | accept |
| expensive-product | 5.1 | edit |
| many-products | 5.2 | edit |
| browser-back | 5.3 | accept |

No test is skipped, uses `test.fail`, or has a silent guard. Nothing is rejected. The three problems that matter most are the stock design (Q1), the hard-coded HTTP 500 in isolation-api (Q3), and the `.first()` in order-controls that can hide a missing button (order-controls:24).

## Q1. Stock: spreading purchases across products

### What the tests buy

Counting units per run from the specs (one order = one or more units):

| Product | Units per run | Tests |
|---|---|---|
| Apple Juice | 15 | browser-back, direct-url-reload, isolation-api, isolation-ui, logout-clears, many-products, matches-api, multiple-orders, new-order-appears, order-controls, order-details, quantity-and-line-total (2), total-with-delivery (2) |
| Banana Juice | 5 | isolation-api, isolation-ui, many-products, multiple-orders, quantity-and-line-total |
| Carrot Juice | 3 | many-products, matches-api, order-details |
| Grape Juice, Green Smoothie, Fruit Press | 1 each | many-products (Grape, Green Smoothie), expensive-product (Fruit Press) |

Over a 5x run, Apple Juice is bought 75 times. The review-log entry shows its quantity ended at -3 and that 27 error contexts all said "out of stock". The per-user limit of 5 was not the cause. Only quantity-and-line-total puts 2 in one basket, and no test puts 5 or more in one basket. The cause is shared global stock. The plan never considered it (review-log plan row: "Not considered: stock consumption by orders across repeats").

Stock is not reset between repeats on the same app instance. The budget therefore has to be `units per run x repeats`, not units per run.

### Proposal

I could not read `/api/Products`, so I do not know the real quantities. The rules below are written so that nothing depends on my guessing them.

1. **Choose products by data, not by name.** Add a helper (for example `pickProducts(request, n, { exclude })` in a new `tests-ai/09-order-history/helper.ts`). It calls `GET /api/Products` once per worker and keeps products where:
   - `limitPerUser` is null,
   - `deletedAt` is null,
   - `quantity >= 2 x unitsPerRun x REPEATS` (REPEATS = 5, factor 2 for margin).

   It then sorts the products by quantity descending. Products with the same price are fine, except in tests that need distinct prices (below).
2. **Assign deterministically per test, not randomly.** Each test passes a stable slot key (its file name) and gets `pool[(hash(slot) + i) % pool.length]`. A failure then reproduces on the same product. Demand is spread evenly, and no test depends on Apple Juice.
3. **Fail loudly when stock is short.** Before adding to the basket, the helper re-reads the product's quantity. If `quantity < needed`, it throws "product X has N in stock, test needs M". That separates "the test ran out of stock" from "the feature is broken". Do not use `test.skip` for this, because a silent skip is the guard pattern the reviewer prompt warns about.
4. **Read the name from the product record and use it everywhere** (`addToBasket`, row and card assertions). Prices already come from the product card, so that part needs no change. Two checks:
   - `addToBasket` goes to `/#/search` with no query and finds the card by `hasText`. A product on page 2 of the product list, or a name that is a substring of another product's name, will make the lookup fail or match twice. Search by exact name, or have the helper use the search box.
   - The seed list may contain names such as "Apple Juice" and "Apple Pomace". Filter by exact name.

### Per-test slots

| Test | Units per run | Product requirement |
|---|---|---|
| browser-back, direct-url-reload, logout-clears, new-order-appears, order-controls | 1 each | any pool product, a different one each |
| matches-api | 2 | two pool products with **different prices**, so a swapped price shows up |
| order-details | 2 | two pool products with **different prices** (this is why CARROT exists in the helper) |
| quantity-and-line-total | 3 (2 of one product, 1 of another) | one pool product x2 (it has no `limitPerUser`, so quantity 2 cannot hit a limit), one other |
| total-with-delivery | 2 (one per delivery speed, two orders) | one pool product |
| multiple-orders | 2 | two pool products. Apple and Banana appear to share a price (1.99), so use different prices if you want the per-card total check to mean something |
| isolation-ui | 2 (A buys one, B buys another) | two different pool products, so "A's product absent for B" is meaningful |
| isolation-api | 2 (same as isolation-ui) | two different pool products |
| many-products | 5 | five different pool products |
| expensive-product | 1 | **Fruit Press** is kept because 89.99 is the scenario. Check its quantity against 5 repeats first. If it is too low, pick the highest-priced pool product and assert its price from the card instead of the literal 8999 |
| open-from-menu, empty-state, anonymous-access, basket-not-an-order | 0 | none (basket-not-an-order only adds to the basket) |

Total demand is about 26 units per run. Spread over about 20 products with stock of 10 or more, no product exceeds 2 units per run (10 units over 5 repeats).

### Out of scope here

Stock going below zero is an app finding (non-atomic check and decrement). It belongs in the Stage 5/6 race-condition test, as the log already says. These tests should not assert on it.

## Q2. Privacy suite: does it prove isolation?

### isolation-ui (4.1): accept, yes

- **Positive control for A is in the same test.** Lines 37-40 open A's history, expect exactly one card, that it contains `#${orderA}`, and that Apple Juice is visible. The card locators used there are the same ones used later for B (`cards`, `history`).
- **Absence checks for B come after a proof that the page loaded.** Lines 48-49 wait for 'No results found' and the empty-state text before the absence checks at lines 50-52, so they cannot pass on a half-rendered page.
- **B's own order is checked next to A's.** Lines 55-65 place B's order and assert that the list holds only B's order id and Banana Juice, and does not contain A's id or Apple Juice. A server that returned all orders would fail at line 48.

Limits, none blocking:
- It does not prove that logout cleared the session. It does not need to, because B's login replaces the token and the server filters by token.
- It checks A to B only. isolation-api covers both directions.
- Both users are fresh. A server that filters by a masked email would not be caught. My recollection (not checked here) is that Juice Shop's order lookup masks vowels in the email, so two emails that differ only in vowels might collide. A cheap extra scenario would create two users whose emails differ only in vowels and check each sees only their own order. Treat this as a follow-up idea, not a defect in the current test.
- Stock: Apple and Banana (Q1).

### isolation-api (4.2): edit, the API half is solid, the anonymous half is not

- **Proves isolation.** Lines 33-38 assert the exact list of order ids for each user (`toEqual([orderA])`, `toEqual([orderB])`) and the product names. Because the lists are exact, each assertion is its own positive control: A's list is non-empty and contains A's order and no one else's. B uses `contextB.request` with B's own token. This is a strong test.
- **Line 47 `expect(anonymous.status()).toBe(500)` pins current behaviour.** An unauthenticated call that returns a 500 is probably a bug (401 or 403 would be expected). Pinning 500 turns the bug into a passing test, which is reviewer-prompt question 3. If the status is fixed, the test breaks for the wrong reason. Fix: assert `status >= 400` and no data (lines 46, 49-50 already do the second part), and record the 500 as a separate finding. If you want the intended value, assert 401 inside a `test.fail` and say so in a comment.
- **The "Observed" comment at line 44 has no evidence behind it in review-log.csv** (see Q3).

### Gap: Track Your Order and other users' orders

The story says "only see my own orders". order-controls opens track-result for the user's own order. No test opens `#/track-result?id=<A's order id>` as B or anonymous. If track-result is public by id (my recollection of Juice Shop, not checked here), that is a privacy-relevant observation the plan never recorded. Suggested follow-up: one observation test that records what B sees, with no guessed expectation.

## Q3. "Verify" points: observed or guessed?

None of the six points has a recorded observation in review-log.csv. The plan row lists only route, total-with-delivery (5.48) and empty-state text as verified. For the points below, the test comments say "Observed", but there is no log entry, no trace and no note to back it. The generator may well have seen them live. I cannot tell from the repo, and I could not check the app myself.

| Plan point | Assertion in the tests | Observed or guessed? |
|---|---|---|
| Status values | `'In Transit'` in order-details:37, multiple-orders:55,61, browser-back:52 | Observed value (stated in the plan from the first order). Not guessed. No test checks whether status ever changes (for example to Delivered), so that question is still open. That is a coverage gap, not a wrong assertion |
| Order sorting | multiple-orders:50-52 treats `orders.nth(0)` as the newest order. Comment: "Observed: newest order first" | **Unverified on paper.** It is a pinned guess unless the generator saw it live. The plan said "record whether oldest or newest is first". The test turns the record into a hard assertion, and bundles it with content checks (see multiple-orders) |
| Anonymous access | anonymous-access:13-18 asserts the empty state ('No results found', 'You have not placed any orders yet.'). Comment: "Observed: no redirect to login" | **Unverified on paper.** The plan accepted a redirect, an empty state, or a forbidden state. The test accepts only one of them. If the app redirects to login for anonymous visitors in some builds, the test fails for a reason that is not a defect |
| Track Your Order | order-controls:28-32 asserts URL `#/track-result?id=${orderId}`, heading `/Search Results/` containing the id, heading 'Ordered products', and a cell with the product name | The id comes from the completion URL, so it is not a guessed literal. The URL shape and the two heading strings are literals with no recorded source |
| Order ID format | `/^#[\w-]+$/` in order-details:36 and matches-api:40; `#${orderId}` elsewhere | Not guessed. The regex is looser than the format the plan observed (`#b553-d2e1acd10404cfef`), and every test cross-checks the exact id from the completion URL or the API. The "verify format" point is still unresolved, but nothing wrong is asserted |
| Unauthenticated API status | isolation-api:46-47 asserts HTTP 500. Comment: "Observed" | **Pinned current behaviour**, and probably a bug (Q2). The fix is above |

Also from the same family: logout-clears:27 has an "Observed: empty state" comment, with the same missing evidence as anonymous-access. The assertion is safe because it sits behind a positive control (see logout-clears).

Suggested action: do one live pass of the five unconfirmed items (sort order, anonymous page, track-result page, unauthenticated API status, vowel masking if you want it), write the observations into review-log.csv, and then keep the matching assertions. Where an observation looks like a bug (500 for anonymous), assert the intended behaviour and mark it `test.fail` as in story 08.

## Cross-cutting issues

- **Stock** (Q1) affects every file that buys Apple Juice.
- **Substring money assertions.** `toContainText(money(x))` is used in expensive-product:40, many-products:63, multiple-orders:56,62 and browser-back:53. Substring matching means '89.99¤' also matches '189.99¤' and '1.99¤' matches '11.99¤'. `moneyText()` exists in tests-ai/checkout/helper.ts:34 for exactly this and is imported nowhere in this folder. Use it, or use the `following-sibling` + `toHaveText` pattern from matches-api:41 and total-with-delivery:45.
- **Layout-tied locators.** `app-order-history .orders-container > div` (browser-back:36, expensive-product:33, many-products:44, multiple-orders:47, isolation-ui:19), `getByText('Total Price').first().locator('..')` (expensive-product:39, many-products:63) and `following-sibling::*[1]` (matches-api:41, quantity:50, total-with-delivery:45) all depend on DOM structure. If the card markup changes they break together. Put them in one helper (`orderCards(page)`, `orderTotal(card)`) so there is one place to fix.
- **Duplicated navigation.** The 4-line "Account, Orders & Payment, Order History" sequence is copied into 14 files, and re-implemented as a local `openOrderHistory` in new-order-appears:7, isolation-ui:21 and total-with-delivery:17. Move it into the helper from the Q1 proposal.
- **Absence assertions** mostly have controls, because most tests assert 'No results found' or a visible card first. Where I found one without, it is noted under the file.
- **Plan coverage.** Every plan scenario has a file. 2.1's title says "total" but order-details asserts none (see below). No scenario was dropped.

## Per-file findings

### open-from-menu: accept
Follows plan 1.1. Checks the email in the menu, the top-level items, all five submenu items, the URL, and the title. The title uses `mat-card-title` because it is not a heading role (line 30 comment), which is a reasonable adaptation. Nit: 'Privacy & Security' is checked by item name only (line 16), not by visible text.

### empty-state: edit (minor)
- Line 21 `getByText(/error/i)` is unscoped and matches any text anywhere on the page, including hidden text, and has no positive control. Fix in one sentence: scope it to `app-order-history` (or an alert role) and add `expect(await fetchOrders(...)).toHaveLength(0)` so the empty state is backed by data.
- Lines 19-20 (`Order ID`, table count 0) have a control from lines 17-18 (the component rendered). Good enough.

### direct-url-reload: edit
- Lines 30-31 go to `/#/search` and then `/#/order-history`. That is a hash change inside the same document, so the "direct URL" part of plan step 2 is an in-app route change, not a fresh load. Fix: add `await page.goto('about:blank')` before the second `goto`, so the app boots from the URL.
- Reload (line 24) is tested properly.
- Lines 28 and 35 (`No results found` count 0) have a control: the card is counted at lines 26 and 33.
- Stock: Apple.

### anonymous-access: accept, with one live confirmation
Matches plan 1.4 for the observed outcome. Controls: lines 15-16 prove the component rendered, and line 22 proves the menu opened and its locator works, so the zero-count assertions at lines 17-18 and 23-24 are meaningful. Risk: it pins one of three allowed outcomes with no recorded evidence (Q3). Confirm once on the live app and note it in the log. Uses no stock.

### order-details: edit
- **The total is never asserted.** The title is "items, total and status" and the story AC says each order shows "the total". The plan (2.1) omitted it, and 2.2 covers only Standard and One Day. The Fast Delivery total (the observed 5.48) is therefore not asserted anywhere except as an API-vs-UI match in matches-api. Fix: add `Total Price` equals `applePrice + carrotPrice + DELIVERY['Fast Delivery'].fee` using the same sibling locator as matches-api:41.
- Line 37 `getByText('In Transit')` is fine, but a stricter check would scope it to the card.
- Lines 47-56 check each row's four cells with `toHaveText`, which is exact. Good.
- Stock: Apple and Carrot.

### total-with-delivery: edit
- Lines 26-51 loop over two delivery speeds in one test. If the first fails, the second never runs, and the failure does not say which speed. Fix: generate one test per speed (`for (const speed of speeds) test(...)`).
- `await context.close()` (line 50) is not in a `finally`, so a failed assertion leaks the context. `isolation-api` shows the right pattern.
- The totals are exact (`toHaveText`) and formed from the card price plus `DELIVERY[speed].fee`. Good. Line 47 is redundant given line 46.
- Fast Delivery is covered only by order-details (after the fix above) and matches-api.
- Stock: Apple x2 per run.

### quantity-and-line-total: accept
Matches plan 2.3. Row cells and the order total use exact `toHaveText`, and line total is `2 * applePrice`. Prices come from the cards. Apple's per-user limit of 5 is not at risk with a quantity of 2. Line 27 discards the order id, which is fine. Stock: Q1.

### matches-api: accept
Matches plan 2.4. It compares order id, total, product names and quantities between API and UI, and checks the API status through `fetchOrders` (helper:230). Note that it proves UI equals API, not that the value is right. Correctness of the total is covered by total-with-delivery. Stock: Apple and Carrot.

### order-controls: edit
- **Line 24 can pass with the button missing.** The comment says the per-row review icons have the same accessible name 'Print order confirmation', so `.first()` would match an icon and the check passes even if the card-level Print button were removed. With one product there is always at least one row icon. Fix: scope the button to the card header (or assert the count equals 1 + number of rows).
- The same-name icons look like an accessibility bug in the app (a review icon labelled as print). Worth a note in the log, not a test change.
- Lines 28-32 depend on literal strings with no recorded source (Q3).
- Print is not clicked. The plan only asks for visibility, so that is fine.

### multiple-orders: edit
- **Lines 50-52** hard-code newest-first ordering with no recorded observation (Q3), and put the ordering and the content checks in the same assertions. If order flips, every card assertion fails with a confusing message. Fix: find each card by its order id (`orders.filter({ hasText: orderA })`) for the content checks, and assert ordering in a separate, clearly labelled check.
- Lines 56 and 62 use substring money matching. Apple and Banana appear to share a price, so the total check cannot show whether a price was swapped between orders. Use two products with different prices.
- Controls are good: `cardA.getByText(APPLE)` is visible (line 63), which backs `cardB.getByText(APPLE)).toHaveCount(0)` (line 58). Same for Banana.
- Stock: Apple and Banana.

### new-order-appears: accept
Matches plan 3.2. Line 20 shows the empty-state text is visible, which is the control for the absence check at line 27. A small gap: 'No results found' (line 28) is not shown visible earlier in this test, but the card count at line 29 retries until the new data arrives, so the test cannot pass on a stale page.

### basket-not-an-order: accept
Matches plan 3.3. It checks both the UI empty state and `fetchOrders` is empty, so it is backed by data. Absence of the product names (lines 23-24) has no control inside this test. Cheap fix if wanted: assert both names are visible on the basket page first. The title promises "basket is empty after order", which this test does not do (no order is placed). Use the plan's title.

### logout-clears: accept
Matches plan 4.3. The positive control is real: line 20 shows the order id in the same `history` locator that lines 30-33 later check for absence, and lines 28-29 wait for the empty state first. It does not assert that the token was removed. If Logout had failed, the order would still be visible and the test would fail, which is the right direction. The "Observed" empty-state comment has no evidence (Q3).

### expensive-product: edit
- Line 22 hard-codes `8999`. The scenario is about an expensive product, so this is defensible, but the plan says read prices from the cards. Fix: drop the literal and assert the price from the card.
- Line 40 uses substring matching, so a total of '189.99¤' would pass. Use `toHaveText` on the sibling total.
- Line 39 `getByText('Total Price').first().locator('..')` depends on layout (and `getByText('Total Price')` matches the column header as well). Use the sibling locator from matches-api:41.
- "Layout intact" in the plan is not checked beyond text.
- Stock: Fruit Press (Q1).

### many-products: edit
- Line 63 uses substring matching on the order total. With five prices summed, a wrong total that contains the right one as a substring would pass. Use exact `toHaveText`.
- Line 63 has the same layout dependency as expensive-product.
- Rows are checked with `toHaveText` on the cells, and the row count is asserted (line 50). Good.
- Five hard-coded product names (lines 17-18 plus helper constants) are not guaranteed to be on the first page of the product list (Q1).
- Stock: 5 different products per run.

### browser-back: accept
Matches plan 5.3. Back is tested for real (wallet URL asserted at line 43, then `goBack`, then URL and content checks). The console listener (lines 24-28) is attached after checkout, so checkout noise does not count. Nits: line 54 asserts no console errors anywhere on the page, which can fail on unrelated third-party noise (it passed 90/90 per the log, so leave it unless it flakes). Line 53 uses substring matching (see cross-cutting). Stock: Apple.
