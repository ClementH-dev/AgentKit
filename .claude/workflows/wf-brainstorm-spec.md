---
name: wf-brainstorm-spec
description: Design and validate an architecture plan (architect -> devil-advocate -> human approval) and turn approved decisions into testable specs (spec-writer) before any code is written.
---
# Workflow: Brainstorm & Spec

## Goal
Produce a challenged, human-approved architecture plan and a testable specification (`specs/<feature-name>.md`) ready for `wf-feature`.

## Inputs required
- Feature goal, problem statement, or technical objective.
- Known constraints (stack, deadlines, non-goals, existing repo limits).
- If provided, an approved architecture or refactoring plan from `wf-review`, including resolved objections and acknowledged risks.

## Execution sequence
1. **Architecture design** (`architect`)
   - Propose the minimal viable architecture, key trade-offs, and target files/components.
   - Do not write specs or code yet.
   - Reuse the approved plan as the starting point; revisit only decisions that are unclear, outdated, or affected by new constraints.
2. **Challenge & simplification** (`devil-advocate`)
   - Review the proposal read-only to expose blind spots, over-engineering, and concrete risks.
   - Return unresolved `BLOCKER` or `MAJOR` objections to `architect` for revision.
   - If an objection requires a human decision, stop and present it explicitly.
   - Keep already accepted risks noted as *acknowledged risks* without reopening them.
3. **Human approval checkpoint**
   - Present the final plan, resolved objections, and any remaining *acknowledged risks*.
   - **Stop and wait for explicit human approval** before invoking `spec-writer`.
4. **Specification writing** (`spec-writer`)
   - Write `specs/<feature-name>.md` strictly from approved decisions.
   - Assign stable `AC-xxx` and `TASK-xxx` IDs, separate *confirmed targets* from *potentially impacted* files, and list any remaining ambiguities in `Open questions`.
5. **Specification approval** (human)
   - Review the generated specification, acceptance criteria, and task breakdown.
   - Resolve blocking open questions.
   - Approve the spec before starting `wf-feature`.

## Exit criteria
- Architecture plan is challenged by `devil-advocate` and explicitly approved by the human.
- `specs/<feature-name>.md` exists with testable acceptance criteria (`AC-xxx`) and atomic tasks (`TASK-xxx`).
- No unresolved blocking `Open questions` remain before starting `wf-feature`.
- The human explicitly approves the final specification.

## Next workflow
- If the specification is approved and no blocking questions remain -> `wf-feature`.
- If blocking questions or unresolved objections remain -> human decision before implementation.
- Non-blocking open questions must be documented and accepted before implementation.

Always respond in French.