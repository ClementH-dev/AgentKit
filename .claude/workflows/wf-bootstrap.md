---
name: wf-bootstrap
description: Initialize a new project (greenfield) or onboard an existing repository (brownfield) by running project-bootstrap and verifying the test/lint baseline before feature development.
---
# Workflow: Bootstrap

## Goal
Establish a verified, minimal repository baseline (`CLAUDE.md`, `specs/`, verified commands) before starting `wf-brainstorm-spec` or `wf-feature`.

## Inputs required
- Project mode: `GREENFIELD` (new project) or `BROWNFIELD` (existing repository).
- For `GREENFIELD`: approved project goal, stack, and architecture. If not yet decided, run `wf-brainstorm-spec` first.
- For `BROWNFIELD`: existing repository to inspect.

## Execution sequence
1. **Load & execute `project-bootstrap` skill**
   - Inspect existing repository files and conventions (read-only).
   - Ensure `specs/` exists (and `docs/` only if needed) while preserving existing structure.
   - Create or update a concise, verified `CLAUDE.md`.
2. **Baseline verification** (`test-runner`)
   - Run verified `test`, `lint`, `typecheck`, and `build` commands.
   - Record each check explicitly as `PASSED`, `FAILED`, `SKIPPED`, or `UNAVAILABLE`.
   - Never report `GREEN` if any required check is not `PASSED`.
   - `SKIPPED` and `UNAVAILABLE` checks must be documented and explicitly accepted by the human before proceeding.
   - Human acceptance does not change the original check status or make the verification `GREEN`.
3. **Human checkpoint**
   - Present the generated/updated `CLAUDE.md`, verified commands, and any missing tooling or open actions.
   - Wait for human confirmation before installing dependencies or starting feature workflows.

## Exit criteria
- `CLAUDE.md` is accurate, concise, and verified against the actual repo.
- `specs/` exists.
- All baseline checks are explicitly reported.
- All required checks are `PASSED`, or remaining `SKIPPED` / `UNAVAILABLE` checks have been explicitly accepted by the human.
- Any accepted exception remains documented and does not qualify the verification as `GREEN`.
- Failed checks and unresolved issues are explicitly reported for human review.

## Next workflow
- If architecture decisions are missing -> `wf-brainstorm-spec`.
- If baseline is verified and feature requirements are approved -> `wf-feature`.
- If baseline checks failed or remain unresolved -> human review before proceeding.

Always respond in French.