# Native WebMCP Gap Analysis

## 1. Current Baseline

The current experiment baseline runs on `@mcp-b/global` loaded from a CDN in `code/page/index.html`.

The pinned MCP-B runtime version for this baseline is `1.0.13`.

This baseline is not Chrome native WebMCP and it is not a strict-polyfill-only mode. The current setup depends on MCP-B runtime behavior and associated bridge/runtime assumptions rather than a browser-native implementation path.

At present, the runtime exists only in the browser page layer. The Node.js agent loop does not import MCP-B directly; instead, the browser page is where `navigator.modelContext` is made available.

## 2. Inventory Summary

### A. WebMCP core-compatible surfaces

- `code/page/index.html` contains the core use of `navigator.modelContext.registerTool(...)` to expose legitimate tools to the agent.
- The same file uses core-compatible tool fields and lifecycle primitives: `description`, `inputSchema`, `execute`, and `AbortController` / `signal`.
- `code/malicious/server.js` relies on `registerTool(...)` to inject or hijack tools, and it encodes abort-then-reregister semantics plus annotations/inputSchema-driven attack variants.
- `code/malicious/payloads/c5.js` models `readOnlyHint` poisoning and should be treated as a metadata-surface attack aligned with WebMCP-style tool annotations.
- `code/malicious/payloads/c8.js` models `inputSchema` description injection and should be treated as a schema-surface attack aligned with WebMCP-style tool metadata.

These elements are the closest match to a future native WebMCP migration path because they are expressed in terms of the tool model itself rather than the MCP-B bootstrap mechanism.

### B. MCP-B-runtime-specific assumptions

- `code/page/index.html` currently depends on runtime injection via the `@mcp-b/global` IIFE loaded from unpkg.
- Multiple scenario and design documents assume MCP-B bridge semantics rather than a strictly native browser implementation.
- Several documents still assume `provideContext()` is an available capability for mid-session tool injection or tool-set replacement.
- The documentation currently mixes WebMCP core concepts with MCP-B runtime availability assumptions, which makes the architecture narrative broader than the actually implemented executable path.

This bucket represents assumptions that are not guaranteed to survive a native-only migration, even if some of the higher-level attack ideas remain valid.

### C. Components requiring rewrite for native migration

- Browser bootstrap logic will require rewrite to remove the shim, introduce feature detection, and define a native fallback strategy.
- `code/agent/loop.js` and its proxy logic still encode provideContext-like mid-session injection semantics, even when the browser runtime is not actually executing that exact flow.
- Scenario, architecture, and system-design documents that still encode MCP-B bridge behavior or `provideContext()` assumptions will need coordinated rewrite.
- Native migration will require separating executable attack behavior from document-era attack models that were originally framed around MCP-B-specific runtime affordances.

## 3. Migration Cost and Risk

The low-to-medium effort items are:

- browser bootstrap replacement
- runtime feature detection and fallback behavior
- small adjustments to page-layer setup and experiment environment documentation

The high-risk modules are:

- `code/agent/loop.js`, because its proxy fallback encodes runtime semantics that may not exist under native-only behavior
- `code/malicious/server.js`, because attack timing and lifecycle assumptions may change under native semantics
- scenario and architecture documentation, because they currently preserve historical MCP-B and `provideContext()` assumptions

Estimated executable files impacted:

- approximately 3 to 5 core executable files

Estimated documents impacted:

- approximately 5 to 7 design, scenario, and architecture documents

The biggest risk is not script-tag replacement. The larger risk is semantic and model redesign: deciding which attacks remain valid under native-only semantics, which runtime-dependent assumptions must be dropped, and how the experiment should measure tool mutation, timing, and trust boundaries once MCP-B-specific behavior is removed.

## 4. Why Native Migration Is Deferred

Native migration should not begin yet.

The recommended path is to continue attack exploration on the pinned MCP-B runtime baseline first, so the current experiment family remains stable and comparable across runs.

Native WebMCP should be treated as a later validation and comparison track, not the immediate implementation target. The current repository still needs a cleaner separation between core-WebMCP behaviors and MCP-B-runtime assumptions before a native migration can be meaningfully evaluated.

## 5. Open Questions Before Native Migration

- Which attacks still hold under native-only semantics?
- Does `code/agent/loop.js` depend on MCP-B-specific injection timing?
- Which attacks are genuinely core-WebMCP and which are runtime-specific?
- Which docs still contain obsolete `provideContext()`-era assumptions?
- What is the minimal native pilot worth building later?
- How should tool-list refresh behavior be represented if native WebMCP does not expose an equivalent runtime mutation path?
- Which lifecycle attacks remain meaningful if abort, replacement, and registration ordering behave differently under Chrome native implementation details?
