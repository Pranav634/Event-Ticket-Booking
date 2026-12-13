---
description: Run one strict Red-Green-Refactor cycle for a single behaviour and commit it
---

Run ONE complete TDD cycle for this behaviour: $ARGUMENTS

Follow `context/ai-workflow-rules.md` exactly. In order, no skipping:

1. State the behaviour as a test name in one sentence.
2. **RED** — write exactly one failing test. Run it. Paste the failure output.
   Zero lines of implementation in this step. If it passes, the test is wrong.
3. Commit: `test: <behaviour>` + the Co-authored-by trailer.
4. **GREEN** — minimum implementation to pass. Run the full suite. Paste the result.
5. **REFACTOR** — only if there is real duplication or a misleading name. Re-run.
6. Commit: `feat: <behaviour>`, body stating what you generated and what I should
   review by hand, + the Co-authored-by trailer.
7. Tick the behaviour off in `context/progress-tracker.md` and push.
8. STOP. Report in two lines. Do NOT start the next behaviour.
