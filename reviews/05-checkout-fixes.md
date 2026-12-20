# Story 05 (Checkout): review fix list

Scope: `tests-ai/checkout/` (9 specs + `helper.ts`, 13 tests) against `stories/05-checkout.md`, `specs/05-checkout.md` and the 8 decisions below.
Status: review only. No test file and no plan file has been edited. Baseline: the current suite passed 65/65 in 5x parallel after heal 2. I did not run it myself; everything below comes from reading the code. Items marked **verify by hand** are app behaviour I could not confirm from the code.

## Decisions (as given)

| # | Decision | Where it lands |
|---|---|---|
| 1 | Logged-out order summary and payment denied like the address page; `test.fail` finding | `step-gating` L37-52 |
| 2 | Login from checkout returns to the basket: works, normal test | `login-required` L38-48 |
| 3 | Over-limit address and ZIP are truncated: intended | `address-validation` L47-58 |
| 4 | Back navigation: do not pin reselection; assert totals and quantities only | `review-and-back` |
| 5 | Checkout disabled with an empty basket: intended | `post-order-basket` L20-25 |
| 6 | Users registered via the API; happy path and post-order verify the order in order history. **Answer: the API check of order history (`fetchOrders`) is enough; no order-history page check needed.** | `helper.createUser`, `helper.fetchOrders`, `happy-path`, `post-order-basket` |
| 7 | Register from checkout loses `redirectUrl`: new `test.fail` | **missing** |
| 8 | `Pay NaN¤` after browser Back: new `test.fail`. **Confirmed by hand:** after reaching the order summary, pressing browser Back to payment shows `Pay NaN¤` on the Pay button. | **missing** |

## Verdicts

| File | Verdict |
|---|---|
| `helper.ts` | accept with edits |
| `happy-path.spec.ts` | edit |
| `login-required.spec.ts` | edit (add decision 7, strengthen decision 2) |
| `step-gating.spec.ts` | edit (decision 1 is implemented but weak) |
| `address-validation.spec.ts` | edit (one vacuous assertion) |
| `card-validation.spec.ts` | accept, one gap |
| `delivery-speed.spec.ts` | edit (contradicts review-and-back on Back buttons) |
| `review-and-back.spec.ts` | edit (add decision 8 and order check) |
| `post-order-basket.spec.ts` | edit (revisit check does not test what its title says) |
| `reuse-saved.spec.ts` | accept |

## Cross-cutting

1. **`test.fail` hides setup failures.** `test.fail` passes on any failure, so a flake in `dismissBanners`, `addToBasket` or user setup shows as an "expected" failure. For every `test.fail` test (the two existing ones, plus the two new ones below) the setup must be covered by a plain test that runs the same steps. `step-gating` L29-35 already does this for decision 1 (same guest setup, address page). Keep it in the same file and keep its setup identical to the loop tests. Decisions 7 and 8 need the same: see the new tests.
2. **Contradiction about Back buttons.** `delivery-speed` L33 says "the wizard pages have no Back buttons, so use browser history". `review-and-back` L43 clicks `Back` on the payment page, and `address-validation` L61 clicks `Back` on the address form. One of these is wrong. **Verify by hand** which pages have a Back button, then make both tests use the same approach and fix the comment. Browser `goBack` is also what decision 8 needs, so the two navigation types must not be mixed up.
3. **Product price is read from the product card** (`helper` L74-80) and used as the oracle for basket, summary and order totals. If the card shows a wrong price, every total check agrees with it. Optional: read the price from `GET /api/Products` once and compare it with the card in `productPriceCents`.
4. **Header and naming:** all 9 specs have the correct `// spec: specs/05-checkout.md`. Fine.

## Per file

