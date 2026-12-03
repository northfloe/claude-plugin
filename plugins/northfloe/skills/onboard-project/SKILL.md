---
name: onboard-project
description: Document an existing codebase in NorthFloe. Reads the open repository and drafts the project's modules, code maps and Project Docs (Business and Technical) in NorthFloe's own format, then sends them for sign-off. Use in Claude Code when someone asks to onboard, document or set up a NorthFloe project from an existing repo or codebase.
---

# Onboard an existing codebase into NorthFloe

Needs a code repository (Claude Code) and the NorthFloe tools `save_project_doc` and `save_code_map`. If they aren't available, the connected role can't write Project Docs: say that a firm user on the project (Project Manager, Architect, Developer or QA) has to connect, and stop. NorthFloe never sees the code, only what you save.

1. **Check.** Find the project; ask if more than one. Call `list_project_docs`, `list_code_maps` and `list_modules`. Before writing anything, tell the person which docs are placeholders (`currentVersion` 0), agent drafts (`viaAgent` true), drafts a person wrote, in review, or signed off.
2. **Scan the repo:** manifests and build files, README and docs, entry points and routes, schema and migrations, auth and roles, CI and deploy config, tests. Keep a fact sheet with the repo path of each fact. Never copy secrets into NorthFloe: no `.env` values, keys, passwords, tokens or connection strings, and no source code; names and paths only.
3. **Modules.** Propose a module list (name and one line each) and ask the person to confirm it. If `create_module` is offered, create the missing ones. If it isn't, map the code to the existing modules and list the proposed new ones for the Project Manager in the summary.
4. **Code maps.** For each module, and a Foundation map for repo-wide stack, commands and rules: what it is, backend and frontend files, routes, tables, tests and rules, with real repo paths only. Call `save_code_map` with the current commit SHA as the reference. Keep each map compact.
5. **Technical docs.** Call `get_project_doc` for "tech-stack", "architecture" and "conventions". A placeholder holds its template: one `##` heading per section with a `<!-- hint -->` comment. Fill those sections in that order and remove a hint once its section is filled. Architecture gets the component catalogue and a Mermaid diagram. When the code shows entities, roles and lifecycles, write them in a custom doc "x-domain-model".
6. **Questions.** Ask the person once, in one batch of at most 10 questions, for what the repo didn't tell you: the problem and who has it, why now, the market and users, expected traffic and data, metrics and targets, what is live today, known issues. Don't ask what the README, docs or config already answered.
7. **Business docs.** Fill "current-state", "business-problem", "product-description", "personas" and "success-metrics" in their template sections. Current State lists the repos, environments and the capabilities already built (from routes, screens and the schema). Personas start from the roles in the auth code. A section nobody answered keeps its hint and is listed under `## Open questions`; never invent it.
8. **Sources.** End every statement with where it came from: `(code: <repo path>)`, `(you)` for the person's answers, or `(assumed)`. Repeat every assumed statement under `## Open questions`.
9. **Don't overwrite.** Skip a doc that has a `signedOffVersion`, is `IN_REVIEW`, or was last saved by a person (`currentVersion` above 0 and `viaAgent` false), and a code map whose last version didn't come over MCP, unless the person names it and says to replace it. Running this again touches only placeholders and earlier agent drafts.
10. **Hand over.** Save each doc with `save_project_doc` (the version from `list_project_docs` or the last save). Show a summary: each doc and code map as created, updated or skipped, the open questions left, and any modules proposed for the Project Manager. Only when the person agrees, call `submit_project_doc` for the finished drafts.

Sign-off is a human decision in the NorthFloe app: finish by saying "Waiting for the client to sign off the Business docs and the Architect the Technical docs in NorthFloe."
