# Release readiness

## Current status

The local learning experience includes 15 missions, eight walkthroughs, three learning paths and interactive traffic, CI/CD, Docker, rolling-release, queue and zone-recovery labs.

Browser bookmarks retain practice stages and MISSION-001 applied changes, verification and submitted reports. Unsubmitted report text, editor drafts and terminal history are not retained. Bookmarks belong to the current browser.

MISSION-001 uses a stateless demo endpoint and browser-local bookmarks. The same workspace can run in a production build. Account-backed progress and durable hosted attempts remain incomplete.

## Verification

Run these commands from the repository root.

```sh
npm run typecheck
npm run lint
npm test
npm run test:e2e
npm run build
npm run test:production
npm run test:e2e:production
```

Browser checks require Chrome and a local server on port 3101. They cover navigation, release-lab feedback, MISSION-001 completion and restoration, keyboard access to workspace controls, and architecture labs at a narrow viewport.

The production smoke check starts the built application on port 3102 and checks representative public pages. Run the build first.

The production browser suite starts the built application on port 3103 and repeats the learner journeys against it. Run the build first.

## Preview and release

No hosted preview has been deployed or verified. A hosting project and deployment access are still needed. Complete the hosted workspace integration and verify cross-device progress before treating a preview as a production-ready release.

For a preview, verify the landing page, navigation, mission library, walkthroughs, learning paths and the full supported learner journey on the hosted URL. Record the build identifier and results. Broader assistive-technology testing remains outstanding.

For recovery, keep the last verified deployment available. If a release fails its checks, restore that deployment through the hosting provider, verify the public pages again and record the incident before retrying.
