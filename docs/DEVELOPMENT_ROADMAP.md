# Development roadmap

Each milestone ends with a review of its acceptance criteria before the next begins.

## 1. Foundation

After owner approval, initialize the repository and scaffold Next.js with TypeScript, Tailwind and linting. Select a supported Node.js version and lock dependencies.

Acceptance criteria
- A clean install succeeds from the lockfile.
- The starter page builds and opens locally.
- Type checking, linting and a test runner execute successfully.

## 2. Scenario and simulation

Status completed. The scenario schema, catalog, artifact views, transitions and evaluation are covered by unit tests.

Define the content schema and MISSION-001 artifacts. Implement pure transitions and evaluation with unit tests.

Acceptance criteria
- Invalid content is rejected with a useful error.
- Initial state is unhealthy despite deployment success.
- Correcting the hostname and checking health completes the verification step.
- Incorrect changes and stale verification cannot complete the mission.

## 3. Local workspace

Status completed. The workspace uses xterm.js, Monaco and a static topology diagram. The demo API replays actions without a server-side attempt store and works in production builds. Browser-local bookmarks support resumption.

Build the ticket, simulated terminal, logs, configuration editor, architecture view and report form against the engine.

Acceptance criteria
- A learner can complete the full mission locally using keyboard controls.
- Unknown commands and invalid edits show understandable errors.
- Report submission shows deterministic feedback.

## 4. Accounts and persistence

Status partially complete. The internal PostgreSQL adapter, draft migration and state codec are implemented. An embedded PostgreSQL integration test passes. Account integration, hosted database verification and workspace integration remain pending.

Add Supabase authentication, migrations, ownership policies and server routes. Connect the workspace to persisted attempts.

Acceptance criteria
- A signed-in learner can resume after refresh.
- Two test users cannot access each other's attempts.
- Concurrent updates detect stale revisions and completion is atomic.

## 5. Guided hints and release

Status partially complete. The workspace offers authored contextual hints. The home page introduces the platform and links to the mission library. Model integration is out of scope.

The mission library now includes 15 missions, with guided console inspections and Linux references in the console missions. Eight production walkthroughs are available in the simulation gallery, including three Docker scenarios.

## Remaining work

Remaining work packages follow.

1. Complete account and persistent workspace integration for Milestone 4.
2. Verify the full journey against a hosted development database, including resumption and concurrent updates.
3. Expand accessibility coverage. Playwright checks now cover navigation, the CI/CD release lab, MISSION-001 completion and keyboard access to workspace tools and hints.
4. Deploy a preview, verify it and document release and recovery procedures.

Acceptance criteria
- Hints remain optional and never change mission state.
- Start exploring opens the mission library and the workspace links back home.
- The deployed learner journey passes browser tests, including accessibility checks.
- Setup, environment variables and recovery steps are documented.

## Verification

Run the relevant automated checks at each milestone. Record failures and resolve them before declaring the milestone complete. Production release requires owner approval.

## Browser checks

Run `npm run test:e2e` with Google Chrome installed. Playwright starts an isolated Next.js development server on port 3101 using `.next-e2e` and checks navigation, release feedback and saved progress. The test browser and server must be able to communicate over localhost. Failure traces are retained in `test-results`.

These checks cover the named flows, accessible names, keyboard behavior and MISSION-001 completion. Broader accessibility auditing and assistive-technology testing remain pending.

Interactive rolling-release, queue-backlog and zone-recovery labs now accompany the walkthroughs. MISSION-001 supports browser-local restoration in development and production builds. The production browser suite passes locally. Hosted account synchronization, hosted database verification and a deployed preview remain pending. See [Release readiness](RELEASE_READINESS.md).
