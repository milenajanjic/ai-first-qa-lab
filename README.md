# AI-first QA lab

A public practice lab where I test how much AI agents actually help in test automation, measured against a hand-written baseline instead of assumed.

The system under test is OWASP Juice Shop, a deliberately insecure web shop, so anyone can clone this repo and rerun everything.

## What this proves

Work in progress. Each item is ticked only once it's built and measured:

- [x] Test setup: Playwright + TypeScript, with CI that starts the app and runs the suite on every push
- [x] Baseline: 7 hand-written tests, timed (53 min), with flake rate over 10 runs (0/70)
- [x] AI agents: tests generated from 10 user stories, reviewed and approved by a human, every decision logged
- [ ] Measured results: hand vs AI time per test, acceptance rate, edits, false failures, cost (draft below)
- [x] Security: OWASP ZAP baseline scan as a CI gate, plus access-control (IDOR) and other API security tests
- [x] Load: k6 peak scenario with pass/fail thresholds

## How the AI tests were made

Every user story went through the same pipeline, with a fresh agent session for each step:

1. **Plan:** a planner agent explores the app and writes a test plan.
2. **Generate:** a generator agent writes the tests, in batches of 3-4 scenarios.
3. **Run:** the tests run in parallel, then 5 times in a row, on a freshly started app.
4. **Heal:** a healer agent fixes failing tests. I check every change for loosened assertions.
5. **Review:** a separate reviewer agent, with no memory of the earlier steps, reviews the tests and writes its review to a file. It does not edit tests.
6. **Decide:** I accept, edit or reject each point, often after checking the app by hand.
7. **Fix:** a fresh fixer agent applies only my decisions.
8. **Verify:** test count, a check for expected failures, and a final 5x parallel run.

Confirmed app bugs stay in the suite as `test.fail` tests named "FINDING", so they show up the day they get fixed.

## Results (draft)

Generated with `python3 scripts/summarize_results.py results.csv`. Numbers are drafts until every cell in `results.csv` is checked.

| Measure | Value |
|---|---|
| Final AI tests | 144 across 10 stories |
| Elapsed time | ~13.2 h (from git history, breaks removed where visible), ~5.5 min per test |
| First-run pass rate (generated, before any fix) | 55% (single runs), median per story 40% |
| Final repeated runs | all green where recorded (520/520) |
| Tests that could not fail, caught in review | 13 |
| App bugs written down as correct behaviour, caught in review | 6 |
| App findings | 25: 19 by agents, 6 only through my manual checks |
| Agent claims disproved by manual checks | 3 |

The baseline is 7 tests in 53 minutes of active work (stopwatch). The AI numbers are elapsed time and include agent runtime, stalls and my reviews, so the two are not directly comparable.

## Security checks

Two layers, both on my own local Juice Shop and in CI:

- **OWASP ZAP baseline scan as a gate.** A passive scan (plus the AJAX spider) runs on every push. Known, accepted alerts are set to WARN; anything new of a FAIL type breaks CI. The decisions, with a reason per alert, are in [docs/zap-triage.md](docs/zap-triage.md).
- **Hand-written API security tests** in `tests-security/`, each verified manually first and kept as a `test.fail` FINDING: order tracking and basket access without being the owner (IDOR), app config and a confidential document readable without login, directory listing and stack-trace leaks, change-password without the current password, and client-side-only input validation.

The most useful result: ZAP's only High alert was a false positive (an allow-list blocked it), its most serious miss (a confidential admin endpoint) it rated Low, and the findings that mattered most came from reading what the scan collected by hand.

## Where AI didn't help

<!-- 2-3 sentences in your words: the single most important lesson, e.g. that agents produce volume and find bugs, but root causes, verifying findings and shared test data stayed human work. -->

Details with evidence from every story: [docs/where-ai-didnt-help.md](docs/where-ai-didnt-help.md)

## Run it yourself

Requirements: Node.js and Docker.

```bash
docker run --rm -p 3001:3000 bkimminich/juice-shop
npm ci
npx playwright install chromium
npx playwright test --project=baseline   # hand-written tests (tests/)
npx playwright test --project=ai         # AI-generated tests (tests-ai/)
npx playwright test --project=security   # hand-written API security tests (tests-security/)
```

The app runs on port 3001 locally; set `BASE_URL` in `.env` to change it. CI uses port 3000.

Restart Juice Shop before a full run of the AI or security tests. Order tests use up product stock, so a long-running instance makes them fail.

## Repo layout

| Path | What it is |
|---|---|
| `tests/` | Hand-written baseline tests |
| `baseline.md` | Baseline decisions, problems and timing |
| `stories/` | The 10 user stories |
| `specs/` | Test plans written by the planner agent |
| `tests-ai/NN-story/` | AI-generated tests, one folder per story |
| `tests-security/` | Hand-written API security tests (IDOR, info disclosure, validation) |
| `prompts/` | Versioned prompts for each agent step |
| `reviews/` | Reviewer output, my decisions, fix lists |
| `.zap/rules.tsv` | ZAP alert triage (WARN / IGNORE / FAIL) |
| `docs/zap-triage.md` | ZAP findings and decisions |
| `review-log.csv` | Every step, decision, cost and intervention, per story |
| `results.csv` | One row per story, the source for the results table |
| `scripts/` | Summary script |
| `docs/` | Longer write-ups |