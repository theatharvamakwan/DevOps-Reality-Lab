import { z } from "zod";
import { commandUse } from "./command-reference";

const commandName = z.string().min(1).max(160).regex(/^[^\r\n]+$/);
const viewSchema = z.object({ command: commandName, output: z.string().min(1) }).strict();
const actionSchema = viewSchema.extend({ advance: z.boolean() }).strict();
const stageSchema = z.object({
  objective: z.string().min(1),
  hint: z.string().min(1),
  views: z.array(viewSchema).min(1),
  actions: z.array(actionSchema).min(1),
}).strict().refine((stage) => {
  const commands = [...stage.views, ...stage.actions].map((item) => item.command);
  return new Set(commands).size === commands.length &&
    commands.every((command) => !["help", "status", "hint"].includes(command)) &&
    stage.actions.some((action) => action.advance);
}, { message: "Stage commands must be unique and include a completing action." });

export const practiceMissionSchema = z.object({
  slug: z.string().regex(/^mission-\d{3}$/),
  id: z.string().regex(/^MISSION-\d{3}$/),
  title: z.string().min(1),
  tool: z.string().min(1),
  category: z.string().min(1),
  level: z.enum(["Beginner", "Intermediate"]),
  duration: z.string().min(1),
  brief: z.string().min(1),
  outcome: z.string().min(1),
  productionNotes: z.array(z.string().min(1)).min(1),
  stages: z.array(stageSchema).min(1),
  solution: z.array(z.string().min(1)).min(1),
}).strict().refine((mission) => mission.slug.toUpperCase() === mission.id, {
  message: "Mission slug and ID must match.",
});

export type PracticeMission = z.infer<typeof practiceMissionSchema>;
export const consoleStateSchema = z.object({
  stage: z.number().int().nonnegative(),
  inspected: z.array(commandName).max(30),
}).strict();
export type ConsoleState = z.infer<typeof consoleStateSchema>;

export type PublicPracticeMission = Omit<PracticeMission, "stages" | "solution"> & {
  stageCount: number;
  initialObjective: string;
  stageObjectives: string[];
  inspectionGuide: { command: string; use: string }[][];
};

export function publicPracticeMission(mission: PracticeMission): PublicPracticeMission {
  const { stages, solution, ...summary } = mission;
  void solution;
  return {
    ...summary, stageCount: stages.length, initialObjective: stages[0].objective,
    stageObjectives: stages.map((stage) => stage.objective),
    inspectionGuide: stages.map((stage) => stage.views.map(({ command }) => ({ command, use: commandUse(command) }))),
  };
}
