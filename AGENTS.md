# Agent instructions

Read README.md, PRODUCTION-PIPELINE.md, docs/STANDARDS.md and PROJECT-STATUS.md before working. Before episode work also read docs/LESSONS.md and reuse what docs/ASSETS.md lists. Work in this repository only; never modify Hold Up. Do not claim tests or approvals that did not occur. Use original or commercially cleared assets and voices. Keep secrets, private recordings and generated binaries out of Git. Owner approval is required before publication. Native/fluent Japanese review of script and audio is mandatory. Preserve explicit approval gates; never self-approve. Prefer small reproducible changes, tests and preview renders.

Mandatory: read docs/LEARNING-VISUAL-DIRECTION.md before any episode, shot, subtitle or animation work. Preserve its owner-approved requirements in all Claude/Codex handoffs. Do not modify the existing test video solely to implement these rules.

## Mandatory phase completion gate
Before advancing to another implementation phase, verify all required builds, regression tests, render jobs and acceptance checks for the current phase have completed successfully. Investigate and fix every known error, rerun affected checks, and record evidence (run IDs and results). Pending, skipped required checks, unverified outputs and tolerated step failures do not count as passing. Do not bypass failures or mark incomplete work complete. If blocked, stop and report the blocker; do not start the next phase. Preserve separate human approval gates and distinguish technical validation from creative approval.