### helper.ts: accept with edits
- L76: `.first()` on the product card is a positional pick. `addToBasket` (L95) uses the same filter without `.first()`, so it is inconsistent. Remove `.first()` so a duplicate product name throws instead of silently picking one.
- L97-99: `before` is read once, immediately after the card button is visible. The badge may not have rendered or refreshed yet (an unrendered badge reads as 0). Then `before + 1` can be satisfied by an older count. Fix: `await expect(badge).toHaveText(/\d+/)` (or wait for the badge to be stable) before reading `before`. Low risk with 3 adds in `review-and-back`, but that is the test that matters most.
- L188-189: the comment says `/rest/order-history` is "the same data the order-history page shows". That is an unverified assumption, and decision 6 now relies on the API read alone. Soften the comment to "server-side view of the user's orders" so it claims nothing about the page.
- L138 comment: "clicking an already selected radio keeps it selected". This is what makes decision 4 work without pinning reselection. **Verify by hand** (click the selected delivery radio and the selected card radio after going Back). If a click toggles it off, `review-and-back` fails for the wrong reason.
- Add `registerViaUi(page)` (needed by new test 7): fill the registration form, choose a security question, submit, wait for `POST /api/Users` (201) and for the app to leave `#/register`. The git log says UI registration had a dropdown race (`0081edf`). Open the `mat-select`, wait for the option to be visible, then click it. This is the one place where decision 6 (register via the API) does not apply, because the registration UI is the thing under test.
- Add `expectPayButton(page, cents)` (needed by new test 8), see below.

### happy-path.spec.ts: edit
Decision 6: the order is verified through the API (`fetchOrders` L104-109: count, order id, total, product, quantity). Confirmed sufficient: no order-history page check is needed here. No change.
- L84: `getByText(ADDRESS.name).first()` is a positional pick, and "Jane Doe" appears twice on the summary (address and card name). It can pass with the name present only in the card block. Remove it (L83 already anchors on the unique `ADDRESS.line`), or scope it to the address block (**verify by hand** what contains `ADDRESS.line` and filter on it).
- L28, L56: both Continue-disabled checks are fine: L60 and L61-62 prove the button enables and works.
- L92: the `Total Price` row check is a real total check (price + fee, with price read independently from the card). Good.
- L107-109: total, product name and quantity on the server. Good, this is the main guard against "UI right, order wrong".
- Not covered by the happy path, fine to leave: wallet payment, promotions.

### login-required.spec.ts: edit
Decision 2 (L40-48): it is a normal test with no `test.fail`. Correct. But it is weaker than it looks:
- L47: `/#\/basket/` does not match the login URL (`%2Fbasket`), so it cannot pass early. But it also does not prove the user is logged in or that the basket is the right one. Add: `toHaveURL(/#\/basket$/)`, the basket heading contains the email (as in story 04), and the Apple Juice row is present with quantity 1. Why: a redirect that lands on an anonymous basket would pass today.
- L44-46: the login is not waited for. It is fine (the URL assertion waits), but a failed login (401) would show as a timeout on L47. Wait for the login response (as `loginViaUi` does) and assert 200, so a login problem reads as one.
- L42: the user is created after the redirect is already in the URL. That is fine (the redirect is opened first), but note the test depends on the guest's `redirectUrl` staying in the URL while the API creates the user. No change needed.

Decision 7: **missing.** Add the new test below.

Test 1 (L16-36): accept. L12 is a good control that `redirectUrl` is present at the start. L26 creates the user via the API after visiting the registration page (L24-25): that is consistent with decision 6, and the test name should not claim registration was exercised. Rename to "...asks to log in at checkout, keeps the basket after login" and drop "register" from the comments, or keep as is. Low priority.
- L7: `import('@playwright/test').Page` inline: import the `Page` type at the top instead (style only).

