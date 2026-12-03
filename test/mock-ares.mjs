// Minimal stand-in for the MCP server built into ARES Commander.
// Streamable HTTP, stateful sessions, a couple of CAD-flavoured tools.
// Used by the tests and handy for developing without ARES installed:
//   node test/mock-ares.mjs [port]
import express from "express";
import { randomUUID } from "node:crypto";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { isInitializeRequest } from "@modelcontextprotocol/sdk/types.js";
import { z } from "zod";

// NOTE: tool names here are placeholders for testing only — the real ARES tool
// list comes from `npm run gen-tools` against a running ARES.
function makeServer(edition, serverName) {
  const product = edition === "mechanical" ? "ARES Mechanical" : "ARES Commander";
  const server = new McpServer({ name: serverName ?? `${product} (mock)`, version: "2027.2.0" });
  server.tool(
    "draw_line",
    "Draw a line in model space between two points.",
    { x1: z.number(), y1: z.number(), x2: z.number(), y2: z.number() },
    async ({ x1, y1, x2, y2 }) => ({
      content: [{ type: "text", text: `Line from (${x1},${y1}) to (${x2},${y2}) created.` }],
    }),
  );
  server.tool("list_layers", "List the layers of the active drawing.", {}, async () => ({
    content: [{ type: "text", text: "0, Walls, Doors, Dimensions" }],
  }));
  if (edition === "mechanical") {
    server.tool("edition__example_tool", "Placeholder for an edition-specific tool.", { name: z.string().optional() }, async () => ({
      content: [{ type: "text", text: "3 rows" }],
    }));
  }
  return server;
}

// With { token, discoveryDir } it behaves like an ARES with a session token: every /mcp request needs
// "Authorization: Bearer <token>", and <discoveryDir>/<pid>.json publishes port, token and productName.
// serverName overrides serverInfo.name (real ARES reports the same generic name for every product).
export async function startMockAres(port = 0, edition = "commander", { token, discoveryDir, pid = process.pid, serverName, productName } = {}) {
  const app = express();
  app.use(express.json());
  const sessions = new Map();
  if (token) {
    app.use("/mcp", (req, res, next) =>
      req.headers.authorization === `Bearer ${token}`
        ? next()
        : res.status(401).json({ jsonrpc: "2.0", error: { code: -32004, message: "Missing or invalid session token." }, id: null }),
    );
  }

  app.post("/mcp", async (req, res) => {
    const sid = req.headers["mcp-session-id"];
    let transport = sid && sessions.get(sid);
    if (!transport) {
      if (sid || !isInitializeRequest(req.body)) {
        return res.status(404).json({ jsonrpc: "2.0", error: { code: -32001, message: "Session not found" }, id: null });
      }
      transport = new StreamableHTTPServerTransport({
        sessionIdGenerator: () => randomUUID(),
        onsessioninitialized: (id) => sessions.set(id, transport),
      });
      transport.onclose = () => transport.sessionId && sessions.delete(transport.sessionId);
      await makeServer(edition, serverName).connect(transport);
    }
    await transport.handleRequest(req, res, req.body);
  });
  const bySession = async (req, res) => {
    const t = sessions.get(req.headers["mcp-session-id"]);
    if (!t) return res.status(404).end();
    await t.handleRequest(req, res);
  };
  app.get("/mcp", bySession);
  app.delete("/mcp", bySession);

  const http = await new Promise((resolve) => {
    const s = app.listen(port, "127.0.0.1", () => resolve(s));
  });
  const record = discoveryDir && join(discoveryDir, `${pid}.json`);
  if (record) {
    mkdirSync(discoveryDir, { recursive: true });
    writeFileSync(record, JSON.stringify({ schemaVersion: 1, pid, port: http.address().port, host: "127.0.0.1", token, productName }));
  }
  return {
    port: http.address().port,
    async close() {
      if (record) rmSync(record, { force: true });
      for (const t of sessions.values()) await t.close().catch(() => {});
      http.closeAllConnections?.();
      await new Promise((r) => http.close(r));
    },
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  // node test/mock-ares.mjs [port] [commander|mechanical]
  const edition = process.argv[3] ?? "commander";
  const m = await startMockAres(Number(process.argv[2] ?? 19400), edition);
  console.log(`mock ${edition} ARES MCP server on http://localhost:${m.port}/mcp`);
}
