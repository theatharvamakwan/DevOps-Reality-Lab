# DevOps Reality Lab

A fictional company workspace for learning production operations through realistic, guided missions. The first mission, MISSION-001, asks learners to restore a Shopping API returning HTTP 503 after a successful deployment.

## Project status

Milestones 1–3 establish the application foundation, deterministic mission engine and interactive local workspace. The landing page introduces the platform and links to MISSION-001.

Milestone 4 has an internal PostgreSQL adapter and a draft migration, verified with an embedded PostgreSQL test. Neither is connected to the workspace or a hosted database yet.

The local workspace also offers authored contextual hints. No model integration is used.

## Local development

Use Node.js 26 and npm. Run `npm ci` to install the locked dependencies, then `npm run dev` and open the local address printed by Next.js.

The home page is at `/`. Select **Start exploring** to choose Mission library, Simulations or Learning paths. The library contains MISSION-001 and fourteen simulated console missions. Guided inspection buttons, Linux command references, production notes and hidden worked solutions support beginners. Select **Solutions → Reveal solution** to view a worked example.

Open `/simulations` for eight interactive production walkthroughs covering CI/CD, traffic spikes, rolling releases, queues, zone recovery and three Docker scenarios. Step through the dashboards or play them automatically. The traffic experiment lets learners adjust demand and see replicas become ready.

Open `/learning-paths` for three suggested study sequences. Walkthroughs remember the last step and can be marked complete. Completed missions update the path checklist. Bookmarks are stored in this browser only.

The local workspace uses temporary server memory. Refreshing the page starts a new attempt, and restarting the server loses local attempts. The workspace API is disabled in production builds until the account and persistence milestone is complete.

Run `npm run typecheck`, `npm run lint`, `npm test` and `npm run build` to verify the foundation.

## Read first

- [Product requirements](docs/PRODUCT_REQUIREMENTS.md)
- [System architecture](docs/SYSTEM_ARCHITECTURE.md)
- [Database design](docs/DATABASE_DESIGN.md)
- [UI and UX guidelines](docs/UI_UX_GUIDELINES.md)
- [Mission engine](docs/MISSION_ENGINE.md)
- [Development roadmap](docs/DEVELOPMENT_ROADMAP.md)
- [Project instructions](AGENTS.md)

## Proposed repository

The following is the target layout. Some directories are planned for later milestones.

```text
src/
  app/                    Next.js pages and HTTP route handlers
  components/             shared accessible UI primitives
  features/
    mission-workspace/    terminal, editor, logs and workspace views
    mission-report/       incident report and feedback views
  domain/
    missions/             types, simulation and evaluation
  server/
    auth/                 session access
    repositories/         PostgreSQL persistence adapters
    missions/             scenario catalog, hints and persistence
content/
  missions/mission-001/   declarative scenario and fictional artifacts
tests/
  unit/                   domain behavior
  integration/            persistence and route behavior
  e2e/                    critical browser journey
docs/                     planning and decisions
```

## Dependency plan

Install only as each milestone needs it. Choose supported versions together at bootstrap and commit the lockfile.

| Dependency | Purpose |
| --- | --- |
| Next.js, React, TypeScript | Web application, server routes and typed components |
| Tailwind CSS | Shared styling and responsive layouts |
| Monaco Editor | Editing the simulated application configuration |
| xterm.js | Terminal display and input; commands run through our simulator |
| React Flow | Interactive architecture view, if a static diagram proves insufficient |
| Framer Motion | Optional restrained transitions after core flows work |
| Supabase client and SSR helpers | Authentication and server-side database access |
| Zod | Validate mission content and request payloads |
| Vitest, Testing Library, Playwright | Unit, component and browser tests |
| ESLint | Consistent static checks |

Supabase hosts PostgreSQL and authentication. Vercel is the proposed deployment host. No local cloud CLI is required for initial domain work.

## Next milestone

Milestone 4 remains incomplete. The storage adapter needs a reviewed account integration and live PostgreSQL verification before replacing the temporary attempt store.

See [Release readiness](docs/RELEASE_READINESS.md) for current limitations, verification commands and preview status.
