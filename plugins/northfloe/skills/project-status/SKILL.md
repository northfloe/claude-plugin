---
name: project-status
description: Summarise a NorthFloe project's progress, what is waiting on whom, and what to do next. Use when someone asks for the status of a NorthFloe project, what's next, or what is waiting on them.
---

# NorthFloe project status

Works for every role, clients included.

1. Find the project: if the person didn't name one, call `list_projects`; when there is more than one, ask which.
2. Call `list_features`, then `get_progress` for each open feature.
3. Report, most advanced feature first:
   - each feature's phase and what is left;
   - the actions listed for this person (`yourActions`), grouped by feature, and which of them can be done from Claude (draft a requirement, a spec or test cases, build a task, record a run);
   - what is waiting on someone else, naming the role (PM, client, Architect, QA) and where it happens in the NorthFloe app.
4. Keep it short: a few lines per feature.
