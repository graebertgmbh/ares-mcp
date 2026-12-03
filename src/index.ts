#!/usr/bin/env node
/**
 * ares-mcp — stdio bridge to the MCP server built into ARES Commander.
 *
 * ARES Commander 2027 SP2+ runs a Streamable HTTP MCP server inside the app
 * (default http://localhost:19400/mcp, controlled with MCPSTART / MCPSTOP /
 * MCPSTATUS). Clients that speak HTTP can connect to it directly. This bridge
 * exists for clients that only launch local stdio servers (e.g. Claude Desktop
 * extensions / MCP Bundles) and adds:
 *
 *   - clear, actionable errors when ARES is not running or MCP is not started
 *   - an optional wait for ARES to come up at client start
 *   - transparent session recovery when ARES is restarted mid-conversation
 *
 * The bridge forwards JSON-RPC messages unchanged. It never talks to anything
 * other than the configured local URL.
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  StreamableHTTPClientTransport,
  StreamableHTTPError,
} from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import type {
  JSONRPCMessage,
  JSONRPCRequest,
} from "@modelcontextprotocol/sdk/types.js";

declare const __VERSION__: string;
declare const __EDITION__: { id: string; product: string; serverInfoMatch: string } | null;
const VERSION = __VERSION__;
/** Which ARES edition this build is listed as (null = generic bridge). */
const EDITION = __EDITION__;
const DEFAULT_URL = "http://localhost:19400/mcp";

// ---------------------------------------------------------------- config ----

const { values: args } = parseArgs({
  options: {
    url: { type: "string" },
    port: { type: "string" },
    wait: { type: "string" },
    token: { type: "string" },
    verbose: { type: "boolean", short: "v", default: false },
    help: { type: "boolean", short: "h", default: false },
    version: { type: "boolean", default: false },
  },
  strict: true,
});

if (args.help) {
  process.stderr.write(
    `ares-mcp ${VERSION} — connect AI assistants to ARES Commander via MCP

Usage: ares-mcp [--url <url>] [--port <port>] [--wait <seconds>] [--verbose]

  --url      MCP endpoint of ARES Commander   (env ARES_MCP_URL,  default ${DEFAULT_URL})
  --port     shorthand for http://localhost:<port>/mcp           (env ARES_MCP_PORT)
  --wait     seconds to wait for ARES at start-up                (env ARES_MCP_WAIT, default 15)
  --token    session token, only if ARES publishes no discovery record (env ARES_MCP_TOKEN)
  --verbose  log forwarded messages to stderr                    (env ARES_MCP_VERBOSE=1)

In ARES Commander, type MCPSTART to start the MCP server and MCPSTATUS to check it.
Docs: https://github.com/graebertgmbh/ares-mcp
`,
  );
  process.exit(0);
}
if (args.version) {
  process.stdout.write(`${VERSION}\n`);
  process.exit(0);
}

const port = args.port ?? process.env.ARES_MCP_PORT;
const urlString =
  args.url ??
  process.env.ARES_MCP_URL ??
  (port ? `http://localhost:${port}/mcp` : DEFAULT_URL);
const fixedToken = args.token ?? process.env.ARES_MCP_TOKEN;
const waitSeconds = Number(args.wait ?? process.env.ARES_MCP_WAIT ?? 15);
const verbose = args.verbose || process.env.ARES_MCP_VERBOSE === "1";

let upstreamUrl: URL;
try {
  upstreamUrl = new URL(urlString);
} catch {
  fail(`Invalid URL: ${urlString}`);
}
if (!["localhost", "127.0.0.1", "[::1]"].includes(upstreamUrl.hostname)) {
  // The desktop MCP server is local by design. Allow other hosts, but say so.
  log(`warning: ${upstreamUrl.href} is not a local address`);
}

// ------------------------------------------------------------ session token ---
// ARES versions with a session token require "Authorization: Bearer <token>" on /mcp. Each running ARES
// publishes its port and current token in an owner-only discovery record
// (<dir>/<pid>.json); SP2 has no token and no record, so nothing is sent.
function discoveryDir(): string {
  if (process.env.ARES_MCP_DISCOVERY_DIR) return process.env.ARES_MCP_DISCOVERY_DIR;
  if (process.platform === "win32") return join(process.env.LOCALAPPDATA ?? join(homedir(), "AppData", "Local"), "Graebert", "ARES", "mcp");
  if (process.platform === "darwin") return join(homedir(), "Library", "Application Support", "Graebert", "ARES", "mcp");
  return join(process.env.XDG_RUNTIME_DIR ?? join(homedir(), ".cache"), "Graebert", "ARES", "mcp");
}
function isAlive(pid: unknown): boolean {
  if (typeof pid !== "number") return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch (e) {
    return (e as NodeJS.ErrnoException).code === "EPERM";
  }
}
/** Token for the configured port, re-read on every (re)connect because ARES makes a new one per start. */
/** The newest live discovery record for the configured port, if any. */
function discoveryRecord(): { token?: string; productName?: string } | undefined {
  const dir = discoveryDir();
  const port = Number(upstreamUrl.port || (upstreamUrl.protocol === "https:" ? 443 : 80));
  let files: string[];
  try {
    files = readdirSync(dir).filter((f) => f.endsWith(".json"));
  } catch {
    return undefined;
  }
  return files
    .map((f) => {
      try {
        const r = JSON.parse(readFileSync(join(dir, f), "utf8"));
        return { ...r, mtime: statSync(join(dir, f)).mtimeMs };
      } catch {
        return null;
      }
    })
    .filter((r) => r && r.port === port && isAlive(r.pid))
    .sort((a, b) => b.mtime - a.mtime)[0];
}

