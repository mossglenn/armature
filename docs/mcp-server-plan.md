# The Armature MCP server

The MCP (Model Context Protocol) server is its own repository, [`mossglenn/armature-mcp`](https://github.com/mossglenn/armature-mcp); its plan is [`docs/plan.md`](https://github.com/mossglenn/armature-mcp/blob/main/docs/plan.md) there, and where it stands is that repository's own business. The plan lived here until 2026-11-21; this file's history holds it as it stood (commit `0bb340a`).

How it relates to the hub: it runs on the person's machine over stdio, and gives an assistant the hub's intelligence reads, list filters and slices at a named commit. It writes notes and findings only on branches other than `main`, as an agent acting for the person (ADR-0067 decision 3), against a workspace hub or a loopback hub under `header` identity, never against a remote hub (decision 10). The ICICLE demonstration uses it (`docs/icicle-demo-script.md`).
