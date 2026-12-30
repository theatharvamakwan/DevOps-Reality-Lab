import { describe, expect, it } from "vitest";
import { publicPracticeMission, practiceMissionSchema } from "../../src/domain/practice/schema";
import { initialConsoleState, runPracticeCommand } from "../../src/domain/practice/console";
import { getMissionSolution, getPracticeMission, listPracticeMissions } from "../../src/server/missions/practice-catalog";
import { POST } from "../../src/app/api/practice/route";

describe("practice catalog", () => {
  it("provides valid, distinct simulated missions", () => {
    const missions = listPracticeMissions();
    expect(missions).toHaveLength(14);
    expect(missions.filter((mission) => mission.tool === "Linux")).toHaveLength(5);
    for (const summary of missions) {
      const mission = getPracticeMission(summary.slug)!;
      expect(practiceMissionSchema.safeParse(mission).success).toBe(true);
      expect(getMissionSolution(summary.slug)?.length).toBeGreaterThan(0);
      expect(mission.productionNotes.length).toBeGreaterThan(0);
    }
  });

  it("keeps stages and worked solutions out of the initial data", () => {
    const visible = publicPracticeMission(getPracticeMission("mission-006")!);
    expect(visible).not.toHaveProperty("solution");
    expect(visible).not.toHaveProperty("stages");
    expect(visible.inspectionGuide[0][0]).toHaveProperty("use");
    expect(getMissionSolution("mission-001")?.length).toBeGreaterThan(0);
  });

  it("requires evidence and follows every correct action deterministically", () => {
    for (const summary of listPracticeMissions()) {
      const mission = getPracticeMission(summary.slug)!;
      let state = initialConsoleState();
      for (const stage of mission.stages) {
        const correct = stage.actions.find((action) => action.advance)!;
        const early = runPracticeCommand(mission, state, correct.command)!;
        expect(early.state).toEqual(state);
        expect(early.output).toContain("Inspect the evidence");
        for (const view of stage.views) {
          const result = runPracticeCommand(mission, state, view.command)!;
          expect(result.output).toBe(view.output);
          state = result.state;
        }
        const wrong = stage.actions.find((action) => !action.advance);
        if (wrong) expect(runPracticeCommand(mission, state, wrong.command)?.state).toEqual(state);
        const result = runPracticeCommand(mission, state, correct.command)!;
        expect(result.state.stage).toBe(state.stage + 1);
        state = result.state;
      }
      expect(runPracticeCommand(mission, state, "status")?.complete).toBe(true);
    }
  });

  it("handles help, hints, unknown commands and invalid states", () => {
    const mission = getPracticeMission("mission-006")!;
    const state = initialConsoleState();
    expect(runPracticeCommand(mission, state, "help")?.output).toContain("Inspect:");
    expect(runPracticeCommand(mission, state, "hint")?.output).toBe(mission.stages[0].hint);
    expect(runPracticeCommand(mission, state, "unknown")?.state).toEqual(state);
    expect(runPracticeCommand(mission, { stage: 999, inspected: [] }, "help")).toBeNull();
    expect(runPracticeCommand(mission, { stage: 0, inspected: ["unknown"] }, "help")).toBeNull();
  });

  it("validates requests and returns worked solutions on request", async () => {
    const request = (body: object) => new Request("http://localhost/api/practice", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
    });
    const solution = await POST(request({ operation: "solution", slug: "mission-006" }));
    expect(solution.status).toBe(200);
    expect((await solution.json()).steps).toEqual(getMissionSolution("mission-006"));
    const missing = await POST(request({ operation: "solution", slug: "missing" }));
    expect(missing.status).toBe(404);
    const invalid = await POST(request({ operation: "run", slug: "mission-006", state: { stage: -1, inspected: [] }, command: "help" }));
    expect(invalid.status).toBe(400);
    const run = await POST(request({ operation: "run", slug: "mission-006", state: initialConsoleState(), command: "help" }));
    expect(run.status).toBe(200);
  });
});
