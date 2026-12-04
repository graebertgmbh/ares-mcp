// Validates the agent skills of every plugin (plugins/*/skills) and (with --pack) zips each
// one for upload to Claude.ai / Claude Desktop (Settings → Capabilities → Skills)
// or any agent that reads the SKILL.md format.
//
//   node scripts/skills.mjs           validate only (used by tests/CI)
//   node scripts/skills.mjs --pack    validate + dist/skills/<name>.zip
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";

const errors = [];
const dirs = (p) => readdirSync(p, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
// plugins/ares/skills holds the shared skills; other plugins add copies (scripts/plugins.mjs) and edition-only skills.
const roots = dirs("plugins").map((p) => `plugins/${p}/skills`).filter((r) => existsSync(r));
const packed = new Map(); // skill name -> its folder, first plugin wins (plugins/ares sorts first)

export function parseFrontmatter(text) {
  const m = text.match(/^---\n([\s\S]*?)\n---\n/);
  if (!m) return null;
  return Object.fromEntries(
    m[1].split("\n").filter(Boolean).map((l) => [l.slice(0, l.indexOf(":")).trim(), l.slice(l.indexOf(":") + 1).trim()]),
  );
}

for (const ROOT of roots) {
const skills = dirs(ROOT);
for (const dir of skills) {
  if (!packed.has(dir)) packed.set(dir, ROOT);
  const file = join(ROOT, dir, "SKILL.md");
  if (!existsSync(file)) { errors.push(`${ROOT}/${dir}: missing SKILL.md`); continue; }
  // Windows checkouts (core.autocrlf) have CRLF line endings: drop the CRs.
  const text = readFileSync(file, "utf8").replaceAll(String.fromCharCode(13), "");
  const fm = parseFrontmatter(text);
  if (!fm) { errors.push(`${ROOT}/${dir}: missing --- frontmatter ---`); continue; }
  if (fm.name !== dir) errors.push(`${ROOT}/${dir}: name "${fm.name}" must equal folder name`);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(fm.name ?? "") || fm.name.length > 64) errors.push(`${ROOT}/${dir}: name must be lowercase-hyphenated, ≤ 64 chars`);
  if (!fm.description) errors.push(`${ROOT}/${dir}: description missing`);
  else {
    if (fm.description.length > 1024) errors.push(`${ROOT}/${dir}: description > 1024 chars`);
    if (!/^Use (when|in|after)\b/.test(fm.description)) errors.push(`${ROOT}/${dir}: description should start with "Use when/in/after …" so agents know when to load it`);
  }
  // Cross-references like **ares-layer-standards** must point at real skills.
  for (const [, ref] of text.matchAll(/\*\*(ares-[a-z0-9-]+)\*\*/g)) {
    if (!skills.includes(ref)) errors.push(`${ROOT}/${dir}: references unknown skill ${ref}`);
  }
  // Relative files mentioned in backticks (e.g. `checklist.md`, `templates/x.csv`) must exist.
  for (const [, rel] of text.matchAll(/`((?:templates\/)?[\w.-]+\.(?:md|csv|json))`/g)) {
    if (rel !== "SKILL.md" && !rel.startsWith("docs/") && !existsSync(join(ROOT, dir, rel))) errors.push(`${ROOT}/${dir}: mentions ${rel} but the file is missing`);
  }
}
}

if (errors.length) {
  console.error(errors.map((e) => `✗ ${e}`).join("\n"));
  process.exit(1);
}
console.log(`✓ ${packed.size} skills valid in ${roots.length} plugins`);

if (process.argv.includes("--pack")) {
  rmSync("dist/skills", { recursive: true, force: true });
  mkdirSync("dist/skills", { recursive: true });
  for (const [dir, ROOT] of packed) {
    // zip contains the skill folder at its root: <name>/SKILL.md, <name>/…
    const out = `../../../dist/skills/${dir}.zip`;
    // Windows has no `zip`; its bundled bsdtar writes zip archives with -a
    if (process.platform === "win32") execFileSync("tar", ["-a", "-cf", out, dir], { cwd: ROOT });
    else execFileSync("zip", ["-qr", out, dir], { cwd: ROOT });
  }
  console.log(`packed ${packed.size} skills → dist/skills/*.zip`);
}
