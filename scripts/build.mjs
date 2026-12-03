// Bundles src/index.ts into self-contained single files:
//   dist/index.js             generic bridge (used by tests / local dev)
//   dist/<edition>/index.js   one per enabled edition in editions.json
import { build } from "esbuild";
import { readFileSync, chmodSync, mkdirSync } from "node:fs";

const { version } = JSON.parse(readFileSync("package.json", "utf8"));
const { editions } = JSON.parse(readFileSync("editions.json", "utf8"));

async function bundle(outfile, edition) {
  await build({
    entryPoints: ["src/index.ts"],
    outfile,
    bundle: true,
    platform: "node",
    target: "node20",
    format: "esm",
    legalComments: "inline",
    define: {
      __VERSION__: JSON.stringify(version),
      __EDITION__: JSON.stringify(
        edition ? { id: edition.id, product: edition.product, serverInfoMatch: edition.serverInfoMatch } : null,
      ),
    },
    banner: {
      js: "import { createRequire as __cr } from 'node:module'; const require = __cr(import.meta.url);",
    },
  });
  chmodSync(outfile, 0o755);
}

await bundle("dist/index.js", null);
for (const e of editions.filter((e) => e.enabled)) {
  mkdirSync(`dist/${e.id}`, { recursive: true });
  await bundle(`dist/${e.id}/index.js`, e);
}
console.log(`built v${version}: generic + ${editions.filter((e) => e.enabled).map((e) => e.id).join(", ")}`);
