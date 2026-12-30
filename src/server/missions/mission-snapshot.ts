import { evaluateMission, type MissionState } from "../../domain/missions/engine";
import { getScenario } from "./catalog";

export function missionSnapshot(id: string, state: MissionState) {
  const scenario = getScenario(state.missionId, state.scenarioVersion);
  if (!scenario) throw new Error("Scenario unavailable.");
  const evaluation = evaluateMission(scenario, state);
  return {
    id, missionId: scenario.id, title: scenario.title, ticket: scenario.ticket,
    service: scenario.service, hostname: state.hostname, revision: state.revision,
    verification: state.verification?.healthy ?? null,
    healthy: evaluation.configurationCorrect,
    configured: state.configRevision > 0, completed: evaluation.completed,
    report: state.report,
  };
}

export type MissionSnapshot = ReturnType<typeof missionSnapshot>;
