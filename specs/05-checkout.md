# Story 05 Checkout Test Plan

## Application Overview

OWASP Juice Shop at http://localhost:3001. Checkout flow observed: Basket (#/basket) -> Checkout -> Select address (#/address/select) -> Add address (#/address/create) -> Delivery method (#/delivery-method) -> Payment (#/payment/shop) -> Order summary (#/order-summary) -> Order completion (#/order-completion/<id>). Unauthenticated Checkout redirects to #/login?redirectUrl=%2Fbasket. Observed: after registering and logging in from that redirect, the app landed on #/search (not back on the basket), but the basket item was kept. Seed: tests-ai/seed.spec.ts dismisses the welcome banner and cookie message (dismiss them only once; they are already gone on later steps). Each test starts from a fresh state and registers its own unique user (email like checkout<timestamp>@example.com, password Passw0rd!x, any security question and answer). Test data: address Jane Doe / Serbia / 123456789 / 11000 / 1 Main St / Belgrade; card Jane Doe / 4111111111111111 / month 12 / year 2090. Delivery options: One Day 0.99 (1 day), Fast 0.50 (3 days), Standard 0.00 (5 days). Apple Juice (1000ml) costs 1.99.

## Test Scenarios

### 1. Checkout

**Seed:** `tests-ai/seed.spec.ts`

#### 1.1. Happy path: complete checkout with new address and new card

**File:** `tests-ai/checkout/happy-path.spec.ts`

**Steps:**
  1. Register a new unique user, log in, add Apple Juice (1000ml) to the basket, open the basket via 'Show the shopping cart'.
    - expect: Basket lists Apple Juice qty 1 price 1.99, Total Price 1.99, Checkout button visible
  2. Click Checkout.
    - expect: URL is #/address/select, heading 'Select an address', Continue disabled
  3. Click 'Add New Address', fill all required fields with test data, click Submit.
    - expect: Returns to address select with the new address row (Jane Doe, '1 Main St, Belgrade, , 11000', Serbia)
  4. Select the address radio and click Continue.
    - expect: URL is #/delivery-method; address details and phone shown; three delivery options listed; Continue disabled
  5. Select Fast Delivery and click Continue.
    - expect: URL is #/payment/shop, heading 'My Payment Options', Pay button shows 2.49
  6. Expand 'Add new card', fill name, card number, month 12, year 2090, Submit.
    - expect: Card appears as ************1111, Jane Doe, 12/2090
  7. Select the card radio and click Continue.
    - expect: URL is #/order-summary showing address, 'Card ending in 1111', basket item, Items 1.99, Delivery 0.50, Promotion 0.00, Total 2.49
  8. Click 'Place your order and pay'.
    - expect: URL matches #/order-completion/<id>; 'Thank you for your purchase!' shown; delivery in 3 days; summary lists Apple Juice and total 2.49

#### 1.2. Unauthenticated user is asked to log in at checkout and keeps basket

**File:** `tests-ai/checkout/login-required.spec.ts`

**Steps:**
  1. As a guest, add Apple Juice to the basket, open the basket, click Checkout.
    - expect: Redirected to #/login?redirectUrl=%2Fbasket; Login form shown; basket badge still 1; 'Not yet a customer?' link present
  2. Click 'Not yet a customer?' and register a new account.
    - expect: Registration succeeds and login page shown
  3. Log in with the new account, open the basket and click Checkout.
    - expect: Basket still contains Apple Juice; Checkout leads to #/address/select (note: post-login redirect lands on #/search rather than basket; record as observation)

#### 1.3. Existing address and card are reusable on a second order

**File:** `tests-ai/checkout/reuse-saved.spec.ts`

**Steps:**
  1. Complete a full order (as in happy path). Add another product and start checkout again.
    - expect: Address select lists the previously saved address
  2. Select the saved address, choose Standard Delivery, continue.
    - expect: Payment page shows the saved card ************1111 without re-adding; Pay shows item price + 0.00
  3. Select saved card, review, place order.
    - expect: Order completion shown with delivery in 5 days and correct total

#### 1.4. Delivery speed choices change delivery cost and total

**File:** `tests-ai/checkout/delivery-speed.spec.ts`

**Steps:**
  1. Reach the delivery-method page with Apple Juice in basket.
    - expect: Continue disabled until a speed is selected
  2. Select One Day Delivery, continue to review (with address and card set up).
    - expect: Delivery 0.99, Total 2.98
  3. Go back to delivery, choose Standard Delivery, proceed to review.
    - expect: Delivery 0.00, Total 1.99

#### 1.5. Address form validation

**File:** `tests-ai/checkout/address-validation.spec.ts`

**Steps:**
  1. Go to #/address/create via checkout. Leave all fields empty.
    - expect: Submit is disabled
  2. Fill all required fields except one at a time (Name, Country, Mobile Number, ZIP Code, Address, City); State is optional.
    - expect: Submit stays disabled while any required field is empty; enabled once all required filled without State
  3. Enter a ZIP code longer than 8 characters and an address longer than 160 characters.
    - expect: Counters show 8 and 160 limits; validation error or input is blocked and Submit disabled when exceeded
  4. Click Back from the form.
    - expect: Returns to address select without creating an address

#### 1.6. Card form validation

**File:** `tests-ai/checkout/card-validation.spec.ts`

**Steps:**
  1. Reach payment page, expand 'Add new card', leave fields empty.
    - expect: Submit disabled; Continue disabled; Pay with wallet disabled
  2. Enter a card number with fewer than 16 digits and with more than 16 digits.
    - expect: Submit disabled or validation error; counter 0/16 style indicator reflects length
  3. Enter valid data except leave Name empty.
    - expect: Submit disabled
  4. Without selecting a saved card, try to click Continue.
    - expect: Continue remains disabled; cannot reach review

#### 1.7. Cannot skip steps by direct navigation or without required selection

**File:** `tests-ai/checkout/step-gating.spec.ts`

**Steps:**
  1. Log in with a basket item, open #/address/select with no address selected.
    - expect: Continue disabled
  2. On delivery-method without a speed selected.
    - expect: Continue disabled
  3. As a logged-out user, navigate directly to #/order-summary, #/payment/shop and #/address/select.
    - expect: User is redirected to login or denied access; no order is created

#### 1.8. Review order shows accurate summary and Back navigation preserves choices

**File:** `tests-ai/checkout/review-and-back.spec.ts`

**Steps:**
  1. Add two units of Apple Juice and one Banana Juice, complete steps up to the order summary.
    - expect: Summary lists both items with quantities and prices; Items total equals sum; Total = Items + Delivery - Promotion
  2. Use browser Back / Back buttons to return to payment and delivery pages, then return to review.
    - expect: Earlier selections remain or must be reselected without errors; totals still correct

#### 1.9. Basket is empty after order and empty-basket checkout is handled

**File:** `tests-ai/checkout/post-order-basket.spec.ts`

**Steps:**
  1. Complete an order, then open the basket.
    - expect: Basket is empty, badge shows 0 and Checkout is not usable/does not create an order
  2. Navigate to #/order-completion/<previous id> again and #/order-history.
    - expect: Order appears in order history/track orders; no duplicate order is created
