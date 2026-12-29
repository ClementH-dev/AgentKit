---
name: wf-release-docs
description: Synchronize documentation, README, changelogs, and API docs with verified repository changes (file-finder -> doc-writer -> lightweight check -> human approval).
argument-hint: "[version, branch or feature to document]"
disable-model-invocation: true
---
# Workflow: Release & Docs

Request: $ARGUMENTS

Shared rules (orchestration, checks, test lock, cycles, security, git): `.claude/rules/workflow.md`.

## Goal
Update only impacted documentation (`README.md`, `CHANGELOG.md`, `docs/`, public API documentation files) so it accurately reflects the current verified state of the codebase.

## Inputs required
- Scope of changes to document (release/milestone, PR/branch diff, or specific feature/fix).
- Target docs if known (otherwise discovered in step 1).

## Execution sequence
0. **Collect the diff** (main session)
   - Run `git status --short` and the relevant `git diff`, then pass the changed-file list to `file-finder` and the diff to `doc-writer`: neither can run git.
1. **Locate impacted docs & source of truth** (`file-finder`)
   - Identify relevant documentation files and the exact code/diff/specs they describe (read-only).
   - Flag any outdated references, broken links, or ambiguous scope before editing.
2. **Update documentation** (`doc-writer`)
   - Edit only documentation files strictly impacted by verified changes.
   - Use the actual implemented code and verified diff as the primary source of truth.
   - Use approved specs only as supporting context, never as proof of implemented behavior.
   - Do not modify production code or tests.
   - Document only verified behavior, commands, options, and APIs (no invented examples or speculative roadmap items).
   - If a contradiction is found between code, specs, and existing docs, stop and report it to the human instead of guessing.
3. **Verify documentation & formatting** (`test-runner`, optional)
   - Run lightweight doc/markdown/link/build checks if configured in `CLAUDE.md` (e.g., markdown lint, docs build).
   - Record each check explicitly as `PASSED`, `FAILED`, `SKIPPED`, or `UNAVAILABLE`.
   - Apply the check statuses and acceptance rules from `rules/workflow.md`.
4. **Human review checkpoint**
   - Summarize updated files, key doc changes, and any open contradictions or skipped checks.
   - Wait for human review before finalizing the release or PR.

## DON'T
- Never modify production code or test files during `wf-release-docs`.
- Never invent undocumented features, flags, or future plans.

## Exit criteria
- All identified impacted documentation is updated and consistent with the actual codebase.
- Inspection limitations and potentially missing documentation are explicitly reported.
- Final doc check status is `PASS`, or `INCOMPLETE` explicitly accepted by the human.
- Remaining contradictions or open items are explicitly reported to the human.

## Next workflow
- Human reviews diff, handles release/commit, and starts the next cycle (`/wf-brainstorm-spec` or `/wf-feature`).

Always respond in French.