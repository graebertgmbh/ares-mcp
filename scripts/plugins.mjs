// Generates one Claude Code plugin per enabled edition in editions.json, plus the
// marketplace listing, so each edition installs its own connector:
//
//   plugins/ares/                 ARES Commander (also the source of the shared skills)
//   plugins/ares-<id>/            every other edition: same shared skills + its own connector
//   .claude-plugin/marketplace.json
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
const { editions } = JSON.parse(readFileSync("editions.json", "utf8"));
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

  if (p.dir === "plugins/ares") continue;
  for (const s of shared) {
    const src = join(SHARED, s), dst = join(p.dir, "skills", s);
    const same =
      existsSync(dst) &&
      files(src).join() === files(dst).join() &&
      files(src).every((f) => norm(readFileSync(join(src, f), "utf8")) === norm(readFileSync(join(dst, f), "utf8")));
    if (same) continue;
    if (check) { stale.push(dst); continue; }
    rmSync(dst, { recursive: true, force: true });
    cpSync(src, dst, { recursive: true });
  }
}

put(
  ".claude-plugin/marketplace.json",
  json({
    name: "graebert",
    owner: { name: "Graebert GmbH", url: "https://www.graebert.com" },
    metadata: { description: "Official Graebert plugins: AI-powered DWG automation with ARES." },
    plugins: plugins.map((p) => ({
      name: p.name,
      source: `./${p.dir}`,
      description: p.listing,
      version,
      category: "design",
      keywords: p.keywords,
    })),
  }),
);

if (stale.length) {
  console.error(`✗ plugins out of date, run node scripts/plugins.mjs:\n${stale.map((f) => `  ${f}`).join("\n")}`);
  process.exit(1);
}
console.log(check ? `✓ ${plugins.length} plugins up to date` : `generated ${plugins.length} plugins`);
