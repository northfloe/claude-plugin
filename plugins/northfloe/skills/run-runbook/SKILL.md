---
name: run-runbook
description: Run one of a NorthFloe project's runbooks (a repeatable ops job such as a database backup, a deploy or a restore) on this machine, reporting each step and the result to NorthFloe as it goes. Use when someone asks to run, execute or follow a runbook, or names one like RB-3, or asks to record a runbook run done earlier.
---

# Run a NorthFloe runbook

Needs the NorthFloe tools `get_runbook`, `start_runbook_run`, `update_runbook_run` and `finish_runbook_run`. If they aren't available, the connected role can't run runbooks (clients can't see them): say so and stop.

NorthFloe never runs anything itself. You do the steps here, with the user's permission, and NorthFloe keeps the record: who ran it, where, each step and what came out.

1. Find the runbook. If the user named a key (RB-3), use it; otherwise call `list_runbooks` with a few words of what they asked for and confirm which one.
2. Call `get_runbook` and read it all: inputs, steps, the secrets each step names, and who may run it. If it is archived, or your role isn't allowed to run it, say so and stop.
3. Agree the inputs with the user (for example which environment). For production, read the steps back and get an explicit go-ahead before starting.
4. Call `start_runbook_run` with the inputs and your name as the agent (for example "Claude Code"). It returns the run number and the steps with the inputs filled in. If it answers `RUN_IN_PROGRESS`, someone else's run is open in that environment: ask the user before starting again with `force`.
5. For each step, in order:
   - Call `update_runbook_run` with the step number and `RUNNING`.
   - Do the step. Fetch a named secret yourself (for example with the AWS CLI for an SSM name) and keep its value out of everything you send to NorthFloe.
   - Call `update_runbook_run` with `DONE`, `FAILED` or `SKIPPED`, a short note (for example "dump 2.1 GB") and the last few log lines.
   - If a step fails, stop and ask the user whether to continue, skip or end the run.
6. Always finish: call `finish_runbook_run` with `SUCCESS`, `PARTLY` or `FAILED` and a summary of what came out, even when a step failed or the user stopped. Add outputs (a file name, a link) and, if the run was part of a release, its key (REL-n). For files, upload each through `create_upload_link` (purpose `doc_file`) and pass the upload ids.
7. Tell the user the result and the run's place in NorthFloe: the runbook's Runs tab, run #n.

A run with no report for 30 minutes is marked abandoned, so report each step as you go.

For a run done earlier (by hand, or before this conversation), don't start a new one: call `record_runbook_run` once with the inputs, when it started and how long it took, each step's status, the result and the summary.

Never put a secret value (a password, a key, a token) in a step note, a summary, an output or a runbook. NorthFloe refuses text that looks like one (`SECRET_IN_TEXT`) and masks such values in logs.
