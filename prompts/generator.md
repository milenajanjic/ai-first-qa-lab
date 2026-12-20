Use the playwright-test-generator agent.

Generate tests for scenarios {FROM} to {TO} of the plan in specs/{STORY}.md.
Use tests-ai/seed.spec.ts as the seed test (Playwright project: "ai").
Write the tests into tests-ai/.
Generate one scenario at a time, sequentially. Do not run generator agents in parallel: they share one browser.