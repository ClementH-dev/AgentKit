---
name: wf-quickfix
description: Fast-track workflow for trivial, low-risk changes (typos, comments, formatting, simple config tweaks) with strict scope guardrails and verification.
argument-hint: "[trivial change to apply]"
disable-model-invocation: true
---
# Workflow: Quickfix

Request: $ARGUMENTS

Shared rules (orchestration, checks, test lock, cycles, security, git): `.claude/rules/workflow.md`.

## Goal
Apply a tiny, zero-ambiguity, low-risk change quickly with minimal token overhead while preventing accidental logic or security changes.

## Eligibility (all must be true)
- Trivial scope: typo, wording, comment, formatting, or single non-logic constant/config tweak.
- No change to business logic, public APIs, data schemas, auth/security, or dependencies.
- Maximum 1–2 files touched and no new tests required.

If **any** condition is false -> stop immediately and tell the human to run `/wf-bugfix` or `/wf-brainstorm-spec`.

## Execution sequence
1. **Apply minimal edit** (`coder`)
   - Edit only the explicitly requested file(s) and lines.
   - Never modify, skip, or bypass test files.
   - If the change unexpectedly requires broader edits or reveals a bug, stop and tell the human to run `/wf-bugfix` or `/wf-brainstorm-spec`.
2. **Verify change** (`test-runner`)
   - Run the relevant lightweight checks (`lint`, `typecheck`, targeted tests, or `build` if applicable).
   - Report each check explicitly (`PASSED` / `FAILED` / `SKIPPED` / `UNAVAILABLE`).
   - If any check is `FAILED`, stop and report the failure to the human for assessment.
   - If a defect is confirmed, tell the human to run `/wf-bugfix`.
   - Apply the check statuses and acceptance rules from `rules/workflow.md`.
3. **Quick diff check** (`reviewer`, optional)
   - Skip for pure typo/comment/formatting edits where the human reviews the diff directly.
   - Run `reviewer` if the edit touches executable code or configuration affecting application behavior.

## Exit criteria
- Change stays strictly within the trivial scope (no side effects).
- Final check status is `PASS`, or `INCOMPLETE` explicitly accepted by the human.
- If triggered, `reviewer` verdict is `APPROVE`.

## Next workflow
- Human reviews diff and commits (no agent commits).

Always respond in French.