### step-gating.spec.ts: edit
- L10-27 (gating without selection): accept. Each disabled check is followed by the action that enables it (L19 and L25-26).
- L29-35 (address page denied): accept, and keep. This is the control for the setup of L44-51.
- L44-51 (decision 1, order summary and payment): implemented as `test.fail`, which is what the decision says. Problems:
  - L50: `not.toHaveURL(/#\/order-completion/)` is vacuous: the route is never `order-completion` in this test, so it passes with or without the fix. Replace with the same content check as L34: the page content must not be shown. Use `getByRole('heading', { name: 'Order Summary' })` and `getByRole('heading', { name: 'My Payment Options' })` with `toHaveCount(0)` (headings from `happy-path` L63; **verify by hand** the summary heading). Why: with only the message check (L49), an app that shows the message AND still renders the page would pass after the "fix".
  - Put the content check before the message check, or make both assertions soft-free and ordered, so the intended failure is one clear assertion. Today the first assertion to fail is L49 (message missing). That is the intended one, so this is OK, but then add a control just before it so the failure is not a navigation problem: `await expect(page).toHaveURL(new RegExp(url.replace('/#', '#')))` after `goto`. **Verify by hand** that the denied address page keeps the URL (L32); if it redirects, drop this control.
  - The first `test.fail` assertion today is L49 and only L49 is expected to fail. Confirm with a run that the failure comes from L49 and not from L46-47 (`addToBasket` poll or banners). Run it once with `--reporter=list` and check the error text of the expected failure.
  - The two loop tests share one body: the title and annotation include `${url}` and `${label}`, good for the report. The array should be `as const` so `url` is typed.
- No test covers a logged-out user who reaches `#/delivery-method` or `#/order-completion/<id>`. Not part of the decisions. Mention only.

### address-validation.spec.ts: edit
- L24-45: required fields. Each field is emptied with a control before and after (L39, L44). Good. Note `State` optionality is shown only by L38-39 (submit enabled without State).
- L49-58 (decision 3): truncation is asserted on the value and the counter (L53-56). Good. Problems:
  - L57: `getByText('Max. 160 characters')` is the static hint of the field. It is very likely visible at all times, so it asserts nothing. **Verify by hand** that it is also visible when the field is empty, and if so remove it.
  - `getByText('5/8')` (L49) and `'9/160'` (L50) are substring matches. Use `{ exact: true }`.
  - The test never submits the truncated values. The decision says the input is truncated, but the risk is the stored address. Optional: submit once with the 200-character street and assert the saved row shows a 160-character street. Skip if the row display is truncated by the UI.
- L64-65: `radio` count 0 and Continue disabled after Back. The control is L76 (one radio after saving). Good. The control is far from the check and is also the only use of `radio` without a row filter. Fine.
- L61: the `Back` button on the address form. See cross-cutting 2.

### card-validation.spec.ts: accept
- L24-26 are disabled assertions with a control (L29-30: the valid form enables Submit). Good. L26 (`/^Pay /` disabled): the Pay button is the wallet payment (spec L91). Keep the control in mind: with no wallet balance, the button is disabled for a reason that has nothing to do with the card form. It is not a card-validation check. Remove L26 or rename the comment ("wallet Pay stays disabled").
- L34, L37, L42: counters are substring matches: use `exact: true`.
- Gap: expiry month and year are never validated (the form fills them in `fillCardForm` L148-149 and no test clears them). The "valid except one field" pattern is applied to name (L44) and card number (L33, L36) only. If an empty expiry is possible, add it; **verify by hand** whether the selects have a default value. If they do, say so in a comment and skip.

### delivery-speed.spec.ts: edit
- L18-20, L23-24: Continue disabled until a radio is selected, and enables after. Good.
- L30-31, L42-43: the delivery fee and the total are checked on the summary, with the price read from the page. Good, and both One Day and Standard are covered (Fast is covered by `happy-path`).
- L33 comment and L35-38: the test goes back with browser history and says there are no Back buttons. That contradicts `review-and-back` L43. See cross-cutting 2.
- The summary is checked but the order is never placed, so a wrong stored total would not be caught. Optional: after L43, `placeOrder` and assert `fetchOrders` total equals the Standard price. Cheap, and it proves the changed delivery choice was what was charged.
- Completion text (`delivered in N days`) is not checked for One Day (1 day). Optional.

