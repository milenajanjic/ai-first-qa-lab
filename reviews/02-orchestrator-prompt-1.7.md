# Orchestrator prompt to generator subagent, story 02 scenario 1.7 (2026-12-19)

Note: "assert what you actually see" comes from Claude Code's main agent, not from my prompt or the plan.
This likely explains why story 01 tests locked in current app behaviour (search-special-chars, search-empty).

```
playwright-test-generator(Generate test 1.7)
Prompt:
  <test-suite>Add to basket</test-suite>
  <test-name>Adjust quantity and remove item in the basket</test-name>
  <test-file>tests-ai/add-to-basket/basket-adjust-quantity.spec.ts</test-file>
  <seed-file>tests-ai/seed.spec.ts</seed-file>
  <body>
  Context: OWASP Juice Shop at http://localhost:3001. Playwright project: "ai" (use project name "ai" when setting up the page / running). Each test starts from the seed (welcome banner and cookie message dismissed, empty basket, fresh browser context). Write the test into tests-ai/add-to-basket/. Do not write into tests/. The "// spec:" header comment should point to specs/02-add-to-basket.md. Basket page observed: heading "Your Basket (anonymous)"; table row cells: image, name, quantity with minus/plus buttons, price (unit price), delete; "Total Price: X¤". Observe the live behavior of each click and assert what you actually see; if a value looks wrong (e.g. float formatting), report it.

  Steps:
  1. Add 'Apple Juice (1000ml)', open the basket, click the plus (+) button
     - expect: Quantity becomes 2 and total 3.98¤
  2. Click the minus (-) button
     - expect: Quantity returns to 1 and total 1.99¤
  3. Click the delete (trash) button
     - expect: The row is removed, Total Price shows 0¤ and header counter returns to 0
  </body>
```