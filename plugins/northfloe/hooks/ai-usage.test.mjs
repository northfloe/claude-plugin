// node --test plugins/northfloe/hooks/
import assert from "node:assert/strict";
import { appendFileSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { itemKey, run, tally } from "./ai-usage.mjs";

const assistant = (id, model, usage, at) =>
  JSON.stringify({ type: "assistant", timestamp: at, message: { id, model, usage } });
const user = (at) => JSON.stringify({ type: "user", timestamp: at, message: { content: "hi" } });

const u = (input, output, cacheRead = 0, cacheWrite = 0) => ({
  input_tokens: input,
  output_tokens: output,
  cache_read_input_tokens: cacheRead,
  cache_creation_input_tokens: cacheWrite,
});

function fixture() {
  return [
    user("2026-12-07T10:00:00Z"),
    // One message, two content blocks: counted once.
    assistant("m1", "claude-opus-5-5", u(100, 50, 1000, 200), "2026-12-07T10:00:05Z"),
    assistant("m1", "claude-opus-5-5", u(100, 50, 1000, 200), "2026-12-07T10:00:06Z"),
    assistant("m2", "claude-haiku-5-5", u(10, 5), "2026-12-07T10:00:10Z"),
    assistant("m3", "<synthetic>", u(1, 1), "2026-12-07T10:00:11Z"),
    assistant("m4", "claude-opus-5-5", u(0, 0), "2026-12-07T10:00:12Z"),
    "not json",
    assistant("m5", "claude-opus-5-5", u(20, 10, 300, 0), "2026-12-07T10:01:05Z"),
  ];
}

test("item keys come from the tool input", () => {
  assert.equal(itemKey("mcp__plugin_northfloe_northfloe__submit_task", { taskKey: "req-12/t3" }), "REQ-12/T3");
  assert.equal(itemKey("mcp__x__submit_spec", { featureKey: "REQ-12" }), "REQ-12/SPEC");
  assert.equal(itemKey("mcp__x__record_test_run", { testCaseKey: "REQ-12/TC2" }), "REQ-12/TC2");
  assert.equal(itemKey("mcp__x__submit_test_case", { testCaseKey: "REQ-12/TC4" }), "REQ-12/TC4");
  assert.equal(itemKey("mcp__x__submit_task", {}), null);
  assert.equal(itemKey("mcp__x__get_feature", { featureKey: "REQ-1" }), null);
});

test("tally counts each message once, per model, and skips synthetic and empty entries", () => {
  const { models, durationMs } = tally(fixture(), 0);
  assert.deepEqual(models.get("claude-opus-5-5"), { input: 120, output: 60, cacheRead: 1300, cacheWrite: 200 });
  assert.deepEqual(models.get("claude-haiku-5-5"), { input: 10, output: 5, cacheRead: 0, cacheWrite: 0 });
  assert.equal(models.has("<synthetic>"), false);
  assert.equal(durationMs, 65_000);
});

test("run reports since the last report, never twice", () => {
  const dir = mkdtempSync(join(tmpdir(), "nf-hook-"));
  const transcript = join(dir, "s1.jsonl");
  writeFileSync(transcript, fixture().join("\n") + "\n");
  const input = {
    session_id: "s1",
    transcript_path: transcript,
    tool_name: "mcp__plugin_northfloe_northfloe__submit_task",
    tool_input: { taskKey: "REQ-12/T3" },
  };

  const first = run(input, dir);
  const text = first.hookSpecificOutput.additionalContext;
  assert.equal(first.hookSpecificOutput.hookEventName, "PostToolUse");
  assert.match(text, /REQ-12\/T3/);
  assert.match(text, /"model":"claude-opus-5-5","sessionId":"s1","inputTokens":120,"outputTokens":60,"cacheReadTokens":1300,"cacheWriteTokens":200,"durationMs":65000/);
  assert.match(text, /"model":"claude-haiku-5-5"/);
  const mark = JSON.parse(readFileSync(join(dir, "ai-usage", "s1.json"), "utf8"));
  assert.ok(mark.line > 0);

  // Nothing new: nothing to report.
  assert.equal(run(input, dir), null);

  // A second window: only the new lines count.
  appendFileSync(transcript, assistant("m9", "claude-opus-5-5", u(7, 3), "2026-12-07T11:00:00Z") + "\n");
  const second = run({ ...input, tool_name: "mcp__x__submit_spec", tool_input: { featureKey: "REQ-12" } }, dir);
  const t2 = second.hookSpecificOutput.additionalContext;
  assert.match(t2, /REQ-12\/SPEC/);
  assert.match(t2, /"inputTokens":7,"outputTokens":3/);
  assert.doesNotMatch(t2, /haiku/);
});

test("a failed tool call or an unknown item reports nothing", () => {
  const dir = mkdtempSync(join(tmpdir(), "nf-hook-"));
  const transcript = join(dir, "s2.jsonl");
  writeFileSync(transcript, fixture().join("\n"));
  const base = { session_id: "s2", transcript_path: transcript, tool_name: "mcp__x__submit_task" };
  assert.equal(run({ ...base, tool_input: { taskKey: "REQ-1/T1" }, tool_response: { isError: true } }, dir), null);
  assert.equal(run({ ...base, tool_input: {} }, dir), null);
});
