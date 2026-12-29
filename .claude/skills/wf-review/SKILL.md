---
name: wf-review
description: Read-only audit or refactoring assessment outside feature/bugfix workflows (Mode A, quality/security audit via reviewer + optional security-auditor; Mode B, structural refactor plan via architect -> devil-advocate).
argument-hint: "[audit | refactor] [files, folder, branch or PR]"
disable-model-invocation: true
---
# Workflow: Review & Audit

Request: $ARGUMENTS

Shared rules (orchestration, checks, test lock, cycles, security, git): `.claude/rules/workflow.md`.

## Goal
Inspect existing code, a branch/PR diff, or a module structure in **read-only mode** to surface actionable quality, security, or architectural findings without modifying code.

## Inputs required
- Mode: `AUDIT` (code/diff/PR review) or `REFACTOR` (structural improvement proposal).
- Scope: exact file(s), folder(s), branch diff, or PR to inspect.
- If the requested scope is unclear or too broad to inspect reliably, clarify or narrow it with the human before proceeding.

## Execution sequence

### Mode A: `AUDIT`
1. **Locate scope** (`file-finder`, optional)
   - Use only if the target files or boundaries are unclear.
2. **Code & quality review** (`reviewer`)
   - Inspect the specified diff or files read-only for bugs, regressions, dead code, scope drift and test gaps.
   - Check relevant SOLID/DRY rules from `.claude/rules/` when applicable.
   - Prioritize actionable findings over subjective style suggestions.
   - Output prioritized findings with exact `path:line` references when available and concrete recommendations.
3. **Security audit (conditional)** (`security-auditor`)
   - Run **only** if `reviewer` returns `RUN security-auditor` or the inspected scope touches sensitive surfaces (auth, permissions, tokens, user inputs, SQL/DB, secrets, external calls).
4. **Human summary**
   - Present consolidated findings, distinguishing confirmed issues from concerns requiring verification.
   - Do not modify files or apply proposed fixes.

### Mode B: `REFACTOR`
1. **Architecture assessment** (`architect`)
   - Analyze current coupling, cohesion, and boundaries read-only.
   - Propose the smallest viable refactoring plan with trade-offs and target files.
2. **Challenge proposal** (`devil-advocate`)
   - Challenge over-engineering, migration risk, and hidden breakage.
   - Return unresolved `BLOCKER` or `MAJOR` objections to `architect` for revision (maximum 3 rounds).
   - If an objection requires a human decision, stop and present it explicitly.
   - Keep already accepted risks noted as *acknowledged risks* without reopening them.
3. **Human decision checkpoint**
   - Present the final plan and *acknowledged risks*.
   - Wait for explicit human approval before considering the plan validated.
   - Once approved, the main session saves the plan to `specs/plans/<name>.md` with `Status: APPROVED`, including resolved objections and acknowledged risks.
   - Do not modify any code during `wf-review`.

## DON'T
- Never create, edit, or delete files during `wf-review`, except the approved plan in `specs/plans/`.

## Exit criteria
- Requested scope is fully inspected read-only with any inspection limitations explicitly reported.
- In `AUDIT`: findings are prioritized, evidence-backed, and include `path:line` references when available.
- In `REFACTOR`: the plan includes target files, justification, trade-offs, and identified risks.
- Findings and recommendations are clearly presented to the human.

## Next workflow
- To apply approved audit fixes -> `/wf-bugfix` or `/wf-quickfix`.
- To apply an approved plan that keeps behavior identical -> `/wf-refactor specs/plans/<name>.md`.
- If the plan changes behavior, public APIs, or data schemas -> `/wf-brainstorm-spec specs/plans/<name>.md`.

Always respond in French.