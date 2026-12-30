# Product requirements

## Vision

Give aspiring DevOps engineers a believable company workspace in which they practice investigating incidents, making changes and explaining outcomes. The learner should experience a ticket from arrival through verification and handoff.

## MVP scope

MISSION-001 takes place in a fictional shopping company. A deployment pipeline reports success while the Shopping API returns HTTP 503. The learner reviews the ticket, inspects simulated status, logs and configuration, corrects the database hostname, verifies health and submits an incident report.

The home page introduces the learning experience and offers a Start exploring link to MISSION-001. The workspace includes a simulated terminal, configuration editor, relevant logs, a simple architecture view and a report form. Persist progress for signed-in learners. Deterministic feedback explains whether the fix and verification succeeded. Guided hints are available on request without grading or changing state.

## Learner journey

1. Sign in and open the mission ticket.
2. Inspect the service status, deployment result and application logs.
3. Locate the hostname setting and edit it in the simulated configuration.
4. Apply the change to the simulation and run a health check.
5. Submit a report covering symptoms, cause, fix and verification.
6. Receive deterministic feedback and review the completed attempt.

## Success criteria

- The initial state consistently shows a successful deployment and unhealthy API.
- The learner can find enough evidence to identify the hostname mismatch.
- Only the correct configuration restores simulated health.
- Completion requires a successful check after the latest change and a valid report.
- Refreshing restores the learner's persisted attempt.
- Guided hints are optional and never change mission state.

## Exclusions

No real infrastructure access, live deployments, unrestricted shell, team collaboration, billing or marketplace. The catalog now includes additional fictional console simulations.

## Mission library

Start exploring opens the library. MISSION-001 remains the full interactive incident workspace. MISSION-002 through MISSION-015 provide simulated consoles for delivery, rollback, observability, capacity, Linux operations, queues and gradual releases. Guided inspection buttons explain each view. Linux missions include a command reference. Learners inspect evidence, apply actions and verify outcomes. Console missions include production notes and a Solutions tab with an explicit reveal action.

The separate simulation gallery provides eight narrated architecture and Docker walkthroughs. Learners can advance manually or play the steps, inspect changing system snapshots and answer occasional decision checkpoints. The traffic experiment models demand and ready capacity. Metrics and infrastructure are fictional.

Three optional learning paths link walkthroughs and missions. Walkthrough position and completion bookmarks are stored locally in the browser. Mission completion updates the checklist after the existing simulator reports completion. Mission attempts and Docker lab state do not resume through the learning path.

## Decisions for owner review

| Decision | Proposed default | Why it matters |
| --- | --- | --- |
| Audience and difficulty | Beginner with basic HTTP and configuration familiarity | Determines hints and terminology |
| Access | Email sign-in with Supabase | Determines onboarding and account setup |
| Attempts | One active attempt per learner, with explicit restart later | Determines persistence and replay |
| Report assessment | Required structured fields plus deterministic state checks | Keeps feedback reproducible |
| Correct hostname visibility | Discoverable from fictional environment evidence | Determines puzzle difficulty |
