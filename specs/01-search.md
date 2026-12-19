# Product Search Test Plan

## Application Overview

Story 01: a visitor searches for products by name in OWASP Juice Shop (http://localhost:3001). Search is opened from the top bar via a magnifier button, which reveals a textbox. Submitting with Enter navigates to #/search?q=<term> and shows "Search Results - <term>". Observed: "apple" returns 3 products (Apple Juice (1000ml), Apple Pomace, Pineapple Juice (1000ml)), so matching is a case-insensitive-looking substring match. A no-match term shows "No results found" with "Try adjusting your search to find what you're looking for." All scenarios start from a fresh browser state, dismiss the cookie banner if it gets in the way, and begin at the home page.

## Test Scenarios

### 1. Product Search

**Seed:** `tests-ai/seed.spec.ts`

#### 1.1. Open search from the top bar

**File:** `tests-ai/search/open-search.spec.ts`

**Steps:**
  1. Navigate to the home page and observe the top bar.
    - expect: A magnifier 'Open search' button is visible; the search textbox is not usable yet.
  2. Click the 'Open search' button.
    - expect: A search textbox appears and can be typed into, and a 'Close search' button is shown.

#### 1.2. Search by full product name shows matching product

**File:** `tests-ai/search/search-match.spec.ts`

**Steps:**
  1. Open search, type 'Apple Pomace' and press Enter.
    - expect: URL contains #/search?q=Apple%20Pomace.
    - expect: Heading reads 'Search Results - Apple Pomace'.
    - expect: Apple Pomace is listed with price and Add to Basket button.
    - expect: Unrelated products (e.g. Banana Juice) are not listed.

#### 1.3. Partial term returns all products whose name contains it

**File:** `tests-ai/search/search-partial.spec.ts`

**Steps:**
  1. Open search, type 'apple' and press Enter.
    - expect: Heading reads 'Search Results - apple'.
    - expect: Exactly 3 results: Apple Juice (1000ml), Apple Pomace, Pineapple Juice (1000ml).
    - expect: Paginator shows '1 – 3 of 3'.
    - expect: 'No results found' is not displayed.

#### 1.4. Search is case-insensitive

**File:** `tests-ai/search/search-case.spec.ts`

**Steps:**
  1. Search for 'APPLE', then search again for 'apple'.
    - expect: Both searches return the same 3 products.

#### 1.5. Search with no matching product shows not-found message

**File:** `tests-ai/search/search-no-match.spec.ts`

**Steps:**
  1. Open search, type 'zzzzqqq' and press Enter.
    - expect: Heading reads 'Search Results - zzzzqqq'.
    - expect: Message 'No results found' and 'Try adjusting your search to find what you're looking for.' are visible.
    - expect: No product cards are shown; paginator shows '0 of 0'.

#### 1.6. Edge: empty search submission

**File:** `tests-ai/search/search-empty.spec.ts`

**Steps:**
  1. Open search and press Enter with an empty textbox.
    - expect: App does not error; either the full product list is shown or the page stays unchanged. Record actual behavior.

#### 1.7. Edge: whitespace and special characters

**File:** `tests-ai/search/search-special-chars.spec.ts`

**Steps:**
  1. Search for '   ' (spaces), then for "<script>alert(1)</script>", then for "' OR 1=1 --".
    - expect: No script executes or dialog appears.
    - expect: Page does not crash; results are either the product list or the 'No results found' message.
    - expect: Search term is displayed as plain text, not interpreted as HTML.

#### 1.8. Search again from the results page and close search

**File:** `tests-ai/search/search-refine.spec.ts`

**Steps:**
  1. Search 'apple', then open search again, replace the term with 'zzzzqqq' and press Enter.
    - expect: Results update to the 'No results found' state and the heading shows the new term.
  2. Search for 'juice', then click 'Close search'.
    - expect: The textbox collapses and only the magnifier remains in the top bar.

#### 1.9. Direct URL search and reload persistence

**File:** `tests-ai/search/search-url.spec.ts`

**Steps:**
  1. Navigate directly to http://localhost:3001/#/search?q=apple, then reload.
    - expect: The 3 apple results are shown before and after reload.