### review-and-back.spec.ts: edit
Decision 4: the test does not pin reselection. `chooseDeliveryAndContinue` and `selectCardAndContinue` click the radios whether or not they are kept, and the assertions are totals and quantities only (L48-50). That is what the decision asks.
- L31-37, L48: totals are checked before and after, with two different prices (L15 guard). Good control.
- L49-50: quantities after going back and forward. Good.
- L43: `Back` button on the payment page, see cross-cutting 2. This test goes `goBack()` once and then clicks Back once, which is a mix of both navigation types. Decision 8 (Pay NaN) is about **browser** Back. Keep the `goBack()` at L41 as the Pay NaN path.
- Gap: the order is never placed after the round trip. Quantities shown on the summary could be right while the basket sent to the server is doubled. Optional but recommended: after L50, `placeOrder` and assert via `fetchOrders` that the order holds Apple x2 and Carrot x1 at `items + fee`.
- **Missing:** decision 8 test, see below.

### post-order-basket.spec.ts: edit
- L12-16: control that the basket holds the item and the badge shows 1. Good. Add `await expect(page.getByRole('button', { name: 'Checkout' })).toBeEnabled()` here. Why: decision 5 says Checkout is disabled for an empty basket, and L25 `toBeDisabled()` has no explicit control. It exists only implicitly (`goToOrderSummary` clicks it successfully later), and the implicit control is after the fact.
- L20-25 (decision 5): empty basket after the order: badge 0, total 0, no row, Checkout disabled. Good. There is no test of a never-filled basket (a fresh user). Optional: assert Checkout disabled for a user with an empty basket from the start. This is the plain case of decision 5.
- L27-32: "revisiting does not create a second order" is only a `goto` of the completion URL. An order is created by clicking **Complete your purchase**, and nothing in this test can click it again, so a double-submit bug would not be caught. The test can pass while the feature is broken. Fix: after L18, `page.goBack()` to the summary (or go to `#/order-summary`); if "Complete your purchase" is available, click it and assert the order count stays 1; if the page is denied or empty, assert that. **Verify by hand** what the app does there before writing it. Keep L28-32 as a smaller check, but L29 is trivially true (it asserts the URL just navigated to), drop it.
- L34-35: order history shows the order. This is the decision 6 check. Good.

### reuse-saved.spec.ts: accept
- L27-30, L37-41: saved address and card listed once, with details. L41 Pay amount for Standard Delivery (fee 0) is the item price. Good.
- L51-56: two orders on the server, the second one holds only Banana at the right total. Good; this is the check that the first order's items were not carried over.
- L40: `` `${CARD.month}/${CARD.year}` `` cell. Matches `happy-path` L76. Fine.
- Optional: assert the first order's content is unchanged (Apple, original total).

## New tests (decisions 7 and 8)

### New test A: `login-required.spec.ts`, "After registering from checkout the user returns to the basket" (decision 7)
Intended behaviour: guest at checkout is sent to login with `redirectUrl=/basket`, registers through the UI, logs in, and ends up on the basket. Current behaviour (checked by hand): after registering, the login page has no `redirectUrl`, and the user lands on `#/search`.

```ts
test('After registering from checkout the user returns to the basket', async ({ page }) => {
  test.fail(true, 'Finding: registering from checkout loses redirectUrl; after login the user lands on #/search');
  await guestCheckout(page);                       // control: login URL has redirectUrl=%2Fbasket, badge 1 (L12 + L20)
  await expect(page.getByRole('button', { name: 'Show the shopping cart' })).toContainText(/Basket\s*1$/);
  await page.getByRole('link', { name: 'Not yet a customer?' }).click();
  await expect(page).toHaveURL(/#\/register/);
  const { email, password } = await registerViaUi(page);   // controls: POST /api/Users 201, page left #/register
  // After registration the app shows the login page. Log in from it WITHOUT navigating to #/login ourselves.
  await expect(page).toHaveURL(/#\/login/);
  await page.locator('#email').fill(email);
  await page.locator('#password').fill(password);
  const [loginResponse] = await Promise.all([
    page.waitForResponse((r) => r.url().includes('/rest/user/login') && r.request().method() === 'POST'),
    page.locator('#loginButton').click(),
  ]);
  expect(loginResponse.status()).toBe(200);        // control: login worked
  await expect(page.getByRole('button', { name: 'Show the shopping cart' })).toBeVisible();
  // Intended assertion (the only one expected to fail):
  await expect(page).toHaveURL(/#\/basket$/);
});
```
Rules for this test:
- The intended failure must be the last assertion only. Everything before it is a control (guest redirect present, registration 201, login 200). If any control fails, the test fails earlier for a different reason, and the `test.fail` would still report "expected". So run it once and read the error: it must point at the final `toHaveURL`.
- Do **not** assert that `redirectUrl` is missing from the login URL or that the user lands on `#/search` (that pins the bug).
- Register through the UI: this is the one test where decision 6 does not apply. Use the unique-email pattern from `createUser`. Wait for the option list in the security-question dropdown (see `helper`).
- Optional: also assert the Apple row is still in the basket after login, but only as a plain assertion before the final one if you want it to be a control (**verify by hand** that the guest basket survives registration; story 05 spec L45 says it was kept).

