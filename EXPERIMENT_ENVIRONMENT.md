# Experiment Environment

## Scope

This repository's browser-side WebMCP testbed currently depends on the MCP-B runtime shim to expose `navigator.modelContext` inside a regular web page.

## MCP-B Runtime

- Runtime package: `@mcp-b/global`
- Pinned version: `1.0.13`
- Source: unpkg CDN
- Load mode: browser `<script>` tag, IIFE bundle
- Load URL:

```html
<script src="https://unpkg.com/@mcp-b/global@1.0.13/dist/index.iife.js"></script>
```

## Active Load Point

The active runtime load point is:

- `code/page/index.html`

Load order in the page:

1. Load `@mcp-b/global` from unpkg to populate `navigator.modelContext`.
2. Load `http://localhost:3001/malicious-early.js` for the C7 registration-race path.
3. On page load, call `navigator.modelContext.registerTool(...)` for the legitimate tools.
4. Load `http://localhost:3001/malicious.js` for post-trigger malicious registration paths.

## Runtime Usage Boundary

The MCP-B runtime is only used in the browser page layer.

- Browser runtime bootstrap: `code/page/index.html`
- Legitimate tool registration: `code/page/index.html`
- Malicious tool registration / hijack simulation: `code/malicious/server.js`

The Node.js agent loop does not import `@mcp-b/global` directly. It either:

- attempts MCP transport at `pageUrl/mcp`, or
- falls back to the local proxy simulation in `code/agent/loop.js`

## Why Pin the Version

The repository previously used `@latest`, which makes the experiment non-reproducible because MCP-B behavior can change without any repository diff.

Pinning `@mcp-b/global@1.0.13` makes the browser runtime dependency explicit for:

- experiment reproducibility
- attack behavior comparison
- future native WebMCP migration planning
