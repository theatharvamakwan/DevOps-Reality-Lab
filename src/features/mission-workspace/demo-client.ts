import { compactDemoHistory } from "../../domain/missions/demo-history";
import type { MissionAction } from "../../domain/missions/schema";

type DemoCommand = {
  operation: "start" | "action" | "view" | "hint";
  action?: MissionAction;
  view?: string;
  id?: string;
  revision?: number;
};

export function createDemoClient() {
  let history: MissionAction[] = [];
  return async function request<T>(command: DemoCommand): Promise<T> {
    const next = command.operation === "start" ? []
      : command.operation === "action" && command.action
        ? compactDemoHistory(history, command.action) : history;
    const response = await fetch("/api/mission-demo", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ operation: command.operation, history: next, view: command.view }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error ?? "Workspace request failed.");
    if (command.operation === "start" || command.operation === "action") history = next;
    return data as T;
  };
}

export type DemoRequest = ReturnType<typeof createDemoClient>;
