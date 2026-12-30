import { describe, expect, it } from "vitest";
import { z } from "zod";
import raw from "../../content/simulations/architecture-labs.json";
import { architectureLabSchema, chooseArchitectureAction } from "../../src/domain/simulations/architecture-lab";

describe("architecture exercises", () => {
  const labs = z.array(architectureLabSchema).parse(raw);
  it("covers rolling releases, queues and zone recovery", () => {
    expect(labs.map((lab) => lab.slug)).toEqual(["rolling-release", "queue-backlog", "zone-failure"]);
  });
  it("explains mistakes and advances only on the intended choice", () => {
    for (const lab of labs) {
      let stage = 0;
      for (const task of lab.stages) {
        const wrong = task.choices.findIndex((choice) => !choice.advance);
        const right = task.choices.findIndex((choice) => choice.advance);
        expect(chooseArchitectureAction(lab, stage, wrong)?.stage).toBe(stage);
        stage = chooseArchitectureAction(lab, stage, right)!.stage;
      }
      expect(stage).toBe(lab.stages.length);
      expect(chooseArchitectureAction(lab, stage, 0)).toBeNull();
    }
  });
});
