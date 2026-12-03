import { test } from "node:test";
import assert from "node:assert/strict";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { readFileSync } from "node:fs";
import { startMockAres } from "./mock-ares.mjs";

// The Mechanical connector is built only while its edition is enabled in editions.json.
const mechanical = JSON.parse(readFileSync("editions.json", "utf8")).editions.find((e) => e.id === "mechanical")?.enabled
  ? {}
  : { skip: "Mechanical edition disabled in editions.json" };

function bridgeClient(url, extraEnv = {}, entry = "dist/index.js") {
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: [entry],
    env: { ...process.env, ARES_MCP_URL: url, ARES_MCP_WAIT: "0", ...extraEnv },
    stderr: "pipe",
  });
  const client = new Client({ name: "test", version: "0.0.0" });
  return { client, transport };
}

test("lists and calls ARES tools through the bridge", async () => {
  const ares = await startMockAres();
  const { client, transport } = bridgeClient(`http://localhost:${ares.port}/mcp`);
  try {
    await client.connect(transport);
    assert.equal(client.getServerVersion().name, "ARES Commander (mock)");
    const { tools } = await client.listTools();
    assert.deepEqual(tools.map((t) => t.name).sort(), ["draw_line", "list_layers"]);
    const r = await client.callTool({ name: "draw_line", arguments: { x1: 0, y1: 0, x2: 10, y2: 5 } });
    assert.match(r.content[0].text, /\(10,5\) created/);
  } finally {
    await client.close();
    await ares.close();
  }
});

test("explains how to fix it when ARES is not running", async () => {
  const { client, transport } = bridgeClient("http://localhost:1/mcp");
  await assert.rejects(client.connect(transport), /MCPSTART/);
  await client.close();
});

test("waits for ARES to come up at start-up", async () => {
  const port = 19400 + Math.floor(Math.random() * 500) + 100;
  const { client, transport } = bridgeClient(`http://localhost:${port}/mcp`, { ARES_MCP_WAIT: "10" });
  const connecting = client.connect(transport);
  await new Promise((r) => setTimeout(r, 2000));
  const ares = await startMockAres(port);
  try {
    await connecting;
    const { tools } = await client.listTools();
    assert.ok(tools.length > 0);
  } finally {
    await client.close();
    await ares.close();
  }
});

test("recovers transparently when ARES is restarted", async () => {
  let ares = await startMockAres();
  const port = ares.port;
  const { client, transport } = bridgeClient(`http://localhost:${port}/mcp`);
  try {
    await client.connect(transport);
    await client.listTools();
    await ares.close(); // ARES quits…
    await assert.rejects(client.listTools(), /not reachable/);
    ares = await startMockAres(port); // …and is started again (new session store)
    const r = await client.callTool({ name: "list_layers", arguments: {} });
    assert.match(r.content[0].text, /Walls/);
  } finally {
    await client.close();
    await ares.close();
  }
});

test("re-initialises when the session is unknown (ARES restarted between calls)", async () => {
  let ares = await startMockAres();
  const port = ares.port;
  const { client, transport } = bridgeClient(`http://localhost:${port}/mcp`);
  try {
    await client.connect(transport);
    await client.listTools();
    await ares.close();
    ares = await startMockAres(port); // restarted before the next call: stale session id → 404
    const r = await client.callTool({ name: "list_layers", arguments: {} });
    assert.match(r.content[0].text, /Walls/);
  } finally {
    await client.close();
    await ares.close();
  }
});

async function stderrOf(transport) {
  let out = "";
  transport.stderr.on("data", (d) => (out += d));
  return () => out;
}

test("Mechanical connector exposes the Mechanical tools of ARES Mechanical", mechanical, async () => {
  const ares = await startMockAres(0, "mechanical");
  const { client, transport } = bridgeClient(`http://localhost:${ares.port}/mcp`, {}, "dist/mechanical/index.js");
  try {
    const err = await stderrOf(transport);
    await client.connect(transport);
    const names = (await client.listTools()).tools.map((t) => t.name);
    assert.ok(names.includes("edition__example_tool"));
    assert.doesNotMatch(err(), /warning: this connector is for/);
  } finally {
    await client.close();
    await ares.close();
  }
});

test("Mechanical connector warns (stderr only) when plain ARES Commander is running", mechanical, async () => {
  const ares = await startMockAres(0, "commander");
  const { client, transport } = bridgeClient(`http://localhost:${ares.port}/mcp`, {}, "dist/mechanical/index.js");
  try {
    const err = await stderrOf(transport);
    await client.connect(transport);
    await client.listTools(); // traffic still flows unchanged
    assert.match(err(), /connector is for ARES Mechanical, but the running ARES is "ARES Commander/);
  } finally {
    await client.close();
    await ares.close();
  }
});

test("edition check uses the discovery record's productName, since serverInfo is generic", mechanical, async () => {
  const { mkdtempSync, rmSync } = await import("node:fs");
  const { tmpdir } = await import("node:os");
  const { join } = await import("node:path");
  for (const [productName, warns] of [["ARES Mechanical 2027", false], ["ARES Commander 2027", true], [undefined, false]]) {
    const dir = mkdtempSync(join(tmpdir(), "ares-disc-"));
    const ares = await startMockAres(0, "mechanical", { token: "c".repeat(64), discoveryDir: dir, serverName: "ares-mcp-server", productName });
    const { client, transport } = bridgeClient(`http://localhost:${ares.port}/mcp`, { ARES_MCP_DISCOVERY_DIR: dir, ...(productName ? {} : { ARES_MCP_TOKEN: "c".repeat(64) }) }, "dist/mechanical/index.js");
    try {
      const err = await stderrOf(transport);
      await client.connect(transport);
      await client.listTools();
      if (warns) assert.match(err(), /connector is for ARES Mechanical, but the running ARES is "ARES Commander 2027"/);
      else assert.doesNotMatch(err(), /warning: this connector is for/);
    } finally {
      await client.close();
      await ares.close();
      rmSync(dir, { recursive: true, force: true });
    }
  }
});

test("ARES with a session token: sends it from the discovery record and follows a new one after a restart", async () => {
  const { mkdtempSync, rmSync } = await import("node:fs");
  const { tmpdir } = await import("node:os");
  const { join } = await import("node:path");
  const dir = mkdtempSync(join(tmpdir(), "ares-mcp-discovery-"));
  let ares = await startMockAres(0, "commander", { token: "a".repeat(64), discoveryDir: dir });
  const port = ares.port;
  const { client, transport } = bridgeClient(`http://localhost:${port}/mcp`, { ARES_MCP_DISCOVERY_DIR: dir });
  try {
    await client.connect(transport);
    assert.ok((await client.listTools()).tools.length > 0);
    // MCPSTOP + MCPSTART: same port, new token, new record
    await ares.close();
    ares = await startMockAres(port, "commander", { token: "b".repeat(64), discoveryDir: dir });
    const r = await client.callTool({ name: "list_layers", arguments: {} });
    assert.match(r.content[0].text, /Walls/);
  } finally {
    await client.close();
    await ares.close();
    rmSync(dir, { recursive: true, force: true });
  }
});

test("ARES with a session token: explains the token when none is available", async () => {
  const ares = await startMockAres(0, "commander", { token: "c".repeat(64) });
  const { client, transport } = bridgeClient(`http://localhost:${ares.port}/mcp`, { ARES_MCP_DISCOVERY_DIR: "/nonexistent-ares-mcp" });
  try {
    await assert.rejects(client.connect(transport), /ARES_MCP_TOKEN/);
  } finally {
    await client.close();
    await ares.close();
  }
});
