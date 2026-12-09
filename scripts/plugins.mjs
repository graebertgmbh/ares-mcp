// Generates one Claude Code plugin per enabled edition in editions.json, plus the
// marketplace listing, so each edition installs its own connector:
//
//   plugins/ares/                 ARES Commander (also the source of the shared skills)
//   plugins/ares-<id>/            every other edition: same shared skills + its own connector
//   .claude-plugin/marketplace.json   (Claude Code; Codex reads it too)
//   gemini-extension.json + skills/   Gemini CLI extension for ARES Commander (the gallery
//                                     needs the manifest at the repository root)
//
// Icons: assets/icon-<id>.png (or assets/icon.png), a square PNG of 512-2048 px under 2 MB,
// is copied to each plugin's .claude-plugin/icon.png (the Claude plugin directory reads it).
//
// The shared skills live only in plugins/ares/skills; the copies in the other plugins are
// generated (Claude Code installs a plugin from its own folder, so they must be committed).
// Edition-only skills go straight into plugins/ares-<id>/skills and are left alone.
//
//   node scripts/plugins.mjs           regenerate
//   node scripts/plugins.mjs --check   fail if anything is out of date (npm test)
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const check = process.argv.includes("--check");
const { version } = JSON.parse(readFileSync("package.json", "utf8"));
const { editions, marketplacePlugins = [] } = JSON.parse(readFileSync("editions.json", "utf8"));
const SHARED = "plugins/ares/skills";
const REPO = "https://github.com/graebertgmbh/ares-mcp";
const json = (o) => JSON.stringify(o, null, 2) + "\n";
const norm = (s) => s.replaceAll(String.fromCharCode(13), "");
const stale = [];

function put(file, text) {
  if (existsSync(file) && norm(readFileSync(file, "utf8")) === norm(text)) return;
  if (check) return void stale.push(file);
  mkdirSync(join(file, ".."), { recursive: true });
  writeFileSync(file, text);
}

const files = (dir) =>
  readdirSync(dir).flatMap((f) => (statSync(join(dir, f)).isDirectory() ? files(join(dir, f)).map((g) => join(f, g)) : [f]));

// Copies a skills folder; with --check, reports it instead when it differs.
function syncDir(src, dst) {
  const same =
    existsSync(dst) &&
    files(src).join() === files(dst).join() &&
    files(src).every((f) => norm(readFileSync(join(src, f), "utf8")) === norm(readFileSync(join(dst, f), "utf8")));
  if (same) return;
  if (check) return void stale.push(dst);
  rmSync(dst, { recursive: true, force: true });
  cpSync(src, dst, { recursive: true });
}

// Square PNG, 512-2048 px, under 2 MB: what the Claude plugin directory accepts.
function icon(src, dst) {
  const b = readFileSync(src);
  const png = b.length > 24 && b.toString("latin1", 1, 4) === "PNG";
  const w = png ? b.readUInt32BE(16) : 0, h = png ? b.readUInt32BE(20) : 0;
  if (!png || w !== h || w < 512 || w > 2048 || b.length >= 2 * 1024 * 1024) {
    console.error(`✗ ${src}: needs a square PNG of 512-2048 px under 2 MB (is ${png ? `${w}x${h}, ${b.length} bytes` : "not a PNG"})`);
    process.exit(1);
  }
  if (existsSync(dst) && readFileSync(dst).equals(b)) return;
  if (check) return void stale.push(dst);
  mkdirSync(join(dst, ".."), { recursive: true });
  writeFileSync(dst, b);
}

const shared = readdirSync(SHARED).filter((d) => statSync(join(SHARED, d)).isDirectory());
const enabled = editions.filter((e) => e.enabled);
const plugins = enabled.map((e) => {
  const name = e.id === "commander" ? "ares" : `ares-${e.id}`;
  return {
    e,
    name,
    dir: `plugins/${name}`,
    description: `AI-powered DWG automation with ${e.product}: MCP connection plus skills for drafting, batch processing, data extraction and QA.`,
    listing: `Connects Claude Code to ${e.product} (MCP) and adds skills for reliable DWG automation.`,
    keywords: [...new Set(["dwg", "cad", "ares", "dwg-automation", "mcp", ...e.keywords])],
  };
});

for (const p of plugins) {
  put(
    `${p.dir}/.claude-plugin/plugin.json`,
    json({
      name: p.name,
      version,
      description: p.description,
      author: { name: "Graebert GmbH", url: "https://www.graebert.com" },
      homepage: REPO,
      repository: REPO,
      license: "MIT",
      keywords: p.keywords,
    }),
  );
  // Pinned to this release, so the plugin runs exactly the connector version that was reviewed and released.
  put(`${p.dir}/.mcp.json`, json({ mcpServers: { [p.name]: { command: "npx", args: ["-y", `${p.e.npmName}@${version}`] } } }));

  const art = [`assets/icon-${p.e.id}.png`, "assets/icon.png"].find(existsSync);
  if (art) icon(art, `${p.dir}/.claude-plugin/icon.png`);

  if (p.dir === "plugins/ares") continue;
  for (const s of shared) syncDir(join(SHARED, s), join(p.dir, "skills", s));
}

// Gemini CLI: one extension per repository (manifest and skills/ at the root), so it carries
// ARES Commander; the other editions use the config snippets in the README.
const commander = plugins.find((p) => p.e.id === "commander");
put(
  "gemini-extension.json",
  json({
    name: "ares-mcp",
    version,
    description: commander.description,
    mcpServers: { ares: { command: "npx", args: ["-y", `${commander.e.npmName}@${version}`] } },
  }),
);
for (const s of shared) syncDir(join(SHARED, s), join("skills", s));

put(
  ".claude-plugin/marketplace.json",
  json({
    name: "graebert",
    owner: { name: "Graebert GmbH", url: "https://www.graebert.com" },
    metadata: { description: "Official Graebert plugins: AI-powered DWG automation with ARES, and your ARES Kudo files and ARES Neo drawings in AI assistants." },
    plugins: plugins.map((p) => ({
      name: p.name,
      source: `./${p.dir}`,
      description: p.listing,
      version,
      category: "design",
      keywords: p.keywords,
    })).concat(marketplacePlugins),
  }),
);

if (stale.length) {
  console.error(`✗ plugins out of date, run node scripts/plugins.mjs:\n${stale.map((f) => `  ${f}`).join("\n")}`);
  process.exit(1);
}
console.log(check ? `✓ ${plugins.length} plugins up to date` : `generated ${plugins.length} plugins`);
