---
name: next-task
description: Pick up the developer's next NorthFloe task, build it against its approved spec and acceptance criteria in the open repository, open the PR and submit the task with the PR link. Use in Claude Code when someone asks to work on, build or pick up their next NorthFloe task.
---

# Build my next NorthFloe task

Needs a code repository (Claude Code) and the NorthFloe tools `get_task_context`, `start_task` and `submit_task`. If those tools aren't available, the connected role can't build tasks: say that a Developer on the project has to connect, and stop. Without a repository, say this skill runs in Claude Code and stop.

1. Find the project; ask if more than one. If the person named a task (e.g. REQ-12/T2), use it. Otherwise call `list_tasks` with `needsMe` and pick the oldest one ready to start; confirm it with the person.
2. Call `get_task_context` and read it fully: the brief, its acceptance criteria, the requirement and the approved spec. Call `get_project_doc` for "conventions" and follow it.
3. If the context lists related features, read those that matter with `get_feature` and `get_spec`.
4. Call `start_task` with the version from `get_task_context`.
5. Implement only this task in this repository, with tests for its acceptance criteria. One PR for the task.
6. Call `submit_task` with the PR URL and the version `start_task` returned. If the plugin's hook then adds a note with this session's token counts, report them with `report_ai_usage` exactly as given, one call per model (they show on the feature's AI Ledger, firm only).

Review is a human decision in the NorthFloe app: finish by saying "Waiting for the Architect to review the task in NorthFloe."
