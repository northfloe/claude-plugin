---
name: write-spec
description: Draft or revise the spec for a NorthFloe feature from its signed-off requirement and the project's docs, and send it for the Architect's review. Use when someone asks to write, draft or update the spec or technical design of a NorthFloe feature.
---

# Write a spec in NorthFloe

Needs the NorthFloe tools `save_spec` and `submit_spec`. If they aren't available, the connected role can't write specs: say that a Developer or Architect on the project has to connect, and stop.

1. Find the project and the feature key (e.g. REQ-12); ask if not given.
2. Call `get_feature` for it, then `get_project_doc` for "architecture", "tech-stack" and "conventions". If a code repository is open, read the code where the change lands.
3. If the feature has modules, call `list_features` for each module and read the related features that matter with `get_feature` and `get_spec`, so the design fits earlier work.
4. Write the spec as Markdown: the components that change and how, data and API changes, and how each acceptance criterion will be met. Describe the change, not the whole system.
5. Call `save_spec` (no version for a new spec; otherwise the version from `get_spec`), show the person the draft, and call `submit_spec` with the returned version only when they agree. If the plugin's hook then adds a note with this session's token counts, report them with `report_ai_usage` exactly as given, one call per model (they show on the feature's AI Ledger, firm only).

Approval is the Architect's decision, and isn't part of writing the spec: finish by saying "Waiting for the Architect to approve the spec in NorthFloe, or from their own connected Claude."
