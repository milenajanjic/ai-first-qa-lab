# AI-first QA lab — summary report

A practice project answering one question with evidence instead of opinion:
**how much do AI agents actually help with test automation, and where do they not?**

The system under test is OWASP Juice Shop (a deliberately insecure web shop), so anyone
can clone the repo and reproduce every number here.

<!-- Milena: the line below is the single most important takeaway. Keep it or put it in your own words. -->
**Bottom line:** AI agents produced a large, broad test suite quickly and found most of the
bugs, but every result still needed a human: to find root causes, to verify findings before
trusting them, and to manage shared test data. The agents generated volume; judgment stayed human.

## What I built

| Stage | Deliverable | State |
|---|---|---|
| 1 | Playwright + TypeScript setup, CI on every push | done |
| 2 | Hand-written baseline: 7 tests, timed, flake-checked | done |
| 3 | 10 user stories turned into tests by an AI agent pipeline | done |
| 4 | Measurement: AI vs baseline, logged per step | draft |
| 5 | Security: OWASP ZAP gate in CI + 8 API security tests | done |
| 6 | Load: k6 peak scenario with pass/fail thresholds | done |

## Method

Every AI story went through the same pipeline, each step in a **fresh agent session**:
plan → generate → run → heal → **independent review** → human decision → fix → verify.

Three rules kept it honest:
- **Measure, don't assume.** A hand-written baseline (7 tests, 53 min of stopwatch time,
  0 flakes in 70 runs) is the yardstick, not a gut feeling.
- **Confirmed bugs stay in the suite** as `test.fail` tests named "FINDING", so they turn
  red the day they are fixed.
- **Verify before trusting.** No finding — from an agent or from me — was recorded until I
  reproduced it by hand.

## Results: AI pipeline vs hand-written baseline

| Measure | Value |
|---|---|
| AI-generated tests | 144 across 10 stories |
| Elapsed time | ~13 h (from git history), ~5.5 min per test |
| First-run pass rate (before any fix) | 55% single runs; median 40% per story |
| Final repeated runs | all green where recorded (520/520) |
| Tests that could not fail, caught in review | 13 |
| App bugs written down as "correct", caught in review | 6 |
| App findings | 25 — 19 by agents, 6 only through my manual checks |
| Agent claims disproved by a manual check | 3 |

**Important caveat:** the baseline number is *active* stopwatch time; the AI number is
*elapsed* time including agent runtime, stalls and my reviews. They are not directly
comparable, and the AI tests went through a stricter process (independent review, 5×
repeat runs, manually verified findings). This is a case study of one engineer on one app,
not a benchmark.

## Where AI helped

- **Volume and breadth.** 144 tests with edge cases I would not have hand-written.
- **Finding bugs.** 19 of 25 app findings came from the agents, including SQL injection,
  floating-point total errors, and a password-field encoding bug.
- **The independent reviewer** was the single most valuable step: a fresh agent with no
  memory of the generation caught 13 tests that could not fail and 6 bugs that had been
  written down as correct behaviour.

## Where AI did not help

- **Root causes.** Agents fixed symptoms (retry loops, loosened assertions). The underlying
  causes — an API-loaded dropdown race, an infinite action timeout, product pagination —
  were found and fixed by me.
- **Verifying findings.** Agents reported bugs that were not real (a "race condition" that
  was actually a stock limit) and missed detail on real ones. Three agent claims were
  disproved by manual checks — and one of my own confident theories was disproved by a test.
- **Shared and finite test data.** Agents treated the app as fresh and unlimited; stock
  exhaustion and data collisions needed a human to design around.
- **Reusing what already exists.** One story's planner reused a shared helper; the next
  story's generator ignored two existing solutions and copied setup into ten files.

## Security (Stage 5)

A ZAP baseline scan runs as a CI gate (known alerts triaged to WARN/IGNORE, anything new
fails the build), alongside 8 hand-written API security tests. The most useful result was
the contrast between tool and human:

- ZAP's only **High** alert was a **false positive** (an allow-list blocked it).
- Its most serious miss — an admin endpoint exposing password-reset answers without login —
  it rated only **Low**, for the wrong reason.
- The highest-impact findings (a confidential document and full stack traces readable
  without login, IDOR on orders and baskets, password change without the current password,
  client-side-only validation) came from **reading what the scan collected**, by hand.

Two of the manual findings were independently confirmed by Juice Shop's own challenge
tracker ("Confidential Document", "Error Handling").

## Load (Stage 6)

A k6 scenario ramps to 20 virtual users against the product-search API, with thresholds as
the pass/fail gate (p95 < 200 ms, < 1% errors, > 99% of functional checks pass). It runs on
demand and nightly, not on every push. Healthy p95 was 47–125 ms locally and ~7 ms in CI —
a reminder that a threshold only means something relative to the environment it runs in.

## Honest limitations

- One engineer, one application, one run of each stage — a case study, not a controlled study.
- "Elapsed vs active" time means the headline time comparison is indicative, not exact.
- Some effort and cost figures were not recorded and are marked as such in the log.

## Reproduce

Everything is in the repo: the per-step log (`review-log.csv`), the results table
(`results.csv`) with its summary script, the agent prompts (`prompts/`), and run
instructions in the README. The longer narrative of failures is in
`docs/where-ai-didnt-help.md`.
