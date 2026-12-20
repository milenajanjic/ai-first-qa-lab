# Story 09: See my order history

## Application Overview

OWASP Juice Shop at http://localhost:3001. Logged-in users open Account (button 'Show/hide account menu') -> 'Orders & Payment' (menuitem 'Show Orders and Payment Menu', expands a submenu) -> 'Order History' (menuitem 'Go to order history page') which routes to #/order-history. Observed: a new user with no orders sees heading 'Order History', 'No results found' and 'You have not placed any orders yet.' After placing an order (Apple Juice 1.99 + Carrot Juice 2.99, Fast Delivery 0.50) the page shows a card per order: 'Order ID' (#b553-d2e1acd10404cfef style), 'Total Price' 5.48 (includes delivery fee, so it is NOT the sum of the line totals 4.98), 'Bonus' 0, status text 'In Transit', icon buttons 'Track Your Order' and 'Print order confirmation', and a table with columns Product / Price / Quantity / Total Price, one row per product, plus a rate_review icon per row. Server API GET /rest/order-history (Bearer token) returns the user's orders; the existing helper fetchOrders in tests-ai/checkout/helper.ts wraps it. Story ACs: open from Account -> Orders & Payment; each order shows items, total and status; only own orders visible. Every test starts from fresh state: seed (dismiss welcome banner and cookie message), then create a unique user via API (createUser) and log in via UI (loginViaUi), reusing helpers from tests-ai/checkout/helper.ts. Orders are placed with the checkout helpers (addToBasket, goToOrderSummary, placeOrder); to keep tests fast, orders for non-checkout tests may be created through the UI helpers once per test. Amounts use the 0.00¤ format; read prices from the product cards rather than hard-coding. Status values other than 'In Transit' were not observed (verify whether the status ever changes, e.g. Delivered). Anonymous access to #/order-history was not explored (verify).

## Test Scenarios

### 1. Opening order history

**Seed:** `tests-ai/seed.spec.ts`

#### 1.1. Open order history via Account menu

**File:** `tests-ai/09-order-history/open-from-menu.spec.ts`

**Steps:**
  1. Seed, create and log in a unique user
    - expect: User is logged in; Account menu shows the user's email
  2. Click 'Show/hide account menu'
    - expect: Menu shows the user email, 'Orders & Payment', 'Privacy & Security', 'Logout'
  3. Click 'Orders & Payment'
    - expect: Submenu shows 'Order History', 'Recycle', 'My saved addresses', 'My Payment Options', 'Digital Wallet'
  4. Click 'Order History'
    - expect: URL is #/order-history
    - expect: Heading 'Order History' is visible

#### 1.2. Empty state for user with no orders

**File:** `tests-ai/09-order-history/empty-state.spec.ts`

**Steps:**
  1. Log in as a brand new user and open Order History from the menu
    - expect: 'No results found' and 'You have not placed any orders yet.' are shown
    - expect: No order cards, no Order ID, no error message

#### 1.3. Direct URL and reload keep the history

**File:** `tests-ai/09-order-history/direct-url-reload.spec.ts`

**Steps:**
  1. Log in, place one order, open Order History
    - expect: The order is listed
  2. Reload the page, then navigate directly to /#/order-history
    - expect: Session persists and the same order is still listed after each

#### 1.4. Anonymous visitor cannot see order history

**File:** `tests-ai/09-order-history/anonymous-access.spec.ts`

**Steps:**
  1. Without logging in, open /#/order-history directly (verify actual behavior)
    - expect: No order data is displayed; user is redirected to login or sees an empty/forbidden state
    - expect: Account menu offers no Orders & Payment entry while logged out

### 2. Order contents, total and status

**Seed:** `tests-ai/seed.spec.ts`

#### 2.1. Single order shows items, total and status

**File:** `tests-ai/09-order-history/order-details.spec.ts`

**Steps:**
  1. Log in, add Apple Juice and Carrot Juice, check out with Fast Delivery, place the order
    - expect: Order completion page is shown
  2. Open Order History from the Account menu
    - expect: Exactly one order card is shown with an 'Order ID' starting with '#' that matches the id in the order-completion URL (compare the suffix; verify format)
    - expect: Status text 'In Transit' is shown
    - expect: Product table has columns Product, Price, Quantity, Total Price
    - expect: Rows: Apple Juice (1000ml) price 1.99 qty 1 total 1.99; Carrot Juice (1000ml) price 2.99 qty 1 total 2.99

#### 2.2. Order total includes delivery fee

**File:** `tests-ai/09-order-history/total-with-delivery.spec.ts`