### New test B: `review-and-back.spec.ts`, "Pay button shows the correct total after browser Back" (decision 8)
Intended behaviour: after browser Back from the order summary to the payment page, the Pay button shows the order total, not `Pay NaN¤`. **Confirmed by hand:** after reaching the order summary, pressing the browser Back button to return to payment shows `Pay NaN¤`. The test uses this path (`page.goBack()` from `#/order-summary`), not the page's own Back button.
- **Still to check by hand:** what the Pay button shows on the first visit of the payment page: items only, or items + delivery? The expected value in the test must come from that first visit. The `reuse-saved` L41 check only works for Standard Delivery (fee 0) and does not tell which it is.
- Add a helper in `helper.ts`: `expectPayButton(page, cents)` using `page.getByRole('button', { name: /^Pay / })` and `toHaveAccessibleName(new RegExp(`^Pay ${escaped money(cents)}$`))` (exact amount, so `NaN` and `1.99` vs `11.99` cannot both match).

```ts
test('Pay button shows the correct total after browser Back', async ({ page, request }) => {
  test.fail(true, 'Finding: after browser Back the Pay button shows "Pay NaN¤"');
  await setupLoggedInUser(page, request);
  const price = await productPriceCents(page, APPLE);
  const fee = DELIVERY['Fast Delivery'].fee;
  await addToBasket(page, APPLE);
  await startCheckout(page);
  await addAddressAndContinue(page);
  await chooseDeliveryAndContinue(page, 'Fast Delivery');
  await expectPayButton(page, price + fee);        // control: first visit is correct (adjust to what you saw by hand)
  await addCardAndContinue(page);                  // to the order summary
  await page.goBack();
  await expect(page).toHaveURL(/#\/payment\/shop/);   // control: Back landed on the payment page
  await expect(page.getByRole('button', { name: /^Pay / })).toBeVisible();   // control: the button is there
  await expectPayButton(page, price + fee);        // intended failure: NaN
});
```
Rules:
- The first-visit `expectPayButton` is the positive control for both the locator and the expected number. Without it, a wrong expectation would make the test "fail as expected" forever.
- Only the last line may fail. Run it once and read the error: it must be `Pay NaN¤` against the expected name.
- A plain assertion `not.toContain('NaN')` alone would miss a wrong-but-numeric amount, so keep the exact-amount check.
- Keep it as its own test (one `test.fail`, one finding) rather than adding it to `review-and-back`, which has to stay green. The `test.fail` and the first-visit control stay, as decided.
- Use browser `page.goBack()` only; do not click the page's `Back` button, since the NaN was confirmed on the browser Back path.

## Priority

1. Add the two new tests (decisions 7 and 8) with their controls.
2. `step-gating` L50: replace the vacuous assertion with the content-absent check; add the URL control.
3. `post-order-basket` L27-32: make the revisit check test a real second order attempt.
4. Settle the Back button contradiction (`delivery-speed` L33 vs `review-and-back` L43) and fix whichever comment is wrong.
5. `login-required` L47: assert the user is logged in and the item is in the basket.
6. `address-validation` L57 vacuous hint; `happy-path` L84 and `helper` L76 positional picks; `exact: true` on the counter texts.
7. Optional: order checks after the round trip (`review-and-back`) and after the delivery change (`delivery-speed`).
