---
name: record-run
description: Record a test run for an approved NorthFloe test case, with its outcome and the evidence (a named test, a CI link, screenshots or a manual check). Use when someone asks to record, log or report a test result or test run in NorthFloe.
---

# Record a test run in NorthFloe

Needs the NorthFloe tool `record_test_run`. If it isn't available, the connected role can't run tests: say that QA (or a Developer allowed to run tests) on the project has to connect, and stop.

1. Find the project and the test case key (e.g. REQ-12/TC3); if only the feature is named, call `list_test_cases` for it and ask which.
2. Call `get_test_case` and check it is approved; read its steps and expected result.
3. Ask for, or run, the check, and collect the evidence: the test name and result, a CI or log link, or screenshots. For screenshots, upload each one through `create_upload_link` first.
4. Call `record_test_run` with PASS or FAIL, notes saying what was done and seen (required for FAIL), and the evidence link or screenshot upload ids. If the plugin's hook then adds a note with this session's token counts, report them with `report_ai_usage` exactly as given, one call per model (they show on the feature's AI Ledger, firm only).

Verification is a human decision in the NorthFloe app: finish a PASS by saying "Waiting for the PM to verify the run in NorthFloe." A FAIL can be followed by reporting a bug with `report_bug`.
