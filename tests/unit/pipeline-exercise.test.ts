import { describe, expect, it } from "vitest";
import raw from "../../content/simulations/cicd-exercise.json";
import { choosePipelineAction, pipelineExerciseSchema } from "../../src/domain/simulations/pipeline-exercise";

describe("release pipeline exercise", () => {
  const exercise = pipelineExerciseSchema.parse(raw);

  it("explains rejected choices without advancing the release", () => {
    const index = exercise.stages[1].choices.findIndex((choice) => !choice.advance);
    expect(choosePipelineAction(exercise, 1, index)).toMatchObject({ stage: 1 });
    expect(choosePipelineAction(exercise, 1, index)?.feedback).toContain("failed test");
  });

  it("advances through every stage and stops at completion", () => {
    let stage = 0;
    while (stage < exercise.stages.length) {
      const index = exercise.stages[stage].choices.findIndex((choice) => choice.advance);
      stage = choosePipelineAction(exercise, stage, index)!.stage;
    }
    expect(stage).toBe(5);
    expect(choosePipelineAction(exercise, stage, 0)).toBeNull();
  });

  it("rejects stages without a single advancing choice", () => {
    const first = exercise.stages[0];
    expect(pipelineExerciseSchema.safeParse({
      ...exercise, stages: [{ ...first, choices: first.choices.map((choice) => ({ ...choice, advance: false })) }, ...exercise.stages.slice(1)],
    }).success).toBe(false);
  });
});
