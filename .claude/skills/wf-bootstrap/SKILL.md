---
name: wf-bootstrap
description: Initialize a new project (greenfield) or onboard an existing repository (brownfield) by running project-bootstrap and verifying the test/lint baseline before feature development.
argument-hint: "[greenfield | brownfield]"
disable-model-invocation: true
---
# Workflow: Bootstrap

Request: $ARGUMENTS

Shared rules (orchestration, checks, test lock, cycles, security, git): `.claude/rules/workflow.md`.

## Goal
Establish a verified, minimal repository baseline (`CLAUDE.md`, `specs/`, verified commands) before starting `wf-feature`.

## Inputs required
- Project mode: `GREENFIELD` (new project) or `BROWNFIELD` (existing repository).
- For `GREENFIELD`: approved project goal, stack, and architecture. Normally `specs/plans/<name>.md` with `Status: APPROVED`. If missing, stop and tell the human to run `/wf-brainstorm-spec` first.
- For `BROWNFIELD`: existing repository to inspect.

## Execution sequence
1. **Load & execute `project-bootstrap` skill**
   - Inspect existing repository files and conventions (read-only).
   - Ensure `specs/` exists (and `docs/` only if needed) while preserving existing structure.
   - Create or update a concise, verified `CLAUDE.md`.
2. **Toolchain setup** (main session, only if tooling is missing)
   - List the exact packages, config files, and commands needed for the approved stack (at least a test runner).
   - **Stop and wait for explicit human approval**, then install and configure only what was approved.
   - If no test exists yet, add one minimal smoke test to prove that the test command works. No application code.
   - Update the commands in `CLAUDE.md`.
3. **Baseline verification** (`test-runner`)
   - Run verified `test`, `lint`, `typecheck`, and `build` commands.
   - Record each check explicitly as `PASSED`, `FAILED`, `SKIPPED`, or `UNAVAILABLE`.
   - Apply the check statuses and acceptance rules from `rules/workflow.md`.
4. **Human checkpoint**
   - Present the generated/updated `CLAUDE.md`, verified commands, and any missing tooling or open actions.
   - Wait for human confirmation before starting feature workflows.
   - Record the missing checks accepted by the human in `CLAUDE.md`, so that later workflows do not ask again.

## Exit criteria
- `CLAUDE.md` is accurate, concise, and verified against the actual repo.
- `specs/` exists.
- All baseline checks are explicitly reported.
- Final check status is `PASS`, or `INCOMPLETE` explicitly accepted by the human.
- Failed checks and unresolved issues are explicitly reported for human review.

## Next workflow
- If architecture decisions or the feature spec are missing -> `/wf-brainstorm-spec`.
- If the baseline is verified and a spec has `Status: APPROVED` -> `/wf-feature`.
- If baseline checks failed or remain unresolved -> human review before proceeding.

Always respond in French.