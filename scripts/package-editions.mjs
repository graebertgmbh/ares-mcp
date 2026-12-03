// Produces everything that gets published, per enabled edition in editions.json:
//
//   dist/packages/<id>/          npm package  (mcpName = registry name → registry ownership proof)
//   dist/<bundle>-mcp-<v>.mcpb   MCP Bundle for one-click install in Claude Desktop (+ .sha256)
//   dist/registry/<id>/server.json   MCP Registry entry (npm + mcpb packages, sha filled in)
//
// package.json "version" is the single source of truth. Run after `npm run build`.
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";

const REPO = "https://github.com/graebertgmbh/ares-mcp";
const ENDPOINT = "http://localhost:19400/mcp";
const root = JSON.parse(readFileSync("package.json", "utf8"));
const { version } = root;
const { editions } = JSON.parse(readFileSync("editions.json", "utf8"));
const json = (o) => JSON.stringify(o, null, 2) + "\n";
// run the locally installed mcpb CLI with node directly (no npx: it is npx.cmd on Windows)
const MCPB_CLI = "node_modules/@anthropic-ai/mcpb/dist/cli/cli.js";
const mcpb = (...a) => execFileSync(process.execPath, [MCPB_CLI, ...a], { stdio: "inherit" });

rmSync("dist/packages", { recursive: true, force: true });
rmSync("dist/registry", { recursive: true, force: true });
rmSync("build", { recursive: true, force: true });

