import { describe, expect, it } from "vitest";
import { parseProgress, updateProgress } from "../../src/domain/learning/progress";
import { learningHref, learningPaths } from "../../src/domain/learning/paths";
import { getPracticeMission } from "../../src/server/missions/practice-catalog";
import { getSimulation } from "../../src/server/simulations/catalog";

describe("local learning progress", () => {
  it("ignores malformed storage and invalid entries", () => {
    expect(parseProgress("not json")).toEqual({});
    expect(parseProgress(JSON.stringify({
      "simulation:traffic-spike": { step: 2, complete: false },
      "mission:mission-006": { step: 0, complete: true },
      "mission:mission-001": { step: -1, complete: true },
      "unknown": { step: 0, complete: true },
    }))).toEqual({
      "simulation:traffic-spike": { step: 2, complete: false },
      "mission:mission-006": { step: 0, complete: true },
    });
  });

  it("retains completion when a walkthrough is replayed", () => {
    const done = updateProgress({}, "simulation:traffic-spike", { step: 6, complete: true });
    expect(updateProgress(done, "simulation:traffic-spike", { step: 0 })["simulation:traffic-spike"])
      .toEqual({ step: 0, complete: true });
  });

  it("links every path item to an existing activity", () => {
    for (const path of learningPaths) {
      for (const item of path.items) {
        const [kind, slug] = item.key.split(":");
        expect(learningHref(item.key)).toBe(`/${kind === "simulation" ? "simulations" : "missions"}/${slug}`);
        if (kind === "simulation") expect(getSimulation(slug)).toBeDefined();
        else if (slug !== "mission-001") expect(getPracticeMission(slug)).toBeDefined();
      }
    }
  });
});
