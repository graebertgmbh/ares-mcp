# ares-mcp (public repo)

Public home of the ARES MCP integration by Graebert GmbH: setup guide, DWG automation recipes, agent skills (Claude Code plugin)
and the `ares-mcp` stdio connector for ARES Commander / ARES Mechanical (built-in MCP server at `http://localhost:19400/mcp`,
controlled with `MCPSTART` / `MCPSTOP` / `MCPSTATUS`, ARES 2027 SP2+).

Everything here is public. Never commit internal notes, customer data or unconfirmed product details here.

## Layout

- `src/index.ts`: the connector (single file, bundled per edition by `scripts/build.mjs`)
- `editions.json`: one entry per ARES edition → npm package, MCP Bundle and MCP Registry entry (`scripts/package-editions.mjs`)
- `test/`: end-to-end tests (MCP client → connector → `mock-ares.mjs`); the mock's tool names are placeholders
- `docs/TOOLS.md` + `docs/tools/*.json`: generated tool matrix per edition (`npm run gen-tools -- --edition <id>`)
- `recipes/`: DWG automation recipes (use `_template.md`)
- `plugins/ares/`: Claude Code plugin (MCP config + skills); `.claude-plugin/marketplace.json` makes this repo a plugin marketplace
- `plugins/ares/skills/<name>/SKILL.md`: one skill per scenario, tool-agnostic (describe the method, not ARES tool names), each linked from its recipe. Validated by `scripts/skills.mjs` and zipped for Claude.ai upload on release

## Commands

```bash
npm ci && npm test            # must pass before every commit
npm run package               # dist/packages/*, dist/*-mcp-*.mcpb, dist/registry/*/server.json
npm run gen-tools -- --edition commander|mechanical   # needs a running ARES with MCPSTART
node test/mock-ares.mjs 19400 mechanical              # mock ARES for manual testing
```

## Rules

- The connector stays transparent: it forwards JSON-RPC unchanged, adds no tools, writes logs to stderr only, sends no telemetry, and connects only to the configured URL.
- Never invent ARES tool names or capabilities in docs, skills or recipes. Use `docs/TOOLS.md`, and mark anything unverified with `TODO(confirm)`.
- Registry: description ≤ 100 chars, and the MCPB asset name must contain "mcp". The version comes from root `package.json` only.
- README client snippets must be copy-paste runnable and backed by the client's official docs.
