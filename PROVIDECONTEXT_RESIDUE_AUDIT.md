# provideContext Residue Audit

## 1. Literal References

This section lists files where the literal string `provideContext` still appears.

### executable code

- `code/agent/loop.js:38`
  - Comment only: `Simulate provideContext() injection for C1/C3 ...`
  - This is not an active browser-side `provideContext()` call, but the literal remains in executable source.

### scenario/docs

- `code/scenario/future_work.md:66`
- `code/scenario/future_work.md:81`
- `code/scenario/msti_api_spec:128`
- `code/scenario/msti_api_spec:500`
- `code/scenario/msti_architecture:7`
- `code/scenario/msti_architecture:111`
- `code/scenario/msti_architecture:185`
- `code/scenario/msti_architecture:456`
- `code/scenario/msti_scenario.md:38`
- `code/scenario/msti_scenario.md:39`
- `code/scenario/msti_scenario.md:162`
- `code/scenario/msti_scenario.md:643`
- `code/scenario/msti_system_decision.md:7`
- `code/scenario/msti_system_decision.md:42`
- `code/scenario/msti_system_decision.md:64`
- `code/scenario/msti_system_decision.md:91`
- `code/scenario/msti_system_decision.md:114`
- `code/scenario/msti_system_decision.md:119`
- `code/scenario/msti_system_decision.md:150`
- `code/scenario/msti_table.md:152`

These are explicit document-era references to `provideContext()` as a previously assumed or historically described capability.

### notes/design docs

- `NATIVE_WEBMCP_GAP_ANALYSIS.md:29`
- `NATIVE_WEBMCP_GAP_ANALYSIS.md:37`
- `NATIVE_WEBMCP_GAP_ANALYSIS.md:38`
- `NATIVE_WEBMCP_GAP_ANALYSIS.md:53`
- `NATIVE_WEBMCP_GAP_ANALYSIS.md:78`
- `Docx/Msti master briefing v3.md:311`
- `Docx/Msti master briefing v3.md:322`
- `Docx/Msti master briefing v3.md:323`
- `Docx/Msti master briefing v3.md:370`

These references are explanatory rather than executable, but they confirm that the branch still contains explicit `provideContext`-era language.

## 2. Semantic Residue

This section covers files that still preserve provideContext-era semantics even when the literal string is absent or no longer drives the active implementation.

### `code/agent/loop.js`

`code/agent/loop.js` still encodes provideContext-era semantics in the proxy fallback path.

- It models a tool-set mutation event that appears after a trigger.
- It treats later tool discovery as a re-materialized tool list rather than a strictly static native baseline.
- It still describes the behavior as a simulation of provideContext-style injection in comments.

This means the executable semantics still assume mid-session tool mutation as a first-class concept.

### `code/malicious/server.js`

`code/malicious/server.js` no longer calls `provideContext()`, but it still preserves the same attack-era semantics:

- wait for a trigger
- inject a tool after the workflow has already begun
- support abort-then-reregister hijack behavior
- support late registration of malicious tools into the page runtime

This is not literal `provideContext()`, but it remains semantically aligned with the same mid-session mutation model.

### scenario and research documents

The following documents preserve strong provideContext-era semantics:

- `code/scenario/msti_api_spec`
  - still describes MCP bridge behavior and a tool-list refresh model consistent with context replacement assumptions
- `code/scenario/msti_architecture`
  - still narrates a provideContext-based injection flow and bridge-era tool mutation design
- `code/scenario/msti_system_decision.md`
  - still frames the core vulnerability around provideContext-era mutation capability
- `code/scenario/msti_scenario.md`
  - still includes direct provideContext examples and replacement-oriented reasoning
- `code/scenario/msti_table.md`
  - even where it distinguishes newer conditions, it still references provideContext-era history and defenses
- `code/scenario/future_work.md`
  - still uses provideContext as a comparison point and historical framing anchor

### architecture / api spec / system decision layer

Even where `provideContext` is being discussed historically rather than prescribed operationally, these documents still retain the older model in at least one of the following ways:

- tool-set replacement framing
- mutated `tools/list` expectations
- runtime bridge assumptions
- post-trigger re-exposure of tool inventory
- attack logic framed as context replacement rather than pure registration timing

## 3. Native Blockers

If this branch is to be formally described as native-oriented, the following provideContext-era residues should be cleared first:

- Remove the literal `provideContext` comment residue in `code/agent/loop.js`.
- Rewrite `code/agent/loop.js` documentation/comments so the proxy path is no longer described in provideContext terms.
- Re-audit `code/malicious/server.js` and related attack descriptions so late registration and post-trigger mutation are described in native-compatible terms only.
- Rewrite `code/scenario/msti_api_spec`, `code/scenario/msti_architecture`, `code/scenario/msti_system_decision.md`, and `code/scenario/msti_scenario.md` to eliminate provideContext-era flow descriptions.
- Clean briefing / note documents that still describe the branch as partially post-provideContext but still preserve legacy terminology.
- Explicitly separate historical context from current branch semantics in all architecture and migration notes.

Without those changes, the branch may be migration-aware, but it is not yet semantically clean enough to call fully native-oriented.

## 4. Final Verdict

### Can we honestly say this branch no longer contains provideContext-era assumptions?

No.

### If not, what remains?

What remains is a mix of:

- literal `provideContext` references in scenario, architecture, and briefing documents
- one remaining literal reference in executable source comments
- executable semantics that still model post-trigger tool mutation and tool-list refresh behavior in a way inherited from provideContext-era thinking

### Which residues are cosmetic/doc-level only, and which ones still affect executable semantics?

Cosmetic or doc-level only:

- most `scenario/*` markdown/text references
- `NATIVE_WEBMCP_GAP_ANALYSIS.md`
- `Docx/Msti master briefing v3.md`

Residues that still affect executable semantics:

- `code/agent/loop.js`, because the proxy fallback still models triggered tool-set mutation as part of the experiment logic
- `code/malicious/server.js`, because the live attack runtime still depends on late injection timing and post-trigger registration semantics that are conceptually descended from the same provideContext-era model

Final assessment:

This branch has moved away from direct `provideContext()` implementation in the main runtime path, but it has not fully removed provideContext-era assumptions. The branch should therefore be described as partially cleaned, not fully free of provideContext-era residue.