**Steps:**
  1. Place an order for Apple Juice with Standard Delivery (0 fee), then another user's order with One Day Delivery (0.99 fee), reading product price from the card
    - expect: Total Price equals line total plus delivery fee in each case (Standard: 1.99, One Day: 2.98)
    - expect: Total Price format is two decimals with the currency symbol, never NaN

#### 2.3. Quantity greater than one is reflected in line and total

**File:** `tests-ai/09-order-history/quantity-and-line-total.spec.ts`

**Steps:**
  1. Add Apple Juice twice and Banana Juice once, check out with Standard Delivery, open Order History
    - expect: Apple Juice row shows quantity 2 and line total = 2 x price
    - expect: Banana Juice row quantity 1
    - expect: Order Total Price = sum of line totals (Standard has 0 fee)

#### 2.4. Order history matches the server data

**File:** `tests-ai/09-order-history/matches-api.spec.ts`

**Steps:**
  1. Place an order, then read GET /rest/order-history via fetchOrders
    - expect: API returns one order with same orderId, totalPrice and product names/quantities as displayed in the UI

#### 2.5. Order controls are present

**File:** `tests-ai/09-order-history/order-controls.spec.ts`

**Steps:**
  1. Place an order, open Order History
    - expect: Buttons 'Track Your Order' and 'Print order confirmation' are visible on the order card
    - expect: Clicking 'Track Your Order' navigates to a track-result page for that order id (verify) without errors

### 3. Multiple orders

**Seed:** `tests-ai/seed.spec.ts`

#### 3.1. Two orders are both listed as separate cards

**File:** `tests-ai/09-order-history/multiple-orders.spec.ts`

**Steps:**
  1. Place order A (Apple Juice), then order B (Banana Juice) as the same user
    - expect: Two different order ids are returned from checkout
  2. Open Order History
    - expect: Two order cards are listed, each with its own id, total, status and only its own product rows
    - expect: Order A does not contain Banana Juice and order B does not contain Apple Juice
    - expect: Ordering is consistent (record whether oldest or newest is first; verify)

#### 3.2. New order appears without re-login

**File:** `tests-ai/09-order-history/new-order-appears.spec.ts`

**Steps:**
  1. Open Order History (empty), then place an order and return to Order History
    - expect: Empty-state message is gone and the new order is listed

#### 3.3. Basket is empty after order and does not appear as an order

**File:** `tests-ai/09-order-history/basket-not-an-order.spec.ts`

**Steps:**
  1. Add products to the basket but do not complete checkout; open Order History
    - expect: Empty-state is shown; unpurchased basket items are not listed as an order

### 4. Order privacy (own orders only)

**Seed:** `tests-ai/seed.spec.ts`

#### 4.1. User B does not see user A's orders

**File:** `tests-ai/09-order-history/isolation-ui.spec.ts`

**Steps:**
  1. Create users A and B. As A place an order with Apple Juice and note its id
    - expect: A sees the order
  2. Log out, log in as B (fresh browser context or after Logout), open Order History
    - expect: B sees the empty state; A's order id and products do not appear
  3. As B place an order for Banana Juice and reopen Order History
    - expect: Only B's order is listed; A's order id is absent

#### 4.2. Order history API returns only the caller's orders

**File:** `tests-ai/09-order-history/isolation-api.spec.ts`

**Steps:**
  1. Place an order as A and an order as B (separate contexts)
    - expect: fetchOrders for A contains only A's order id; fetchOrders for B contains only B's order id
  2. Call GET /rest/order-history without a token
    - expect: Request is rejected or returns no orders (verify status code); no other user's data leaks

#### 4.3. Logout clears order history from view

**File:** `tests-ai/09-order-history/logout-clears.spec.ts`

**Steps:**
  1. As a user with an order, view Order History, click Logout, then navigate to /#/order-history
    - expect: Order data is not displayed to the logged-out visitor

### 5. Edge cases

**Seed:** `tests-ai/seed.spec.ts`

#### 5.1. Order with expensive product renders correctly

**File:** `tests-ai/09-order-history/expensive-product.spec.ts`

**Steps:**
  1. Order Fruit Press (89.99) and open Order History
    - expect: Price, line total and order total show 89.99 and are not truncated or malformed; layout intact

#### 5.2. Many products in one order

**File:** `tests-ai/09-order-history/many-products.spec.ts`

**Steps:**
  1. Add five different products, check out, open Order History
    - expect: All five products appear as rows in a single order card with correct quantities and line totals

#### 5.3. Order History page survives navigation back

**File:** `tests-ai/09-order-history/browser-back.spec.ts`

**Steps:**
  1. Open Order History, go to Digital Wallet from the menu, press browser Back
    - expect: Order History is shown again with the same orders and no console errors
