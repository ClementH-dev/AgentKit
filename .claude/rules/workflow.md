# Workflow rules

Shared by every `wf-*` skill. A workflow file only states what is specific to it.

## Orchestration
- The **main session** is the orchestrator: it runs the steps in order, invokes each agent, and passes it what it needs (spec path, `TASK`/`AC` IDs, authorized files, previous findings, diff).
- Agents start without the conversation history and cannot question the human. When an agent returns a question or a blocker, the orchestrator stops, asks the human, then re-invokes the agent with the answer.
- Human checkpoints are mandatory. Silence is not approval.
- Workflows are started by the human (`/wf-...`). To change workflow, stop and tell the human which command to run.

## Choosing a workflow
| Need | Command |
| --- | --- |
| New project or first use in a repository | `/wf-bootstrap` |
| Design a feature and write its spec | `/wf-brainstorm-spec` |
| Implement an approved spec | `/wf-feature` |
| Fix a bug | `/wf-bugfix` |
| Trivial change without logic | `/wf-quickfix` |
| Audit code or prepare a refactoring | `/wf-review` |
| Apply an approved refactoring plan | `/wf-refactor` |
| Update the documentation | `/wf-release-docs` |

New project order: `/wf-brainstorm-spec` -> `/wf-bootstrap` -> `/wf-feature`.

## Approved documents
- Specs live in `specs/<name>.md`, architecture and refactoring plans in `specs/plans/<name>.md`.
- Each starts with `Status: DRAFT` or `Status: APPROVED`.
- Only the orchestrator sets `APPROVED`, after explicit human approval. Any later change to the content returns it to `DRAFT`.

## Checks
- **Required checks** are the `test`, `lint`, `typecheck`, and `build` commands relevant to the task, except those listed in `CLAUDE.md` as accepted missing checks.
- Each check is reported as `PASSED`, `FAILED`, `SKIPPED`, or `UNAVAILABLE`.
- `PASS` (GREEN) means every required check is `PASSED`.
- If a required check is `SKIPPED` or `UNAVAILABLE`, the status is `INCOMPLETE`. The human may accept it to proceed; it stays documented and never becomes GREEN.
- What the orchestrator does with the status: `PASS` -> next step; `FAIL` -> failure loop, or stop if the workflow has none; `INCOMPLETE` -> ask the human; `RED_OK` -> test lock; `RED_INVALID` -> back to `test-writer`.

## Test lock
- Start from a clean working tree. Otherwise, ask the human how to handle existing changes.
- Once new or changed tests are verified (`RED_OK`, or `PASS` for characterization tests), the orchestrator stages **only those test files** with `git add`.
- From then on, `git diff -- <test files>` must stay empty. Any difference means a test was changed after verification.
- If `test-writer` must legitimately correct a test, verify it again, then stage it again.

## Correction cycles
- One shared counter per workflow run, **maximum 3**: failure loop, review corrections, and security corrections all count.
- Separate limits of 3 attempts each: `RED_INVALID` returns to `test-writer`, and `architect` / `devil-advocate` revisions.
- When a limit is reached, stop and escalate to the human with the latest findings.

## Security findings
- `CRITICAL` and `HIGH` must be fixed.
- `MEDIUM` must be fixed or explicitly accepted by the human.
- When the flaw can be tested, `test-writer` adds a failing test before `coder` fixes it.

## Git
- Staging tests is the only git write an agent workflow performs. The human commits, pushes, and opens PRs.
