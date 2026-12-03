// Builds doors.csv from the doc__get_properties results recorded in log.jsonl
// (phase "skill"). Read-only: it does not talk to ARES.
// Usage: node build_csv.mjs [log.jsonl] [doors.csv]
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const logPath = process.argv[2] ?? join(here, "log.jsonl");
const outPath = process.argv[3] ?? join(here, "doors.csv");

// Tag -> column mapping agreed with the user (all DOOR* blocks use these tags).
const MAP = { TAG: "tag", WIDTH: "width", HEIGHT: "height", FIRE_RATING: "fire_rating" };
const PLACEHOLDERS = new Set(["-", "n/a", "na", "tbd", "?"]);

const rows = new Map(); // handle -> row (last read wins)
for (const line of readFileSync(logPath, "utf8").split(/\r?\n/)) {
  if (!line.trim()) continue;
  const e = JSON.parse(line);
  if (e.phase !== "skill" || e.tool !== "doc__get_properties" || e.isError) continue;
  const r = JSON.parse(e.result);
  const prop = (n) => r.properties.find((p) => p.name === n)?.value;
  const block = prop("Name");
  if (!/^DOOR/i.test(block)) continue;
  const row = { handle: r.handle, block, layer: r.layer, unmapped: [] };
  for (const c of Object.values(MAP)) row[c] = undefined;
  for (const p of r.properties.filter((p) => p.category === "BlockAttributes")) {
    if (MAP[p.name]) row[MAP[p.name]] = p.value;
    else if (p.value !== "") row.unmapped.push(`${p.name}=${p.value}`);
  }
  rows.set(r.handle, row);
}

const list = [...rows.values()].sort(
  (a, b) => a.tag.localeCompare(b.tag, "en", { numeric: true }) || a.handle.localeCompare(b.handle),
);

// Quality flags
const tagCount = {};
for (const r of list) tagCount[r.tag] = (tagCount[r.tag] ?? 0) + 1;
const layerCount = {};
for (const r of list) layerCount[r.layer] = (layerCount[r.layer] ?? 0) + 1;
const mainLayer = Object.entries(layerCount).sort((a, b) => b[1] - a[1])[0][0];
for (const r of list) {
  const f = [];
  if (tagCount[r.tag] > 1) f.push(`duplicate tag ${r.tag} (x${tagCount[r.tag]})`);
  for (const c of Object.values(MAP)) {
    const v = r[c];
    if (v === undefined) f.push(`missing ${c}`);
    else if (v.trim() === "") f.push(`empty ${c}`);
    else if (PLACEHOLDERS.has(v.trim().toLowerCase())) f.push(`placeholder ${c} "${v}"`);
  }
  if (r.unmapped.length) f.push(`unmapped ${r.unmapped.join(" ")}`);
  if (r.layer !== mainLayer) f.push(`note: layer ${r.layer} (others on ${mainLayer})`);
  r.flags = f.join("; ");
}

const cols = ["tag", "width", "height", "fire_rating", "layer", "block", "handle", "flags"];
const esc = (v) => {
  const s = v ?? "";
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
const csv = [cols.join(","), ...list.map((r) => cols.map((c) => esc(r[c])).join(","))].join("\r\n") + "\r\n";
writeFileSync(outPath, "﻿" + csv, "utf8"); // UTF-8 with BOM for Excel
console.log(csv);
console.log(`${list.length} rows -> ${outPath}`);
