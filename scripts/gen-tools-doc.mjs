// Snapshots the tools/resources of a running ARES edition and regenerates
// docs/TOOLS.md as a matrix across all snapshotted editions, so the public
// reference shows exactly what each edition lets agents do.
//
//   npm run gen-tools -- --edition commander     (ARES Commander running, MCPSTART)
//   npm run gen-tools -- --edition mechanical    (ARES Mechanical running, MCPSTART)
//   npm run gen-tools -- --render                (rebuild TOOLS.md from snapshots only)
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";

const { values } = parseArgs({
  options: { edition: { type: "string" }, render: { type: "boolean" }, inventory: { type: "string" }, include: { type: "string" } },
});
const { editions } = JSON.parse(readFileSync("editions.json", "utf8"));
const known = editions.map((e) => e.id);
mkdirSync("docs/tools", { recursive: true });

// ARES versions with a session token require it: ARES_MCP_TOKEN, else the instance's owner-only
// discovery record (<pid>.json with port + token) for the port in the URL. SP2 needs none.
function authHeaders(url) {
  let token = process.env.ARES_MCP_TOKEN;
  if (!token) {
    const dir =
      process.env.ARES_MCP_DISCOVERY_DIR ??
      (process.platform === "win32"
        ? join(process.env.LOCALAPPDATA ?? "", "Graebert", "ARES", "mcp")
        : process.platform === "darwin"
          ? join(homedir(), "Library", "Application Support", "Graebert", "ARES", "mcp")
          : join(process.env.XDG_RUNTIME_DIR ?? "", "Graebert", "ARES", "mcp"));
    const port = Number(url.port || 80);
    const records = existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith(".json")) : [];
    const match = records
      .map((f) => { try { return { ...JSON.parse(readFileSync(join(dir, f), "utf8")), mtime: statSync(join(dir, f)).mtimeMs }; } catch { return null; } })
      .filter((r) => r?.port === port && r.token)
      .sort((a, b) => b.mtime - a.mtime)[0];
    token = match?.token;
  }
  return token ? { Authorization: `Bearer ${token}` } : {};
}

// Optional: --inventory <file> (a tool inventory in the ARES bridge's markdown format)
// keeps only the tools it lists as generally available, so the public docs never show
// tools that a particular account or build happens to expose in addition.
// The inventory covers the core server only. Edition plugins register their tools at runtime,
// so pass --include <regex> (e.g. "^edition__") for edition tools confirmed public in their source.
const inventory = values.inventory
  ? new Map(
      [...readFileSync(values.inventory, "utf8").matchAll(/^\| `([^`]+)` \| *(yes)? *\|/gm)].map((m) => [m[1], !m[2]]),
    )
  : null;
const include = values.include ? new RegExp(values.include) : null;
const isPublic = (t) => !inventory || inventory.get(t.name) === true || (!inventory.has(t.name) && !!include?.test(t.name));

if (!values.render) {
  const id = values.edition;
  if (!known.includes(id)) {
    console.error(`--edition must be one of: ${known.join(", ")}`);
    process.exit(1);
  }
  const url = new URL(process.env.ARES_MCP_URL ?? "http://localhost:19400/mcp");
  const client = new Client({ name: "ares-mcp-docgen", version: "1.0.0" });
  try {
    await client.connect(new StreamableHTTPClientTransport(url, { requestInit: { headers: authHeaders(url) } }));
  } catch (e) {
    console.error(`Cannot reach ARES at ${url.href}: start ${id} and run MCPSTART.\n${e.message}`);
    process.exit(1);
  }
  const caps = client.getServerCapabilities() ?? {};
  const snapshot = {
    edition: id,
    server: client.getServerVersion(),
    capturedAt: new Date().toISOString().slice(0, 10),
    tools: (await client.listTools()).tools.filter(isPublic).map(({ name, title, description, inputSchema }) => ({ name, title, description, inputSchema })),
    resources: caps.resources ? (await client.listResources()).resources : [],
    prompts: caps.prompts ? (await client.listPrompts()).prompts : [],
  };
  await client.close();
  writeFileSync(`docs/tools/${id}.json`, JSON.stringify(snapshot, null, 2) + "\n");
  console.log(`docs/tools/${id}.json: ${snapshot.tools.length} tools, ${snapshot.resources.length} resources from ${snapshot.server?.name} ${snapshot.server?.version}`);
}

// ---- render matrix ---------------------------------------------------------
const snaps = readdirSync("docs/tools")
  .filter((f) => f.endsWith(".json"))
  .map((f) => JSON.parse(readFileSync(`docs/tools/${f}`, "utf8")))
  .sort((a, b) => known.indexOf(a.edition) - known.indexOf(b.edition));
const product = (id) => editions.find((e) => e.id === id)?.product ?? id;
const esc = (s = "") => String(s).replace(/\|/g, "\\|").replace(/\s*\n+\s*/g, " ").trim();
const params = (schema) =>
  Object.entries(schema?.properties ?? {})
    .map(([k, v]) => `\`${k}\`${schema.required?.includes(k) ? "" : "?"}`)
    .join(", ") || "—";

