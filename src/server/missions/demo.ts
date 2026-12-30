import { initializeMission, transition } from "../../domain/missions/engine";
import type { MissionAction } from "../../domain/missions/schema";
import { getScenario } from "./catalog";

export function replayDemo(history: MissionAction[]) {
  const scenario = getScenario("MISSION-001", "1.0.0");
  if (!scenario) throw new Error("Scenario unavailable.");
  let state = initializeMission(scenario);
  for (const action of history) {
    const result = transition(scenario, state, action, state.revision);
    if (!result.ok) return { ok: false as const, message: result.message };
    state = result.state;
  }
  return { ok: true as const, scenario, state };
}