function sessionToken(): string | undefined {
  if (fixedToken) return fixedToken;
  const token = discoveryRecord()?.token;
  return typeof token === "string" ? token : undefined;
}

// ---------------------------------------------------------------- helpers ---

function log(msg: string): void {
  process.stderr.write(`[ares-mcp] ${msg}\n`);
}
function debug(msg: string): void {
  if (verbose) log(msg);
}
function fail(msg: string): never {
  log(msg);
  process.exit(1);
}
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function isRequest(m: JSONRPCMessage): m is JSONRPCRequest {
  return "method" in m && "id" in m;
}
function isConnectionError(e: unknown): boolean {
  const code = (e as { cause?: { code?: string } })?.cause?.code;
  return (
    code === "ECONNREFUSED" ||
    code === "ECONNRESET" ||
    code === "EHOSTUNREACH" ||
    code === "UND_ERR_SOCKET" ||
    (e instanceof TypeError && /fetch failed/i.test(e.message))
  );
}
function isSessionExpired(e: unknown): boolean {
  // 401: ARES restarted its server and issued a new session token.
  return e instanceof StreamableHTTPError && (e.code === 404 || e.code === 400 || e.code === 401);
}
function friendly(e: unknown): string {
  if (isConnectionError(e)) {
    return (
      `ARES Commander is not reachable at ${upstreamUrl.href}. ` +
      `Start ARES Commander (2027 SP2 or later), type MCPSTART on the ARES ` +
      `command line, and check with MCPSTATUS. If you changed the port, ` +
      `set ARES_MCP_URL accordingly.`
    );
  }
  if (e instanceof StreamableHTTPError && e.code === 401) {
    return (
      `ARES at ${upstreamUrl.href} refused the session token. ` +
      `Check with MCPSTATUS that ARES publishes its discovery record and that this port is the one ` +
      `MCPSTATUS shows. Otherwise set ARES_MCP_TOKEN to the session token of the running ARES.`
    );
  }
  if (e instanceof StreamableHTTPError) {
    return `ARES MCP server returned HTTP ${e.code}: ${e.message}`;
  }
  return e instanceof Error ? e.message : String(e);
}

/**
 * Warn (stderr only — the bridge never alters MCP traffic) when the running
 * ARES product doesn't match the edition this connector was installed for,
 * e.g. the ARES Mechanical connector talking to plain ARES Commander.
 */
function checkEdition(info?: { name?: string; title?: string }): void {
  const reported = [info?.name, info?.title].filter(Boolean).join(" ");
  log(`connected to ${reported || "ARES (unnamed server)"}`);
  if (!EDITION) return;
  // serverInfo is the same for every ARES product, so prefer the product name from the
  // discovery record. Without one, the product can't be told apart: don't guess.
  const product = discoveryRecord()?.productName;
  const evidence = typeof product === "string" && product ? product : /commander|mechanical|electrical/i.test(reported) ? reported : "";
  if (!evidence) return;
  if (!new RegExp(EDITION.serverInfoMatch, "i").test(evidence)) {
    log(
      `warning: this connector is for ${EDITION.product}, but the running ARES ` +
        `is "${evidence}". ${EDITION.product}-specific tools will not be available. ` +
        `Start ${EDITION.product} (and MCPSTART) or install the matching connector.`,
    );
  }
}

// ---------------------------------------------------------------- bridge ----

class AresBridge {
  private readonly downstream = new StdioServerTransport();
  private upstream?: StreamableHTTPClientTransport;
  private initRequest?: JSONRPCRequest;
  private initializedSeen = false;
  private protocolVersion?: string;
  private readonly internal = new Map<string, (m: JSONRPCMessage) => void>();
  private reinitCounter = 0;
  private queue: Promise<void> = Promise.resolve();
  private closing = false;

  async start(): Promise<void> {
    this.downstream.onmessage = (m) => {
      // Serialise forwarding so session recovery cannot interleave.
      this.queue = this.queue.then(() => this.forward(m));
    };
    this.downstream.onclose = () => void this.shutdown();
    this.downstream.onerror = (e) => log(`stdio error: ${e.message}`);
    await this.downstream.start();
    log(
      `ares-mcp ${VERSION}${EDITION ? ` (${EDITION.product})` : ""} bridging stdio <-> ${upstreamUrl.href}`,
    );
  }