let md = "# What agents can do in each ARES edition\n\n";
if (!snaps.length) {
  md += "> Not generated yet. Start ARES 2027 SP2+, run `MCPSTART`, then `npm run gen-tools -- --edition <id>` for each edition.\n";
} else {
  md += `_Generated from the live MCP servers (${snaps.map((s) => `${esc(s.server?.name)} ${esc(s.server?.version)}, ${s.capturedAt}`).join("; ")}). `;
  md += "Do not edit by hand; run `npm run gen-tools`._\n\n";
  const base = snaps[0];
  const baseNames = new Set(base.tools.map((t) => t.name));
  const all = new Map();
  for (const s of snaps) for (const t of s.tools) if (!all.has(t.name)) all.set(t.name, t);
  const has = (s, name) => (s.tools.some((t) => t.name === name) ? "✅" : "—");

  md += "## Tools\n\n";
  // Edition columns come right after the tool name: GitHub scrolls wide tables, and the long
  // descriptions would otherwise push them out of view. Short headers keep them narrow.
  const short = (id) => product(id).replace(/^ARES /, "");
  md += `| Tool | ${snaps.map((s) => short(s.edition)).join(" | ")} | What it does | Parameters |\n`;
  md += `|---|${snaps.map(() => ":-:").join("|")}|---|---|\n`;
  const ordered = [...all.values()].sort(
    (a, b) => Number(!baseNames.has(a.name)) - Number(!baseNames.has(b.name)) || a.name.localeCompare(b.name),
  );
  for (const t of ordered) {
    md += `| \`${t.name}\` | ${snaps.map((s) => has(s, t.name)).join(" | ")} | ${esc(t.description)} | ${params(t.inputSchema)} |\n`;
  }
  for (const s of snaps.slice(1)) {
    const extra = s.tools.filter((t) => !baseNames.has(t.name)).length;
    md += extra
      ? `\n**${product(s.edition)}** adds ${extra} tool${extra === 1 ? "" : "s"} on top of ${product(base.edition)}.\n`
      : `\n**${product(s.edition)}** has the same tools as ${product(base.edition)}.\n`;
  }
  const withRes = snaps.filter((s) => s.resources.length);
  if (withRes.length) {
    md += "\n## Resources\n\n| Resource | URI | Edition |\n|---|---|---|\n";
    for (const s of withRes)
      for (const r of s.resources) md += `| ${esc(r.name)} | \`${r.uri}\` | ${product(s.edition)} |\n`;
  }
}
writeFileSync("docs/TOOLS.md", md);
console.log(`docs/TOOLS.md rendered from ${snaps.length} edition snapshot(s)`);
