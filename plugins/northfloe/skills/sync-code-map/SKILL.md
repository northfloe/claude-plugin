---
name: sync-code-map
description: Read and update the NorthFloe code maps of the modules a code change touched, so they list the real files, routes, tables and conventions. Use in Claude Code after a change, or when someone asks to update or sync a NorthFloe code map.
---

# Sync NorthFloe code maps

Needs a code repository (Claude Code) and the NorthFloe tools `get_code_map` and `save_code_map`. If they aren't available, say that a Developer or Architect on the project has to connect, and stop.

1. Find the project; ask if more than one. Call `list_code_maps`.
2. Work out which modules the change touched (from the diff or the files named), and call `get_code_map` for each, plus the repo-wide map if commands, config or shared conventions changed.
3. Update each map: new, renamed or removed files, routes, exports, tables, migrations and conventions. Keep it compact and use real paths only. If the code and the map disagree, the code wins.
4. Call `save_code_map` with the map's version as the base version and the commit SHA or PR link as the reference.
5. Say which maps changed and what was updated.
