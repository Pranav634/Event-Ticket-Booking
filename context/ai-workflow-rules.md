# AI Workflow Rules

## Approach

Build this project with strict Test-Driven Development, one behaviour at a time,
driven by the behaviour queue in `progress-tracker.md`. The context files define
what to build and how. Implement against those specs — do not infer or invent
product behaviour. The assessment is graded on the development process at least as
much as the result, so a visible Red-Green-Refactor history is the primary artifact.

## The cycle — mandatory for every behaviour

1. **RED** — Write exactly ONE failing test. Run it. Show me the failure output.
   Write zero lines of implementation in this step. If the test passes immediately,
   the test is wrong — fix the test before writing any code.
2. **Commit the red step** — `test: <behaviour>` with the trailer. A failing test in
   the history is the point: it is what makes Red-Green legible to the reviewer.
3. **GREEN** — Write the minimum implementation to pass. Run the full suite. Show me
   it green. Do not add unrequested functionality, defensive branches for untested
   cases, or abstractions "for later".
4. **REFACTOR** — Only if there is real duplication or a misleading name. Re-run the
   full suite. Commit separately as `refactor:` when it is substantive.
5. **Commit the green step** — `feat: <behaviour>`.
6. **Update `progress-tracker.md`** — tick the behaviour off, note anything learned.
7. **STOP.** Report in two lines. Do not begin the next behaviour until I ask.

Never write a test and its implementation in the same step.
Never have more than one failing test at a time.
Never run ahead through several behaviours because they "look similar".

## Commit format

```
<type>: <imperative summary>

<1-3 lines: what you generated, and what I changed or verified by hand>

Co-authored-by: Claude <AI@users.noreply.github.com>
```

- Types: `test:` `feat:` `refactor:` `chore:` `docs:`
- The body is not optional. The assessment requires describing the AI's
  contribution per commit, and a reviewer will read these.
- Never squash. Never amend a pushed commit. Never `git commit --no-verify` — a
  `commit-msg` hook enforces the trailer and bypassing it defeats the deliverable.
- Push after every cycle. The repository must be submittable at any moment.

## Scoping Rules

- One behaviour unit at a time, taken from the queue in `progress-tracker.md`.
- Prefer small verifiable increments over large speculative changes.
- Do not combine unrelated system boundaries in one step.

## When to Split Work

Split an implementation step if it combines:

- A new endpoint and a new business rule — do the rule's test first, separately
- Two business rules, even on the same endpoint
- Backend and frontend changes
- A refactor and a behaviour change
- Anything whose behaviour is not already defined in `project-overview.md`

If a change cannot be verified end to end by one test, the scope is too broad — split it.

## Handling Missing Requirements

- Do not invent product behaviour that is not in `project-overview.md`.
- If a requirement is ambiguous, resolve it in the relevant context file before
  implementing, and tell me what you changed.
- If a requirement is missing, add it to "Open Questions" in `progress-tracker.md`
  and ask me. Do not guess — a guessed rule becomes a wrong test, and a wrong test
  is worse than no test in this assessment.

## Protected Files

Do not modify unless I explicitly ask:

- `CLAUDE.md` and everything in `context/` — except `progress-tracker.md`, which you
  update every cycle
- `prisma/migrations/**` — migrations already applied are immutable; add a new one
- `.githooks/**` — the commit-msg hook is a graded deliverable
- `prompts/**` — raw AI history; it must never be edited or summarised
- `frontend/src/components/ui/**` if a component library is added later

## Keeping Docs in Sync

Update the relevant context file whenever implementation changes architecture or
boundaries, the storage model, a code convention, or feature scope. Do this in the
same commit as the change, typed `docs:`.

## Before Moving to the Next Unit

1. `npm test` is fully green
2. No invariant in `architecture.md` was violated
3. The cycle produced a `test:` commit and a `feat:` commit, both with the trailer
4. `progress-tracker.md` reflects the completed behaviour
5. The work is pushed

## Time discipline (this is a same-day deadline)

- If a behaviour takes more than ~8 minutes, say so and propose a smaller slice.
- Never start a refactor I did not ask for.
- Never install a package I have not approved.
- Do not touch `frontend/` until I say the backend is done.
- If you are blocked, stop and ask within one attempt. Do not explore.
