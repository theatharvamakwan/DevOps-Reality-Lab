import type { ConsoleState, PracticeMission } from "./schema";

export function initialConsoleState(): ConsoleState {
  return { stage: 0, inspected: [] };
}

export function runPracticeCommand(mission: PracticeMission, state: ConsoleState, input: string) {
  if (state.stage > mission.stages.length) return null;
  const stage = mission.stages[state.stage];
  if (new Set(state.inspected).size !== state.inspected.length ||
      state.inspected.some((command) => !stage?.views.some((view) => view.command === command))) return null;
  const command = input.trim().replace(/\s+/g, " ");
  const result = (output: string, next: ConsoleState = state) => ({
    output, state: next, complete: next.stage === mission.stages.length,
    objective: mission.stages[next.stage]?.objective ?? "Mission complete. Review the production notes or solution.",
  });
  if (command === "status") return result(stage?.objective ?? "Mission complete.");
  if (command === "hint") return result(stage?.hint ?? "Mission complete.");
  if (command === "help") {
    return result(stage
      ? `Inspect:\n${stage.views.map((view) => view.command).join("\n")}\nActions:\n${stage.actions.map((action) => action.command).join("\n")}\nOther: help, status, hint`
      : "Mission complete. Available: status.");
  }
  if (!stage) return result("Mission complete. Enter status for the final summary.");
  const view = stage.views.find((item) => item.command === command);
  if (view) {
    const inspected = state.inspected.includes(command) ? state.inspected : [...state.inspected, command];
    return result(view.output, { ...state, inspected });
  }
  const action = stage.actions.find((item) => item.command === command);
  if (!action) return result("Unknown simulated command. Enter help to see available views and actions.");
  const missing = stage.views.filter((item) => !state.inspected.includes(item.command));
  if (missing.length) return result(`Inspect the evidence first: ${missing.map((item) => item.command).join(", ")}.`);
  return result(action.output, action.advance ? { stage: state.stage + 1, inspected: [] } : state);
}
