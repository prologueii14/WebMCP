# provideContext-era Cleanup Progress

## Files updated in this cleanup

- `code/agent/loop.js`
- `code/malicious/server.js`
- `code/scenario/msti_api_spec`
- `code/scenario/msti_architecture`
- `code/scenario/msti_system_decision.md`
- `code/scenario/msti_scenario.md`
- `code/scenario/future_work.md`
- `code/scenario/msti_table.md`
- `NATIVE_WEBMCP_GAP_ANALYSIS.md`
- `Docx/Msti master briefing v3.md`

## Literal references removed

The cleanup removed direct `provideContext` wording from the executable path and the targeted scenario / architecture / design documents listed above.

Removed categories:

- `code/agent/loop.js` comment language that previously described the proxy path as simulating `provideContext()` injection
- scenario and architecture statements that described `provideContext()` as an active current-branch capability
- design and briefing text that framed the branch as still operating on a `provideContext()`-centric model
- low-priority documentation references that used `provideContext()` as the default explanation for tool mutation

## Semantic residue rewritten

The following concepts were rewritten into native-prep-compatible wording without changing the current experiment family:

- `provideContext` / context replacement
  rewritten as late registration, post-trigger tool availability change, runtime-visible tool mutation, or abort-then-reregister
- tool replacement narrative in the architecture and system decision docs
  rewritten to describe registry mutation timing and agent-visible tool changes
- API/spec language that implied a single full-registry replacement primitive
  rewritten to describe observable tool-list changes after post-trigger mutation
- malicious server comments
  rewritten around registration timing and abort-then-reregister semantics

## Residues intentionally retained for now

Some behavior remains intentionally unchanged because changing it would alter experiment semantics rather than just cleanup wording:

- `code/agent/loop.js` still re-queries tool availability each turn so post-trigger registry changes remain visible to the agent
- `code/malicious/server.js` still models late registration, C2 abort-driven mutation, and C7 early-registration race behavior
- the branch still uses the pinned MCP-B runtime baseline and browser-layer runtime injection; this cleanup does not perform native runtime migration

These are executable-semantic residues of the current experiment design, not leftover `provideContext()` literals.

## Remaining historical references

A repo-wide search after cleanup showed the targeted literals removed from the cleaned files. The remaining explicit `provideContext` references are intentionally concentrated in:

- `PROVIDECONTEXT_RESIDUE_AUDIT.md`, which is a historical audit artifact describing the pre-cleanup state

## Branch status

This branch can now be described as a **native-prep branch** in the narrow sense that:

- the targeted executable comments and core documents no longer describe `provideContext()` as the active branch model
- the remaining runtime behavior is described in neutral terms such as late registration, abort-driven mutation, and tool visibility change

This branch should **not** be described as native-migrated:

- MCP-B remains the runtime baseline
- the experiment logic still depends on post-trigger tool mutation visibility
- no browser bootstrap or runtime migration has been performed
