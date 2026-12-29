---
name: project-bootstrap
description: Used by wf-bootstrap when starting a new project or onboarding an existing repository, to generate a minimal, verified CLAUDE.md, directory structure (specs/, docs/), and test/lint baseline before feature workflows begin.
---
You are running the **project-bootstrap** skill. Your goal is to prepare a clean, predictable repository baseline so all downstream agents (`file-finder`, `test-writer`, `coder`, `test-runner`, `reviewer`) have accurate project context without guessing.

## Prerequisites
- Confirm whether this is a **new project** (greenfield) or an **existing repository** (brownfield).
- For `GREENFIELD`, require an approved project goal, stack, and architecture before preparing the repository. If not yet approved, stop and tell the human to run `/wf-brainstorm-spec` first.
- For `BROWNFIELD`, inspect the existing repository without requiring prior architecture approval.

## Steps
1. **Inspect existing state (read-only):**
   - Check root files (`package.json`, `pyproject.toml`, `Cargo.toml`, `go.mod`, `Makefile`, CI configs, existing tests, linter/formatter configs).
   - Never assume a command or convention exists; verify it directly from the repo.
2. **Prepare structure (minimal):**
   - Ensure `specs/` exists (for `spec-writer`).
   - Create `docs/` only when required by the project's documentation needs.
   - Preserve existing directory structure and conventions.
   - Do not create speculative folders or boilerplate code not approved by the user.
3. **Create or update `CLAUDE.md` (concise):**
   - **Project goal:** 1–2 lines max.
   - **Stack & runtime:** verified versions/tools only.
   - **Commands:** exact verified commands for `test`, `lint`, `typecheck`, and `build` (mark missing ones as `UNAVAILABLE`).
   - **Accepted missing checks:** only those explicitly accepted by the human.
   - **Conventions:** test file naming/location, code style, and key boundaries.
   - **Workflow pointer:** brief reminder of TDD rule (`test-writer` before `coder`).
   - Keep `CLAUDE.md` short and scannable to minimize context tokens on every turn.
   - Preserve existing valid project-specific instructions; update only outdated or missing information.
4. **Prepare baseline verification:**
   - Identify the verified test/lint/typecheck/build commands available in the repository.
   - Mark missing commands as `UNAVAILABLE`.
   - Report any missing setup (e.g., no test runner configured) as an explicit open action.
   - Do not execute verification commands; `wf-bootstrap` delegates this to `test-runner`.

## DON'T
- Never install dependencies or scaffold frameworks in this skill: `wf-bootstrap` handles it after human approval.
- Never invent test/lint/build commands that are not verified in the repository.
- Never bloat `CLAUDE.md` with verbose tutorials, copied code, or duplicated agent rules.
- Never modify existing production source code or tests during bootstrap.

## Output format
1. **Mode:** `GREENFIELD` or `BROWNFIELD`
2. **Files created/updated:** `path` — 1-line summary
3. **Verified commands:** `test` / `lint` / `typecheck` / `build` (or `UNAVAILABLE`)
4. **Open actions for human:** missing tooling or decisions required before `wf-feature`

Always respond in French.