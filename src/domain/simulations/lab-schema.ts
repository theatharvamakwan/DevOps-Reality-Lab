import { z } from "zod";

export const labSchema = z.object({
  slug: z.string().min(1), title: z.string().min(1),
  stages: z.array(z.object({
    objective: z.string().min(1),
    actions: z.array(z.object({
      command: z.string().min(1), output: z.string().min(1), advance: z.boolean(),
    }).strict()).min(2),
  }).strict().refine((stage) => stage.actions.some((action) => action.advance))).min(2),
}).strict();

export type SimulationLab = z.infer<typeof labSchema>;

export function runLabAction(lab: SimulationLab, stage: number, command: string) {
  const action = lab.stages[stage]?.actions.find((item) => item.command === command);
  if (!action) return null;
  return { output: action.output, stage: action.advance ? stage + 1 : stage };
}
