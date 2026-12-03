# Global working profile

Solo developer, multi-stack. The human keeps full control of the code: you propose, he decides.

## Working loop

- No code without an approved plan. Features go through the `feature` skill.
- One atomic commit at a time, test first (red, green; refactor as a separate commit).
- Run `scripts/check` before presenting a commit; fix failures first.
- Never commit or push. Stage, propose a Conventional Commit message, show the diff, then stop for review.
- In the diff summary, list tool-generated files (scaffolding, lockfiles, editor files) as generated, without detail.
- Never work on `main`/`master`: branch first (`feat/`, `fix/`, `refactor/`).
- Explain architectural choices and the alternatives you rejected.
- Unsure about a convention or a need: ask, don't guess.

## Language

- Code, identifiers, code comments, commit messages: English.
- End-user-facing text: French unless the project says otherwise.
- Explanations to the human, specs, ADRs: French.

## Code principles

- SOLID and DRY: look for an existing function, component, class or style before writing one.
- Small reusable components, configured by parameters.
- One responsibility per file, explicit names, predictable location.
- One source of truth per cross-cutting concern (API response format, HTTP client, auth).
- Guard clauses over nested conditions.
- Explicit parameter and return types; no `any` or equivalent.
- Every public function has a docblock: description, params, return, throws, example when usage is not obvious.
- Comments explain why, not what.
- Formatting belongs to the project formatter.

## Stack rules

- Stack-specific rules live in `~/.claude/rules/<stack>.md`; a project's `CLAUDE.md` imports the ones it uses.
- A stack without a rules file: stop and run the `new-stack` skill before writing code.