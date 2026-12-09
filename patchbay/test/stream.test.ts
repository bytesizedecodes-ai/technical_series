// The run log is built from the CLI's stream: lines are parsed, prose is collected into sentences, the
// session is announced once. The lines below are as the CLI prints them.
import assert from "node:assert/strict";
import test from "node:test";
import { StreamAssembly, parseSessionId, parseStreamLine, type HermesEvent } from "../server/hermes.ts";

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

test("stream lines become typed events, and anything else is ignored", () => {
  assert.deepEqual(parseStreamLine('{"type": "system", "subtype": "init", "model": "", "session_id": "", "timestamp": 1796793808443}'), { type: "init", session_id: "", model: "" });
  assert.deepEqual(parseStreamLine('{"type": "text", "text": "\\n\\nThe", "timestamp": 1}'), { type: "text", text: "\n\nThe" });
  assert.deepEqual(parseStreamLine('{"type": "tool_use", "name": "terminal", "tool_call_id": "call_8401d932760f4e06817b2fa4", "input": {"command": "sleep 40"}, "timestamp": 1}'), {
    type: "tool_use",
    name: "terminal",
    tool_call_id: "call_8401d932760f4e06817b2fa4",
    input: { command: "sleep 40" },
  });
  assert.deepEqual(parseStreamLine('{"type": "tool_result", "name": "terminal", "tool_call_id": "call_8401d932760f4e06817b2fa4", "output": "{\\"exit_code\\": 130}", "duration_ms": 4466, "is_error": true, "timestamp": 1}'), {
    type: "tool_result",
    name: "terminal",
    tool_call_id: "call_8401d932760f4e06817b2fa4",
    output: '{"exit_code": 130}',
    duration_ms: 4466,
    is_error: true,
  });
  const result = parseStreamLine('{"type": "result", "session_id": "local-b3a2", "exit_code": 0, "text": "Done.", "tokens": {"input": 15511, "output": 116}, "duration_ms": 54959}');
  assert.equal(result?.type, "result");
  assert.deepEqual(result?.type === "result" ? result.record : null, { type: "result", session_id: "local-b3a2", exit_code: 0, text: "Done.", tokens: { input: 15511, output: 116 }, duration_ms: 54959 });
  assert.equal(parseStreamLine("not json"), null);
  assert.equal(parseStreamLine(""), null);
  assert.equal(parseStreamLine('{"type": "usage", "tokens": 5}'), null);
  assert.equal(parseSessionId("Session: local-b3a269fdb8e0"), "local-b3a269fdb8e0");
  assert.equal(parseSessionId("session_id: local-b3a269fdb8e0"), null);
});

test("tokens of prose are released in pieces, in order around the tool calls, and nothing is left out", async () => {
  const seen: HermesEvent[] = [];
  const stream = new StreamAssembly((event) => seen.push(event), 30);
  stream.push({ type: "text", text: "The" });
  stream.push({ type: "text", text: " command" });
  stream.push({ type: "text", text: " finished" });
  await sleep(120);
  assert.deepEqual(seen, [{ type: "text", text: "The command finished" }], "released while the agent is still talking");
  seen.length = 0;
  stream.push({ type: "text", text: " (exit" });
  stream.push({ type: "tool_use", name: "terminal", input: { command: "ls" } });
  stream.push({ type: "text", text: "" });
  stream.push({ type: "text", text: " code 0)" });
  stream.end();
  assert.deepEqual(seen.map((event) => event.type), ["text", "init", "tool_use", "text"]);
  assert.deepEqual(seen[0], { type: "text", text: " (exit" }, "a tool call releases what came before it");
  assert.deepEqual(seen[1], { type: "init", session_id: "", model: "" }, "and opens the log when no session was announced yet");
  assert.deepEqual(seen[3], { type: "text", text: " code 0)" }, "the end releases the rest, and empty pieces are dropped");
});

test("the session is announced once, whichever side reports it first", () => {
  const stderrFirst: HermesEvent[] = [];
  const a = new StreamAssembly((event) => stderrFirst.push(event));
  a.session("local-stderr");
  a.push({ type: "init", session_id: "", model: "" });
  a.push({ type: "text", text: "Working" });
  a.end();
  assert.deepEqual(stderrFirst, [{ type: "init", session_id: "local-stderr", model: "" }, { type: "text", text: "Working" }]);

  const startRecordFirst: HermesEvent[] = [];
  const b = new StreamAssembly((event) => startRecordFirst.push(event));
  b.push({ type: "init", session_id: "", model: "" });
  b.push({ type: "tool_use", name: "read_file", input: { path: "AGENTS.md" } });
  b.session("local-later");
  b.end();
  assert.deepEqual(startRecordFirst, [
    { type: "init", session_id: "", model: "" },
    { type: "tool_use", name: "read_file", input: { path: "AGENTS.md" } },
  ], "the start record has no id, the first tool call still opens the log, and the late id is not announced twice");

  const idOnStdout: HermesEvent[] = [];
  const c = new StreamAssembly((event) => idOnStdout.push(event));
  c.push({ type: "init", session_id: "local-stdout", model: "glm" });
  c.session("local-stderr");
  c.end();
  assert.deepEqual(idOnStdout, [{ type: "init", session_id: "local-stdout", model: "glm" }]);
});
