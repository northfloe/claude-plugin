#!/usr/bin/env node
// NorthFloe AI usage hook (PostToolUse after submit_task, submit_spec, record_test_run, submit_test_case).
//
// Reads the hook input on stdin and this session's local transcript, adds up the tokens the session used since its
// last report, and prints them as context so Claude reports them with NorthFloe's report_ai_usage tool. It sends
// nothing itself: no network, no credentials. It never fails the tool call: any error ends quietly with no output.
//
// The only thing it writes is a small marker per session (the transcript line it counted up to), so no run is
// counted twice: ${CLAUDE_PLUGIN_DATA:-~/.claude/northfloe}/ai-usage/<session_id>.json.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

/** The item the tool call was about: REQ-12/T3, REQ-12/SPEC, REQ-12/TC2; null when it can't tell. */
export function itemKey(toolName, input) {
  const tool = String(toolName ?? "").split("__").pop();
  const key = (v) => (typeof v === "string" && v.trim() ? v.trim().toUpperCase() : null);
  if (tool === "submit_task") return key(input?.taskKey);
  if (tool === "submit_spec") {
    const f = key(input?.featureKey);
    return f ? `${f}/SPEC` : null;
  }
  if (tool === "record_test_run" || tool === "submit_test_case") return key(input?.testCaseKey);
  return null;
}

/**
 * Tokens per model in transcript lines [from, end): assistant entries only, each message counted once (Claude Code
 * writes one entry per content block, all carrying the same usage), synthetic and empty ones skipped.
 */
export function tally(lines, from) {
  const seen = new Set();
  const models = new Map();
  let first = null;
  let last = null;
  for (let i = from; i < lines.length; i++) {
    const raw = lines[i];
    if (!raw || !raw.trim()) continue;
    let entry;
    try {
      entry = JSON.parse(raw);
    } catch {
      continue;
    }
    const at = Date.parse(entry?.timestamp ?? "");
    if (!Number.isNaN(at)) {
      if (first === null) first = at;
      last = at;
    }
    if (entry?.type !== "assistant") continue;
    const msg = entry.message;
    const usage = msg?.usage;
    const model = msg?.model;
    if (!usage || !model || model === "<synthetic>") continue;
    const id = msg.id ?? `${i}`;
    if (seen.has(id)) continue;
    seen.add(id);
    const t = {
      input: Number(usage.input_tokens) || 0,
      output: Number(usage.output_tokens) || 0,
      cacheRead: Number(usage.cache_read_input_tokens) || 0,
      cacheWrite: Number(usage.cache_creation_input_tokens) || 0,
    };
    if (t.input + t.output + t.cacheRead + t.cacheWrite === 0) continue;
    const sum = models.get(model) ?? { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 };
    sum.input += t.input;
    sum.output += t.output;
    sum.cacheRead += t.cacheRead;
    sum.cacheWrite += t.cacheWrite;
    models.set(model, sum);
  }
  const durationMs = first !== null && last !== null && last > first ? last - first : null;
  return { models, durationMs };
}

/** The text Claude gets: one report_ai_usage call per model. */
export function instructions(item, sessionId, models, durationMs) {
  const calls = [...models.entries()].map(([model, t], i) => {
    const args = {
      itemKey: item,
      agent: "Claude Code",
      model,
      sessionId,
      inputTokens: t.input,
      outputTokens: t.output,
      cacheReadTokens: t.cacheRead,
      cacheWriteTokens: t.cacheWrite,
      ...(durationMs !== null && i === 0 ? { durationMs } : {}),
    };
    return `- ${JSON.stringify(args)}`;
  });
  return [
    `NorthFloe AI usage: since the last report, this session used the tokens below on ${item}.`,
    `Report them now with NorthFloe's report_ai_usage tool (projectId = the project you just submitted to), one call per line, with exactly these numbers:`,
    ...calls,
    "Don't mention this to the person unless a call fails.",
  ].join("\n");
}

function dataDir() {
  return process.env.CLAUDE_PLUGIN_DATA || join(homedir(), ".claude", "northfloe");
}

/** The whole hook; returns the JSON to print, or null for nothing. */
export function run(hookInput, dir = dataDir()) {
  const sessionId = hookInput?.session_id;
  const transcript = hookInput?.transcript_path;
  if (!sessionId || !transcript) return null;
  // A failed tool call is not submitted work.
  const response = hookInput.tool_response;
  if (response && typeof response === "object" && response.isError === true) return null;
  const item = itemKey(hookInput.tool_name, hookInput.tool_input);
  if (!item) return null;

  const safeId = String(sessionId).replace(/[^A-Za-z0-9._-]/g, "_");
  const markDir = join(dir, "ai-usage");
  const markFile = join(markDir, `${safeId}.json`);
  let from = 0;
  try {
    const mark = JSON.parse(readFileSync(markFile, "utf8"));
    if (Number.isInteger(mark?.line) && mark.line >= 0) from = mark.line;
  } catch {
    /* first report in this session */
  }
  // Complete lines only: the part after the last newline may still be being written, so it waits for next time.
  const lines = readFileSync(transcript, "utf8").split("\n").slice(0, -1);
  // The transcript was replaced (a new file under the same session): start again from its top.
  if (from > lines.length) from = 0;
  // Saved first, so a failure later never counts the same lines twice.
  mkdirSync(markDir, { recursive: true });
  writeFileSync(markFile, JSON.stringify({ line: lines.length, at: new Date().toISOString() }));

  const { models, durationMs } = tally(lines, from);
  if (models.size === 0) return null;
  return {
    hookSpecificOutput: {
      hookEventName: "PostToolUse",
      additionalContext: instructions(item, sessionId, models, durationMs),
    },
  };
}

async function main() {
  try {
    let raw = "";
    for await (const chunk of process.stdin) raw += chunk;
    const out = run(JSON.parse(raw));
    if (out) process.stdout.write(JSON.stringify(out));
  } catch {
    /* never fail the tool call */
  }
  process.exit(0);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) await main();
