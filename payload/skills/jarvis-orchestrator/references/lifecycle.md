# Delegation lifecycle reference

Use when parallel results need merging, state must be preserved for handoff or recovery, or detailed review evidence is needed. A single assignment or elapsed checkpoint does not itself require a ledger. The controller owns task state; workers report results, not concurrent ledger edits. A Micro/Light assignment needs only goal, owned paths, and acceptance, with the parent recording agent ID and requested settings. Micro needs no separate plan, ledger, acknowledgement-only turn or routine reviewer.

Use the [employee naming rules](employees.md#employee-names-and-runtime-identity) throughout dispatch, progress, handoff, submission and controller acceptance.

## Detailed contract and state

```text
task_id / parent / lane and reason:
objective / scope / acceptance:
applicable delivery contract when relevant: authority / recognized template or accepted example / consumer constraints and check:
approved employee name / readable task label / supported task_name / returned runtime ID:
owner and allowed paths / dependencies / invariants:
selected experience when relevant: scoped ID / relative Markdown path / heading / content hash / applicability:
internal execution profile / actual tool role / requested model, effort, Fast / runtime verification:
attempt / revision / next checkpoint and soft budget:
current snapshot / evidence locations / unresolved decisions:
```

Start attempt/revision at 1 when versioned tracking is needed. Increase revision for changed scope/acceptance; increase attempt only after stopping the old writer before restart/reassignment. A late result with mismatched identifiers cannot authorize another action. For uncommitted repository writes, identify tracked and untracked changes relevant to the affected paths; a commit ID alone does not describe that work. Apply the main skill's evidence-scope rule rather than repeatedly collecting whole-repository status/binary diffs for read-only work or outputs outside the repository. Preserve and report observed out-of-scope or concurrent changes.

`READY -> RUNNING -> SUBMITTED -> REVIEW -> DONE`

REVIEW means controller acceptance, not mandatory independent Reviewer work. Use the precise triggers in [SKILL.md](../SKILL.md#verify-and-converge). Once a subagent's delivery is accepted and no same-session follow-up is needed, the controller must immediately close it with Codex `close_agent` or the current platform's native release action and verify release before DONE. A completed `jarvis_*` instance must not remain idle. Missing requirements, unavailable environment, or unconfirmed shutdown can produce BLOCKED; elapsed time alone cannot. Before marking CANCELLED, close the cancelled instances and verify release of their related subprocesses.

`RUNNING -> HANDOFF_PENDING -> READY` requires explicit native closure of the former writer and verified release of its related tools and subprocesses before ownership changes. Preserve and inspect partial work; hand over the objective, completed work, key evidence locations, remaining work and necessary constraints briefly, without copying the full chat or adding a mandatory handoff form. The new executor reads its own required source sections. On resume, verify state before continuing. Do not replay external actions of unknown outcome.

## Checkpoints and repair

Match verification to the change and its risk. Cover the main path and real boundaries for core behavior and bug fixes. Run full regressions for high-risk changes or shared foundations and reuse applicable passing evidence at acceptance, subject to required project gates.

Use the reassessment guidance in [SKILL.md](../SKILL.md#choose-a-proportionate-lane); update existing records when there is new evidence, a blocker or a decision to preserve.

Batch review findings. After one repair batch and targeted recheck, further review requires a stated material blocker, new critical evidence, or changed affected scope. Keep genuine blockers open. A worker's submission or successful command does not mark the parent DONE.

## Evidence and minimal closeout

```text
employee name / task label / runtime ID / assignment (task_id / attempt / revision when in use):
changes and key paths/symbols:
applicable code decisions: reuse / necessary additions and reasons / replaced-path cleanup:
checks actually run / exit codes / relevant result:
subagent instances no longer needed / release confirmed:
snapshot and evidence paths / reuse applicability:
blockers / required controller decisions / optional findings:
```

Use the applicable fields in the normal summary, not a separate report; omit irrelevant empty fields. Keep raw logs outside the parent conversation when useful; include the relevant failure excerpt and evidence path. Apply the evidence validity and reviewer finding rules in [SKILL.md](../SKILL.md#verify-and-converge).

Close with relevant evidence and remaining blockers. Do not require scores, KPIs, mandatory timing/rework statistics or a retrospective after every task. Apply the main skill's task-change and reading-reuse rules at the next objective: professional-card reuse and runtime-instance reuse are separate decisions.
