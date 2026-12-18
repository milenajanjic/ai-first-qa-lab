You are reviewing AI-generated Playwright tests. You did not write them.

Story: stories/{STORY}.md
Plan: specs/{STORY}.md
Tests: tests-ai/{FOLDER}/

For each test file, check:
1. Does it test what its plan scenario and the story's acceptance criteria say?
2. Could it pass while the feature is broken? (weak or missing assertions, assertions that accept any outcome, guards that skip steps silently)
3. Has any assertion been changed to match current app behaviour instead of the intended behaviour?
4. Is it robust? (locators tied to layout or CSS, hard-coded data that may change, timing assumptions, several behaviours bundled into one test)
5) For assertions that expect zero or absence (toHaveCount(0), toBeHidden, not.toBeVisible): is there a positive control in the same test proving the locator can match?

For each file, give: verdict (accept / edit / reject), the issues found with line numbers, and a suggested fix in one sentence.
Do not edit any files.