# ARES MCP: AI-powered DWG automation

**Let Claude, ChatGPT/Codex, Gemini, GitHub Copilot, Cursor and any other AI agent create, edit, check and batch-process real DWG drawings in ARES Commander, ARES Mechanical and ARES Electrical.**

[![npm](https://img.shields.io/npm/v/@graebert/ares-mcp?label=npm)](https://www.npmjs.com/package/@graebert/ares-mcp)
[![MCP Registry](https://img.shields.io/badge/MCP%20Registry-com.graebert-blue)](https://registry.modelcontextprotocol.io/v0/servers?search=com.graebert)
[![CI](https://github.com/graebertgmbh/ares-mcp/actions/workflows/ci.yml/badge.svg)](https://github.com/graebertgmbh/ares-mcp/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/connector-MIT-green)](LICENSE)

ARES 2027 SP2 has a **built-in MCP server**. Your AI assistant gets direct access to a professional DWG CAD engine:

- **Real, editable DWG.** The result is layered 2D and 3D geometry, blocks, text and dimensions, not pictures.
- **Any input.** Work from natural language, photos, PDFs or hand sketches.
- **Automation, not just assistance.** Run batch jobs across drawing sets, extract data and check drawings against your standards. Then turn a working prompt into a repeatable [ARES API](#from-prompt-to-pipeline) pipeline.
- **Your choice of AI.** It works with any MCP client, on Windows, macOS and Linux. Drawings stay on your machine.

**→ See it in practice: [DWG automation recipes](recipes/) · [reference runs](examples/) · video: [AI for CAD: 7 DWG Projects](https://www.youtube.com/watch?v=5B99TQsEWzI) · [graebert.com/ai-cad](https://www.graebert.com/ai-cad)**

---

## Editions

| | ARES Commander | ARES Mechanical | ARES Electrical |
|---|:-:|:-:|:-:|
| 2D/3D drafting, editing, blocks, attributes, layers | ✅ | ✅ | ✅ |
| Images / PDFs / sketches → DWG | ✅ | ✅ | ✅ |
| Batch processing, data extraction, QA checks | ✅ | ✅ | ✅ |
| MCP Registry name | `com.graebert/ares-commander` | `com.graebert/ares-mechanical` | `com.graebert/ares-electrical` |
| npm package (stdio clients) | `@graebert/ares-mcp` | `@graebert/ares-mechanical-mcp` | `@graebert/ares-electrical-mcp` |
| Claude Code plugin | `ares@graebert` | `ares-mechanical@graebert` | `ares-electrical@graebert` |

ARES Commander, ARES Mechanical and ARES Electrical 2027 SP2 have the same built-in MCP server and tools. Each edition has its own connector with those tools: `@graebert/ares-mcp` (Commander), `@graebert/ares-mechanical-mcp` (Mechanical) and `@graebert/ares-electrical-mcp` (Electrical). The skills below work with all three.

The full, generated list of tools is in **[docs/TOOLS.md](docs/TOOLS.md)**.

---

## Quick start

**1. Start the MCP server in ARES**

Open ARES Commander, ARES Mechanical or ARES Electrical (2027 SP2) and type on the command line:

| Command | What it does |
|---|---|
| `MCPSTART` | Starts the MCP server, by default at `http://localhost:19400/mcp` |
| `MCPSTATUS` | Shows whether it is running and on which address |
| `MCPSTOP` | Stops it |

**2. Connect your AI assistant:** [pick yours below](#connect-your-assistant). ARES must be running while you use it.

**Using a different port.** If port 19400 is taken, or you want another one, use `MCPSTART` with another port. Then use the address `MCPSTATUS` shows wherever this guide says `http://localhost:19400/mcp`. For the connector, set `ARES_MCP_PORT=<port>` (or `--port <port>`).

**3. Try a [recipe](recipes/)**, or simply:

> *Draw a 6 × 4 m room with 24 cm walls on a layer called Walls, add a 90 cm door centred in the south wall and dimension the outside.*

---

## Connect your assistant

The address is `http://localhost:19400/mcp` by default. If you [changed the port](#quick-start), use your port instead. Clients that only start local programs (stdio) use the connector package for your edition: `@graebert/ares-mcp` (Commander), `@graebert/ares-mechanical-mcp` (Mechanical) or `@graebert/ares-electrical-mcp` (Electrical).

<details open>
<summary><b>Claude Code</b> (recommended: plugin with DWG automation skills)</summary>

```
/plugin marketplace add graebertgmbh/ares-mcp
/plugin install ares@graebert
```

For ARES Mechanical, install `ares-mechanical@graebert`; for ARES Electrical, `ares-electrical@graebert`. For your files in ARES Kudo, install `ares-kudo@graebert` (see [ARES Kudo MCP](https://github.com/graebertgmbh/areskudo-mcp)); for your Revit drawings in ARES Neo, install `ares-neo@graebert` (see [ARES Neo MCP](https://github.com/graebertgmbh/aresneo-mcp)). Each ARES plugin installs the connection to its edition plus the [agent skills](#agent-skills) for DWG automation. To install the connection only:

```bash
claude mcp add --scope user --transport http ares http://localhost:19400/mcp
```
</details>

<details open>
<summary><b>Claude Desktop</b></summary>

**One-click:** download the `.mcpb` for your edition, `ares-commander-mcp-<version>.mcpb`, `ares-mechanical-mcp-<version>.mcpb` or `ares-electrical-mcp-<version>.mcpb`, from the [latest release](https://github.com/graebertgmbh/ares-mcp/releases/latest). Then double-click it (or drag it into *Settings → Extensions*).

**Or manually:** *Settings → Developer → Edit Config* (`claude_desktop_config.json`):

```json
{
  "mcpServers": {
    "ares": { "command": "npx", "args": ["-y", "@graebert/ares-mcp"] }
  }
}
```
For ARES Mechanical, use `@graebert/ares-mechanical-mcp`; for ARES Electrical, `@graebert/ares-electrical-mcp`. Restart Claude Desktop afterwards. Requires [Node.js](https://nodejs.org) 20+ (the `.mcpb` does not).
</details>

<details>
<summary><b>OpenAI Codex (CLI, IDE extension, app)</b></summary>

`~/.codex/config.toml`:

```toml
[mcp_servers.ares]
url = "http://localhost:19400/mcp"
enabled = true
```

Or as a Codex plugin, with the skills included (use `ares-mechanical@graebert` or `ares-electrical@graebert` for the other editions):

```bash
codex plugin marketplace add graebertgmbh/ares-mcp
codex plugin add ares@graebert
```
</details>

<details>
<summary><b>VS Code / GitHub Copilot</b></summary>

[![Install in VS Code](https://img.shields.io/badge/VS_Code-Install_ARES_MCP-0098FF?logo=visualstudiocode&logoColor=white)](https://vscode.dev/redirect/mcp/install?name=ares&config=%7B%22type%22%3A%22http%22%2C%22url%22%3A%22http%3A%2F%2Flocalhost%3A19400%2Fmcp%22%7D)

Or `.vscode/mcp.json` / user `mcp.json`:

```json
{ "servers": { "ares": { "type": "http", "url": "http://localhost:19400/mcp" } } }
```
</details>

<details>
<summary><b>Cursor</b></summary>

[![Install in Cursor](https://img.shields.io/badge/Cursor-Install_ARES_MCP-000000?logo=cursor&logoColor=white)](https://cursor.com/en/install-mcp?name=ares&config=eyJ1cmwiOiJodHRwOi8vbG9jYWxob3N0OjE5NDAwL21jcCJ9)

Or `~/.cursor/mcp.json`:

```json
{ "mcpServers": { "ares": { "url": "http://localhost:19400/mcp" } } }
```
</details>

<details>
<summary><b>Windsurf</b></summary>

`~/.codeium/windsurf/mcp_config.json`:

```json
{ "mcpServers": { "ares": { "serverUrl": "http://localhost:19400/mcp" } } }
```
</details>

<details>
<summary><b>Gemini CLI</b></summary>

`~/.gemini/settings.json`:

```json
{ "mcpServers": { "ares": { "httpUrl": "http://localhost:19400/mcp" } } }
```

Or as a Gemini CLI extension for ARES Commander, with the skills included:

```bash
gemini extensions install https://github.com/graebertgmbh/ares-mcp
```
</details>

<details>
<summary><b>Google Antigravity</b></summary>

`~/.gemini/config/mcp_config.json` (in the Antigravity App: *Customizations → Installed → MCP Servers → Copy Config File Path*):

```json
{ "mcpServers": { "ares": { "serverUrl": "http://localhost:19400/mcp" } } }
```

Restart Antigravity afterwards. See the [Antigravity MCP docs](https://antigravity.google/docs/mcp).
</details>

<details>
<summary><b>Microsoft Copilot and any other MCP client</b></summary>

If the client accepts an HTTP/Streamable-HTTP URL, use `http://localhost:19400/mcp`. Otherwise use the stdio connector:

```json
{ "mcpServers": { "ares": { "command": "npx", "args": ["-y", "@graebert/ares-mcp"] } } }
```
</details>

> **ChatGPT, Claude.ai or Gemini in the browser?** Web assistants can't reach a server on your own computer. An MCP server for web assistants is planned for **ARES Kudo**.

---

## Agent skills

Skills teach your AI agent *how* CAD professionals do a job, not just which buttons exist. With a skill installed, a short request like *"bring these layers in line with our standard"* gets a careful, checked and repeatable result.

| Skill | Use it for |
|---|---|
| [`ares-dwg-automation`](plugins/ares/skills/ares-dwg-automation/SKILL.md) | Foundation: plan, protect originals, verify each step, batch safely |
| [`ares-sketch-to-dwg`](plugins/ares/skills/ares-sketch-to-dwg/SKILL.md) | Photo, scan, PDF or hand sketch → editable, dimensioned DWG |
| [`ares-layer-standards`](plugins/ares/skills/ares-layer-standards/SKILL.md) | Clean up layers and apply a CAD layer standard |
| [`ares-title-block-batch`](plugins/ares/skills/ares-title-block-batch/SKILL.md) | Revision, date and approver updates across drawing sets |
| [`ares-attribute-extraction`](plugins/ares/skills/ares-attribute-extraction/SKILL.md) | Schedules, equipment lists, part data → CSV/Excel |
| [`ares-drawing-qa`](plugins/ares/skills/ares-drawing-qa/SKILL.md) | Pre-issue quality check against your standards |
| [`ares-prompt-to-pipeline`](plugins/ares/skills/ares-prompt-to-pipeline/SKILL.md) | Turn a successful agent run into a repeatable ARES API script |

**Install:**
- **Claude Code:** included in the plugin for your edition (`ares`, `ares-mechanical` or `ares-electrical` `@graebert`).
- **Codex:** included in the Codex plugin for your edition ([see Codex](#connect-your-assistant)).
- **Gemini CLI:** included in the Gemini CLI extension (ARES Commander).
- **Claude.ai / Claude Desktop:** download the skill `.zip` files from the [latest release](https://github.com/graebertgmbh/ares-mcp/releases/latest) and upload them under *Settings → Capabilities → Skills*.
- **Other agents that support `SKILL.md`:** copy the skill folders into the agent's skills directory.

Skills are plain Markdown. Adapt them to your company standards, or [contribute improvements](CONTRIBUTING.md).

## From prompt to pipeline

Use MCP to work out a job interactively. When it works, ask the agent to turn the run into a script against the **ARES API**, so it runs unattended and gives the same result every time.

## How it works

```
 AI assistant ──MCP (HTTP)──▶  ARES Commander / Mechanical / Electrical  ──▶  your DWG
 (Claude, Codex, Copilot…)     built-in MCP server
                               localhost:19400/mcp (default port)

 stdio-only clients ──▶ ares-mcp connector (this repo) ──▶ same endpoint
```

- The MCP server runs **inside ARES on your computer**. Drawings stay local. Your AI assistant sees only what its tool calls return.
- It listens on `localhost`, so it is reachable only from your own machine.
- It only runs after `MCPSTART`, and `MCPSTOP` ends it.

## Troubleshooting

| Symptom | Fix |
|---|---|
| *"ARES … is not reachable"* | ARES isn't running or the MCP server isn't started. Run `MCPSTART`, then check with `MCPSTATUS`. |
| Assistant shows no ARES tools | Restart the assistant after editing its config. In Claude Code, run `/mcp` to check. |
| Port 19400 already in use | Start the server on another port and use the address shown by `MCPSTATUS` in your client (connector: `ARES_MCP_PORT=<port>`). |
| Claude Desktop: `npx` not found | Install Node.js 20+ or use the `.mcpb` one-click extension. |
| Stopped working after restarting ARES | Run `MCPSTART` again. The connector reconnects automatically. HTTP clients may need a reconnect (`/mcp` in Claude Code). |

## The `ares-mcp` connector

A small single-file stdio ↔ HTTP connector (MIT, built on the official MCP SDK). It forwards MCP messages unchanged to the local ARES endpoint and adds:

- clear error messages that explain how to fix things
- an optional wait for ARES at start-up
- automatic session recovery when ARES is restarted

| Option | Env | Default |
|---|---|---|
| `--url` | `ARES_MCP_URL` | `http://localhost:19400/mcp` |
| `--port` | `ARES_MCP_PORT` | `19400` |
| `--wait` (seconds) | `ARES_MCP_WAIT` | `15` |
| `--verbose` | `ARES_MCP_VERBOSE=1` | off |

## Support & feedback

- 🐛 Problems connecting: [open an issue](https://github.com/graebertgmbh/ares-mcp/issues/new/choose)
- 💡 Which DWG jobs should agents automate next? Contribute a [recipe](recipes/_template.md) or open a [feature request](https://github.com/graebertgmbh/ares-mcp/issues/new/choose)
- 🧾 ARES licensing and product support: [help.graebert.com](https://help.graebert.com) · Setup guide: [Connect ARES Commander to AI Assistants](https://help.graebert.com/en/articles/17733690-connect-ares-commander-to-ai-assistants-with-the-ares-mcp-server)

## License

The connector, skills and recipes in this repository are [MIT](LICENSE). ARES Commander, ARES Mechanical, ARES Electrical and their built-in MCP servers are commercial products of [Graebert GmbH](https://www.graebert.com). A free trial is available at [graebert.com](https://www.graebert.com).

ARES®, ARES® Commander, ARES® Touch, ARES® Kudo, ARES® Map, ARES® Mechanical and SiteMaster™ are trademarks or registered trademarks of Graebert GmbH.
