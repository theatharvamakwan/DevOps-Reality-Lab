# Database design

## Proposed storage

Supabase Auth owns user identities. Application tables live in PostgreSQL.

| Table | Fields | Purpose |
| --- | --- | --- |
| mission_attempts | id, user_id, mission_id, scenario_version, state_json, revision, status, created_at, updated_at, completed_at | Store the current simulation and completion state |
The current storage draft keeps the report inside the versioned state JSON. This lets a single row update save completion and the report together. A separate report table can be considered if reporting queries become necessary.

Use UUID primary keys and timestamps with time zones. Index attempts by user and update time. The draft includes a user identifier for future account integration.

## State and ownership

The scenario is versioned in the repository. Store only learner-specific simulation state in state_json, with a schema version validated by the application. Keep scenario evidence out of database rows. Use a revision number for conditional updates so concurrent requests cannot silently overwrite progress. Submit the report and mark completion atomically.

Account integration remains pending. The storage adapter is internal and has no HTTP route connected to it.

## Lifecycle

The draft migration is in `database/migrations/001_mission_attempts.sql`. It has not been applied to a database. Account linkage and the production access design remain unresolved. Retention, account deletion behavior and whether completed attempts can be restarted need owner approval before production rollout.

## Implementation status

The PostgreSQL adapter accepts an injected SQL executor. It validates the versioned state envelope and checks revisions on updates. Unit tests use a stub executor. An integration test now applies the draft migration to an embedded PostgreSQL engine and exercises creation, resumption, stale revisions and completion.

The embedded test does not verify a hosted Supabase connection or the node-postgres network connection. The migration has not been applied to a hosted database.

## Learning bookmark snapshots

Browser bookmarks now use a versioned snapshot containing an activity key, step, completion flag and per-item revision. Existing browser bookmarks are read into the new format. A pure merge function combines independent entries and preserves completion. Equal revisions prefer the furthest step.

This is a local format and a preliminary merge policy. It does not provide cloud synchronization, account registration or cross-device mission resumption. Concurrent cloud writes will need a separately approved integration and an atomic revision check.

MISSION-001 also stores a separate versioned browser bookmark for applied changes, verification and a submitted report. It is replayed through the stateless demo endpoint on return. It does not persist to PostgreSQL or synchronize across devices.
