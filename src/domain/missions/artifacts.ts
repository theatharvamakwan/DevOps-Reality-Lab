import type { MissionState } from "./engine";
import { isHealthy } from "./engine";
import type { Scenario } from "./schema";

// These are display commands over fictional data, with no external execution.
export function readArtifact(scenario: Scenario, state: MissionState, input: string): string {
  if (state.missionId !== scenario.id || state.scenarioVersion !== scenario.version) {
    return "Scenario does not match this attempt.";
  }
  switch (input.trim().toLowerCase()) {
    case "help":
      return "Available views: status, logs, config, inventory, help";
    case "status":
      return `Deployment: ${scenario.deployment}\n${scenario.service}: HTTP ${isHealthy(scenario, state) ? "200" : "503"}`;
    case "logs":
      return scenario.logs.join("\n");
    case "config":
      return `DB_HOST=${state.hostname}`;
    case "inventory":
      return scenario.inventory.map((item) =>
        `${item.service} (${item.role})${item.hostname ? ` — ${item.hostname}` : ""}`,
      ).join("\n");
    default:
      return "Unknown view. Enter help for available views.";
  }
}
