import { z } from "zod";

const nodeSchema = z.object({
  label: z.string().min(1), detail: z.string().min(1),
  tone: z.enum(["healthy", "warning", "idle"]),
}).strict();

export const architectureLabSchema = z.object({
  slug: z.string().regex(/^[a-z][a-z0-9-]*$/),
  title: z.string().min(1),
  outcome: z.string().min(1),
  stages: z.array(z.object({
    name: z.string().min(1), evidence: z.string().min(1),
    nodes: z.array(nodeSchema).min(2),
    choices: z.array(z.object({
      label: z.string().min(1), advance: z.boolean(), feedback: z.string().min(1),
    }).strict()).min(2),
  }).strict().refine((stage) => stage.choices.filter((choice) => choice.advance).length === 1)).min(2),
}).strict();

export type ArchitectureLab = z.infer<typeof architectureLabSchema>;

export function chooseArchitectureAction(lab: ArchitectureLab, stage: number, choice: number) {
  const selected = lab.stages[stage]?.choices[choice];
  if (!selected) return null;
  return { stage: selected.advance ? stage + 1 : stage, feedback: selected.feedback };
}
