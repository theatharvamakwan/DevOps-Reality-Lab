import mission001 from "../../../content/missions/mission-001/scenario.json";
import { scenarioSchema, type Scenario } from "../../domain/missions/schema";

// Parse at load time so malformed content fails before an attempt starts.
const scenarios = [scenarioSchema.parse(mission001)];

export function getScenario(id: string, version: string): Scenario | undefined {
  return scenarios.find((scenario) => scenario.id === id && scenario.version === version);
}
