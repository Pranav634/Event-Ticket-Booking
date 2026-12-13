# Event Ticket Booking System — Incubyte TDD Kata

## Read before implementing or making any architectural decision

1. `context/project-overview.md` — product definition, business rules, scope
2. `context/architecture.md` — structure, boundaries, storage model, invariants
3. `context/ui-context.md` — theme, colors, typography, component conventions
4. `context/code-standards.md` — implementation rules and conventions
5. `context/ai-workflow-rules.md` — TDD workflow, commit format, scoping rules
6. `context/progress-tracker.md` — current phase, behaviour queue, next step

Update `context/progress-tracker.md` after every completed TDD cycle.
If implementation changes the architecture, scope, or standards in those files,
update the relevant file before continuing.

## Three rules that override everything, even if the files above are unread

**1. Strict TDD, one behaviour at a time.**
RED (one failing test, zero implementation, show me the failure) → commit `test:` →
GREEN (minimum code, full suite green) → REFACTOR (only if warranted) → commit `feat:`.
Never write a test and its implementation in the same step.
Never have more than one failing test at a time.
After one cycle, STOP and report. Do not start the next behaviour unprompted.

**2. Every commit carries the AI co-author trailer.**

```
<type>: <imperative summary>

<1-3 lines: what you generated, what I changed or verified by hand>

Co-authored-by: Claude <AI@users.noreply.github.com>
```

Types: `test:` `feat:` `refactor:` `chore:` `docs:`.
Never squash, never amend a pushed commit, never `--no-verify`.

**3. The assessment is graded on process, not features.**
A visible Red-Green-Refactor history and meaningful tests outrank extra functionality.
If you are ever choosing between more features and a cleaner cycle, choose the cycle.
