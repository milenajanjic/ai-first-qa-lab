# Story 06: Change quantities in my basket

## Application Overview

Test plan for OWASP Juice Shop basket quantity management at http://localhost:3001. Basket page (#/basket) shows a table with rows (image, name, quantity with minus and plus icon buttons, unit price, trash/remove button), a "Total Price: X¤" label and a Checkout button. The header cart badge shows the item count. Observed on the anonymous basket: price column shows the unit price (does not change with quantity); Total Price is the sum of unit price x quantity; the minus button at quantity 1 keeps the row at quantity 1 (does not remove it). Reference data: Apple Juice (1000ml) 1.99¤, Apple Pomace 0.89¤ (first two products on the home page). All tests assume a fresh browser context, seed (welcome banner and cookie dialog dismissed), and an empty basket.

## Test Scenarios

### 1. Basket quantity and removal

**Seed:** `tests-ai/seed.spec.ts`

#### 1.1. Increase quantity updates quantity and total

**File:** `tests-ai/06-basket-quantity/increase-quantity.spec.ts`

**Steps:**
  1. Click 'Add to Basket' on the first product (Apple Juice (1000ml)) and the second (Apple Pomace), then click 'Show the shopping cart'.
    - expect: URL is #/basket; two rows each with quantity 1; Total Price: 2.88¤
  2. Click the plus button in the Apple Juice row once.
    - expect: Apple Juice quantity is 2; unit price remains 1.99¤; Total Price: 4.87¤; Apple Pomace unchanged at 1
  3. Click the plus button in the Apple Juice row several more times (to quantity 5).
    - expect: Quantity shows 5; Total Price: 10.84¤ (5 x 1.99 + 0.89)

#### 1.2. Decrease quantity updates quantity and total

**File:** `tests-ai/06-basket-quantity/decrease-quantity.spec.ts`

**Steps:**
  1. Add Apple Juice, open basket, click plus twice (quantity 3, total 5.97¤).
    - expect: Quantity 3; Total Price: 5.97¤
  2. Click the minus button once.
    - expect: Quantity 2; Total Price: 3.98¤
  3. Click the minus button again.
    - expect: Quantity 1; Total Price: 1.99¤

#### 1.3. Decrease at quantity 1 does not go below 1 (boundary)

**File:** `tests-ai/06-basket-quantity/decrease-at-minimum.spec.ts`

**Steps:**
  1. Add Apple Juice and Apple Pomace, open basket, click minus on Apple Juice (quantity 1).
    - expect: Quantity stays 1 (never 0 or negative); both rows still present; Total Price: 2.88¤ (confirm current behavior: row is not removed)

#### 1.4. Remove a product with the trash button

**File:** `tests-ai/06-basket-quantity/remove-product.spec.ts`

**Steps:**
  1. Add Apple Juice and Apple Pomace, open basket, click the trash button on the Apple Juice row.
    - expect: Apple Juice row disappears; Apple Pomace remains; Total Price: 0.89¤; header badge shows 1
  2. Click the trash button on the remaining row.
    - expect: Table has no product rows; Total Price: 0¤; header badge shows 0

#### 1.5. Remove a product with quantity greater than 1

**File:** `tests-ai/06-basket-quantity/remove-multi-quantity.spec.ts`

**Steps:**
  1. Add Apple Juice and Apple Pomace, open basket, increase Apple Juice to 3, then click its trash button.
    - expect: Whole Apple Juice row removed regardless of quantity; Total Price: 0.89¤

#### 1.6. Header basket badge reflects quantity changes

**File:** `tests-ai/06-basket-quantity/badge-count.spec.ts`

**Steps:**
  1. Add Apple Juice, open basket, note badge, click plus twice, then minus once.
    - expect: Badge matches the sum of quantities after each change (record actual behavior: 1, 3, 2) and is consistent with the basket rows

#### 1.7. Quantity changes persist after reload and navigation

**File:** `tests-ai/06-basket-quantity/persistence.spec.ts`

**Steps:**
  1. Add Apple Juice and Apple Pomace, open basket, increase Apple Juice to 3, remove Apple Pomace.
    - expect: Apple Juice quantity 3; Total Price: 5.97¤
  2. Reload the page, and separately navigate to home and back to the basket.
    - expect: Basket still shows Apple Juice quantity 3, no Apple Pomace, Total Price: 5.97¤

#### 1.8. Rapid repeated clicks produce consistent totals

**File:** `tests-ai/06-basket-quantity/rapid-clicks.spec.ts`

**Steps:**
  1. Add Apple Juice, open basket, click plus 5 times quickly, then minus 2 times quickly.
    - expect: After settling, quantity is 4 and Total Price: 7.96¤; no stale or mismatched values; reloading shows the same

#### 1.9. Empty basket state after removing all items (negative)

**File:** `tests-ai/06-basket-quantity/empty-basket.spec.ts`

**Steps:**
  1. Open #/basket directly with a fresh session and no products.
    - expect: No product rows, Total Price: 0¤, no errors; quantity controls absent
  2. Add a product after emptying the basket and open it again.
    - expect: Basket works normally with quantity 1 and correct total
