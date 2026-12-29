---
name: wf-feature
description: Implement an approved specification using strict TDD (file-finder -> test-writer -> test-runner RED -> coder -> test-runner GREEN -> reviewer, with debugger loop and optional security-auditor).
---
# Workflow: Feature (Strict TDD)

## Goal
Deliver the minimal production code and passing tests for an approved specification (`specs/<feature-name>.md`) with full `AC-xxx` traceability and zero regressions.

## Inputs required
- Approved specification file (`specs/<feature-name>.md`) with no unresolved blocking `Open questions`.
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
   - If `RED_INVALID`, loop back to `test-writer` before touching production code.
4. **Implement minimal code** (`coder`)
   - Modify only explicitly authorized files to satisfy the spec and make the tests pass.
   - Never modify, skip, or bypass any test file.
   - If additional files are required, stop and obtain human approval before modifying them.
   - If a missing requirement or out-of-scope change is discovered, stop and report to the human.
5. **Verify GREEN state** (`test-runner`)
   - Run all relevant `test`, `lint`, `typecheck`, and `build` commands.
   - Every required check must be explicitly reported (`PASSED` / `FAILED` / `SKIPPED` / `UNAVAILABLE`).
   - If `FAIL`, proceed to the **Failure loop** below (do not guess fixes blindly).
   - Never report `GREEN` if any required check is not `PASSED`.
   - `SKIPPED` and `UNAVAILABLE` checks must be documented and explicitly accepted by the human before proceeding.
   - Human acceptance does not change the original check status or make the verification `GREEN`.
6. **Failure loop** (only if step 5 fails)
   - Invoke `debugger` (read-only) to reproduce and isolate the root cause.
   - Apply the minimal fix plan via `test-writer` (if test setup/spec mismatch) and/or `coder` (if production code bug).
   - Re-run step 5 (`test-runner`).
   - Limit correction cycles to 3; if still failing, stop and escalate to the human with debugger's findings.
7. **Code review** (`reviewer`)
   - Inspect full `git diff` (staged and unstaged) for spec adherence, `AC-xxx` traceability, scope discipline, and test integrity.
   - If `CHANGES_REQUESTED`, route findings to the appropriate agent (`coder` or `test-writer`).
   - If a finding requires a spec or scope change, stop for human approval.
   - Re-run verification and review after corrections.
   - Count each correction cycle toward the maximum of 3; if the limit is reached, stop and escalate to the human.
8. **Security audit (conditional)** (`security-auditor`)
   - Run **only** if `reviewer` returns `RUN security-auditor` or the diff touches sensitive surfaces (auth, permissions, tokens, user inputs, SQL/DB, secrets, external calls).
   - If `ISSUES_FOUND`, route findings to `coder` for remediation.
   - Re-run relevant verification, `reviewer`, and `security-auditor` after fixes.
   - Count each remediation cycle toward the maximum of 3; if the limit is reached, stop and escalate to the human.
   - Do not complete while unresolved `CRITICAL` or `HIGH` findings remain.

## Exit criteria
- All required checks are `PASSED`, or remaining `SKIPPED` / `UNAVAILABLE` checks have been explicitly accepted by the human.
- Any accepted exception remains documented and does not qualify the verification as `GREEN`.
- `reviewer` verdict is `APPROVE`.
- If triggered, `security-auditor` status is `PASS`, with no unresolved `CRITICAL` or `HIGH` findings.
- Changes stay strictly within the approved spec scope.

## Next workflow
- If feature completes a milestone or changes public APIs -> `wf-release-docs`.
- Otherwise -> commit/PR and proceed to the next approved spec or task.

Always respond in French.