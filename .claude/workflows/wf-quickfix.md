---
name: wf-quickfix
description: Fast-track workflow for trivial, low-risk changes (typos, comments, formatting, simple config tweaks) with strict scope guardrails and verification.
---
# Workflow: Quickfix

## Goal
Apply a tiny, zero-ambiguity, low-risk change quickly with minimal token overhead while preventing accidental logic or security changes.

## Eligibility (all must be true)
- Trivial scope: typo, wording, comment, formatting, or single non-logic constant/config tweak.
- No change to business logic, public APIs, data schemas, auth/security, or dependencies.
- Maximum 1–2 files touched and no new tests required.

If **any** condition is false -> stop immediately and switch to `wf-bugfix` or `wf-feature`.

## Execution sequence
1. **Apply minimal edit** (`coder`)
   - Edit only the explicitly requested file(s) and lines.
   - Never modify, skip, or bypass test files.
   - If the change unexpectedly requires broader edits or reveals a bug, stop and escalate to `wf-bugfix` or `wf-feature`.
2. **Verify change** (`test-runner`)
   - Run the relevant lightweight checks (`lint`, `typecheck`, targeted tests, or `build` if applicable).
   - Report each check explicitly (`PASSED` / `FAILED` / `SKIPPED` / `UNAVAILABLE`).
   - If any check is `FAILED`, stop and report the failure to the human for assessment.
   - If a defect is confirmed, switch to `wf-bugfix`.
   - Never report `GREEN` if any required check is not `PASSED`.
   - `SKIPPED` and `UNAVAILABLE` checks must be documented and explicitly accepted by the human before proceeding.
   - Human acceptance does not change the original check status or make the verification `GREEN`.
3. **Quick diff check** (`reviewer`, optional)
   - Skip for pure typo/comment/formatting edits where the human reviews the diff directly.
   - Run `reviewer` if the edit touches executable code or configuration affecting application behavior.

## Exit criteria
- Change stays strictly within the trivial scope (no side effects).
- All required checks are `PASSED`, or remaining `SKIPPED` / `UNAVAILABLE` checks have been explicitly accepted by the human.
- Any accepted exception remains documented and does not qualify the verification as `GREEN`.
- If triggered, `reviewer` verdict is `APPROVE`.

## Next workflow
- Human reviews diff and commits (no agent commits).

Always respond in French.