  private async connectUpstream(): Promise<StreamableHTTPClientTransport> {
    if (this.upstream) return this.upstream;
    const token = sessionToken();
    debug(token ? "sending the ARES session token" : "no ARES session token (not needed by this ARES)");
    const t = new StreamableHTTPClientTransport(upstreamUrl, {
      requestInit: token ? { headers: { Authorization: `Bearer ${token}` } } : undefined,
    });
    t.onmessage = (m) => this.fromUpstream(m);
    t.onerror = (e) => debug(`upstream: ${friendly(e)}`);
    t.onclose = () => {
      if (this.upstream === t) this.upstream = undefined;
    };
    await t.start();
    if (this.protocolVersion) t.setProtocolVersion(this.protocolVersion);
    this.upstream = t;
    return t;
  }

  private fromUpstream(m: JSONRPCMessage): void {
    if ("id" in m && !("method" in m)) {
      const id = String(m.id);
      const waiter = this.internal.get(id);
      if (waiter) {
        this.internal.delete(id);
        waiter(m);
        return;
      }
      // Remember the negotiated protocol version from the client's initialize.
      if (
        this.initRequest &&
        m.id === this.initRequest.id &&
        "result" in m &&
        typeof m.result?.protocolVersion === "string"
      ) {
        this.protocolVersion = m.result.protocolVersion as string;
        this.upstream?.setProtocolVersion(this.protocolVersion);
        checkEdition(m.result.serverInfo as { name?: string; title?: string } | undefined);
      }
    }
    debug(`<- ${JSON.stringify(m).slice(0, 500)}`);
    void this.downstream.send(m).catch((e) => log(`stdio send failed: ${e}`));
  }

  private async forward(m: JSONRPCMessage): Promise<void> {
    debug(`-> ${JSON.stringify(m).slice(0, 500)}`);
    const isInit = isRequest(m) && m.method === "initialize";
    if (isInit) {
      this.initRequest = m as JSONRPCRequest;
      this.initializedSeen = false;
      this.protocolVersion = undefined;
    }
    if ("method" in m && m.method === "notifications/initialized") {
      this.initializedSeen = true;
    }

    try {
      await this.sendWithRetry(m, isInit);
    } catch (e) {
      if (isSessionExpired(e) && this.initRequest && !isInit) {
        log("ARES session expired (ARES restarted?) — re-establishing session");
        try {
          await this.reinitialize();
          await (await this.connectUpstream()).send(m);
          return;
        } catch (e2) {
          return this.reportError(m, e2);
        }
      }
      if (isConnectionError(e)) {
        // ARES went away; drop the stale session so the next call starts fresh.
        await this.dropUpstream();
      }
      this.reportError(m, e);
    }
  }

  /** For `initialize`, optionally wait for ARES to come up. */
  private async sendWithRetry(m: JSONRPCMessage, waitForAres: boolean) {
    const deadline = Date.now() + Math.max(0, waitSeconds) * 1000;
    let announced = false;
    for (;;) {
      try {
        return await (await this.connectUpstream()).send(m);
      } catch (e) {
        if (!waitForAres || !isConnectionError(e) || Date.now() >= deadline) {
          throw e;
        }
        if (!announced) {
          log(`waiting up to ${waitSeconds}s for ARES Commander (run MCPSTART)…`);
          announced = true;
        }
        await this.dropUpstream();
        await sleep(1000);
      }
    }
  }

  /** Replay the client's handshake against a fresh ARES session. */
  private async reinitialize(): Promise<void> {
    await this.dropUpstream();
    const t = await this.connectUpstream();
    const id = `ares-mcp-reinit-${++this.reinitCounter}`;
    const response = new Promise<JSONRPCMessage>((resolve, reject) => {
      this.internal.set(id, resolve);
      setTimeout(() => {
        if (this.internal.delete(id)) reject(new Error("re-initialize timed out"));
      }, 15_000);
    });
    await t.send({ ...this.initRequest!, id });
    const res = await response;
    if ("error" in res) throw new Error(`re-initialize failed: ${res.error.message}`);
    const pv = (res as { result?: { protocolVersion?: string } }).result?.protocolVersion;
    if (pv) {
      this.protocolVersion = pv;
      t.setProtocolVersion(pv);
    }
    if (this.initializedSeen) {
      await t.send({ jsonrpc: "2.0", method: "notifications/initialized" });
    }
  }

  private reportError(m: JSONRPCMessage, e: unknown): void {
    const message = friendly(e);
    log(message);
    if (isRequest(m)) {
      void this.downstream.send({
        jsonrpc: "2.0",
        id: m.id,
        error: { code: -32000, message },
      });
    }
  }

  private async dropUpstream(): Promise<void> {
    const t = this.upstream;
    this.upstream = undefined;
    if (t) await t.close().catch(() => {});
  }

  async shutdown(): Promise<void> {
    if (this.closing) return;
    this.closing = true;
    const t = this.upstream;
    if (t) {
      await t.terminateSession().catch(() => {});
      await t.close().catch(() => {});
    }
    process.exit(0);
  }
}

const bridge = new AresBridge();
process.on("SIGINT", () => void bridge.shutdown());
process.on("SIGTERM", () => void bridge.shutdown());
process.stdin.on("end", () => void bridge.shutdown());
bridge.start().catch((e) => fail(`failed to start: ${friendly(e)}`));
