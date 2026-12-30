import { z } from "zod";

export const pipelineExerciseSchema = z.object({
  title: z.string().min(1),
  stages: z.array(z.object({
    name: z.string().min(1),
    evidence: z.string().min(1),
    choices: z.array(z.object({
      label: z.string().min(1), advance: z.boolean(), feedback: z.string().min(1),
    }).strict()).min(2),
  }).strict().refine((stage) => stage.choices.filter((choice) => choice.advance).length === 1)).min(2),
}).strict();

export type PipelineExercise = z.infer<typeof pipelineExerciseSchema>;

export function choosePipelineAction(exercise: PipelineExercise, stage: number, choiceIndex: number) {
  const choice = exercise.stages[stage]?.choices[choiceIndex];
  if (!choice) return null;
  return { stage: choice.advance ? stage + 1 : stage, feedback: choice.feedback };
}
