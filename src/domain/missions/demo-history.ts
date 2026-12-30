import type { MissionAction } from "./schema";

// Keep only the actions needed to reconstruct the current practice state.
export function compactDemoHistory(history: MissionAction[], action: MissionAction): MissionAction[] {
  if (action.type === "apply-config") return [action];
  if (action.type === "check-health") {
    return [...history.filter((item) => item.type !== "check-health"), action];
  }
  return [...history, action];
}
