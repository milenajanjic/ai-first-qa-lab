# AI-first QA lab

[![Playwright Tests](BADGE-URL)](ACTIONS-URL)

A public practice lab where I test how much AI agents actually help in test automation, measured against a hand-written baseline instead of assumed.

The system under test is OWASP Juice Shop, a deliberately insecure web shop, so anyone can clone this repo and rerun everything.

## What this proves

Work in progress. Each item is ticked only once it's built and measured:

- [x] Test setup: Playwright + TypeScript, with CI that starts the app and runs the suite on every push
- [ ] Baseline: 5 hand-written tests, timed, with flake rate over 10 runs
- [ ] AI agents: tests generated from user stories, reviewed and approved by a human, every decision logged
- [ ] Measured results: hand vs AI time per test, acceptance rate, edits, false failures, cost
- [ ] Security: OWASP ZAP scan in CI and access-control (IDOR) API tests
- [ ] Load: k6 peak scenario with pass/fail thresholds