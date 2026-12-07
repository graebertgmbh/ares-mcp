# Changelog

## Unreleased

- Icon: the ARES mark (`assets/icon.png`) for the plugins and the MCP Bundles.

## 0.1.2 (2026-12-07)

- Claude Code plugins start the connector version of their release (`npx -y @graebert/ares-mcp@<version>`), so a plugin always runs the reviewed version.
- The example layer standard is now Markdown (`templates/layer-standard-example.md`); plugin directories accept only text formats.
- Codex: `codex plugin marketplace add graebertgmbh/ares-mcp`, then `codex plugin add ares@graebert` (or the Mechanical/Electrical plugin).
- Gemini CLI extension for ARES Commander (`gemini-extension.json` and `skills/` at the repository root, generated).
- Plugin icons: `assets/icon-<id>.png` or `assets/icon.png` is copied into each plugin when present.

## 0.1.1 (2026-12-04)

- One Claude Code plugin per edition: `ares@graebert` (ARES Commander), `ares-mechanical@graebert` and `ares-electrical@graebert`. Each connects through its edition's connector, so messages name the right product, and edition-specific skills can be added later. The 7 skills are shared.
- Release: npm versions are staged and go live after approval; the MCP Registry entries are published after that.

## 0.1.0 (2026-12-04)

- Setup guide for the built-in MCP server of ARES Commander, ARES Mechanical and ARES Electrical 2027 SP2: `MCPSTART` / `MCPSTATUS` / `MCPSTOP`, client snippets and changing the port.
- Connector `@graebert/ares-mcp` as an npm package and MCP Bundle, and the MCP Registry entry `com.graebert/ares-commander`. ARES Mechanical and ARES Electrical have their own connectors with the same tools: `@graebert/ares-mechanical-mcp` (`com.graebert/ares-mechanical`) and `@graebert/ares-electrical-mcp` (`com.graebert/ares-electrical`), each also as an MCP Bundle. It gives friendly errors, waits for ARES at start-up and recovers sessions.
- Claude Code plugin `ares` with 7 DWG automation skills; it connects through the connector.
- `docs/TOOLS.md`: the tools of the built-in MCP server, generated from a live ARES instance.
- DWG automation recipes.
- Reference runs (`examples/`): one recorded run per skill (prompt, conversation, every tool call, checks and a render), with the setup scripts for their sample drawings. The skills were refined from what the runs showed: file prompts, plot scale, layer renames, title block checks, placeholder values and pipeline testing.
