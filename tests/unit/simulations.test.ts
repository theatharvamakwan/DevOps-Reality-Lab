import { describe, expect, it } from "vitest";
import { simulationSchema } from "../../src/domain/simulations/schema";
import { getSimulation, listSimulations } from "../../src/server/simulations/catalog";
import { explainTraffic, trafficSnapshot } from "../../src/domain/simulations/traffic";
import { runLabAction } from "../../src/domain/simulations/lab-schema";
import { getSimulationLab } from "../../src/server/simulations/labs";

describe("workflow simulations", () => {
  it("provides five valid, connected walkthroughs", () => {
    const simulations = listSimulations();
    expect(simulations).toHaveLength(8);
    for (const simulation of simulations) {
      expect(simulationSchema.safeParse(simulation).success).toBe(true);
      expect(simulation.steps.length).toBeGreaterThanOrEqual(4);
      expect(getSimulation(simulation.slug)).toEqual(simulation);
    }
    expect(getSimulation("unknown")).toBeUndefined();
  });

  it("models demand, ready capacity and scaling separately", () => {
    expect(trafficSnapshot(700, 3)).toMatchObject({ capacity: 300, desired: 7, overloaded: true });
    expect(trafficSnapshot(700, 7)).toMatchObject({ capacity: 700, desired: 7, overloaded: false });
    expect(trafficSnapshot(1000, 10).desired).toBe(10);
  });

  it("explains overload, startup and scale-down in the traffic lab", () => {
    expect(explainTraffic(700, 3, 0)).toContain("400 req/s above");
    expect(explainTraffic(700, 3, 4)).toContain("only to ready replicas");
    expect(explainTraffic(250, 7, 0)).toContain("reduce the pool to 3");
    expect(explainTraffic(700, 7, 0)).toContain("within the teaching target");
  });

  it("runs the Docker practice labs through their authored actions", () => {
    for (const slug of ["docker-exit", "docker-compose", "docker-build-cache"]) {
      const lab = getSimulationLab(slug)!;
      let stage = 0;
      for (const task of lab.stages) {
        const wrong = task.actions.find((action) => !action.advance)!;
        const correct = task.actions.find((action) => action.advance)!;
        expect(runLabAction(lab, stage, wrong.command)?.stage).toBe(stage);
        stage = runLabAction(lab, stage, correct.command)!.stage;
      }
      expect(stage).toBe(lab.stages.length);
      expect(runLabAction(lab, stage, "unknown")).toBeNull();
    }
  });

  it("rejects a diagram with unknown components", () => {
    const simulation = listSimulations()[0];
    expect(simulationSchema.safeParse({
      ...simulation, edges: [{ source: "missing", target: simulation.nodes[0].id }],
    }).success).toBe(false);
    expect(simulationSchema.safeParse({
      ...simulation, steps: [{ ...simulation.steps[0], active: ["missing"] }, ...simulation.steps.slice(1)],
    }).success).toBe(false);
  });
});
