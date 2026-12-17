---
name: write-requirement
description: Draft a NorthFloe requirement (a feature with user stories and testable acceptance criteria) from a plain-words ask, and leave it in Draft for the PM. Use when someone asks to write, draft or capture a feature, requirement or user stories in NorthFloe.
---

# Write a requirement in NorthFloe

Needs the NorthFloe tools `create_feature`, `add_story` and `add_acceptance_criterion`. If they aren't available, the connected role can't edit requirements: say that a Project Manager (or Super Admin) on the project has to connect, and stop.

1. Find the project: if the person didn't name one, call `list_projects`; when there is more than one, ask which.
2. Call `get_project`, then `get_project_doc` for "business-problem", "product-description" and "personas" (skip any that don't exist). Call `list_features` and check the ask isn't already a feature; if it is, say which one and stop.
3. Call `create_feature` with a short title and a description: the goal, why it matters, scope and out of scope.
4. Add the user stories with `add_story` ("As a …, I want …, so that …") and, under each, its acceptance criteria with `add_acceptance_criterion`: each one testable, one behaviour. Pass the version each call returns to the next call.
5. Show the draft (call `get_feature`) and make the changes the person asks for with `save_feature`, `update_story`, `update_acceptance_criterion` or the delete tools.
6. Only when the PM agrees, call `submit_feature`.

Sign-off is the PM's and the client's decision, and isn't part of writing the requirement: finish by saying "Waiting for the PM and the client to sign off the requirement in NorthFloe, or from their own connected Claude."
