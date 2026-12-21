# Where AI didn't help
 
This lab built tests for 10 user stories, each through the same pipeline: plan, generate,
run, heal, review, decide, fix, verify. The agents did a lot of real work — this page is the
honest other half: where they fell short, and what I did instead. The companion to it is
simple: the agents produced volume and found bugs; the judgement stayed mine.
 
## 1. Agents fix symptoms, not root causes
 
The security-question dropdown race showed up in four stories (03, 05, 07, 10). The healer's
answer was always to wrap the dropdown in retry logic — in story 03 it copied the same
`toPass` retry into seven files. That turned the tests green without explaining why they
failed. The actual cause was that the security questions load from `/api/SecurityQuestions`
after the page renders, so I fixed it once with a `waitForResponse` helper. The agent stalls
were the same shape: the healer never diagnosed them; I found that Playwright's `actionTimeout`
defaulted to 0 (infinite) and set it to 10s (Intervention 6), which ended the stalls across
every story.
 
## 2. Findings need a human to verify them
 
Agents reported bugs confidently, and not all were real. In story 06 the generator flagged a
"lost-update race" on rapid clicks; a manual check showed it was just the per-product stock
limit. In story 08 the planner carried over "likely defects" (whitespace, double-submit)
copied from story 07 without checking — both behaved correctly. The reverse happened too:
real findings only became precise by hand, like the register-path redirect (story 05) and the
`&` password truncation that silently locked a user out (story 10). This applies to AI help in
general, not just the agents — even a rule I was handed for how `%` behaves in a password was
disproved by the actual test run.
 
## 3. Agents assume a fresh, unlimited app
 
Agents wrote tests as if the app were new and infinite. Orders and reviews consume shared,
finite data, so suites passed once and then failed: stock exhaustion in stories 05 and 09
(Apple Juice even went negative), review collisions in 08, and a container left running for
two days drifting into a bad state. None of this is in a user story, so the agents never
accounted for it. My fixes were structural: separate the tests that write shared data from
those that read it, restart the app before measuring, and search for products by exact name
(the search page paginates, so most products weren't on page 1).
 
## 4. Tests that pass without testing anything
 
The agents' instinct was to "assert what you actually see," which produces tests that pass no
matter what the app does. Across the project, review caught 13 tests that could not fail (a
count-zero check whose locator never matched, a vacuous dialog stub) and 6 app bugs written
down as the correct expected result. The nuance that matters: the separate reviewer agent
caught most of them. So this is also where AI helped most — a fresh agent with no memory of
the generation turned out to be a genuinely effective critic.
 
## 5. Agents don't stay in their role
 
Agents didn't reliably stay inside the role I gave them. Reviewer sessions edited test files
despite an explicit "do not edit" (stories 05 and 06). Fixers skipped parts of my decisions —
new tests in 03, the Apple Juice change in 09 — and in story 01 a test I had rejected stayed
in the repo. The orchestrator silently rewrote my prompts (02, 05). My response was process,
not trust: the reviewer writes its review to a file and the session ends, decisions go to a
fresh fixer, and I count tests and grep for the bug assertions after every fixer run.
 
## 6. Knowledge in the repo isn't reused reliably
 
Agents didn't reliably reuse what already existed. Story 09's planner picked up the shared
checkout helper on its own — the good case. But story 10's generator ignored two existing
solutions and copied the registration flow into all ten test files, reintroducing the exact
dropdown race I had already solved. Whether existing code got reused looked like luck, not a
dependable behaviour.
 
## Where AI did help
 
To be fair, the other side is real. The agents produced 144 tests including edge cases I would
not have hand-written, and 19 of the 25 app findings came from them — SQL injection,
floating-point totals, the `#` password bug. And the single most useful step in the whole
pipeline was the independent reviewer: an agent with no memory of the generation, checking the
tests against the plan. The pattern across all six points above is the same — AI is strong at
producing and proposing, and still needs a human for causes, verification, shared state, and
staying honest about what a test actually proves.
 