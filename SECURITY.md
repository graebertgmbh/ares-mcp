# Security

## Reporting a vulnerability

Please report suspected vulnerabilities in the bridge or in the ARES MCP server **privately** via
[GitHub private vulnerability reporting](https://github.com/graebertgmbh/ares-mcp/security/advisories/new). Do not open public issues for security problems.

## Security model

- The MCP server runs inside ARES Commander, only after `MCPSTART`, and listens on `localhost`.
- The `ares-mcp` bridge only connects to the URL you configure (default `http://localhost:19400/mcp`) and warns if it is not a local address. It sends no telemetry.
- An AI agent connected to ARES can create, change and delete entities in open drawings. Review agent actions as you would any automation, keep backups or version control for important drawings, and use your assistant's approval settings for tool calls.
- Treat drawings, PDFs and images from untrusted sources with care: content in them can try to steer an AI agent (prompt injection).
