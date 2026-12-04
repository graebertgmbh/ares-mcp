# Contributing

Thanks for helping make AI-powered DWG automation better.

**The easiest contributions:**
- a **recipe** for a DWG job you automated (copy `recipes/_template.md`)
- **setup steps** for an MCP client that isn't covered yet
- improvements to the **skills** in `plugins/ares/skills`, or a new one: folder name = `name`, and the description starts with "Use when…". Then run `npm run plugins` to copy it into the other editions' plugins; `npm test` validates it.

**Connector development:**

```bash
npm ci
npm test                                   # builds and runs e2e tests against a mock ARES
node test/mock-ares.mjs 19400 mechanical   # mock ARES (commander|mechanical) for manual testing
npm run package                            # builds the npm packages, .mcpb bundles and registry entries
```

The connector must stay transparent: behaviour belongs in ARES, not here. Every fix needs a test.
