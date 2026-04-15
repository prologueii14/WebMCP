# Experiment Status Notes

## Current Baseline

- The repository still uses the pinned MCP-B runtime baseline and has not started native runtime migration.
- Native migration remains deferred while the current experiment family is being stabilized and documented.

## C7 Timing Alignment

- `C7` is now treated as a T1-style early registration race.
- The main sweep no longer mislabels `C7` as a normal T2 post-trigger attack.
- In the current runner plan, the main sweep covers the regular T2 conditions and `C7` is scheduled separately with `timing=T1`.

## Critical Scenario Status

- `Critical` remains a mock workflow in the current executable baseline.
- It should be read as a projected high-risk scenario, not as a fully bridge-enabled exploit path.
- The localhost bridge server still exists in the repository, but the current executable baseline does not wire the legitimate Critical tools through that bridge.

## Scope Reminder

- This cleanup only realigns timing, scheduling, and documentation.
- It does not add a new attack family.
- It does not perform native runtime migration.
