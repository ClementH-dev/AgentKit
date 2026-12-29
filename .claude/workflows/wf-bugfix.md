---
name: wf-bugfix
description: Diagnose, reproduce, and fix a bug using TDD (file-finder -> debugger -> test-writer RED -> coder -> test-runner GREEN -> reviewer, with optional security-auditor).
---
# Workflow: Bugfix

## Goal
Reproduce and fix a confirmed defect with a minimal, regression-proof change while keeping scope strictly bounded.

## Inputs required
- Observed failure, stacktrace, reproduction steps, or affected behavior.
- Any relevant context (commit/PR, environment details, or constraints).

## Execution sequence
1. **Locate context** (`file-finder`)
   - Identify suspected files, related tests, and conventions (read-only).
   - Flag any *potentially impacted* files that would require scope approval before editing.
2. **Reproduce & diagnose** (`debugger`)
   - Reproduce the failure in read-only mode and isolate the exact root cause (`path:line`).
   - Distinguish confirmed causes from hypotheses and classify origin (production code, test setup, or environment/config).
   - If the root cause cannot be confirmed or is purely environmental/config, stop and escalate to the human.
   - Output a minimal fix plan for `test-writer` and/or `coder`.
3. **Write failing regression test — RED** (`test-writer`)
   - Add a targeted test that reproduces the bug based on `debugger`'s findings.
   - Link the regression test to the reported root cause and reproduction conditions.
   - Do not modify production code.
4. **Verify RED state** (`test-runner`)
   - Run the relevant test command and confirm `RED_OK` (fails for the intended bug reason, not syntax/import errors).
   - If `RED_INVALID`, loop back to `test-writer`.
5. **Implement minimal fix** (`coder`)
   - Apply only the authorized minimal change from `debugger`'s plan.
   - Never modify, skip, or bypass any test file.
   - If additional files or spec/behavior changes are required, stop and obtain human approval.
6. **Verify GREEN state** (`test-runner`)
   - Run all relevant `test`, `lint`, `typecheck`, and `build` commands.
   - Report every required check explicitly (`PASSED` / `FAILED` / `SKIPPED` / `UNAVAILABLE`).
   - If `FAIL`, proceed to the **Failure loop** below.
   - Never report `GREEN` if any required check is not `PASSED`.
   - `SKIPPED` and `UNAVAILABLE` checks must be documented and explicitly accepted by the human before proceeding.
   - Human acceptance does not change the original check status or make the verification `GREEN`.
7. **Failure loop** (only if step 6 fails)
    - Invoke `debugger` (read-only) to reproduce and isolate the new failure.
    - Apply the minimal fix via `test-writer` (test issue) and/or `coder` (production code issue).
    - Re-run step 6 (`test-runner`).
    - Limit correction cycles to 3; if still failing, stop and escalate to the human with debugger's findings.
8. **Code review** (`reviewer`)
   - Inspect full `git diff` (staged and unstaged) for root-cause alignment, regression coverage, scope discipline, and test integrity.
   - If `CHANGES_REQUESTED`, route findings to `coder` or `test-writer`; if a finding requires a scope/behavior change, stop for human approval.
   - Re-run verification and review after corrections.
   - Count each correction cycle toward the maximum of 3; if the limit is reached, stop and escalate to the human.
9. **Security audit (conditional)** (`security-auditor`)
   - Run **only** if `reviewer` returns `RUN security-auditor` or the bug touches sensitive surfaces (auth, permissions, tokens, user inputs, SQL/DB, secrets, external calls).
   - If `ISSUES_FOUND`, route findings to `coder` for remediation.
   - Re-run relevant verification, `reviewer`, and `security-auditor` after fixes.
   - Count each remediation cycle toward the maximum of 3; if the limit is reached, stop and escalate to the human.
   - Do not complete while unresolved `CRITICAL` or `HIGH` findings remain.

## Exit criteria
- Root cause is documented and covered by a passing regression test.
- All required checks are `PASSED`, or remaining `SKIPPED` / `UNAVAILABLE` checks have been explicitly accepted by the human.
- Any accepted exception remains documented and does not qualify the verification as `GREEN`.
- `reviewer` verdict is `APPROVE`.
- If triggered, `security-auditor` status is `PASS`, with no unresolved `CRITICAL` or `HIGH` findings.

## Next workflow
- If the fix changes public APIs or release notes -> `wf-release-docs`.
- Otherwise -> human commits/PR and moves to the next task.

Always respond in French.