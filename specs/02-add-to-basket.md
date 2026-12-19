# Story 02: Add a product to the basket

## Application Overview

OWASP Juice Shop at http://localhost:3001. Covers adding products to the basket as an anonymous visitor: Add to Basket control per product, confirmation snackbar ("Placed <name> into basket."), header basket counter, and basket page (#/basket) showing product name, quantity (with +/- controls), price and total. Observed: basket page heading "Your Basket (anonymous)"; table row cells: image, name, quantity with minus/plus buttons, price, delete; "Total Price: X¤". Product list shows 15 per page of 46. Snackbar text persists briefly and is also visible on the basket page. Each test starts from the seed (welcome banner and cookie message dismissed, empty basket, fresh browser context).

## Test Scenarios

### 1. Add to basket

**Seed:** `tests-ai/seed.spec.ts`

#### 1.1. Every product card has an Add to Basket button

**File:** `tests-ai/add-to-basket/add-button-per-product.spec.ts`

**Steps:**
  1. On the home page, count product articles and the 'Add to Basket' buttons on page 1
    - expect: 15 articles are shown and each has exactly one 'Add to Basket' button
  2. Go to the next page and repeat
    - expect: Each product card on page 2 also has an 'Add to Basket' button

#### 1.2. Add one product shows confirmation and updates counter

**File:** `tests-ai/add-to-basket/add-single-confirmation.spec.ts`

**Steps:**
  1. Verify the header basket counter reads 0
    - expect: Counter is 0
  2. Click 'Add to Basket' on 'Apple Juice (1000ml)' (1.99¤)
    - expect: A snackbar shows 'Placed Apple Juice (1000ml) into basket.'
    - expect: Header basket counter becomes 1

#### 1.3. Basket shows added product with price and quantity

**File:** `tests-ai/add-to-basket/basket-contents.spec.ts`

**Steps:**
  1. Add 'Apple Juice (1000ml)' then click 'Show the shopping cart'
    - expect: URL is #/basket and heading is 'Your Basket (anonymous)'
    - expect: One row shows name 'Apple Juice (1000ml)', quantity 1, price 1.99¤
    - expect: 'Total Price: 1.99¤' is displayed

#### 1.4. Adding the same product twice increases quantity

**File:** `tests-ai/add-to-basket/add-same-twice.spec.ts`

**Steps:**
  1. Click 'Add to Basket' on 'Apple Juice (1000ml)' twice (wait for each confirmation)
    - expect: Header counter shows 2
  2. Open the basket
    - expect: A single row for Apple Juice has quantity 2
    - expect: Total Price is 3.98¤ (verify whether price column shows unit or line price and assert accordingly)

#### 1.5. Add multiple different products

**File:** `tests-ai/add-to-basket/add-multiple-products.spec.ts`

**Steps:**
  1. Add 'Apple Juice (1000ml)' (1.99¤), 'Apple Pomace' (0.89¤) and 'Basil Smoothie' (2.99¤)
    - expect: Each add shows its own confirmation naming the product
    - expect: Header counter shows 3
  2. Open the basket
    - expect: Three rows each with quantity 1 and correct price
    - expect: Total Price is 5.87¤

#### 1.6. Add a product from a later page and a high-priced product

**File:** `tests-ai/add-to-basket/add-from-page-2-and-expensive.spec.ts`

**Steps:**
  1. Add 'Fruit Press' (89.99¤) on page 1, go to next page and add the first product listed there
    - expect: Both confirmations appear and the counter shows 2
  2. Open the basket
    - expect: Both products listed with correct prices and quantity 1; total is the sum

#### 1.7. Adjust quantity and remove item in the basket

**File:** `tests-ai/add-to-basket/basket-adjust-quantity.spec.ts`

**Steps:**
  1. Add 'Apple Juice (1000ml)', open the basket, click the plus (+) button
    - expect: Quantity becomes 2 and total 3.98¤
  2. Click the minus (-) button
    - expect: Quantity returns to 1 and total 1.99¤
  3. Click the delete (trash) button
    - expect: The row is removed, Total Price shows 0¤ and header counter returns to 0

#### 1.8. Basket persists across navigation and reload within the same session

**File:** `tests-ai/add-to-basket/basket-persistence.spec.ts`

**Steps:**
  1. Add a product, navigate to the home page via 'Back to homepage', then reload the page
    - expect: Header counter still shows 1 (basket held in session storage)
  2. Open the basket
    - expect: The product is still listed with quantity 1

#### 1.9. Empty basket and limited-stock product edge cases

**File:** `tests-ai/add-to-basket/edge-cases.spec.ts`

**Steps:**
  1. Open the basket without adding anything
    - expect: No product rows, Total Price 0¤, no errors
  2. Add 'Best Juice Shop Salesman Artwork' (labelled 'Only 1 left') once, then attempt to add it again
    - expect: First add succeeds with confirmation; document the actual behavior of the second add (expected: rejected with an error message or quantity capped, not exceeding stock). Record as a finding if quantity exceeds stock

#### 1.10. Add to Basket from product detail dialog

**File:** `tests-ai/add-to-basket/add-from-detail-dialog.spec.ts`

**Steps:**
  1. Click a product card ('Click for more information about the product') to open its detail dialog, then add it to basket if the dialog offers an add button
    - expect: Confirmation appears and the counter increments; if no add button exists, record that and close the dialog with no basket change
