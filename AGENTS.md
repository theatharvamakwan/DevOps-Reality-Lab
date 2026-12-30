# Project instructions

## Scope
DevOps Reality Lab teaches realistic operational troubleshooting through fictional, deterministic missions. Read the relevant documents in `docs/` before changing behavior. Milestones 1–3 establish the foundation, mission engine and local workspace. Obtain owner approval before starting the next milestone.

## Architecture
- Use a modular monolith: one Next.js application with clear internal boundaries. Do not introduce services or infrastructure without approval.
- Keep mission content declarative and separate from application code. Keep simulation and evaluation pure and deterministic where practical.
- Guided hints are versioned fictional content. They must never determine mission state, grading or authorization. Do not add model integrations.
- The terminal is simulated using an explicit command registry. Never connect learner input to an operating-system shell.
- Keep credentials server-side. Treat client input as untrusted and validate it at boundaries. Scope persisted data to the authenticated learner.
- Document assumptions and decisions. Ask the owner before major architectural changes or destructive operations.

## Engineering standards
- Use TypeScript with strict checking. Prefer small, typed functions and explicit interfaces at module boundaries.
- Keep UI components separate from domain rules and persistence. Avoid unnecessary dependencies and abstractions.
- Use accessible semantic controls, visible focus and reduced-motion support.
- Test simulation transitions, evaluation and input validation with automated tests. Add integration tests for persistence and critical learner flows.
- Never commit secrets, generated build output or real learner data. Use example environment variable names only.
- Work in small milestones. Run relevant checks and report failures honestly. Do not claim checks passed without running them.
- Update documentation when behavior or decisions change. Ask before destructive commands, data resets or major changes.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
