---
name: wf-refactor
description: Apply an approved refactoring plan without changing behavior (file-finder -> test-runner baseline -> characterization tests -> coder -> test-runner -> reviewer, with optional security-auditor).
argument-hint: "[specs/plans/<name>.md]"
disable-model-invocation: true
---
# Workflow: Refactor

Request: $ARGUMENTS

Shared rules (orchestration, checks, test lock, cycles, security, git): `.claude/rules/workflow.md`.

## Goal
Improve the structure of existing code while its observable behavior stays identical. Tests are GREEN before and GREEN after: there is no RED step.

## Inputs required
- Refactoring plan `specs/plans/<name>.md` with `Status: APPROVED` (produced by `wf-review`).
- If the plan changes behavior, public APIs, or data schemas -> stop and tell the human to run `/wf-brainstorm-spec`.

## Execution sequence
1. **Locate context** (`file-finder`)
   - Identify target files, their callers, and the tests that cover them.
   - Flag files outside the plan that would require scope approval.
2. **Verify the baseline** (`test-runner`)
   - Run all required checks before any change.
   - If `FAIL`, stop: the human runs `/wf-bugfix` first.
3. **Complete the safety net** (`test-writer`, only if coverage is insufficient)
   - Write characterization tests describing the current behavior, through public interfaces.
   - `test-runner` must return `PASS` on the unchanged production code. Then apply the test lock.
4. **Refactor in small steps** (`coder`)
   - Apply one step of the plan at a time, only in authorized files.
   - Run `test-runner` after each step before starting the next.
   - If a test must change (for example, a moved import), stop and route it to `test-writer`; its assertions must not change.
5. **Failure loop** (only if step 4 fails)
   - `debugger` isolates the cause, then `coder` applies the minimal correction.
6. **Code review** (`reviewer`)
   - Check plan adherence, unchanged behavior, scope discipline, and test integrity.
   - If `CHANGES_REQUESTED`, route findings to `coder` or `test-writer`, then verify and review again.
7. **Security audit (conditional)** (`security-auditor`)
   - Run only if `reviewer` returns `RUN security-auditor` or the diff touches sensitive surfaces.

## Exit criteria
- Every step of the plan is applied, or the remaining steps are reported.
- Final check status is `PASS`, or `INCOMPLETE` explicitly accepted by the human.
- `reviewer` verdict is `APPROVE`.
- No unresolved `CRITICAL` or `HIGH` finding; each `MEDIUM` is fixed or accepted.

## Next workflow
- If documentation is now inaccurate -> `/wf-release-docs`.
- Otherwise -> the human reviews the diff and commits.

Always respond in French.