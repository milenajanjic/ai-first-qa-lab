# Where AI didn't help

<!-- 2-3 sentences: what this page is. 10 stories, every test through plan -> generate -> run -> heal -> review -> decide -> fix -> verify. This page collects where the AI agents fell short and what I did instead. -->

## 1. Agents fix symptoms, not root causes

<!-- Evidence: dropdown race in stories 03, 05, 07, 10; healer added toPass retries (7 files in story 03); I found the cause (options load from /api/SecurityQuestions) and fixed it once with waitForResponse. Agent stalls: actionTimeout 0 = infinite -> Intervention 6. -->

## 2. Findings need a human to verify them

<!-- Evidence: disproved - rapid-click 'race' (story 06, was stock), 'likely defects' copied from story 07 (story 08). Made precise only by manual checks - register redirect (story 05), '&' truncation + UI lockout (story 10). AI assistance generally: the chat assistant's '%' rule was disproved by the test run. -->

## 3. Agents assume a fresh, unlimited app

<!-- Evidence: stock exhaustion (05, 09), negative stock, review collisions (08), container up for 2 days, pagination (09). My fixes: readers/writers separation, restart before measuring, search by exact product name. -->

## 4. Tests that pass without testing anything

<!-- Evidence: 13 tests that could not fail, 6 bugs written down as correct ('assert what you actually see'). But: the separate reviewer caught most of them -> the reviewer is where AI helped most. -->

## 5. Agents don't stay in their role

<!-- Evidence: reviewer edited files despite 'do not edit' (05, 06). Fixers skipped decisions (03 new tests, 09 Apple Juice, 01 rejected test stayed in the repo). Orchestrator rewrote prompts silently (02, 05). My rule: reviewer writes to a file, session ends, decisions go to a fresh fixer; count tests after every fixer. -->

## 6. Knowledge in the repo isn't reused reliably

<!-- Evidence: story 09 planner reused the checkout helper; story 10 generator ignored two existing solutions and copied UI registration into 10 files. -->

## Where AI did help

<!-- Short and fair: 144 tests incl. edge cases I would not have written; 19 of 25 findings came from agents (SQLi, float totals, '#'); the independent reviewer. -->