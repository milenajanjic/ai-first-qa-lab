/**
 * Products bought by the tests in this folder (Story 09), defined in one place.
 *
 * Stock is shared by every test and every repeat, so no test buys Apple Juice. Each test gets its product(s)
 * from TEST_PRODUCTS below. Rule: at most 4 units of any one of these five products per single run of the folder.
 *
 * Units per run (keep this table in step with TEST_PRODUCTS):
 *   ORANGE       4  browser-back 1, many-products 1, matches-api 1, multiple-orders 1
 *   EGGFRUIT     4  direct-url-reload 1, new-order-appears 1, matches-api 1, order-sorting 1
 *   RASPBERRY    3  isolation-api 1, order-controls 1, order-details 1
 *   GIRLIE_SHIRT 4  isolation-ui 1, quantity-and-line-total 2, order-details 1
 *   OSAFT        4  logout-clears 1, total-with-delivery 2 (one per delivery speed), multiple-orders 1
 *
 * Tests that need two different prices (matches-api, order-details, multiple-orders) take both products from
 * this list. Banana Juice, Carrot Juice, Grape Juice, Green Smoothie and Fruit Press are not part of this map.
 */
export const ORANGE = 'Orange Juice (1000ml)';
export const EGGFRUIT = 'Eggfruit Juice (500ml)';
export const RASPBERRY = 'Raspberry Juice (1000ml)';
export const GIRLIE_SHIRT = 'OWASP Juice Shop CTF Girlie-Shirt';
export const OSAFT = 'OWASP SSL Advanced Forensic Tool (O-Saft)';

export const TEST_PRODUCTS = {
  'browser-back': { product: ORANGE },
  'direct-url-reload': { product: EGGFRUIT },
  /** User B buys Banana Juice (not in this map). */
  'isolation-api': { productA: RASPBERRY },
  /** User B buys Banana Juice (not in this map). */
  'isolation-ui': { productA: GIRLIE_SHIRT },
  'logout-clears': { product: OSAFT },
  /** The other four products of the order are Banana, Carrot, Grape and Green Smoothie. */
  'many-products': { product: ORANGE },
  /** Different prices. */
  'matches-api': { first: ORANGE, second: EGGFRUIT },
  /** Different prices. */
  'multiple-orders': { orderA: OSAFT, orderB: ORANGE },
  /** Order B buys Banana Juice (not in this map). */
  'order-sorting': { orderA: EGGFRUIT },
  'new-order-appears': { product: EGGFRUIT },
  'order-controls': { product: RASPBERRY },
  /** Different prices. */
  'order-details': { first: RASPBERRY, second: GIRLIE_SHIRT },
  /** Bought twice in one basket; the second product of the order is Banana Juice (not in this map). */
  'quantity-and-line-total': { twice: GIRLIE_SHIRT },
  /** Bought once per delivery speed. */
  'total-with-delivery': { product: OSAFT },
} as const;
