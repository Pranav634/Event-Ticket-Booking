# Drop-in setup — run from your empty repo root

Copy `CLAUDE.md`, `context/`, `.claude/`, and `.githooks/` into the repo root, then:

```bash
git config core.hooksPath .githooks
chmod +x .githooks/commit-msg

# verify the hook blocks a bad commit
git add -A && git commit -m "chore: bootstrap"        # must FAIL
git commit -m "chore: add context files and TDD workflow

Adopted a six-file context methodology and a commit-msg hook that
enforces the AI co-author trailer. Context files written by hand.

Co-authored-by: Claude <AI@users.noreply.github.com>"  # must PASS
```

Then open Claude Code and send the kick-off prompt. First real command:

```
/tdd hashes the password on registration and never returns it
```

Delete this SETUP.md before your final commit — it is scaffolding, not a deliverable.
