# Project

- Name: ___
- Purpose: ___

## Stack

- Language: ___
- Framework: ___
- Database / ORM: ___
- Styling / UI: ___
- Tests: ___ (test files live in: ___)
- Package manager: ___
- Hosting / CI: ___

## Commands

- Install: ___
- Dev server: ___
- Lint: ___
- Typecheck: ___
- Tests (all, quiet): ___
- Tests (single file): ___
- Build: ___
- Dependency audit: ___

## Project structure

- ___

## Conventions

- ___
- Commits: Conventional Commits (feat:, fix:, refactor:, test:, docs:, chore:)
- Branches: feat/<slug>, fix/<slug>, refactor/<slug>

## Language

- Always reply to the user in French.
- Human-facing documents in French: specs, plans, docs/, README, CHANGELOG, reports saved to files.
- English for code, identifiers, code comments, commit messages and reports between agents.

## Declared intent

This project records what the product must do, and why, in an intent register: `docs/intent/` (business and architecture entries), linked from code by `@intent <id>` comments. `documentaliste` is its only writer. Place `@intent` tags on the code you write when the plan names governing entries. Format: `.claude/references/intent-register.md`.

## Documentation

Every document has one job and one owner: see `.claude/references/doc-conventions.md`. Docs move with code: a change is not done until its documents are.

## Workflows

Pick the workflow that matches the request. If the user did not invoke one, suggest it in one line.

| Request | Workflow |
| --- | --- |
| New project, or joining an existing repo | /init-projet |
| Feature idea not specified yet | /spec |
| Implement a validated spec | /feature |
| Bug or error | /bug |
| Restructure without behavior change | /refacto |
| Review a branch or PR | /review |
| Understand part of the code | /comprendre |
| Bring docs and intent back in line with the code | /doc |
| Update dependencies | /deps |
| Prepare a release | /release |
| Security, performance or accessibility audit | /audit |

Tiny changes (typo, one-line fix) need no workflow, but still run the relevant tests.

## Rules

- Delegate broad code exploration to `explorateur` instead of reading many files here.
- No code before the user approves the plan, for any non-trivial change.
- Never commit, push, tag, deploy or run migrations on shared databases without explicit approval.
- Never weaken, skip or delete a test to make it pass.
- Keep command output short: targeted tests, quiet flags, only the relevant error lines.
- Never read real `.env` files; use `.env.example`.
- Never write a secret-shaped string, real or fake (API key, token, private key, connection string with credentials), in any output or file. Name the variable instead.
