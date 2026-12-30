import { actionSchema, type IncidentReport, type Scenario } from "./schema";

export interface MissionState {
  missionId: string;
  scenarioVersion: string;
  revision: number;
  configRevision: number;
  hostname: string;
  verification: { configRevision: number; healthy: boolean } | null;
  report: IncidentReport | null;
}

export type TransitionResult =
  | { ok: true; state: MissionState }
  | { ok: false; error: "invalid-action" | "stale-revision" | "already-completed" | "verification-required"; message: string };

export function initializeMission(scenario: Scenario): MissionState {
  return {
    missionId: scenario.id,
    scenarioVersion: scenario.version,
    revision: 0,
    configRevision: 0,
    hostname: scenario.initialHostname,
    verification: null,
    report: null,
  };
}

export function isHealthy(scenario: Scenario, state: MissionState): boolean {
  return state.hostname === scenario.expectedHostname;
}

export function hasCurrentSuccessfulVerification(state: MissionState): boolean {
  return state.verification?.healthy === true &&
    state.verification.configRevision === state.configRevision;
}

export function transition(
  scenario: Scenario,
  state: MissionState,
  input: unknown,
  expectedRevision: number,
): TransitionResult {
  if (state.missionId !== scenario.id || state.scenarioVersion !== scenario.version) {
    return { ok: false, error: "invalid-action", message: "Scenario does not match this attempt." };
  }
  if (state.revision !== expectedRevision) {
    return { ok: false, error: "stale-revision", message: "Reload the latest attempt before continuing." };
  }
  if (state.report) {
    return { ok: false, error: "already-completed", message: "This attempt is complete." };
  }
  const parsed = actionSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "invalid-action", message: parsed.error.issues.map(
      (issue) => issue.message,
    ).join(" ") };
  }
  const action = parsed.data;
  const next = { ...state, revision: state.revision + 1 };
  switch (action.type) {
    case "apply-config":
      return {
        ok: true,
        state: { ...next, hostname: action.hostname, configRevision: state.configRevision + 1, verification: null },
      };
    case "check-health":
      return {
        ok: true,
        state: { ...next, verification: { configRevision: state.configRevision, healthy: isHealthy(scenario, state) } },
      };
    case "submit-report":
      if (!isHealthy(scenario, state) || !hasCurrentSuccessfulVerification(state)) {
        return { ok: false, error: "verification-required", message: "Verify healthy service after the latest change first." };
      }
      return { ok: true, state: { ...next, report: action.report } };
  }
}

export function evaluateMission(scenario: Scenario, state: MissionState) {
  const matchesScenario = state.missionId === scenario.id && state.scenarioVersion === scenario.version;
  const configurationCorrect = matchesScenario && isHealthy(scenario, state);
  const verified = configurationCorrect && hasCurrentSuccessfulVerification(state);
  const reportSubmitted = state.report !== null;
  return { configurationCorrect, verified, reportSubmitted, completed: verified && reportSubmitted };
}
