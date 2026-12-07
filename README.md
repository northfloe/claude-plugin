# NorthFloe plugin for Claude

[NorthFloe](https://northfloe.com) is a delivery portal for consulting firms: every client project moves feature by feature, from a signed-off requirement to an approved spec, tasks with their pull requests, and test runs with evidence, with the client able to follow and approve along the way.

This plugin connects Claude to your NorthFloe project and adds skills that walk Claude through those steps for your role. It works in Claude chat (web, desktop and mobile), Cowork and Claude Code. There is no token to create or paste: the first time Claude uses NorthFloe, you sign in, pick the project and click Allow.

Don't have an account? [Create a free NorthFloe account](https://app.northfloe.com/signup), or choose "Create a free account" when Claude asks you to sign in.

## Install

**Claude (chat, desktop, Cowork):** open the **Plugins** page in Claude, add a plugin from GitHub and enter `northfloe/claude-plugin`. Then ask Claude something about your project; it will ask you to connect, and NorthFloe's sign-in opens.

**Claude Code:**

```
/plugin marketplace add northfloe/claude-plugin
/plugin install northfloe@northfloe
```

Then run `/mcp`, choose `northfloe` and **Authenticate** (or just ask about your project).

If you already added NorthFloe as a custom connector in Claude, remove it so you don't have two connections. In Claude Code, if a folder already has a NorthFloe server with the same address (`https://app.northfloe.com/mcp`), Claude Code keeps yours and hides the plugin's; the skills then use your existing connection.

## Skills

| Skill | Who | Example ask |
|---|---|---|
| `write-requirement` | Project Manager | "Write a requirement for letting clients download invoices as PDF." |
| `project-status` | Anyone, clients included | "What's the status of the Website project and what's waiting on me?" |
| `write-spec` | Architect, Developer | "Draft the spec for REQ-12." |
| `next-task` | Developer (Claude Code) | "Pick up my next NorthFloe task." |
| `record-run` | QA, Developer | "Record REQ-12/TC3 as passed: the checkout test passed in CI, here's the link." |
| `run-runbook` | Firm users allowed to run it (Claude Code) | "Run RB-1 on staging." |
| `sync-code-map` | Developer (Claude Code) | "Update the code maps for the modules this branch touched." |
| `onboard-project` | Firm users (Claude Code) | "Document this codebase in NorthFloe: modules, code maps and Project Docs." |

What Claude can do depends on your role on the connected project, the same as in the NorthFloe app. Decisions stay with people: Claude never signs off a requirement, approves a spec or task, verifies a test run or accepts a feature. When a step needs someone, the skill says who and where in NorthFloe.

## What this plugin sends and fetches

- It connects to one server only: NorthFloe's MCP server at `https://app.northfloe.com/mcp`, over HTTPS, after you sign in with OAuth.
- Claude sends that server the tool calls the skills make (for example reading a feature or saving a spec draft) and receives your project's data back.
- Nothing else is fetched or sent. The plugin has no telemetry and stores no credentials; Claude keeps the sign-in.
- **One local hook (Claude Code only, from 1.3.0).** After Claude submits a NorthFloe spec, task, test case or test run, `hooks/ai-usage.mjs` reads this session's transcript on your machine, adds up the tokens the session used since its last report (per model: input, output, cache read, cache write), and gives Claude those numbers to report with NorthFloe's `report_ai_usage` tool. The hook itself makes no network calls and reads no credentials; the only file it writes is a small marker per session in Claude Code's plugin data folder (`ai-usage/<session>.json`, the transcript line it counted up to), so nothing is counted twice. The report then goes to NorthFloe like any other tool call, and shows on the feature's AI Ledger, which only the firm sees. To turn it off, disable the plugin's hooks in Claude Code.

You can see and revoke the connection any time on the project's **AI** page in NorthFloe (Tokens, "Connected via Claude sign-in").

## Docs and support

- User guide: <https://docs.northfloe.com/guides/ai/connect-claude/>
- Questions or issues: open an issue in this repository.
- Privacy policy: <https://northfloe.com/privacy>

## License

MIT, see [LICENSE](LICENSE).
