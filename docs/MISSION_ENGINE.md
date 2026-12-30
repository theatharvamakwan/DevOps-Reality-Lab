# Mission engine

## Content contract

Each scenario has a stable ID, immutable version, title, ticket, fictional services, initial state, artifacts, allowed actions, expected configuration and evaluation rules. Store declarative content under content/missions. Validate it at load time and in tests. Keep answers and evaluation rules on the server.

## Deterministic flow

1. Load the scenario version and initialize an attempt.
2. Parse terminal input into a registered simulated action or return a simulated error.
3. Apply validated actions to the current state using a pure transition function.
4. Persist the new state with a revision check.
5. Evaluate completion from the latest state and submitted report.

The terminal never runs a system shell. Proposed read-only commands display fictional status, logs and configuration. Editing and applying configuration are structured actions. A health check evaluates the applied hostname against the scenario's expected value. A configuration change invalidates prior verification.

## MISSION-001

The deployment succeeds while the Shopping API returns 503. Logs show a database connection failure. The fictional service inventory identifies the expected database hostname. The learner edits the application setting, applies it and checks health. The report records symptoms, cause, fix and verification.

Completion requires the correct applied hostname, a successful check for the current revision and all required report fields. Proposed report feedback checks field presence and mission state. Semantic grading of free text is outside the initial scope pending owner approval.

## Guided hints

Select a versioned hint from the current mission stage when the learner requests help. Hints cannot change state or scores.

## Test cases

Cover initial state, unknown commands, incorrect and correct changes, verification invalidation, incomplete reports, successful completion, stale revisions and scenario version validation.

## Implemented contract

The scenario lives in `content/missions/mission-001/scenario.json`. The catalog validates it when loaded and selects it by ID and version. The domain exposes initialization, read-only artifact views, transitions and evaluation.

The views are `help`, `status`, `logs`, `config` and `inventory`. Actions apply a hostname, check health or submit a structured report. Every accepted action advances the attempt revision. Applying configuration also advances the configuration revision and clears verification, even when the same value is applied. Completed attempts reject further actions.

The engine expects trusted, typed state. Future persistence adapters must validate stored state before calling it and enforce revision checks in the database. A client must receive only the artifacts and results needed for its view, never the full scenario or expected hostname field. The fictional inventory intentionally provides the evidence learners need.

Report validation checks required text fields and length. It does not judge the meaning of free text.

## Local mentor

The workspace can request a guided hint. Versioned hint content lives beside the scenario in `mentor.json`. The server selects a stage from the current attempt and returns the corresponding hint without changing mission state.

Hints are authored content. The workspace does not use language models or external inference services.

## Practice catalog

Additional console missions live in `content/missions/practice-catalog.json`. Each stage contains an objective, simulated read-only views, actions, feedback and a hint. Learners inspect the stage evidence before applying an action. Correct actions advance the stage. Other actions return feedback without advancing. The server validates the catalog and returns worked solutions on request.

These missions save the latest completed stage in browser storage. Reopening a mission resumes at that stage. Evidence inspected within an unfinished stage is not saved and must be inspected again. These bookmarks are for practice only and do not use the persistent attempt repository. Commands are matched against authored text and never executed. MISSION-001 retains its separate configuration and report simulation.

The public mission guide exposes inspection command names and explanations for the current workspace. Learners can run these views with buttons. Linux references are illustrative and only registered views can run in the simulation.

## Workflow walkthroughs

The separate `content/simulations/workflows.json` catalog defines diagram components, edges and narrated steps. Each step includes component states, metrics, flowing edges and an explanation. Optional checkpoints pause playback for feedback. Docker examples are read-only illustrations. The traffic experiment uses a simplified deterministic capacity model. The schema validates component references. Walkthroughs have no connection to mission attempts or real infrastructure.

Docker practice labs in `content/simulations/docker-labs.json` return authored outputs for selected commands. They never execute Docker. Completed stages are bookmarked in browser storage separately from the associated walkthrough. Output history is not saved.

The CI/CD release lab uses `content/simulations/cicd-exercise.json` for evidence, choices and feedback. Learners move through build, test, packaging, rollout and verification. Incorrect choices explain the consequence and leave the stage unchanged. The exercise ends with a canary rollback and saves its stage locally.

Rolling release, queue backlog and zone recovery exercises use `content/simulations/architecture-labs.json`. Each stage shows a system snapshot, evidence and choices with feedback. The current stage is saved in browser storage.

MISSION-001 saves the applied configuration, health-check state and submitted report in browser storage after successful actions. On reopening, the workspace replays these actions through the mission engine. Draft edits, terminal history and unsubmitted reports are not saved. Browser storage is local to the device and can be cleared by the browser.

The demo workspace uses a stateless server endpoint that replays a compact action history. This works in production builds without an in-memory attempt store. It is a learning demo and does not provide durable accounts, cross-device progress or authoritative grading. The older development-only attempt API remains available for its existing tests.