const summary = [];
for (const e of editions.filter((x) => x.enabled)) {
  if (e.description.length > 100) throw new Error(`${e.id}: registry description > 100 chars`);
  if (!existsSync(`dist/${e.id}/index.js`)) throw new Error(`run npm run build first (dist/${e.id}/index.js missing)`);
  const capabilities = e.extraCapabilities.map((c) => c.replace(/^TODO\(confirm\):\s*/, ""));

  // ---- npm package ---------------------------------------------------------
  const pkgDir = `dist/packages/${e.id}`;
  mkdirSync(pkgDir, { recursive: true });
  cpSync(`dist/${e.id}/index.js`, `${pkgDir}/index.js`);
  cpSync("LICENSE", `${pkgDir}/LICENSE`);
  writeFileSync(
    `${pkgDir}/package.json`,
    json({
      name: e.npmName,
      version,
      description: e.description,
      mcpName: e.mcpName,
      type: "module",
      bin: { [e.npmName.split("/").pop()]: "index.js" },
      files: ["index.js", "README.md", "LICENSE"],
      engines: root.engines,
      keywords: [...new Set(["mcp", "model-context-protocol", "graebert", ...e.keywords])],
      repository: root.repository,
      homepage: `${REPO}#readme`,
      bugs: `${REPO}/issues`,
      author: root.author,
      license: root.license,
    }),
  );
  writeFileSync(
    `${pkgDir}/README.md`,
    `# ${e.product} MCP connector\n\n${e.longDescription}\n\n` +
      (capabilities.length ? `**${e.product} adds:**\n\n${capabilities.map((c) => `- ${c}`).join("\n")}\n\n` : "") +
      "```json\n" +
      json({ mcpServers: { ares: { command: "npx", args: ["-y", e.npmName] } } }) +
      "```\n\n" +
      `Requires ${e.product} 2027 SP2 or later, running, with \`MCPSTART\` executed.\n\n` +
      `Full setup guide for every AI assistant, recipes and tool reference: ${REPO}\n`,
  );

  // ---- MCP Bundle ----------------------------------------------------------
  const stage = `build/${e.id}`;
  mkdirSync(`${stage}/server`, { recursive: true });
  cpSync(`dist/${e.id}/index.js`, `${stage}/server/index.js`);
  cpSync("LICENSE", `${stage}/LICENSE`);
  const icon = existsSync(`assets/icon-${e.id}.png`) ? `assets/icon-${e.id}.png` : existsSync("assets/icon.png") ? "assets/icon.png" : null;
  if (icon) cpSync(icon, `${stage}/icon.png`);
  const manifest = {
    $schema: "https://raw.githubusercontent.com/modelcontextprotocol/mcpb/main/schemas/mcpb-manifest-latest.schema.json",
    manifest_version: "0.4",
    name: e.bundleName,
    display_name: e.product,
    version,
    description: e.description,
    long_description:
      e.longDescription +
      (capabilities.length ? `\n\n**${e.product} adds:**\n${capabilities.map((c) => `- ${c}`).join("\n")}` : "") +
      `\n\n**Before you start:** open ${e.product} (2027 SP2 or later), type \`MCPSTART\` on the command line and check with \`MCPSTATUS\`. ` +
      `The extension connects only to ARES on this computer.`,
    author: { name: "Graebert GmbH", url: "https://www.graebert.com" },
    repository: { type: "git", url: REPO },
    homepage: "https://www.graebert.com/getmcp",
    documentation: `${REPO}#readme`,
    support: `${REPO}/issues`,
    ...(icon ? { icon: "icon.png" } : {}),
    server: {
      type: "node",
      entry_point: "server/index.js",
      mcp_config: {
        command: "node",
        args: ["${__dirname}/server/index.js"],
        env: { ARES_MCP_URL: "${user_config.ares_url}", ARES_MCP_WAIT: "${user_config.wait_seconds}" },
      },
    },
    tools_generated: true,
    keywords: e.keywords,
    license: root.license,
    compatibility: { platforms: ["win32", "darwin", "linux"], runtimes: { node: ">=20.0.0" } },
    user_config: {
      ares_url: {
        type: "string",
        title: "ARES MCP address",
        description: `Address of the MCP server inside ${e.product}. Change only if you changed the port in ARES.`,
        default: ENDPOINT,
        required: false,
      },
      wait_seconds: {
        type: "number",
        title: "Wait for ARES (seconds)",
        description: "How long to wait for ARES when Claude starts.",
        default: 15,
        min: 0,
        max: 120,
        required: false,
      },
    },
  };
  writeFileSync(`${stage}/manifest.json`, json(manifest));
  mcpb("validate", `${stage}/manifest.json`);
  const bundleFile = `${e.bundleName}-mcp-${version}.mcpb`; // registry requires "mcp" in the URL
  mcpb("pack", stage, `dist/${bundleFile}`);
  const sha = createHash("sha256").update(readFileSync(`dist/${bundleFile}`)).digest("hex");
  writeFileSync(`dist/${bundleFile}.sha256`, `${sha}  ${bundleFile}\n`);

  // ---- MCP Registry entry --------------------------------------------------
  mkdirSync(`dist/registry/${e.id}`, { recursive: true });
  writeFileSync(
    `dist/registry/${e.id}/server.json`,
    json({
      $schema: "https://static.modelcontextprotocol.io/schemas/2025-12-11/server.schema.json",
      name: e.mcpName,
      title: e.product,
      description: e.description,
      version,
      websiteUrl: "https://www.graebert.com/getmcp",
      repository: { url: REPO, source: "github" },
      packages: [
        {
          registryType: "npm",
          identifier: e.npmName,
          version,
          transport: { type: "stdio" },
          environmentVariables: [
            { name: "ARES_MCP_URL", description: `MCP endpoint of ${e.product} (default ${ENDPOINT})`, isRequired: false, default: ENDPOINT },
          ],
        },
        {
          registryType: "mcpb",
          identifier: `${REPO}/releases/download/v${version}/${bundleFile}`,
          version,
          fileSha256: sha,
          transport: { type: "stdio" },
        },
      ],
    }),
  );
  summary.push(`${e.product.padEnd(16)} ${e.mcpName.padEnd(30)} ${e.npmName.padEnd(30)} ${bundleFile}`);
}
rmSync("build", { recursive: true, force: true });
console.log(`\nPackaged v${version}:\n${summary.join("\n")}`);
