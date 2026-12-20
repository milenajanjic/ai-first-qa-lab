# Story 08: Read and write product reviews

## Application Overview

OWASP Juice Shop at http://localhost:3001. Product cards open a details dialog with a collapsible "Reviews (N)" section. Observed as anonymous: Apple Juice (1000ml) shows "Reviews (2)", with reviews by admin@juice-sh.op ("One of my favorites!") and basil@juice-sh.op, each with a thumb_up like button and count 0. No review input was visible while logged out. Story file is stories/08-product-review.md (singular). Every test starts from a fresh state: seed (dismiss welcome banner and cookie message), then registers a unique user per test (unique email) to keep tests parallel-safe. Review text should include a unique token (timestamp or random) so it can be found unambiguously. Items marked "verify" depend on UI behavior not confirmed during exploration (logged-in review form labels, limits).

## Test Scenarios

### 1. Reading reviews (anonymous)

**Seed:** `tests-ai/seed.spec.ts`

#### 1.1. Open product details and see existing reviews

**File:** `tests-ai/08-product-reviews/read-reviews.spec.ts`

**Steps:**
  1. On the home page click the Apple Juice (1000ml) card
    - expect: A dialog opens with heading 'Apple Juice (1000ml)', description 'The all-time classic.' and price 1.99
  2. Click the 'Reviews (2)' expander
    - expect: Reviews list shows admin@juice-sh.op with 'One of my favorites!' and basil@juice-sh.op with the apple party text
    - expect: Each review shows a like (thumb_up) button with count 0

#### 1.2. Product with no reviews shows empty or zero state

**File:** `tests-ai/08-product-reviews/no-reviews.spec.ts`

**Steps:**
  1. Open several products (use next page) until one shows 'Reviews (0)' or no review count
    - expect: Dialog opens without errors; no review entries listed; layout is intact

#### 1.3. Anonymous user cannot write a review

**File:** `tests-ai/08-product-reviews/anonymous-no-form.spec.ts`

**Steps:**
  1. Open Apple Juice details and expand Reviews while logged out
    - expect: No review text area or Submit button is available (observed: none shown)

#### 1.4. Close dialog and reopen different product

**File:** `tests-ai/08-product-reviews/dialog-close.spec.ts`

**Steps:**
  1. Open a product, click Close, then open another product
    - expect: Dialog closes cleanly; second product shows its own name and its own reviews, not the first product's

### 2. Writing reviews (logged in)

**Seed:** `tests-ai/seed.spec.ts`

#### 2.1. Logged-in user submits a review and it appears

**File:** `tests-ai/08-product-reviews/write-review.spec.ts`

**Steps:**
  1. Register a new unique user, log in, open Apple Juice details and expand Reviews
    - expect: A review input (text area) and Submit button are visible (verify)
  2. Type a unique review text and click Submit
    - expect: A confirmation snackbar may appear (verify)
    - expect: Review count increments to (3) and the new review is listed with the user's email as author and like count 0

#### 2.2. Review persists after closing and reopening the dialog and reloading

**File:** `tests-ai/08-product-reviews/review-persists.spec.ts`

**Steps:**
  1. Submit a unique review, close the dialog, reopen the same product and expand Reviews
    - expect: The review is still listed
  2. Reload the page, open the product again as the same logged-in user
    - expect: Review is still present

#### 2.3. Review appears for other users and only on the correct product

**File:** `tests-ai/08-product-reviews/review-visibility.spec.ts`

**Steps:**
  1. As user A submit a review on Apple Juice, then log out and open Apple Pomace
    - expect: The review is not shown on Apple Pomace
  2. Open Apple Juice as anonymous or as a second user
    - expect: User A's review is visible with A's email as author

#### 2.4. Multiple reviews by the same user on one product

**File:** `tests-ai/08-product-reviews/multiple-reviews.spec.ts`

**Steps:**
  1. Submit two different unique reviews on the same product
    - expect: Both are listed; count increases by 2

#### 2.5. Like a review

**File:** `tests-ai/08-product-reviews/like-review.spec.ts`

**Steps:**
  1. Logged in, click thumb_up on the admin review
    - expect: Count becomes 1 and the like button is disabled or ignores a second click (verify)

### 3. Validation and edge cases

**Seed:** `tests-ai/seed.spec.ts`

#### 3.1. Empty review cannot be submitted

**File:** `tests-ai/08-product-reviews/empty-review.spec.ts`

**Steps:**
  1. Logged in, leave the review field empty
    - expect: Submit is disabled or submission is rejected; review count unchanged

#### 3.2. Whitespace-only review is rejected

**File:** `tests-ai/08-product-reviews/whitespace-review.spec.ts`

**Steps:**
  1. Enter only spaces and try to submit
    - expect: Review should not be created (a defect if it is; mark as known finding)

#### 3.3. Maximum length boundary

**File:** `tests-ai/08-product-reviews/max-length.spec.ts`

**Steps:**
  1. Enter text at the field's max length (160 chars, verify), then 1 char over
    - expect: Max-length text is accepted and displayed fully; over-limit is blocked by a character counter or truncated, never silently lost

#### 3.4. Special characters and HTML are rendered as text

**File:** `tests-ai/08-product-reviews/special-chars.spec.ts`

**Steps:**
  1. Submit a review containing <b>bold</b>, quotes, ampersand, and emoji
    - expect: Review shows safely without executing or injecting markup; no script dialog appears

#### 3.5. Double-click on Submit creates one review

**File:** `tests-ai/08-product-reviews/double-submit.spec.ts`

**Steps:**
  1. Enter a unique review and double-click Submit
    - expect: Only one review with that text is listed (duplicate is a defect; mark as known finding)

#### 3.6. Session expiry or logout while dialog open

**File:** `tests-ai/08-product-reviews/logged-out-submit.spec.ts`

**Steps:**
  1. Log in, open dialog, clear sessionStorage/cookie token in another action, then submit a review
    - expect: Review is not saved and the user gets an error or login prompt rather than a silent success
