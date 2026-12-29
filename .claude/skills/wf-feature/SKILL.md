---
name: wf-feature
description: Implement an approved specification using strict TDD (file-finder -> test-writer -> test-runner RED -> coder -> test-runner GREEN -> reviewer, with debugger loop and optional security-auditor).
argument-hint: "[specs/<feature>.md] [TASK-xxx]"
disable-model-invocation: true
---
# Workflow: Feature (Strict TDD)

Request: $ARGUMENTS

Shared rules (orchestration, checks, test lock, cycles, security, git): `.claude/rules/workflow.md`.

## Goal
Deliver the minimal production code and passing tests for an approved specification (`specs/<feature-name>.md`) with full `AC-xxx` traceability and zero regressions.

## Inputs required
- Specification `specs/<feature-name>.md` with `Status: APPROVED` and no `BLOCKING` open question. Otherwise, stop.
- Repository already bootstrapped (`CLAUDE.md` lists a working test command). Otherwise, tell the human to run `/wf-bootstrap`.
- Target task(s) (`TASK-xxx`) and acceptance criteria (`AC-xxx`) to implement.

## Execution sequence
1. **Locate context** (`file-finder`)
   - Identify exact *confirmed target* files, related tests, and conventions (read-only).
   - Flag any *potentially impacted* files that would require scope approval before editing.
2. **Write failing tests — RED** (`test-writer`)
   - Write tests strictly derived from the approved `AC-xxx` criteria.
   - Do not write or edit production code.
3. **Verify RED state** (`test-runner`)
   - Run the relevant test command and confirm status is `RED_OK` (new tests fail for the intended behavioral reason, not syntax/import errors).
   - If `RED_INVALID`, loop back to `test-writer` before touching production code (maximum 3 attempts).
   - Once `RED_OK`, stage the test files (test lock).
4. **Implement minimal code** (`coder`)
   - Modify only explicitly authorized files to satisfy the spec and make the tests pass.
   - Never modify, skip, or bypass any test file.
   - If additional files are required, stop and obtain human approval before modifying them.
   - If a missing requirement or out-of-scope change is discovered, stop and report to the human.
5. **Verify GREEN state** (`test-runner`)
   - Run all relevant `test`, `lint`, `typecheck`, and `build` commands.
   - Every required check must be explicitly reported (`PASSED` / `FAILED` / `SKIPPED` / `UNAVAILABLE`).
   - If `FAIL`, proceed to the **Failure loop** below (do not guess fixes blindly).
   - Apply the check statuses and acceptance rules from `rules/workflow.md`.
6. **Failure loop** (only if step 5 fails)
   - Invoke `debugger` (read-only) to reproduce and isolate the root cause.
   - Apply the minimal fix plan via `test-writer` (if test setup/spec mismatch) and/or `coder` (if production code bug).
   - Re-run step 5 (`test-runner`).
   - Each pass counts toward the shared limit of 3 cycles.
7. **Code review** (`reviewer`)
   - Inspect all changes (staged, unstaged, and untracked files) for spec adherence, `AC-xxx` traceability, scope discipline, and test integrity.
   - If `CHANGES_REQUESTED`, route findings to the appropriate agent (`coder` or `test-writer`).
   - If a finding requires a spec or scope change, stop for human approval.
   - Re-run verification and review after corrections.
   - Each correction counts toward the shared limit of 3 cycles.
8. **Security audit (conditional)** (`security-auditor`)
   - Run **only** if `reviewer` returns `RUN security-auditor` or the diff touches sensitive surfaces (auth, permissions, tokens, user inputs, SQL/DB, secrets, external calls).
   - If `ISSUES_FOUND`, `test-writer` first adds a failing test when the flaw can be tested, then `coder` fixes it.
   - Re-run relevant verification, `reviewer`, and `security-auditor` after fixes.
   - Each remediation counts toward the shared limit of 3 cycles.
   - Do not complete while a `CRITICAL` or `HIGH` finding remains, or a `MEDIUM` is neither fixed nor accepted.

## Exit criteria
- Final check status is `PASS`, or `INCOMPLETE` explicitly accepted by the human.
- `reviewer` verdict is `APPROVE`.
- If triggered, `security-auditor` leaves no unresolved `CRITICAL` or `HIGH` finding, and each `MEDIUM` is fixed or explicitly accepted by the human.
- Changes stay strictly within the approved spec scope.

## Next workflow
- If feature completes a milestone or changes public APIs -> `/wf-release-docs`.
- Otherwise -> the human commits, then starts the next approved task.

Always respond in French.